// ===== 작은 그림을 또렷하게 키우기 =====
//
//   enlarge <그림> <나갈 그림.png> <한 변(px)> <가중치 파일> [--fix-edge]
//
// 손으로 부를 일은 거의 없다. tools/make-thumbs.py 가 이 파일을 번역해(swiftc) 부른다.
//
// 나무위키에 큰 원본이 없는 티니핑이 절반 가까이 된다(가장 긴 변 300~500px). 아이폰은 상세
// 그림 자리를 940px 로 그리므로, 그대로 실으면 브라우저가 늘려 윤곽이 흐려진다. 늘리는 셈법을
// 바꿔 봐야(란초스·애플 확대기) 흐린 것은 그대로라, **우리 그림만으로 배운 작은 신경망**을 쓴다.
//   · 배운 것   큰 원본 188장을 일부러 줄이고 흐리게 한 짝 (남의 그림이나 남이 만든 모델은 쓰지 않았다)
//   · 하는 일   2배로 키우면서 번진 윤곽을 다시 가늘게 세운다. 없던 무늬를 지어내지는 않는다
//   · 가중치    tools/enlarge.weights (16비트 실수 276,732개)
// 배우지 않은 그림으로 재 보면 란초스보다 원본에 3~4dB 가깝다.
//
// 투명한 그림은 색과 알파를 따로 키운다. 색은 먼저 바깥으로 번지게 해 둔다 — 투명한 자리의
// 검정이 윤곽에 섞여 들면 테두리가 때 탄 것처럼 검어진다.
//
// --fix-edge  예전에 색과 알파를 따로 줄이다가 윤곽에 검정이 섞인 그림을 되돌린 뒤 키운다.
//             섞이지 않은 그림은 스스로 알아보고 건드리지 않는다.
import Accelerate
import CoreGraphics
import Foundation
import ImageIO
import MetalPerformanceShadersGraph
import UniformTypeIdentifiers

func die(_ s: String) -> Never { FileHandle.standardError.write(Data((s + "\n").utf8)); exit(2) }

/* ── 그림 ── 한 칸에 0~255 실수. 알파는 곱하지 않은 채로 둔다 */
struct Plane {
  var w: Int, h: Int, d: [Float]
  init(_ w: Int, _ h: Int, _ v: Float = 0) { self.w = w; self.h = h; d = [Float](repeating: v, count: w * h) }
}
struct Picture { var w: Int, h: Int, c: [Plane], a: Plane }

func read(_ path: String) -> Picture {
  guard let src = CGImageSourceCreateWithURL(URL(fileURLWithPath: path) as CFURL, nil),
        let cg = CGImageSourceCreateImageAtIndex(src, 0, nil) else { die("그림을 읽지 못함: \(path)") }
  // CGContext 에 그리면 알파가 곱해져 옅은 윤곽의 색이 뭉개진다. vImage 로 원래 값을 그대로 꺼낸다
  let space = (cg.colorSpace?.model == .rgb ? cg.colorSpace : nil) ?? CGColorSpace(name: CGColorSpace.sRGB)!
  var format = vImage_CGImageFormat(
    bitsPerComponent: 8, bitsPerPixel: 32, colorSpace: Unmanaged.passRetained(space),
    bitmapInfo: CGBitmapInfo(rawValue: CGImageAlphaInfo.last.rawValue), version: 0, decode: nil,
    renderingIntent: .defaultIntent)
  var buf = vImage_Buffer()
  guard vImageBuffer_InitWithCGImage(&buf, &format, nil, cg, vImage_Flags(kvImageNoFlags)) == kvImageNoError
  else { die("그림을 풀지 못함: \(path)") }
  defer { free(buf.data) }
  let w = Int(buf.width), h = Int(buf.height)
  var im = Picture(w: w, h: h, c: [Plane(w, h), Plane(w, h), Plane(w, h)], a: Plane(w, h))
  for y in 0..<h {
    let p = buf.data.advanced(by: y * buf.rowBytes).assumingMemoryBound(to: UInt8.self)
    for x in 0..<w {
      for k in 0..<3 { im.c[k].d[y * w + x] = Float(p[4 * x + k]) }
      im.a.d[y * w + x] = Float(p[4 * x + 3])
    }
  }
  return im
}

