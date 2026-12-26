/* ===== 목록 페이지: 검색 + 기수/등급/좋아요 필터 ===== */
/* 검색·필터 상태는 URL 에 담는다.
   그래야 개별 페이지에 다녀와도 목록이 그대로 유지되고, 링크 공유도 된다. */
const params = new URLSearchParams(location.search);
/* 이름을 바꾼 기수. 예전 주소의 ?season= 이 어느 기수와도 맞지 않으면 목록이 통째로 비므로,
   옛 이름은 새 이름으로 읽는다 (5기는 2026-11 「별」에서 「스타」로). */
const SEASON_RENAMED = { "5기 별": "5기 스타" };
const state = {
  q: params.get("q") || "",
  season: SEASON_RENAMED[params.get("season")] || params.get("season") || null,
  grade: params.get("grade") || null,
  liked: params.get("liked") === "1",
};

/* 현재 상태를 주소창에 반영 (뒤로가기 기록은 늘리지 않는다) */
function syncURL() {
  const p = new URLSearchParams();
  if (state.q) p.set("q", state.q);
  if (state.season) p.set("season", state.season);
  if (state.grade) p.set("grade", state.grade);
  if (state.liked) p.set("liked", "1");
  const qs = p.toString();
  history.replaceState(null, "", qs ? "?" + qs : location.pathname);
}

function buildFilters() {
  const sEl = document.getElementById("seasonFilters");
  uniqueSeasons().forEach(({ label }) => {
    const b = document.createElement("button");
    b.className = "chip season";
    b.textContent = label;
    b.onclick = () => {
      state.season = state.season === label ? null : label;
      syncChips(); render();
    };
    b.dataset.season = label;
    sEl.appendChild(b);
  });

  const gEl = document.getElementById("gradeFilters");
  uniqueGrades().forEach((grade) => {
    const b = document.createElement("button");
    b.className = "chip";
    b.textContent = grade;
    b.onclick = () => {
      state.grade = state.grade === grade ? null : grade;
      syncChips(); render();
    };
    b.dataset.grade = grade;
    gEl.appendChild(b);
  });
}

function syncChips() {
  document.querySelectorAll("[data-season]").forEach((el) => {
    el.classList.toggle("active", el.dataset.season === state.season);
  });
  document.querySelectorAll("[data-grade]").forEach((el) => {
    el.classList.toggle("active", el.dataset.grade === state.grade);
  });
  document.querySelectorAll("[data-liked]").forEach((el) => {
    el.classList.toggle("active", state.liked);
  });
}

/* 좋아요 칩은 기수·등급과 달리 데이터에서 만들지 않는다 (값이 하나뿐이라
   index.html 에 그대로 적혀 있다). 눌리면 켜고 끈다. */
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-liked]");
  if (!el) return;
  state.liked = !state.liked;
  syncChips(); render();
});

/* 검색 대상과 우선순위 — 이름 → 감정 → 소개 → 마법.
 *
 * 앞에 적은 밭에서 걸린 것이 앞에 선다. "하츄핑"으로 찾으면 하츄핑이 먼저 나오고,
 * 남의 소개나 마법 글에 그 이름이 나오는 마리가 뒤따른다.
 *
 * 감정이 이름 바로 다음이다. 「사랑」·「올바름」처럼 낱말 하나라 스치듯 걸리는 일이
 * 없고, 그 마리를 한마디로 이르는 말이라 이름에 버금간다. 뒤에 두었더니 「사랑」으로
 * 찾을 때 감정이 곧 '사랑'인 하츄핑이, 소개에 그 말이 스친 마리들 뒤로 밀렸다.
 *
 * 에피소드 제목과 줄거리는 뒤지지 않는다. 줄거리는 마리당 수백 자라 아무 낱말이나
 * 걸린다 — "하츄핑" 하나로 41마리가 나왔고, 그중 35마리는 남의 줄거리에 이름이
 * 스쳤을 뿐이었다.
 *
 * 한 글자로 찾을 때는 짧은 밭(이름·감정)만 본다. 긴 글까지 넣으면 "핑" 하나로
 * 모두 그대로 남아 걸러 주는 것이 없다. 두 글자부터 소개와 마법도 뒤져
 * "눈물", "타르트" 처럼 이야기 속 낱말로 찾을 수 있다. */
const SEARCH = [
  { key: "nameKo", short: true },
  { key: "emotion", short: true },
  { key: "intro" },
  { key: "magic" },
];

/* 띄어쓰기와 & 는 빼고 견준다 — 「다이아하츄핑」·「커핑머핑」 으로 쳐도 찾게 */
const plainText = (text) => String(text || "").toLowerCase().replace(/[\s&]/g, "");

/* 견줄 글을 밭마다 캐시해 둔다 — 글자를 칠 때마다 모든 티니핑의 네 밭을 다시 다듬지 않게 */
function field(t, key) {
  const cached = "_plain_" + key;
  if (t[cached] === undefined) t[cached] = plainText(t[key]);
  return t[cached];
}

