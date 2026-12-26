/* ===== 인기 차트 =====
 * 방문·좋아요 수는 Cloudflare Worker 가 세고 있다 (worker/counter.js).
 * 여기서는 /rank 를 불러 순위를 그린다. 이름과 그림은 data/teeniepings.js 에서 가져온다.
 *
 * 기간은 주·월 둘이고 달력 기준이다 — 주는 월요일 시작, 월은 1일 시작(모두 한국 시각).
 * 일간은 두지 않는다. 하루치는 표본이 너무 적어 한두 번의 조회로 순위가 뒤집힌다.
 * 이전/다음 기간은 여기서 날짜를 계산해 at 으로 넘긴다.
 *
 * 첫 화면은 집계가 끝난 직전 기간을 연다. 이번 기간은 아직 차오르는 중이라
 * 순위가 하루에도 뒤집히고, 다 채워진 쪽이 견주어 볼 것이 많다. 이번 기간에는
 * 다음(›) 한 번으로 가고, 그때는 기간 이름 옆에 (집계중) 이 붙는다.
 */
const el = {
  periodTabs: document.getElementById("periodTabs"),
  prev: document.getElementById("prevBtn"),
  next: document.getElementById("nextBtn"),
  range: document.getElementById("rankRange"),
  like: document.getElementById("likeList"),
  visit: document.getElementById("visitList"),
};

/* 줄 세우는 기준 두 가지. 화면에 나오는 차례이자 행 안의 숫자 차례이기도 하다.
   들인 수고가 적은 것부터 — 조회는 열기만 해도 오르고, 좋아요는 기기당 한 번뿐이라
   더 진심에 가깝다 (worker/counter.js 의 SCORE 와 같은 차례). */
const SORTS = [
  { key: "visit", label: "조회" },
  { key: "like", label: "좋아요" },
];

const state = { period: "week", at: null, now: {} };

/* ── 기간 계산 ────────────────────────────────── */
const day = (iso) => new Date(iso + "T00:00:00Z");
const iso = (d) => d.toISOString().slice(0, 10);

function shift(period, at, step) {
  if (period === "month") {
    const [y, m] = at.split("-").map(Number);
    const d = new Date(Date.UTC(y, m - 1 + step, 1));
    return d.toISOString().slice(0, 7);
  }
  return iso(new Date(day(at).getTime() + step * 7 * 86400000));
}

/* 지금이 어느 기간인지. worker/counter.js 의 seoulParts 와 같은 셈을 여기서도 한다 —
   첫 화면을 직전 기간으로 열려면 응답을 받기 전에 알아야 하기 때문이다.
   한국 시각으로 옮긴 뒤 UTC 달력을 읽으므로 보는 기기의 시간대와 상관없다. */
function seoulNow(period) {
  const d = new Date(Date.now() + 9 * 60 * 60 * 1000);
  if (period === "month") return d.toISOString().slice(0, 7);
  const dow = (d.getUTCDay() + 6) % 7;                       // 월=0 … 일=6
  return new Date(d.getTime() - dow * 86400000).toISOString().slice(0, 10);
}

/* 첫 화면에 열 기간 — 집계가 끝난 직전 것. 기기 시계가 어긋나 엉뚱한 기간을 물어도
   (집계중) 표시는 답이 오면 그 now 로 다시 가리므로 표시까지 함께 틀리지는 않는다. */
const defaultAt = (period) => shift(period, seoulNow(period), -1);

/* ISO 8601 주 번호. 그 주의 목요일이 속한 해가 그 주의 연도다 —
   그래서 2024-12-30 월요일은 "2025년 1주", 2026-12-28 은 "2026년 53주" 가 된다. */
function isoWeek(mondayIso) {
  const thu = new Date(day(mondayIso).getTime() + 3 * 86400000);
  const year = thu.getUTCFullYear();
  const week = Math.floor((thu.getTime() - Date.UTC(year, 0, 1)) / 86400000 / 7) + 1;
  return `${year}년 ${week}주`;
}

function rangeLabel(period, at) {
  if (period === "month") {
    const [y, m] = at.split("-");
    return `${y}년 ${Number(m)}월`;
  }
  return isoWeek(at);
}

