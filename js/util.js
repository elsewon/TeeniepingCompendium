/* ===== 티니핑 도감 — 공용 유틸 ===== */
/* 데이터는 data/teeniepings.js 가 window.TEENIEPINGS 배열로 주입한다.
   (file:// 로 직접 열어도 동작하도록 fetch 대신 <script> 로딩 사용) */

const DATA = (window.TEENIEPINGS || []).slice();
const BY_ID = Object.fromEntries(DATA.map((t) => [t.id, t]));

function getAll() { return DATA; }
function getById(id) { return BY_ID[id] || null; }
function uniqueSeasons() {
  const seen = new Map();
  DATA.forEach((t) => { if (!seen.has(t.season)) seen.set(t.season, t.seasonKey); });
  return [...seen.entries()].map(([label, key]) => ({ label, key }));
}
function uniqueGrades() {
  const order = ["로열", "레전드", "일반", "빌런"];
  const set = new Set(DATA.map((t) => t.grade));
  return order.filter((g) => set.has(g));
}

/* 이름의 대표 글자(플레이스홀더용) */
function coreChar(name) {
  const n = (name || "?").replace(/핑$/, "");
  return n.charAt(n.length - 1) || name.charAt(0) || "?";
}

/* 색상 유틸: hex 밝기 조절 */
function shade(hex, amt) {
  const h = hex.replace("#", "");
  const num = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  let r = (num >> 16) + amt, g = ((num >> 8) & 0xff) + amt, b = (num & 0xff) + amt;
  r = Math.max(0, Math.min(255, r)); g = Math.max(0, Math.min(255, g)); b = Math.max(0, Math.min(255, b));
  return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

/* 플레이스홀더 SVG 생성 — 실제 이미지가 없을 때 사용.
   images/<id>.webp 파일이 있으면 그걸 우선 쓰도록 imageMarkup 에서 처리. */
function placeholderSVG(t, size) {
  const s = size || 300;
  const c = t.colorHex || "#ff8fb7";
  const light = shade(c, 46), dark = shade(c, -30);
  const ch = coreChar(t.nameKo);
  const gid = "g_" + t.id.replace(/[^a-z0-9]/gi, "");
  return `<svg viewBox="0 0 ${s} ${s}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${t.nameKo}">
  <defs>
    <linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${light}"/>
      <stop offset="1" stop-color="${c}"/>
    </linearGradient>
  </defs>
  <rect width="${s}" height="${s}" fill="url(#${gid})"/>
  <g opacity="0.9">
    <ellipse cx="${s / 2}" cy="${s * 0.58}" rx="${s * 0.30}" ry="${s * 0.28}" fill="#fff" opacity="0.92"/>
    <circle cx="${s * 0.41}" cy="${s * 0.54}" r="${s * 0.035}" fill="${dark}"/>
    <circle cx="${s * 0.59}" cy="${s * 0.54}" r="${s * 0.035}" fill="${dark}"/>
    <circle cx="${s * 0.41}" cy="${s * 0.532}" r="${s * 0.012}" fill="#fff"/>
    <circle cx="${s * 0.59}" cy="${s * 0.532}" r="${s * 0.012}" fill="#fff"/>
    <ellipse cx="${s * 0.35}" cy="${s * 0.60}" rx="${s * 0.028}" ry="${s * 0.018}" fill="${c}" opacity="0.5"/>
    <ellipse cx="${s * 0.65}" cy="${s * 0.60}" rx="${s * 0.028}" ry="${s * 0.018}" fill="${c}" opacity="0.5"/>
    <path d="M ${s * 0.45} ${s * 0.63} Q ${s * 0.5} ${s * 0.68} ${s * 0.55} ${s * 0.63}" stroke="${dark}" stroke-width="${s * 0.012}" fill="none" stroke-linecap="round"/>
    <text x="${s / 2}" y="${s * 0.24}" font-family="system-ui, sans-serif" font-size="${s * 0.16}" font-weight="800" fill="#fff" text-anchor="middle" opacity="0.95">${ch}</text>
  </g>
</svg>`;
}

/* 그림 주소. 목록은 176장을 한꺼번에 불러오므로 작은 썸네일(480px)을, 상세·퀴즈처럼
   크게 보여 주는 곳은 큰 그림(1024px)을 쓴다 (size 는 호출부가 넘기는 표시 크기 —
   카드 260, 상세 320, 퀴즈 380). 요즘 휴대폰은 화면이 3배로 촘촘해 표시 크기의 3배가
   있어야 또렷하다. 둘 다 WebP 다.
   ?v=<이미지 해시> — 그림을 고쳐 배포했을 때 브라우저가 캐시된 옛 그림을 계속 보여
   주는 것을 막는다. 그림이 그대로면 해시도 그대로라 캐시가 유지된다.
   퀴즈가 다음 문제의 그림을 미리 받아 둘 때도 이 주소를 써야 캐시가 맞는다. */
function imageSrc(t, size, prefix) {
  const useThumb = size && size <= 300;
  const dir = prefix || "";
  const v = t.imgv ? "?v=" + t.imgv : "";
  return (useThumb
    ? dir + "images/thumb/" + t.id + ".webp"
    : dir + "images/" + t.id + ".webp") + v;
}

/* 이미지 마크업: images/<id>.webp 를 시도하고, 실패 시 플레이스홀더 SVG 로 대체.
 * eager 를 주면 곧바로 받는다. 목록처럼 여럿이 깔리는 곳은 lazy 로 두어 보이는 것부터
 * 받지만, 퀴즈의 큰 그림 한 장은 곧바로 받아야 한다 — lazy 로 두면 사파리가 스크롤
 * 같은 계기가 있을 때까지 미루기도 해서, 카운트다운이 그림을 기다리는 동안 몇 초씩
 * 비었다.
 *
 * 목록 카드(size 260)는 폭 380px 이하인 폰에서 한 줄에 하나씩 304px 로 크게 놓인다
 * (styles.css). 그 폰에서만 썸네일(480px) 대신 큰 그림을 받게 한다. 나머지 화면은 카드가
 * 작아 썸네일로 넉넉하다 — sizes 의 160px 은 화면이 3배로 촘촘해도 썸네일을 고르게 하는
 * 값이다. */
function imageMarkup(t, size, prefix, eager) {
  const src = imageSrc(t, size, prefix);
  const wide = size > 200 && size <= 300
    ? ` srcset="${src} 480w, ${imageSrc(t, 1024, prefix)} 1024w" sizes="(max-width: 380px) 304px, 160px"`
    : "";
  return `<img src="${src}"${wide} alt="${t.nameKo}" loading="${eager ? "eager" : "lazy"}"${eager ? ' fetchpriority="high"' : ""}
    onerror="this.outerHTML=this.getAttribute('data-fallback')"
    data-fallback="${placeholderSVG(t, size).replace(/"/g, "&quot;").replace(/'/g, "&#39;")}">`;
}

/* URL 쿼리 파라미터 */
function qparam(name) {
  return new URLSearchParams(location.search).get(name);
}

/* ===== 개별 페이지 주소 =====
   개별 페이지는 p/<id>.html 로 미리 만들어 둔 정적 파일이다
   (node tools/build-pages.mjs). 목록·퀴즈가 있는 루트에서는 "p/<id>.html" 로,
   개별 페이지끼리는 같은 폴더라 파일 이름만으로 가리킨다.

   폴더(p/<id>/index.html)가 아니라 파일 하나로 두는 이유: file:// 로 열었을 때
   폴더 주소를 누르면 사파리가 파인더를 열어 버린다. */
function inPingPage() {
  return /\/p\/[^/]+\.html$/.test(location.pathname);
}
function currentPingId() {
  const m = location.pathname.match(/\/p\/([^/]+)\.html$/);
  return m ? decodeURIComponent(m[1]) : null;
}
function pingHref(id) {
  return (inPingPage() ? "" : "p/") + encodeURIComponent(id) + ".html";
}

/* ===== 무작위 티니핑 보기 =====
   상단 바의 🔮 버튼. 모든 페이지가 util.js 를 쓰므로 여기 한 곳에 둔다.
   개별 페이지는 데이터 전체(149KB)를 싣지 않으므로 id 목록만 담은
   data/ping-ids.js 를 쓴다. 목록·퀴즈는 전체 데이터가 있어 거기서 뽑는다. */
function gotoRandomTeenieping() {
  const ids = window.PING_IDS || getAll().map((t) => t.id);
  if (!ids.length) return;
  // 개별 페이지에서 눌렀을 때 지금 보고 있는 티니핑이 또 나오지 않도록 제외
  const current = currentPingId();
  const pool = ids.length > 1 ? ids.filter((x) => x !== current) : ids;
  location.href = pingHref(pool[Math.floor(Math.random() * pool.length)]);
}

document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-random]");
  if (!el) return;
  e.preventDefault();
  gotoRandomTeenieping();
});

