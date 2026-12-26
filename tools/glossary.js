/* ===== 낱말 풀이 (개별 페이지의 '📝 낱말 풀이' 칸) =====
 *
 * 에피소드 줄거리에 나오는 사람 이름과 고유 명사를 각주로 풀어 준다.
 * 줄거리에서 처음 나오는 자리에 번호를 달고, 에피소드와 관계 사이에 풀이를 모은다
 * (tools/build-pages.mjs). 풀이는 나무위키 각 문서를 바탕으로 아이에게 말하는 말씨로 적었다.
 *
 *   id      그림 파일 이름이자 각주 앵커 — images/glossary/<id>.webp, #note-<id>
 *   term    풀이 칸에 적는 이름
 *   match   줄거리에서 찾을 말들 (없으면 term 하나). 티니핑 이름과 한데 모아 긴 것부터 맞춘다 —
 *           「레나 3인방」이 「레나」보다, 「로열핑 후보생」이 「로열핑」보다 먼저 걸린다
 *   strict  뒤에 조사(은·는·이·가…)나 쉼표가 붙어야만 이름으로 본다.
 *           「준」은 「준비」·「도와준」 속에도 있어서다
 *   not     바로 뒤에 이 말이 오면 이름이 아니다. 「사라」는 「사라지다」 속에도 있다
 *   season  이 기수 페이지에서만 찾는다. 「블랙홀」은 5기 악당이지만, 3기 행운핑 이야기의
 *           블랙홀은 행운과자 때문에 열린 구멍이다
 *   img     원본 그림 (python3 tools/make-glossary-images.py 가 받아 잘라 둔다)
 *   crop    (선택) 그림에서 쓸 정사각형 [왼쪽, 위, 한 변] — 원본 가로·세로에 대한 비율.
 *           없으면 얼굴을 찾아(Apple Vision) 그 둘레를 자르고, 못 찾으면 눈길이 가는 곳이나
 *           가운데를 자른다. 변신 장면처럼 인물이 작게 들어간 캡처는 얼굴을 못 찾아 손으로 적었다
 *
 * 풀이 글에서는 이름을 링크로 걸지 않는다 — 각주 안의 각주가 되어 끝이 나지 않는다.
 * 로미의 변신은 짝 티니핑·주제·주문을 「로미(캐치! 티니핑 시리즈)/프린세스」 문서에서 옮겼다.
 * 줄거리에 나오는 주문(「피리피리 미러크링」)은 그 변신의 풀이로 잇는다.
 */
