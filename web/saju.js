/* 내 사주 카드 공통 로직 + 해설 데이터.
 * 계산 규칙은 engine/saju.py 의 birth_info · month_oh · date_oh 를 그대로 옮긴 것.
 * 만세력 : lunar-javascript 1.7.7 (전역 Solar). 입력한 생일은 이 브라우저 안에서만 계산하고 어디에도 보내거나 저장하지 않는다. */
(function (root) {
  var GAN = "甲乙丙丁戊己庚辛壬癸", ZHI = "子丑寅卯辰巳午未申酉戌亥";
  var GAN_KO = "갑을병정무기경신임계", ZHI_KO = "자축인묘진사오미신유술해";
  var GAN_OH = "木木火火土土金金水水", ZHI_OH = "水土木木土火火土金金土水";
  var OH = ["木", "火", "土", "金", "水"];
  var OH_KO = { "木": "목", "火": "화", "土": "토", "金": "금", "水": "수" };
  var OH_WORD = { "木": "시작하는 힘", "火": "표현하는 힘", "土": "버티는 힘", "金": "정리하는 힘", "水": "생각하는 힘" };
  var OH_COLOR = { "木": "#3f8f5a", "火": "#e2563a", "土": "#b8862f", "金": "#6b7280", "水": "#2f6fb5" };
  var ANIMALS = ["쥐", "소", "범", "토끼", "용", "뱀", "말", "양", "원숭이", "닭", "개", "돼지"];
  var MONTH_ZHI = { 1: "丑", 2: "寅", 3: "卯", 4: "辰", 5: "巳", 6: "午", 7: "未", 8: "申", 9: "酉", 10: "戌", 11: "亥", 12: "子" };
  var HADO = { 1: "水", 6: "水", 2: "火", 7: "火", 3: "木", 8: "木", 4: "金", 9: "金", 5: "土", 0: "土" };
  var SHENG = { "木": "火", "火": "土", "土": "金", "金": "水", "水": "木" }; // A가 B를 키움
  var KE = { "木": "土", "土": "水", "水": "火", "火": "金", "金": "木" };    // A가 B를 다듬음

  /* ── 해설 문장 (직접 작성) ── */
  // 일간 10개 : 한 줄 성향
  var ILGAN_TEXT = {
    "甲": "큰 나무처럼 곧게 뻗는 타입. 한번 정한 방향은 잘 안 바꿔요",
    "乙": "덩굴처럼 유연한 타입. 어디서든 자리 잡고 잘 어울려요",
    "丙": "한낮의 해 같은 타입. 숨김없이 밝고 분위기를 띄워요",
    "丁": "촛불 같은 타입. 조용히 옆 사람을 따뜻하게 밝혀줘요",
    "戊": "큰 산 같은 타입. 듬직해서 사람들이 기대러 와요",
    "己": "밭의 흙 같은 타입. 챙기고 키우는 데 재능 있어요",
    "庚": "단단한 바위 같은 타입. 결정이 빠르고 뒤끝이 없어요",
    "辛": "다듬은 보석 같은 타입. 섬세하고 기준이 분명해요",
    "壬": "큰 강 같은 타입. 생각이 넓고 어디로든 흘러가요",
    "癸": "빗물 같은 타입. 눈치가 빠르고 조용히 스며들어요"
  };
  // 오행 5개 : 많을 때 · 부족할 때 · 채우는 작은 습관
  var OH_TEXT = {
    "木": { many: "새 계획이 자꾸 떠오르는 편. 시작은 누구보다 빨라요",
            few: "첫발 떼기까지 시간이 좀 걸리는 편",
            habit: "아침에 할 일 하나만 적고 바로 5분 해보기" },
    "火": { many: "마음이 얼굴과 말에 바로 드러나는 편. 리액션 부자",
            few: "속마음 꺼내는 데 시간이 걸리는 편",
            habit: "오늘 좋았던 일 하나 친구에게 말해보기" },
    "土": { many: "맡은 건 끝까지 가는 편. 주변이 믿고 맡겨요",
            few: "한자리에 오래 있으면 좀 답답해지는 편",
            habit: "매일 같은 시간에 하는 일 하나 정하기" },
    "金": { many: "맺고 끊는 게 확실한 편. 기준이 분명해요",
            few: "고르고 정리하는 걸 자꾸 미루는 편",
            habit: "자기 전 책상 위 물건 3개 제자리에 두기" },
    "水": { many: "머릿속에서 생각이 계속 흐르는 편. 아이디어 저장소",
            few: "깊게 고민하기보다 먼저 움직이는 편",
            habit: "하루 한 줄, 오늘 든 생각 메모하기" }
  };
  // 오행 관계 3종 (C · 합)
  var REL_TEXT = {
    same:  { name: "쌍둥이 합", tag: "같은 기운",
             line: function (a, b) { return "둘 다 " + OH_WORD[a] + ". 말 안 해도 통하는 사이, 양보 순서만 정해두면 끝"; } },
    sheng: { name: "밀어주는 합", tag: "상생",
             line: function (a, b) { return OH_WORD[a] + "이 " + OH_WORD[b] + "을 키워주는 사이. 한 명이 밀어주면 다른 한 명이 쑥 자라요"; } },
    ke:    { name: "다듬는 합", tag: "상극",
             line: function (a, b) { return OH_WORD[a] + "이 " + OH_WORD[b] + "을 다듬는 사이. 부딪힌 만큼 서로 몰랐던 모습을 꺼내줘요"; } }
  };

  function gz(s) { return [s.charAt(0), s.charAt(1)]; }
  function ganKo(g) { return GAN_KO.charAt(GAN.indexOf(g)); }
  function zhiKo(z) { return ZHI_KO.charAt(ZHI.indexOf(z)); }
  function ganOh(g) { return GAN_OH.charAt(GAN.indexOf(g)); }
  function zhiOh(z) { return ZHI_OH.charAt(ZHI.indexOf(z)); }

  // saju.py birth_info 와 같은 결과
  function birthInfo(y, m, d) {
    var ec = root.Solar.fromYmd(y, m, d).getLunar().getEightChar();
    var pillars = [ec.getYear(), ec.getMonth(), ec.getDay()];
    var count = { "木": 0, "火": 0, "土": 0, "金": 0, "水": 0 };
    pillars.forEach(function (p) { count[ganOh(p.charAt(0))]++; count[zhiOh(p.charAt(1))]++; });
    var dg = pillars[2].charAt(0), dz = pillars[2].charAt(1);
    var strongest = OH[0];
    OH.forEach(function (k) { if (count[k] > count[strongest]) strongest = k; }); // 동점이면 木火土金水 순 첫 번째 (python max 와 같음)
    return {
      year: pillars[0], month: pillars[1], day: pillars[2],
      ilju_ko: ganKo(dg) + zhiKo(dz) + "일주",
      ilgan: dg,
      ilgan_ko: ganKo(dg) + OH_KO[ganOh(dg)],
      ilgan_oh: ganOh(dg),
      animal: ANIMALS[ZHI.indexOf(pillars[0].charAt(1))],
      oh_count: count,
      lacking: OH.filter(function (k) { return count[k] === 0; }),
      strongest: strongest
    };
  }
  function monthOh(month) { return zhiOh(MONTH_ZHI[month]); }
  function dateOh(month, day) { return [monthOh(month), HADO[day % 10]]; }
  function relation(a, b) {
    if (a === b) return "same";
    if (SHENG[a] === b) return "sheng";
    if (SHENG[b] === a) return "sheng-rev";
    if (KE[a] === b) return "ke";
    return "ke-rev";
  }

  // 입력 검증 : 1900~2100, 실제 있는 날짜만
  function parseDate(ys, ms, ds) {
    var y = parseInt(ys, 10), m = parseInt(ms, 10), d = parseInt(ds, 10);
    if (!(y >= 1900 && y <= 2100)) return { err: "태어난 해를 4자리로 넣어줘 (1900~2100)" };
    if (!(m >= 1 && m <= 12)) return { err: "월은 1~12 사이로 넣어줘" };
    var last = new Date(y, m, 0).getDate();
    if (!(d >= 1 && d <= last)) return { err: m + "월은 " + last + "일까지 있어" };
    return { y: y, m: m, d: d };
  }

  // 숫자 칸 : 숫자만, 다 차면 다음 칸으로
  function wireInputs(inputs, onEnter) {
    inputs.forEach(function (el, i) {
      el.addEventListener("input", function () {
        el.value = el.value.replace(/\D/g, "").slice(0, el.maxLength);
        if (el.value.length === el.maxLength && inputs[i + 1]) inputs[i + 1].focus();
      });
      el.addEventListener("keydown", function (ev) {
        if (ev.key === "Backspace" && !el.value && inputs[i - 1]) inputs[i - 1].focus();
        if (ev.key === "Enter") onEnter();
      });
    });
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  root.Saju = {
    OH: OH, OH_KO: OH_KO, OH_WORD: OH_WORD, OH_COLOR: OH_COLOR,
    ILGAN_TEXT: ILGAN_TEXT, OH_TEXT: OH_TEXT, REL_TEXT: REL_TEXT,
    birthInfo: birthInfo, monthOh: monthOh, dateOh: dateOh, relation: relation,
    parseDate: parseDate, wireInputs: wireInputs, esc: esc,
    HANDLES: { A: "@giuntongjang", B: "@saengil.sajeon", C: "@hap.saju" } // engine/config.json
  };
})(this);