func write(_ im: Picture, _ path: String) {
  func u8(_ v: Float) -> UInt8 { UInt8(max(0, min(255, v.rounded()))) }
  var b = [UInt8](repeating: 0, count: im.w * im.h * 4)
  for i in 0..<im.w * im.h {
    for k in 0..<3 { b[4 * i + k] = u8(im.c[k].d[i]) }
    b[4 * i + 3] = u8(im.a.d[i])
  }
  let cg = CGImage(
    width: im.w, height: im.h, bitsPerComponent: 8, bitsPerPixel: 32, bytesPerRow: im.w * 4,
    space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGBitmapInfo(rawValue: CGImageAlphaInfo.last.rawValue),
    provider: CGDataProvider(data: Data(b) as CFData)!, decode: nil, shouldInterpolate: false, intent: .defaultIntent)!
  guard let dst = CGImageDestinationCreateWithURL(
    URL(fileURLWithPath: path) as CFURL, UTType.png.identifier as CFString, 1, nil) else { die("쓰지 못함: \(path)") }
  CGImageDestinationAddImage(dst, cg, nil)
  if !CGImageDestinationFinalize(dst) { die("쓰지 못함: \(path)") }
}

/* ── 크기 바꾸기 (란초스 3) ── 색에 알파를 곱해 놓고 섞어야 투명한 칸의 색이 스며들지 않는다 */
func taps(_ from: Int, _ to: Int) -> [(Int, [Float])] {
  let s = Float(from) / Float(to), wide = max(1, s), r = 3 * wide
  func lanczos(_ v: Float) -> Float {
    let x = abs(v); if x < 1e-6 { return 1 }; if x >= 3 { return 0 }
    let p = Float.pi * x; return 3 * sin(p) * sin(p / 3) / (p * p)
  }
  return (0..<to).map { o in
    let c = (Float(o) + 0.5) * s
    let lo = max(0, Int((c - r + 0.5).rounded(.down))), hi = min(from, Int((c + r + 0.5).rounded(.down)))
    let ws = (lo..<max(hi, lo + 1)).map { lanczos((Float($0) + 0.5 - c) / wide) }
    let sum = ws.reduce(0, +)
    return (min(lo, from - 1), sum != 0 ? ws.map { $0 / sum } : ws)
  }
}
func resize(_ p: Plane, _ W: Int, _ H: Int) -> Plane {
  let wx = taps(p.w, W), wy = taps(p.h, H)
  var t = Plane(W, p.h), o = Plane(W, H)
  for y in 0..<p.h { for x in 0..<W {
    let (l, ws) = wx[x]; var a: Float = 0
    for i in 0..<ws.count { a += p.d[y * p.w + l + i] * ws[i] }
    t.d[y * W + x] = a
  } }
  for y in 0..<H {
    let (l, ws) = wy[y]
    for i in 0..<ws.count { for x in 0..<W { o.d[y * W + x] += t.d[(l + i) * W + x] * ws[i] } }
  }
  return o
}
func fit(_ im: Picture, _ side: Int) -> Picture {
  let m = Float(max(im.w, im.h))
  let W = Int((Float(im.w * side) / m).rounded()), H = Int((Float(im.h * side) / m).rounded())
  if W == im.w && H == im.h { return im }
  var a = resize(im.a, W, H)
  for i in 0..<a.d.count { a.d[i] = max(0, min(255, a.d[i])) }
  let c = im.c.map { plane -> Plane in
    var q = plane
    for i in 0..<q.d.count { q.d[i] *= im.a.d[i] / 255 }
    var r = resize(q, W, H)
    for i in 0..<r.d.count { r.d[i] = a.d[i] > 0 ? max(0, min(255, r.d[i] * 255 / a.d[i])) : 0 }
    return r
  }
  return Picture(w: W, h: H, c: c, a: a)
}

/* ── 투명한 곳을 안쪽 색으로 메우기 ──
   옅은 칸의 색은 옅은 만큼만 믿고, 모자란 만큼은 이웃에서 한 겹씩 번져 오게 한다.
   edgeToo 를 주면 반투명 윤곽의 색을 아예 믿지 않고 안쪽 색으로 갈아 넣는다(윤곽이 때 탔는지 잴 때). */