/* ===== 짧은 알림 =====
   누른 버튼 바로 아래에 잠깐 떴다 사라지는 말풍선. 좋아요(js/page.js)와 말해서 찾기·맞히기의
   마이크(js/list.js · js/quiz.js)가 쓴다. */
let toastTimer = null;
function showToast(msg, anchor) {
  let box = document.querySelector(".toast");
  if (!box) {
    box = document.createElement("div");
    box.className = "toast";
    box.setAttribute("role", "status");
    document.body.appendChild(box);
  }
  box.textContent = msg;

  // 누른 버튼 바로 아래·오른쪽 끝에 맞춰 띄운다. 버튼을 주지 않으면 헤더 오른쪽 끝의
  // 공룡 도감 링크 아래(공유 버튼이 있던 자리), 그것도 없으면 화면 오른쪽 위
  const btn = anchor || document.querySelector(".sibling");
  const r = btn ? btn.getBoundingClientRect() : null;
  box.style.top = (r ? r.bottom + 10 : 70) + "px";
  box.style.right = Math.max(12, r ? window.innerWidth - r.right : 20) + "px";

  // 방금 붙인 요소는 한 프레임 뒤에 클래스를 줘야 전환 효과가 살아난다
  requestAnimationFrame(() => box.classList.add("show"));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => box.classList.remove("show"), 2000);
}

