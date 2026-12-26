#!/usr/bin/env node
/* ===== data/teeniepings.js 빌드 =====
 *
 *   roster.js    명단과 등급 (PDF 도감 시즌1~6 + 방영 중인 7기)   ← 권위 있는 명단
 * + details.js   id · 영문 이름 · 대표 색
 * + intro.js     소개 · 감정 · 마법 도구
 * + magic.js     마법 설명
 * + ep-*.json    에피소드 줄거리
 * + relations.js 관계 (한 줄에 한 쌍)
 * + gender.json  성별
 * → data/teeniepings.js   목록·퀴즈·순위·통계가 받는 데이터
 *   DATA (export)          줄거리·관계·소품까지 담은 온전한 데이터 — build-pages.mjs 가 가져간다
 *
 * 이름(nameKo)으로 합친다. 명단에 없는 이름이 적혀 있으면 알려 주고 멈춘다 — 이름을 한 글자
 * 잘못 적으면 그 글이 조용히 빠지기 때문이다.
 *
 * 실행: node tools/build-data.mjs
 */
import fs from "node:fs";
import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");

function loadWindowFile(rel) {
  const win = {};
  new Function("window", fs.readFileSync(path.join(ROOT, rel), "utf8"))(win);
  return win;
}
const ROSTER = loadWindowFile("tools/roster.js").ROSTER;
const DETAILS = loadWindowFile("tools/details.js").DETAILS;
/* 마법 설명 (tools/magic.js) — 이름(nameKo)으로 병합한다 */
const MAGIC = loadWindowFile("tools/magic.js").MAGIC || {};
/* 소개·감정·마법 도구 (tools/intro.js)
 *
 * 예전에는 나무위키에서 받은 소개(tools/profile.json)를 싣고, 깨지거나 잘린 것만 이 파일에서
 * 덧대어 고쳤다. 말투가 제각각이고(「~라구!」·「~이다」) 45마리는 비어 있었다. 지금은 176마리를
 * 모두 우리 말로 새로 써서 intro.js 한곳에 둔다. profile.json 은 새 티니핑의 글을 쓸 때
 * 견주어 보는 자료로만 남아 있고(tools/fetch-profile.mjs), 여기서는 읽지 않는다. */
const INTRO = loadWindowFile("tools/intro.js").INTRO || {};
/* 관계 (tools/relations.js) — [가, 나, 가 쪽에서 본 나, 나 쪽에서 본 가] */
const RELATIONS = loadWindowFile("tools/relations.js").RELATIONS || [];

/* 에피소드 줄거리 (tools/ep-s*.json)
 *
 * 한 마리가 여러 회차에 걸쳐 나오기도 한다. 그런 경우 episodes 에 회차별로 나누어
 * 적는다 — 「6기 7화 …·19화 …」를 한 딱지에 몰아 놓고 줄거리도 한 덩어리로 두면
 * 어느 대목이 어느 화인지 읽는 사람이 갈라 내야 한다.
 *   { nameKo, episode, plot }              회차가 하나일 때 (지금 대부분)
 *   { nameKo, episodes: [{ episode, plot }] }   여러 회차일 때
 * 둘 다 받아 안에서 episodes 배열로 맞춘다. */
const EPISODES = fs.readdirSync(path.join(ROOT, "tools"))
  .filter((f) => /^ep-[\w-]+\.json$/.test(f))
  .flatMap((f) => JSON.parse(fs.readFileSync(path.join(ROOT, "tools", f), "utf8")));
const epByName = new Map(EPISODES.map((e) => [e.nameKo, e]));

/* 어느 모양으로 적혀 있든 [{ episode, plot }] 로 돌려준다. */
function epList(ep) {
  if (ep && Array.isArray(ep.episodes)) return ep.episodes.filter((e) => e && e.plot);
  if (ep && ep.plot) return [{ episode: ep.episode || "", plot: ep.plot }];
  return [];
}

