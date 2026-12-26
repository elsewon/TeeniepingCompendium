/* ===== 들은 말 → 티니핑 이름 =====
   목록의 말해서 찾기(js/list.js)와 이름 맞히기의 말해서 맞히기(js/quiz.js)가 같이 쓴다.
   두 페이지만 싣는다 — js/util.js 에 두면 개별 페이지가 쓰지도 않을 표를 싣는다.
   data/teeniepings.js 와 js/util.js(getAll) 뒤에 실어야 한다.

   티니핑 이름은 사전에 없는 말이라 인식기가 제가 아는 낱말로 바꿔 적는다. 그래서 글자가 아니라 소리로 견준다.
   이름마다, 그 이름을 말했을 때 이렇게 들릴 가망이 아무 말이나 했을 때의 몇 배인지 셈한다(likeness).
   모든 이름을 같은 규칙으로 견주므로 티니핑이 늘어도 손볼 것이 없다. 잰 값은 README 의 「들은 말 고치기」에 있다. */
const { fixHeard, heardAs, similarToHeard, similarToTyped, cleanHeard, sameName } = (() => {

/* 첫소리·홀소리·받침을 유니코드 차례대로, 적힌 글자가 아니라 들리는 소리로 적었다.
   받침은 대문자다 — K ㄱ, T ㄷ, P ㅂ, N ㄴ, M ㅁ, G ㅇ, L ㄹ. 빈칸은 소리가 없는 것이다. */
const FIRST_SOUNDS = "ㄱㄱㄴㄷㄷㄹㅁㅂㅂㅅㅅ ㅈㅈㅊㅋㅌㅍㅎ";
const VOWEL_SOUNDS = "ㅏㅐㅏㅐㅓㅐㅓㅐㅗㅏㅐㅐㅗㅜㅓㅐㅣㅜㅡㅣㅣ";
const FINAL_SOUNDS = " KKKNNNTLKMLLLPLMPPTTGTTKTPT";

function soundsOf(text) {
  return [...text].flatMap((letter) => {
    const code = letter.charCodeAt(0) - 0xac00;
    if (code < 0 || code > 11171) return [];
    return [FIRST_SOUNDS[Math.floor(code / 588)], VOWEL_SOUNDS[Math.floor((code % 588) / 28)], FINAL_SOUNDS[code % 28]];
  }).filter((sound) => sound !== " ");
}

/* 열쇠가 같으면 같은 말로 친다. 거센소리도 예사소리로 모아 「하추핑」·「카르핑」 을 하츄핑·까르핑과 한자리에 둔다. */
const PLAIN_SOUND = { ㅋ: "ㄱ", ㅌ: "ㄷ", ㅍ: "ㅂ", ㅊ: "ㅈ" };
const sayKey = (text) => soundsOf(text).map((sound) => PLAIN_SOUND[sound] || sound).join("");

/* 이름의 소리를 인식기가 무엇으로 적나. 공룡 도감에서 이름 320가지를 읽혀 잰 백분율이다.
   「ㅋ: ㅋ36 ㄱ27 … -15 =1.5」 는 ㅋ 을 ㅋ 으로 적은 것이 36%, ㄱ 으로 적은 것이 27%, 빠뜨린 것이 15% 이고,
   여느 말에서 ㅋ 이 나오는 비율이 1.5% 라는 뜻이다. 드문 소리가 맞으면 크게, 흔한 소리가 맞으면 조금만 믿는다.
   아이 발음에서 흔한 짝(ㅅ→ㄷㅌㅊ, ㄹ→ㄴ, ㅋ→ㅌ, ㅈ→ㄷ)은 잰 것보다 조금 올려 두었다. */
const HEARD_AS = `
  ㄱ: ㄱ61 ㅋ4 ㄷ3 ㅂ3 ㅎ2 ㄹ2 ㅍ1 -21 =7.0     ㅋ: ㅋ36 ㄱ27 ㅍ8 ㅌ3 ㅂ3 ㄷ2 ㅈ2 ㅎ1 ㅅ1 ㄹ1 -15 =1.5
  ㄷ: ㄷ53 ㅈ11 ㄴ7 ㅅ3 ㄹ2 ㅌ2 ㄱ2 ㅍ1 -19 =3.0   ㅌ: ㅌ38 ㄷ16 ㅈ11 ㅅ9 ㅊ2 ㅋ2 ㅍ2 ㄱ1 ㄴ1 ㅎ1 ㅂ1 -16 =1.5
  ㅂ: ㅂ52 ㅁ14 ㄱ8 ㅍ4 ㅋ2 ㄹ2 ㄷ1 ㅌ1 ㅎ1 ㅅ1 -15 =2.7   ㅍ: ㅍ39 ㅂ32 ㅋ6 ㄱ6 ㅌ2 ㄷ1 ㅁ1 -12 =1.2
  ㅈ: ㅈ62 ㅅ10 ㅊ7 ㄷ4 ㅁ3 ㄱ1 ㅋ1 ㄹ1 -11 =3.6    ㅊ: ㅅ33 ㅊ18 ㅍ9 ㅋ7 ㅈ7 ㅎ3 ㅌ2 ㄷ1 -20 =.4
  ㅅ: ㅅ77 ㅈ2 ㅊ1 ㄷ2 ㅌ1 ㄱ1 ㅁ1 -14 =5.0       ㅎ: ㅎ20 ㄱ10 ㅂ8 ㅋ8 ㅈ4 ㅅ3 ㅍ2 ㅁ2 ㅌ1 ㄴ1 -38 =1.7
  ㄴ: ㄴ75 ㄹ3 ㅁ3 ㄷ2 N1 -16 =3.4              ㅁ: ㅁ75 ㄴ6 ㅂ4 ㄱ1 -14 =4.1       ㄹ: ㄹ80 ㄴ4 ㄷ1 -14 =6.1
  K: K62 ㄱ1 ㅋ1 P1 T1 G1 -33 =1.1    T: T50 K4 P3 N3 ㄷ2 ㅅ2 -36 =.5     P: P45 K20 M7 ㅍ6 ㅂ2 T2 -18 =.3
  N: N52 M5 G2 ㄴ2 L1 T1 -37 =3.0     M: M30 ㅁ15 N7 G2 P1 -45 =1.1      G: G30 M15 N9 K2 -44 =2.0     L: L62 N2 ㄹ1 -35 =2.5
  ㅏ: ㅏ82 ㅓ3 ㅐ2 ㅗ1 -12 =13.9       ㅐ: ㅐ61 ㅣ20 ㅡ2 ㅓ1 ㅏ1 -15 =4.3     ㅓ: ㅓ61 ㅏ4 ㅗ4 ㅡ2 ㅜ1 ㅐ2 -26 =6.0
  ㅗ: ㅗ70 ㅓ6 ㅜ4 ㅡ2 ㅏ1 -17 =7.5     ㅜ: ㅜ42 ㅗ27 ㅡ7 ㅣ2 ㅓ1 -21 =3.1     ㅡ: ㅡ72 ㅜ10 ㅣ4 ㅗ1 ㅓ1 -12 =3.7     ㅣ: ㅣ83 ㅡ1 ㅐ1 -15 =10.7`;
const RARELY = .6;      // 표에 없는 짝. 닿소리끼리, 홀소리끼리
const NEVER = .01;      // 닿소리와 홀소리가 서로 바뀌는 일

const SOUND_ROWS = HEARD_AS.match(/\S: .+? -\d+ =[\d.]+/g).map((row) => {
  const [, sound, written, dropped, common] = row.match(/(\S): (.+) -(\d+) =([\d.]+)/);
  const shares = written.split(" ").map((share) => share.match(/(\D)(\d+)/)).map(([, other, percent]) => [other, Number(percent)]);
  return { sound, shares: new Map(shares), dropped: Number(dropped), common: Number(common) };
});
const isVowel = (sound) => VOWEL_SOUNDS.includes(sound);
function swapCost({ sound, shares }, heard) {
  const share = shares.get(heard.sound) || (isVowel(sound) === isVowel(heard.sound) ? RARELY : NEVER);
  return -Math.log(share / heard.common);
}
const COSTS = new Map(SOUND_ROWS.map((row) => [row.sound, {
  drop: -Math.log(row.dropped / 100),
  swap: Object.fromEntries(SOUND_ROWS.map((heard) => [heard.sound, swapCost(row, heard)])),
}]));
const EXTRA_COST = 2;        // 이름에 없는 소리가 이름 사이에 끼었다
const OUTSIDE_COST = .35;    // 이름의 앞이나 뒤에 남은 소리. 「이거 하츄핑이야」 의 「이거」·「이야」

/* 이름의 소리를 들은 소리에 차례대로 맞춰 볼 때 가장 그럴듯한 값(로그). 0 이면 아무 말이나 했을 때와 다름없다. */
function likeness(name, heard) {
  let costs = Array.from({ length: heard.length + 1 }, (_, position) => OUTSIDE_COST * position);
  for (const sound of name) {
    const { drop, swap } = COSTS.get(sound);
    const next = [costs[0] + drop];
    heard.forEach((heardSound, position) => {
      next.push(Math.min(costs[position + 1] + drop, costs[position] + swap[heardSound], next[position] + EXTRA_COST));
    });
    costs = next;
  }
  return -Math.min(...costs.map((cost, position) => cost + OUTSIDE_COST * (heard.length - position)));
}

/* 「커핑&머핑」 은 한쪽만 말하기도 한다 */
const SPOKEN_NAMES = getAll().map(({ nameKo }) => nameKo).flatMap((name) =>
  [...new Set([name, ...name.split("&")])].map((spoken) => ({ name, key: sayKey(spoken), sounds: soundsOf(spoken) })));
const EMOTION_KEYS = new Set(getAll().filter(({ emotion }) => emotion).map(({ emotion }) => sayKey(emotion)));

const OTHER_WORDS = 8;       // 이름이 아닌 말일 가망. 이름의 점수가 이만큼은 되어야 반반이다

/* 인식기가 준 후보들(texts)에 가까운 이름을 가까운 차례로. sure 는 다른 이름도 딴말도 아니고 그 이름일 확률이다. */
function nearNames(texts) {
  const heards = texts.map(soundsOf);
  const scores = new Map();
  for (const { name, sounds } of SPOKEN_NAMES) {
    scores.set(name, Math.max(scores.get(name) || 0, ...heards.map((heard) => likeness(sounds, heard))));
  }
  const near = [...scores].filter(([, score]) => score > 0)
    .map(([name, score]) => ({ name, score, weight: Math.exp(score - OTHER_WORDS) }));
  const total = near.reduce((sum, { weight }) => sum + weight, 1);
  return near.map(({ name, score, weight }) => ({ name, score, sure: weight / total })).sort((a, b) => b.score - a.score);
}

/* 소리가 같은 이름. 아야핑·아아핑처럼 둘이면 고르지 않는다 — 하나를 골라 주면 엉뚱한 것을 찾게 된다. */
function exactName(text) {
  const key = sayKey(text);
  const names = new Set(SPOKEN_NAMES.filter((spoken) => spoken.key === key).map(({ name }) => name));
  return names.size === 1 ? [...names][0] : null;
}

/* 「프린세스 하트」 처럼 앞 낱말만 같은 말이 「프린세스 하츄핑」 이 되지 않게 */
function isEveryWordHeard(name, texts) {
  return texts.some((text) => name.split(" ").every((word) => likeness(soundsOf(word), soundsOf(text)) > 0));
}

const SURE = .7;
const SURE_WHILE_SPEAKING = .9;      // 아직 말하는 중이면 뒤에 올 말이 있어 더 깐깐하게 본다

/* 들은 말을 이름으로 고친다. 뚜렷하지 않으면 첫 후보를 그대로 돌려준다 —
   「사랑」·「타르트」 처럼 감정이나 이야기 속 낱말로 찾는 길도 열어 두어야 한다. */
function fixHeard(texts, isFinal) {
  const exact = texts.map(exactName).find(Boolean);
  if (exact) return exact;
  const [first = ""] = texts;
  if (EMOTION_KEYS.has(sayKey(first))) return first;
  const [nearest] = nearNames(texts);
  const isSure = !!nearest && nearest.sure >= (isFinal ? SURE : SURE_WHILE_SPEAKING);
  return isSure && isEveryWordHeard(nearest.name, texts) ? nearest.name : first;
}

const ANSWER_LEAST = 5;              // 정답의 점수가 이보다 낮으면 우연히 닮은 말이다
const ANSWER_BEHIND = 1.5;           // 가장 가까운 이름보다 이만큼까지 뒤져도 정답을 말한 것으로 본다

/* 이름 맞히기에서 정답(name)을 말한 것으로 볼 수 있나. 무엇을 말했는지 고르는 것이 아니라 정답인지만 보므로 더 너그럽다. */
function heardAs(texts, name) {
  const exact = texts.map(exactName).filter(Boolean);
  if (exact.length) return exact.includes(name);
  const near = nearNames(texts);
  const answer = near.find((other) => other.name === name);
  return !!answer && answer.score >= ANSWER_LEAST && answer.score >= near[0].score - ANSWER_BEHIND;
}

const SIMILAR_BEHIND = 5;

/* 하나로 정하지 못했을 때 보여 줄 비슷한 이름들. 한 글자로는 고르지 않는다. */
function similarNames(texts, { least, count }) {
  const near = nearNames(texts.filter((text) => /[가-힣]\s*[가-힣]/.test(text)));
  return near.filter(({ score }) => score >= Math.max(least, near[0].score - SIMILAR_BEHIND))
    .slice(0, count).map(({ name }) => name);
}
const similarToHeard = (texts) => similarNames(texts, { least: 3, count: 6 });
const similarToTyped = (text) => similarNames([text], { least: 8, count: 3 });      // 친 글은 들은 말보다 덜 틀린다

/* 인식기는 문장 끝에 마침표를 붙이곤 한다 — 검색어에도 이름에도 군더더기다 */
const cleanHeard = (text) => text.replace(/[.。]\s*$/, "").trim();

/* 아야핑·아아핑처럼 귀로 못 가르는 짝은 같은 이름으로 친다 */
const sameName = (one, other) => sayKey(one) === sayKey(other);

return { fixHeard, heardAs, similarToHeard, similarToTyped, cleanHeard, sameName };
})();

/* ===== 브라우저의 음성 인식기 ===== */
const recognitionClass = () => window.SpeechRecognition || window.webkitSpeechRecognition;
const MICROPHONE_BLOCKED_MESSAGE = "마이크를 쓸 수 없어요 🥲";
const isMicrophoneBlocked = (error) => error === "not-allowed" || error === "service-not-allowed";

function createRecognition({ continuous }) {
  const recognition = new (recognitionClass())();
  recognition.lang = "ko-KR";
  recognition.interimResults = true;
  recognition.continuous = continuous;
  recognition.maxAlternatives = 5;      // 첫 후보가 어긋나도 뒤 후보가 이름에 더 가까운 일이 잦다
  return recognition;
}

/* 처리기를 먼저 떼어 낸다 — 늦게 온 결과나 끝이 그 뒤의 화면과 새 인식기를 건드리면 안 된다 */
function abortRecognition(recognition) {
  Object.assign(recognition, { onaudiostart: null, onresult: null, onerror: null, onend: null });
  try { recognition.abort(); } catch { /* 이미 끝난 인식기면 던질 수 있다 */ }
}
