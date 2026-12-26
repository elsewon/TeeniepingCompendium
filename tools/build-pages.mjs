/* ===== 개별 티니핑 페이지 생성 =====
 *
 *   node tools/build-pages.mjs
 *
 * 티니핑 한 마리당 완성된 정적 페이지를 p/<id>.html 로 만든다.
 *
 * 예전에는 detail.html 하나가 데이터 파일을 통째로 받아
 * 그중 한 마리를 JS 로 그렸다. 한 마리를 보려고 모든 티니핑을 받는 셈이었고,
 * 자바스크립트를 실행하지 않는 메신저 미리보기 크롤러에게는 빈 페이지로 보였다.
 * 지금은 내용을 빌드 때 미리 그려 두므로 페이지가 16KB 남짓으로 자체 완결한다.
 *
 * 머리말·꼬리말은 index.html 에서 그대로 떼어다 쓴다 (같은 내용을 세 번 적지 않으려고).
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { DATA } from "./build-data.mjs";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const OUT_DIR = path.join(ROOT, "p");
const BASE = "https://elsewon.github.io/TeeniepingCompendium";
const UP = "../";                 // p/<id>.html 에서 루트로 올라가는 길이

/* ── 데이터 ─────────────────────────────────────────────
   줄거리·관계·소품은 목록용 파일(data/teeniepings.js)에 싣지 않으므로, 원본을 합치는 build-data.mjs
   에서 바로 가져온다. 불러오기만 해도 그 파일까지 새로 맞춰진다. */
const BY_ID = Object.fromEntries(DATA.map((t) => [t.id, t]));

/* ── util.js 재사용 ───────────────────────────────────────
   이미지 태그와 플레이스홀더 SVG 는 목록·퀴즈와 똑같이 보여야 하므로
   같은 함수를 그대로 불러 쓴다 (여기서 다시 구현하면 언젠가 어긋난다). */
const sandbox = {
  window: { TEENIEPINGS: DATA },
  document: { addEventListener() {} },
  location: { pathname: "/", search: "", href: "/" },
  navigator: {},
};
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(ROOT, "js/util.js"), "utf8"), sandbox);
const { imageMarkup, speakBtnHTML, speakBlockBtnHTML } = sandbox;

/* ── index.html 의 머리말·꼬리말 ──────────────────────────── */
const indexHtml = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");

/** 루트 기준 상대 경로를 p/ 기준으로 바꾼다 (외부 링크·앵커는 그대로) */
function reroot(html) {
  return html.replace(/(href|src)="([^"]*)"/g, (m, attr, url) =>
    /^(https?:|mailto:|#|data:|\/)/.test(url) ? m : `${attr}="${UP}${url}"`);
}
function section(tag) {
  const m = indexHtml.match(new RegExp(`  <${tag}[\\s\\S]*?</${tag}>`));
  if (!m) throw new Error(`index.html 에서 <${tag}> 를 찾지 못했습니다`);
  return reroot(m[0]);
}
const HEADER = section("header");
/* 개별 페이지 꼬리말에서는 통계줄을 뺀다. 이 페이지의 숫자(조회·좋아요)는
   카드 아래 띠에 붙어 있어, 꼬리말에 또 적으면 같은 말을 두 번 하는 꼴이다. */
const FOOTER = section("footer").replace(/\s*<p class="stats"[\s\S]*?<\/p>/, "");

/* ── 관계 목록 ───────────────────────────── */
/* 예전에는 SVG 관계 그래프를 그렸다. 관계는 대개 서넛이고 없는 마리도 많아(70마리)
 * 그래프로 얻는 것이 적고 자리만 크게 차지해, 마법·에피소드와 같은 칸에
 * 목록으로 넣는다.
 *
 * 썸네일은 imageMarkup 을 쓰지 않고 <img> 를 직접 적는다. imageMarkup 은 그림이
 * 없을 때를 대비해 플레이스홀더 SVG(1.5KB)를 통째로 data-fallback 에 싣는데,
 * 56px 그림 다섯 개면 7KB 가 넘어 페이지가 배로 뚱뚱해진다. 그림을 못 불러와도
 * 이름과 관계 라벨은 그대로 남으므로 여기서는 대체 그림을 두지 않는다. */