/* 성별 (tools/gender.json) — 나무위키 정보상자에서 수집.
 * '여성'·'남성'만 태그로 쓰고, '불명' 같은 값은 표시하지 않는다. */
const GENDER_PATH = path.join(ROOT, "tools/gender.json");
const GENDER = fs.existsSync(GENDER_PATH)
  ? JSON.parse(fs.readFileSync(GENDER_PATH, "utf8"))
  : {};
const VALID_GENDER = new Set(["여성", "남성", "남매"]);
const cleanGender = (g) => (VALID_GENDER.has(g) ? g : "");

/* 명단에 없는 이름 찾기 */
{
  const names = new Set(ROSTER.flatMap((s) => s.names));
  const wrong = [
    ...Object.keys(MAGIC).map((n) => ["magic.js", n]),
    ...Object.keys(INTRO).map((n) => ["intro.js", n]),
    ...EPISODES.map((e) => ["ep-*.json", e.nameKo]),
    ...RELATIONS.flatMap(([a, b]) => [["relations.js", a], ["relations.js", b]]),
  ].filter(([, n]) => !names.has(n));
  if (wrong.length) {
    console.error("❌ 명단(tools/roster.js)에 없는 이름:");
    wrong.forEach(([f, n]) => console.error(`   ${f}  「${n}」`));
    process.exit(1);
  }
}

/* ---------- 한글 → 로마자 (개정 로마자 표기법, id 생성용) ---------- */
const CHO = ["g","kk","n","d","tt","r","m","b","pp","s","ss","","j","jj","ch","k","t","p","h"];
const JUNG = ["a","ae","ya","yae","eo","e","yeo","ye","o","wa","wae","oe","yo","u","wo","we","wi","yu","eu","ui","i"];
const JONG = ["","k","k","k","n","n","n","t","l","l","l","l","l","l","l","l","m","p","p","t","t","ng","t","t","k","t","p","t"];

function romanize(str) {
  let out = "";
  for (const ch of str) {
    const code = ch.charCodeAt(0) - 0xac00;
    if (code >= 0 && code <= 11171) {
      const cho = Math.floor(code / 588);
      const jung = Math.floor((code % 588) / 28);
      const jong = code % 28;
      out += CHO[cho] + JUNG[jung] + JONG[jong];
    } else {
      out += ch;
    }
  }
  return out;
}
function slugify(nameKo) {
  return romanize(nameKo)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/* ---------- 기존 이미지/데이터와 호환되는 id 고정 ---------- */
const ID_OVERRIDE = {
  "emotion|하츄핑": "heartsping",
  "emotion|라라핑": "lalaping",
  "emotion|아자핑": "ajaping",
  "emotion|바로핑": "baroping",
  "emotion|해핑": "haeping",
  "emotion|차차핑": "chachaping",
  "emotion|화나핑": "roarping",
  "emotion|차나핑": "moseyping",
  "emotion|시러핑": "nonoping",
  "emotion|무셔핑": "spookping",
  "jewel|조아핑": "joaping",
  "jewel|방글핑": "banggeulping",
  "jewel|믿어핑": "mideoping",
  "jewel|토닥핑": "todakping",
  "key|행운핑": "luckyping",
  "key|나나핑": "nanaping",
  "key|꾸래핑": "kkuraeping",
  "dessert|새콤핑": "saekomping",
  "dessert|달콤핑": "dalkomping",
  "dessert|캔디핑": "candyping",
  "star|초롱핑": "chorongping",
  "star|빤짝핑": "banjjakping",
  "star|스타 하츄핑": "star-heartsping",
  "star|오로라핑": "auroraping",
  // 하츄핑 계열은 시즌마다 디자인이 달라 각각 별도 id 로 관리한다
  "jewel|다이아 하츄핑": "diamond-heartsping",
  "key|플로라 하츄핑": "flora-heartsping",
  "dessert|베리 하츄핑": "berry-heartsping",
  "princess|프린세스 하츄핑": "princess-heartsping",
};

/* ---------- 상세 인덱스 ---------- */
const stripPrefix = (n) => n.replace(/^(다이아|플로라|베리|프린세스|스타)\s?/, "");
const detailByKey = new Map();   // seasonKey|nameKo
const detailByName = new Map();  // nameKo(접두어 제거) — 유일할 때만 사용
const nameCount = new Map();
DETAILS.forEach((d) => {
  detailByKey.set(d.seasonKey + "|" + d.nameKo, d);
  const n = stripPrefix(d.nameKo);
  nameCount.set(n, (nameCount.get(n) || 0) + 1);
  if (!detailByName.has(n)) detailByName.set(n, d);
});

function findDetail(seasonKey, nameKo) {
  const exact = detailByKey.get(seasonKey + "|" + nameKo);
  if (exact) return exact;
  const n = stripPrefix(nameKo);
  if (nameCount.get(n) === 1) return detailByName.get(n);
  return null;
}

/* ---------- 색상: 상세에 없으면 시즌 색을 변주 ---------- */
function hexToHsl(hex) {
  const n = parseInt(hex.slice(1), 16);
  let r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0; const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0));
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
  }
  return [h, s, l];
}
function hslToHex(h, s, l) {
  h = ((h % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  let r = 0, g = 0, b = 0;
  if (h < 60) [r, g, b] = [c, x, 0]; else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x]; else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c]; else [r, g, b] = [c, 0, x];
  const to = (v) => Math.round((v + m) * 255).toString(16).padStart(2, "0");
  return "#" + to(r) + to(g) + to(b);
}
function seasonVariant(baseHex, i) {
  const [h, s, l] = hexToHsl(baseHex);
  // 인덱스마다 색상환을 넓게 돌려 카드가 단조롭지 않도록
  return hslToHex(h + i * 47, Math.min(0.85, Math.max(0.45, s)), Math.min(0.75, Math.max(0.55, l)));
}