/* ===== 좋아요 기록 =====
   이 기기에서 누른 것만 localStorage 에 남긴다. 서버에 묻지 않으므로 기기마다 다르다. */
function rememberLike(id) {
  try { localStorage.setItem("ping-liked-" + id, "1"); } catch { /* 막혀 있어도 이번 한 번은 센다 */ }
}

function likedIds() {
  try {
    const ids = Object.keys(localStorage).map((key) => (key.match(/^ping-liked-(.+)$/) || [])[1]);
    return new Set(ids.filter(Boolean));
  } catch {
    return new Set();             // 사파리 비공개 모드 등에서 막히면 빈 채로 둔다
  }
}

/* 떠나 있는 동안 좋아요가 바뀌었으면 돌아왔을 때 redraw 를 부른다. 좋아요를 그리는 화면은 모두 이것을 쓴다.
   뒤로 가면 브라우저가 떠날 때의 화면을 그대로 되살리고(bfcache) 다른 탭의 화면도 그대로 남아 있다.
   visibilitychange 는 두 경우에 다 온다 — pageshow 는 뒤로 갔을 때만, storage 는 다른 탭에서 바꿨을 때만 온다. */
function onLikesChanged(redraw) {
  let count = likedIds().size;
  document.addEventListener("visibilitychange", () => {
    const countNow = likedIds().size;
    if (document.visibilityState !== "visible" || countNow === count) return;
    count = countNow;
    redraw();
  });
}

/* ===== 통계 요청 시간 제한 =====
   통계 서버(Cloudflare Worker)가 이따금 몇 초씩 늦게 답한다. 시간 제한이 없으면
   그동안 "불러오는 중…" 인 채로 매달려 고장 난 것처럼 보인다. 5초면 물러난다 —
   통계는 부가 기능이라 못 받아도 사이트는 그대로 동작한다.

   AbortSignal.timeout 은 좀 지난 브라우저에 없다. 없으면 직접 만들어 쓴다. */