function relationsHTML(center) {
  const rels = center.relations || [];
  if (!rels.length) return "";
  const items = rels.map((rel) => {
    const target = BY_ID[rel.id];
    const name = target ? target.nameKo : rel.id;
    const v = target && target.imgv ? `?v=${target.imgv}` : "";   // 그림 고쳤을 때 캐시 무효화
    const face = target
      ? `<span class="rel-face">` +
        `<img src="${UP}images/thumb/${encodeURIComponent(target.id)}.webp${v}"` +
        ` alt="" loading="lazy"></span>`
      : `<span class="rel-face"></span>`;
    const inner = `${face}<span class="rel-name">${esc(name)}</span>` +
      (rel.label ? `<span class="rel-label">${esc(rel.label)}</span>` : "");
    // 개별 페이지끼리는 같은 폴더 안이라 파일 이름만 적으면 된다
    return `<li>${target
      ? `<a class="rel-item" href="${encodeURIComponent(rel.id)}.html">${inner}</a>`
      : `<span class="rel-item is-off">${inner}</span>`}</li>`;
  }).join("");
  return `<ul class="rel-list">${items}</ul>`;
}

/* ── 줄거리 속 이름 ─────────────────────────────────────
 *
 * 에피소드 줄거리에서 두 가지를 찾는다.
 *   · 다른 티니핑 이름 — 그 티니핑 페이지로 가는 링크로 바꾼다
 *   · 사람 이름과 고유 명사 — 낱말을 그 풀이로 가는 링크로 감싸 번호를 달고, 에피소드와
 *     관계 사이 '📝 낱말 풀이' 칸에 풀이를 모은다
 *     (tools/glossary.js · images/glossary/, tools/make-glossary-images.py)
 *
 * 둘을 한데 모아 **긴 말부터** 맞춘다. 「로미핑」이 「로미」보다, 「다해핑」이 「해핑」보다,
 * 「프린세스 스타라이트」가 「프린세스 스타」보다 먼저 걸려야 한다. 그리고 낱말의 첫머리에서만
 * 맞춘다 — 바로 앞에 한글이 붙어 있으면 다른 낱말의 한가운데다.
 *
 * 티니핑 링크는 회차 문단마다 처음 나올 때만 건다. 한 문단에 하츄핑이 다섯 번 나오면
 * 링크도 다섯 개가 되어 글이 어지럽다. 회차를 골라 읽기도 하므로 문단이 바뀌면 다시 건다.
 * 낱말 풀이 번호는 페이지에서 처음 나올 때만 단다 — 풀이가 페이지에 하나뿐이라서다.
 * 자기 자신은 링크로 걸지 않는다.
 *
 * 「하츄핑」은 그 기수의 하츄핑으로 잇는다. 6기 이야기의 하츄핑은 프린세스 하츄핑이라,
 * 눌러서 보는 모습과 이야기도 그 기수의 것이라야 맞는다. 1기와 극장판은 하츄핑 그대로다.
 * 「노라핑&노리핑」·「커핑&머핑」은 줄거리에서 따로 불리므로 한 사람씩의 이름으로도 찾는다. */
const GLOSSARY = (() => {
  const win = {};
  new Function("window", fs.readFileSync(path.join(ROOT, "tools/glossary.js"), "utf8"))(win);
  return win.GLOSSARY || [];
})();
const BY_NAME = Object.fromEntries(DATA.map((t) => [t.nameKo, t]));
const SEASON_HEARTS = {
  jewel: "다이아 하츄핑", key: "플로라 하츄핑", dessert: "베리 하츄핑",
  star: "스타 하츄핑", princess: "프린세스 하츄핑",
};

/* 그림 내용의 짧은 해시 — imgv 와 같은 까닭으로 주소 뒤에 붙인다(build-data.mjs 참고).
   풀이 그림은 여러 페이지가 함께 쓰므로(로미는 거의 모든 페이지에 나온다) 한 번 받으면
   캐시에 남아, 그림을 고쳐도 주소가 같으면 다른 페이지에서 옛 그림이 보인다. */
function version(rel) {
  const p = path.join(ROOT, rel);
  return fs.existsSync(p)
    ? "?v=" + crypto.createHash("md5").update(fs.readFileSync(p)).digest("hex").slice(0, 8)
    : null;
}