/* ---------- 조립 ---------- */
const entries = [];

ROSTER.forEach((season) => {
  season.names.forEach((nameKo, i) => {
    const key = season.seasonKey + "|" + nameKo;
    const detail = findDetail(season.seasonKey, nameKo);
    const id = ID_OVERRIDE[key] || (detail && detail.id) || slugify(nameKo) || season.seasonKey + "-" + i;

    let grade = "일반";
    if (season.royal.includes(nameKo)) grade = "로열";
    else if (season.legend.includes(nameKo)) grade = "레전드";
    else if (season.villain.includes(nameKo)) grade = "빌런";

    const about = INTRO[nameKo] || {};

    entries.push({
      id,
      nameKo,
      nameEn: (detail && detail.nameEn) || "",
      season: season.season,
      seasonKey: season.seasonKey,
      grade,
      gender: cleanGender(GENDER[nameKo]),
      emotion: about.emotion || "",
      intro: (about.intro || []).join("\n"),
      item: about.item || "",
      magic: MAGIC[nameKo] || "",
      episodes: epList(epByName.get(nameKo)),
      relations: [],
      colorHex: (detail && detail.colorHex) || seasonVariant(season.color, i),
    });
  });
});

/* 중복 id 방지 */
const usedIds = new Set();
entries.forEach((e) => {
  if (!usedIds.has(e.id)) { usedIds.add(e.id); return; }
  let n = 2;
  while (usedIds.has(e.id + "-" + n)) n++;
  e.id = e.id + "-" + n;
  usedIds.add(e.id);
});

/* 관계 — 한 쌍을 두 페이지에 나누어 싣는다. 같은 쌍을 두 번 적으면 알려 준다. */
{
  const byName = Object.fromEntries(entries.map((e) => [e.nameKo, e]));
  for (const [a, b, ab, ba] of RELATIONS) {
    const [x, y] = [byName[a], byName[b]];
    if (x === y || x.relations.some((r) => r.id === y.id)) { console.warn(`⚠️  관계가 겹침: ${a} — ${b}`); continue; }
    x.relations.push({ id: y.id, label: ab });
    y.relations.push({ id: x.id, label: ba });
  }
}

