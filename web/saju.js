/* 내 사주 카드 공통 로직 + 해설 데이터.
 * 계산 규칙은 engine/saju.py 의 birth_info · month_oh · date_oh · oh_relation · zhi_relations · hap_partners 를 그대로 옮긴 것.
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

  /* ── 2027 정미년 (丁未) 한 줄 : 지지별. 근거 = saju.py year_relation(오행, "丁未") + zhi_relations(지지, "未")
   *    (감사 3절 표 범위. 콘텐츠 · 답글 문장 은행 content/replies_*.json 의 animal_2027 · month_2027 과 같은 문장) */
  var Y27_GZ = "丁未";
  var Y27_ANIMAL = {
    "子": "생각을 꺼내 부딪혀 보는 해", "丑": "흔들려도 받쳐지는 해", "寅": "시작한 걸 보여주는 해",
    "卯": "양띠해랑 한 팀인 해", "辰": "버틴 만큼 받쳐지는 해", "巳": "표현하는 힘이 겹치는 해",
    "午": "양띠해랑 짝꿍인 해", "未": "열두 해 만의 내 띠 해", "申": "덜어내고 다시 채우는 해",
    "酉": "정리 끝에 채워지는 해", "戌": "든든하게 받쳐지는 해", "亥": "생각이 한 팀을 만나는 해"
  };
  var Y27_MONTH = {
    "子": "생각만 하던 거 말로 해보는 해", "丑": "정반대 자리에서 중심 잡는 해", "寅": "시작하는 힘이 밖으로 나가는 해",
    "卯": "시작한 걸 같이 키우는 해", "辰": "꾸준함이 든든해지는 해", "巳": "할 말이 두 배로 늘어나는 해",
    "午": "표현하는 힘이 겹치는 해", "未": "양띠해랑 같은 기운이라 중심 잡는 해", "申": "비운 만큼 다시 차는 해",
    "酉": "덜어낸 만큼 채워지는 해", "戌": "버티는 힘이 데워지는 해", "亥": "양띠해랑 한 팀인 해"
  };
  // 지지 합충 (saju.py LIUHE · SANHE · CHONG · XING · ZIXING · HAI · PO 와 같은 표준 명리표)
  function pairs(arr) { var o = {}; arr.forEach(function (p) { o[p] = o[p.charAt(1) + p.charAt(0)] = 1; }); return o; }
  var LIUHE = pairs(["子丑", "寅亥", "卯戌", "辰酉", "巳申", "午未"]);
  var SANHE = ["申子辰", "亥卯未", "寅午戌", "巳酉丑"];
  var CHONG = pairs(["子午", "丑未", "寅申", "卯酉", "辰戌", "巳亥"]);
  var XING = pairs(["寅巳", "巳申", "寅申", "丑戌", "戌未", "丑未", "子卯"]);
  var ZIXING = "辰午酉亥";
  var HAI = pairs(["子未", "丑午", "寅巳", "卯辰", "申亥", "酉戌"]);
  var PO = pairs(["子酉", "丑辰", "寅亥", "卯午", "巳申", "未戌"]);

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

  // saju.py oh_relation 과 같은 이름
  function ohRelation(a, b) {
    if (a === b) return "같음";
    if (SHENG[a] === b) return "생";
    if (SHENG[b] === a) return "생받음";
    if (KE[a] === b) return "극";
    return "극받음";
  }
  function toZhi(x) { return ZHI.indexOf(x) >= 0 && x.length === 1 ? x : ZHI.charAt(ANIMALS.indexOf(x)); }
  // saju.py zhi_relations 와 같은 결과 (순서 : 육합 삼합 충 형 해 파)
  function zhiRelations(a, b) {
    a = toZhi(a); b = toZhi(b);
    var k = a + b, out = [], diff = a !== b;
    if (diff && LIUHE[k]) out.push("육합");
    if (diff && SANHE.some(function (g) { return g.indexOf(a) >= 0 && g.indexOf(b) >= 0; })) out.push("삼합");
    if (diff && CHONG[k]) out.push("충");
    if ((diff && XING[k]) || (!diff && ZIXING.indexOf(a) >= 0)) out.push("형");
    if (diff && HAI[k]) out.push("해");
    if (diff && PO[k]) out.push("파");
    return out;
  }
  function hapPartners(animal) {
    var z = toZhi(animal), yuk = [], sam = [];
    ZHI.split("").forEach(function (o) { if (o !== z && LIUHE[z + o]) yuk.push(ANIMALS[ZHI.indexOf(o)]); });
    SANHE.forEach(function (g) { if (g.indexOf(z) >= 0) g.split("").forEach(function (o) { if (o !== z) sam.push(ANIMALS[ZHI.indexOf(o)]); }); });
    return { "육합": yuk, "삼합": sam };
  }
  // 2027 한 줄 : 띠(입춘 기준) + 태어난 달. 달력 연도 띠와 다르면 알려줌
  function season2027(p, r) {
    var az = r.year.charAt(1), mz = MONTH_ZHI[p.m], cal = ANIMALS[((p.y - 4) % 12 + 12) % 12];
    return { gz: Y27_GZ, animal: r.animal, animalLine: Y27_ANIMAL[az], month: p.m, monthLine: Y27_MONTH[mz],
             calAnimal: cal, animalDiffers: cal !== r.animal };
  }

  // URL ?y=&m=&d= (C 는 상대 y2 m2 d2 도) 로 생일 미리 넣기. 없으면 null, 잘못되면 {err}
  function queryDate(suffix) {
    suffix = suffix || "";
    var q = new URLSearchParams(root.location ? root.location.search : "");
    var y = q.get("y" + suffix), m = q.get("m" + suffix), d = q.get("d" + suffix);
    if (!y && !m && !d) return null;
    return parseDate(y, m, d);
  }

  /* ── 이미지로 저장 : canvas 1080 × 1350 → PNG.
   * 인스타 · 페북 · 카톡 인앱 브라우저는 다운로드가 막혀 있음 → 이미지를 띄우고 "길게 눌러 저장" 안내 */
  function isInApp() { return /Instagram|FBAN|FBAV|KAKAOTALK|Line\/|NAVER\(inapp/i.test(navigator.userAgent || ""); }
  function wrapText(ctx, text, maxW) {
    var words = String(text).split(" "), lines = [], cur = "";
    words.forEach(function (w) {
      var t = cur ? cur + " " + w : w;
      if (ctx.measureText(t).width <= maxW) { cur = t; return; }
      if (cur) lines.push(cur);
      cur = w;
      while (ctx.measureText(cur).width > maxW && cur.length > 1) {   // 한 단어가 너무 길면 글자 단위로
        var k = cur.length; while (k > 1 && ctx.measureText(cur.slice(0, k)).width > maxW) k--;
        lines.push(cur.slice(0, k)); cur = cur.slice(k);
      }
    });
    if (cur) lines.push(cur);
    return lines;
  }
  // spec : {bg, fg, sub, accent, handle, blocks:[{text, size, weight, color, font, gap}]}
  function drawCard(spec) {
    var W = 1080, H = 1350, pad = 90, c = document.createElement("canvas");
    c.width = W; c.height = H;
    var x = c.getContext("2d");
    x.fillStyle = spec.bg; x.fillRect(0, 0, W, H);
    x.textBaseline = "top";
    x.strokeStyle = spec.sub || spec.fg; x.globalAlpha = .35; x.lineWidth = 4;
    x.strokeRect(40, 40, W - 80, H - 80); x.globalAlpha = 1;
    // 1차 : 줄 나누기 · 전체 높이 → 머리줄 아래 ~ 바닥글 위 사이 가운데 정렬 (빈 아래쪽 없게)
    var laid = spec.blocks.map(function (b) {
      x.font = (b.weight || 700) + " " + b.size + "px " + (b.font || '"Noto Sans KR", sans-serif');
      return { b: b, font: x.font, lines: wrapText(x, b.text, W - pad * 2) };
    });
    var hOf = function (l) { return (l.b.gap || 0) + l.lines.length * Math.round(l.b.size * 1.32); };
    var head = laid[0], rest = laid.slice(1);
    var restH = rest.reduce(function (t, l) { return t + hOf(l); }, 0) - (rest.length ? rest[0].b.gap || 0 : 0);
    var top = 110 + hOf(head), bottom = H - 170;
    var y = 110;
    laid.forEach(function (l, i) {
      if (i === 1) y = Math.max(top + 40, top + (bottom - top - restH) / 2);
      else y += l.b.gap || 0;
      x.font = l.font; x.fillStyle = l.b.color || spec.fg;
      l.lines.forEach(function (ln) { x.fillText(ln, pad, y); y += Math.round(l.b.size * 1.32); });
    });
    x.font = '700 34px "Noto Sans KR", sans-serif'; x.fillStyle = spec.sub || spec.fg;
    x.fillText(spec.handle, pad, H - 120);
    x.font = '400 26px "Noto Sans KR", sans-serif';
    x.fillText("재미로 보는 사주 · 태어난 시간 제외", pad, H - 76);
    return c;
  }
  function showSaved(url) {
    var ov = document.getElementById("saveov");
    if (!ov) {
      ov = document.createElement("div"); ov.id = "saveov";
      ov.style.cssText = "position:fixed;inset:0;z-index:99;background:rgba(0,0,0,.85);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:20px;gap:14px";
      ov.innerHTML = '<img alt="저장할 카드 이미지" style="max-width:100%;max-height:70vh;border-radius:12px;-webkit-touch-callout:default">' +
        '<p style="color:#fff;font:700 16px \'Noto Sans KR\',sans-serif;text-align:center;line-height:1.5">이미지를 길게 눌러 저장해줘<br><span style="font-weight:400;font-size:13px;opacity:.75">인스타 안에서는 바로 저장이 안 돼서 이렇게 보여줘요</span></p>' +
        '<button type="button" style="background:#fff;border:0;border-radius:99px;padding:10px 22px;font:700 14px \'Noto Sans KR\',sans-serif">닫기</button>';
      ov.querySelector("button").addEventListener("click", function () { ov.hidden = true; });
      document.body.appendChild(ov);
    }
    ov.querySelector("img").src = url; ov.hidden = false;
  }
  function saveCard(spec, filename) {
    var ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    return ready.then(function () {
      var c = drawCard(spec), url = c.toDataURL("image/png");
      if (isInApp() || !("download" in document.createElement("a"))) { showSaved(url); return "overlay"; }
      var a = document.createElement("a"); a.href = url; a.download = filename;
      document.body.appendChild(a); a.click(); a.remove();
      return "download";
    });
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
    ohRelation: ohRelation, zhiRelations: zhiRelations, hapPartners: hapPartners, season2027: season2027,
    Y27_ANIMAL: Y27_ANIMAL, Y27_MONTH: Y27_MONTH, ANIMALS: ANIMALS,
    parseDate: parseDate, wireInputs: wireInputs, esc: esc, queryDate: queryDate,
    drawCard: drawCard, saveCard: saveCard, isInApp: isInApp,
    HANDLES: { A: "@giuntongjang", B: "@saengil.sajeon", C: "@hap.saju" } // engine/config.json
  };
})(this);