const WORDS = [];
for (const t of DATA) {
  WORDS.push({ text: t.nameKo, ping: t });
  if (t.nameKo.includes("&")) for (const one of t.nameKo.split("&")) WORDS.push({ text: one, ping: t });
}
for (const n of GLOSSARY) for (const text of n.match || [n.term]) WORDS.push({ text, note: n });
WORDS.sort((a, b) => b.text.length - a.text.length);
const BY_FIRST = new Map();
for (const w of WORDS) {
  if (!BY_FIRST.has(w.text[0])) BY_FIRST.set(w.text[0], []);
  BY_FIRST.get(w.text[0]).push(w);                // 긴 것부터 쌓인다
}
const HANGUL = /[가-힣]/;
const PARTICLE = /^(?:은|는|이|가|을|를|의|에게|에|과|와|도|만|까지|한테|처럼|보다|이랑|이나|,)/;

function wordAt(text, i, seasonKey) {
  if (i > 0 && HANGUL.test(text[i - 1])) return null;
  for (const w of BY_FIRST.get(text[i]) || []) {
    if (!text.startsWith(w.text, i)) continue;
    const n = w.note;
    if (n) {
      const rest = text.slice(i + w.text.length, i + w.text.length + 4);
      if (n.season && !n.season.includes(seasonKey)) continue;
      if (n.strict && !PARTICLE.test(rest)) continue;
      if (n.not && n.not.some((x) => rest.startsWith(x))) continue;
    }
    return w;
  }
  return null;
}

function pingLink(w, ctx, linked) {
  let t = w.ping;
  if (t.nameKo === "하츄핑" && SEASON_HEARTS[ctx.seasonKey]) t = BY_NAME[SEASON_HEARTS[ctx.seasonKey]] || t;
  if (t.id === ctx.self.id || linked.has(t.id)) return esc(w.text);
  linked.add(t.id);
  return `<a class="ping-link" href="${encodeURIComponent(t.id)}.html">${esc(w.text)}</a>`;
}

/* 낱말 전체를 풀이로 가는 링크로 감싸고, 번호는 그 안의 어깨에 단다. 예전에는 어깨 번호만
   링크라 작은 숫자 하나를 손가락으로 맞혀야 했다. 번호는 여전히 <sup class="note-ref"> 다 —
   읽어 주기가 이 칸을 빼고 읽는다(js/util.js). 화면 읽기 프로그램에는 「딜런1」 대신
   「딜런, 낱말 풀이 1」로 알린다. */
function noteRef(w, ctx) {
  const n = w.note;
  if (ctx.notes.has(n.id)) return esc(w.text);
  ctx.notes.set(n.id, n);
  const no = ctx.notes.size;
  return `<a class="note-link" href="#note-${n.id}" aria-label="${esc(w.text)}, 낱말 풀이 ${no}">` +
    `${esc(w.text)}<sup class="note-ref">${no}</sup></a>`;
}

/* 줄거리 한 문단을 HTML 로. ctx.notes 는 페이지 전체에 걸쳐 쌓인다(번호가 이어진다). */
function storyText(plot, ctx) {
  const linked = new Set();
  let out = "", plain = "";
  for (let i = 0; i < plot.length;) {
    const w = wordAt(plot, i, ctx.seasonKey);
    if (!w) { plain += plot[i++]; continue; }
    out += esc(plain) + (w.ping ? pingLink(w, ctx, linked) : noteRef(w, ctx));
    plain = "";
    i += w.text.length;
  }
  return out + esc(plain);
}

/* 에피소드 칸. 회차마다 항목을 나누고, 읽어 주기 버튼은 칸 제목이 아니라 회차 이름 옆에 단다 —
   누르면 그 회차만 읽는다(js/util.js). 칸 제목 옆에 하나만 두었을 때는 많게는 일곱 회차를 한
   덩어리로 이어 읽어, 궁금한 화를 들으려면 앞의 것부터 다 들어야 했다.

   회차는 제목 옆 배지가 아니라 줄거리 첫머리에 놓는다. 배지로 떠 있으면 눈이 한 번 더 옮겨 가야
   하고, 읽어 주기가 문단만 읽어 회차를 빠뜨린다. 값이 이미 「1기 15화 「돌아와, 하츄핑」」처럼
   온전한 이름이라 덧붙이는 말이 없다. 이름 뒤의 마침표는 읽어 줄 때 숨을 고르라고 두되 화면에서는
   숨긴다(.speak-dot). */