window.GLOSSARY = [
  /* ── 사람 ── */
  {
    id: "romi", term: "로미", match: ["프린세스 로미", "로미"],
    text: "이모션 왕국의 공주예요. 실수로 티니핑들을 지구에 풀어놓고 말아서, 티니핑을 캐치하러 하모니 마을에 왔지요. 프린세스로 변신할 수 있고, 짝꿍 티니핑은 하츄핑이랍니다.",
    img: "https://i.namu.wiki/i/8Ti670IaH9cZWvzbyMmzZtxb1gsnd7mV9zgPglKMF1L8ADZus28asEcqeCALRUYMNI1ZqCbJci237u1uziMaNDpZw8xjDNDIhzVFFaHX9RokpUmocFdmDo_wwbBX_tbSc4ei9n0DWaDyQstCpyODdQ.webp",
    crop: [0.371, 0.001, 0.3],
  },
  {
    id: "maya", term: "마야",
    text: "로미의 단짝 친구예요. 메리루와 함께 로미가 공주라는 비밀을 알고 도와주지요. 집은 꽃집이랍니다.",
    img: "https://i.namu.wiki/i/GemVi2TfZdmYnqcJ2Z88A4UrotTtsryPaNPKoDmdKZ0PvINQjdJ5_kywB5MaBmag_3sgzl8Wch0HPoa__N-4S3Vy-CuPKZRAEaPObtHl4DM-RK965xs6XgCCfAS_ocSGijdjWiyYH6skXO2eMzMmLA.webp",
    crop: [0.377, 0.0604, 0.2955],
  },
  {
    id: "merilu", term: "메리루",
    text: "로미네 반 친구예요. 마야와 함께 로미가 공주라는 비밀을 알고 도와주지요. 루카의 언니랍니다.",
    img: "https://i.namu.wiki/i/0PUAVEHfy1m8k2qg-bUcQInLBnM1bxILdEbfbd47c12_VPnJqc-McBgOqNbV93HHOoDfhkSKNpIGFz08Husm683nNOC7u7XlF5g4r1Lu72ChUvvwv71RF24SnkpzUQCHLcaqLgdG1DuauWB7wWEWtg.webp",
    crop: [0.3034, 0.0256, 0.3177],
  },
  {
    id: "luka", term: "루카",
    text: "메리루의 여동생이에요. 상냥하고 부드러운 성격이랍니다.",
    img: "https://i.namu.wiki/i/Ovn6EJvMVEqpn2ulK8Gq_Hj99oQ8PRi-acHtGGU4JATNe-ZFQFIVpR3ry-DO-B1x2Y7Kd8LeijrdjAOEdM7eDogWLstCMJZlPARF060A-AjLP02A2_ce7ekGNbKegV-eed643BSk8SLMuA8ZQrID7w.webp",
  },
  {
    id: "lena", term: "레나", match: ["레나 3인방", "레나"],
    text: "로미네 반 친구예요. 신디·하니와 셋이 몰려다니며 로미를 골탕 먹이려 하지만, 번번이 자기가 당하고 말지요.",
    img: "https://i.namu.wiki/i/ZfOS8otBLkktDmPl933VXVWSF1Jy7F4q-ywdbdnPz9n63hxpwtXnHiyi6rhB92a_avhiOs9KQdwUEEqJhXBoPxepAfpA2-tPJ7CkC-dJ2a68zDF2GabOgWGklEiZJSZqPg3w0nz9DVYCE7tKRG6AmA.webp",
  },
  {
    id: "cindy", term: "신디",
    text: "레나와 늘 붙어 다니는 친구예요. 겉으로는 사이좋게 지내지만, 속으로는 레나를 샘낸대요.",
    img: "https://i.namu.wiki/i/aGB4iUK4xnTRW4hYfPeMUafY48q7bPji0u9OVe70GJ811_UVP31r33hBn746VPSjkLFLa8uTWm1QQJKJigQOeNpgvSKLZC1YyZlIJYgyM_H-qhHyWjqJweRLT0TGfdGKsrCHcx6WxXg4r35tOVuf5g.webp",
  },
  {
    id: "dylan", term: "딜런",
    text: "로미네 반 친구로, 머리가 삐죽삐죽한 남자아이예요. 이든과 단짝이랍니다.",
    img: "https://i.namu.wiki/i/ZFkTfwJYCrQMAd-uxqwLZY7ENX7J9h_8AMdHtjEK_s1W49XMhVz5mZ04CT6PTsCzAILk4wdHM_qvFShCUC4raH6aXZos0ZJ0VNoOvgc-PQSHntmYhbegbLfbc9TJPfCx58FAaU9oTdiDWlCXzzdD2A.webp",
  },
  {
    id: "eden", term: "이든",
    text: "로미네 반 친구로, 금발 남자아이예요. 딜런과 단짝이고, 자기 모습을 무척 좋아하지요.",
    img: "https://i.namu.wiki/i/sJliLZHT5vn4Vta7rCQ7IZsKb60n0ImXc48Cdw5uzARmAvvXyIbPkrM_IhSaE46RSAIBKzV7xf-tahaRQC1s6G3mimC3hZM-BMUadtI95g_qA_gocAmSP1O1PzhsNLjVlRWhSzspNyfF1cZ5KlO4XA.webp",
  },
  {
    id: "dua", term: "두아",
    text: "로미네 반 친구예요. 남들 앞에서 노래하기를 무척 겁냈지요.",
    img: "https://i.namu.wiki/i/h9euuhEtkHtcGRa-PzpcHP0FKAxDxZL2mZzhONNPdHZe29lt-hq03dVDNShNgtWc4KWiQa4oO2hwgbILTq7TAkOTK-tdBHww-1k6yzB9Wvkr3kIHO4yREYqqRk3ivvmwB3gD3lc22lMvE353c8CfvQ.webp",
  },
  {
    id: "ellie", term: "엘리",
    text: "로미네 반 반장이에요. 무엇이든 꼼꼼하게 챙기고, 집은 치킨집이랍니다.",
    img: "https://i.namu.wiki/i/Hlie9PRQQFufaDJ68dK18bsF1TrBin67Q95KOI0B2D6A0Yc53AZFFykRZ6Dr3BD8OYBugX73uCKALXz2xFym3wg5yChhU-vFaVq81Pvq2F_ENT5sx-p5pXkk46b01JVIFDryDi4BRuwAfIZILR0HsQ.webp",
  },
  {
    id: "raymon", term: "레이먼",
    text: "로미네 반 부반장이에요. 덩치가 크고 느긋한 아이로, 집은 분식집이랍니다.",
    img: "https://i.namu.wiki/i/zHnPCPQ_UyDhOo-rEjka_dd9Qrer23QF70TSYsQeKEmbwiD5zTGVknqfBGALu8LwcmRlwYbs8qZKGz8tZ84HTBoDxKNw1if83yp_5KDv7nGhbu9o4XgUlSZCZOD6XruASkaavgWX_HYvdPvLk6h8yg.webp",
  },
  {
    id: "nile", term: "나일",
    text: "로미네 반 친구예요. 게임을 무척 좋아하지요.",
    img: "https://i.namu.wiki/i/rp0E8NKwcepT9gLv0--LFZ2jRQmYVoUsmn3xy0IRY8qsXGoFcPLcxlu78dMVN-dnxZsdKiBCzkM8tkzCq7CM6UTuRuCVROSJ2O3Get7DYGs6ns7XV9nXqLVe9tSPIYTODhMI_ghX9VMALTClL2AS2w.webp",
  },
  {
    id: "dane", term: "데인 선생님", match: ["데인 선생님", "데인"],
    text: "로미네 반 담임 선생님이에요.",
    img: "https://i.namu.wiki/i/IB6jhCsDL15fgHikf2kHugypOV3eEDleXq3J-cCMaYNplC9cb8t2xnMNNUsBO00KzvosAnWrTcbFVtDyJldR8uBqwM9Z9QQIpABLwjSsTmmrNznaCkzBqTV7OsGJTNy9Awh9j7MIINeDB5OQufH0-A.webp",
  },
  {
    id: "olivia", term: "올리비아 교장 선생님", match: ["올리비아 교장 선생님", "올리비아 교장", "교장 선생님", "교장선생님"],
    text: "하모니 초등학교의 교장 선생님이에요. 규칙을 아주 깐깐하게 따지지요.",
    img: "https://i.namu.wiki/i/7K-vvW1sHurc5EuVU2NgEzR7Nknpsjl-YOZSy3yuFTowRhzsI_39JnNpTYa5arP4nMhAwNi3IBD9vONRM8bp4rbcPz90NEYS2nvJowSxEbjjGYEaaQYzPoeWfmEJJlmxA9f1AGrhtLOb9LjgiYsh4g.webp",
  },
  {
    id: "sara", term: "사라", not: ["지", "져", "졌", "진", "질"],
    text: "로미의 사촌 언니예요. 이모션 왕국의 왕족이면서, 하모니 마을에서는 하트로즈 베이커리의 사장이랍니다.",
    img: "https://i.namu.wiki/i/be6kypcxi0TAcL9DXvMY-P565PQHzVov_0PmNHCn9C-ET8-6CqHQVh93ObLzL7CQb59Bg2tLWBzdwG__Vgi-9TrXy7GMSaUMzKLRf-NoSdtHMJVpOiXDqValgAR0uNLsS55kdlo0ips2HPTba4p8AQ.webp",
    crop: [0.393, 0.0013, 0.211],
  },
  {
    id: "ian", term: "이안",
    text: "하트로즈 베이커리에서 빵과 케이크를 만드는 파티시에예요. 다정하고 잘생겨서 레나와 친구들에게 인기가 많지요. 카일과는 어릴 적부터 친구랍니다.",
    img: "https://i.namu.wiki/i/b4RZRd4aUeJFTFCuPZ7DJzgPycK0QhWxvOffzttSqgW-7ewHB4DedNNFi_epAOlb15xrFqLc5ZCvcvQTbj4PFCcEY31hSn3sCdqnr9CY-4d0qQET_Op_ecXkhp9Qr1qVIR0abgRQ_1p0BRtY1Bbcnw.webp",
    crop: [0.3387, 0.009, 0.248],
  },
  {
    id: "kyle", term: "카일",
    text: "하트로즈 베이커리에서 빵과 케이크를 만드는 파티시에예요. 무뚝뚝해 보여도 꿈을 이루려고 열심히 노력하지요. 이안과는 어릴 적부터 친구랍니다.",
    img: "https://i.namu.wiki/i/VKkvuDRl-XsYDyX-5_k2rzKfdZyR0dbL6wI7t9t2knmh5JOQdqsuhLcNHuyTMXWrg8qhxFtFTwYbAD8Q-OpJEOJnt8mm0okRecoSHakRc8fHrxnAaya11nmwF5KtMkDXs3T6QKOlQZ81HwAFDzIu0Q.webp",
    crop: [0.3915, 0, 0.2364],
  },
  {
    id: "jun", term: "준", strict: true,
    text: "하트로즈 베이커리의 막내 직원이에요. 늘 씩씩하고 활기차지요.",
    img: "https://i.namu.wiki/i/LekK0l90GezemmYWUB2_J-5VTFCJGyEc-Q3Gg_EzVlVLyHNnDcZIV74T46yRCk8-Jnuoo5AKjpI7VMgiQOaid0JgihTB4NnCDkbsNl46BNpZZKoMlWrxE31GKKb9NurMFyd9zqzpfN3iQd84H1nFFQ.webp",
    crop: [0.366, 0.0057, 0.2364],
  },
  {
    id: "heyju", term: "헤이쥬",
    text: "인기 많은 아이돌 가수예요. 따라핑이 열렬한 팬이지요.",
    img: "https://i.namu.wiki/i/5cQ-Pj2rWYsPGr9KWjs0DFepwXVavaA9R0Y6baopFTrRwrQogN0KvN9mFbgZ50loBZiDtGWmNYWBn70BjfQgOxTTVOUeNGALizT57xx5If0CdimYQoJM8cXZOxRzsZ08-YjsPnytISrM2bzMZHPGHQ.webp",
  },
  {
    id: "charles-joseph", term: "찰스와 조셉", match: ["찰스와 조셉", "찰스", "조셉"],
    text: "보석을 노리는 두 도둑이에요. 나올 때마다 티니핑의 마법에 걸려 혼쭐이 나지요.",
    img: "https://i.namu.wiki/i/FPWr22qNqmSPSOusiYpwoL95kqPmbV8dnI5YEMiMMCeJp_GyStWM5lu6UssdO8TGYTfGsbgabS6EBLJP18BNKzTFtcubDdYV2eXKsUgVTqjttfOwVWKRkw1QZHp_lizuRbCFJTw51waKSDX-yvoXPQ.webp",
  },
  {
    id: "heartking", term: "하트킹",
    text: "이모션 왕국의 왕이자 로미의 아빠예요.",
    img: "https://i.namu.wiki/i/cfFziT18R2yW2PpELYufwlKGAr86e7ALrhgs9DD3P5taeulnKE4JnM6sZSM7BF3rUtv64qqXkvpnvIKkVFRC_hGlNlP7XVhZ56Cb7sRJzT-tnBXKycmss_xyfyCd64-niKkcwst4Gg0I5ThEyL3wBA.webp",
  },
  {
    id: "stella", term: "퀸 스텔라",
    text: "로미의 할머니예요. 예전에는 이모션 왕국의 여왕이었지요. 다정하고 씩씩하답니다.",
    img: "https://i.namu.wiki/i/ZZL3hlvkNjcRWn-ss31m5Ee6oc9KOHamIvlULSzQQGFlptEscbZrMPKpcWrzzW4d9hNmGAUF0DBLNeki3ophTLy9IYl9fOpMeYM6zvOg3VlcZqTa3f6Q6CEI9TpldLq7UaAiNhjT23C1rDcgOz2Jpw.webp",
  },
  {
    id: "monju", term: "몬쥬 박사",
    text: "고양이 모습을 한 이모션 왕국의 마법사예요. 티니핑 스쿨의 교장 선생님이기도 하지요. 로미에게 마법 도구나 티니핑들이 지낼 집을 보내 준답니다.",
    img: "https://i.namu.wiki/i/F9Dfdcdh4BHCaRqYgcXD5PaCg3YXsKHOwgPvOoOpAWa8voeMzTncRKC5qRJid5ik8XDkp9ieeAzaDgz9Hb-QFTFxBd1Cyix9n4xkG84XqdRVuZR9m5S-5ws8sSns2YsPWn3a_eN7WIZ9JdmgypL_FQ.webp",
  },
  {
    id: "jenny", term: "제니",
    text: "로미와 동갑인 사촌이에요. 3기에서 마스터키를 빼앗아 로미와 맞섰지만, 나중에 잘못을 깨닫고 화해했지요. 짝꿍 티니핑은 다해핑이에요.",
    img: "https://i.namu.wiki/i/fc1sXtlUZ8ZkZ1zwu5ElV35mi9naRsTu5mTbZciMHCwJjIINhZOlRqjDB_sZzJS8CRbjjRkmdLb5yudFcfSI0bdGDue5iJ0zmybt3zjxt6ZTZvjYlRWD8_zg29dnMo73IZQVf1LaOOZJadReB7yr5Q.webp",
  },
  {
    id: "noah", term: "노아",
    text: "5기에 로미네 반으로 전학 온 남자아이예요. 우주별 마을 왕족의 후손이고, 짝꿍 티니핑은 왕자핑이랍니다.",
    img: "https://i.namu.wiki/i/ygfEmIYnpf3U8Pfpykqemlmz_Y7bR0cOOrUS8SzINUlbt0KWzLgM7Kd3bx7fzDwDJ_YQZTnoh9U6nfL2NR0EXJAMWAjAwO4WEXQdYqonKZdPgvA9b_2ZboW9Nl0HJmKfbcGlRFyh3gVB3sk8VEm0jA.webp",
  },
  {
    id: "blackhole", term: "블랙홀", season: ["star"],
    text: "우주별 마을을 덮쳐 스타티니핑들을 지구로 흩어 놓은 5기의 악당이에요.",
    img: "https://i.namu.wiki/i/zEmwk5MxKLGS5FOpPFLSW90oj9nbJEluEZiasf3pziR7ZoqXzia19Ut06KIvJwJxwn0lvneknWZ-AAgr2OYYUk16flsU5OQw9yhmLmtyyUl_s_U8d-QYNNpuuiHQ0nzGi6P15U6rU9R8Oy9AJKTmXQ.webp",
  },
  {
    id: "miroir", term: "미루아르",
    text: "6기에 몰래 숨어 있던 진짜 악당이에요. 이클립스핑의 마음을 어둠으로 물들여 다이아나핑 자매 사이를 갈라놓았지요.",
    img: "https://i.namu.wiki/i/eUp6-Caf5JmgncRIzSR5v43lmdlDWrYybGlL6HMO0OgOhiXTLjuAOlurcp5uqALrY89goDM547XEC0f3FLIjyRVGWE3GxuSAZZIWY_EPWOKsvx2jkDBF69kB7bE-X5YgKdBsnX_bi2jZdN46Veg3mg.webp",
    crop: [0.135, 0, 0.7296],
  },
  {
    id: "liam", term: "리암", match: ["리암 왕자", "리암"],
    text: "극장판 「사랑의 하츄핑」에 나오는 라미엔느 왕국의 왕자예요. 짝꿍 티니핑은 트러핑이지요.",
    img: "https://i.namu.wiki/i/5r0e__fMwJVK2qVA4lDN2H0y6nNCqHQzYimEF9CoxFgq9Ht3A199xun6JlUFcPTB03qbqX_xyxovfn4oJBLEfYlO5pe0ZWa9cYouCcNwmtRV5sS3-rv9JkVpYIFvlmB_dU52iWXfMDKyNo68XxAK4A.webp",
  },
  {
    id: "kite", term: "카이트",
    text: "극장판 「사랑의 하츄핑: 고래보석의 전설」에 나오는 바다 소년이에요. 레비어스 때문에 고향 마을을 잃었지요.",
    img: "https://i.namu.wiki/i/CjaVHZ00DE6qKlToFQcAmhB0tDRSu20QsQQM-v1bFQg9yKW9d5MdlFPQNWj9ByR0CvQ29sZ0RwkVtVCGvDNszF3nSSj1RbY9wxM_GAyTrvLTR3-Wm8-8agOPMAK_boNF2TrWQ7KnDY8c774IRMyckg.webp",
    crop: [0.3726, 0.0497, 0.2369],
  },
  {
    id: "levias", term: "레비어스",
    text: "극장판 「사랑의 하츄핑: 고래보석의 전설」의 악당이에요. 커다란 푸른 용처럼 생긴 바닷속 괴물로, 온 세상을 차지하려 하지요.",
    img: "https://i.namu.wiki/i/t3Xp0cQEZQSCOTV-n3T2tl3unZf1WJ3Wj84N5NUavZmod3MYjsb3ZwQWG8HLM4ON-u1qCuLZOclmXfk0DVAbQWhJF7KnYZRVih9Ttl4q9wMxgARD7tNkefOIsak4YeK5SYsykwrUS7hZcajwzCxqjA.webp",
  },
  /* ── 장소 ── */
  {
    id: "emotion-kingdom", term: "이모션 왕국",
    text: "로미가 태어난 마법 왕국이에요. 온 세상 아이들의 상상과 꿈이 모여 생긴 곳으로, 티니핑들도 이 왕국과 함께 태어났대요.",
    img: "https://i.namu.wiki/i/HqCsfnPhBZX2cKKxNKSKQgc1r8HGwaQz7OJ_ddRmvn1FG8oL1nKQIPBKCgu-8GNffXLSCP4LJOEEIk15KEkt1ehgOq1S71Idr9H3V_Ud5exzeN4pLBH4XZa-KlaqjSaB3NBQCX3hZgOT34NOWdHnwA.webp",
  },
  {
    id: "harmony-town", term: "하모니 마을",
    text: "로미가 지내는 지구의 마을이에요. 지구로 넘어온 티니핑들이 마을 곳곳에서 소동을 일으키지요.",
    img: "https://i.namu.wiki/i/DcNG4Uf8krlJYr1zJBYBbEIBdnvixcbRX5JXST0a0ObJ7-8H8mElRrhkMmGCGWeZ3Re-ZpfeSmeVJlgLowJNS4qxT8KkQQ1Bax-Nb7sO_cWSfS0cMSUsFMB33iMFvCx8wunM8-qcaF6MXmoDX1Vq2g.webp",
  },
  {
    id: "heartrose", term: "하트로즈 베이커리", match: ["하트로즈 베이커리", "하트로즈"],
    text: "로미가 사는 빵집이에요. 사라가 사장이고, 진열대에는 캐치한 티니핑들이 지내는 집이 놓여 있지요.",
    img: "https://i.namu.wiki/i/7xdsSC_vjPusi3XyU87PI68Se38TQjBxUUoDCoubpKvg4ZzzYj06aSEwdDTrf7doAfoRPQF49w0HID5p7GMfj5W9-1g0Z0-rMlPr7PHK5zVZZRw9lp4GthCoFW7DEVXNuKwPZQjhWoATbUBdnk3IRQ.webp",
  },
  {
    id: "harmony-school", term: "하모니 초등학교",
    text: "로미와 친구들이 다니는 초등학교예요.",
    img: "https://i.namu.wiki/i/mK4FA_t07Z1u1E167adTlnLqy2G-gFCnsVvs6yx9XXXVKQqFafDuAMLf2a6qyJ94O2CwofLTywLM36_CQNWzBpGM3eiqBC6bohGMVZBjGRpmBdqNuiqpT-HQxbtLkOXRHgyAwrpQoJDC0BaZBcEQkg.webp",
  },
  {
    id: "teenieping-school", term: "티니핑 스쿨", match: ["왕립 티니핑 스쿨", "티니핑 스쿨"],
    text: "이모션 왕국에서 티니핑들이 다니는 학교예요. 교장 선생님은 몬쥬 박사랍니다.",
    img: "https://i.namu.wiki/i/JJrt7DnmS0_xyOrmLFb4Al7j7e8mdNgcFf9u0L6zsAf8uoNRYSa6hHszN9wPGN12DlD8nwdesIc7si9VZbo-pOIiO7e1-dUpqGFZ0jMdSEO93pNIfH5YLoqF_vehTjqmm6O4nyIfgskUgzxXTZWGdw.webp",
  },
  {
    id: "jewel-forest", term: "보석숲",
    text: "이모션 왕국에 있는 숲으로, 보석티니핑들이 살아요. 2기의 무대랍니다.",
  },
  {
    id: "mystic-town", term: "미스틱마을", match: ["미스틱마을", "미스틱 마을"],
    text: "이모션 왕국에 있는 마을로, 열쇠티니핑들이 살아요. 행운핑이 마스터키로 마을을 지키지요. 3기의 무대랍니다.",
    img: "https://i.namu.wiki/i/lOaHQTZOxQ0629GnEM1kfds3lUCrS7_SxgeHo5poWqWUtuqUlRMY8grWW4EfAl99rdrSSfv0XWohGEvlTD2H2qZE99jSNI_zD5ClP-Y3PHSepXLP7OohuvzZUW-4PbVEv28wsjcX2UVDrzP6rBl6FQ.webp",
  },
  {
    id: "dessert-town", term: "디저트 마을",
    text: "이모션 왕국에 있는 마을로, 디저트티니핑들이 살아요. 매직슈가볼이 마을을 지켜 주지요. 4기의 무대랍니다.",
    img: "https://i.namu.wiki/i/EY9ak_GQcNP_KmAplD9NLK_oaHWD4rBNC3Phw18u7Z7uNYlL4Cvuf74HClhiGxW1exqeqpNLbPQrQuuhVljUdcGDoYWT87PBL6lt4ZlUVkpgqzyT6OUEMMOUCIk-TyaGdy7FNBOjF4d0iXkMPkr10A.webp",
  },
  {
    id: "star-town", term: "우주별 마을",
    text: "마법 우주에 있는 스타티니핑들의 고향이에요. 한가운데 셀레스티얼을 여러 별이 고리처럼 둘러싸고 있지요. 5기의 무대랍니다.",
    img: "https://i.namu.wiki/i/ci_T59XYxNLXQSPzxVGbyIVJe3dbEiTk843RBGfli-bqbxKJF5HNP6-6OBE6KnaIEVGuhnM_BSYcckYBO45ti_SzIGzN7yTr_QRhR0tXaSfFviBWY_63oRJVA5vkDZfwoqcKHywGWex-X9A4A_5u9w.webp",
  },
  {
    id: "celestial", term: "셀레스티얼",
    text: "우주별 마을의 한가운데예요. 오로라핑이 사는 셀레스티얼 캐슬이 있지요.",
    img: "https://i.namu.wiki/i/xdJlMGMWKeVEA8YRqTH33oBmEnX03DQGGx0V0LG0HrZC2U7ChjJUumnuOLtrWoqYq7rMhemE_jssUJnuK_R9GGBFTFPibTu_m2z5Qgd083Jv9-EnOolvqrnzQi2jHmas_Rb7Jyt4uIIYhY-w_-q4nA.webp",
  },
  {
    id: "star-station", term: "우주별 정거장",
    text: "스타티니핑들이 지내는 집이에요. 몬쥬 박사가 선물해 주었지요.",
    img: "https://i.namu.wiki/i/Dj-slkEg6IqWzZTXkRuj4iBeQ_E1QAv5KqqcHl5hBdD-jyHYRTStglaIhYjrPHTQcFuDQTf0dall-tMZoiKh42q4TTKjxcDteQn5rPDq_bOpkoM5I0SDN5ie-wvDPHUok22PeoqWIzbLRM_W1wBs6Q.webp",
  },
  {
    id: "teenieping-house", term: "티니핑 하우스",
    text: "1기에서 캐치된 티니핑들이 지내는 3층짜리 집이에요. 몬쥬 박사가 보내 주었지요.",
    img: "https://i.namu.wiki/i/eDhRNAvU_bqd43NCPPSed5lT6QoXWgnQvG_SYk8A5gnnSTc0Id3cEtuTST8QpbFHlz_mPisqiiJHz-OaVyjSLmBJXbqOxKKaXlMnNyJ8F6Ovb_88pzH2vfZCAdnStljoek5eKArTcDm077d6jmvYKA.webp",
  },
  {
    id: "secret-castle", term: "비밀의 성",
    text: "3기에서 캐치된 열쇠티니핑들이 함께 지내는 성이에요. 몬쥬 박사가 로미에게 주었지요.",
  },
  {
    id: "princess-summit", term: "프린세스 회담",
    text: "여러 나라의 프린세스티니핑들이 모이는 회의예요. 의장은 다이아나핑이지요.",
  },
  {
    id: "emotion-festival", term: "이모션 페스티벌",
    text: "이모션 왕국에서 가장 큰 음악 축제예요. 주인공으로 무대에 서기로 한 뮤즈핑과 디바핑이 사라져 버려서, 로미가 무대에 설 티니핑들을 찾아 나섰지요.",
  },
  /* ── 마법 도구와 물건 ── */
  {
    id: "tiny-heartwing", term: "티니하트윙",
    text: "로미가 1기에서 쓰는 마법 도구예요. 프린세스로 변신하고, 숨은 티니핑을 찾아 캐치할 때 쓰지요.",
  },
  {
    id: "heartwing-stick", term: "하트윙스틱",
    text: "1기 프린세스가 들고 다니는 요술봉이에요. 변신한 모습에 따라 색이 바뀐답니다.",
    img: "https://i.namu.wiki/i/dapi_kvRN0MDsM99fR2DnZJth-l64u9VCswufZZyUsObwJtM2qjPCV_CLkVcARBe2uvXdMwbwaJTc3A5E8pms6e_gSzfDa4-S9hNxPoUYpZmX1-yZjN37IzFYFd7YuK9yCY6ZjF61fDrTfySSc81wg.webp",
  },
  {
    id: "tiny-heart-shield", term: "티니하트실드",
    text: "티니핑의 팅클퍼프를 막아 내는 마법 도구예요. 몬쥬 박사가 보내 주었지요.",
    img: "https://i.namu.wiki/i/KLAzRPZPyZTflHmQz3zg2dZc9eFxjSidEQOmudxU7zU1ux-1Bg3fA3FcWiKOMBGToOCB6Z5AGH9g8n7MhU7KCuxHSgqdw2RpgIuNXIKR2CsnhZbO3YcGiJJZeSBz8zB0K1oYgku6WHkeQ3P1ogNe1Q.webp",
  },
  {
    id: "master-key", term: "마스터키",
    text: "미스틱마을을 다스리는 열쇠예요. 행운핑이 지키던 것을 제니가 빼앗는 바람에 열쇠티니핑들이 지구로 흩어졌지요.",
    img: "https://i.namu.wiki/i/rfE88jhKQW5Tyea7tVxfpIZh5apucNf0FhGWfVp2x3Ft5YKvIUQ-TFiJyisiMkeJUpnrxP85c0x18CtaIswDAQkhh2waWkD9f7Kw__WBoNEfj9CXJ5sg3Lo2WWmpHQNIDdQo4DZ75e14SvZhVY0dIQ.webp",
  },
  {
    id: "mystic-bow", term: "미스틱 하트윙 보우",
    text: "로미가 3기에서 쓰는 마법 도구예요. 미스틱 하트윙을 활로 바꾼 모습이지요. 물건으로 변신해 숨은 열쇠티니핑을 이 활로 맞히면 원래 모습이 드러난답니다.",
    img: "https://i.namu.wiki/i/_6ee0fkt_8r3_tttBzMCsAdcbEtrvVTXazf914GM15M-BPoYo2Mv9NYNokK3Q6Sf32-fb-HyYAfLgoieJf49L9lpcCYACtbtPIFvMB0lM3e7uVQFvjwkugYte6whoL_9YBjTghwRhSfzHvUynldfTw.webp",
  },
  {
    id: "sugarberry-pact", term: "슈가베리팩트",
    text: "로미가 4기에서 쓰는 마법 도구예요. 디저트 마을에 있던 것인데, 프린세스로 변신하고 디저트티니핑을 캐치할 때 쓰지요.",
    img: "https://i.namu.wiki/i/aQ9JJwFtNgv1m6T5Dzdgve-rgxLAjsgfzwhAPLFAIUTPd-dKjpi4DD15AsjqdlSzyzesWB1zc6OqEiBUs2YZKjGhCKkdVuflVsAl8fM19XYX9E1QIasHwdnqitHAfR8J2d7SNEnW2_aF7NyhX5l2RQ.webp",
  },
  {
    id: "magic-sugarball", term: "매직슈가볼",
    text: "디저트 마을의 케이크 궁전 꼭대기에 있던 마법 구슬이에요. 마을을 지켜 주던 이 구슬을 뿌뿌핑이 빼앗아 가는 바람에, 디저트티니핑들이 지구로 떨어졌지요.",
    img: "https://i.namu.wiki/i/FB6wGoCx9XKRkDKRwpQlswK-3tKIb88B8eZLje-KDQK97mfPIvTx9mtu5sdGsg-PxdsEcUQizUYV6v1VMl6cqRvi5VHLIuwqrgKkoTnogmKmbP4zY638aIsk9Rrd8wWOsNtCzyHNykSohKE58C6XFw.webp",
  },
  {
    id: "sugar-prism-shot", term: "슈가 프리즘 샷",
    text: "슈가베리팩트를 광선총처럼 바꾼 모습이에요. 디저트티니핑이 친 슈가실드를 녹일 수 있지요.",
    img: "https://i.namu.wiki/i/nmZEqcmtZ84zQ3l2_zB6XyHzBWlAWHhOfpG1yGhJCavuACbltEYIAoRVkBc34BmxHX9Bqa2tZbyyCrmz0ju2eJejspIXCn7FXSgv9ufZctdCLLwuUA5R79AW5i5b6rPScVNqoJp3e-b-NTGQYxbg2Q.webp",
  },
  {
    id: "sugar-shield", term: "슈가실드",
    text: "디저트티니핑이 몸을 지키려고 펼치는 보호막이에요. 슈가 프리즘 샷을 맞으면 녹아 버린답니다.",
  },
  {
    id: "shooting-star-pact", term: "슈팅스타팩트",
    text: "로미가 5기에서 쓰는 마법 도구예요. 우주별 마을에 꽁꽁 숨겨져 있던 것을, 로미가 비밀 문양을 풀어 꺼냈지요.",
    img: "https://i.namu.wiki/i/_3g49JD5zGrFwPEm_aIlPKEOodUOutTXgYml-qk4BRuc8KjLiu6t25_MonfVYsVGiTZLHGTW8O-W0xJ3b0D-9D4dTgT4-c7SWuPVxrBygnPCJPJuw4VGBwkPZR_oHOz-AJaYnrLAIJ8NUoH6cxe5VA.webp",
  },
  {
    id: "star-heart-beam", term: "스타하트빔",
    text: "5기 프린세스의 요술봉이에요. 몸이 투명해져 숨은 스타티니핑을 빛으로 비추어 찾아내지요.",
    img: "https://i.namu.wiki/i/OPHL0RqwBqnWJqh-QZeeSaJWysfdkMkUa7dKwK8OAC6rmOp3nwHSGbriyIqgKpE8dZDYKdO_8WxzVCjVqOZn0IVfAbC4a6xjsMNH6kI5LL1uk2-V6K0VSdJVYAmhwuDW2sF1--76Mc8R211LOmTYxw.webp",
  },
  {
    id: "princess-pact", term: "프린세스팩트",
    text: "로미가 6기에서 쓰는 마법 도구예요. 몬쥬 박사가 혹시 모를 일에 대비해 준비해 두었지요. 프린세스로 변신하고 프린세스티니핑을 캐치할 때 쓴답니다.",
    img: "https://i.namu.wiki/i/shZANgchGbrphdXRZcg6QYsdfwknCN-yVxYLF5AgwmTxz3pLSGuq_GU_U0xxohltvyjTtO-twWKow-44diOPzUQ3yGRFXTPbowMNWw8je5ACew3cJj7ATi-6_47pSYbMEBfws9kl10sblyowVGrYRA.webp",
  },
  {
    id: "magic-mirror", term: "프린세스 매직미러", match: ["프린세스 매직미러", "매직미러"],
    text: "다이아나핑이 아끼던 마법 손거울이에요. 저주에 걸린 다이아나핑이 이 거울 속에 갇혀 있었지요.",
    img: "https://i.namu.wiki/i/vUtURO1v6mAj_TKjg-z3aqU0r-g5mLpciuZKspViq8t-q_0xKr1M_3zfIIAyD_ev3S1sPtGtGACMMEbv4BECgQjIlOP8SqLmdrd2itvNlt98NZJZSiWYD7W2_gYD1RO4t6AeqmOta4qPGXh28YRLlQ.webp",
    crop: [0.15, 0.53, 0.3],
  },
  {
    id: "jewelstar-phone", term: "쥬얼스타폰",
    text: "로미가 7기에서 쓰는, 스마트폰처럼 생긴 변신 도구예요. 티니핑을 비추어 약점을 알아내고, 티니즈가 무대에 설 힘도 주지요. 레몬핑·체리핑·라임핑을 로열 티니핑으로 깨어나게 한 것도 이 폰이랍니다.",
  },
  {
    id: "cube", term: "큐브", match: ["스타 큐브", "큐브"],
    text: "캐치된 티니핑이 들어가 지내는 작은 마법 공간이에요. 기수마다 모양이 다르고, 5기의 스타 큐브는 타고 다닐 수도 있지요.",
    img: "https://i.namu.wiki/i/m6qAaw1X1yMvwDfWrHHRuUy-63VOwTCZOqTO7YnulNJ-kMJtQ3Yfw_3TjLYLlZ731ibh9gDVZOKdDG2-R3cT4d0wvgljYReQt0qFd1fWSJxwoVbmeTlDD9SfDJLXkKpMdeq5mcjBvfqTzmH_O3nR2A.webp",
    crop: [0.29, 0.12, 0.42],
  },
  {
    id: "medal", term: "티니핑 메달", match: ["하트 메달", "스타 메달", "티니핑 메달"],
    text: "티니핑을 캐치하면 생기는 메달이에요. 앞면에 그 티니핑의 얼굴이 새겨지지요.",
  },
  {
    id: "twinkle-puff", term: "팅클퍼프",
    text: "티니핑이 마법을 부릴 때 뿌리는 반짝이는 가루예요. 사람들은 땅에 떨어진 팅클퍼프를 보지 못한대요.",
  },
  {
    id: "manna-fruit", term: "맛나과일", match: ["맛나과일", "맛나꽃"],
    text: "먹으면 마음이 나쁘게 물드는 독이 든 과일이에요. 해핑이 이 과일 때문에 악동핑이 되었고, 맛나꽃의 꽃가루는 다툼을 일으키지요.",
  },
  /* ── 티니핑 무리 ── */
  {
    id: "royal", term: "로열핑", match: ["로열핑 후보생", "보석 로열핑", "로열 티니핑", "로열핑"],
    text: "로미가 프린세스로 변신하게 돕고 캐치도 함께하는 특별한 티니핑이에요. 2기의 조아핑·방글핑·믿어핑은 티니핑 스쿨을 졸업하고 나서 정식 로열핑이 되었지요.",
  },
  {
    id: "legend", term: "레전드 티니핑", match: ["레전드 티니핑", "레전드핑"],
    text: "로열핑보다 더 강한 마법을 지닌 전설의 티니핑이에요.",
  },
  {
    id: "normal", term: "일반핑", match: ["일반 티니핑", "일반핑"],
    text: "로열핑도 레전드 티니핑도 아닌 보통 티니핑이에요.",
  },
  {
    id: "jewel-pings", term: "보석티니핑", match: ["보석티니핑", "보석핑"],
    text: "보석숲에 사는 2기 티니핑들이에요.",
  },
  {
    id: "key-pings", term: "열쇠티니핑", match: ["열쇠티니핑", "열쇠핑"],
    text: "미스틱마을에 사는 3기 티니핑들이에요. 열쇠의 힘으로 둘레에 있는 물건으로 변신해 숨을 수 있지요.",
  },
  {
    id: "dessert-pings", term: "디저트티니핑", match: ["디저트티니핑", "디저트핑"],
    text: "디저트 마을에 사는 4기 티니핑들이에요.",
  },
  {
    id: "star-pings", term: "스타티니핑",
    text: "별에서 태어나 우주별 마을에 사는 5기 티니핑들이에요. 몸을 투명하게 만들어 숨을 수 있지요.",
  },
  {
    id: "princess-pings", term: "프린세스티니핑", match: ["프린세스티니핑", "프린세스핑"],
    text: "여러 나라의 공주인 6기 티니핑들이에요.",
  },
  {
    id: "prince-pings", term: "프린스티니핑",
    text: "여러 나라의 왕자인 6기 티니핑들이에요. 샤를핑·트롯핑·깨굴핑은 함께 노래하는 그룹이기도 하지요.",
  },
  {
    id: "t-nyz", term: "티니즈", match: ["티니즈", "T-nyz"],
    text: "레몬핑·체리핑·라임핑·하츄핑이 함께하는 티니핑 아이돌 그룹이에요. 리더였던 라라핑이 병원에 입원해 함께하지 못하게 되자 하츄핑이 새 멤버로 들어왔고, 새 리더는 레몬핑이 맡았지요.",
  },
  /* ── 로미의 변신 ── */
  {
    id: "p-heart", term: "프린세스 하트", match: ["프린세스 하트", "피리피리 미러크링"],
    text: "로미가 하츄핑의 힘을 빌려 변신한 사랑의 프린세스예요. 「피리피리 미러크링!」 하고 마법 주문을 외우지요.",
    img: "https://i.namu.wiki/i/ASWFx6nyusZwKrL8AZ0gLh_nCJGfQrRt1g2w6ZKKWW_m13NRkfj9stvbxrWHo0_2Eb8-F8Tnp4ELsiU8Fcb1tuJv_oVclki5gstzMdQCW4UcRWhzyKdAIUR8IzoK8yBUmS9yl_-oqhLWXnZRBVtojg.webp",
  },
  {
    id: "p-claudia", term: "프린세스 클라우디아", match: ["프린세스 클라우디아", "피리피리 리디크링"],
    text: "로미가 바로핑의 힘을 빌려 변신한 성실의 프린세스예요. 「피리피리 리디크링!」 하고 마법 주문을 외우지요.",
    img: "https://i.namu.wiki/i/3-drio3evOl6b6-P7yLTZkmqR6ZecRlIQcwEF-TJXID4SZQvgoqtFg32X1rM-FtRJeqp1sYcKSX2xhjB8_HzKZfFAEXxmXbiFybQmYwJbFZi8TLpkdbkN0laKtH9H8C6Kvzh6v83oms1uO1hGNZHSA.webp",
  },
  {
    id: "p-clover", term: "프린세스 클로버",
    text: "로미가 차차핑의 힘을 빌려 변신한 희망의 프린세스예요. 「피리피리 레니크링!」 하고 마법 주문을 외우지요.",
    img: "https://i.namu.wiki/i/vuLHX3qM2CKa4C98Y5IovFHTs96W7_kzPALQ7lqt2MqS0reInLnzrDec_3W1KeT0uEKWRBQgVfP9qKUJFNtisK4ZY1haK2ItYtyAkN4mRur0NlTnjq9vlNzpQZiipMCjwdwRA-gtn7dOLizOyMh45A.webp",
    crop: [0.4114, 0.12, 0.135],
  },
  {
    id: "p-star", term: "프린세스 스타", match: ["프린세스 스타", "피리피리 버즈크링"],
    text: "로미가 아자핑의 힘을 빌려 변신한 용기의 프린세스예요. 「피리피리 버즈크링!」 하고 마법 주문을 외우지요.",
    img: "https://i.namu.wiki/i/vhwaYc3__48cT-cKOkFpLY4oszKEUBlS7sXtrZe0YQ5D-e1N5QPE907xp6nYodsHGrhzydRiJJUJVq6BmWI6LPt6015os-_lrgtLnzxI43-tluw4Tzg0W8EyImu9QOxqXAgJz62xWRYReR5nA7bNEg.webp",
    crop: [0.4291, 0.1125, 0.135],
  },
  {
    id: "p-melody", term: "프린세스 멜로디",
    text: "로미가 라라핑의 힘을 빌려 변신한 즐거움의 프린세스예요. 「피리피리 뮤직크링!」 하고 마법 주문을 외우지요.",
    img: "https://i.namu.wiki/i/L2CcEaweVkXWFby2je-bSZTtUQvAKIeRPCMsfuOPZ2Yl5E1qtbihJ7fF6mZQUGQAeHzPkK7iRi2ao03cj2195TnSW8uKimIZTln0b-AEI4Jj97Mdx7TOynYbWI5G7YrNGaYEv_odu00WOEx3aQSn3g.webp",
    crop: [0.4468, 0.0525, 0.139],
  },
  {
    id: "p-sunshine", term: "프린세스 선샤인",
    text: "로미가 해핑의 힘을 빌려 변신한 행복의 프린세스예요. 「피리피리 버브크링!」 하고 마법 주문을 외우지요.",
    img: "https://i.namu.wiki/i/d4n7XL2kzBEk16hqMVIQ4S0s5vvOWCfQGBPWXPXiQxUdWJdnPJTO4JWd5dOAsXUzY-KxnNNnOPTdDpdr9kGmUXffIVacj4_9z1Fv-hpCmPh7WMFfcUzvcsZWsQR5jHFBAJ1wG9sPCXugibUvl-gpgw.webp",
    crop: [0.441, 0.135, 0.135],
  },
  {
    id: "p-veronica", term: "프린세스 베로니카", match: ["프린세스 베로니카", "피리피리 레인보우"],
    text: "로미가 1기 로열핑 모두의 힘을 모아 변신한 프린세스예요. 「피리피리 레인보우!」 하고 마법 주문을 외우지요.",
    img: "https://i.namu.wiki/i/oDzdoFfDsnJK6WJGeE955vYxJs1anpsrvxc0qhO6alx7xsyILnckJq2oYlI8rkGAEVNqoE7zAkz6BaGOuppNuTqwmkII7zrhXCD0slP9vkWYQ-Hu2mm7QOvokIvW1HmY5qcWuk_BYbSWMLW8CKF__g.webp",
  },
  {
    id: "p-diaheart", term: "프린세스 다이아하트",
    text: "로미가 다이아 하츄핑의 힘을 빌려 변신한 사랑의 프린세스예요. 「피리피리 매지컬 다이아!」 하고 마법 주문을 외우지요.",
    img: "https://i.namu.wiki/i/jS4Jaeu05VA6odAF1F1RPyOx71l_ngPIQmnVGQgiuJ52PwZP3tnzgNsNRu_Y8XgUIGs9nZ5pVSXjdlddiKSv_hAeLgYZBoIzuuD2cC-DVVkPFK6iJi9y1UEEB8-PU7eqA1P9roTlb7R3MtTbH-q8Pw.webp",
  },
  {
    id: "p-ruby", term: "프린세스 루비",
    text: "로미가 방글핑의 힘을 빌려 변신한 웃음의 프린세스예요. 「피리피리 매지컬 루비!」 하고 마법 주문을 외우지요.",
    img: "https://i.namu.wiki/i/qYFGVBJyOxxsks-Pr-x2MoKwZ7pGKmwToREkKAv_DeTMFvWMqfYQfQRdYR3RJ0eDtiRj_V55hol9WKo3Vw6jj1QWkPkxo5NIRX25cNsV8t9nZkXxt3g2UijJ8uulnXJ28-8YOa0PkTyw6hE3eeCAlQ.webp",
    crop: [0.4104, 0.06, 0.152],
  },
  {
    id: "p-sapphire", term: "프린세스 사파이어",
    text: "로미가 믿어핑의 힘을 빌려 변신한 믿음의 프린세스예요. 「피리피리 매지컬 사파이어!」 하고 마법 주문을 외우지요.",
    img: "https://i.namu.wiki/i/O-sO7zJ-X0xZehZZ_aydz8YIyrLwW5MFeCxOyyz_DIMtQ0ybCnq43xocBjLM774-gDobmEDgHQ5zbW895Td6FEl07V7jCc8BAWRVKr_vUpqziZhWlMg3pXj58DJ4ZCrJTM1nHZmECPmDg9gMGuE_YA.webp",
  },
  {
    id: "p-emerald", term: "프린세스 에메랄드",
    text: "로미가 조아핑의 힘을 빌려 변신한 친절의 프린세스예요. 「피리피리 매지컬 에메랄드!」 하고 마법 주문을 외우지요.",
    img: "https://i.namu.wiki/i/zCNA7oRbaPlsaDh_4sb0wq71wO2pK4sMU0XAYgCcfP4HAX1v06qJouQwXRB7Kbl_nuWsG6WQXGohQUjZhtXqq0yyemISYddP06r2pycPctHIouBFGDzmm_n3H5IhVz3op1qxxVvPVBitdhU7NKIGGg.webp",
  },
  {
    id: "p-floraheart", term: "프린세스 플로라하트",
    text: "로미가 플로라 하츄핑의 힘을 빌려 변신한 사랑의 프린세스예요. 「피리피리 매지컬 플로라!」 하고 마법 주문을 외우지요.",
    img: "https://i.namu.wiki/i/Yi7ERM7khpahlJlqow7PCGXiBQvUC1TEyZEGJRfNmiHt93FBNV6i1AuAAcAoZUk4h4IeuaLF1G5NSxTckZml1XDqucAKxiyMxS33fd5Wuo_I-tS8gHhrC5P4svVPP8mB7IncDXb7DUPs2R1w1czipQ.webp",
    crop: [0.4115, 0.09, 0.139],
  },
  {
    id: "p-solaris", term: "프린세스 솔라리스",
    text: "로미가 나나핑의 힘을 빌려 변신한 열정의 프린세스예요. 「피리피리 매지컬 솔라리스!」 하고 마법 주문을 외우지요.",
    img: "https://i.namu.wiki/i/gE5oECj1fRBh7S7WbedBBYraDLwndnGGVEyj-LVzPdrKlACFGbbk4fNghRSNyvs9NcalC_czlgLKzyga-OHN-0CgHCqznP9FiLf4dV5gla4ehBcZ-ORhKKuxsOF5yOZeJyw2eamEFf00cSsiuGnf5A.webp",
    crop: [0.425, 0.138, 0.135],
  },
  {
    id: "p-gloria", term: "프린세스 글로리아",
    text: "로미가 솔찌핑의 힘을 빌려 변신한 솔직함의 프린세스예요. 「피리피리 매지컬 글로리아!」 하고 마법 주문을 외우지요.",
    img: "https://i.namu.wiki/i/uEy-oS2ywtguyzq0a_wTGGUYK0QxSm5I8G576L5ozIjhaKaTdRs56uexDscnU6hU0-xOLJ2OfwgtUE4zl1Jm4OjXA1BJqmncAQ06NbRR5yoZYi8DE7Vq_KI42iXfrWfQrzsMGesoobH1UIJfd1GMPg.webp",
  },
  {
    id: "p-crystal", term: "프린세스 크리스탈",
    text: "로미가 꾸래핑의 힘을 빌려 변신한 평화의 프린세스예요. 「피리피리 매지컬 크리스탈!」 하고 마법 주문을 외우지요.",
    img: "https://i.namu.wiki/i/RH3vBp122bUXC4T69aW4x2TAArt0aIUDavgqYNIP_prBz6hSPmmZqVuhyw6pVMBZExUb4ZZa2C_I45RKGzf4-wjpePxpi02Be2G_f5wQEBP42x9fEmVs45mVR9Cq4TvQntw-ziHU0MHUmwmrfWihww.webp",
  },
  {
    id: "p-twilight", term: "프린세스 트와일라잇",
    text: "로미가 행운핑의 힘을 빌려 변신한 행운의 프린세스예요. 「피리피리 매지컬 트와일라잇!」 하고 마법 주문을 외우지요.",
    img: "https://i.namu.wiki/i/GNnhfAAlwBI8ARVPD4ApM_cGOmMiWX3fLuWtiFGDZLxM-bZXY3Al_DI7me7X1Z3tHoAqFLCYUubqUoIsmEGzcT5EgtlV9Z1xY7JlxSkK6-T4z4bTm6hT53FfnipemhGIEItYRXRsidkIUx44XO1z5g.webp",
    crop: [0.434, 0.01, 0.135],
  },
  {
    id: "p-labyrinth", term: "프린세스 라비린스",
    text: "제니가 다해핑의 힘을 빌려 변신한 프린세스예요. 라비린스는 한번 들어가면 나오기 힘든 미로라는 뜻이랍니다.",
  },
  {
    id: "p-berryheart", term: "프린세스 베리하트",
    text: "로미가 베리 하츄핑의 힘을 빌려 변신한 사랑의 프린세스예요. 「피리피리 매지컬 베리하트!」 하고 마법 주문을 외우지요.",
    img: "https://i.namu.wiki/i/qWDWx13bmXehkn-b1dPKVne2AfazioErq_k31woZiwClPKimCwDPTCDySAyG7xGnkNvX3rFsAPiizzZdUYJbKPx2ymtqJBnEIs6qnHFKfpy_Yb0SkhzeUjbeG_fxEO3JFFaDuPu01V-GX1S0emosEg.webp",
    crop: [0.4385, 0.1275, 0.135],
  },
  {
    id: "p-sweetfloss", term: "프린세스 스윗플로스",
    text: "로미가 포실핑의 힘을 빌려 변신한 순수의 프린세스예요. 「피리피리 매지컬 스윗플로스!」 하고 마법 주문을 외우지요.",
    img: "https://i.namu.wiki/i/I1CgQBJaEuvntEKGxj-hNREOVZ5WuuWs6iXnIitRisS6K5puQSR42YwJobWF5OD1QQ7eamxcLupTZ8JwLDhgek_pLhAe9nV4AHpb8_EsPNGO2h7-yCGfUOuPmjI-thNXc_40qGH32Qvcz2oVPj7vDw.webp",
  },
  {
    id: "p-sherbetina", term: "프린세스 샤베티나",
    text: "로미가 샤샤핑의 힘을 빌려 변신한 긍정의 프린세스예요. 「피리피리 매지컬 샤베티나!」 하고 마법 주문을 외우지요.",
    img: "https://i.namu.wiki/i/u0zy0b-b97YytNArGw7gjMjNu5-aIFANoH6KfkvvXCIons4Nkn_x6eWqqLXUk8UuYRoTYI8_d2DvknXS2u27iDjZyG24YtS4aMlF2UC5wPwKGkamlUvtCZfqZh1TYeQDhXhcpHuBdXaJisXsM4eLtA.webp",
  },
  {
    id: "p-jellystine", term: "프린세스 젤리스틴",
    text: "로미가 말랑핑의 힘을 빌려 변신한 재미의 프린세스예요. 「피리피리 매지컬 젤리스틴!」 하고 마법 주문을 외우지요.",
    img: "https://i.namu.wiki/i/wtFbxFJ3mfPop2YoBnKQ7-DtEV2aZnjcImrECCjL4uVJaOly3KmuP4U2NXjdogQu-TJTwt_mGXZ_3XDPXYMYn2luTc6me0CLaya6dfQvicKliJiVAT9d5tepfYqe9uIqID5fmKsPeDWkrFTfUjm-Jg.webp",
    crop: [0.3769, 0.117, 0.1443],
  },
  {
    id: "p-harmonious", term: "프린세스 하모니어스",
    text: "로미가 새콤핑과 달콤핑의 힘을 함께 빌려 변신한 화합의 프린세스예요. 화합은 마음을 하나로 모은다는 뜻이지요. 「피리피리 매지컬 하모니어스!」 하고 마법 주문을 외운답니다.",
    img: "https://i.namu.wiki/i/7HqM9zsp7i1eN6EoZOZ_XOkl1JZkfW1wr6V6W87DWZ7CwggDkNn-iC05GUJjcoQGE7cy2mBgvOpCi1eh0ki0ZSGZNX-cCs86f8yKyRNWR9YesG3TVfaYKUKcs_VbizwRemSVBSra8U-YuV8MZeTf-w.webp",
    crop: [0.436, 0.272, 0.125],
  },
  {
    id: "p-brightheart", term: "프린세스 브라잇하트",
    text: "로미가 스타 하츄핑의 힘을 빌려 변신한 사랑의 프린세스예요. 「피리피리 매지컬 브라잇하트!」 하고 마법 주문을 외우지요.",
    img: "https://i.namu.wiki/i/-Hk98FJipFAgQwMHwbTBX5W6VpWPTGPwF3PRl-kxwaWQYQqqtzfGq_9RFEmXKxebjSaAxpewjA4oBl8WeKgVmYTE7U8phI6i3fcnbm6EyzSdEcxYf4wtuLnhMdDeAFi0QPDTCOVuiaZiGyqhpau67w.webp",
  },
  {
    id: "p-starlight", term: "프린세스 스타라이트",
    text: "로미가 빛나핑의 힘을 빌려 변신한 치유의 프린세스예요. 「피리피리 매지컬 스타라이트!」 하고 마법 주문을 외우지요.",
    img: "https://i.namu.wiki/i/V_DcAMKZUlam-D2rPXP1pOMLch8Am6tA9kVDLLVGqn2XzYjAiZlZvxIXqKKIxTKtyzR58l4jl3CkBLc2lhRnI4TxzM61N8Z_i7YysS8tqOAuDHuKfyiidxF9-N3qhgwkSN-UcBldj3dWK13K3-G-Hw.webp",
  },
  {
    id: "p-glamstar", term: "프린세스 글램 스타",
    text: "로미가 초롱핑의 힘을 빌려 변신한 소망의 프린세스예요. 「피리피리 매지컬 글램 스타!」 하고 마법 주문을 외우지요.",
    img: "https://i.namu.wiki/i/ao44hitTm7lrI2j99Va4jukw_IKf5JaXQD29nMqi9ikTEVqNC4-W89nRPi9MOBQrjaaKIi_4muh0Nnin2rcB7XVbQvW_X1vthlQtR2TPo7v0-NhYB-pTs4irWyjINOqhSaK7tVGwi9Dym1PictCA_w.webp",
  },
  {
    id: "p-lunashine", term: "프린세스 루나 샤인",
    text: "로미가 빤짝핑의 힘을 빌려 변신한 밝음의 프린세스예요. 「피리피리 매지컬 루나 샤인!」 하고 마법 주문을 외우지요.",
    img: "https://i.namu.wiki/i/3awC0lUQSqlUDl1JhnWCSfhHD7cUGKXxgQbtBh3g-hCX6OZs83qlcRPZid8HWWdKOgd3hxECKjck0zELXWtMD8ZATNzcYzX89u2FouBmrtH6q6zN0BBMbIv9EJG6hrxGnrBAQjOhpVggpBpytdkAiw.webp",
    crop: [0.4191, 0.135, 0.139],
  },
  {
    id: "p-aurora", term: "프린세스 오로라",
    text: "로미가 오로라핑의 힘을 빌려 변신한 약속의 프린세스예요. 「피리피리 매지컬 오로라!」 하고 마법 주문을 외우지요.",
    img: "https://i.namu.wiki/i/qdPaF9vpgzZHePZAAuPEiRBZauPCh5x_fw8UuVAGAbVOiEhS35Zg-uGzlHgzU7g_w3QIJxG1mD1PbYoOG4Wa4jsoKv2cE0Gkr95ZZR5VbbQ-SaMD1vg5DcfuJaBKkVZvQv7b4VR3aFscq7Qan6PVfQ.webp",
  },
  {
    id: "p-fancyheart", term: "프린세스 팬시하트",
    text: "로미가 프린세스 하츄핑의 힘을 빌려 변신한 사랑의 프린세스예요. 「피리피리 매지컬 팬시하트!」 하고 마법 주문을 외우지요.",
    img: "https://i.namu.wiki/i/qiIfEzlxtbpHR9znQs3b5oG3b5JZXPha6J3kRNEtdf7Os4FY1qCsfUkFBH_amopXSNfszId9mUNpX446xyo8xUMke8z1XWzmfby25NctFe94Ea1gZq23gwuUS7_nmWUP-4qPMSurBxEgy5TNmma5JQ.webp",
  },
  {
    id: "p-plie", term: "프린세스 쁠리에",
    text: "로미가 사뿐핑의 힘을 빌려 변신한 기품의 프린세스예요. 「피리피리 매지컬 쁠리에!」 하고 마법 주문을 외우지요.",
    img: "https://i.namu.wiki/i/C4F5mdv6N-4dXdl1VwQC_nNtDEnzBfFWrNk-dihjtNqmdmoBCfXu6E5X0qw4Xcbl-P43oepkGRNxaKsFSDzaiQWvSc9vXZOPT588k8q3e7XWfbKKo55-vgBv2DPQfgQv-hrOVsP20coHxs3c1e_tSQ.webp",
  },
  {
    id: "p-bonita", term: "프린세스 보니타",
    text: "로미가 뽀니핑의 힘을 빌려 변신한 자신감의 프린세스예요. 「피리피리 매지컬 보니타!」 하고 마법 주문을 외우지요.",
    img: "https://i.namu.wiki/i/AnTzk9vRHY5LARjpAFTc39nXT9PTZIP9chZ8yXI628mf_omfH5lb48AdA436CXRPnWL2t_T4Pyq2hnpIC-YOvBrpIzpFZObMxl-sVvR5c_Wn002Xf9k2yJ8-T8zsQMRwXbQeCg4EhlrkYUge42hH8Q.webp",
  },
  {
    id: "p-fantana", term: "프린세스 판타나",
    text: "로미가 아름핑의 힘을 빌려 변신한 고움의 프린세스예요. 「피리피리 매지컬 판타나!」 하고 마법 주문을 외우지요.",
    img: "https://i.namu.wiki/i/DMCxEN7LUf1IkBUKVwIrtkAQdfvLIQd_SY7JtwIOxIIOwlN-EL5BC87Mc3u1drv_T2_Zn_hU2e-muwscmXjxXf-jS2nN2SX-FprdM6qrf6SG6LIdwMHyHsnh-WPWhr-CiVlOoavkBiFmH03o_yi4PQ.webp",
  },
  {
    id: "p-luminous", term: "프린세스 루미너스",
    text: "로미가 다이아나핑의 힘을 빌려 변신한 영광의 프린세스예요. 「피리피리 매지컬 루미너스!」 하고 마법 주문을 외우지요.",
    img: "https://i.namu.wiki/i/pW_bsYVZJ1VtTbISuYVEQoV94CYSwKMtnbl-I6XVF0o44e9_5HMJIDRTzCBAi_OoDClyAMGpp9r1pUhV7sCk0k-ruaqGPKBpd0UIfNOETNRYT0af3mr5VwrRBtFMXXJI1L0dR6Gp5Q91kuIZvgHHYg.webp",
  },
  {
    id: "p-darkness", term: "프린세스 다크니스",
    text: "로미가 이클립스핑의 힘을 빌려 변신한 은둔의 프린세스예요. 은둔은 조용히 숨어 지낸다는 뜻이지요. 「피리피리 매지컬 다크니스!」 하고 마법 주문을 외운답니다.",
    img: "https://i.namu.wiki/i/0YmE8UKQ0uHUHg_RdcdEHumPEJWl2uZcSozMHIidav6K2uQfqde9CsP6DkwEcDaibODt-9qxkDMQ53JHm4wFpThSC-8jKAgOcl1mr0qMTLRtHgGf91G2c8KLy_wz_jrAFctFu30F1tbtz-GuPdv0Cw.webp",
    crop: [0.508, 0.11, 0.21],
  },
  {
    id: "p-vivaheart", term: "프린세스 비바하트",
    text: "로미가 하츄핑의 힘을 빌려 변신한 사랑의 프린세스예요. 「피리피리 매지컬 비바하트!」 하고 마법 주문을 외우지요.",
    img: "https://i.namu.wiki/i/Foiqsw7pKirGnx5-kAD1pHCqbc_ExpeG48cpyfhKq_TQiHW4QfcZNi3LyZOeIZgbM6Vu_0KvlrKqwAc9sCcgLb0Y8L66Ft5vWhiyu2kiZ2EK6-cLy-sLDrmznUbD9H2IF-PEk9rGHCxoEydu7EX5_w.webp",
  },
  {
    id: "p-brillante", term: "프린세스 브릴란테",
    text: "로미가 레몬핑의 힘을 빌려 변신한 주목의 프린세스예요. 「피리피리 매지컬 브릴란테!」 하고 마법 주문을 외우지요. 안경을 쓴 프린세스는 브릴란테뿐이랍니다.",
    img: "https://i.namu.wiki/i/cp5ZC4EW6SFbsPjJDx4xyAxzCely2b_QLw84ZfNHZfkZqO2dBjb0UwJKl8EIwm6c1HGPajnmG5afMqDX6xR_hY2jd-lvCExGjpsq3Nufa4sb0KgqFNZU4rUPRSB5b3_pqkT1xcGjBEqQo21732WSLg.webp",
  },
  {
    id: "p-polyphony", term: "프린세스 폴리포니",
    text: "로미가 라임핑의 힘을 빌려 변신한 비트의 프린세스예요. 「피리피리 매지컬 폴리포니!」 하고 마법 주문을 외우지요. 폴리포니는 여러 가락이 한데 어우러지는 음악을 뜻하는 말이랍니다.",
    img: "https://i.namu.wiki/i/qL7ggpiYV2fwn-ruZUAm9L2_POPGdccsGjpxWQ3jo5o53ugyXQ8FS7Wh9HHPKprkIlpySGClogSDGrRHuK1v6bszkCV3yoOVfS61yzzru0C8kF1nfm7OjMCeEF2Ps0tfyruz4mpzU8C72mB5pvH4eg.webp",
  },
  {
    id: "p-cantabile", term: "프린세스 칸타빌레",
    text: "로미가 체리핑의 힘을 빌려 변신한 노력의 프린세스예요. 「피리피리 매지컬 칸타빌레!」 하고 마법 주문을 외우지요. 칸타빌레는 ‘노래하듯이’라는 뜻의 음악 말이랍니다.",
    img: "https://i.namu.wiki/i/wzDMh2tcdqdiUgwv5g3EV1QoTkbmh-BXjOgweyP11lpptL_cgW1Pa6VDipO5pHW9EyM_iZdhiktUeom2hvg6eW9WoNHFh5DpmfDAdz8wJ2caJy-TGgp_apEvetiKGc6PG-FjJXlkMWyldRoOcqEjLg.webp",
  },
];