func bleed(_ im: Picture, rings: Int = 24, edgeToo: Bool = false) -> [Plane] {
  let w = im.w, h = im.h, n = w * h
  var trust = im.a.d.map { $0 < 4 ? 0 : min(1, $0 / 64) }
  if edgeToo {
    let (lo, hi) = around(im.a, 2)
    for i in 0..<n where im.a.d[i] < 250 && lo.d[i] < 4 && hi.d[i] >= 250 { trust[i] = 0 }
  }
  var col = (0..<3).map { k in (0..<n).map { im.c[k].d[$0] * trust[$0] } }
  let solid = (0..<n).filter { im.a.d[$0] >= 250 }
  let mean = im.c.map { p in solid.isEmpty ? 255 : solid.reduce(Float(0)) { $0 + p.d[$1] } / Float(solid.count) }
  for _ in 0..<rings {
    var nt = trust, nc = col
    for y in 0..<h { for x in 0..<w {
      let i = y * w + x
      if trust[i] >= 0.999 { continue }
      var s: Float = 0, v: (Float, Float, Float) = (0, 0, 0)
      for yy in max(0, y - 1)...min(h - 1, y + 1) { for xx in max(0, x - 1)...min(w - 1, x + 1) {
        let j = yy * w + xx
        if j == i || trust[j] <= 0 { continue }
        let g: Float = (xx == x || yy == y) ? 1 : 0.6
        s += g * trust[j]; v.0 += g * col[0][j]; v.1 += g * col[1][j]; v.2 += g * col[2][j]
      } }
      if s <= 0 { continue }
      let need = (1 - trust[i]) / s
      nc[0][i] = col[0][i] + need * v.0; nc[1][i] = col[1][i] + need * v.1; nc[2][i] = col[2][i] + need * v.2
      nt[i] = 1
    } }
    trust = nt; col = nc
  }
  return (0..<3).map { k in
    var o = Plane(w, h)
    for i in 0..<n { o.d[i] = trust[i] > 0 ? col[k][i] / trust[i] : mean[k] }
    return o
  }
}
/// 둘레 (2r+1)칸 네모 안의 최솟값과 최댓값
func around(_ p: Plane, _ r: Int) -> (Plane, Plane) {
  var lo = p, hi = p, lo2 = p, hi2 = p
  for y in 0..<p.h { for x in 0..<p.w {
    let row = (max(0, x - r)...min(p.w - 1, x + r)).map { p.d[y * p.w + $0] }
    lo.d[y * p.w + x] = row.min()!; hi.d[y * p.w + x] = row.max()!
  } }
  for y in 0..<p.h { for x in 0..<p.w {
    let ys = max(0, y - r)...min(p.h - 1, y + r)
    lo2.d[y * p.w + x] = ys.map { lo.d[$0 * p.w + x] }.min()!
    hi2.d[y * p.w + x] = ys.map { hi.d[$0 * p.w + x] }.max()!
  } }
  return (lo2, hi2)
}

/* ── 윤곽에 섞인 검정 빼기 (--fix-edge) ──
   투명한 자리가 검정인 채로 색과 알파를 따로 줄이면, 옅은 윤곽일수록 색이 검정 쪽으로 끌려간다.
   같은 그림의 깨끗한 큰 원본 네 장과 견주어 잰 「알파 → 남은 색 비율」 표로 나누어 되돌린다.
   얼마나 섞였는지는 윤곽이 안쪽보다 어두운 정도로 그림마다 잰다 (0 = 깨끗, 1 = 표대로). */