function episodesHTML(episodes, ctx) {
  if (!episodes || !episodes.length) return "";
  const items = episodes.map((e) =>
    `<li><p><span class="ep-head"><b class="ep-title">${esc(e.episode)}</b>` +
    `${speakBlockBtnHTML(`${e.episode} 읽어 주기`)}</span><span class="speak-dot">. </span>\n              ` +
    `${storyText(e.plot, ctx)}</p></li>`).join("\n            ");
  return `<ol class="ep-list">\n            ${items}\n          </ol>`;
}

/* 낱말 풀이 칸. 읽어 주기 버튼은 칸 제목이 아니라 항목마다 이름 옆에 달고, 누르면 그 항목만
   읽는다(js/util.js) — 번호를 눌러 내려온 아이가 그 풀이만 골라 듣는다. 칸 제목 옆에 하나만
   두었을 때는 풀이 여럿을 한 덩어리로 이어 읽어, 하나만 듣고 싶어도 처음부터 다 들어야 했다.
   이름 뒤의 마침표는 눈에 보이지 않게 숨겨 둔다 — 읽어 주기가 항목의 글을 통째로 읽으므로,
   그것이 없으면 「로미 이모션 왕국의 공주예요」처럼 이름과 풀이가 붙어 읽힌다. */
function notesHTML(notes) {
  if (!notes.size) return "";
  const items = [...notes.values()].map((n, k) => {
    const v = version(`images/glossary/${n.id}.webp`);
    const pic = v
      ? `<span class="note-pic"><img src="${UP}images/glossary/${encodeURIComponent(n.id)}.webp${v}"` +
        ` alt="" width="168" height="168" loading="lazy"></span>`
      : "";
    return `<li id="note-${n.id}"><span class="note-no">${k + 1}</span>${pic}` +
      `<p><span class="note-head"><b class="note-term">${esc(n.term)}</b>` +
      `${speakBlockBtnHTML(`${n.term} 풀이 읽어 주기`)}</span>` +
      `<span class="speak-dot">. </span>${esc(n.text)}</p></li>`;
  }).join("\n            ");
  return `<ol class="note-list">\n            ${items}\n          </ol>`;
}

/* ── 페이지 ──────────────────────────────────────────── */
const esc = (s) => String(s ?? "")
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;");

/* 미리보기 설명문 — 마법 설명을 앞쪽 문장만 남겨 요약한다.
   메신저는 설명을 두 줄쯤 보여 주므로 100자 안팎에서 문장 단위로 끊는다.
   (마법 설명이 없는 캐릭터는 기수·등급 태그로 대신한다) */