/* 몇 번째 밭에서 걸렸나. 어디에도 안 걸리면 -1 */
function hitRank(t, query) {
  const q = plainText(query);
  const deep = q.length >= 2;
  for (let i = 0; i < SEARCH.length; i++) {
    if (!deep && !SEARCH[i].short) continue;
    if (field(t, SEARCH[i].key).includes(q)) return i;
  }
  return -1;
}

let liked = likedIds();
onLikesChanged(() => { if (state.liked) render(); });

function passesChips(t) {
  if (state.season && t.season !== state.season) return false;
  if (state.grade && t.grade !== state.grade) return false;
  if (state.liked && !liked.has(t.id)) return false;
  return true;
}

function matches(t) {
  return passesChips(t) && (!state.q || hitRank(t, state.q) >= 0);
}

function cardHTML(t) {
  const gradeClass = ["로열", "레전드", "빌런"].includes(t.grade) ? "grade-" + t.grade : "";
  // 카드 자체가 <a> 였을 때는 이름 옆에 읽어 주기 버튼을 둘 수 없었다 (링크 안의
  // 버튼). 인기 차트의 행처럼 카드를 <div> 로 두고 투명한 링크를 위에 겹쳐 깐다.
  return `<div class="card">
    <a class="card-hit" href="${pingHref(t.id)}" aria-label="${t.nameKo} 자세히 보기"></a>
    <div class="thumb">${imageMarkup(t, 260)}</div>
    <div class="body">
      <div class="name-row">
        <div class="name">${t.nameKo}</div>
        ${speakBtnHTML(t.nameKo)}
      </div>
      <div class="tags">
        <span class="tag season">${t.season}</span>
        <span class="tag ${gradeClass}">${t.grade}</span>
        ${t.gender ? `<span class="tag gender-${t.gender}">${t.gender}</span>` : ""}
      </div>
    </div>
  </div>`;
}

function render() {
  syncURL();
  stopSpeaking();              // 카드가 통째로 바뀐다 — 읽던 이름의 버튼이 사라지므로 읽기도 멈춘다
  liked = likedIds();          // 개별 페이지에 다녀오는 사이에 늘었을 수 있다
  const list = getAll().filter(matches);

  /* 걸린 밭이 앞선 것을 앞에 놓는다. sort 는 같은 값끼리 차례를 흩뜨리지 않으므로
     각 무리 안의 순서는 데이터 그대로다. */
  if (state.q) {
    const r = new Map(list.map((t) => [t, hitRank(t, state.q)]));
    list.sort((a, b) => r.get(a) - r.get(b));
  }

  const cards = list.length ? list : similarOnes().filter(passesChips);
  document.getElementById("grid").innerHTML = cards.length
    ? cards.map(cardHTML).join("")
    : `<div class="empty" style="grid-column:1/-1">${
        state.liked && !liked.size
          ? "아직 좋아요를 누른 티니핑이 없어요 ❤️"
          : "조건에 맞는 티니핑이 없어요 🥲"}</div>`;
}

let heard = { query: "", texts: [] };     // 방금 들어 검색창에 넣은 글과, 인식기가 준 후보들

/* 찾는 말이 어디에도 없을 때 대신 보여 줄, 이름이 비슷한 티니핑. 글을 못 읽어도 그림으로 고를 수 있다. */
function similarOnes() {
  const isWritten = getAll().some((t) => hitRank(t, state.q) >= 0);
  if (!state.q || isWritten) return [];
  const names = heard.query === state.q ? similarToHeard(heard.texts) : similarToTyped(state.q);
  return names.map((name) => getAll().find(({ nameKo }) => nameKo === name));
}

const searchEl = document.getElementById("search");
const clearEl = document.getElementById("clearSearch");

function syncClearBtn() {
  clearEl.hidden = searchEl.value.length === 0;
}

searchEl.addEventListener("input", (e) => {
  state.q = e.target.value.trim();
  syncClearBtn();
  render();
});

clearEl.addEventListener("click", () => {
  searchEl.value = "";
  state.q = "";
  syncClearBtn();
  render();
  searchEl.focus();
});

/* ===== 말해서 찾기 =====
 * 글을 못 읽는(또는 아직 자판이 서툰) 아이가 이름을 말해서 찾을 수 있게 한다.
 * 브라우저의 음성 인식(Web Speech)을 쓴다 — https 와 마이크 허락이 필요하다.
 *
 * 말하는 도중의 중간 결과(interim)도 검색창에 바로 넣는다. 다 말할 때까지 아무
 * 반응이 없으면 아이는 안 되는 줄 알고 또 누른다. 목록도 그때그때 걸러진다. 다만
 * 아직 아무것도 안 걸리면 그대로 둔다 — 말을 마치기도 전에 「없어요」 가 번쩍이지 않게.
 *
 * 음성 인식이 없는 브라우저(파이어폭스 등)에서는 버튼을 아예 감춘다 —
 * 눌러도 아무 일이 없는 버튼이 남는 편보다 낫다 (읽어 주기 버튼과 같은 판단). */
