#!/usr/bin/env python3
"""그림 마무리 — 배경을 비운 그림을 사이트에 싣는 꼴로 만든다.

  images/<id>.webp        상세·퀴즈용 (1024px)
  images/thumb/<id>.webp  목록 카드용 (480px)

큰 그림은 아이폰의 이름 맞히기에서 가로 327~374px 자리에 놓이고, 화면이 3배로 촘촘해 981~1122px 을 쓴다.
목록 카드는 같은 아이폰에서 440~530px 이다. 예전 값(512·400)은 화면이 2배인 아이패드에 맞춘
것이라 아이폰에서는 브라우저가 그림을 늘려 보여 주고 있었다.

원본이 1024px 보다 작으면 tools/enlarge.swift 로 키운다(우리 그림으로 배운 작은 신경망).
맥이 아니거나 swiftc 가 없으면 란초스로 늘린다 — 흐리지만 자리는 맞는다.

저장은 cwebp 로 한다(brew install webp). 같은 용량에서 파이썬 Pillow 보다 색 경계가 훨씬
깨끗하다. WebP 는 색을 밝기의 절반 크기로 줄여 담는데, -sharp_yuv 가 그때 번지는 분홍·빨강
윤곽을 잡아 준다. 알파는 줄이지 않는다(-alpha_q 100). 없으면 Pillow 로 저장한다.

사용법:
  python3 tools/make-thumbs.py             images/ 에 받아 둔 PNG 를 모두 마무리하고 PNG 는 지운다
  python3 tools/make-thumbs.py <id>...     썸네일만 큰 그림에서 다시 만든다
"""
import glob
import os
import shutil
import subprocess
import sys
import tempfile

from PIL import Image, ImageChops, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = os.path.join(ROOT, "images")
THUMB = os.path.join(IMG, "thumb")
FULL_MAX, THUMB_MAX = 1024, 480
FULL_Q, THUMB_Q = 88, 86
CLT = "/Library/Developer/CommandLineTools"
_enlarge = None


def swift_env():
    """swift 를 부를 환경. Xcode 약관에 동의하지 않은 맥에서는 swift 가 그 안내만 내고 멈추므로,
       명령줄 도구가 깔려 있으면 그쪽 것을 쓴다."""
    env = dict(os.environ)
    if "DEVELOPER_DIR" not in env and os.path.exists(CLT + "/usr/bin/swiftc"):
        env["DEVELOPER_DIR"] = CLT
    return env


def enlarger():
    """tools/enlarge.swift 를 번역해 둔 실행 파일. 소스가 바뀌었을 때만 다시 번역한다."""
    global _enlarge
    if _enlarge is None:
        src = os.path.join(ROOT, "tools", "enlarge.swift")
        out = os.path.join(tempfile.gettempdir(), "teenieping-enlarge")
        try:
            if not os.path.exists(out) or os.path.getmtime(out) < os.path.getmtime(src):
                subprocess.run(["swiftc", "-O", "-o", out, src], check=True, env=swift_env())
            _enlarge = out
        except (OSError, subprocess.CalledProcessError) as e:
            print(f"   확대 도구를 쓸 수 없어 란초스로 늘린다 ({e})")
            _enlarge = ""
    return _enlarge


def enlarge(im, side, fix_edge=False):
    """정사각 그림을 한 변이 side 가 되게 키운다. (tools/make-glossary-images.py 도 쓴다)"""
    if not enlarger():
        return im.resize((side, side), Image.LANCZOS)
    with tempfile.TemporaryDirectory() as d:
        a, b = os.path.join(d, "a.png"), os.path.join(d, "b.png")
        im.save(a, "PNG")
        cmd = [enlarger(), a, b, str(side), os.path.join(ROOT, "tools", "enlarge.weights")]
        subprocess.run(cmd + (["--fix-edge"] if fix_edge else []), check=True, stdout=subprocess.DEVNULL)
        return Image.open(b).convert("RGBA")