function timeoutSignal(ms) {
  if (typeof AbortSignal !== "undefined" && AbortSignal.timeout) {
    return AbortSignal.timeout(ms);
  }
  const c = new AbortController();
  setTimeout(() => c.abort(), ms);
  return c.signal;
}

const STATS_TIMEOUT = 5000;

/* ===== 이름 읽어 주기 =====
   이름 옆 동그란 버튼. 한글을 아직 못 읽는 아이도 이름을 확인할 수 있게
   브라우저 음성 합성(Web Speech)으로 이름만 짧게 읽어 준다.
   상세·퀴즈·인기 차트 세 곳이 같은 버튼을 쓰므로 여기 한 곳에 둔다.

   버튼을 <a>·<button> 안에 넣으면 안 된다 (누를 수 있는 것 안의 누를 수 있는 것).
   그래서 부르는 쪽은 언제나 이름 옆 '형제' 자리에 놓는다. */

/* 아이콘은 이모지가 아니라 인라인 SVG 다 —
   currentColor 를 따라가므로 분홍 테마에 맞고, 기기에 그 이모지가 있는지
   따질 일도 없다 (🗣️ 는 글꼴에 따라 두부로 나오고, 작게 줄이면 어두운
   덩어리로 뭉개진다). 읽는 동안에는 테두리가 번진다 — css 의 audio-pulse. */
const SPEAK_ICON =
  '<svg class="speak-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor"' +
  ' stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  '<path d="M11.8 5 7.3 9H4.3v6h3L11.8 19z" fill="currentColor"/>' +
  '<path d="M15.3 9.2a4 4 0 0 1 0 5.6"/>' +
  '<path d="M18 6.6a8 8 0 0 1 0 10.8"/></svg>';

/* 버튼 마크업. 이름은 속성에 들어가므로 꺾쇠·따옴표만 막아 준다.
   said 를 주면 이름 대신 그 글을 읽는다 — 인기 차트가 이름 앞에 순위를 붙인다(js/rank.js). */