/* 이미지 내용의 짧은 해시(imgv)를 기록한다. 이미지 URL 뒤에 ?v=<imgv> 를
 * 붙이기 위한 것이다. GitHub Pages 는 max-age=600 으로 응답하는데, 목록
 * 페이지는 방문할 때마다 썸네일 176장을 받으므로 브라우저에 전부 캐시된다.
 * 그림을 고쳐 배포해도 파일 이름이 같으면 캐시된 옛 그림이 계속 보인다
 * (개별 페이지는 그 캐릭터를 열어야 받으므로 캐시가 없어 바로 바뀐다 —
 *  같은 배포인데 목록만 안 바뀌는 것처럼 보이는 이유다).
 * 그림이 바뀌면 해시가 바뀌어 URL 이 달라지므로 즉시 반영된다. */
const imgHash = (p) =>
  fs.existsSync(p)
    ? crypto.createHash("md5").update(fs.readFileSync(p)).digest("hex").slice(0, 8)
    : "";
entries.forEach((e) => {
  const v = imgHash(path.join(ROOT, "images", e.id + ".webp"));
  if (v) e.imgv = v;
});

/* ---------- 출력 ----------
 * 목록·퀴즈·순위·통계는 이 파일을 통째로 받는다. 줄거리·관계·소품은 개별 페이지에만 나오므로 여기에는
 * 싣지 않는다 — 176마리의 줄거리가 이 파일의 나머지를 다 합친 것보다 커서, 실으면 첫 화면이 그만큼
 * 무거워진다. 개별 페이지는 빌드 때 아래의 DATA 를 바로 가져다 쓴다. */
export const DATA = entries;

const header = `/* ===== 티니핑 데이터 (자동 생성) =====
 * 생성: node tools/build-data.mjs
 * 원본: tools/ 의 roster.js(명단) · intro.js(소개·감정) · magic.js(마법) · details.js(id·영문 이름·색) ·
 *       gender.json(성별). 줄거리·관계·소품은 개별 페이지(p/)에만 싣는다.
 * ⚠️ 이 파일을 직접 수정하지 마세요. 원본을 고친 뒤 다시 빌드하세요.
 *
 * 등급: 로열 | 레전드 | 일반 | 빌런
 * 이미지: images/<id>.webp (없으면 colorHex 기반 플레이스홀더 자동 사용)
 */
window.TEENIEPINGS = `;

const listed = entries.map(({ item, episodes, relations, ...rest }) => rest);
const text = header + JSON.stringify(listed, null, 2) + ";\n";
const OUT = path.join(ROOT, "data/teeniepings.js");
const same = fs.existsSync(OUT) && fs.readFileSync(OUT, "utf8") === text;
if (!same) fs.writeFileSync(OUT, text);

/* ---------- 리포트 (직접 돌렸을 때만) ---------- */
if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const byGrade = {}, bySeason = {};
  entries.forEach((e) => {
    byGrade[e.grade] = (byGrade[e.grade] || 0) + 1;
    bySeason[e.season] = (bySeason[e.season] || 0) + 1;
  });
  const having = (f) => `${entries.filter((e) => (e[f] || "").length).length} / ${entries.length}`;
  console.log(`✅ data/teeniepings.js ${same ? "그대로" : "생성"} — 총 ${entries.length}마리`);
  console.log("   등급:", byGrade);
  console.log("   기수:", bySeason);
  console.log(`   소개: ${having("intro")} · 감정: ${having("emotion")} · 마법 도구: ${having("item")}`);
  console.log(`   마법 설명: ${having("magic")} · 에피소드 줄거리: ${having("episodes")}`);
  console.log(`   관계: ${RELATIONS.length}쌍, 관계가 있는 티니핑 ${having("relations")}`);
}