def to_full(im, fix_edge=False):
    """정사각 RGBA 그림을 FULL_MAX 로 맞춘다. 크면 줄이고, 작으면 키운다."""
    if max(im.size) > FULL_MAX:
        im = im.copy()
        im.thumbnail((FULL_MAX, FULL_MAX), Image.LANCZOS)
        return im
    return im if max(im.size) == FULL_MAX else enlarge(im, FULL_MAX, fix_edge)


def close_cracks(im):
    """머리카락과 얼굴 사이처럼 몇 px 폭으로 새어 있는 틈을 메운다. 배경을 비울 때 생긴 흠인데,
       큰 그림에서는 바탕색이 비쳐 실금처럼 보인다. 색은 바로 옆 색을 번지게 해 쓴다."""
    a = im.getchannel("A")
    closed = a.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5))
    crack = ImageChops.subtract(closed, a).point(lambda v: 255 if v > 10 else 0)
    if not crack.getbbox():
        return im
    solid = im.copy()
    solid.putalpha(a.point(lambda v: 255 if v >= 250 else 0).filter(ImageFilter.MinFilter(3)))
    for _ in range(3):
        wide = solid.convert("RGBa").filter(ImageFilter.GaussianBlur(2.2)).convert("RGBA")
        wide.putalpha(wide.getchannel("A").point(lambda v: 255 if v >= 26 else 0))
        wide.alpha_composite(solid)
        solid = wide
    out = Image.composite(solid.convert("RGB"), im.convert("RGB"), crack.filter(ImageFilter.MaxFilter(3)))
    out = out.convert("RGBA")
    out.putalpha(closed)
    return out


def save_webp(im, path, quality):
    """내용이 그대로면 손대지 않는다 — 아이클라우드가 같은 파일을 다시 올리지 않게."""
    with tempfile.TemporaryDirectory() as d:
        a, b = os.path.join(d, "a.png"), os.path.join(d, "b.webp")
        if shutil.which("cwebp"):
            im.save(a, "PNG")
            subprocess.run(["cwebp", "-quiet", "-m", "6", "-sharp_yuv", "-q", str(quality),
                            "-alpha_q", "100", "-alpha_filter", "none", a, "-o", b], check=True)
        else:
            im.save(b, "WEBP", quality=quality, method=6, alpha_quality=100)
        new = open(b, "rb").read()
    old = open(path, "rb").read() if os.path.exists(path) else None
    if new != old:
        with open(path, "wb") as f:
            f.write(new)
    return new != old


def make_thumb(im, pid):
    t = im.copy()
    t.thumbnail((THUMB_MAX, THUMB_MAX), Image.LANCZOS)
    return save_webp(t, os.path.join(THUMB, pid + ".webp"), THUMB_Q)


def finish(im, pid, fix_edge=False):
    """여백까지 맞춘 그림 한 장 → 큰 그림과 썸네일. 큰 그림(RGBA)을 돌려준다."""
    os.makedirs(THUMB, exist_ok=True)
    im = close_cracks(to_full(im.convert("RGBA"), fix_edge))
    save_webp(im, os.path.join(IMG, pid + ".webp"), FULL_Q)
    make_thumb(im, pid)
    return im


def main():
    if len(sys.argv) > 1:
        for pid in sys.argv[1:]:
            make_thumb(Image.open(os.path.join(IMG, pid + ".webp")).convert("RGBA"), pid)
            print(f"  images/thumb/{pid}.webp")
        return
    fresh = sorted(glob.glob(os.path.join(IMG, "*.png")))
    fresh = [f for f in fresh if os.path.basename(f) != "touch-icon.png"]
    for f in fresh:
        pid = os.path.splitext(os.path.basename(f))[0]
        im = Image.open(f)
        finish(im, pid)
        os.remove(f)
        print(f"  {pid}  {im.size[0]}px → images/{pid}.webp · thumb/{pid}.webp")

    def mb(d):
        return sum(os.path.getsize(x) for x in glob.glob(os.path.join(d, "*.webp"))) / 1024 / 1024
    print(f"마무리한 그림 {len(fresh)}장 — images/ {mb(IMG):.1f} MB · images/thumb/ {mb(THUMB):.1f} MB")


if __name__ == "__main__":
    main()