let keptAt: [Float] = [0, 16, 48, 80, 112, 144, 176, 208, 240, 255]
let kept: [Float] = [0.12, 0.255, 0.51, 0.67, 0.775, 0.845, 0.895, 0.94, 0.972, 1]
func keptShare(_ a: Float) -> Float {
  var i = 0
  while i < keptAt.count - 2 && a > keptAt[i + 1] { i += 1 }
  return kept[i] + (kept[i + 1] - kept[i]) * max(0, min(1, (a - keptAt[i]) / (keptAt[i + 1] - keptAt[i])))
}
func fixEdge(_ im: Picture) -> (Picture, Float) {
  func luma(_ c: [Plane], _ i: Int) -> Float { 0.299 * c[0].d[i] + 0.587 * c[1].d[i] + 0.114 * c[2].d[i] }
  let inner = bleed(im, rings: 4, edgeToo: true), (lo, hi) = around(im.a, 2), n = im.w * im.h
  var bins = [[Float]](repeating: [], count: 6)
  for i in 0..<n {
    let a = im.a.d[i]
    if a >= 32 && a < 224 && lo.d[i] < 4 && hi.d[i] >= 250 {
      let want = luma(inner, i)
      if want > 60 { bins[Int((a - 32) / 32)].append(log(max(luma(im.c, i), 1) / want)) }
    }
  }
  var num: Float = 0, den: Float = 0
  for (b, v) in bins.enumerated() where v.count >= 15 {
    let mid = v.sorted()[v.count / 2], x = log(keptShare(Float(b) * 32 + 48))
    num += mid * x * Float(v.count); den += x * x * Float(v.count)
  }
  let mixed = den > 0 ? max(0, min(1.3, num / den)) : 0
  if mixed < 0.25 { return (im, mixed) }
  var o = im
  for i in 0..<n {
    let a = im.a.d[i]
    if a >= 4 && a < 250 && lo.d[i] < 4 {
      let g = 1 / max(0.12, pow(keptShare(a), mixed))
      for k in 0..<3 { o.c[k].d[i] = min(255, im.c[k].d[i] * g) }
    }
  }
  return (o, mixed)
}

/* ── 신경망 ── 3×3 합성곱 48장을 여섯 겹(겹마다 둘) 쌓고, 두 배로 늘린 그림에 고칠 만큼만 더한다 */
final class Net {
  let wide = 48, blocks = 6, pad = 8
  let weights: [Float], gpu = MTLCreateSystemDefaultDevice()!
  lazy var queue = gpu.makeCommandQueue()!
  private var made: [String: (MPSGraph, MPSGraphTensor, MPSGraphTensor)] = [:]

  init(_ path: String) {
    guard let d = FileManager.default.contents(atPath: path) else { die("가중치가 없음: \(path)") }
    weights = d.withUnsafeBytes { $0.bindMemory(to: Float16.self).map(Float.init) }
  }
  private func shape(_ s: [Int]) -> [NSNumber] { s.map { NSNumber(value: $0) } }