/* ── 그리기 ──────────────────────────────────── */
/* 직전 기간 대비 오르내림. 비교할 기록이 없으면 delta 자체가 오지 않는데,
   그때도 빈 칸을 내보낸다 — 순위 숫자 아래 자리를 늘 같은 높이로 잡아 두어야
   숫자가 그림과 수직 가운데에 그대로 선다 (css 의 .rank-no 참고).
   "신규" 는 직전 기간 이 차트(10 위)에 없던 줄이다 — 그 아래에 있었든
   기록이 아예 없었든, 이번에 처음 이름을 올린 것은 마찬가지다. */
function deltaHTML(row) {
  if (!("delta" in row)) return `<em class="rank-delta"></em>`;
  if (row.was == null) return `<em class="rank-delta new">신규</em>`;
  if (row.delta === 0) return `<em class="rank-delta same">–</em>`;
  return row.delta > 0
    ? `<em class="rank-delta up">▲${row.delta}</em>`
    : `<em class="rank-delta down">▼${-row.delta}</em>`;
}

function rowHTML(row, no, tied, sort) {
  const t = getById(row.id);
  if (!t) return "";
  const n = (v) => Number(v || 0).toLocaleString("ko-KR");
  const gradeClass = ["로열", "레전드", "빌런"].includes(t.grade) ? "grade-" + t.grade : "";
  // 두 값을 다 보여 주되, 그 목록이 줄 세우는 값을 맨 위에 굵게 놓는다.
  // 순위가 그 값으로 매겨지니 눈이 먼저 닿는 자리에 있어야 한다.
  // 아래 줄(다른 값)은 곁들이면서, 같은 값에서 순위가 갈릴 때 그 까닭이 되어 준다 —
  // 좋아요가 나란히 5인데 순위가 다르면 그 아래 조회수가 다르다.
  const nums = [...SORTS.filter((s) => s.key === sort), ...SORTS.filter((s) => s.key !== sort)]
    .map(({ key, label }) =>
      `<span>${label} ${key === sort ? `<b>${n(row[key])}</b>` : n(row[key])}</span>`)
    .join("");
  // 읽어 주기는 이름 앞에 순위를 붙인다 — 「1위 하츄핑」「공동 2위 아자핑」.
  // 눈으로는 위아래 줄의 숫자가 같은 것이 보이지만, 버튼은 한 줄씩 읽으므로
  // 같은 순위가 이 목록에 또 있으면 「공동」이라고 말해 준다.
  const said = `${tied ? "공동 " : ""}${no}위 ${t.nameKo}`;
  // 행 자체가 <a> 였을 때는 이름 옆에 읽어 주기 버튼을 둘 수 없었다
  // (링크 안의 버튼). 지금은 행을 <div> 로 두고 투명한 링크를 위에 겹쳐 깐다.
  return `<div class="rank-row">
    <a class="rank-hit" href="${pingHref(t.id)}" aria-label="${t.nameKo} 자세히 보기"></a>
    <span class="rank-no"><b>${no}</b>${deltaHTML(row)}</span>
    <span class="rank-thumb">${imageMarkup(t, 120)}</span>
    <span class="rank-body">
      <span class="rank-text">
        <span class="rank-name-row">
          <span class="rank-name">${t.nameKo}</span>
          ${speakBtnHTML(t.nameKo, "", said)}
        </span>
        <span class="rank-tags">
          <span class="tag season">${t.season}</span>
          <span class="tag ${gradeClass}">${t.grade}</span>
        </span>
      </span>
      <span class="rank-nums">${nums}</span>
    </span>
  </div>`;
}

function fill(box, rows, sort, what) {
  if (!rows || !rows.length) {
    box.innerHTML = `<div class="empty">이 기간에는 ${what} 기록이 없어요 🌱</div>`;
  } else {
    // 공동 순위는 화면에 나온 줄끼리만 견준다. 10위가 차트 밖 11번째 줄과 나란해도
    // 화면의 10위가 하나뿐이면 공동이라 하지 않는다 — 보이는 것과 같게 읽는다.
    const nos = rows.map((r, i) => r.rank || i + 1);
    const tied = (no) => nos.filter((n) => n === no).length > 1;
    box.innerHTML = rows.map((r, i) => rowHTML(r, nos[i], tied(nos[i]), sort)).join("");
  }
  readAll[sort].disabled = !box.querySelector("[data-speak]");   // 읽을 줄이 있을 때만 켠다
}