function speakBtnHTML(name, cls, said) {
  const attr = (s) => String(s || "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const n = attr(name);
  return `<button class="speak-btn${cls ? " " + cls : ""}" type="button" data-speak="${said ? attr(said) : n}"` +
    ` aria-label="${n} 이름 듣기" title="이름 듣기">${SPEAK_ICON}</button>`;
}

/* 글 덩어리를 읽어 주는 버튼. 소개·마법은 칸 제목 옆에 들어가고, 에피소드와 낱말 풀이는
   회차마다·풀이마다 이름 옆에 들어가 그 항목만 읽는다(아래 클릭 처리기).
   글을 data-speak 에 옮겨 적지 않는다 — 설명은 수백 자라 그대로 베끼면 페이지가
   그만큼 무거워진다(176장을 미리 만들어 두므로 더 그렇다). 값 없는 data-speak 로
   표시만 해 두고, 누를 때 감싸고 있는 칸의 글을 읽는다. */
function speakBlockBtnHTML(label) {
  const l = String(label || "읽어 주기")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  return `<button class="speak-btn speak-block" type="button" data-speak` +
    ` aria-label="${l}" title="${l}">${SPEAK_ICON}</button>`;
}

/* 목록을 차례로 읽어 주는 버튼 (인기 차트의 순위 제목 옆). data-speak 를 달지 않는다 —
   달면 아래 처리기가 먼저 받아 제목 글을 읽어 버린다. 무엇을 읽을지는 부르는 쪽이
   정해 speakSeries 에 넘긴다. */
function speakListBtnHTML(label) {
  const l = String(label || "차례로 읽어 주기")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  return `<button class="speak-btn" type="button" aria-label="${l}" title="${l}">${SPEAK_ICON}</button>`;
}

/* 읽어 주기.
   - 읽는 중에 같은 버튼을 누르면 멈춘다.
   - 읽는 중에 다른 버튼을 누르면 읽던 것을 멈추고 새 이름을 읽는다.

   seq 는 뒤늦게 도착한 신호를 걸러 내는 표. cancel() 이 뒤늦게 부르는 onend 나
   시간으로 걸어 둔 보험이, 이미 다음 이름을 읽는 중에 깨어나 남의 상태를
   끄는 일을 막는다. */
let speakingBtn = null;
let speakSeq = 0;
let seriesId = 0;               // 이어 읽기 한 벌을 가리키는 표
let seriesTimer = null;
let seriesBtn = null;           // 이어 읽기를 켠 버튼 — 다 읽을 때까지 뛴다 (speakSeries)

function stopSpeaking() {
  speakSeq++;                     // 이 뒤에 오는 옛 신호는 모두 무시한다
  seriesId++;                     // 이어 읽기도 여기서 끊는다
  clearTimeout(seriesTimer);
  seriesTimer = null;
  if (seriesBtn) seriesBtn.classList.remove("speaking");
  seriesBtn = null;
  if (speakingBtn) speakingBtn.classList.remove("speaking");
  speakingBtn = null;
  try { window.speechSynthesis.cancel(); } catch { /* 못 멈춰도 표시는 되돌린다 */ }
}

/* 사파리는 cancel() 뒤 엔진이 멈춘 상태로 남아 다음 발화를 삼킬 때가 있다.
   speak 직후 resume() 을 한 번 불러 풀어 준다 (다른 브라우저에서는 하는 일이 없다). */
function pushUtterance(u) {
  const synth = window.speechSynthesis;
  synth.speak(u);
  try { synth.resume(); } catch { /* 없는 브라우저도 있다 */ }
}

/* 한 낱말을 읽는다. 멈추는 일은 하지 않는다 — 이어 읽기가 제 차례를 스스로 끊지
   않도록, 멈출지는 부르는 쪽이 정한다.
   btn 을 주면 읽는 동안 그 버튼이 펄스로 뛴다 (css 의 audio-pulse). */
/* 소리로 낼 글로 다듬는다.
   두 마리를 묶은 이름(「커핑&머핑」·「노라핑&노리핑」)의 & 를 엔진이 "앰퍼샌드"
   처럼 기호 이름 그대로 읽어 버린다. 눈으로는 & 가 맞으니 화면은 그대로 두고,
   읽을 때만 빈칸으로 바꿔 두 이름을 나란히 읽게 한다 — 지워 붙이면 "커핑머핑"
   한 낱말이 되어 두 마리인 줄 모른다. */
function forSpeech(text) {
  return String(text).replace(/&/g, " ").replace(/\s+/g, " ").trim();
}

function speakOne(text, btn, onDone) {
  const synth = window.speechSynthesis;
  if (!synth || !text) return;

  const said = forSpeech(text);
  const u = new SpeechSynthesisUtterance(said);
  u.lang = "ko-KR";
  u.rate = 0.9;     // 아이가 따라 들을 수 있게 조금 천천히
  u.pitch = 1.15;
  const ko = (synth.getVoices() || []).find((v) => /^ko/i.test(v.lang || ""));
  if (ko) u.voice = ko;

  const token = ++speakSeq;
  let finished = false;
  const done = () => {
    // onend 와 아래 시간 보험이 둘 다 깨어날 수 있다. 한 번만 돌게 막아 두지 않으면
    // 이어 읽기가 한 칸씩 건너뛴다.
    if (finished || token !== speakSeq) return;
    finished = true;
    if (speakingBtn) speakingBtn.classList.remove("speaking");
    speakingBtn = null;
    if (onDone) onDone();
  };
  u.onend = done;
  u.onerror = done;
  // onend 를 주지 않는 브라우저가 있어 시간으로도 끈다. 이름 한 낱말과
  // 수백 자짜리 줄거리는 걸리는 시간이 아주 다르므로 글 길이에 맞춰 잡는다.
  setTimeout(done, Math.max(5000, said.length * 600));

  speakingBtn = btn || null;
  if (btn) btn.classList.add("speaking");
  // 취소 직후라도 speak 는 곧바로 부른다 — 미룰 까닭이 없다. 흐름 밖의 발화를 iOS 가
  // 허용하는 것은 흐름 안에서 한 번 깨워 둔 뒤다(primeSpeech). 맥은 처음부터 허용한다.
  pushUtterance(u);
}

function speakText(text, btn) {
  const synth = window.speechSynthesis;
  if (!synth || !text) return;
  const again = speakingBtn != null && speakingBtn === btn;
  // 아래 보험이 먼저 깨어나 표시만 꺼진 뒤라도 겹쳐 읽지 않도록 실제 상태도 함께 본다.
  // 이어 읽기(speakSeries)는 이름과 이름 사이 쉬는 참에도 살아 있다(seriesTimer) — 그때는 읽는
  // 소리가 없어 멈추지 않으면, 새 글을 읽은 뒤 남은 이름을 마저 읽었다.
  if (speakingBtn || synth.speaking || seriesTimer) stopSpeaking();
  if (again) return;              // 같은 버튼을 다시 누른 것 = 멈추기
  speakOne(text, btn);
}

/* iOS 사파리는 첫 발화를 누른 흐름 안에서 해야 그 뒤의 발화를 허용한다 — WebKit 이 iOS 에서만
   거는 제한으로, 흐름 안에서 한 번 speak() 하면 그 페이지에서는 풀린다. 선택지 이어 읽기와
   이름 맞히기의 정답 읽기는 첫 발화가 흐름 밖(텀 뒤·3초 뒤)이라, 누른 그 순간 소리 없는
   발화를 흘려 엔진을 깨워 둔다. 맥에는 이 제한이 없어 맥에서 재 본 것만 믿고 이 깨우기를
   뺐다가 아이폰에서 정답 읽기가 조용해졌다 — speak 는 불렸는데 start 가 오지 않았다. */
function primeSpeech() {
  const synth = window.speechSynthesis;
  if (!synth) return;
  try {
    const u = new SpeechSynthesisUtterance(" ");
    u.volume = 0;
    synth.speak(u);
  } catch { /* 못 깨워도 버튼 누르기는 그대로 된다 */ }
}

/* 이름 여럿을 텀을 두고 차례로 읽는다 (이름 맞히기의 선택지 셋, 인기 차트의 순위 목록).
   items 는 { text, btn } 목록 — btn 을 주면 읽는 동안 그 버튼이 펄스로 뛴다.
   나타나고 gap 만큼 쉰 뒤 첫 이름을 읽고, 하나가 끝날 때마다 다시 gap 만큼 쉰다.
   쉬는 참이 있어야 아이가 방금 들은 이름을 그림과 맞춰 볼 틈이 생긴다.
   첫 이름은 누른 흐름 밖(gap 뒤)에서 읽으므로 흐름 안인 지금 엔진을 깨워 둔다(위).

   btn 은 이어 읽기를 켠 버튼이다 (인기 차트의 순위 제목 옆). 마지막 이름을 다 읽을
   때까지 뛰고, 그동안 다시 누르면 멈춘다 — speakText 의 "같은 버튼 = 멈추기" 와 같다.
   그래서 마지막 이름이 끝나면 텀을 더 두지 않고 곧바로 끝낸다. 그 텀 동안 버튼이 더
   뛰면 다 읽은 줄 알고 다시 누른 손이 처음부터 듣는 대신 멈추기를 누르게 된다. */
function speakSeries(items, btn, gap = 500) {
  const list = (items || []).filter((it) => it && it.text);
  if (!window.speechSynthesis || !list.length) return;
  const again = btn != null && btn === seriesBtn;
  stopSpeaking();
  if (again) return;              // 같은 버튼을 다시 누른 것 = 멈추기
  primeSpeech();                  // 흐름 안에서 미리 깨워 둔다 (iOS)
  const id = seriesId;            // stopSpeaking 이 올려 둔 이번 벌의 표
  seriesBtn = btn || null;
  if (seriesBtn) seriesBtn.classList.add("speaking");
  let i = 0;
  const step = () => {
    if (id !== seriesId) return;                            // 그새 멈췄다
    const it = list[i++];
    speakOne(it.text, it.btn, () => {
      if (id !== seriesId) return;
      if (i < list.length) { seriesTimer = setTimeout(step, gap); return; }
      // 다 읽었다 — 이어 읽기가 끝났다는 표시
      seriesTimer = null;
      if (seriesBtn) seriesBtn.classList.remove("speaking");
      seriesBtn = null;
    });
  };
  seriesTimer = setTimeout(step, gap);
}

/* 화면을 떠날 때 읽던 것을 멈춘다 — 다른 페이지로 가기·뒤로 가기·새로고침 모두.
   크롬은 페이지가 바뀌어도 읽던 소리를 이어 간다(합성기가 페이지 밖에서 돈다).
   목록에서 이름을 듣다가 그 카드를 누르면 상세 페이지 위에서 목록의 목소리가 마저
   나오고, 뒤로 가기로 되살아난(bfcache) 페이지는 '읽는 중' 표시(.speaking)를 그대로
   안고 돌아온다. 한 페이지 안에서 화면이 바뀔 때 — 이름 맞히기의 다음 문제·난도 화면,
   인기 차트의 기간 넘기기, 목록 다시 그리기 — 는 그 페이지가 직접 stopSpeaking 을 부른다. */
/* tools/build-pages.mjs 가 이 파일을 addEventListener 없는 가짜 window 로 싣는다
   (imageMarkup·speakBtnHTML 만 쓰려고). 거기서 넘어지지 않게 있는지 보고 건다. */
if (typeof window.addEventListener === "function") {
  window.addEventListener("pagehide", stopSpeaking);
}

document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-speak]");
  if (!btn) return;
  e.preventDefault();
  // 이 처리기는 document 에 달려 있어, 여기 닿았을 때는 중간 요소의 처리기가
  // 이미 지나간 뒤다. 안쪽에 든 버튼이 바깥을 누른 것처럼 보이는 일은
  // 감싼 쪽에서 막는다 (js/quiz.js 의 [data-speak] 확인).
  /* 값이 없는 data-speak 는 "나를 감싼 칸을 읽어라"는 뜻이다.
     칸 제목(h3) 옆의 버튼은 그 칸(.info-block)의 문단을 읽는다 — 제목은 빼고.
     항목(li) 안의 버튼은 그 항목만 읽는다 — 에피소드와 낱말 풀이는 칸 제목 대신 회차마다·
     풀이마다 이름 옆에 버튼이 있다(tools/build-pages.mjs 의 episodesHTML · notesHTML).
     칸을 못 찾으면 예전처럼 감싼 요소의 글을 읽는다.
     줄거리의 낱말 풀이 번호(<sup class="note-ref">)는 빼고 읽는다 — 그대로 두면
     「로미1가」처럼 숫자가 이름에 붙어 읽힌다. */
  const box = btn.closest("li, .info-block");
  const ps = box ? [...box.querySelectorAll("p")] : [];
  const spoken = (el) => {
    const copy = el.cloneNode(true);
    copy.querySelectorAll(".note-ref").forEach((n) => n.remove());
    return copy.textContent.trim();
  };
  const text = btn.dataset.speak
    || (ps.length ? ps.map(spoken).filter(Boolean).join(" ")
                  : (btn.parentElement ? btn.parentElement.textContent.trim() : ""));
  speakText(text, btn);
});

/* 목소리를 낼 수 없는 브라우저에서는 버튼을 아예 감춘다 (css 의 .no-tts).
   눌러도 아무 일이 없는 버튼이 남는 편보다 안 보이는 편이 낫다 — 좋아요와 같은 판단. */
/* 페이지를 열 때 합성기를 미리 깨우지 않는다. 한때 크롬의 첫 getVoices() 가 비어 있다고
   여기서 한 번 불러 목록을 채워 두었는데, 맥 사파리는 음성 합성기가 이미 깨어 있는 상태에서
   만든 첫 AudioContext 에 큰 출력 버퍼를 준다 — 이름 맞히기의 비프가 화면보다 160ms 늦게
   났고(합성기 전에 만든 컨텍스트는 5ms), 이 한 줄을 빼자 사라졌다. 크롬은 lang 만으로도
   맞는 목소리를 고르고, 첫 발화가 목록을 채운다. */
if (typeof document !== "undefined" && document.documentElement && !window.speechSynthesis) {
  document.documentElement.classList.add("no-tts");
}