  private func build(_ H: Int, _ W: Int) -> (MPSGraph, MPSGraphTensor, MPSGraphTensor) {
    if let m = made["\(W)x\(H)"] { return m }
    let g = MPSGraph(); var at = 0
    func take(_ s: [Int]) -> MPSGraphTensor {
      let n = s.reduce(1, *); defer { at += n }
      return g.constant(weights[at..<at + n].withUnsafeBytes { Data($0) }, shape: shape(s), dataType: .float32)
    }
    func conv(_ x: MPSGraphTensor, _ i: Int, _ o: Int) -> MPSGraphTensor {
      let w = take([3, 3, i, o]), b = take([1, 1, 1, o])
      let d = MPSGraphConvolution2DOpDescriptor(
        strideInX: 1, strideInY: 1, dilationRateInX: 1, dilationRateInY: 1, groups: 1,
        paddingStyle: .TF_SAME, dataLayout: .NHWC, weightsLayout: .HWIO)!
      return g.addition(g.convolution2D(x, weights: w, descriptor: d, name: nil), b, name: nil)
    }
    let x = g.placeholder(shape: shape([1, H, W, 3]), dataType: .float32, name: nil)
    let first = conv(g.subtraction(x, g.constant(0.5, dataType: .float32), name: nil), 3, wide)
    var h = first
    for _ in 0..<blocks { h = g.addition(h, conv(g.reLU(with: conv(h, wide, wide), name: nil), wide, wide), name: nil) }
    h = g.addition(first, conv(h, wide, wide), name: nil)
    let fix = g.depth(
      toSpace2DTensor: conv(g.reLU(with: h, name: nil), wide, 12), widthAxis: 2, heightAxis: 1, depthAxis: 3,
      blockSize: 2, usePixelShuffleOrder: true, name: nil)
    let twice = g.resize(
      x, size: shape([H * 2, W * 2]), mode: .bilinear, centerResult: true, alignCorners: false, layout: .NHWC, name: nil)
    let m = (g, x, g.addition(twice, fix, name: nil))
    made["\(W)x\(H)"] = m
    return m
  }
  private func once(_ c: [Plane]) -> [Plane] {
    let w0 = c[0].w, h0 = c[0].h, w = w0 + 2 * pad, h = h0 + 2 * pad
    var a = [Float](repeating: 0, count: w * h * 3)
    for y in 0..<h { for x in 0..<w {
      let i = max(0, min(h0 - 1, y - pad)) * w0 + max(0, min(w0 - 1, x - pad))
      for k in 0..<3 { a[(y * w + x) * 3 + k] = c[k].d[i] / 255 }
    } }
    let (g, x, y) = build(h, w)
    let feed = MPSGraphTensorData(
      device: MPSGraphDevice(mtlDevice: gpu), data: a.withUnsafeBytes { Data($0) }, shape: shape([1, h, w, 3]), dataType: .float32)
    let out = g.run(with: queue, feeds: [x: feed], targetTensors: [y], targetOperations: nil)[y]!
    var r = [Float](repeating: 0, count: w * h * 12)
    out.mpsndarray().readBytes(&r, strideBytes: nil)
    var o = [Plane(w0 * 2, h0 * 2), Plane(w0 * 2, h0 * 2), Plane(w0 * 2, h0 * 2)]
    for yy in 0..<h0 * 2 { for xx in 0..<w0 * 2 {
      let i = ((yy + 2 * pad) * w * 2 + xx + 2 * pad) * 3
      for k in 0..<3 { o[k].d[yy * w0 * 2 + xx] = r[i + k] * 255 }
    } }
    return o
  }
  /// 뒤집고 돌린 여덟 가지로 키워 평균한다 — 한 번만 하는 것보다 윤곽이 고르다
  func twice(_ c: [Plane]) -> [Plane] {
    func turn(_ p: Plane, _ m: Int, back: Bool) -> Plane {
      let t = m & 4 != 0; var o = Plane(t ? p.h : p.w, t ? p.w : p.h)
      let W = back ? p.w : o.w, H = back ? p.h : o.h
      for y in 0..<H { for x in 0..<W {
        var u = x, v = y
        if m & 1 != 0 { u = W - 1 - u }
        if m & 2 != 0 { v = H - 1 - v }
        if t { swap(&u, &v) }
        if back { o.d[v * o.w + u] = p.d[y * W + x] } else { o.d[y * W + x] = p.d[v * p.w + u] }
      } }
      return o
    }
    var sum = c.map { Plane($0.w * 2, $0.h * 2) }
    for m in 0..<8 {
      let r = once(c.map { turn($0, m, back: false) }).map { turn($0, m, back: true) }
      for k in 0..<3 { for i in 0..<sum[k].d.count { sum[k].d[i] += r[k].d[i] / 8 } }
    }
    return sum.map { p in var q = p; for i in 0..<q.d.count { q.d[i] = max(0, min(255, q.d[i])) }; return q }
  }
}

/* ── 차례 ── */
let args = CommandLine.arguments.dropFirst().filter { !$0.hasPrefix("--") }
let fix = CommandLine.arguments.contains("--fix-edge")
guard args.count == 4, let side = Int(args[2]) else {
  die("사용법: enlarge <그림> <나갈 그림.png> <한 변> <가중치> [--fix-edge]")
}
var im = read(args[0]); let was = "\(im.w)×\(im.h)"; var mixed: Float = 0, times = 0
if fix { (im, mixed) = fixEdge(im) }
if max(im.w, im.h) < side {
  let net = Net(args[3])
  while max(im.w, im.h) < side {
    let c = net.twice(bleed(im)), t = net.twice([im.a, im.a, im.a])
    var a = Plane(im.w * 2, im.h * 2)
    for i in 0..<a.d.count {
      let v = (t[0].d[i] + t[1].d[i] + t[2].d[i]) / 3
      a.d[i] = v < 3 ? 0 : v > 252 ? 255 : v      // 빈 곳에 남는 옅은 얼룩과 속의 자잘한 구멍을 없앤다
    }
    im = Picture(w: im.w * 2, h: im.h * 2, c: c, a: a); times += 1
  }
}
im = fit(im, side)
write(im, args[1])
print("\(was) → \(im.w)×\(im.h)" + (times > 0 ? " (\(times)번 키움)" : "") + (mixed >= 0.25 ? " · 윤곽 색 바로잡음" : ""))