const micEl = document.getElementById("micSearch");

if (!recognitionClass()) {
  micEl.hidden = true;
} else {
  let recognition = null;
  let unfinished = null;       // 말하는 도중에 들은 후보들
  let isStopping = false;      // 단추로 껐고, 마지막 결과를 기다린다

  const searchHeard = (texts, isFinal) => {
    unfinished = isFinal ? null : texts;
    const query = fixHeard(texts, isFinal);
    searchEl.value = query;
    state.q = query;
    heard = { query, texts };
    syncClearBtn();
    if (isFinal) uncoverSaid(query);
    if (isFinal || getAll().some(matches)) render();
  };

  /* 말한 티니핑이나 비슷한 이름들이 칩에 가리면 칩을 끈다 — 말한 것이 나와야 한다 */
  const uncoverSaid = (query) => {
    const named = getAll().find(({ nameKo }) => nameKo === query);
    const said = named ? [named] : similarOnes();
    if (said.every(passesChips)) return;
    Object.assign(state, { season: null, grade: null, liked: false });
    syncChips();
  };

  const stopListening = () => {
    if (!recognition) return;
    abortRecognition(recognition);
    recognition = null;
    unfinished = null;
    isStopping = false;
    micEl.classList.remove("listening");
  };

  /* 듣기가 끝났다. 말하는 도중이었으면 들은 데까지로 찾는다. */
  const finishListening = () => {
    const texts = unfinished;
    stopListening();
    if (texts) searchHeard(texts, true);
  };

  const listen = ({ isReturning }) => {
    recognition = createRecognition({ continuous: false });
    recognition.onresult = ({ results }) => {
      /* 앞선 결과는 이미 굳은 것이라 첫 후보만 쓰고, 마지막 결과에서만 후보를 함께 견준다 */
      const last = results[results.length - 1];
      const before = Array.from(results).slice(0, -1).map((result) => result[0].transcript).join("");
      const texts = Array.from(last, ({ transcript }) => cleanHeard(before + transcript)).filter(Boolean);
      if (texts.length) searchHeard(texts, last.isFinal);
    };
    recognition.onend = finishListening;
    recognition.onerror = ({ error }) => {      // 사파리는 켜지 못했을 때 오류만 주고 끝을 주지 않는다
      finishListening();
      if (isMicrophoneBlocked(error) && !isReturning) showToast(MICROPHONE_BLOCKED_MESSAGE, micEl);
    };
    micEl.classList.add("listening");
    try {
      recognition.start();
    } catch {
      stopListening();
    }
  };

  micEl.addEventListener("click", () => {
    if (recognition) {                    // 듣는 중에 또 누르면 그만 듣는다
      isStopping = true;
      recognition.stop();
      return;
    }
    stopSpeaking();                       // 읽던 이름이 마이크에 들어가지 않게
    listen({ isReturning: false });
  });

  /* 자판·×·이름 듣기를 쓰면 그 자리에서 끊는다. 늦게 온 결과가 친 글자를 덮거나 지운 말을 되살리지 않고,
     읽는 소리가 마이크에 들어가지 않는다. 누른 단추의 일보다 먼저 끊으려고 capture 로 받는다. */
  searchEl.addEventListener("input", stopListening);
  document.addEventListener("click", ({ target }) => {
    if (target.closest("[data-speak], #clearSearch")) stopListening();
  }, { capture: true });

  /* 카드를 눌러 개별 페이지로 가면 끊는다. 다른 탭이나 앱으로 가면 끄고, 듣던 중이었으면 돌아왔을 때 다시 켠다.
     pagehide 가 visibilitychange 보다 먼저 와서, 개별 페이지에 다녀온 것은 듣던 중으로 치지 않는다. */
  let wasListening = false;
  window.addEventListener("pagehide", stopListening);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      wasListening = !!recognition && !isStopping;
      finishListening();
    } else if (wasListening) {
      listen({ isReturning: true });
    }
  });
}

// esc 로도 지우기
searchEl.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && searchEl.value) {
    e.preventDefault();
    clearEl.click();
  }
});

/* 스크롤 위치도 함께 되살린다 */
const SCROLL_KEY = "teenieping:list-scroll";
window.addEventListener("pagehide", () => {
  sessionStorage.setItem(SCROLL_KEY, JSON.stringify({ s: location.search, y: window.scrollY }));
});

buildFilters();
syncChips();                 // URL 에서 복원한 필터를 칩에 반영
searchEl.value = state.q;
syncClearBtn();
render();

try {
  const saved = JSON.parse(sessionStorage.getItem(SCROLL_KEY) || "null");
  if (saved && saved.s === location.search && saved.y > 0) {
    requestAnimationFrame(() => window.scrollTo(0, saved.y));
  }
} catch (_) { /* 저장값이 깨졌으면 무시 */ }