/* 고른 기간의 이름과 › 단추. 누른 그 자리에서 그린다 — 답이 온 뒤에 그리면 그동안 앞 기간의 이름이 남고,
   › 를 빨리 두 번 누르면 아직 오지 않은 기간으로 넘어간다. */
function renderPeriod() {
  const now = state.now[state.period] || seoulNow(state.period);
  // 이번 기간은 숫자가 아직 차오르는 중이라 순위가 굳지 않았다 — 기간 이름 옆에 그렇게 적는다
  el.range.innerHTML = rangeLabel(state.period, state.at)
    + (state.at === now ? ` <em class="rank-live">(집계중)</em>` : "");
  el.next.disabled = state.at >= now;
}

function render(data) {
  if (!data) {
    // 기다리던 자리에만 적는다 — 좋아요를 누르고 돌아와 다시 물은 것이면 보던 줄이 그대로 남아 있다
    document.querySelectorAll(".loading").forEach((box) => { box.textContent = "순위를 불러오지 못했어요 🥲"; });
    return;
  }
  state.now = data.now;           // 서버가 준 값이라 보는 기기의 시계와 어긋나도 틀리지 않는다
  stopSpeaking();                 // 줄이 통째로 바뀐다 — 읽던 이름의 버튼이 사라지므로 읽기도 멈춘다
  renderPeriod();
  SORTS.forEach(({ key, label }) => fill(el[key], data[key], key, label));
}
const showRank = latestOnly(render);

/* 요청은 js/stats.js 의 callStats 가 보낸다 — 못 받으면 null 을 준다 */
const askRank = () =>
  callStats(`/rank?period=${state.period}&at=${encodeURIComponent(state.at)}&limit=10`);

function load() {
  stopSpeaking();
  renderPeriod();
  const loading = `<div class="empty loading">불러오는 중…</div>`;
  // 제목 옆 버튼도 끈다 — 읽을 줄이 없다. 못 불러오면 그대로 꺼져 있다(render)
  SORTS.forEach(({ key }) => { el[key].innerHTML = loading; readAll[key].disabled = true; });
  showRank(askRank());
}

/* 좋아요를 누르고 돌아오면 아직 집계 중인 기간만 새 숫자로 바꾼다. 받을 때까지는 보던 줄을 그대로 둔다. */
onLikesChanged(() => {
  if (state.at === state.now[state.period]) showRank(askRank());
});

/* ── 조작 ────────────────────────────────────── */
function pickTab(tabs, btn, key) {
  [...tabs.children].forEach((b) => b.classList.toggle("active", b === btn));
  state[key] = btn.dataset[key];
}

el.periodTabs.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-period]");
  if (!btn) return;
  pickTab(el.periodTabs, btn, "period");
  state.at = defaultAt(state.period);   // 기간 단위가 바뀌면 다시 직전 기간부터
  load();
});

el.prev.addEventListener("click", () => {
  state.at = shift(state.period, state.at, -1);
  load();
});
el.next.addEventListener("click", () => {
  if (el.next.disabled) return;
  state.at = shift(state.period, state.at, 1);
  load();
});

/* 순위 제목 옆 버튼 — 그 목록을 1위부터 차례로 읽는다. 줄마다 붙은 버튼의 글
   (「공동 2위 아자핑」)을 그대로 이어 읽어, 읽는 줄의 버튼이 차례로 뛴다.
   다시 누르면 멈추고, 줄의 버튼을 누르면 이어 읽기를 멈추고 그 줄만 읽는다
   (js/util.js 의 speakSeries · speakText). 읽을 줄이 없는 동안(불러오는 중·빈 기간·
   못 불러옴)에는 꺼 둔다(fill · load). */
const readAll = {};
SORTS.forEach(({ key, label }) => {
  const head = el[key].closest("section").querySelector("h2");
  head.insertAdjacentHTML("beforeend", speakListBtnHTML(`${label} 순위 읽어 주기`));
  const btn = head.lastElementChild;
  readAll[key] = btn;
  btn.addEventListener("click", () => speakSeries(
    [...el[key].querySelectorAll("[data-speak]")].map((b) => ({ text: b.dataset.speak, btn: b })),
    btn));
});

state.at = defaultAt(state.period);
load();