function description(t) {
  const raw = (t.magic || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  if (!raw) return [t.season, t.grade, t.gender, t.emotion].filter(Boolean).join(" · ");

  const LIMIT = 100;
  const sentences = raw.match(/[^.!?]+[.!?]*\s*/g) || [raw];
  let out = "";
  for (const s of sentences) {
    if (out && (out + s).trim().length > LIMIT) break;
    out += s;
  }
  out = out.trim();
  if (!out) out = sentences[0].trim();                       // 첫 문장부터 이미 길 때
  return out.length > LIMIT + 20 ? out.slice(0, LIMIT).trim() + "…" : out;
}

/* 마법 도구를 마법 설명에 녹인다.
 *
 * 마법 글은 대부분 도구를 스스로 말한다 (차차핑: "물뿌리개로 '희망의 물줄기'를 뿌려요").
 * 거기에 도구를 또 적으면 같은 말을 두 번 하므로, **글에 도구가 없는 마리에만** 「마법 도구는
 * …이에요」 한 문장을 앞에 세운다 (씽씽핑: "마법 도구는 킥보드예요. 누구든 마음대로 …").
 *
 * 글에 있는지는 도구의 낱말이 하나라도 나오는지로 본다. 띄어쓰기는 가리지 않고(깃털부채/깃털
 * 부채), 붙여 쓴 긴 말은 끝 두 글자만 맞아도 같은 물건으로 친다(말굽자석/자석, 애착담요/담요).
 *
 * 예전에는 「도구로 …마법을 써서」처럼 첫 문장 안에 끼워 넣었다. 문장 모양이 조금만 달라도
 * 말이 엉켜서, 도구를 다른 말로 부르는 마리와 글자만 같은 마리를 손으로 적어 두어야 했다.
 *
 * 도구가 둘이면 쉼표 대신 「와/과」로 잇는다(별쿠션과 유모차예요). 조사는 받침을 따른다
 * (마법책이에요·카메라예요). 괄호로 닫히는 도구가 있을 수 있어 끝 글자가 아니라 **마지막
 * 한글 낱자**를 본다. */
function withItem(item, magic) {
  const it = String(item || "").replace(/\n/g, " ").trim();
  const text = String(magic || "").trim();
  if (!it || it === "없음") return text;

  const bare = text.replace(/\s/g, "");
  const words = it.replace(/\(.*?\)/g, " ").split(/[,·과와및\s]+/).filter((w) => w.length >= 2);
  const said = (w) => bare.includes(w) || (w.length >= 4 && bare.includes(w.slice(-2)));
  if (words.some(said)) return text;

  const open = (s) => { // 받침 없이 끝나는가
    const syl = [...s].reverse().find((ch) => ch >= "가" && ch <= "힣");
    return Boolean(syl) && (syl.charCodeAt(0) - 0xac00) % 28 === 0;
  };
  const named = it.split(/\s*,\s*/).reduce((a, b) => `${a}${open(a) ? "와" : "과"} ${b}`);
  const line = `마법 도구는 ${named}${open(named) ? "예요" : "이에요"}.`;
  return text ? `${line} ${text}` : line;
}

function page(t) {
  const title = `티니핑 도감 - ${t.nameKo}`;
  const desc = description(t);
  const url = `${BASE}/p/${encodeURIComponent(t.id)}.html`;
  const gradeClass = ["로열", "레전드", "빌런"].includes(t.grade) ? "grade-" + t.grade : "";

  /* 내용이 없는 칸은 블록째 내보내지 않는다. 「아직 정보가 준비되지 않았어요 🌱」가
     한때 118장에 떠 있었는데, 대부분은 앞으로도 채워질 것이 아니라 원작에 없는 것이다
     (뚜렷한 짝이 없는 마리가 그렇다). 없는 것을 없다고 알리느니 자리를 비운다.
     마법 칸은 소품이 함께 들어가므로 둘을 합친 뒤에 비었는지 본다 —
     마법 이야기는 아직 없고 소품만 알려진 마리도 그 한 줄은 남는다. */
  const magicText = withItem(t.item, t.magic);
  const ctx = { self: t, seasonKey: t.seasonKey, notes: new Map() };
  const story = episodesHTML(t.episodes, ctx);   // 낱말 번호를 ctx 에 모으므로 풀이보다 먼저
  const notes = notesHTML(ctx.notes);
  const relations = relationsHTML(t);
  const block = (title, body) => (body
    ? `<div class="info-block">\n          <h3>${title}</h3>\n          ${body}\n        </div>`
    : "");

  return `<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="티니핑 도감">
  <meta property="og:locale" content="ko_KR">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${BASE}/images/og/${encodeURIComponent(t.id)}.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${esc(t.nameKo)}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="canonical" href="${url}">
  <link rel="icon" type="image/svg+xml" href="${UP}images/favicon.svg">
  <link rel="apple-touch-icon" href="${UP}images/touch-icon.png">
  <link rel="stylesheet" href="${UP}css/styles.css">
</head>
<body>
${HEADER}

  <main class="wrap detail">
    <div class="detail-top">
      <!-- 목록 카드와 같은 짜임 — 그림 아래에 이름·태그 -->
      <div class="detail-card">
        <div class="detail-image">${imageMarkup(t, 320, UP)}</div>
        <div class="detail-head">
          <!-- 이름 옆 읽어 주기 버튼 (js/util.js) -->
          <h1><span>${esc(t.nameKo)}</span>${speakBtnHTML(t.nameKo)}</h1>
          <div class="detail-tags">
            <span class="tag season">${esc(t.season)}</span>
            <span class="tag ${gradeClass}">${esc(t.grade)}</span>
            ${t.gender ? `<span class="tag gender-${esc(t.gender)}">${esc(t.gender)}</span>` : ""}
            ${t.emotion ? `<span class="tag">${esc(t.emotion)}</span>` : ""}
          </div>
        </div>
        <!-- 카드 맨 아래 띠 둘. 인기 차트가 조회·좋아요를 나란히 세우듯 여기서도 같은
             차례로 쌓는다. 조회는 읽기만 하는 값이라 버튼이 아니고, 좋아요만 누른다.
             둘 다 숫자를 받아 온 뒤에 나타난다 (js/stats.js · js/page.js). -->
        <div class="view-bar" hidden>
          <span class="bar-icon" aria-hidden="true">🔎</span>
          <span class="bar-label">조회</span>
          <b data-view>0</b>
        </div>
        <button class="like-btn" type="button" data-like hidden aria-pressed="false">
          <span class="bar-icon like-heart" aria-hidden="true">❤️</span>
          <span class="bar-label">좋아요</span>
          <b class="like-count">0</b>
        </button>
      </div>
      <div class="detail-info">
        ${block(`💬 소개${speakBlockBtnHTML("소개 읽어 주기")}`, t.intro
          ? `<p>${esc(t.intro).replace(/\n/g, "<br>\n            ")}</p>` : "")}
        ${block(`🪄 마법${speakBlockBtnHTML("마법 설명 읽어 주기")}`, magicText
          ? `<p>${esc(magicText)}</p>` : "")}
        ${block("📖 에피소드", story)}
        ${block("📝 낱말 풀이", notes)}
        ${block("🔗 관계", relations)}
      </div>
    </div>
  </main>

${FOOTER}

  <script src="${UP}data/ping-ids.js"></script>
  <script src="${UP}js/util.js"></script>
  <script src="${UP}js/stats.js"></script>
  <script src="${UP}js/page.js"></script>
</body>
</html>
`;
}

/* ── 쓰기 ──────────────────────────────────────────────
 *
 * 폴더를 통째로 지우고 다시 쓰지 않는다. 이 저장소는 iCloud Drive 안에 있어,
 * 지우고 같은 이름으로 다시 만드는 사이 동기화가 끼면 아이클라우드가 양쪽을
 * 서로 다른 파일로 보고 "고고핑 2.html" 같은 충돌 사본을 남긴다.
 *
 * 그래서 같은 이름에 덮어쓰고, 명단에서 빠진 것만 따로 지운다.
 * 내용이 그대로인 파일은 아예 건드리지 않는다 — 손댄 시각만 바뀌어도
 * 아이클라우드가 176개를 통째로 다시 올린다. */
fs.mkdirSync(OUT_DIR, { recursive: true });

const keep = new Set(DATA.map((t) => `${t.id}.html`));
let written = 0;
for (const t of DATA) {
  const file = path.join(OUT_DIR, `${t.id}.html`);
  const html = page(t);
  let old = null;
  try { old = fs.readFileSync(file, "utf8"); } catch { /* 처음 만드는 파일 */ }
  if (old === html) continue;
  fs.writeFileSync(file, html, "utf8");
  written++;
}

/* 명단에서 빠진 것 정리 — 이름이 바뀌어 남은 옛 페이지, 아이클라우드 충돌 사본 등 */
const stale = fs.readdirSync(OUT_DIR).filter((f) => f.endsWith(".html") && !keep.has(f));
for (const f of stale) fs.rmSync(path.join(OUT_DIR, f));

/* 랜덤핑용 id 목록 — 개별 페이지는 데이터 전체를 싣지 않으므로 이것만 받는다 */
const idsPath = path.join(ROOT, "data/ping-ids.js");
const ids =
  "/* 자동 생성 (node tools/build-pages.mjs) — 랜덤핑에 쓰는 id 목록 */\n" +
  `window.PING_IDS = ${JSON.stringify(DATA.map((t) => t.id))};\n`;
let oldIds = null;
try { oldIds = fs.readFileSync(idsPath, "utf8"); } catch { /* 처음 만드는 파일 */ }
if (oldIds !== ids) fs.writeFileSync(idsPath, ids, "utf8");

console.log(
  `개별 페이지 ${DATA.length}개 → p/<id>.html ` +
  `(새로 쓴 것 ${written}개, 그대로 둔 것 ${DATA.length - written}개)`);
if (stale.length) console.log(`명단에 없어 지운 것 ${stale.length}개: ${stale.join(", ")}`);
