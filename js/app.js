/* 五天竺图谱 · 引擎 */
(function () {
  "use strict";

  const $ = (s, el) => (el || document).querySelector(s);
  const NS = "http://www.w3.org/2000/svg";

  const BBOX = [60.0, 4.6, 98.2, 38.8]; // lon0, lat0, lon1, lat1
  const VIEW_W = 1400;

  const BUILD = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? String(Date.now()) : "v1";
  const QL = new URLSearchParams(location.search).get("lang");
  let LANG = QL || localStorage.getItem("bharat-lang") || "hi";
  let DATA = null;              // stages.json
  let FIGURES = {};             // figures.json
  let PERSONS = [];             // 人物志
  let GAZ = [];                 // 地名志
  let POLNOTES = {};            // 政权志
  let QUOTES = [];              // 文献引文
  let PBIO = {};                // 人物行迹（按人名索引）
  let WORLD = {};               // 同期寰宇
  let PASSES = [];              // 关隘志
  let POEMS = [];               // 诗文选读
  let REGTRACK = {};            // 大区归属沿革
  let POLTRACK = {};            // 政权沿革（逐帧面积与都城）
  let REGPOEMS = {};            // 大区题咏
  let ROUTES = [];              // 驿路志
  let REVOLTS = [];             // 民变志
  let PHYSGEO = [];             // 海域名与山脉名
  let CHINAERA = {};            // 同期唐土
  let ESSAY = {};               // 断代史论（分段长文）
  let PORTS = [];               // 海港志
  let BATTLES = [];             // 战役志
  let TEMPLES = [];             // 寺塔志
  let FORTS = [];               // 城堡志
  let PALEO = null;             // paleo.json：旧岸线与没入海中的港口
  let SITES = null;
  const BIG_H = 21;   // 只避让这一档以上的大字国名，小国名压得住             // sites.json，历史地标
  let RIVERS_GEO = null;        // rivers.json，河名每帧按避让重排
  let GENE = null;              // genealogy.json（大区沿革）
  let REGIONS = null;           // regions.json（含名）
  let LAND = null;
  let snapCache = new Map();
  let curFrame = null;          // frame id
  let curStage = null;
  let focusYear = -2600;
  let playing = false;
  let playTimer = null;
  let transform = { k: 1, x: 0, y: 0 };
  let viewScale = 1;           // 屏幕像素 / 图面单位（供 CSS 合成位移换算）
  let proj = null;
  var nbox = null;   // fitView 会清空，需在初始化前已声明
  let labelBoxes = [];
  let activePolity = null;
  let marker = null;

  const T = {
    zh: {
      brand: "五天竺图谱",
      sub: "天竺 · 前二六〇〇 — 一九四七",
      search: "搜索", stage: "断代", about: "凡例", aboutBtn: "凡例", layers: "图层", seatLabel: "都", togglePane: "全图", speed: "1×", reset: "复位视图",
      events: "主要事件", year: "年", bce: "前",
      src: "底图：GADM 4.1 行政边界归并为五十一历史大区；着色为势力示意，非实测疆界。",
      ph: "人名 / 地名 / 政权 / 事件",
      empty: "无匹配结果",
      about: `<h3>这是一张什么图</h3>
        <p>以五十一历史大区（摩揭陀、憍萨罗、羯陵伽、哲罗、朱罗、潘地亚等）为最小单元，把每个断代的势力归属折算为色块。同一帧内一个大区只归一个势力，因此不会出现叠色、飞地或界线穿插。</p>
        <h3>断代与帧</h3>
        <p>十四断代、二十八帧。拖动底部年表或点按断代可切换；播放键自前二六〇〇年连续走到一九四七年。</p>
        <h3>边界性质</h3>
        <p>古代王朝无现代国界，本图以大区整块着色表示「势力所及」，河间、丛林、边地往往只是羁縻或朝贡。着色深浅与面积不表示控制强度。近现代帧的土邦、英属省亦按大区归并，仅示意。</p>
        <h3>数据</h3>
        <p>行政底图：GADM 4.1（印度到县，邻国到省），经 shapely 归并、简化。年代与事件据《政事论》《大唐西域记》《印度史》诸书及维基百科年表校订。</p>`
    },
    en: {
      brand: "Five Indias Atlas",
      sub: "Bhārata · 2600 BCE — 1947 CE",
      search: "Search", stage: "Eras", about: "Notes", aboutBtn: "Notes", layers: "Layers", seatLabel: "Seat", togglePane: "Full", speed: "1×", reset: "Reset",
      events: "Key events", year: "", bce: " BCE",
      src: "Base: GADM 4.1 boundaries merged into 51 historical regions. Colours show spheres of power, not surveyed borders.",
      ph: "person / place / polity / event",
      empty: "No match",
      about: `<h3>What this is</h3>
        <p>The subcontinent is divided into 51 historical regions (Magadha, Kosala, Kalinga, Chera, Chola, Pandya…). Each frame assigns every region to a single power, so no overlaps, enclaves or crossing borders appear.</p>
        <h3>Frames</h3>
        <p>Fourteen eras, twenty-eight frames. Drag the band or click an era; the play button runs from 2600 BCE to 1947 CE.</p>
        <h3>On borders</h3>
        <p>Premodern states had no surveyed frontiers. A coloured region means influence, often loose or tributary; depth of colour does not measure control. Princely states and British provinces are likewise generalised.</p>
        <h3>Data</h3>
        <p>Base boundaries: GADM 4.1 (Indian districts, neighbouring provinces), merged and simplified with shapely. Chronology from the Arthashastra, Xuanzang, standard histories and Wikipedia timelines.</p>`
    }
  };

  T.hi = {
    brand: "भारतवर्ष",
    sub: "भारत · २६०० ई.पू. — १९४७ ई.",
    search: "खोज", stage: "कालखंड", about: "परिचय", aboutBtn: "परिचय", layers: "परतें",
    seatLabel: "राजधानी", togglePane: "पूरा नक्शा", speed: "1×", reset: "रीसेट",
    events: "मुख्य घटनाएँ", year: "वर्ष", bce: " ई.पू.",
    figures: "व्यक्ति · परिचय", quotes: "ग्रंथ · उद्धरण", world: "समकालीन विश्व",
    src: "आधार: GADM 4.1 की प्रशासनिक सीमाएँ, ५१ ऐतिहासिक क्षेत्रों में समाहित; रंग शक्ति-क्षेत्र दर्शाते हैं, सर्वेक्षित सीमा नहीं।",
    ph: "नाम / स्थान / राज्य / घटना",
    empty: "कोई परिणाम नहीं",
    about: `<h3>यह क्या है</h3>
      <p>उपमहाद्वीप ५१ ऐतिहासिक क्षेत्रों (मगध, कोसल, कलिंग, चेर, चोल, पांड्य आदि) में विभाजित है। हर दृश्य में एक क्षेत्र केवल एक शक्ति को दिया जाता है, इसलिए रंगों का अतिव्यापन, बहिःक्षेत्र या कटती सीमाएँ नहीं दिखतीं।</p>
      <h3>कालखंड और दृश्य</h3>
      <p>चौदह कालखंड, अट्ठाईस दृश्य। नीचे की पट्टी खींचें या कालखंड पर क्लिक करें; प्ले बटन २६०० ई.पू. से १९४७ ई. तक चलता है।</p>
      <h3>सीमाओं का स्वरूप</h3>
      <p>प्राचीन राज्यों की सर्वेक्षित सीमाएँ नहीं थीं। रंगा हुआ क्षेत्र «प्रभाव» दर्शाता है, जो प्रायः ढीला या करद था; रंग की गहराई नियंत्रण की माप नहीं है। रियासतें और ब्रिटिश प्रांत भी सामान्यीकृत हैं।</p>
      <h3>स्रोत</h3>
      <p>आधार सीमाएँ: GADM 4.1 (भारत ज़िला स्तर, पड़ोसी प्रांत), shapely से समाहित। कालक्रम: अर्थशास्त्र, सी-यू-की, मानक इतिहास ग्रंथ।</p>`
  };

  /* ---------- 天城文（IAST → Devanagari） ---------- */
  const DVCONS = [["kh","ख"],["gh","घ"],["ch","छ"],["jh","झ"],["ṭh","ठ"],["ḍh","ढ"],["th","थ"],["dh","ध"],["ph","फ"],["bh","भ"],
    ["k","क"],["g","ग"],["ṅ","ङ"],["c","च"],["j","ज"],["ñ","ञ"],["ṭ","ट"],["ḍ","ड"],["ṇ","ण"],["t","त"],["d","द"],["n","न"],
    ["p","प"],["b","ब"],["m","म"],["y","य"],["r","र"],["l","ल"],["v","व"],["ś","श"],["ṣ","ष"],["s","स"],["h","ह"],["ḷ","ळ"],
    ["q","क़"],["z","ज़"],["f","फ़"],["x","क्स"]];
  const DVMATRA = [["ai","ै"],["au","ौ"],["ā","ा"],["ī","ी"],["ū","ू"],["ṝ","ॄ"],["ṛ","ृ"],["e","े"],["o","ो"],["a",""],["i","ि"],["u","ु"]];
  const DVIND = [["ai","ऐ"],["au","औ"],["ā","आ"],["ī","ई"],["ū","ऊ"],["ṝ","ॠ"],["ṛ","ऋ"],["e","ए"],["o","ओ"],["a","अ"],["i","इ"],["u","उ"]];
  const DVO = {
    "Indus Civilization": "सिंधु सभ्यता", "Vedic Age": "वैदिक काल", "Mahajanapadas": "महाजनपद",
    "Maurya Empire": "मौर्य साम्राज्य", "Shunga & Satavahana": "शुंग व सातवाहन", "Kushan Empire": "कुषाण साम्राज्य",
    "Gupta Empire": "गुप्त साम्राज्य", "Harsha & Chalukya": "हर्ष व चालुक्य", "Tripartite Struggle": "त्रिपक्षीय संघर्ष",
    "Chola": "चोल", "Chola Empire": "चोल साम्राज्य", "Delhi Sultanate": "दिल्ली सल्तनत", "Mughal Empire": "मुग़ल साम्राज्य",
    "Maratha & Company": "मराठा व कंपनी", "British Raj": "ब्रिटिश राज",
    "Harappa": "हड़प्पा", "Mohenjo-daro": "मोहनजोदड़ो", "Lothal": "लोथल", "Dholavira": "धोलावीरा",
    "Pataliputra": "पाटलिपुत्र", "Rajagriha": "राजगृह", "Kurukshetra": "कुरुक्षेत्र", "Kannauj": "कन्नौज",
    "Thanjavur": "तंजावुर", "Agra": "आगरा", "Delhi": "दिल्ली", "Pune": "पुणे", "Calcutta": "कलकत्ता",
    "Magadha": "मगध", "Kosala": "कोसल", "Kalinga": "कलिंग", "Chera": "चेर", "Pandya": "पांड्य",
    "Puruṣapura": "पुरुषपुर", "Vakataka": "वाकाटक", "Vakatakas": "वाकाटक", "Pallava": "पल्लव", "Pallavas": "पल्लव", "Kadamba": "कदंब", "Ganga": "गंग", "Rashtrakuta": "राष्ट्रकूट", "Pratihara": "प्रतिहार", "Yadava": "यादव", "Hoysala": "होयसल", "Kakatiya": "काकतीय", "Vijayanagara": "विजयनगर", "Bahmani": "बहमनी", "Sikh": "सिख", "Nanda": "नंद", "Satavahana": "सातवाहन", "Shunga": "शुंग", "Indo-Greek": "इंडो-यूनानी", "Kushan": "कुषाण", "Shahi": "शाही", "Chalukya": "चालुक्य", "Chahamana": "चाहमान", "Paramara": "परमार", "Chandella": "चंदेल", "Kalachuri": "कलचुरि", "Sena": "सेन", "Kamarupa": "कामरूप", "Gahadavala": "गहड़वाल", "Ghaznavid": "ग़ज़नवी", "Ghurid": "ग़ोरी", "Khalji": "ख़िलजी", "Tughluq": "तुग़लक़", "Sayyid": "सैयद", "Lodi": "लोदी", "Sur": "सूर", "Afghan": "अफ़ग़ान", "Maratha": "मराठा", "Peshwa": "पेशवा", "Mysore": "मैसूर", "Hyderabad": "हैदराबाद", "Awadh": "अवध", "Bengal": "बंगाल", "Mewar": "मेवाड़", "Marwar": "मारवाड़", "Kashmir": "कश्मीर", "Sindh": "सिंध", "Gujarat Sultanate": "गुजरात सल्तनत"
  };
  const DVO_KEYS = Object.keys(DVO).sort((a, b) => b.length - a.length);
  function dvCore(s0) {
    let out = "", i = 0;
    while (i < s0.length) {
      const lr = s0.slice(i).toLowerCase();
      let hitC = null;
      for (const c of DVCONS) { if (lr.startsWith(c[0])) { hitC = c; break; } }
      if (hitC) {
        out += hitC[1]; i += hitC[0].length;
        const lr2 = s0.slice(i).toLowerCase();
        let hitV = null;
        for (const v of DVMATRA) { if (lr2.startsWith(v[0])) { hitV = v; break; } }
        if (hitV) { out += hitV[1]; i += hitV[0].length; } else { out += "्"; }
        continue;
      }
      let hitI = null;
      for (const v of DVIND) { if (lr.startsWith(v[0])) { hitI = v; break; } }
      if (hitI) { out += hitI[1]; i += hitI[0].length; continue; }
      const ch = s0[i];
      if (ch === "ṃ" || ch === "ṁ") { out += "ं"; i++; continue; }
      if (ch === "ḥ") { out += "ः"; i++; continue; }
      out += ch; i++;
    }
    return out;
  }
  // 整串先按已知专名切开：专名用校订写法，其余走规则转写
  function dv(src) {
    const s0 = String(src == null ? "" : src);
    if (!s0) return "";
    const hit = DVO[s0.trim()];
    if (hit) return hit;
    let out = "", rest = s0;
    let guard = 0;
    while (rest && guard++ < 40) {
      let best = null, bestAt = -1;
      for (const k of DVO_KEYS) {
        const at = rest.toLowerCase().indexOf(k.toLowerCase());
        if (at < 0) continue;
        if (bestAt < 0 || at < bestAt || (at === bestAt && k.length > best.length)) { best = k; bestAt = at; }
      }
      if (bestAt < 0) { out += dvCore(rest); break; }
      out += dvCore(rest.slice(0, bestAt)) + DVO[best];
      rest = rest.slice(bestAt + best.length);
    }
    return out;
  }
  // 名字转天城文：只处理纯拉丁短串，已含天城文/汉字的原样返回
  const UI_HI = [
    ["Schematic reconstruction · coloured by region, not surveyed borders", "योजनाबद्ध पुनर्निर्माण · क्षेत्रवार रंग, सर्वेक्षित सीमा नहीं"],
    ["Double-click a power for its lineage", "वंशावली के लिए किसी राज्य पर दो बार क्लिक करें"],
    ["Double-click a country to read its lineage", "वंशावली के लिए दो बार क्लिक करें"],
    ["Since previous", "पिछले दृश्य से"],
    ["Start at Harappa", "हड़प्पा से शुरू करें"],
    ["Find a place", "स्थान खोजें"],
    ["Another frame", "दूसरा दृश्य"],
    ["Region quiz", "क्षेत्र प्रश्नोत्तरी"],
    ["New here?", "नए हैं?"],
    ["largest", "सर्वाधिक"], ["polities", "राज्य"], ["frame", "दृश्य"],
    ["New", "नया"], ["Gone", "लुप्त"],
    ["Site", "स्थल"], ["Seat", "राजधानी"], ["Year", "वर्ष"],
    ["note", "टिप्पणी"], ["Reset", "रीसेट"], ["Search", "खोज"]
  ];
  function hiPhrases(el) {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    let n;
    while ((n = w.nextNode())) {
      let t = n.nodeValue, o = t;
      if (!t) continue;
      UI_HI.forEach(([en, hi]) => { if (t.indexOf(en) >= 0) t = t.split(en).join(hi); });
      if (t !== o) n.nodeValue = t;
    }
  }
  const DEVA_SEL = ["#gl-labels text", "#gl-polities text", "#gl-regions text", "#gl-phys text", "#gl-sites .site-tag text",
    "#lg-list b", "#lg-list em", "#p-title", "#p-seat", "#lg-title", "#pane-stages button",
    "#tl-bands .tl-band span", ".figure-list .fig-name", ".world-list .wd-where", ".quote-list .q-src",
    ".lore-card h2", ".lore-card .lore-kicker b"];
  const HI_UI_SEL = ["#p-stats", "#lg-delta", ".map-foot", "#promo-bar", "#tl-band-text", "#lg-title",
    "#legend .lg-head", ".frame-delta", "#p-src", "#t-foot-left", ".tooltip"];
  function devaPass() {
    if (LANG !== "hi") return;
    HI_UI_SEL.forEach(sel => document.querySelectorAll(sel).forEach(hiPhrases));
    DEVA_SEL.forEach(sel => {
      document.querySelectorAll(sel).forEach(el => {
        const t = el.textContent;
        if (!t || t.length > 64 || /[ऀ-ॿ一-鿿]/.test(t)) return;
        if (!/[A-Za-z]/.test(t)) return;
        el.textContent = dv(t);
      });
    });
  }

  const SEAT = {
    sindhu: ["哈拉帕", "Harappa"], vedic: ["俱卢之野", "Kurukshetra"],
    mahajanapada: ["王舍城", "Rajagriha"], maurya: ["华氏城", "Pataliputra"],
    shunga: ["华氏城", "Pataliputra"], kushan: ["布路沙布逻", "Puruṣapura"],
    gupta: ["华氏城", "Pataliputra"], harsha: ["曲女城", "Kannauj"],
    tripartite: ["曲女城", "Kannauj"], chola: ["坦贾武尔", "Thanjavur"],
    sultanate: ["德里", "Delhi"], mughal: ["阿格拉 · 德里", "Agra · Delhi"],
    maratha: ["浦那", "Pune"], raj: ["加尔各答 · 德里", "Calcutta · Delhi"]
  };

  /* ---------------- 投影 ---------------- */
  function merc(lon, lat) {
    return [lon * Math.PI / 180, Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360))];
  }

  function initProjection() {
    const [x0, y0] = merc(BBOX[0], BBOX[1]);
    const [x1, y1] = merc(BBOX[2], BBOX[3]);
    const pad = 0.035;
    const w = (x1 - x0) * (1 + pad * 2);
    const h = (y1 - y0) * (1 + pad * 2);
    const s = VIEW_W / w;
    proj = {
      W: VIEW_W, H: h * s,
      x: lon => (merc(lon, 0)[0] - x0 + (x1 - x0) * pad) * s,
      y: lat => (y1 - merc(0, lat)[1] + (y1 - y0) * pad) * s,
      s,
      inv: (px, py) => {
        const mx = px / s + x0 - (x1 - x0) * pad;
        const my = y1 + (y1 - y0) * pad - py / s;
        return [mx * 180 / Math.PI, (2 * Math.atan(Math.exp(my)) - Math.PI / 2) * 180 / Math.PI];
      }
    };
    fitView();
  }

  // 图面内容框（经纬度）：用作取景基准，比投影框更贴合印度本体
  const FIT_BOX = [61.6, 6.2, 97.0, 36.4];
  let CONTENT_BOX = null;   // 由陆地几何实测出的投影坐标框

  function computeContentBox(geom) {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    const walk = c => {
      if (typeof c[0] === "number") {
        const px = proj.x(c[0]), py = proj.y(c[1]);
        if (px < x0) x0 = px; if (px > x1) x1 = px;
        if (py < y0) y0 = py; if (py > y1) y1 = py;
      } else c.forEach(walk);
    };
    if (geom) walk(geom.coordinates || geom);
    if (!isFinite(x0)) return null;
    return { x0, x1, y0, y1 };
  }

  function fitView() {
    const svg = $("#atlas");
    const r = ($("#svg-stage-wrap") || $("#viewport-frame")).getBoundingClientRect();
    const aspect = (r.width || 1.6) / (r.height || 0.72);

    let cx0, cx1, cy0, cy1;
    if (CONTENT_BOX) { cx0 = CONTENT_BOX.x0; cx1 = CONTENT_BOX.x1; cy0 = CONTENT_BOX.y0; cy1 = CONTENT_BOX.y1; }
    else { cx0 = proj.x(FIT_BOX[0]); cx1 = proj.x(FIT_BOX[2]); cy0 = proj.y(FIT_BOX[3]); cy1 = proj.y(FIT_BOX[1]); }
    const cw = cx1 - cx0, ch = cy1 - cy0;
    const ccx = (cx0 + cx1) / 2, ccy = (cy0 + cy1) / 2;

    const portrait0 = r.width < 700;
    // 纵向留一点天头地脚，横向略收紧；竖屏改为铺满高度，左右允许裁一点
    const padX = 0.02, padY = portrait0 ? 0.045 : 0.03;
    // 竖屏主带：西起 66.6°E（信德、古吉拉特），东到 95.6°E（阿萨姆东端、安达曼北）；出带即被裁，故两端都留一点余量
    const P_L = 66.6, P_R = 95.6;
    let H = ch * (1 + padY * 2);
    let W = H * aspect;
    if (portrait0) {
      W = Math.min(cw * (1 + padX * 2), (proj.x(P_R) - proj.x(P_L)) * 1.02);
      H = W / aspect;
    } else if (W < cw * (1 + padX * 2)) { W = cw * (1 + padX * 2); H = W / aspect; }

    // 竖屏保持完整图幅，只把图往上提，给底部控件留白
    // 桌面端左侧被图例卡压住，取景中心右移，避免右侧留大片空海
    const bias = r.width > 1100 ? -0.105 : 0;
    const portrait = r.width < 700;
    let x0 = ccx - W * (0.5 - bias);
    // 竖屏取景中心落在 80.4°E：印度本体居中，东侧孟加拉湾不再占掉半屏
    if (portrait) x0 = proj.x(80.4) - W / 2;
    let y0 = Math.max(-proj.H * .1, ccy - H / 2);
    if (portrait) y0 = Math.max(-proj.H * .1, ccy - H * 0.54);
    svg.setAttribute("viewBox", `${x0.toFixed(1)} ${y0.toFixed(1)} ${W.toFixed(1)} ${H.toFixed(1)}`);
    viewScale = (r.width || W) / W;
    nbox = null;
  }

  // 分享链接里的视图（v=k,lon,lat）：把该经纬度放回屏幕中心
  let viewFromUrl = false;
  function applyUrlView() {
    const q = new URLSearchParams(location.search);
    const raw = q.get("v");
    if (!raw) return false;
    const p = raw.split(",").map(Number);
    if (p.length !== 3 || !(p[0] > 0) || isNaN(p[1]) || isNaN(p[2])) return false;
    const g = vbBox();
    if (!g || !g.r.width) return false;
    const kMax = (window.innerWidth < 700 || Math.min(innerWidth, innerHeight) < 560) ? 2.2 : 6;
    const k = Math.max(1, Math.min(kMax, p[0]));
    const mx = proj.x(p[1]), my = proj.y(p[2]);
    const cx = g.r.left + g.r.width / 2, cy = g.r.top + g.r.height / 2;
    const bx = g.ox + (mx - g.vb.x) * g.sc;
    const by = g.oy + (my - g.vb.y) * g.sc;
    transform = { k, x: cx - g.r.left - bx * k, y: cy - g.r.top - by * k };
    applyTransform();
    viewFromUrl = true;
    return true;
  }
  function viewIsMoved() {
    return transform.k > 1.015;
  }
  let urlSyncTimer = 0;
  function syncViewUrl() {
    clearTimeout(urlSyncTimer);
    urlSyncTimer = setTimeout(() => {
      try {
        const q = new URLSearchParams(location.search);
        if (curFrame) q.set("f", curFrame); else q.delete("f");
        if (LANG !== "zh") q.set("lang", "en"); else q.delete("lang");
        const vp = viewIsMoved() ? currentViewParam() : "";
        if (vp) q.set("v", vp); else q.delete("v");
        if (CUR_PIN) {
          q.set("p", `${CUR_PIN.lon.toFixed(2)},${CUR_PIN.lat.toFixed(2)}`);
          if (CUR_PIN.name) q.set("pn", CUR_PIN.name); else q.delete("pn");
        } else { q.delete("p"); q.delete("pn"); }
        const next = "?" + q.toString();
        if (next !== location.search) history.replaceState(null, "", next);
      } catch (e) {}
    }, 420);
  }
  function applyPinFromUrl() {
    const q = new URLSearchParams(location.search);
    const raw = q.get("p");
    if (!raw) return false;
    const p = raw.split(",").map(Number);
    if (p.length !== 2 || isNaN(p[0]) || isNaN(p[1])) return false;
    const g = vbBox();
    if (!g || !g.r.width) return false;
    const vr = (q.get("v") || "").split(",").map(Number);
    if (vr.length === 3 && vr[0] > 1) transform.k = Math.min(vr[0], 6);
    focusSite({ lon: p[0], lat: p[1], site: q.get("pn") || "" }, { instant: true });
    viewFromUrl = true;
    return true;
  }
  function currentViewParam() {
    const g = vbBox();
    if (!g || !g.r.width) return "";
    const cx = g.r.left + g.r.width / 2, cy = g.r.top + g.r.height / 2;
    const mp = screenToMap(cx, cy);
    if (!isFinite(mp[0]) || !isFinite(mp[1])) return "";
    const [lon, lat] = proj.inv(mp[0], mp[1]);
    if (!isFinite(lon) || !isFinite(lat)) return "";
    return `${transform.k.toFixed(2)},${lon.toFixed(2)},${lat.toFixed(2)}`;
  }

  function pathOf(geom, lineMode) {
    const out = [];
    const ring = r => {
      let d = "";
      for (let i = 0; i < r.length; i++) {
        const p = r[i];
        const x = proj.x(p[0]).toFixed(1), y = proj.y(p[1]).toFixed(1);
        d += (i ? "L" : "M") + x + " " + y;
      }
      return lineMode ? d : d + "Z";
    };
    if (geom.type === "Polygon") geom.coordinates.forEach(r => out.push(ring(r)));
    else if (geom.type === "MultiPolygon") geom.coordinates.forEach(poly => poly.forEach(r => out.push(ring(r))));
    else if (geom.type === "LineString") out.push(ring(geom.coordinates));
    else if (geom.type === "MultiLineString") geom.coordinates.forEach(r => out.push(ring(r)));
    return out.join("");
  }

  function pointInGeom(lon, lat, geom) {
    let inside = false;
    const test = ring => {
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const xi = ring[i][0], yi = ring[i][1], xj = ring[j][0], yj = ring[j][1];
        if (((yi > lat) !== (yj > lat)) && (lon < (xj - xi) * (lat - yi) / (yj - yi) + xi)) inside = !inside;
      }
    };
    if (geom.type === "Polygon") test(geom.coordinates[0]);
    else if (geom.type === "MultiPolygon") geom.coordinates.forEach(p => test(p[0]));
    return inside;
  }

  /* ---------------- 年号格式 ---------------- */
  function fmtYear(y, lang) {
    lang = lang || LANG;
    if (y < 0) return lang === "en" ? `${-y} BCE` : `前 ${-y}`;
    return lang === "en" ? `${y} CE` : `${y}`;
  }
  function fmtYearShort(y) {
    if (y < 0) return (LANG !== "zh" ? "" : "前") + (-y);
    return String(y);
  }
  function fmtSpan(a, b) {
    if (LANG !== "zh") {
      const f = v => v < 0 ? `${-v} BCE` : `${v} CE`;
      return `${f(a)} — ${f(b)}`;
    }
    const f = v => v < 0 ? `前 ${-v}` : `${v}`;
    return `${f(a)} — ${f(b)}`;
  }

  /* ---------------- 加载 ---------------- */

  /* 海面装饰：波特兰海图式罗盘玫瑰 + 恒向线，只落在空白海面 */
  // 沿岸晕带：几道由粗到细的描边叠在陆地下方，只露出海侧的一半，
  // 看起来像近岸浅滩与刻出来的岸（不用滤镜，平移不重算）
  function buildCoastHatch() {
    const g = $("#gl-coast-hatch");
    const land = $("#land");
    if (!g || !land) return;
    const d = land.getAttribute("d");
    if (!d) return;
    /* 纸色海面下不再用蓝灰晕，改为极淡的墨色退晕（远岸淡、近岸略深） */
    const RINGS = [
      [44, 0.035],
      [30, 0.045],
      [19, 0.058],
      [10, 0.082],
      [4.5, 0.12]
    ];
    let out = "";
    RINGS.forEach(([w, op]) => {
      out += `<path d="${d}" fill="none" stroke="#6a6558" stroke-width="${w}" opacity="${op}" stroke-linejoin="round"/>`;
    });
    g.innerHTML = out;
  }

  function buildSeaOrnament() {
    const g = $("#gl-sea-orn");
    if (!g) return;
    const parts = [];
    const P = (lon, lat) => [proj.x(lon), proj.y(lat)];
    const INK = "#7a6f5b", GOLD = "#8a6a3e";   // 纸面锡色：浅海改纸色后，纹样以淡墨压印而非白线

    /* ================= 印度海图装饰 =================
       罗盘改为莲花曼荼罗；浪头改为细密画卷云浪（megha-curl）；
       辅以鱼（matsya）与莲（padma），全部为矢量细线。 */

    const [cx, cy] = P(65.0, 12.2);
    const R = 104;
    // 恒向线：十六向，金褐细线
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2, L = 2600;
      parts.push(`<line x1="${cx.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${(cx + Math.cos(a) * L).toFixed(1)}" y2="${(cy + Math.sin(a) * L).toFixed(1)}" stroke="${INK}" stroke-width="1.05" opacity="0.10"/>`);
    }
    // 莲花曼荼罗：八瓣 + 外圈珠环 + 心点
    let petals = "";
    for (let i = 0; i < 8; i++) {
      const r = R * 0.94;
      petals += `<path d="M0 0C${(r * 0.18).toFixed(1)} ${(-r * 0.30).toFixed(1)} ${(r * 0.66).toFixed(1)} ${(-r * 0.25).toFixed(1)} ${r.toFixed(1)} 0C${(r * 0.66).toFixed(1)} ${(r * 0.25).toFixed(1)} ${(r * 0.18).toFixed(1)} ${(r * 0.30).toFixed(1)} 0 0Z" transform="rotate(${(i * 45).toFixed(1)})"/>`;
    }
    parts.push(`<g transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)})" fill="none" stroke="${INK}" stroke-width="1.4" opacity="0.50">${petals}</g>`);
    parts.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${R.toFixed(1)}" fill="none" stroke="${INK}" stroke-width="1.5" opacity="0.52"/>`);
    parts.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(R * 1.08).toFixed(1)}" fill="none" stroke="${INK}" stroke-width="1" opacity="0.28"/>`);
    parts.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(R * 0.17).toFixed(1)}" fill="${INK}" opacity="0.34"/>`);
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2, rr = R * 1.045;
      parts.push(`<circle cx="${(cx + Math.cos(a) * rr).toFixed(1)}" cy="${(cy + Math.sin(a) * rr).toFixed(1)}" r="1.6" fill="${INK}" opacity="0.40"/>`);
    }

    // —— 卷云浪：螺旋头 + 上扬长尾。所有卷云合并进 3 条 path（按透明度分档），少 DOM、少重绘 ——
    const curlD = (x0, y0, r, len, amp, rot, flip) => {
      const turns = 2.05, N = 30, r0 = r * 0.10;
      const ca = Math.cos(rot), sa = Math.sin(rot);
      const T = (px, py) => {
        const sx = flip * px;
        return [(x0 + sx * ca - py * sa).toFixed(1), (y0 + sx * sa + py * ca).toFixed(1)];
      };
      let d = "";
      for (let i = 0; i <= N; i++) {
        const t = i / N;
        const th = (1 - t) * turns * Math.PI * 2;
        const rr = r0 + (r - r0) * t;
        const pt = T(Math.cos(th) * rr, Math.sin(th) * rr);
        d += `${i === 0 ? "M" : "L"}${pt[0]} ${pt[1]}`;
      }
      const c1 = T(r + len * 0.33, -amp * 1.18), c2 = T(r + len * 0.72, -amp * 1.02), c3 = T(r + len, -amp * 0.04);
      d += `C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${c3[0]} ${c3[1]}`;
      return d;
    };
    const seaBands = ["", "", ""];
    const emit = (d, op) => { seaBands[op < 0.86 ? 0 : op < 0.98 ? 1 : 2] += d; };
    const seaBand = (lonA, lonB, stepX, stepY, r, len, amp, op) => {
      const [xa] = P(lonA, 0), [xb] = P(lonB, 0);
      const yTop = proj.y(27), yBot = proj.y(-8);
      let ri = 0;
      for (let y = yTop; y < yBot; y += stepY, ri++) {
        const flip = ri % 2 ? -1 : 1;
        for (let x = xa, ci = 0; x < xb; x += stepX, ci++) {
          if (((ci * 7 + ri * 13) % 9) < 2) continue;
          const jx = Math.sin(ci * 2.7 + ri * 1.9) * stepX * 0.14;
          const jy = Math.sin(ci * 1.3 + ri * 2.6) * stepY * 0.18;
          const k = 1 + Math.sin(ci * 1.9 + ri * 0.7) * 0.14;
          emit(curlD(x + jx, y + jy, r * k, len * k, amp * k, 0, flip), op * (0.86 + Math.sin(ci + ri) * 0.14));
        }
      }
    };
    const wOp = window.innerWidth < 900 ? 0.76 : 1;
    // 海面卷云：从阿拉伯海到孟加拉湾整片铺开，陆地会自然压住
    seaBand(56, 101, 92, 46, 20, 104, 15, 0.30 * wOp);
    const lw = window.innerWidth < 900 ? 1.1 : 1.25;
    [0.20, 0.27, 0.34].forEach((o, i) => {
      if (!seaBands[i]) return;
      parts.push(`<path d="${seaBands[i]}" fill="none" stroke="${INK}" stroke-width="${lw}" opacity="${(o * wOp).toFixed(3)}" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`);
    });

    // —— 鱼（matsya）：细密画里的水族，点两笔 ——
    const fish = (lon, lat, s, rot, op) => {
      const [x, y] = P(lon, lat);
      const body = `M${(-0.30 * s).toFixed(1)} 0C${(-0.20 * s).toFixed(1)} ${(-0.20 * s).toFixed(1)} ${(0.16 * s).toFixed(1)} ${(-0.20 * s).toFixed(1)} ${(0.34 * s).toFixed(1)} 0C${(0.16 * s).toFixed(1)} ${(0.20 * s).toFixed(1)} ${(-0.20 * s).toFixed(1)} ${(0.20 * s).toFixed(1)} ${(-0.30 * s).toFixed(1)} 0Z`;
      const tail = `M${(-0.28 * s).toFixed(1)} 0L${(-0.54 * s).toFixed(1)} ${(-0.17 * s).toFixed(1)}L${(-0.46 * s).toFixed(1)} 0L${(-0.54 * s).toFixed(1)} ${(0.17 * s).toFixed(1)}Z`;
      return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot})" fill="none" stroke="${INK}" stroke-width="1.1" opacity="${op}">`
        + `<path d="${body}"/><path d="${tail}"/><circle cx="${(0.20 * s).toFixed(1)}" cy="${(-0.03 * s).toFixed(1)}" r="1.5" fill="${INK}" stroke="none"/></g>`;
    };
    // —— 莲（padma）：七瓣扇冠 ——
    const lotus = (lon, lat, s, rot, op) => {
      const [x, y] = P(lon, lat);
      let pl = "";
      for (let i = 0; i < 7; i++) {
        const a = -90 + (i - 3) * 25;
        pl += `<path d="M0 0C${(-s * 0.15).toFixed(1)} ${(-s * 0.40).toFixed(1)} ${(-s * 0.09).toFixed(1)} ${(-s * 0.84).toFixed(1)} 0 ${(-s).toFixed(1)}C${(s * 0.09).toFixed(1)} ${(-s * 0.84).toFixed(1)} ${(s * 0.15).toFixed(1)} ${(-s * 0.40).toFixed(1)} 0 0Z" transform="rotate(${a})"/>`;
      }
      return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot})" fill="none" stroke="${GOLD}" stroke-width="1.05" opacity="${op}">${pl}<path d="M${(-s * 0.5).toFixed(1)} 0A${(s * 0.5).toFixed(1)} ${(s * 0.5).toFixed(1)} 0 0 0 ${(s * 0.5).toFixed(1)} 0" /></g>`;
    };
    const smallOp = window.innerWidth < 900 ? 0.17 : 0.26;
    parts.push(fish(64.6, 11.4, 62, -9, 0.34));
    parts.push(fish(92.6, 8.4, 54, 170, 0.30));
    parts.push(fish(70.6, 2.2, 46, 4, 0.26));
    parts.push(lotus(60.0, 4.2, 34, -6, 0.30));
    parts.push(lotus(94.2, 12.8, 30, 9, 0.26));

    g.innerHTML = parts.join("");
    g.setAttribute("opacity", "0.30");
    g.style.display = "";
  }

  async function boot() {
    initProjection();
    buildTimelineStatic();
    applyLang();
    // 天城文名字层：面板/图例/图面文字变动后自动转写
    (function initDeva(){
      let timer = null;
      const tick = () => { if (LANG !== "hi") return; clearTimeout(timer); timer = setTimeout(devaPass, 70); };
      ["#chronicle-pane", "#legend", "#gl-polities", "#gl-sites", "#gl-regions", "#gl-phys", "#gl-labels", "#tl-bands"]
        .forEach(sel => { const el = document.querySelector(sel); if (el) new MutationObserver(tick).observe(el, { childList: true, subtree: true, characterData: true }); });
      devaPass();
    })();
    const [stages, land, regions, rivers, figures, gene, paleo, sites, landFar,
      persons, gaz, polnotes, quotes, evExtra, pBio, world, passes, poems, rtrack, chin, ports, btl, tmpl, frts, rpoem, rts, rvt, pTrack, essay, phys] = await Promise.all([
      fetch("data/stages.json?b=" + BUILD).then(r => r.json()),
      fetch("data/land.json?b=" + BUILD).then(r => r.json()),
      fetch("data/regions.json?b=" + BUILD).then(r => r.json()).catch(() => null),
      fetch("data/rivers.json?b=" + BUILD).then(r => r.json()).catch(() => null),
      fetch("data/figures.json?b=" + BUILD).then(r => r.json()).catch(() => null),
      fetch("data/genealogy.json?b=" + BUILD).then(r => r.json()).catch(() => null),
      fetch("data/paleo.json?b=" + BUILD).then(r => r.json()).catch(() => null),
      fetch("data/sites.json?b=" + BUILD).then(r => r.json()).catch(() => null),
      fetch("data/land-far.json?b=" + BUILD).then(r => r.json()).catch(() => null),
      fetch("data/persons.json?b=" + BUILD).then(r => r.json()).catch(() => []),
      fetch("data/gazetteer.json?b=" + BUILD).then(r => r.json()).catch(() => []),
      fetch("data/polity-notes.json?b=" + BUILD).then(r => r.json()).catch(() => ({})),
      fetch("data/quotations.json?b=" + BUILD).then(r => r.json()).catch(() => []),
      fetch("data/events-extra.json?b=" + BUILD).then(r => r.json()).catch(() => ({})),
      fetch("data/person-bio.json?b=" + BUILD).then(r => r.json()).catch(() => ({})),
      fetch("data/world.json?b=" + BUILD).then(r => r.json()).catch(() => ({})),
      fetch("data/passes.json?b=" + BUILD).then(r => r.json()).catch(() => []),
      fetch("data/poems.json?b=" + BUILD).then(r => r.json()).catch(() => []),
      fetch("data/region-tracks.json?b=" + BUILD).then(r => r.json()).catch(() => ({})),
      fetch("data/china-era.json?b=" + BUILD).then(r => r.json()).catch(() => ({})),
      fetch("data/ports.json?b=" + BUILD).then(r => r.json()).catch(() => []),
      fetch("data/battles.json?b=" + BUILD).then(r => r.json()).catch(() => []),
      fetch("data/temples.json?b=" + BUILD).then(r => r.json()).catch(() => []),
      fetch("data/forts.json?b=" + BUILD).then(r => r.json()).catch(() => []),
      fetch("data/region-poems.json?b=" + BUILD).then(r => r.json()).catch(() => ({})),
      fetch("data/routes.json?b=" + BUILD).then(r => r.json()).catch(() => []),
      fetch("data/revolts.json?b=" + BUILD).then(r => r.json()).catch(() => []),
      fetch("data/polity-track.json?b=" + BUILD).then(r => r.json()).catch(() => ({})),
      fetch("data/stage-essay.json?b=" + BUILD).then(r => r.json()).catch(() => ({})),
      fetch("data/physgeo.json?b=" + BUILD).then(r => r.json()).catch(() => [])
    ]);
    DATA = stages;
    LAND = land;
    FIGURES = figures || {};
    PERSONS = persons || [];
    GAZ = gaz || [];
    POLNOTES = polnotes || {};
    QUOTES = quotes || [];
    PBIO = pBio || {};
    WORLD = world || {};
    PASSES = passes || [];
    POEMS = poems || [];
    REGTRACK = rtrack || {};
    REGPOEMS = rpoem || {};
    ROUTES = rts || [];
    REVOLTS = rvt || [];
    CHINAERA = chin || {};
    POLTRACK = pTrack || {};
    ESSAY = essay || {};
    PHYSGEO = phys || [];
    PORTS = ports || [];
    BATTLES = btl || [];
    TEMPLES = tmpl || [];
    FORTS = frts || [];
    // 合并增补史事（去重：同断代同年代同地点）
    if (evExtra) {
      Object.keys(evExtra).forEach(sid => {
        const st = (stages.stages || []).find(x => x.id === sid);
        if (!st) return;
        st.events = st.events || [];
        const seen = new Set(st.events.map(e => e.year + "|" + (e.site || "")));
        evExtra[sid].forEach(e => {
          const k = e.year + "|" + (e.site || "");
          if (seen.has(k)) return;
          seen.add(k); st.events.push(e);
        });
        st.events.sort((a, b) => a.year - b.year);
      });
    }
    GENE = gene || null;
    PALEO = paleo || null;
    SITES = (sites && sites.sites) || [];
    REGIONS = regions;
    // 取景锁定次大陆主体（不随补全的周边陆地变化）
    CONTENT_BOX = { x0: proj.x(60.5052), x1: proj.x(97.4152), y0: proj.y(38.4904), y1: proj.y(5.9185) };
    fitView();
    if (!applyPinFromUrl()) applyUrlView();
    $("#land").setAttribute("d", pathOf(land.geometry));
    const sh = $("#land-shadow"); if (sh) sh.setAttribute("d", pathOf(land.geometry));
    $("#coast").setAttribute("d", pathOf(land.geometry));
    const cfd = pathOf(land.geometry);
    ["coast-foam-a", "coast-foam-b", "coast-foam"].forEach(id => { const n = $("#" + id); if (n) n.setAttribute("d", cfd); });
    $("#land-clip").setAttribute("d", pathOf(land.geometry));
    const lv = $("#land-veil"); if (lv && landFar) lv.setAttribute("d", pathOf(landFar.geometry));
    const ri = $("#relief-img");
    ri.setAttribute("href", "assets/relief.jpg?b=" + BUILD);
    ri.setAttribute("clip-path", "url(#landClip)");
    ri.setAttribute("opacity", "1");
    const rx1 = proj.x(45.0), rx2 = proj.x(112.5);
    const ry1 = proj.y(45.06), ry2 = proj.y(-5.57);
    ri.setAttribute("x", rx1.toFixed(1)); ri.setAttribute("y", ry1.toFixed(1));
    ri.setAttribute("width", (rx2 - rx1).toFixed(1)); ri.setAttribute("height", (ry2 - ry1).toFixed(1));
    buildSeaOrnament();
    buildCoastHatch();
    buildPhysLabels();
    buildPaleo();
    if (regions) buildRegions(regions);
    if (rivers) buildRivers(rivers);
    buildTimeline();
    bindUI();
    bindSrcSheet();
    bindLoreSheet();
    bindQuiz();
    bindGenealogy();
    bindPromo();
    if (window.innerWidth < 900) { const lgEl = $("#legend"); if (lgEl) lgEl.classList.add("is-collapsed"); }

    const params = new URLSearchParams(location.search);
    let f = params.get("f");
    if (!f || !stageOfFrame(f)) f = DATA.stages[0].frames[0].id;
    gotoFrame(f, { silent: true });
    if (params.get("year")) setYear(parseInt(params.get("year"), 10), true);
    requestAnimationFrame(() => {
      const bs = $("#boot-screen");
      if (bs) { bs.classList.add("is-done"); setTimeout(() => bs.remove(), 700); }
    });
  }

  // 旧岸线与没入海中的港口：虚线岸、小圆标、斜体小字
  function buildPaleo() {
    const g = $("#gl-paleo");
    if (!g) return;
    if (!PALEO) { g.innerHTML = ""; return; }
    const on = $("#chk-paleo");
    g.style.display = (on && on.checked) ? "" : "none";
    const parts = [];
    (PALEO.shores || []).forEach(sh => {
      const d = sh.coords.map((c, i) => `${i ? "L" : "M"}${proj.x(c[0]).toFixed(1)} ${proj.y(c[1]).toFixed(1)}`).join("");
      parts.push(`<path class="paleo-shore" d="${d}" fill="none" stroke="rgba(120,138,132,.85)" stroke-width="1.4" stroke-dasharray="5 4" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`);
    });
    (PALEO.sites || []).forEach(s => {
      const x = proj.x(s.lon), y = proj.y(s.lat);
      const name = LANG !== "zh" ? s.en : s.zh;
      parts.push(`<g class="paleo-site" data-id="${s.en}" data-era="${s.year}">
        <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.2" fill="none" stroke="rgba(120,138,132,.9)" stroke-width="1.2"/>
        <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1" fill="rgba(120,138,132,.9)"/>
        <text x="${(x + 6).toFixed(1)}" y="${(y + 3.4).toFixed(1)}" font-size="9.5" font-style="italic" fill="rgba(74,92,86,.92)" stroke="rgba(248,243,232,.85)" stroke-width="2.4" paint-order="stroke">${name}</text>
      </g>`);
    });
    g.innerHTML = parts.join("");
    g.querySelectorAll(".paleo-site").forEach(el => {
      el.style.cursor = "help";
      el.addEventListener("click", () => {
        const s = (PALEO.sites || []).find(x => x.en === el.dataset.id);
        if (!s) return;
        const note = LANG !== "zh" ? s.en_note : s.zh_note;
        toast(`${LANG !== "zh" ? s.en : s.zh} · ${fmtYear(s.year)} — ${note}`);
      });
    });
  }

  // 港口淤塞、岸线东移：越往后越淡，只留一点「曾在此」的痕
  function fadePaleo(year) {
    const g = $("#gl-paleo");
    if (!g || !g.childNodes.length) return;
    g.querySelectorAll(".paleo-site").forEach(el => {
      const y0 = parseFloat(el.dataset.era) || -2000;
      const k = Math.max(0, Math.min(1, 1 - (year - (y0 + 200)) / 2400));
      el.style.opacity = (0.42 + k * 0.58).toFixed(3);
    });
    const shoreK = Math.max(0, Math.min(1, 1 - (year + 1400) / 3000));
    g.querySelectorAll(".paleo-shore").forEach(el => el.style.opacity = (0.34 + shoreK * 0.66).toFixed(3));
  }

  function buildRegions(geo) {
    const g = $("#gl-regions");
    if (!g) return;
    let d = "";
    geo.features.forEach(f => { d += pathOf(f.geometry, 2); });
    g.innerHTML = `<path d="${d}" fill="none" stroke="#5f4c31" stroke-width="0.45" stroke-opacity="0.3" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`;
  }

  // 主要河流的中文名，其余不标（原图也只标大水）
  const RIVER_ZH = {
    "Ganges": "恒河", "Indus": "印度河", "Brahmaputra": "布拉马普特拉河", "Yamuna": "亚穆纳河",
    "Jhelum": "杰赫勒姆河", "Chenab": "奇纳布河", "Sutlej": "萨特莱杰河", "Narmada": "纳尔默达河",
    "Tapi": "塔普蒂河", "Godävari": "哥达瓦里河", "Krishna": "克里希纳河", "Cauvery": "高韦里河",
    "Mahäna Nadï": "默哈讷迪河", "Chambal": "昌巴尔河", "Amu  Darya": "阿姆河", "Helmand": "赫尔曼德河",
    "Tarim": "塔里木河", "Yarlung": "雅鲁藏布江", "Salween": "萨尔温江", "Ayeyarwady": "伊洛瓦底江"
  };

  /* 历史大区名：缩小时只放最大的十几个，放大后全出（与国名不同层，补历史地理细节） */
  let lastRegionWide = null;
  let siteBoxes = [];
  function renderRegionNames() {
    const g = $("#gl-region-labels");
    if (!g || !REGIONS || !REGIONS.features) return;
    g.innerHTML = "";
    const wide = transform.k >= 1.8;
    lastRegionWide = wide;
    const pick = REGIONS.features.map(f => {
      const polys = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
      let x0 = 999, x1 = -999, y0 = 999, y1 = -999;
      polys.forEach(poly => poly[0].forEach(pt => {
        if (pt[0] < x0) x0 = pt[0];
        if (pt[0] > x1) x1 = pt[0];
        if (pt[1] < y0) y0 = pt[1];
        if (pt[1] > y1) y1 = pt[1];
      }));
      return { f, a: (x1 - x0) * (y1 - y0) };
    }).sort((p, q) => q.a - p.a);
    const list = wide ? pick : pick.slice(0, 6);
    const boxes = [];
    list.forEach(({ f }) => {
      const nm = LANG !== "zh" ? (f.properties.en || f.properties.zh) : f.properties.zh;
      if (!nm) return;
      const c = regionCentroid(f);
      const x = proj.x(c[0]), y = proj.y(c[1]);
      const fs = 10.0;
      const lw = nm.length * fs * (LANG !== "zh" ? 0.56 : 1.02);
      const box = { x: x - lw / 2, y: y - fs * 0.6, w: lw, h: fs * 1.1 };
      const pad = 3;
      const hitBig = (labelBoxes || []).some(b => b.h > BIG_H && !(box.x - pad > b.x + b.w || box.x + box.w + pad < b.x || box.y - pad > b.y + b.h || box.y + box.h + pad < b.y));
      if (hitBig) return;
      const hitSite = (siteBoxes || []).some(b => !(box.x - 3 > b.x + b.w || box.x + box.w + 3 < b.x || box.y - 2 > b.y + b.h || box.y + box.h + 2 < b.y));
      if (hitSite) return;
      const hitSelf = boxes.some(b => !(box.x - 4 > b.x + b.w || box.x + box.w + 4 < b.x || box.y - 3 > b.y + b.h || box.y + box.h + 3 < b.y));
      if (hitSelf) return;
      boxes.push(box);
      const t = document.createElementNS(NS, "text");
      t.setAttribute("class", "region-lbl");
      t.dataset.lx = x.toFixed(1); t.dataset.ly = y.toFixed(1);
      t.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      t.setAttribute("font-size", fs.toFixed(1));
      t.setAttribute("text-anchor", "middle");
      t.textContent = nm;
      t.style.cursor = "pointer";
      t.addEventListener("click", ev => {
        ev.stopPropagation();
        openLore("regionx", f.properties.key);
      });
      g.appendChild(t);
    });
  }

  /* 历史地标：圣迹 / 商城 / 港口，按断代年份区间出现 */
  function renderSites(frame) {
    const g = $("#gl-sites");
    if (!g) return;
    g.innerHTML = "";
    const on = $("#chk-sites") && $("#chk-sites").checked;
    if (!on || !SITES || !SITES.length || !frame) return;
    const y = frame.year;
    const maxR = transform.k >= 2.6 ? 3 : transform.k >= 1.6 ? 2 : 2;
    const used = [];
    siteBoxes = used;
    let shown = 0;
    const MAXS = transform.k >= 2.6 ? 40 : transform.k >= 2 ? 32 : transform.k >= 1.4 ? 22 : 16;
    const KIND_COLOR = { temple: "#7d3a22", city: "#3f3428", port: "#265a70" };
    SITES.slice().sort((a, b) => a.r - b.r).forEach(s => {
      if (shown >= MAXS) return;
      if (y < s.from || y > s.to) return;
      if (s.r > maxR) return;
      if (s.lon < BBOX[0] || s.lon > BBOX[2] || s.lat < BBOX[1] || s.lat > BBOX[3]) return;
      const x = proj.x(s.lon), yy = proj.y(s.lat);
      const label = LANG !== "zh" ? s.en : s.zh;
      const fs = 9.7;
      const lw = label.length * fs * (LANG !== "zh" ? 0.56 : 1.02);
      const box = { x: x + 5, y: yy - fs * 0.62, w: lw, h: fs * 1.1 };
      const pad = 2.4;
      // 只避让大号国名（小国名压得住，不至于把地名全挤跑）
      const hitLbl = (labelBoxes || []).some(b => b.h > BIG_H && !(box.x - pad > b.x + b.w || box.x + box.w + pad < b.x || box.y - pad > b.y + b.h || box.y + box.h + pad < b.y));
      if (hitLbl) return;
      const hitSite = used.some(b => !(box.x - 3 > b.x + b.w || box.x + box.w + 3 < b.x || box.y - 2 > b.y + b.h || box.y + box.h + 2 < b.y));
      if (hitSite) return;
      used.push(box);
      shown++;
      const col = KIND_COLOR[s.kind] || "#3f3428";
      const node = document.createElementNS(NS, "g");
      node.setAttribute("class", "site " + s.kind);
      // 白底用矩形块而非描边晕：描边白晕在部分系统上（Windows/ClearType）会被渲染成蓝色彩边
      node.innerHTML = `<circle cx="${x.toFixed(1)}" cy="${yy.toFixed(1)}" r="${s.kind === "temple" ? 2.4 : 2.1}" fill="${col}" fill-opacity=".8" stroke="#f7f0e0" stroke-width=".9" style="pointer-events:auto;cursor:pointer"/>`
        + `<g class="site-tag" data-lx="${(x + 5).toFixed(1)}" data-ly="${(yy + 3.1).toFixed(1)}" transform="translate(${(x + 5).toFixed(1)} ${(yy + 3.1).toFixed(1)})">`
        + `<rect x="-0.9" y="${(-fs * 1.28).toFixed(1)}" width="${(lw + 1.8).toFixed(1)}" height="${(fs * 1.16).toFixed(1)}" rx="1.6" fill="#f8f2e4" fill-opacity=".93" style="pointer-events:none"/>`
        + `<text style="pointer-events:none" font-size="${fs}" fill="${col}" fill-opacity=".9">${label}</text></g>`;
      node.querySelector(".site-tag").dataset.base = box.x.toFixed(1);
      const KIND_ZH = { temple: "圣迹", city: "名城", port: "海港" };
      const KIND_EN = { temple: "Shrine", city: "City", port: "Port" };
      const kin = LANG !== "zh" ? KIND_EN[s.kind] : KIND_ZH[s.kind];
      const span = LANG !== "zh"
        ? `${s.from < 0 ? -s.from + " BCE" : s.from + " CE"} — ${s.to} CE`
        : `${s.from < 0 ? "前" + (-s.from) : s.from} — ${s.to}`;
      node.addEventListener("mouseenter", ev => {
        const tip = $("#tooltip");
        if (!tip) return;
        tip.innerHTML = `${LANG !== "zh" ? s.en : s.zh}<small>${kin} · ${span}</small>`;
        tip.classList.add("on");
        moveTip(ev);
      });
      node.addEventListener("mousemove", moveTip);
      node.addEventListener("mouseleave", hideTip);
      node.style.cursor = "pointer";
      // 地图在 pointerdown 时会 setPointerCapture 到 svg，click 就永远到不了站点；
      // 先在站点上截住 pointerdown，保证「点一下就能定位」。
      node.addEventListener("pointerdown", ev => { ev.stopPropagation(); });
      node.addEventListener("click", ev => {
        ev.stopPropagation();
        hideTip();
        focusSite({ lon: s.lon, lat: s.lat, site: LANG !== "zh" ? s.en : s.zh });
      });
      g.appendChild(node);
    });
  }

  function renderRiverLabels() {
    const g = $("#gl-rivers");
    const geo = RIVERS_GEO;
    if (!g || !geo) return;
    g.querySelectorAll(".river-lbl").forEach(n => n.remove());
    const taken = (labelBoxes || []).slice();
    const parts = [];
    const MAJOR = ["Ganges", "Indus", "Brahmaputra", "Yamuna", "Narmada", "Godävari", "Krishna", "Cauvery"];
    const feats = (geo.features || []).slice().sort((a, b) => {
      const ia = MAJOR.indexOf(a.properties.name), ib = MAJOR.indexOf(b.properties.name);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
    feats.forEach(f => {
      const nm = f.properties.name;
      if (!nm || !RIVER_ZH[nm]) return;
      const isMajor = MAJOR.indexOf(nm) >= 0;
      const polys = f.geometry.type === "LineString" ? [f.geometry.coordinates] : f.geometry.coordinates;
      let pts = null, total = 0;
      polys.forEach(line => {
        if (!Array.isArray(line) || !Array.isArray(line[0]) || typeof line[0][0] !== "number") return;
        let L = 0;
        for (let i = 1; i < line.length; i++) L += Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]);
        if (L > total) { total = L; pts = line; }
      });
      if (!pts || total < 2.5) return;
      // 沿路径取多个候选位置（两三成、五成、七八成），命中碰撞就换下一个
      const fracs = isMajor ? [0.5, 0.4, 0.6] : [0.5, 0.35, 0.65, 0.24, 0.76];
      const cands = [];
      fracs.forEach(fr => {
        let acc = 0, pt = pts[0];
        const goal = total * fr;
        for (let i = 1; i < pts.length; i++) {
          const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
          if (acc + d >= goal) { pt = pts[i]; break; }
          acc += d;
        }
        if (pt[0] >= BBOX[0] && pt[0] <= BBOX[2] && pt[1] >= BBOX[1] && pt[1] <= BBOX[3]) cands.push(pt);
      });
      if (!cands.length) return;
      let label = LANG !== "zh" ? nm.replace(/\s+/g, " ").trim() : RIVER_ZH[nm];
      if (LANG !== "zh" && label.length > 16) label = label.split(" ")[0];
      const fs = isMajor ? 9.2 : 8.8;
      const lw = label.length * fs * (LANG !== "zh" ? 0.56 : 1.0);
      const pad = isMajor ? 0 : 2;
      let box = null, x = 0, y = 0;
      // 两轮：先找完全不压国名的位置；找不到就退回允许与国名轻微重叠的位置（河名在下层，国名有描边压得住）
      for (const strict of [true, false]) {
        for (const pt of cands) {
          const cx = proj.x(pt[0]), cy = proj.y(pt[1]) - (isMajor ? 5 : 0);
          const bx = { x: cx - lw / 2, y: cy - 5.5, w: lw, h: 11 };
          if (strict) {
            const hit = (labelBoxes || []).some(b => !(bx.x - pad > b.x + b.w || bx.x + bx.w + pad < b.x || bx.y - pad > b.y + b.h || bx.y + bx.h + pad < b.y));
            if (hit) continue;
          }
          if (!isMajor) {
            const near = taken.some(b => Math.abs((b.x + b.w / 2) - (bx.x + bx.w / 2)) < 18 && Math.abs((b.y + b.h / 2) - (bx.y + bx.h / 2)) < 10);
            if (near) continue;
          }
          box = bx; x = cx; y = cy; break;
        }
        if (box) break;
      }
      if (!box) return;
      taken.push(box);
      parts.push(`<text class="river-lbl" data-lx="${x.toFixed(1)}" data-ly="${y.toFixed(1)}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" font-size="${fs}" font-style="italic" fill="#3d6274" fill-opacity=".95" stroke="rgba(250,246,236,.95)" stroke-width="2.8" paint-order="stroke" stroke-linejoin="round" text-anchor="middle">${label}</text>`);
    });
    g.insertAdjacentHTML("beforeend", parts.join(""));
  }

  function buildRivers(geo) {
    const g = $("#gl-rivers");
    if (!g) return;
    const tiers = [[3, 1.25], [5, 0.9], [9, 0.66]];
    let out = "";
    tiers.forEach(([max, w]) => {
      let d = "";
      geo.features.forEach(f => { if (f.properties.sr <= max) d += pathOf(f.geometry, 1); });
      if (!d) return;
      out += `<path d="${d}" fill="none" stroke="#6e93a4" stroke-width="${w}" stroke-opacity="0.7" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`;
    });
    g.innerHTML = out;
    RIVERS_GEO = geo;
    renderRiverLabels();
  }


  /* ---------------- 帧切换 ---------------- */
  function stageOfFrame(fid) {
    return DATA.stages.find(s => s.frames.some(f => f.id === fid));
  }

  /* 空闲预取：让播放与翻帧不等网络 */
  let prefetchTimer = 0;
  function prefetchAround(fid, n) {
    if (!DATA) return;
    const ids = flatFrames();
    const i = ids.indexOf(fid);
    if (i < 0) return;
    clearTimeout(prefetchTimer);
    prefetchTimer = setTimeout(() => {
      const want = [];
      for (let d = 1; d <= (n || 3); d++) {
        if (ids[i + d]) want.push(ids[i + d]);
        if (ids[i - d]) want.push(ids[i - d]);
      }
      want.forEach(id => { if (!snapCache.has(id)) getSnap(id).catch(() => {}); });
    }, 320);
  }

  async function getSnap(fid) {
    if (snapCache.has(fid)) return snapCache.get(fid);
    const s = await fetch(`data/snap/${fid}.json?b=${BUILD}`).then(r => r.json());
    snapCache.set(fid, s);
    return s;
  }

  async function gotoFrame(fid, opt) {
    opt = opt || {};
    const st = stageOfFrame(fid);
    if (!st) return;
    const frame = st.frames.find(f => f.id === fid);
    if (!frame) return;
    curStage = st; curFrame = fid;
    focusYear = frame.year;
    syncGeneCurrent();

    // 时间轴
    $("#tl-range").value = Math.round(posOfYear(frame.year) * 1000);
    if ($("#tl-year")) $("#tl-year").textContent = fmtYearShort(frame.year);
    if ($("#inp-year")) $("#inp-year").value = fmtYear(frame.year);
    setBubble(frame.year, st);
    positionPlayhead(frame.year);
    document.querySelectorAll(".tl-band").forEach(b => {
      b.classList.toggle("is-cur", b.dataset.stage === st.id);
      b.classList.toggle("is-off", b.dataset.stage !== st.id);
    });

    // 左卡
    const li = st.frames.findIndex(f => f.id === fid);
    $("#lg-stage").textContent = LANG !== "zh" ? st.en : st.zh;
    const gi = (DATA.stages || []).findIndex(x => x.id === st.id);
    $("#lg-idx").textContent = LANG !== "zh"
      ? `${li + 1}/${st.frames.length} · ${gi + 1}/${DATA.stages.length}`
      : `${li + 1}/${st.frames.length} · 第${gi + 1}期`;
    const tlc = $("#tl-cur");
    if (tlc) tlc.textContent = `${fmtSpan(st.from, st.to)} · ${LANG !== "zh" ? st.en : st.zh}`;
    const dots = $("#lg-dots");
    if (dots) {
      dots.innerHTML = st.frames.map((f, i) => `<i class="${i === li ? "on" : ""}"></i>`).join("");
    }
    const capTxt = (LANG !== "zh" && frame.caption_en) ? frame.caption_en : frame.caption;
    const stageTxt = LANG !== "zh" ? st.en : st.zh;
    $("#lg-caption").textContent = (capTxt && capTxt !== stageTxt) ? capTxt : "";
    $("#lg-years").textContent = fmtSpan(st.from, st.to);

    // 右面板（换帧时轻轻淡入，避免硬切）
    const paneEl = $("#chronicle-pane");
    if (paneEl && !opt.silent) {
      paneEl.classList.remove("pane-fade");
      void paneEl.offsetWidth;
      paneEl.classList.add("pane-fade");
    }
    renderPanel(st, frame);

    // 地图
    const snap = await getSnap(fid);
    if (curFrame !== fid) return;
    renderPolities(snap, frame);
    flashChanges(st.id, fid, snap, !!opt.silent);
    fadePaleo(frame.year || 0);
    prefetchAround(fid, 2);
    renderMilestones(st, frame);
    renderLegendDots(st, frame);
    updateSeat(snap, st);
    renderStats(st, snap);
    if (!opt.silent) {
      const i = st.frames.findIndex(f => f.id === fid);
      if (i > 0) {
        const prev = await getSnap(st.frames[i - 1].id);
        if (prev && curFrame === fid) {
          const byId = new Map((snap.polities || []).map(p => [p.id, p]));
          const prevById = new Map((prev.polities || []).map(p => [p.id, p]));
          const added = [...byId.keys()].filter(k => !prevById.has(k)).map(k => byId.get(k));
          const gone = [...prevById.keys()].filter(k => !byId.has(k)).map(k => prevById.get(k));
          renderDelta(added, gone);
        }
      } else renderDelta([], []);
    }
    if (!opt.silent) {
      // 换帧时地图各层很轻地浮上来，和右栏一起呼吸，避免硬切
      ["#gl-polities", "#gl-labels", "#gl-region-labels", "#gl-sites"].forEach(sel => {
        const el = $(sel);
        if (!el) return;
        el.classList.remove("frame-in");
        void el.getBoundingClientRect();
        el.classList.add("frame-in");
      });
      const q = new URLSearchParams(location.search);
      q.set("f", fid); q.delete("year");
      history.replaceState(null, "", "?" + q.toString());
    }
  }

  function totalFrames() { return DATA.stages.reduce((n, s) => n + s.frames.length, 0); }

  let frameOrder = [];
  function computeFrameOrder() {
    frameOrder = [];
    DATA.stages.forEach(s => s.frames.forEach(f => frameOrder.push({ frame: f, stage: s })));
  }

  function frameForYear(y) {
    if (!frameOrder.length) computeFrameOrder();
    let pick = frameOrder[0];
    for (const it of frameOrder) {
      if (it.frame.year <= y) pick = it; else break;
    }
    return pick;
  }

  function setYear(y, silent) {
    if (!DATA) return;
    y = Math.max(-3300, Math.min(1947, y));
    focusYear = y;
    $("#tl-range").value = Math.round(posOfYear(y) * 1000);
    if ($("#tl-year")) $("#tl-year").textContent = fmtYearShort(y);
    if ($("#inp-year")) $("#inp-year").value = fmtYear(y);
    const stForBubble = stageOfFrame(curFrame);
    setBubble(y, stForBubble);
    positionPlayhead(y);
    const pick = frameForYear(y);
    if (pick.frame.id !== curFrame) gotoFrame(pick.frame.id, { silent });
  }

  // 时间轴坐标：断代等宽，段内按年份线性（否则近代断代被压成几十像素）
  function posOfYear(y) {
    const sts = (DATA && DATA.stages) || [], n = sts.length;
    if (!n) return 0;
    if (y <= sts[0].from) return 0;
    if (y >= sts[n - 1].to) return 1;
    for (let i = 0; i < n; i++) {
      const s = sts[i];
      if (y <= s.to) {
        const r = Math.max(0, Math.min(1, (y - s.from) / Math.max(1, s.to - s.from)));
        return (i + r) / n;
      }
    }
    return 1;
  }
  function yearOfPos(p) {
    const sts = (DATA && DATA.stages) || [], n = sts.length;
    if (!n) return 0;
    p = Math.max(0, Math.min(0.99999, p));
    const i = Math.min(n - 1, Math.floor(p * n));
    const s = sts[i], r = p * n - i;
    return Math.round(s.from + r * (s.to - s.from));
  }
  function positionPlayhead(y) {
    const p = posOfYear(y);
    const pct = Math.max(0, Math.min(100, tlPct(p) * 100));
    $("#tl-playhead").style.left = `${pct.toFixed(3)}%`;
    const inView = !(p < tlView.a - 1e-4 || p > tlView.b + 1e-4);
    const ph = $("#tl-playhead");
    if (ph) ph.style.opacity = inView ? "1" : "0";
    // 原版式样：年份气泡常显在游标上方，并夹在轨道内
    const b = $("#scrubber-Bubble");
    if (b) {
      const fr = frameForYear(y);
      setBubble(y, (fr && fr.stage) || curStage);
      b.classList.toggle("is-on", inView);
      if (inView) {
        const tr = $("#tl-track"), rw = $("#scrubber-rail-wrap");
        if (tr && rw) {
          const a = tr.getBoundingClientRect(), c = rw.getBoundingClientRect();
          const x = a.left - c.left + a.width * pct / 100;
          b.style.left = x + "px";
          const bw = b.offsetWidth;
          if (bw) b.style.left = Math.min(c.width - 8 - bw / 2, Math.max(8 + bw / 2, x)) + "px";
        }
      }
    }
  }

  /* ---------------- 绘制势力 ---------------- */
  function flatFrames() {
    const out = [];
    (DATA ? DATA.stages : []).forEach(st => st.frames.forEach(f => out.push(f.id)));
    return out;
  }

  // 国名与都城：缩放跨过阈值时重排，放大后补出小地名
  let labelDensity = 0;
  function renderLabels(snap, totalArea) {
    const lg = $("#gl-labels"), gm = $("#gl-markers");
    lg.innerHTML = ""; gm.innerHTML = "";
    labelBoxes = [];
    const dens = transform.k >= 2.6 ? 3 : transform.k >= 1.6 ? 2 : 1;
    labelDensity = dens;
    const minShare = dens === 3 ? 0.0012 : dens === 2 ? 0.0022 : 0.004;
    if (!totalArea) totalArea = snap.polities.reduce((n, p) => n + p.area, 0) || 1;

    const boxes = [];
    const ordered = snap.polities.slice().sort((a, b) => b.area - a.area);
    ordered.forEach(p => {
      const share = p.area / totalArea;
      if (share < minShare) return;
      const name = LANG !== "zh" ? p.en : p.zh;
      const anchor = labelAnchor(p);
      const fsBase = share > 0.16 ? 21.5 : share > 0.09 ? 18.2 : share > 0.04 ? 15.6 : 13;
      const fs = LANG !== "zh" ? fsBase * 1.16 : fsBase;
      const w = name.length * fs * (LANG !== "zh" ? 0.56 : 1.02);
      const h = fs * 1.2;
      const box = { x: anchor[0] - w / 2, y: anchor[1] - h / 2, w, h };
      const pad = 4;
      const hit = boxes.some(b => !(box.x - pad > b.x + b.w || box.x + box.w + pad < b.x || box.y - pad > b.y + b.h || box.y + box.h + pad < b.y));
      if (hit) return;
      boxes.push(box);
      const t = document.createElementNS(NS, "text");
      t.textContent = name;
      t.dataset.lx = anchor[0].toFixed(1);
      t.dataset.ly = anchor[1].toFixed(1);
      t.setAttribute("x", "0");
      t.setAttribute("y", "0");
      t.setAttribute("font-size", fs);
      t.setAttribute("text-anchor", "middle");
      t.setAttribute("dominant-baseline", "middle");
      t.setAttribute("letter-spacing", LANG !== "zh" ? "0.02em" : "0.07em");
      lg.appendChild(t);
    });

    ordered.slice(0, dens >= 2 ? 8 : 6).forEach(p => {
      const cx = proj.x(p.lon), cy = proj.y(p.lat);
      const dot = document.createElementNS(NS, "circle");
      dot.setAttribute("cx", cx.toFixed(1)); dot.setAttribute("cy", cy.toFixed(1));
      dot.setAttribute("r", 2.6);
      dot.dataset.br = "2.6";
      dot.setAttribute("fill", "#fdf5e2");
      dot.setAttribute("stroke", "#3a2f22");
      dot.setAttribute("stroke-width", 1);
      dot.setAttribute("opacity", "0.9");
      gm.appendChild(dot);
      const capName = LANG !== "zh" ? p.capEn : p.cap;
      const w = capName.length * 12.5 * (LANG !== "zh" ? 0.55 : 1.0);
      const box = { x: cx - w / 2, y: cy - 26, w, h: 15 };
      const hit = boxes.some(b => !(box.x > b.x + b.w || box.x + box.w < b.x || box.y > b.y + b.h || box.y + box.h < b.y));
      if (!hit) {
        boxes.push(box);
        const ct = document.createElementNS(NS, "text");
        ct.textContent = capName;
        ct.dataset.lx = cx.toFixed(1); ct.dataset.ly = (cy - 8).toFixed(1);
        ct.setAttribute("x", "0"); ct.setAttribute("y", "0");
        ct.setAttribute("font-size", "12.5");
        ct.setAttribute("text-anchor", "middle");
        ct.setAttribute("fill", "#2c2318");
        ct.setAttribute("stroke", "#f3e9d2");
        ct.setAttribute("stroke-width", "3");
        ct.setAttribute("paint-order", "stroke");
        ct.setAttribute("opacity", "0.92");
        gm.appendChild(ct);
      }
    });


    labelBoxes = boxes;
    applyLabelScale(true);
  }

  // 断代切换时，把「易主」的大区轻轻闪一下，提示这一代换了谁
  let prevStageId = null;
  let prevFrameId = null;
  let prevPolities = null;   // Map(id -> {area, geom})，用于同断代两帧之间比对
  let changeTimer = 0;
  function polityIndex(snap) {
    const m = new Map();
    if (!snap || !snap.polities) return m;
    snap.polities.forEach(p => m.set(p.id, { area: p.area || 0, geom: p.geom }));
    return m;
  }

  function ownerSet(gene, stageId) {
    if (!gene || !gene.eras) return null;
    const era = gene.eras.find(e => e.id === stageId);
    if (!era) return null;
    return (era.p || []).map(x => x.zh || x.en || "").sort().join("|");
  }

  function flashChanges(nextStageId, frameId, snap, quiet) {
    const g = $("#gl-changes");
    if (!g) return;
    if (quiet) {
      prevStageId = nextStageId; prevFrameId = frameId;
      prevPolities = snap ? polityIndex(snap) : null;
      g.innerHTML = ""; return;
    }
    clearTimeout(changeTimer);
    g.innerHTML = "";
    const from = prevStageId, fromFrame = prevFrameId, fromPol = prevPolities;
    prevStageId = nextStageId;
    prevFrameId = frameId;
    prevPolities = polityIndex(snap);
    if (!from) return;

    let d = "", dSoft = "";
    let sameStage = false;

    if (from === nextStageId) {
      sameStage = true;
      // 同一断代的两帧：按政区面积涨落找「这一帧谁改了边界」
      if (!fromPol || fromFrame === frameId) return;
      const cur = prevPolities;
      const total = Array.from(cur.values()).reduce((n, v) => n + v.area, 0) || 1;
      cur.forEach((v, id) => {
        const o = fromPol.get(id);
        const share = v.area / total;
        const big = share > 0.008;
        if (!o) { if (big) d += pathOf(v.geom) || ""; return; }
        const change = Math.abs(v.area - o.area) / Math.max(o.area, 1e-6);
        if (!big || change < 0.08) return;
        if (change >= 0.3) d += pathOf(v.geom) || "";
        else dSoft += pathOf(v.geom) || "";
      });
    } else {
      // 跨断代：按谱系归属比较，整片易主的区域一起点亮
      if (!GENE || !REGIONS) return;
      const changed = [];
      const feats = (REGIONS.features || []);
      feats.forEach(f => {
        const key = f.properties && f.properties.key;
        const gene = GENE[key];
        if (!gene) return;
        const a = ownerSet(gene, from), b = ownerSet(gene, nextStageId);
        if (a === null || b === null) return;
        if (a !== b) changed.push(f);
      });
      changed.forEach(f => { const p = pathOf(f.geometry); if (p) d += p; });
    }
    if (!d && !dSoft) return;
    const mk = (dd, cls) => {
      if (!dd) return;
      const path = document.createElementNS(NS, "path");
      path.setAttribute("d", dd);
      path.setAttribute("class", cls);
      g.appendChild(path);
    };
    mk(d, "change-pulse" + (sameStage ? " stroke-only" : ""));
    mk(dSoft, "change-pulse stroke-only is-soft");
    changeTimer = setTimeout(() => { g.innerHTML = ""; }, 1900);
  }

  /* 政区着色统一降饱和：贴近原站「地形为主、色仅示意」的灰调 */
  const TINT_CACHE = new Map();
  function softenTint(hex) {
    if (!hex || hex[0] !== "#") return hex;
    if (TINT_CACHE.has(hex)) return TINT_CACHE.get(hex);
    const n = parseInt(hex.slice(1), 16);
    let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    r /= 255; g /= 255; b /= 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    let h = 0, sat = 0; const l = (mx + mn) / 2;
    if (mx !== mn) {
      const d = mx - mn;
      sat = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      if (mx === r) h = ((g - b) / d + (g < b ? 6 : 0));
      else if (mx === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h /= 6;
    }
    sat *= 0.64;
    const L2 = Math.min(0.86, l * 0.84 + 0.11);
    const hue2 = (p2, q2, t) => {
      if (t < 0) t += 1; if (t > 1) t -= 1;
      if (t < 1 / 6) return p2 + (q2 - p2) * 6 * t;
      if (t < 1 / 2) return q2;
      if (t < 2 / 3) return p2 + (q2 - p2) * (2 / 3 - t) * 6;
      return p2;
    };
    const q = L2 < 0.5 ? L2 * (1 + sat) : L2 + sat - L2 * sat;
    const p1 = 2 * L2 - q;
    const rr = Math.round(hue2(p1, q, h + 1 / 3) * 255);
    const gg = Math.round(hue2(p1, q, h) * 255);
    const bb = Math.round(hue2(p1, q, h - 1 / 3) * 255);
    const out = "#" + ((1 << 24) + (rr << 16) + (gg << 8) + bb).toString(16).slice(1);
    TINT_CACHE.set(hex, out);
    return out;
  }

  function renderPolities(snap, frame) {
    const g = $("#gl-polities"), lg = $("#gl-labels"), gm = $("#gl-markers");
    g.innerHTML = ""; lg.innerHTML = ""; gm.innerHTML = "";
    labelBoxes = [];
    if (snap.void && location.search.includes("dbg")) {
      const v = document.createElementNS(NS, "path");
      v.setAttribute("d", pathOf(snap.void));
      v.setAttribute("fill", location.search.includes("dbg") ? "#ff2ea6" : "#ded0b0");
      v.setAttribute("fill-opacity", location.search.includes("dbg") ? "0.8" : "0.62");
      v.setAttribute("pointer-events", "none");
      g.appendChild(v);
    }
    const totalArea = snap.polities.reduce((n, p) => n + p.area, 0) || 1;

    // 1) 面
    snap.polities.forEach((p, i) => {
      const d = pathOf(p.geom);
      if (!d) return;
      const grp = document.createElementNS(NS, "g");
      grp.setAttribute("class", "polity fade-in");
      grp.dataset.id = p.id;
      grp.style.animationDelay = Math.min(i * 35, 420) + "ms";
      const path = document.createElementNS(NS, "path");
      path.setAttribute("d", d);
      path.setAttribute("fill", softenTint(p.tint));
      path.setAttribute("fill-opacity", "0.80");
      grp.appendChild(path);
      grp.addEventListener("mouseenter", e => showTip(e, p));
      grp.addEventListener("mousemove", moveTip);
      grp.addEventListener("mouseleave", hideTip);
      grp.addEventListener("click", () => { highlightPolity(p.id); openPanel(); });
      grp.addEventListener("dblclick", ev => { ev.preventDefault(); openLore("polity", p); });
      g.appendChild(grp);
    });

    renderLabels(snap, totalArea);
    renderSites(curFrameObj());
    renderRegionNames();
    renderRiverLabels();
    applyLabelScale(true);
    updateScaleBar(true);
    renderLegend(snap);
    $("#lg-note").textContent = (LANG !== "zh" && snap.note_en) ? snap.note_en : (snap.note || "");
    renderLegendDelta(curFrame);
  }

  // 缩放时让字号/圆点保持在屏幕上的稳定大小（0.66 次幂，既收敛又不至于太小）
  let lastLabelK = -1;
  function applyLabelScale(force) {
    const k = transform.k;
    if (!force && Math.abs(k - lastLabelK) / Math.max(0.001, lastLabelK) < 0.02) return;
    lastLabelK = k;
    const s = Math.pow(k, -0.58);
    document.querySelectorAll("#gl-labels text").forEach(t => {
      const lx = t.dataset.lx, ly = t.dataset.ly;
      if (lx == null) return;
      t.setAttribute("transform", `translate(${lx} ${ly}) scale(${s.toFixed(4)})`);
    });
    document.querySelectorAll("#gl-phys text").forEach(t => {
      const lx = t.dataset.lx, ly = t.dataset.ly;
      if (lx == null) return;
      t.setAttribute("transform", `translate(${lx} ${ly}) scale(${s.toFixed(4)})`);
    });
    document.querySelectorAll("#gl-rivers .river-lbl").forEach(t => {
      const lx = t.dataset.lx, ly = t.dataset.ly;
      if (lx == null) return;
      t.setAttribute("transform", `translate(${lx} ${ly}) scale(${s.toFixed(4)})`);
    });
    document.querySelectorAll("#gl-sites g.site-tag").forEach(t => {
      const lx = t.dataset.lx, ly = t.dataset.ly;
      if (lx == null) return;
      t.setAttribute("transform", `translate(${lx} ${ly}) scale(${s.toFixed(4)})`);
    });
    document.querySelectorAll("#gl-markers text").forEach(t => {
      const lx = t.dataset.lx, ly = t.dataset.ly;
      if (lx == null) return;
      t.setAttribute("transform", `translate(${lx} ${ly}) scale(${s.toFixed(4)})`);
    });
    if (lastRegionWide !== null && (k >= 1.8) !== lastRegionWide) {
      clearTimeout(renderRegionNames._t);
      renderRegionNames._t = setTimeout(() => renderRegionNames(), 170);
    }
    const sd = Math.pow(k, -0.8);
    document.querySelectorAll("#gl-markers circle").forEach(c => {
      if (c.dataset.br) c.setAttribute("r", (parseFloat(c.dataset.br) * sd).toFixed(2));
    });
  }

  function buildPhysLabels() {
    const g = $("#gl-phys");
    if (!g) return;
    g.innerHTML = "";
    if (!transform || !proj) return;
    const en = LANG !== "zh";
    PHYSGEO.forEach(it => {
      const x = proj.x(it.lon), y = proj.y(it.lat);
      if (!isFinite(x) || !isFinite(y)) return;
      const t = document.createElementNS(NS, "text");
      t.textContent = en ? it.en : it.zh;
      t.setAttribute("class", "phys-lbl phys-" + (it.kind || "range"));
      t.setAttribute("font-size", (en ? it.size * 0.92 : it.size).toFixed(1));
      t.setAttribute("x", "0"); t.setAttribute("y", "0");
      t.setAttribute("text-anchor", "middle");
      t.setAttribute("dominant-baseline", "middle");
      t.dataset.lx = x.toFixed(1); t.dataset.ly = y.toFixed(1);
      t.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      g.appendChild(t);
    });
  }

  function labelAnchor(p) {
    if (p.lp) return [proj.x(p.lp[0]), proj.y(p.lp[1]) + 4];
    if (pointInGeom(p.lon, p.lat, p.geom)) return [proj.x(p.lon), proj.y(p.lat) + 12];
    // 取最大多边形外环的平均点
    let best = null, bestN = -1;
    const polys = p.geom.type === "Polygon" ? [p.geom.coordinates] : p.geom.coordinates;
    polys.forEach(poly => {
      const ring = poly[0];
      if (ring.length > bestN) { bestN = ring.length; best = ring; }
    });
    if (!best) return [proj.x(p.lon), proj.y(p.lat)];
    let sx = 0, sy = 0;
    // 取环上均匀 8 点的均值，避免密集顶点偏斜
    const step = Math.max(1, Math.floor(best.length / 8));
    let n = 0;
    for (let i = 0; i < best.length; i += step) { sx += best[i][0]; sy += best[i][1]; n++; }
    return [proj.x(sx / n), proj.y(sy / n)];
  }

  function renderLegend(snap) {
    const ul = $("#lg-list");
    ul.innerHTML = "";
    snap.polities.forEach(p => {
      const li = document.createElement("li");
      li.dataset.id = p.id;
      const name = LANG !== "zh" ? p.en : p.zh;
      const cap = LANG !== "zh" ? p.capEn : p.cap;
      const hasLore = !!POLNOTES[p.id];
      li.innerHTML = `<i style="background:${softenTint(p.tint)}"></i><b>${name}</b><em>${cap}</em>`
        + (hasLore ? `<u class="lg-lore" role="button" tabindex="0">${LANG !== "zh" ? "note" : "志"}</u>` : "");
      li.addEventListener("mouseenter", () => dimExcept(p.id));
      li.addEventListener("mouseleave", () => dimExcept(null));
      li.addEventListener("click", ev => {
        const t = ev.target.closest(".lg-lore");
        if (t) { ev.stopPropagation(); openLore("polity", p); return; }
        highlightPolity(p.id);
      });
      li.addEventListener("dblclick", ev => { if (!ev.target.closest(".lg-lore")) openLore("polity", p); });
      ul.appendChild(li);
    });
  }


  /* ---------------- 史迹层（当前断代事件） ---------------- */
  function renderMilestones(st, frame) {
    const g = $("#gl-events");
    if (!g) return;
    const on = $("#chk-events") && $("#chk-events").checked;
    g.innerHTML = "";
    if (!on || !st) return;
    const list = (st.events || []).filter(e => e.year <= frame.year + 30
      && e.lon > BBOX[0] - 1 && e.lon < BBOX[2] + 1 && e.lat > BBOX[1] - 1 && e.lat < BBOX[3] + 1);
    list.forEach(e => {
      const recent = Math.abs(e.year - frame.year) <= 30;
      const nm = LANG !== "zh" ? (e.site_en || e.site) : e.site;
      const node = document.createElementNS(NS, "g");
      node.setAttribute("class", "ms-dot" + (recent ? " is-recent" : ""));
      node.setAttribute("transform", `translate(${proj.x(e.lon).toFixed(1)} ${proj.y(e.lat).toFixed(1)})`);
      node.innerHTML = `<circle class="ms-ring" r="${recent ? 8 : 5}"></circle>`
        + (recent ? `<circle class="ms-core" r="3.2"></circle>` : "");
      node.addEventListener("mouseenter", ev => showEventTip(ev, e));
      node.addEventListener("mousemove", moveTip);
      node.addEventListener("mouseleave", hideTip);
      node.addEventListener("click", () => focusSite(e));
      g.appendChild(node);
    });
  }

  function showEventTip(ev, e) {
    const tip = $("#tooltip");
    const nm = LANG !== "zh" ? (e.site_en || e.site) : e.site;
    const txt = LANG !== "zh" ? (e.text_en || e.text) : e.text;
    tip.innerHTML = `${fmtYear(e.year)} · ${nm}<small>${txt}</small>`;
    tip.classList.add("on");
    moveTip(ev);
  }

  function renderLegendDots(st, frame) {
    const box = $("#lg-dots");
    if (!box || !st) return;
    box.innerHTML = "";
    st.frames.forEach(f => {
      const i = document.createElement("i");
      if (f.id === frame.id) i.classList.add("is-cur");
      i.title = `${fmtYear(f.year)} · ${(LANG !== "zh" && f.caption_en) ? f.caption_en : f.caption}`;
      i.addEventListener("click", () => gotoFrame(f.id));
      box.appendChild(i);
    });
  }

  /* ---- 较上一帧：新增/退出的势力（对齐江山时序图例卡） ---- */
  let deltaSeq = 0;
  async function renderLegendDelta(fid) {
    const box = $("#lg-delta");
    if (!box) return;
    const seq = ++deltaSeq;
    const ids = flatFrames();
    const i = ids.indexOf(fid);
    if (i <= 0) { box.hidden = true; box.innerHTML = ""; return; }
    const cur = snapCache.get(fid);
    if (!cur) { box.hidden = true; return; }
    let prev = null;
    try { prev = await getSnap(ids[i - 1]); } catch (err) { box.hidden = true; return; }
    if (seq !== deltaSeq || curFrame !== fid || !prev) return;
    const prevIds = new Set((prev.polities || []).map(p => p.id));
    const curIds = new Set((cur.polities || []).map(p => p.id));
    const nameOf = p => (LANG !== "zh" ? (p.en || p.zh) : (p.zh || p.en));
    const added = (cur.polities || []).filter(p => !prevIds.has(p.id));
    const gone = (prev.polities || []).filter(p => !curIds.has(p.id));
    const k = v => v.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
    const head = LANG !== "zh"
      ? `<span class="ld-head"><b>Since previous</b>${fmtYear(prev.year)} → ${fmtYear(cur.year)}</span>`
      : `<span class="ld-head"><b>较上一帧</b>${fmtYear(prev.year)} → ${fmtYear(cur.year)}</span>`;
    let rows = "";
    if (added.length) rows += `<span class="ld-row ld-add">${LANG !== "zh" ? "New" : "新增"} ${added.length} · ${added.map(nameOf).join("、")}</span>`;
    if (gone.length) rows += `<span class="ld-row ld-del">${LANG !== "zh" ? "Gone" : "退出"} ${gone.length} · ${gone.map(nameOf).join("、")}</span>`;
    if (!rows) rows = `<span class="ld-row"><em>${LANG !== "zh" ? "Composition unchanged" : "势力构成未变"}</em></span>`;
    box.innerHTML = head + rows;
    box.hidden = false;
  }

  /* ---- 里程碑气泡：事件落点上方的事件卡（对齐江山时序 event balloon） ---- */
  let balloonEvt = null;
  function viewboxToScreen(x, y) {
    const svg = $("#atlas"), wrap = $("#svg-stage-wrap");
    if (!svg || !wrap) return null;
    const m = svg.getScreenCTM();
    if (!m) return null;
    const pt = svg.createSVGPoint();
    pt.x = x; pt.y = y;
    const q = pt.matrixTransform(m);
    const r = wrap.getBoundingClientRect();
    return { x: q.x - r.left, y: q.y - r.top };
  }
  function positionEventBalloon() {
    const el = $("#milestone-balloon");
    if (!el || !balloonEvt || el.classList.contains("is-hidden")) return;
    const wrap = $("#svg-stage-wrap");
    if (!wrap) return;
    const p = viewboxToScreen(proj.x(balloonEvt.lon), proj.y(balloonEvt.lat));
    if (!p) return;
    const bw = el.offsetWidth, bh = el.offsetHeight;
    const W = wrap.clientWidth, H = wrap.clientHeight;
    const flip = p.x > W * 0.64;
    const anchorX = flip ? (p.x - bw + 21) : (p.x - 21);
    let left = Math.max(10, Math.min(W - bw - 10, anchorX));
    let top = p.y - bh - 34;
    const below = top < 8;
    if (below) top = p.y + 30;
    if (top + bh > H - 8) top = Math.max(8, H - bh - 8);
    el.style.left = left + "px";
    el.style.top = top + "px";
    el.classList.toggle("is-below", below);
    el.classList.toggle("is-flip", flip);
  }
  function showEventBalloon(e) {
    const el = $("#milestone-balloon");
    if (!el || !e || window.innerWidth <= 900) return;
    balloonEvt = e;
    const text = (LANG !== "zh" && e.text_en) ? e.text_en : e.text;
    const site = (LANG !== "zh" && e.site_en) ? e.site_en : e.site;
    const region = (LANG !== "zh" && e.region_en) ? e.region_en : e.region;
    el.innerHTML = `<button class="mb-close" type="button" aria-label="${LANG !== "zh" ? "Close" : "关闭"}">✕</button>
      <div class="mb-head"><b>${fmtYear(e.year)}</b><span>${site || ""}</span></div>
      <p class="mb-text">${text}</p>
      <div class="mb-sites">${site ? `<span class="mb-chip">${LANG !== "zh" ? "Site" : "地"} · ${site}</span>` : ""}${region ? `<span class="mb-chip">${region}</span>` : ""}</div>`;
    el.classList.remove("is-hidden");
    positionEventBalloon();
  }
  function hideEventBalloon() {
    balloonEvt = null;
    const el = $("#milestone-balloon");
    if (el) { el.classList.add("is-hidden"); el.innerHTML = ""; }
  }

  function renderLegendNote(snap) {
    const el = $("#lg-note");
    el.textContent = snap.note || "";
  }

  function dimExcept(id) {
    document.querySelectorAll(".polity").forEach(g => {
      g.classList.toggle("is-dim", !!id && g.dataset.id !== id);
    });
    document.querySelectorAll("#lg-list li").forEach(li => {
      li.classList.toggle("is-dim", !!id && li.dataset.id !== id);
    });
  }

  function highlightPolity(id) {
    activePolity = activePolity === id ? null : id;
    document.querySelectorAll(".polity").forEach(g => {
      g.classList.toggle("is-hi", g.dataset.id === activePolity);
      g.classList.toggle("is-dim", !!activePolity && g.dataset.id !== activePolity);
    });
    document.querySelectorAll("#lg-list li").forEach(li => {
      li.classList.toggle("is-dim", !!activePolity && li.dataset.id !== activePolity);
    });
  }

  /* ---------------- 右面板 ---------------- */
  function updateSeat(snap, st) {
    const el = $("#p-seat");
    if (!el) return;
    /* 与原版同构：都城不止一座，按本帧面积取四家，写成「城（政权）」 */
    const ps = (snap && snap.polities ? snap.polities : []).filter(p => (LANG !== "zh" ? p.capEn : p.cap));
    if (ps.length) {
      const tot = ps.reduce((n, p) => n + (p.area || 0), 0) || 1;
      const rows = ps.slice().sort((a, b) => (b.area || 0) - (a.area || 0))
        .filter((p, i) => i === 0 || (p.area || 0) / tot >= 0.08)
        .slice(0, 2);
      const capOf = p => (LANG !== "zh" ? p.capEn : p.cap);
      const nameOf = p => (LANG !== "zh" ? (p.en || p.zh) : p.zh);
      if (rows.length === 1) { el.textContent = capOf(rows[0]); return; }
      const seen = new Set();
      el.textContent = rows.filter(p => { const k = capOf(p); if (seen.has(k)) return false; seen.add(k); return true; })
        .map(p => LANG !== "zh" ? `${capOf(p)} (${nameOf(p)})` : `${capOf(p)}（${nameOf(p)}）`).join(" · ");
      return;
    }
    const stage = st || curStage;
    const rec = stage && SEAT[stage.id];
    el.textContent = rec ? (LANG !== "zh" ? rec[1] : rec[0]) : "—";
  }

  function setBubble(y, st) {
    const b = $("#scrubber-Bubble");
    if (!b) return;
    const t = $("#bubble-text");
    const stageName = st ? (LANG !== "zh" ? st.en : st.zh) : "";
    const ys = LANG !== "zh" ? (y < 0 ? `${-y} BCE` : `${y} CE`) : fmtYear(y);
    const sh = v => (LANG !== "zh" ? (v < 0 ? `${-v} BCE` : `${v} CE`) : (v < 0 ? `前${-v}` : `${v}`));
    const span = st ? `${sh(st.from)}—${sh(st.to)}` : "";
    const ce = (typeof CHINAERA !== "undefined" && CHINAERA && st) ? CHINAERA[st.id] : null;
    const cn = (ce && window.innerWidth > 900) ? (LANG !== "zh" ? (ce.dyn_en || "") : (ce.dyn || "")) : "";
    if (t) t.textContent = stageName ? `${ys} · ${stageName}${cn ? ` · ${LANG !== "zh" ? "China " : "同期 "}${cn}` : ""}` : ys;
  }

  function curFrameObj() {
    if (!DATA || !curFrame) return null;
    for (const st of DATA.stages) { const f = st.frames.find(x => x.id === curFrame); if (f) return f; }
    return null;
  }

  function renderStats(st, snapOrFrame) {
    const el = $("#p-stats");
    if (!el) return;
    const frame = (snapOrFrame && snapOrFrame.year !== undefined) ? snapOrFrame : curFrameObj();
    const pol = (snapOrFrame && snapOrFrame.polities) || [];
    if (!frame) { el.innerHTML = ""; return; }
    if (!pol.length) { el.innerHTML = ""; return; }
    const tot = pol.reduce((a, p) => a + (p.area || 0), 0) || 1;
    const top = pol.slice().sort((a, b) => (b.area || 0) - (a.area || 0))[0];
    const nm = LANG !== "zh" ? (top.en || top.zh) : top.zh;
    const pc = Math.round((top.area || 0) / tot * 100);
    const chips = LANG !== "zh"
      ? [`${pol.length} polities`, `largest · ${nm} ${pc}%`, `frame · ${frame.year < 0 ? -frame.year + " BCE" : frame.year + " CE"}`]
      : [`政权 ${pol.length} 区`, `最广 · ${nm} ${pc}%`, `此帧 · ${frame.year < 0 ? "前" + (-frame.year) : frame.year} 年`];
    el.innerHTML = chips.map(c => `<span>${c}</span>`).join("");
  }

  // 与同断代前一帧相比，新增/消失的政权（小块变动也提示，避免漏看）
  function renderDelta(added, gone) {
    const el = $("#p-delta");
    if (!el) return;
    if ((!added || !added.length) && (!gone || !gone.length)) { el.innerHTML = ""; return; }
    const nm = p => (LANG !== "zh" ? (p.en || p.zh) : p.zh);
    const bits = [];
    if (added && added.length) bits.push(`<span class="dl-add">+ ${added.map(nm).join("、")}</span>`);
    if (gone && gone.length) bits.push(`<span class="dl-gone">− ${gone.map(nm).join("、")}</span>`);
    el.innerHTML = `<em>${LANG !== "zh" ? "vs. previous frame" : "较前帧"}</em>${bits.join("")}`;
  }

  function renderPaneStages(curId) {
    const box = $("#pane-stages");
    if (!box || !DATA) return;
    if (box.dataset.lang !== LANG) {
      box.dataset.lang = LANG;
      box.innerHTML = DATA.stages.map(s => {
        const nm = LANG !== "zh" ? (STAGE_SHORT[s.id] || s.en) : s.zh;
        return `<button type="button" data-stage="${s.id}">${nm}</button>`;
      }).join("");
      box.querySelectorAll("button").forEach(b => {
        b.addEventListener("click", () => {
          const st = DATA.stages.find(x => x.id === b.dataset.stage);
          if (!st) return;
          gotoFrame(st.frames[0].id);
          const body = $("#workspace-body");
          if (body && window.innerWidth <= 900) body.classList.remove("pane-open");
        });
      });
    }
    box.querySelectorAll("button").forEach(b => b.classList.toggle("is-now", b.dataset.stage === curId));
    const now = box.querySelector("button.is-now");
    if (now && box.scrollWidth > box.clientWidth) {
      const off = now.offsetLeft - box.clientWidth / 2 + now.offsetWidth / 2;
      box.scrollTo({ left: Math.max(0, off), behavior: "smooth" });
    }
  }

  function renderPanel(st, frame) {
    renderPaneStages(st.id);
    $("#p-title").textContent = LANG !== "zh" ? st.en : st.zh;
    $("#p-years").textContent = fmtSpan(st.from, st.to);
    const desc = LANG !== "zh" ? st.desc_en : st.desc_zh;
    const fnote = frame && (LANG !== "zh" ? (frame.note_en || frame.note) : frame.note);
    const es = ESSAY[st.id];
    let body;
    if (es && es.secs && es.secs.length) {
      body = es.secs.map(sc => `<section class="essay-sec"><h4>${LANG !== "zh" ? sc.h_en : sc.h}</h4><p>${LANG !== "zh" ? sc.en : sc.zh}</p></section>`).join("");
      const tail = LANG !== "zh" ? es.tail_en : es.tail_zh;
      if (tail) body += `<p class="essay-tail">${tail}</p>`;
    } else {
      body = `<p>${desc}</p>`;
    }
    $("#p-desc").innerHTML = (fnote ? `<p class="frame-note">${fnote}</p>` : "") + body;
    const ul = $("#p-events");
    ul.innerHTML = "";
    st.events.slice().sort((a, b) => a.year - b.year).forEach(e => {
      const li = document.createElement("li");
      const etext = (LANG !== "zh" && e.text_en) ? e.text_en : e.text;
      const esite = (LANG !== "zh" && e.site_en) ? e.site_en : e.site;
      li.dataset.y = e.year;
      li.innerHTML = `<b>${fmtYear(e.year)}</b><span class="ev-txt">${etext}<em>${esite}</em></span>`;
      if (e.year === frame.year) li.classList.add("is-now");
      li.addEventListener("click", () => {
        document.querySelectorAll("#p-events li").forEach(x => x.classList.remove("is-now"));
        li.classList.add("is-now");
        focusSite(e);
        showEventBalloon(e);
        // 若事件落在本断代其它帧，跳到该帧
        const target = frameForYear(e.year);
        if (target.stage.id === st.id && target.frame.id !== curFrame) gotoFrame(target.frame.id);
      });
      ul.appendChild(li);
    });
    // 沿原站口径：默认描出「当前年份之前最近一条」事件
    if (!ul.querySelector("li.is-now")) {
      let pick = null;
      ul.querySelectorAll("li").forEach(li => {
        const y = parseFloat(li.dataset.y);
        if (!isNaN(y) && y <= frame.year) pick = li;
      });
      (pick || ul.querySelector("li"))?.classList.add("is-now");
    }
    // 当前事件（含年份正好落在本帧的）挂到地图上，与江山时序的事件气泡同构
    const nowLi = ul.querySelector("li.is-now");
    const nowEvt = nowLi ? st.events.find(x => String(x.year) === nowLi.dataset.y) : null;
    if (nowEvt) showEventBalloon(nowEvt); else hideEventBalloon();
    renderFigures(st);
    renderQuotes(st);
    renderWorld(st);
    $("#p-src").textContent = T[LANG].src;
  }

  const mbEl = $("#milestone-balloon");
  if (mbEl) {
    mbEl.addEventListener("pointerdown", ev => ev.stopPropagation());
    mbEl.addEventListener("wheel", ev => ev.stopPropagation(), { passive: true });
    mbEl.addEventListener("click", ev => { if (ev.target.closest(".mb-close")) hideEventBalloon(); });
  }
  window.addEventListener("resize", () => positionEventBalloon());

  /* ---------------- 舆图寻址小测 ---------------- */
  const QUIZ_N = 8;
  const quiz = { on: false, mode: "find", order: [], i: 0, score: 0, target: null, answered: false, picks: [], ranks: [], poem: null, poemOpts: [] };

  function regionName(f) {
    return LANG !== "zh" ? (f.properties.en || f.properties.zh) : f.properties.zh;
  }
  function regionCentroid(f) {
    const g = f.geometry;
    let ring = g.type === "Polygon" ? g.coordinates[0] : g.coordinates[0][0];
    let sx = 0, sy = 0;
    ring.forEach(p => { sx += p[0]; sy += p[1]; });
    return [sx / ring.length, sy / ring.length];
  }

  function quizBuild() {
    const g = $("#gl-quiz");
    if (!g || !REGIONS) return;
    g.style.pointerEvents = "auto";
    g.innerHTML = "";
    REGIONS.features.forEach(f => {
      const d = pathOf(f.geometry);
      if (!d) return;
      const p = document.createElementNS(NS, "path");
      p.setAttribute("d", d);
      p.setAttribute("fill", "#a8402c");
      p.setAttribute("fill-opacity", "0");
      p.setAttribute("stroke", "none");
      p.setAttribute("data-key", f.properties.key);
      p.style.cursor = "crosshair";
      p.addEventListener("mouseenter", () => { if (!quiz.answered) p.setAttribute("fill-opacity", "0.1"); });
      p.addEventListener("mouseleave", () => { if (!quiz.answered) p.setAttribute("fill-opacity", "0"); });
      g.appendChild(p);
    });
  }

  function quizStart() {
    if (quiz.mode === "order") { quizStartOrder(); return; }
    if (quiz.mode === "poem") { quizStartPoem(); return; }
    if (!REGIONS) return;
    $("#quiz-order")?.classList.add("is-hidden");
    const mp = document.querySelector("#challenge-card .mode-pill");
    if (mp) mp.textContent = LANG !== "zh" ? "Locate the region" : "舆图寻址";
    $("#legend")?.classList.add("is-collapsed");
    quiz.on = true; quiz.i = 0; quiz.score = 0; quiz.answered = false;
    const pool = REGIONS.features.filter(f => (f.properties.zh || f.properties.en));
    quiz.order = pool.sort(() => Math.random() - 0.5).slice(0, QUIZ_N);
    $("#challenge-card").classList.remove("is-hidden");
    const lg = $("#legend"); if (lg) { lg.classList.add("is-collapsed"); lg.style.display = "none"; }
    quizBuild();
    quizRound();
  }

  /* 排年代：四人为一组，按生年由早到晚点选 */
  function quizStartOrder() {
    $("#challenge-card").classList.remove("is-hidden");
    const lg = $("#legend"); if (lg) { lg.classList.add("is-collapsed"); lg.style.display = "none"; }
    const g = $("#gl-quiz"); if (g) { g.innerHTML = ""; g.style.pointerEvents = "none"; }
    $("#legend")?.classList.add("is-collapsed");
    quiz.on = true; quiz.i = 0; quiz.score = 0;
    quizOrderRound();
  }

  function quizOrderPool() {
    const pool = PERSONS.filter(p => p && p.y && p.y[0] != null && p.y[1] != null && p.zh);
    const picked = [];
    let guard = 0;
    while (picked.length < 4 && guard < 400) {
      guard += 1;
      const cand = pool[Math.floor(Math.random() * pool.length)];
      if (!cand || picked.some(x => x.zh === cand.zh)) continue;
      if (picked.some(x => Math.abs(x.y[0] - cand.y[0]) < 60)) continue;
      picked.push(cand);
    }
    return picked;
  }

  function quizOrderRound() {
    quiz.answered = false;
    const picks = quizOrderPool();
    quiz.picks = picks;
    quiz.ranks = picks.map(() => 0);
    $("#quiz-step").textContent = LANG !== "zh" ? `Q ${quiz.i + 1} / ${QUIZ_N}` : `第 ${quiz.i + 1} / ${QUIZ_N} 题`;
    $("#quiz-score").textContent = LANG !== "zh" ? `Score ${quiz.score}` : `得分 ${quiz.score}`;
    $("#quiz-prompt").innerHTML = LANG !== "zh"
      ? "Click these four in order, <em>earliest first</em>."
      : "把这四人按生年<em>由早到晚</em>依次点选。";
    const ol = $("#quiz-order");
    if (ol) {
      ol.innerHTML = "";
      ol.classList.remove("is-hidden");
      const view = picks.map((p, idx) => ({ p, idx })).sort(() => Math.random() - 0.5);
      view.forEach(({ p, idx }) => {
        const li = document.createElement("li");
        const b = document.createElement("button");
        b.type = "button"; b.className = "qo-btn"; b.dataset.qo = String(idx);
        b.innerHTML = `<span class="qo-rank"></span><span class="qo-name">${p.zh}</span><span class="qo-role">${p.role || ""}</span>`;
        b.addEventListener("click", () => quizOrderPick(idx, b));
        li.appendChild(b); ol.appendChild(li);
      });
    }
    const res = $("#quiz-result"); if (res) res.classList.add("is-hidden");
  }

  function quizOrderPick(idx, btn) {
    if (!quiz.on || quiz.answered || quiz.ranks.some(r => r > 0) && quiz.ranks[idx] > 0) return;
    if (quiz.ranks[idx] > 0) return;
    const next = quiz.ranks.filter(r => r > 0).length + 1;
    quiz.ranks[idx] = next;
    if (btn) { btn.classList.add("is-picked"); btn.querySelector(".qo-rank").textContent = String(next); }
    if (next === 4) quizOrderEval();
  }

  function quizOrderEval() {
    quiz.answered = true;
    const right = quiz.picks.map((p, i) => i).sort((a, b) => (quiz.picks[a].y[0] - quiz.picks[b].y[0]) || (quiz.picks[a].y[1] - quiz.picks[b].y[1]));
    let hit = 0;
    right.forEach((idx, pos) => { if (quiz.ranks[idx] === pos + 1) hit += 1; });
    quiz.score += hit;
    const ol = $("#quiz-order");
    if (ol) {
      ol.querySelectorAll(".qo-btn").forEach(b => {
        const i = +b.dataset.qo;
        b.classList.remove("is-picked");
        b.classList.add(quiz.ranks[i] === right.indexOf(i) + 1 ? "is-right" : "is-wrong");
        b.disabled = true;
        b.querySelector(".qo-rank").textContent = String(right.indexOf(i) + 1);
      });
    }
    const yr = y => y < 0 ? (LANG !== "zh" ? `${-y} BCE` : `前 ${-y}`) : (LANG !== "zh" ? `${y}` : `${y}`);
    const seq = right.map((idx, pos) => `${pos + 1}. ${quiz.picks[idx].zh}（${yr(quiz.picks[idx].y[0])}）`).join(LANG !== "zh" ? " · " : "、");
    $("#quiz-verdict").innerHTML = (LANG !== "zh"
      ? `Right order: ${seq}. ${hit} of 4 in place.`
      : `正确次序：${seq}。对 ${hit} 位。`);
    $("#quiz-result").classList.remove("is-hidden");
    $("#quiz-score").textContent = LANG !== "zh" ? `Score ${quiz.score}` : `得分 ${quiz.score}`;
    const btn = $("#quiz-next");
    btn.textContent = quiz.i + 1 >= QUIZ_N ? (LANG !== "zh" ? "Finish" : "看结果") : (LANG !== "zh" ? "Next" : "下一题");
  }

  /* ---- 诗文接龙：给上句，从四项中选末句 ---- */
  function poemPairs() {
    const en = LANG !== "zh";
    const out = [];
    (POEMS || []).forEach(p => {
      const raw = String((en ? p.text_en : p.text) || "");
      if (!raw) return;
      const parts = raw.split(/[。；！？\n]+|\.\s+|\?\s+|!\s+/).map(x => x.trim()).filter(x => x.length >= (en ? 8 : 4));
      if (parts.length < 2) return;
      const ans = parts[parts.length - 1];
      let head = parts.slice(0, -1).join(en ? ". " : "，");
      head = head.replace(/[，,、；;：:\s]+$/, "");
      if (head.length < (en ? 12 : 6) || ans.length > (en ? 110 : 46)) return;
      out.push({ head, ans, title: en ? (p.en || p.zh) : p.zh, by: p.by, lang: p.lang, when: p.when, text: raw });
    });
    return out;
  }

  function quizStartPoem() {
    const all = poemPairs();
    const pool = all.filter(x => x.ans.length >= 6);
    $("#quiz-order")?.classList.remove("is-hidden");
    const g = $("#gl-quiz"); if (g) { g.innerHTML = ""; g.style.pointerEvents = "none"; }
    const mp = document.querySelector("#challenge-card .mode-pill");
    if (mp) mp.textContent = LANG !== "zh" ? "Finish the verse" : "诗文接龙";
    $("#legend")?.classList.add("is-collapsed");
    quiz.on = true; quiz.i = 0; quiz.score = 0; quiz.answered = false;
    quiz.order = pool.sort(() => Math.random() - 0.5).slice(0, QUIZ_N);
    quizPoemRound();
  }

  function quizPoemRound() {
    quiz.answered = false;
    const q = quiz.order[quiz.i];
    quiz.poem = q;
    const en = LANG !== "zh";
    const others = (poems => poems.filter(x => x.ans !== q.ans).map(x => x.ans))(poemPairs());
    const opts = [q.ans];
    while (opts.length < 4 && others.length) {
      const pick = others.splice(Math.floor(Math.random() * others.length), 1)[0];
      if (opts.indexOf(pick) < 0) opts.push(pick);
    }
    quiz.poemOpts = opts.sort(() => Math.random() - 0.5);
    $("#quiz-step").textContent = en ? `Q ${quiz.i + 1} / ${QUIZ_N}` : `第 ${quiz.i + 1} / ${QUIZ_N} 题`;
    $("#quiz-score").textContent = en ? `Score ${quiz.score}` : `得分 ${quiz.score}`;
    $("#quiz-prompt").innerHTML = `<span class="qp-lead">${en ? "Which line comes next?" : "下一句是哪一句？"}</span><em class="qp-head">${q.head}</em>`;
    const ol = $("#quiz-order");
    ol.innerHTML = quiz.poemOpts.map((t, idx) =>
      `<li><button class="qo-btn po-btn" type="button" data-po="${idx}"><span class="po-no">${(en ? "ABCD" : "甲乙丙丁")[idx] || idx + 1}</span><span>${t}</span></button></li>`).join("");
    ol.querySelectorAll(".po-btn").forEach(btn => {
      btn.addEventListener("click", () => quizPoemPick(parseInt(btn.dataset.po, 10)));
    });
    ol.classList.remove("is-hidden");
    $("#quiz-result")?.classList.add("is-hidden");
  }

  function quizPoemPick(idx) {
    if (!quiz.on || quiz.answered) return;
    quiz.answered = true;
    const q = quiz.poem, en = LANG !== "zh";
    const right = quiz.poemOpts[idx] === q.ans;
    if (right) quiz.score += 1;
    const ol = $("#quiz-order");
    ol.querySelectorAll(".po-btn").forEach((btn, i) => {
      btn.disabled = true;
      if (quiz.poemOpts[i] === q.ans) btn.classList.add("is-right");
      else if (i === idx) btn.classList.add("is-wrong");
    });
    const full = String(q.text || "").split(/\n/).filter(Boolean).join(en ? " " : "");
    $("#quiz-verdict").innerHTML = (right ? (en ? "Right. " : "答对了。") : (en ? "Not this one. " : "这句不对。"))
      + `<b>${q.title}</b>${q.by ? (en ? " · " : " · ") + q.by : ""}`
      + `<span class="qv-full">${full.length > 160 ? full.slice(0, 160) + "…" : full}</span>`;
    $("#quiz-result").classList.remove("is-hidden");
    $("#quiz-score").textContent = en ? `Score ${quiz.score}` : `得分 ${quiz.score}`;
    const btn = $("#quiz-next");
    btn.textContent = quiz.i + 1 >= QUIZ_N ? (en ? "Finish" : "看结果") : (en ? "Next" : "下一题");
  }

  function quizRound() {
    quiz.answered = false;
    const f = quiz.order[quiz.i];
    quiz.target = f;
    $("#quiz-step").textContent = LANG !== "zh" ? `Q ${quiz.i + 1} / ${QUIZ_N}` : `第 ${quiz.i + 1} / ${QUIZ_N} 题`;
    $("#quiz-score").textContent = LANG !== "zh" ? `Score ${quiz.score}` : `得分 ${quiz.score}`;
    $("#quiz-prompt").innerHTML = (LANG !== "zh" ? "Find on the map: " : "在地图上找出：") + `<em>${regionName(f)}</em>`;
    const res = $("#quiz-result"); if (res) res.classList.add("is-hidden");
    const g = $("#gl-quiz");
    if (g) g.querySelectorAll("path").forEach(p => { p.setAttribute("fill-opacity", "0"); p.setAttribute("stroke", "none"); });
  }

  function quizAnswer(key) {
    if (!quiz.on || quiz.answered) return;
    quiz.answered = true;
    const g = $("#gl-quiz");
    const targetKey = quiz.target.properties.key;
    const ok = key === targetKey;
    if (ok) quiz.score += 1;
    const mark = (k, color, op) => {
      const el = g && g.querySelector(`path[data-key="${k}"]`);
      if (el) { el.setAttribute("fill", color); el.setAttribute("fill-opacity", op); el.setAttribute("stroke", color); el.setAttribute("stroke-width", "1.4"); }
    };
    mark(targetKey, ok ? "#3f6d3a" : "#175d8c", ok ? "0.46" : "0.52");
    if (!ok && g) {
      // 答错时在正确处立一面小旗，别只靠一层淡蓝
      const el = g.querySelector(`path[data-key="${targetKey}"]`);
      if (el) el.setAttribute("stroke-width", "2.2");
      const c = regionCentroid(quiz.target);
      const tx = proj.x(c[0]), ty = proj.y(c[1]);
      const t = document.createElementNS(NS, "text");
      t.setAttribute("x", tx.toFixed(1)); t.setAttribute("y", ty.toFixed(1));
      t.setAttribute("text-anchor", "middle"); t.setAttribute("dominant-baseline", "middle");
      t.setAttribute("font-size", "12.5"); t.setAttribute("font-weight", "700");
      t.setAttribute("fill", "#fffdf6");
      t.setAttribute("stroke", "#123f60"); t.setAttribute("stroke-width", "3.2"); t.setAttribute("paint-order", "stroke");
      t.textContent = LANG !== "zh" ? "ANSWER" : "此处";
      g.appendChild(t);
    }
    let verdict;
    if (ok) {
      verdict = LANG !== "zh" ? `Right — that is ${regionName(quiz.target)}.` : `答对了，这里是${regionName(quiz.target)}。`;
    } else {
      const picked = REGIONS.features.find(f => f.properties.key === key);
      const pickedName = picked ? regionName(picked) : (LANG !== "zh" ? "another region" : "另一处");
      mark(key, "#a8402c", "0.36");
      const a = regionCentroid(picked || quiz.target), b = regionCentroid(quiz.target);
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? (LANG !== "zh" ? "east" : "东边") : (LANG !== "zh" ? "west" : "西边"))
                                            : (dy > 0 ? (LANG !== "zh" ? "north" : "北边") : (LANG !== "zh" ? "south" : "南边"));
      verdict = LANG !== "zh"
        ? `That is ${pickedName}. ${regionName(quiz.target)} lies to the ${dir}, marked in blue.`
        : `这里是${pickedName}。${regionName(quiz.target)}在${dir}，已用蓝色标出。`;
    }
    $("#quiz-verdict").textContent = verdict;
    $("#quiz-result").classList.remove("is-hidden");
    $("#quiz-score").textContent = LANG !== "zh" ? `Score ${quiz.score}` : `得分 ${quiz.score}`;
    const btn = $("#quiz-next");
    btn.textContent = quiz.i + 1 >= QUIZ_N ? (LANG !== "zh" ? "Finish" : "看结果") : (LANG !== "zh" ? "Next" : "下一题");
  }

  function quizNext() {
    if (!quiz.answered) return;
    if (quiz.i + 1 >= QUIZ_N) { quizFinish(); return; }
    quiz.i += 1;
    if (quiz.mode === "order") quizOrderRound();
    else if (quiz.mode === "poem") quizPoemRound();
    else quizRound();
  }

  function quizFinish() {
    const n = quiz.score;
    const isPoem = quiz.mode === "poem";
    const txt = LANG !== "zh"
      ? (n >= (isPoem ? 7 : quiz.mode === "order" ? 26 : 7) ? "Excellent — you read this map well." : n >= (isPoem ? 4 : quiz.mode === "order" ? 16 : 4) ? "Not bad. Try another round?" : "Keep going; the regions will settle in.")
      : (n >= (isPoem ? 7 : quiz.mode === "order" ? 26 : 7) ? (isPoem ? "记得这些句子，读得够细。" : "很准，这张图你已经读熟了。") : n >= (isPoem ? 4 : quiz.mode === "order" ? 16 : 4) ? "还不错，再来一轮？" : "多看两轮就熟了。");
    const denom = quiz.mode === "order" ? QUIZ_N * 4 : QUIZ_N;
    $("#quiz-prompt").innerHTML = (LANG !== "zh" ? `Score ${n} / ${denom}. ` : `得分 ${n} / ${denom}。`) + txt;
    $("#quiz-order")?.classList.add("is-hidden");
    const res = $("#quiz-result");
    res.classList.remove("is-hidden");
    $("#quiz-verdict").textContent = "";
    const btn = $("#quiz-next");
    btn.textContent = LANG !== "zh" ? "Play again" : "再来一轮";
    btn.dataset.again = "1";
  }

  function quizClose() {
    quiz.on = false;
    $("#quiz-order")?.classList.add("is-hidden");
    $("#challenge-card").classList.add("is-hidden");
    const g = $("#gl-quiz"); if (g) { g.innerHTML = ""; g.style.pointerEvents = "none"; }
    const lg = $("#legend"); if (lg) { lg.classList.remove("is-collapsed"); lg.style.display = ""; }
  }

  let quizDown = null;
  function bindQuiz() {
    const card = $("#challenge-card");
    if (!card) return;
    document.addEventListener("pointerdown", e => { quizDown = [e.clientX, e.clientY]; }, true);
    document.addEventListener("click", e => {
      if (!quiz.on || quiz.answered || quiz.mode !== "find") return;
      if (e.target.closest && e.target.closest("#challenge-card")) return;
      if (quizDown && (Math.abs(e.clientX - quizDown[0]) > 6 || Math.abs(e.clientY - quizDown[1]) > 6)) return;
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const p = el && el.closest && el.closest("[data-key]");
      if (p) quizAnswer(p.getAttribute("data-key"));
    }, true);
    document.querySelectorAll("[data-quiz-mode]").forEach(chip => {
      chip.addEventListener("click", () => {
        const m = chip.dataset.quizMode;
        if (quiz.mode === m) { if (!quiz.on) quizStart(); return; }
        quiz.mode = m;
        document.querySelectorAll("[data-quiz-mode]").forEach(c => c.classList.toggle("is-on", c === chip));
        $("#quiz-order")?.classList.add("is-hidden");
        quizStart();
      });
    });
    $("#quiz-close").addEventListener("click", quizClose);
    $("#quiz-next").addEventListener("click", () => {
      const btn = $("#quiz-next");
      if (btn.dataset.again === "1") { btn.dataset.again = ""; quizStart(); return; }
      quizNext();
    });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && quiz.on) quizClose(); });
    window.bharatQuiz = quizStart;
    window.bharatQuizState = quiz;
  }


  /* ---------------- 坐标换算（transform.x/y 为 CSS 像素，k 为缩放） ---------------- */
  // #atlas 用 preserveAspectRatio="xMidYMid meet"，viewBox 比与元素比不一致时内容居中留白。
  // 所有「图坐标 → 屏幕」换算必须按 meet 规则算 s 与 ox/oy，否则竖屏会整体偏。
  function viewGeom() {
    const svg = $("#atlas");
    const vb = svg.viewBox.baseVal;
    const W = svg.clientWidth || 1, H = svg.clientHeight || 1;
    const s = Math.min(W / (vb.width || 1), H / (vb.height || 1));
    const ox = (W - vb.width * s) / 2, oy = (H - vb.height * s) / 2;
    const r = ($("#svg-stage-wrap") || svg).getBoundingClientRect();
    return { svg, vb, W, H, s, ox, oy, r };
  }
  function vbBox() {
    const g = viewGeom();
    return { r: g.r, vb: g.vb, sc: g.s, ox: g.ox, oy: g.oy, W: g.W, H: g.H };
  }
  function screenToMap(clientX, clientY) {
    const { r, vb, sc, ox, oy } = vbBox();
    const px = ((clientX - r.left) - transform.x) / (transform.k * sc) - ox / sc;
    const py = ((clientY - r.top) - transform.y) / (transform.k * sc) - oy / sc;
    return [px + vb.x, py + vb.y];
  }
  function mapToScreen(mx, my) {
    const { r, vb, sc, ox, oy } = vbBox();
    return {
      x: r.left + (ox + (mx - vb.x) * sc) * transform.k + transform.x,
      y: r.top + (oy + (my - vb.y) * sc) * transform.k + transform.y
    };
  }

  /* ---------------- 点地溯源 · 大区沿革 ---------------- */
  let geneKey = null;
  let geneMode = false;

  function clientToLonLat(clientX, clientY) {
    const m = screenToMap(clientX, clientY);
    return proj.inv(m[0], m[1]);
  }

  let REGION_SEEDS = null;
  function regionSeeds() {
    if (REGION_SEEDS) return REGION_SEEDS;
    REGION_SEEDS = [];
    (REGIONS.features || []).forEach(f => {
      const g = f.geometry;
      const ring = g.type === "Polygon" ? g.coordinates[0] : (g.coordinates[0] || [])[0] || [];
      let sx = 0, sy = 0, n = 0;
      for (let i = 0; i < ring.length; i += 1) { sx += ring[i][0]; sy += ring[i][1]; n++; }
      if (n) REGION_SEEDS.push({ key: f.properties.key, x: sx / n, y: sy / n });
    });
    return REGION_SEEDS;
  }

  function regionAt(lon, lat) {
    if (!REGIONS || !REGIONS.features) return null;
    for (let i = 0; i < REGIONS.features.length; i++) {
      const f = REGIONS.features[i];
      if (pointInGeom(lon, lat, f.geometry)) return f.properties;
    }
    // 大区之间偶有极窄缝隙（GADM 归并所致）：落在陆地但未命中多边形时，取最近大区
    if (LAND && pointInGeom(lon, lat, LAND.geometry)) {
      let best = null, bd = 1e9;
      regionSeeds().forEach(s => {
        const d = (s.x - lon) * (s.x - lon) + (s.y - lat) * (s.y - lat) * 1.2;
        if (d < bd) { bd = d; best = s; }
      });
      if (best) {
        const f = REGIONS.features.find(x => x.properties.key === best.key);
        return f ? f.properties : null;
      }
    }
    return null;
  }

  function genePlaceholder() {
    $("#gen-title").textContent = LANG !== "zh" ? "Click the map" : "点地图任一地";
    $("#gen-sub").textContent = LANG !== "zh" ? "Click anywhere on the map" : "点地图上任一处，看它历代归谁";
    $("#gen-list").innerHTML = "";
    $("#gen-foot").textContent = LANG !== "zh" ? "The 51 regions are the units this atlas is built from" : "五十一大区为这张图的最小单元";
  }

  function yearSpan(a, b) {
    const f = v => LANG !== "zh" ? (v < 0 ? `${-v} BCE` : `${v} CE`) : (v < 0 ? `前${-v}` : `${v}`);
    return `${f(a)}–${f(b)}`;
  }

  function syncGeneCurrent() {
    const ul = $("#gen-list");
    if (!ul || !geneKey) return;
    const cs = curStage && curStage.id;
    ul.querySelectorAll("li").forEach(li => li.classList.toggle("is-current", li.dataset.stage === cs));
  }

  function renderGenealogy(key) {
    if (!GENE || !GENE[key]) return;
    geneKey = key;
    const rec = GENE[key];
    const card = $("#genealogy-card");
    $("#gen-title").textContent = LANG !== "zh" ? (rec.en || rec.zh) : (rec.zh || rec.en);
    const filled = rec.eras.filter(e => e.p && e.p.length).length;
    $("#gen-sub").textContent = LANG !== "zh"
      ? `${filled} of ${rec.eras.length} eras on record`
      : `${rec.eras.length} 断代中 ${filled} 代有归属`;
    const ul = $("#gen-list");
    ul.innerHTML = "";
    rec.eras.forEach(e => {
      const li = document.createElement("li");
      li.dataset.stage = e.id;
      if (curStage && e.id === curStage.id) li.classList.add("is-current");
      const has = e.p && e.p.length;
      const val = has
        ? e.p.map(x => (LANG !== "zh" ? (x.en || x.zh) : (x.zh || x.en))).join('<span class="chain">›</span>')
        : (LANG !== "zh" ? "not on this map" : "未入图");
      li.innerHTML = `<span class="t-era">${LANG !== "zh" ? e.en : e.zh}<span>${yearSpan(e.from, e.to)}</span></span>`
        + `<span class="t-val${has ? "" : " is-empty"}">${val}</span>`;
      li.addEventListener("click", () => {
        const st = DATA.stages.find(x => x.id === e.id);
        if (st && st.frames.length) gotoFrame(st.frames[0].id);
      });
      ul.appendChild(li);
    });
    $("#gen-foot").textContent = LANG !== "zh" ? "Click a row to jump to that era" : "点一行，跳到该断代的第一帧";
    card.classList.remove("is-hidden");
  }

  function geneClose() {
    geneMode = false;
    document.body.classList.remove("is-gene-mode");
    const card = $("#genealogy-card");
    if (card) card.classList.add("is-hidden");
  }

  let geneDown = null;
  function bindGenealogy() {
    const card = $("#genealogy-card");
    if (!card) return;
    const openMode = () => {
      geneMode = true;
      const pop = $("#more-popover");
      if (pop) pop.classList.add("is-hidden");
      const btn = $("#btn-about");
      if (btn) btn.setAttribute("aria-expanded", "false");
      card.classList.remove("is-hidden");
      document.body.classList.add("is-gene-mode");
      if (!geneKey) genePlaceholder();
    };
    document.querySelectorAll("[data-open-gene]").forEach(b => b.addEventListener("click", openMode));
    const close = $("#gen-close");
    if (close) close.addEventListener("click", geneClose);
    document.addEventListener("pointerdown", e => { geneDown = [e.clientX, e.clientY]; }, true);
    document.addEventListener("click", e => {
      if (!geneMode) return;
      if (!e.target.closest) return;
      if (e.target.closest("#genealogy-card")) return;
      if (e.target.closest("header") || e.target.closest("#legend") || e.target.closest("#map-search-box")
        || e.target.closest("#challenge-card") || e.target.closest("#promo-pill") || e.target.closest(".sheet")) return;
      if (geneDown && (Math.abs(e.clientX - geneDown[0]) > 6 || Math.abs(e.clientY - geneDown[1]) > 6)) return;
      const ll = clientToLonLat(e.clientX, e.clientY);
      const p = regionAt(ll[0], ll[1]);
      if (!p) return;
      renderGenealogy(p.key);
    }, true);
    document.addEventListener("keydown", e => { if (e.key === "Escape" && geneMode) geneClose(); });
    window.bharatGenealogy = renderGenealogy;
    window.bharatLonLatToClient = (lon, lat) => mapToScreen(proj.x(lon), proj.y(lat));
    window.bharatGeneState = () => ({ on: geneMode, key: geneKey });
    window.bharatGeneProbe = (x, y) => { const ll = clientToLonLat(x, y); const p = regionAt(ll[0], ll[1]); return { lon: ll[0], lat: ll[1], key: p && p.key }; };
  }

  const SRC_DOC = {
    zh: `<h3>行政底图</h3>
      <p>GADM 4.1（印度到县，巴基斯坦、孟加拉、尼泊尔、不丹、斯里兰卡、缅甸到省），经 shapely 归并、简化后切成五十一历史大区。</p>
      <h3>地形</h3>
      <p>Mapzen Terrarium 高程瓦片，北大西洋公约组织竖直基准；晕渲按 315° 方位、45° 高度角重算。</p>
      <h3>河川与海岸</h3>
      <p>Natural Earth 1:10m 河流中心线，按干流／支流分级取粗细；海岸线取自大区并集。</p>
      <h3>年代与事件</h3>
      <p>《政事论》《大唐西域记》《摩奴法论》、剑桥印度史各卷，以及维基百科各国年表交叉校订；有争议的年代取通行说法。</p>
      <h3>须留意</h3>
      <p>古代王朝无现代国界，色块表示势力所及，不表示控制强度；河间、丛林、边地多为羁縻或朝贡。近现代帧的土邦与英属省亦按大区归并，仅作示意。</p>`,
    en: `<h3>Base boundaries</h3>
      <p>GADM 4.1 (India to district level; Pakistan, Bangladesh, Nepal, Bhutan, Sri Lanka and Myanmar to province), merged and simplified, then cut into 51 historical regions.</p>
      <h3>Terrain</h3>
      <p>Mapzen Terrarium elevation tiles; hillshade recomputed at azimuth 315° and altitude 45°.</p>
      <h3>Rivers and coast</h3>
      <p>Natural Earth 1:10m river centrelines, weighted by stream order; coastline taken from the merged regions.</p>
      <h3>Dates and events</h3>
      <p>Arthashastra, the Great Tang Records, the Laws of Manu, the Cambridge History of India and Wikipedia chronologies, cross-checked; contested dates follow the common reading.</p>
      <h3>Caveat</h3>
      <p>Premodern realms had no modern borders. Colours show spheres of power, not the strength of control; riverine, forest and frontier tracts were often tributary at best. Princely states and British provinces in the modern frames are merged by region and shown for indication only.</p>`
  };

  function bindLoreSheet() {
    const sh = $("#lore-sheet");
    if (!sh) return;
    const c = sh.querySelector("[data-lore-close]");
    if (c) c.addEventListener("click", loreClose);
    sh.addEventListener("click", e => { if (e.target === sh) loreClose(); });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && sh.classList.contains("on")) loreClose(); });
  }

  function bindSrcSheet() {
    const sheet = $("#src-sheet");
    const trigger = $("#p-src");
    if (!sheet || !trigger) return;
    const fill = () => {
      const ttl = $("#src-title"), body = $("#src-body");
      if (ttl) ttl.textContent = LANG !== "zh" ? "Sources" : "资料来源";
      if (body) body.innerHTML = SRC_DOC[LANG] || SRC_DOC.zh;
    };
    trigger.style.cursor = "pointer";
    trigger.addEventListener("click", () => { fill(); sheet.classList.add("on"); });
    sheet.addEventListener("click", e => {
      if (e.target === sheet || e.target.closest("[data-src-close]")) sheet.classList.remove("on");
    });
    document.addEventListener("keydown", e => { if (e.key === "Escape") sheet.classList.remove("on"); });
  }

  function bindPromo() {
    const pill = $("#promo-pill");
    if (!pill) return;
    if (localStorage.getItem("bharat_promo_off") === "1") pill.classList.add("is-gone");
    const close = $("#promo-close");
    if (close) close.addEventListener("click", () => { pill.classList.add("is-gone"); localStorage.setItem("bharat_promo_off", "1"); });
    document.querySelectorAll("[data-promo]").forEach(btn => btn.addEventListener("click", () => {
      const k = btn.dataset.promo;
      if (k === "first") gotoFrame("f_harappa_2600");
      else if (k === "find") { const si = $("#search-input"); if (si) { si.focus(); si.select(); } }
      else if (k === "quiz") quizStart();
      else if (k === "random") {
        const ids = [];
        (DATA ? DATA.stages : []).forEach(st => st.frames.forEach(f => ids.push(f.id)));
        if (ids.length) gotoFrame(ids[Math.floor(Math.random() * ids.length)]);
      }
    }));
  }

  let pendingFigure = null;
  function renderFigures(st) {
    const ul = $("#p-figures");
    if (!ul) return;
    ul.innerHTML = "";
    const list = PERSONS.filter(p => p.s === st.id);
    if (list.length) {
      list.slice().sort((a, b) => (a.y[0] || 0) - (b.y[0] || 0)).forEach(p => {
        const li = document.createElement("li");
        li.className = "fig-rich";
        const nm = LANG !== "zh" ? (p.en || p.zh) : p.zh;
        const role = (p.role || "") + (p.anon ? (LANG !== "zh" ? " · unnamed" : " · 佚名") : "");
        const note = (LANG !== "zh" ? (p.note_en || p.en_note || "") : p.note) || "";
        const span = p.y && p.y[0] != null ? `${fmtYear(p.y[0])}` : "";
        const nB = (PBIO[p.zh] || []).length;
        li.innerHTML = `<b>${span}</b><span class="fig-txt"><span class="fig-name">${nm}<i class="fig-role">${role}</i></span><em class="fig-note">${note}</em></span>`
          + (nB ? `<span class="fig-trail">${nB}</span>` : "");
        li.title = LANG !== "zh" ? "Open the full notice" : "展开小传";
        li.addEventListener("click", () => openLore("person", p));
        ul.appendChild(li);
      });
      const sec0 = $("#figure-section");
      if (sec0) sec0.style.display = "";
      return;
    }
    // 无人物志时的旧数据兜底
    const legacy = (FIGURES && FIGURES[st.id]) || [];
    legacy.forEach(f => {
      const li = document.createElement("li");
      const nm = LANG !== "zh" ? (f.en || f.name) : f.name;
      const nt = LANG !== "zh" ? (f.note_en || f.en_note || f.note) : f.note;
      li.innerHTML = `<b>${fmtYear(f.y)}</b><span class="fig-txt"><span class="fig-name">${nm}</span><em>${nt}</em></span>`;
      li.addEventListener("click", () => jumpToYear(f.y));
      ul.appendChild(li);
    });
    const sec = $("#figure-section");
    if (sec) sec.style.display = legacy.length ? "" : "none";
  }

  function jumpToYear(y) {
    if (!frameOrder.length) computeFrameOrder();
    let t = frameOrder[0];
    frameOrder.forEach(it => { if (Math.abs(it.frame.year - y) < Math.abs(t.frame.year - y)) t = it; });
    if (t && t.frame.id !== curFrame) gotoFrame(t.frame.id);
  }

  /* ---------------- 文献引文 ---------------- */
  function renderQuotes(st) {
    const ul = $("#p-quotes");
    if (!ul) return;
    ul.innerHTML = "";
    const list = QUOTES.filter(q => q.s === st.id);
    const sec = $("#quote-section");
    if (sec) sec.style.display = list.length ? "" : "none";
    const bookOf = q => {
      const m = /《([^》]+)》/.exec(q.src || "");
      return m ? m[1] : (q.src || "");
    };
    const seen = new Set();
    const pick = [];
    for (const q of list) {
      if (pick.length >= 6) break;
      const b = bookOf(q);
      if (seen.has(b)) continue;
      seen.add(b); pick.push(q);
    }
    for (const q of list) {
      if (pick.length >= 6) break;
      if (!pick.includes(q)) pick.push(q);
    }
    pick.forEach(q => {
      const li = document.createElement("li");
      const txt = LANG !== "zh" ? q.en : q.zh;
      li.innerHTML = `<span class="q-txt">${txt}</span><em class="q-src">${q.src}</em>`;
      li.addEventListener("click", () => openLore("quote", q));
      ul.appendChild(li);
    });
    if (list.length > 6) {
      const more = document.createElement("li");
      more.className = "q-more";
      more.innerHTML = `<button type="button" class="tr-site">${LANG !== "zh" ? "All " + list.length + " passages" : "读全部 " + list.length + " 条"}</button>`;
      more.querySelector("button").addEventListener("click", () => openLore("quotelist", { list, st }));
      ul.appendChild(more);
    }
  }

  /* 跳去「江山时序」，带上同年份（原站支持 ?year=<公元年，负数公元前>） */
  const JIANGSHAN_BASE = "https://jiangshan-map-epp.pages.dev/";
  function jiangshanUrl(y) {
    const n = Math.round(Number(y));
    return JIANGSHAN_BASE + "?year=" + (isFinite(n) ? n : 0);
  }
  function openJiangshan(y) {
    window.open(jiangshanUrl(y), "_blank", "noopener");
  }

  function renderWorld(st) {
    const ul = $("#p-world");
    if (!ul) return;
    ul.innerHTML = "";
    const list = (WORLD[st.id] || []).slice().sort((a, b) => a.y - b.y);
    const sec = $("#world-section");
    if (sec) sec.style.display = list.length ? "" : "none";
    const en = LANG !== "zh";
    const ch = CHINAERA[st.id];
    if (ch) {
      const head = document.createElement("li");
      head.className = "wd-china";
      const yy = (st && st.from != null) ? st.from : 0;
      head.title = en ? "Open the China map at this year" : "在江山时序上看这一年";
      head.addEventListener("click", ev => {
        if (ev.target.closest(".wd-more")) { openLore("chinalist", { st }); return; }
        openJiangshan(yy);
      });
      head.innerHTML = `<b>${en ? "China, same centuries" : "同期唐土"}<span class="wd-ext">↗</span></b><i class="wd-where">${en ? (ch.dyn_en || ch.dyn) : ch.dyn} · ${en ? (ch.span_en || ch.span) : ch.span}</i><span>${ch.items.map(x => (en ? x.text_en : x.text)).join("；")}</span><button type="button" class="wd-more">${en ? "all fourteen ages" : "十四代全表"}</button>`;
      ul.appendChild(head);
    }
    list.forEach(it => {
      const li = document.createElement("li");
      li.innerHTML = `<b>${fmtYear(it.y)}</b><i class="wd-where">${it.where}</i><span>${en ? it.text_en : it.text}</span>`;
      ul.appendChild(li);
    });
  }

  /* ---------------- 志书浮层 ---------------- */
  function loreClose() {
    const sh = $("#lore-sheet");
    if (sh) sh.classList.remove("on");
  }
  function openLore(kind, o) {
    const sh = $("#lore-sheet"), body = $("#lore-body");
    if (!sh || !body) return;
    const en = LANG !== "zh";
    let h = "";
    if (kind === "chinalist") {
      const stages = (DATA.stages || []).filter(x => CHINAERA[x.id]);
      const focusStage = o && o.st ? o.st : null;
      const focus = focusStage ? focusStage.id : null;
      const rows = stages.map(st => {
        const ch = CHINAERA[st.id];
        const its = (ch.items || []).slice().sort((a, b) => a.y - b.y);
        return `<div class="chead${st.id === focus ? " is-now" : ""}"><b>${en ? (ch.dyn_en || ch.dyn) : ch.dyn}</b><i>${en ? (ch.span_en || ch.span) : ch.span}</i>${st.id === focus ? `<em class="chead-now">${en ? "this age" : "此代"}</em>` : ""}</div>
          <ul class="lore-list clist">` + its.map(it => `<li class="cjump" data-jy="${it.y}" title="${en ? "Open the China map at " : "在江山时序上看 "}${fmtYear(it.y)}"><b>${fmtYear(it.y)}</b><span>${en ? (it.text_en || it.text) : it.text}</span><i class="cjump-ext">↗</i></li>`).join("") + `</ul>`;
      }).join("");
      h = `<div class="lore-kicker">${en ? "China · parallel record" : "同年中国 · 对照"}</div>
        <h2>${en ? "China, century by century" : "同期中国"}</h2>
        <p class="lore-lead">${en ? "What was being written, built and fought over in China while each age of India ran its course. Tap any year to open the China map at that same year." : "印度每一断代前后，中国正在发生的事。点任一行，即在「江山时序」上打开同年地图。"}</p>
        <div class="lore-acts"><button type="button" data-jy="${(focusStage && focusStage.from != null) ? focusStage.from : 0}" class="cje-sheet">${en ? "Open this year in the China atlas ↗" : "在江山时序上打开这一年 ↗"}</button></div>
        ${rows}`;
    } else if (kind === "person") {
      const span = o.y && o.y[0] != null ? fmtSpan(o.y[0], o.y[1]) : "";
      const al = (o.alias || []).filter(Boolean).join(" · ");
      const st = (DATA.stages || []).find(x => x.id === o.s);
      // 关联史事：同断代内，事件文本或地点与该人物有关
      const rel = [];
      if (st) {
        const keys = [o.zh, o.en, o.site].filter(Boolean);
        (st.events || []).forEach(ev => {
          const hay = (ev.text || "") + " " + (ev.site || "") + " " + (ev.text_en || "");
          if (keys.some(k => k && hay.includes(k))) rel.push(ev);
        });
      }
      // 同代人物：同一断代，按年代就近
      const peers = PERSONS.filter(x => x.s === o.s && x !== o && Math.abs((x.y[0] || 0) - (o.y[0] || 0)) <= 160)
        .sort((a, b) => Math.abs((a.y[0] || 0) - (o.y[0] || 0)) - Math.abs((b.y[0] || 0) - (o.y[0] || 0)))
        .slice(0, 4);
      const gazHit = o.site ? GAZ.find(gp => (gp.zh && o.site.includes(gp.zh)) || (o.site && gp.modern && gp.modern.includes(o.site))) : null;
      h = `<div class="lore-kicker">${en ? "Person" : "人物志"}${o.role ? " · " + o.role : ""}</div>
        <h2>${en ? (o.en || o.zh) : o.zh}</h2>
        <div class="lore-meta">${span}${o.site ? " · " + o.site : ""}${al ? " · " + al : ""}${o.anon ? (en ? " · unnamed, known from the record" : " · 名佚，据实物或铭文见") : ""}</div>
        <p class="lore-lead">${en ? (o.note_en || "") : (o.note || "")}</p>
        ${(PBIO[o.zh] || []).length ? `<h3 class="lore-sub">${en ? "Life" : "行迹"}<span class="lore-count">${PBIO[o.zh].length}</span></h3>
          <ol class="lore-trail">${PBIO[o.zh].slice().sort((x, y) => x.y - y.y).map(b => `<li>
            <b>${fmtYear(b.y)}</b>
            <span class="tr-body"><em>${en && b.hz_en ? b.hz_en : b.hz}</em>${en && b.tz_en ? b.tz_en : b.tz}</span>
            ${b.site ? `<button type="button" class="tr-site" data-lore-go="${b.lon},${b.lat}">${b.site}</button>` : ""}
          </li>`).join("")}</ol>` : ""}
        ${rel.length ? `<h3 class="lore-sub">${en ? "Related events" : "关联史事"}</h3><ul class="lore-list">${rel.slice(0, 4).map(ev => `<li><b>${fmtYear(ev.year)}</b>${en && ev.text_en ? ev.text_en : ev.text}<i>${en && ev.site_en ? ev.site_en : ev.site || ""}</i></li>`).join("")}</ul>` : ""}
        ${peers.length ? `<h3 class="lore-sub">${en ? "Contemporaries" : "同代人物"}</h3><div class="lore-chips">${peers.map(pp => `<button type="button" class="lore-chip" data-lore-peer="${pp.zh}">${en ? (pp.en || pp.zh) : pp.zh}</button>`).join("")}</div>` : ""}
        <div class="lore-acts">
          <button type="button" data-lore-year="${o.y ? o.y[0] : ""}">${en ? "Go to this year" : "跳到这一年"}</button>
          ${gazHit ? `<button type="button" data-lore-place="${gazHit.zh}">${en ? "Place note" : "地名志"}</button>` : ""}
        </div>`;
    } else if (kind === "polity") {
      const m = (DATA.polity_meta || {})[o.id] || {};
      const pn = POLNOTES[o.id] || {};
      h = `<div class="lore-kicker">${en ? "Polity" : "政权志"}</div>
        <h2>${en ? (m.en || o.en) : (m.zh || o.zh)}</h2>
        <div class="lore-meta">${m.cap ? (en ? m.capEn : m.cap) + " · " : ""}${pn.from != null ? fmtSpan(pn.from, pn.to) : ""}</div>
        <p class="lore-lead">${en ? (pn.note_en || "") : (pn.note || "")}</p>` +
        ((pn.more && pn.more.length) ? `<dl class="pol-sect">${pn.more.map(x => `<dt>${en ? x.en : x.zh}</dt><dd>${en ? (x.text_en || x.text) : x.text}</dd>`).join("")}</dl>` : "");
      const tr = (POLTRACK[o.id] && POLTRACK[o.id].rows) || [];
      if (tr.length > 1) {
        const first = tr[0], last = tr[tr.length - 1];
        const peak = tr.slice().sort((a, b) => b.pct - a.pct)[0];
        h += `<h3 class="lore-sub">${en ? "Through the frames" : "政权沿革"}<span class="lore-count">${tr.length}</span></h3>
          <p class="lore-lead">${en
            ? `On the map in ${tr.length} frames, ${fmtYear(first.y)} to ${fmtYear(last.y)}; widest at ${fmtYear(peak.y)}, ${peak.pct}% of the coloured area.`
            : `在本图 ${tr.length} 帧中出现，${fmtYear(first.y)} 至 ${fmtYear(last.y)}；${fmtYear(peak.y)} 时最盛，占着色面积 ${peak.pct}%。`}</p>
          <ol class="lore-trail pol-track">${tr.map(r => `<li>
            <b>${fmtYear(r.y)}</b>
            <span class="tr-body"><em>${r.pct}%</em>${r.cap ? (en ? (r.capEn || r.cap) : r.cap) : ""}</span>
            <button type="button" class="tk-go" data-lore-frame="${r.fid}">${en ? "frame" : "看这一帧"}</button>
          </li>`).join("")}</ol>`;
      }
      const sn = snapCache.get(curFrame);
      const others = sn ? (sn.polities || []).filter(q => q.id !== o.id && POLNOTES[q.id]).slice(0, 8) : [];
      if (others.length) {
        h += `<h3 class="lore-sub">${en ? "Powers of the same frame" : "同帧诸政权"}</h3>
          <div class="lore-chips">${others.map(q => `<button type="button" class="lore-chip" data-lore-polity="${q.id}">${en ? (q.en || q.zh) : q.zh}</button>`).join("")}</div>`;
      }

    } else if (kind === "regionx") {
      const key = o || "";
      const segs = (REGTRACK[key] || []).filter(x => x && x.frames && x.frames.length);
      const rf = (REGIONS.features || []).find(f => f.properties.key === key);
      const rp = (rf && rf.properties) || {};
      const owned = segs.filter(x => x.pid);
      const names = [];
      owned.forEach(x => { if (!names.includes(x.zh)) names.push(x.zh); });
      const longest = owned.slice().sort((a, b) => (b.to - b.from) - (a.to - a.from))[0];
      const first = owned[0] || segs[0], last = owned[owned.length - 1] || segs[segs.length - 1];
      h = `<div class="lore-kicker">${en ? "Region through time" : "区域沿革"}</div>
        <h2>${en ? (rp.en || key) : (rp.zh || key)}</h2>
        <div class="lore-meta">${segs.length} ${en ? "segments" : "段"} · ${names.length} ${en ? "rulers" : "个主人"}${first ? " · " + fmtYear(first.from) + " — " + fmtYear(last.to) : ""}</div>
        <p class="lore-lead">${en
          ? `Coloured differently in ${segs.length} frames; ${names.length} powers in all.${longest ? ` The longest run belongs to ${longest.en || longest.zh}, ${fmtYear(longest.from)} to ${fmtYear(longest.to)}.` : ""}`
          : `此区在图上 ${segs.length} 帧各有其主，先后属 ${names.length} 个势力。${longest ? `最久的一段属${longest.zh}，${fmtYear(longest.from)} 至 ${fmtYear(longest.to)}。` : ""}`}</p>
        ${(REGPOEMS[key] ? `<p class="lore-regpoem">${en ? REGPOEMS[key].en : REGPOEMS[key].zh}</p>` : "")}
        <ul class="lore-track">${segs.map(x => `<li>
          <b>${fmtYear(x.from)}${x.to !== x.from ? " — " + fmtYear(x.to) : ""}</b>
          <span class="tk-owner">${x.pid ? (en ? (x.en || x.zh) : x.zh) : (en ? "no colour" : "图上无主色")}</span>
          ${x.pid && x.cap ? `<em>${en ? (x.capEn || x.cap) : x.cap}</em>` : ""}
          <button type="button" class="tk-go" data-lore-frame="${x.frames[x.frames.length - 1]}">${en ? "this frame" : "看这一帧"}</button>
        </li>`).join("")}</ul>
        <p class="lore-lead" style="color:var(--text-muted);font-size:11.4px">${en
          ? "Ownership follows the colouring of this atlas, not a settled verdict; a gap means the frame leaves the region uncoloured, or it belonged to a power this atlas does not map. Overlaps under fifteen per cent are ignored."
          : "归属只据本图着色，不作史学定论；「图上无主色」表示该帧此区未着色，或属本图未列的势力。重叠不足本区一成半者不计。"}</p>`;
    } else if (kind === "templex") {
      const q = o;
      h = `<div class="lore-kicker">${en ? "Temple" : "寺塔"}${q.era ? " · " + q.era : ""}</div>
        <h2>${en ? q.en : q.zh}</h2>
        <div class="lore-meta">${fmtSpan(q.from, q.to)}</div>
        <p class="lore-lead">${en ? q.note_en : q.note}</p>
        <button type="button" class="tr-site" data-lore-go="${q.lon},${q.lat}">${en ? "Locate on map" : "在地图上定位"}</button>`;
    } else if (kind === "templelist") {
      h = `<div class="lore-kicker">${en ? "Temples & stupas" : "寺塔志"}</div>
        <h2>${en ? "Stone, brick and the long decay" : "砖石所存"}</h2>
        <div class="lore-meta">${en ? TEMPLES.length + " shrines, from Sanchi to Kandy" : TEMPLES.length + " 处，自桑奇至康提"}</div>
        <p class="lore-lead">${en
          ? "A stupa is a mound, a temple is a mountain, a mosque is a courtyard. What survives of Indian religion is mostly what was heavy enough to outlast the men who sacked it."
          : "塔是土丘，庙是山形，清真寺是院落。印度宗教存下来的，多半是重得让毁它的人也搬不动的那一部分。"}</p>
        <ul class="lore-list lore-passes">${TEMPLES.slice().sort((a, b) => a.from - b.from).map(q => `<li>
          <b>${en ? q.en : q.zh}</b><em>${fmtSpan(q.from, q.to)} · ${q.era}</em>
          <span class="ps-note">${en ? q.note_en : q.note}</span>
          <button type="button" class="tr-site" data-lore-go="${q.lon},${q.lat}">${en ? "Locate" : "定位"}</button>
        </li>`).join("")}</ul>`;
    } else if (kind === "fortx") {
      const q = o;
      h = `<div class="lore-kicker">${en ? "Fort" : "城堡"}${q.era ? " · " + q.era : ""}</div>
        <h2>${en ? q.en : q.zh}</h2>
        <div class="lore-meta">${fmtSpan(q.from, q.to)}</div>
        <p class="lore-lead">${en ? q.note_en : q.note}</p>
        <button type="button" class="tr-site" data-lore-go="${q.lon},${q.lat}">${en ? "Locate on map" : "在地图上定位"}</button>`;
    } else if (kind === "fortlist") {
      h = `<div class="lore-kicker">${en ? "Forts" : "城堡志"}</div>
        <h2>${en ? "Where the plateau ends" : "据险者"}</h2>
        <div class="lore-meta">${en ? FORTS.length + " strongholds, from Chittor to Lahore" : FORTS.length + " 座，自奇托尔至拉合尔"}</div>
        <p class="lore-lead">${en
          ? "Almost every fort on this list sits where a plateau breaks or a pass opens. The wall is secondary; the site chose the war."
          : "这些堡几乎都压在高原断口或山口上。墙是后话，位置先定了仗怎么打。"}</p>
        <ul class="lore-list lore-passes">${FORTS.slice().sort((a, b) => a.from - b.from).map(q => `<li>
          <b>${en ? q.en : q.zh}</b><em>${fmtSpan(q.from, q.to)} · ${q.era}</em>
          <span class="ps-note">${en ? q.note_en : q.note}</span>
          <button type="button" class="tr-site" data-lore-go="${q.lon},${q.lat}">${en ? "Locate" : "定位"}</button>
        </li>`).join("")}</ul>`;
    } else if (kind === "portx") {
      const q = o;
      h = `<div class="lore-kicker">${en ? "Port" : "海港"}</div>
        <h2>${en ? q.en : q.zh}</h2>
        <div class="lore-meta">${fmtSpan(q.from, q.to)}${q.era ? " · " + q.era : ""}</div>
        <p class="lore-lead">${en ? q.note_en : q.note}</p>
        <button type="button" class="tr-site" data-lore-go="${q.lon},${q.lat}">${en ? "Locate on map" : "在地图上定位"}</button>`;
    } else if (kind === "portlist") {
      h = `<div class="lore-kicker">${en ? "Ports" : "海港志"}</div>
        <h2>${en ? "The doors to the sea" : "向海之门"}</h2>
        <div class="lore-meta">${en ? PORTS.length + " harbours, from Lothal to Tuticorin" : PORTS.length + " 处港口，自罗塔尔至图蒂科林"}</div>
        <p class="lore-lead">${en
          ? "Rome paid for pepper at Muziris, China came for it at Calicut, and the Company took Bengal through Hughli. Every change of power on this map shows first at a quay."
          : "罗马在穆吉里斯付胡椒的钱，中国在卡利卡特来买，公司由胡格利取孟加拉。图上每一次易主，最先动的都是码头。"}</p>
        <ul class="lore-list lore-passes">${PORTS.slice().sort((a, b) => a.from - b.from).map(q => `<li>
          <b>${en ? q.en : q.zh}</b><em>${fmtSpan(q.from, q.to)} · ${q.era}</em>
          <span class="ps-note">${en ? q.note_en : q.note}</span>
          <button type="button" class="tr-site" data-lore-go="${q.lon},${q.lat}">${en ? "Locate" : "定位"}</button>
        </li>`).join("")}</ul>`;
    } else if (kind === "battlex") {
      const q = o;
      h = `<div class="lore-kicker">${en ? "Battle" : "战役"} · ${fmtYear(q.y)}</div>
        <h2>${en ? q.site : q.zh}</h2>
        <div class="lore-meta">${q.sides}</div>
        <p class="lore-lead">${en ? q.note_en : q.note}</p>
        <button type="button" class="tr-site" data-lore-go="${q.lon},${q.lat}">${en ? "Locate on map" : "在地图上定位"}</button>`;
    } else if (kind === "battlelist") {
      h = `<div class="lore-kicker">${en ? "Battles" : "战役志"}</div>
        <h2>${en ? "Twenty fields that moved the map" : "改图之阵"}</h2>
        <div class="lore-meta">${en ? BATTLES.length + " engagements, 484 BCE to 1858" : BATTLES.length + " 役，自前 484 年至 1858 年"}</div>
        <p class="lore-lead">${en
          ? "Few of these were decided by numbers. Guns, horses, river water, a bridge held or a defection at noon did the work; the colouring of this atlas changes where they changed it."
          : "这些仗少有靠人多取胜的。炮、马、河水、一座守住的桥、正午时的一次倒戈，才是分晓；本图的着色，就是跟着它们改的。"}</p>
        <ul class="lore-list lore-passes">${BATTLES.slice().sort((a, b) => a.y - b.y).map(q => `<li>
          <b>${fmtYear(q.y)} · ${q.zh}</b><em>${q.sides}</em>
          <span class="ps-note">${en ? q.note_en : q.note}</span>
          <button type="button" class="tr-site" data-lore-go="${q.lon},${q.lat}">${en ? "Locate" : "定位"}</button>
        </li>`).join("")}</ul>`;
    } else if (kind === "passx") {
      const p2 = o;
      h = `<div class="lore-kicker">${en ? "Pass" : "关隘"}</div>
        <h2>${en ? p2.en : p2.zh}</h2>
        <div class="lore-meta">${p2.alt.toLocaleString()} ${en ? "m" : "米"}${p2.era ? " · " + p2.era : ""}</div>
        <p class="lore-lead">${en ? p2.note_en : p2.note}</p>
        <button type="button" class="tr-site" data-lore-go="${p2.lon},${p2.lat}">${en ? "Locate on map" : "在地图上定位"}</button>`;
    } else if (kind === "poemx") {
      const q = o;
      h = `<div class="lore-kicker">${en ? "Poetry" : "诗文"}</div>
        <h2>${en ? q.en : q.zh}</h2>
        <div class="lore-meta">${q.by} · ${q.when}</div>
        <p class="lore-lead pm-orig" style="font-style:italic">${q.orig}</p>
        <p class="lore-lead" style="white-space:pre-line">${en ? q.text_en : q.text}</p>
        ${en ? "" : `<p class="lore-lead" style="color:var(--text-muted);font-size:11.6px">${q.note}</p>`}`;
    } else if (kind === "routelist") {
      h = `<div class="lore-kicker">${en ? "Roads" : "驿路志"}</div>
        <h2>${en ? "Fourteen roads that made the map" : "十四条路，把这幅图连起来"}</h2>
        <div class="lore-meta">${en ? ROUTES.length + " routes, from the Uttarapatha to the Assam road" : ROUTES.length + " 条，自北方大道至阿萨姆茶马道"}</div>
        <p class="lore-lead">${en
          ? "India is not one road but many: two trunk lines along the rivers, passes through the mountains, and a coasting route that took a month to a monsoon. Armies and pilgrims used the same tracks, and a route could be closed by snow for half a year."
          : "印度不是一条路，而是许多条：沿河两条干道，穿山几处隘口，沿海一条随季风走的航线。军队与香客走的是同一条道，一场雪可以把一条路封半年。"}</p>
        <ul class="lore-list lore-passes">${ROUTES.map(r => `<li>
          <b>${en ? r.en : r.zh}</b><em>${en ? r.a + " — " + r.b : r.a + " — " + r.b} · ${r.km.toLocaleString()} ${en ? "km" : "公里"}</em>
          <span class="ps-note">${en ? r.note_en : r.note}</span>
          <button type="button" class="tr-site" data-lore-go="${r.lon},${r.lat}">${en ? "Locate" : "定位"}</button>
        </li>`).join("")}</ul>`;
    } else if (kind === "routex") {
      const r = o;
      h = `<div class="lore-kicker">${en ? "Road" : "驿路"}</div>
        <h2>${en ? r.en : r.zh}</h2>
        <div class="lore-meta">${r.a} — ${r.b} · ${r.km.toLocaleString()} ${en ? "km" : "公里"}</div>
        <p class="lore-lead">${en ? r.note_en : r.note}</p>
        <button type="button" class="tr-site" data-lore-go="${r.lon},${r.lat}">${en ? "Locate on map" : "在地图上定位"}</button>`;
    } else if (kind === "revoltlist") {
      h = `<div class="lore-kicker">${en ? "Uprisings" : "民变志"}</div>
        <h2>${en ? "Twelve times the countryside moved" : "乡野动过十二次"}</h2>
        <div class="lore-meta">${en ? REVOLTS.length + " risings, 1760 to 1946" : REVOLTS.length + " 起，自一七六〇至一九四六"}</div>
        <p class="lore-lead">${en
          ? "Not the wars of kings but the movements of tenants, forest peoples and sepoys: rent, forest rights, debt and pay. Most were put down; several changed a law, and two shook a government."
          : "不是王朝的战争，而是佃农、林民与士兵的动作：为租、为林权、为债、为饷。多数被压下去，有几起改了一条法，两起动摇了政府。"}</p>
        <ul class="lore-list lore-passes">${REVOLTS.map(v => `<li>
          <b>${en ? v.en : v.zh}</b><em>${fmtSpan(v.y0, v.y1)} · ${v.place}</em>
          <span class="ps-note">${en ? v.note_en : v.note}</span>
          <span class="ps-note" style="color:#8a6a44">${en ? "Outcome: " + v.out_en : "结局：" + v.out}</span>
          <button type="button" class="tr-site" data-lore-go="${v.lon},${v.lat}">${en ? "Locate" : "定位"}</button>
        </li>`).join("")}</ul>`;
    } else if (kind === "revoltx") {
      const v = o;
      h = `<div class="lore-kicker">${en ? "Uprising" : "民变"}</div>
        <h2>${en ? v.en : v.zh}</h2>
        <div class="lore-meta">${fmtSpan(v.y0, v.y1)} · ${v.place}</div>
        <p class="lore-lead">${en ? v.note_en : v.note}</p>
        <p class="lore-lead lore-note">${en ? "Outcome: " + v.out_en : "结局：" + v.out}</p>
        <button type="button" class="tr-site" data-lore-go="${v.lon},${v.lat}">${en ? "Locate on map" : "在地图上定位"}</button>`;
    } else if (kind === "passlist") {
      h = `<div class="lore-kicker">${en ? "Mountain passes" : "关隘志"}</div>
        <h2>${en ? "The gates of the subcontinent" : "出入之门"}</h2>
        <div class="lore-meta">${en ? PASSES.length + " passes, from the Hindu Kush to the Western Ghats" : PASSES.length + " 处山口，自兴都库什至西高止"}</div>
        <p class="lore-lead">${en
          ? "India is walled by mountains and opened by a handful of gaps. Armies, pilgrims, horses and salt all moved through the same few doors, and whoever held them held the road."
          : "印度三面为山所围，只在几处裂口可通。军队、香客、马匹与盐，走的都是这同一批门；谁守住山口，谁就守住了路。"}</p>
        <ul class="lore-list lore-passes">${PASSES.slice().sort((a, b) => b.alt - a.alt).map(p2 => `<li>
          <b>${en ? p2.en : p2.zh}</b><em>${p2.alt.toLocaleString()} ${en ? "m" : "米"} · ${p2.era}</em>
          <span class="ps-note">${en ? p2.note_en : p2.note}</span>
          <button type="button" class="tr-site" data-lore-go="${p2.lon},${p2.lat}">${en ? "Locate" : "定位"}</button>
        </li>`).join("")}</ul>`;
    } else if (kind === "poemlist") {
      const langs = [...new Set(POEMS.map(q => q.lang))];
      h = `<div class="lore-kicker">${en ? "Poetry & scripture" : "诗文 · 选读"}</div>
        <h2>${en ? "From the Rigveda to the midnight of 1947" : "自吠陀至一九四七年的午夜"}</h2>
        <div class="lore-meta">${en ? POEMS.length + " passages in " + langs.length + " tongues" : POEMS.length + " 段，凡 " + langs.length + " 种语言"}</div>
        <div class="pm-filter"><button type="button" class="pm-chip on" data-lang="*">${en ? "All" : "全部"} ${POEMS.length}</button>${langs.map(l => `<button type="button" class="pm-chip" data-lang="${l}">${l} ${POEMS.filter(q => q.lang === l).length}</button>`).join("")}</div>
        <ul class="lore-list lore-poems">${POEMS.map((q, i) => `<li data-lang="${q.lang}">
          <b>${i + 1}. ${en ? q.en : q.zh}</b>
          <em>${q.by} · ${q.when}</em>
          <span class="pm-orig">${q.orig}</span>
          <span class="pm-text">${en ? q.text_en : q.text}</span>
          <span class="pm-note">${en ? "" : q.note}</span>
        </li>`).join("")}</ul>`;
    } else if (kind === "quotelist") {
      const en2 = en;
      const rows = o.list.slice().sort((a, b) => a.y - b.y);
      h = `<div class="lore-kicker">${en2 ? "Passages" : "文献"} · ${en2 ? "" : "对读"}</div>
        <h2>${en2 ? (o.st.en || o.st.zh) : o.st.zh}</h2>
        <div class="lore-meta">${fmtSpan(o.st.from, o.st.to)} · ${rows.length} ${en2 ? "passages" : "条"}</div>
        <p class="lore-lead">${en2
          ? "The same age read from its own books: the passage on the left, the reading on the right. Click a line to go to its year."
          : "同一断代，从它自己的书里读：左为文献引文，右为按语。点一行跳到那一年。"}</p>
        <ul class="lore-src">${rows.map(qq => `<li data-src-year="${qq.y}">
          <div class="sr-y">${fmtYear(qq.y)}</div>
          <div class="sr-q">${en2 ? (qq.en || qq.zh) : qq.zh}</div>
          <div class="sr-n">${qq.note ? (en2 ? (qq.note_en || "") : qq.note) : ""}</div>
          <em class="sr-src">${qq.src}</em>
        </li>`).join("")}</ul>`;
    } else if (kind === "place") {
      h = `<div class="lore-kicker">${en ? "Place" : "地名志"} · ${o.kind || ""}</div>
        <h2>${o.zh}</h2>
        <div class="lore-meta">${o.modern}${o.alias && o.alias.length ? " · " + o.alias.join(" · ") : ""}</div>
        <p class="lore-lead">${en ? o.note_en : o.note}</p>
        <div class="lore-acts"><button type="button" data-lore-go="${o.lon},${o.lat}">${en ? "Locate on map" : "在地图上定位"}</button></div>`;
    } else if (kind === "quote") {
      h = `<div class="lore-kicker">${en ? "Source" : "文献"} · ${fmtYear(qsafeYear(o.y))}</div>
        <h2 class="lore-quote">${en ? o.en : o.zh}</h2>
        <div class="lore-meta">${o.src}</div>
        <p class="lore-lead">${en ? o.zh : o.en}</p>
        ${o.note ? `<p class="lore-lead lore-note">${o.note}</p>` : ""}`;
    }
    body.innerHTML = h;
    body.querySelectorAll("[data-jy]").forEach(el => {
      el.addEventListener("click", ev => {
        ev.stopPropagation();
        openJiangshan(Number(el.getAttribute("data-jy")));
      });
    });
    if (kind === "poemlist") {
      const chips = body.querySelectorAll(".pm-chip");
      chips.forEach(ch => ch.addEventListener("click", () => {
        chips.forEach(c2 => c2.classList.toggle("on", c2 === ch));
        const want = ch.dataset.lang;
        body.querySelectorAll(".lore-poems li").forEach(li => {
          li.style.display = (want === "*" || li.dataset.lang === want) ? "" : "none";
        });
        sh.scrollTop = 0;
      }));
    }
    sh.classList.add("on");
    sh.scrollTop = 0;
    if (kind === "chinalist") {
      const cur = body.querySelector(".chead.is-now");
      const sc = sh.querySelector(".lore-card") || sh;
      if (cur) requestAnimationFrame(() => { sc.scrollTop = Math.max(0, cur.offsetTop - 64); });
    }
    body.querySelectorAll("[data-lore-peer]").forEach(btn => {
      btn.addEventListener("click", () => {
        const pp = PERSONS.find(x => x.zh === btn.dataset.lorePeer);
        if (pp) openLore("person", pp);
      });
    });
    const pbtn = body.querySelector("[data-lore-place]");
    if (pbtn) pbtn.addEventListener("click", () => {
      const gp = GAZ.find(x => x.zh === pbtn.dataset.lorePlace);
      if (gp) openLore("place", gp);
    });
    body.querySelectorAll("[data-lore-polity]").forEach(btn => {
      btn.addEventListener("click", () => {
        const q = ((snapCache.get(curFrame) || {}).polities || []).find(x => x.id === btn.dataset.lorePolity);
        const m = (DATA.polity_meta || {})[btn.dataset.lorePolity] || {};
        openLore("polity", q || { id: btn.dataset.lorePolity, zh: m.zh, en: m.en });
      });
    });
    body.querySelectorAll(".lore-src li[data-src-year]").forEach(li => {
      li.addEventListener("click", () => {
        const y = parseFloat(li.dataset.srcYear);
        if (!isNaN(y)) { jumpToYear(y); loreClose(); }
      });
    });
    body.querySelectorAll("[data-lore-frame]").forEach(bf => {
      bf.addEventListener("click", () => { gotoFrame(bf.dataset.loreFrame); loreClose(); });
    });
    const by = body.querySelector("[data-lore-year]");
    if (by) by.addEventListener("click", () => { const y = parseFloat(by.dataset.loreYear); if (!isNaN(y)) jumpToYear(y); loreClose(); });
    body.querySelectorAll("[data-lore-go]").forEach(bg => {
      bg.addEventListener("click", () => {
        const [lon, lat] = bg.dataset.loreGo.split(",").map(Number);
        if (isNaN(lon) || isNaN(lat)) return;
        focusSite({ lon, lat, site: bg.textContent || o.zh }, { keepPane: true });
        loreClose();
      });
    });
  }
  function qsafeYear(y) { return typeof y === "number" ? y : 0; }

  let atFlashTimer = null;
  function highlightPolityAt(lon, lat) {
    const g = $("#gl-polities");
    if (!g) return;
    g.querySelectorAll(".polity.is-flash").forEach(n => n.classList.remove("is-flash"));
    const nodes = g.querySelectorAll(".polity");
    let hit = null;
    nodes.forEach(n => {
      const p = (snapCache.get(curFrame) || {}).polities || [];
      const item = p.find(x => x.id === n.dataset.id);
      if (!item) return;
      if (pointInGeom(lon, lat, item.geom)) hit = n;
    });
    if (!hit) return;
    hit.classList.add("is-flash");
    clearTimeout(atFlashTimer);
    atFlashTimer = setTimeout(() => hit.classList.remove("is-flash"), 2400);
  }

  let cameraLockUntil = 0;
  function animateCamera(target, dur) {
    cancelAnimationFrame(animateCamera._raf || 0);
    const from = { k: transform.k, x: transform.x, y: transform.y };
    const atlas = $("#atlas");
    if (atlas) atlas.classList.add("is-cam-anim");
    const t0 = performance.now();
    const ease = p => (p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
    const step = () => {
      const p = Math.min(1, (performance.now() - t0) / Math.max(1, dur));
      const e = ease(p);
      transform.k = from.k + (target.k - from.k) * e;
      transform.x = from.x + (target.x - from.x) * e;
      transform.y = from.y + (target.y - from.y) * e;
      applyTransform();
      if (p < 1) animateCamera._raf = requestAnimationFrame(step);
      else if (atlas) { atlas.classList.remove("is-cam-anim"); applyTransform(); }
    };
    step();
  }
  let CUR_PIN = null;
  let lastMoved = 0;
  function focusSite(e, opt) {
    if (!e) return;
    opt = opt || {};
    CUR_PIN = { lon: e.lon, lat: e.lat, name: e.site || "" };
    const g = $("#gl-pin") || $("#gl-markers");
    if (marker) marker.remove();
    g.innerHTML = "";
    marker = document.createElementNS(NS, "g");
    const cx = proj.x(e.lon), cy = proj.y(e.lat);
    const nm = e.site || "";
    const lw = nm ? Math.max(36, nm.length * (LANG !== "zh" ? 6.6 : 11.6) + 16) : 0;
    marker.innerHTML = `<circle cx="${cx}" cy="${cy}" r="16" fill="none" stroke="#fdf6e6" stroke-width="3.6" opacity=".0"><animate attributeName="r" values="6;24;6" dur="2.4s" repeatCount="indefinite"/><animate attributeName="opacity" values=".55;0;.55" dur="2.4s" repeatCount="indefinite"/></circle>
      <circle cx="${cx}" cy="${cy}" r="7.6" fill="#fdf6e6" fill-opacity=".92" stroke="#a63f2e" stroke-width="1.1" stroke-opacity=".75"/>
      <circle cx="${cx}" cy="${cy}" r="4.2" fill="#a63f2e"/>` +
      (nm ? `<g><rect x="${cx + 10}" y="${cy - 11}" width="${lw}" height="21" rx="4" fill="#fdf8ec" fill-opacity=".95" stroke="#a63f2e" stroke-opacity=".5" stroke-width=".8"/>
      <text x="${cx + 10 + lw / 2}" y="${cy + 4.4}" font-size="11.5" text-anchor="middle" fill="#7a2e20" font-weight="600" style="pointer-events:none">${nm}</text></g>` : "");
    g.appendChild(marker);
    // 平移使点居中：必须用「布局尺寸」clientWidth/Height，
    // 不能用 getBoundingClientRect —— #svg-stage-wrap 自身带 transform，rect 会随缩放漂移
    const geo = viewGeom();
    const k = Math.max(transform.k, 1.6);
    const stage = geo.svg;
    // 竖屏抽屉盖住下半屏时，把点放到「露出的那块地图」的中心，而不是整屏中心
    let visH = geo.H, visW = geo.W;
    const paneEl = $("#chronicle-pane");
    if (paneEl) {
      const pr = paneEl.getBoundingClientRect();
      const openTop = pr.top - geo.r.top;
      const paneLeft = pr.left - geo.r.left;
      if (geo.W < 760) {
        // 竖屏：抽屉从底部升起，点放到露出的那块地图中心
        if (openTop > 160 && openTop < geo.H - 40) visH = openTop;
      } else if (pr.width > 120 && paneLeft > geo.W * 0.5 && paneLeft < geo.W - 40) {
        // 桌面：右栏常驻，点要落在「地图可见区」的中心，而不是整窗中心
        visW = paneLeft;
      }
    }
    transform = {
      k,
      x: visW / 2 - (geo.ox + (cx - geo.vb.x) * geo.s) * k,
      y: visH / 2 - (geo.oy + (cy - geo.vb.y) * geo.s) * k
    };
    cameraLockUntil = Date.now() + 1000;
    // Chrome 对 SVG 根元素的 CSS transform transition 不稳（此处实测完全不生效），
    // 改为 rAF 逐帧插值，配合 applyTransform 直写内联样式，任何浏览器都能看到推进过程。
    if (opt.instant) { applyTransform(); } else animateCamera(transform, 460);
    syncViewUrl();
    // 落点处若属某政权，闪一下它的边界
    highlightPolityAt(e.lon, e.lat);
  }

  /* ---------------- 缩放和平移 ---------------- */
  // 当前帧的基础信息（供存图题签使用）
  function frameInfo() {
    const stages = (DATA && DATA.stages) || [];
    for (const st of stages) {
      for (const f of st.frames || []) {
        if (f.id === curFrame) {
          return { stageId: st.id, stageZh: st.zh, stageEn: st.en, frameId: f.id, caption: f.caption, caption_en: f.caption_en, from: st.from, to: st.to };
        }
      }
    }
    return { stageId: "map", frameId: "map", caption: "", caption_en: "", from: -3300, to: 1947 };
  }

  function toast(msg) {
    const tip = $("#tooltip");
    if (!tip) return;
    tip.textContent = msg;
    tip.classList.add("is-on", "is-toast");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => tip.classList.remove("is-on", "is-toast"), 2000);
  }

  const PNG_STYLE_KEYS = ["fill", "fill-opacity", "fill-rule", "stroke", "stroke-width", "stroke-opacity",
    "stroke-linecap", "stroke-linejoin", "stroke-dasharray", "opacity", "font-family", "font-size",
    "font-weight", "font-style", "letter-spacing", "text-anchor", "dominant-baseline", "paint-order",
    "display", "visibility", "stop-color", "stop-opacity", "shape-rendering"];

  function copyComputedStyles(src, dst) {
    const a = [src], b = [dst];
    while (a.length) {
      const s0 = a.pop(), d0 = b.pop();
      if (s0.nodeType === 1 && d0.nodeType === 1) {
        const cs = getComputedStyle(s0);
        let decl = "";
        PNG_STYLE_KEYS.forEach(k => {
          const v = cs.getPropertyValue(k);
          if (v && v !== "none" || k === "fill" || k === "stroke") {
            if (v) decl += `${k}:${v};`;
          }
        });
        d0.setAttribute("style", decl);
      }
      const sc = s0.children || [], dc = d0.children || [];
      for (let i = sc.length - 1; i >= 0; i--) { a.push(sc[i]); b.push(dc[i]); }
    }
  }

  async function reliefDataURL() {
    const img = document.querySelector("#relief-img");
    if (!img) return null;
    const href = img.getAttribute("href") || img.getAttributeNS("http://www.w3.org/1999/xlink", "href") || "";
    if (href.startsWith("data:")) return href;
    try {
      const res = await fetch(href, { cache: "force-cache" });
      const blob = await res.blob();
      return await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob); });
    } catch (e) { return null; }
  }

  async function exportFrameImage() {
    const stage = $("#svg-stage-wrap");
    const svg = $("#atlas");
    const rect = stage.getBoundingClientRect();
    const vb = svg.viewBox.baseVal;
    const sc = svg.clientWidth / (vb.width || 1);
    const k = transform.k;

    // 当前可见范围（viewBox 坐标）
    const vx = vb.x - ox / sc + (0 - transform.x) / (sc * k);
    const vy = vb.y + (0 - transform.y) / (sc * k);
    const vw = rect.width / (sc * k);
    const vh = rect.height / (sc * k);

    const clone = svg.cloneNode(true);
    copyComputedStyles(svg, clone);
    const dataURL = await reliefDataURL();
    if (dataURL) {
      const ri = clone.querySelector("#relief-img");
      if (ri) { ri.setAttribute("href", dataURL); ri.removeAttribute("style"); }
    }
    // 国名加纸色描边，脱离样式表也能读
    clone.querySelectorAll("#gl-labels text, #gl-markers text").forEach(t => {
      t.setAttribute("stroke", "#f4efe4");
      t.setAttribute("stroke-width", "2.6");
      t.setAttribute("stroke-linejoin", "round");
      t.setAttribute("paint-order", "stroke");
    });
    // 去掉只在交互时用的图层
    clone.querySelectorAll("#gl-quiz").forEach(n => n.remove());

    const S = 2;                              // 2 倍图
    const W = Math.round(rect.width * S), H = Math.round(rect.height * S);
    clone.setAttribute("viewBox", `${vx.toFixed(2)} ${vy.toFixed(2)} ${vw.toFixed(2)} ${vh.toFixed(2)}`);
    clone.setAttribute("width", W);
    clone.setAttribute("height", H);
    clone.setAttribute("preserveAspectRatio", "none");
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");

    const xml = new XMLSerializer().serializeToString(clone);
    const svgURL = URL.createObjectURL(new Blob([xml], { type: "image/svg+xml;charset=utf-8" }));
    const im = await new Promise((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = rej;
      i.src = svgURL;
    });

    const strip = Math.round(96 * S);
    const canvas = document.createElement("canvas");
    canvas.width = W; canvas.height = H + strip;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#93a7b3"; ctx.fillRect(0, 0, W, H);
    // 海纹：SVG 里海面现在只是画布底色，导出时补上同一张水纹贴图
    try {
      const bg = getComputedStyle(stage).backgroundImage || "";
      const m = bg.match(/url\("?([^")]+)"?\)/);
      if (m) {
        const tile = await new Promise((res) => {
          const t = new Image();
          t.onload = () => res(t); t.onerror = () => res(null);
          t.src = m[1];
        });
        if (tile) {
          const ts = 214 * S;
          for (let y = 0; y < H; y += ts) for (let x = 0; x < W; x += ts) ctx.drawImage(tile, x, y, ts, ts);
        }
      }
    } catch (e) { /* 贴图缺失不影响出图 */ }
    ctx.drawImage(im, 0, 0, W, H);
    URL.revokeObjectURL(svgURL);

    // 题签条
    const st = DATA.stages.find(x => x.id === (frameInfo().stageId)) || null;
    const fr = frameInfo();
    ctx.fillStyle = "#f4efe4"; ctx.fillRect(0, H, W, strip);
    ctx.fillStyle = "rgba(120,100,72,.42)"; ctx.fillRect(0, H, W, 1.6 * S);
    const serif = '"Noto Serif SC","Source Han Serif SC","Songti SC",serif';
    const title = (LANG !== "zh" ? (fr.caption_en || fr.caption) : fr.caption) || "";
    const stageName = st ? (LANG !== "zh" ? st.en : st.zh) : "";
    const years = fmtSpan(fr.from, fr.to);
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#2b2622";
    ctx.font = `600 ${20 * S}px ${serif}`;
    const head = (stageName && title && !title.toLowerCase().startsWith(stageName.toLowerCase()))
      ? `${stageName} · ${title}` : (title || stageName);
    ctx.fillText(head, 26 * S, H + strip * 0.44);
    ctx.fillStyle = "rgba(70,60,48,.62)";
    ctx.font = `${13 * S}px ${serif}`;
    ctx.fillText(years, 26 * S, H + strip * 0.74);
    ctx.textAlign = "right";
    ctx.fillStyle = "rgba(150,52,36,.78)";
    ctx.font = `600 ${13 * S}px ${serif}`;
    ctx.fillText(LANG !== "zh" ? "FIVE INDIAS ATLAS" : "五天竺图谱", W - 26 * S, H + strip * 0.44);
    ctx.fillStyle = "rgba(70,60,48,.5)";
    ctx.font = `${11.5 * S}px ${serif}`;
    ctx.fillText(LANG !== "zh" ? "Schematic reconstruction, areas only" : "示意性复原 · 以大区归并着色", W - 26 * S, H + strip * 0.72);

    const blob = await new Promise(r => canvas.toBlob(r, "image/png"));
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${frameInfo().stageId}-${frameInfo().frameId}.png`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast(LANG !== "zh" ? "Saved · check your downloads" : "已存图 · 看下载目录");
  }

  // 地图在画框内的自然布局盒（未变换状态），用于精确钳制
  function naturalBox() {
    if (nbox) return nbox;
    const f = $("#svg-stage-wrap").getBoundingClientRect();
    const s = $("#atlas").getBoundingClientRect();
    const k = transform.k || 1;
    nbox = {
      x: (s.left - f.left - transform.x) / k,
      y: (s.top - f.top - transform.y) / k,
      w: s.width / k,
      h: s.height / k
    };
    return nbox;
  }

  let camRect = null;
  function clampTransform() {
    // 以「真实图面」为界：k=1 居中不动，k>1 只能拖到图边，绝不拖出图外
    // 拖动/捏合期间复用缓存尺寸，避免每帧强制同步布局（layout thrash）
    const f = camRect || $("#svg-stage-wrap").getBoundingClientRect();
    const W = f.width || 1, H = f.height || 1;
    const b = naturalBox();
    const k = transform.k;
    const cw = b.w * k, ch = b.h * k;
    if (cw <= W) transform.x = (W - cw) / 2 - b.x * k;
    else transform.x = Math.min(-b.x * k, Math.max(W - (b.x + b.w) * k, transform.x));
    if (ch <= H) transform.y = (H - ch) / 2 - b.y * k;
    else transform.y = Math.min(-b.y * k, Math.max(H - (b.y + b.h) * k, transform.y));
  }

  // 动态比例尺：随缩放换算，取整到好看的公里数
  const NICE_KM = [25, 50, 100, 200, 300, 500, 1000, 2000, 3000];
  let lastScaleK = -1;
  function updateScaleBar(force) {
    const k = transform.k;
    if (!force && Math.abs(k - lastScaleK) / Math.max(0.001, lastScaleK) < 0.01) return;
    lastScaleK = k;
    const bar = $("#scale-ruler-bar"), lab = $("#scale-label-text");
    if (!bar || !lab || !proj) return;
    const svg = $("#atlas");
    const vbW = (svg.viewBox.baseVal && svg.viewBox.baseVal.width) || 1;
    const sc = (svg.clientWidth || 1) / vbW;          // 屏幕像素/投影单位
    const pxPerDeg = proj.s * (Math.PI / 180) * sc * k; // 屏幕像素/经度
    const kmPerPx = 103.2 / Math.max(0.0001, pxPerDeg); // 取北纬 22° 附近
    let best = NICE_KM[0], bestW = 0, bestErr = 1e9;
    NICE_KM.forEach(km => {
      const w = km / kmPerPx;
      if (w < 42 || w > 104) return;
      const err = Math.abs(w - 72);
      if (err < bestErr) { bestErr = err; best = km; bestW = w; }
    });
    if (!bestW) {
      // 无合适档位时退回最接近 72px 的
      let d = 1e9;
      NICE_KM.forEach(km => {
        const w = km / kmPerPx, e = Math.abs(w - 72);
        if (e < d) { d = e; best = km; bestW = w; }
      });
    }
    bar.style.width = Math.round(bestW) + "px";
    lab.textContent = (LANG !== "zh" ? `${best} km` : `${best} 公里`);
  }

  function applyTransform() {
    const stage = $("#atlas");
    if (!stage) return;
    clampTransform();
    stage.style.transformOrigin = "0 0";
    // 拖动/补间中用合成层保帧率；静止后回到 2D transform，令浏览器按屏幕分辨率矢量重绘
    const moving = stage.classList.contains("is-camera-moving") || stage.classList.contains("is-cam-anim");
    stage.style.transform = moving
      ? `translate3d(${transform.x.toFixed(2)}px, ${transform.y.toFixed(2)}px, 0) scale(${transform.k.toFixed(3)})`
      : `translate(${transform.x.toFixed(2)}px, ${transform.y.toFixed(2)}px) scale(${transform.k.toFixed(3)})`;
    applyLabelScale(false);
    updateScaleBar(false);
    positionEventBalloon();
    if (typeof syncViewUrl === "function") syncViewUrl();
    if (labelDensity) {
      const dens = transform.k >= 2.6 ? 3 : transform.k >= 1.6 ? 2 : 1;
      if (dens !== labelDensity) {
        clearTimeout(renderLabels._t);
        renderLabels._t = setTimeout(() => {
          const snap = snapCache.get(curFrame);
          if (snap) { renderLabels(snap); applyLabelScale(true); renderSites(curFrameObj()); renderRegionNames(); }
        }, 180);
      }
    }
  }

  /* 平滑缩放补间：200ms 缓动，锚点保持在指针下 */
  function animateZoom(clientX, clientY, targetK) {
    const { r } = vbBox();
    const k0 = transform.k, x0 = transform.x, y0 = transform.y;
    const k1 = Math.max(1, Math.min(6, targetK));
    const u = clientX - r.left, v = clientY - r.top;
    const x1 = u - (u - x0) * (k1 / k0);
    const y1 = v - (v - y0) * (k1 / k0);
    const t0 = performance.now(), dur = 220;
    const atlas = $("#atlas");
    atlas.classList.add("is-camera-moving");
    const step = () => {
      const t = Math.min(1, (performance.now() - t0) / dur);
      const e = 1 - Math.pow(1 - t, 3);
      transform.x = x0 + (x1 - x0) * e;
      transform.y = y0 + (y1 - y0) * e;
      transform.k = k0 + (k1 - k0) * e;
      applyTransform();
      if (t < 1) requestAnimationFrame(step);
      else { atlas.classList.remove("is-camera-moving"); applyTransform(); }
    };
    requestAnimationFrame(step);
  }

  function bindUI() {
    const svg = $("#atlas");
    let drag = null, svgRect = null, rafId = 0, pending = null, idleTimer = 0;

    // 移动视图时卸掉最贵的绘制层（国名、史迹、前代、海岸模糊、线路标注），停手再挂回
    function markMoving() {
      svg.classList.add("is-camera-moving");
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => { svg.classList.remove("is-camera-moving"); applyTransform(); }, 90);
    }

    /* 指针登记：单指拖动 / 双指捏合 / 松手惯性 */
    const pointers = new Map();
    let pinch = null, glide = 0, lastTap = 0, lastTapXY = null;

    function flushCamera() {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        if (!pending) return;
        transform.x = pending.x; transform.y = pending.y;
        if (pending.k != null) transform.k = pending.k;
        applyTransform();
      });
    }

    function pinchStart() {
      const pts = [...pointers.values()];
      const a = pts[0], b = pts[1];
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      const { r, vb, sc, ox, oy } = vbBox();
      pinch = {
        d0: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
        k0: transform.k,
        cx: (mx - r.left - transform.x) / (transform.k * sc) - ox / sc + vb.x,
        cy: (my - r.top - transform.y) / (transform.k * sc) - oy / sc + vb.y
      };
      drag = null; pending = null;
      if (glide) { cancelAnimationFrame(glide); glide = 0; }
      cancelAnimationFrame(animateCamera._raf || 0);
      markMoving();
    }

    svg.addEventListener("pointerdown", e => {
      if (e.pointerType === "mouse") { pointers.clear(); pinch = null; }   // 清掉触摸残留
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      svg.setPointerCapture(e.pointerId);
      if (pointers.size === 2) { pinchStart(); svg.classList.add("dragging"); return; }
      if (pointers.size > 2) return;
      svgRect = svg.getBoundingClientRect();
      camRect = $("#svg-stage-wrap").getBoundingClientRect();
      if (glide) { cancelAnimationFrame(glide); glide = 0; }
      const base = { x: e.clientX, y: e.clientY, tx: transform.x, ty: transform.y, moved: 0, t: performance.now(), vx: 0, vy: 0, target: e.target };
      if (e.target.closest(".polity") || e.target.closest(".ms-dot")) drag = base;
      else drag = Object.assign(base, { pan: true });
      svg.classList.add("dragging");
    });

    svg.addEventListener("pointermove", e => {
      if (!pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (pinch && pointers.size >= 2) {
        const pts = [...pointers.values()];
        const a = pts[0], b = pts[1];
        const d = Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
        const k = Math.max(1, Math.min(6, pinch.k0 * (d / pinch.d0)));
        const { r, vb, sc, ox, oy } = vbBox();
        const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        pending = {
          x: (mx - r.left) - (ox + (pinch.cx - vb.x) * sc) * k,
          y: (my - r.top) - (oy + (pinch.cy - vb.y) * sc) * k,
          k
        };
        markMoving();
        flushCamera();
        return;
      }

      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      drag.moved = Math.max(drag.moved, Math.abs(dx) + Math.abs(dy));
      if (drag.moved <= 4 && !drag.pan) return;
      const now = performance.now(), dt = Math.max(1, now - drag.t);
      drag.vx = ((e.clientX - drag.lastX) || 0) / dt;
      drag.vy = ((e.clientY - drag.lastY) || 0) / dt;
      drag.lastX = e.clientX; drag.lastY = e.clientY; drag.t = now;
      pending = { x: drag.tx + dx, y: drag.ty + dy, k: transform.k };
      markMoving();
      flushCamera();
    });

    function endDrag(e) {
      if (e && e.pointerId != null) pointers.delete(e.pointerId);
      if (pointers.size < 2) pinch = null;
      if (pointers.size > 0) return;             // 还有手指按着，继续
      const wasDrag = drag;
      drag = null; svgRect = null; camRect = null;
      lastMoved = wasDrag ? (wasDrag.moved || 0) : 0;
      if (pointers.size === 1) {
        const p = [...pointers.values()][0];
        drag = { x: p.x, y: p.y, tx: transform.x, ty: transform.y, moved: 0, pan: true, lastX: p.x, lastY: p.y, t: performance.now(), vx: 0, vy: 0 };
      }
      svg.classList.remove("dragging");
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      if (pending) { transform.x = pending.x; transform.y = pending.y; if (pending.k != null) transform.k = pending.k; pending = null; applyTransform(); }
      clearTimeout(idleTimer);
      svg.classList.remove("is-camera-moving");

      // 松手惯性：仅平移、速度足够时滑行，120ms 内衰减到停
      if (wasDrag && wasDrag.pan && wasDrag.lastX != null) {
        let vx = wasDrag.vx || 0, vy = wasDrag.vy || 0;
        if (Math.hypot(vx, vy) > 0.25) {
          const t0 = performance.now();
          const step = () => {
            const t = (performance.now() - t0) / 1000;
            const damp = Math.exp(-t * 7);
            if (damp < 0.04) { glide = 0; applyTransform(); return; }
            transform.x += vx * 22 * damp;
            transform.y += vy * 22 * damp;
            applyTransform();
            glide = requestAnimationFrame(step);
          };
          markMoving();
          glide = requestAnimationFrame(step);
        }
      }
    }
    svg.addEventListener("pointerup", endDrag);
    svg.addEventListener("pointercancel", endDrag);
    // 点地图空白（不是站点、也不是刚拖过）时收起落点标记
    svg.addEventListener("click", e => {
      if (!CUR_PIN || lastMoved > 5) return;
      const t = e.target;
      if (t && t.closest && (t.closest(".site") || t.closest("#gl-pin"))) return;
      CUR_PIN = null;
      if (marker) { marker.remove(); marker = null; }
      syncViewUrl();
    });

    // 双击 / 双触：放大到 1.9 倍，已在 2.6 倍以上则复位
    svg.addEventListener("dblclick", e => {
      e.preventDefault();
      if (typeof geneMode !== "undefined" && geneMode) return;
      if (transform.k > 2.6) { transform = { k: 1, x: 0, y: 0 }; applyTransform(); return; }
      animateZoom(e.clientX, e.clientY, 1.9);
    });

    svg.addEventListener("wheel", e => {
      e.preventDefault();
      markMoving();
      zoomAt(e.clientX, e.clientY, e.deltaY < 0 ? 1.15 : 0.87, $("#svg-stage-wrap").getBoundingClientRect());
    }, { passive: false });

    // ---- 存图：把当前视野连同题签导出成 PNG ----
    const saveBtn = $("#btn-save-img");
    if (saveBtn) saveBtn.addEventListener("click", async () => {
      const pop = $("#more-popover"); if (pop) pop.classList.add("is-hidden");
      try { await exportFrameImage(); }
      catch (err) { console.warn("export failed", err); toast(LANG !== "zh" ? "Export failed, try again" : "存图失败，再试一次"); }
    });

    const shareBtn = $("#btn-share-link");
    if (shareBtn) shareBtn.addEventListener("click", async () => {
      const q = new URLSearchParams(location.search);
      if (curFrame) q.set("f", curFrame);
      q.delete("year");
      if (LANG !== "zh") q.set("lang", "en"); else q.delete("lang");
      const vp = viewIsMoved() ? currentViewParam() : "";
      if (vp) q.set("v", vp); else q.delete("v");
      const url = location.origin + location.pathname + "?" + q.toString();
      const tip = $("#tooltip");
      let ok = false;
      try { await navigator.clipboard.writeText(url); ok = true; } catch (err) { ok = false; }
      if (!ok) {
        const ta = document.createElement("textarea");
        ta.value = url; ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select();
        try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
        ta.remove();
      }
      const pop = $("#more-popover"); if (pop) pop.classList.add("is-hidden");
      if (tip) {
        tip.innerHTML = ok ? (LANG !== "zh" ? "Link copied" : "链接已复制") : url;
        tip.classList.add("is-toast", "on");
        setTimeout(() => tip.classList.remove("is-toast", "on"), 1600);
      }
    });

    const resetView = () => {
      viewFromUrl = false; CUR_PIN = null;
      if (marker) { marker.remove(); marker = null; }
      transform = { k: 1, x: 0, y: 0 }; applyTransform();
    };
    // 浏览器前进/后退：帧与视图跟着 URL 走
    window.addEventListener("popstate", () => {
      const q = new URLSearchParams(location.search);
      const f = q.get("f");
      if (f && f !== curFrame && stageOfFrame(f)) gotoFrame(f, {});
      if (q.get("v")) applyUrlView();
      else { viewFromUrl = false; transform = { k: 1, x: 0, y: 0 }; applyTransform(); }
    });
    const btnReset = $("#act-reset-camera");
    if (btnReset) btnReset.addEventListener("click", resetView);

    // 轨道直接拖拽（range 已不吃指针）：点击/拖动按等宽坐标换算年份
    const tlTrack = $("#tl-track");
    let tlDrag = false;
    const tlPctFromX = clientX => {
      const vis = $("#tl-bands") || tlTrack;
      const r = vis.getBoundingClientRect();
      const f = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
      return tlView.a + f * (tlView.b - tlView.a);
    };
    const tlFromX = clientX => { setYear(yearOfPos(tlPctFromX(clientX)), true); };
    // 拖动/长按时的年份气泡（触屏没有 hover，靠这里给实时反馈）
    const tlBubble = clientX => {
      const rail = $("#scrubber-rail-wrap"), b = $("#scrubber-Bubble");
      if (!rail || !b) return;
      const y = yearOfPos(tlPctFromX(clientX));
      setBubble(y, frameForYear(y).stage);
      b.classList.add("is-on");
      b.style.left = (clientX - rail.getBoundingClientRect().left) + "px";
    };
    const tlBubbleOff = () => { const b = $("#scrubber-Bubble"); if (b) b.classList.remove("is-on"); };
    if (tlTrack) {
      tlTrack.addEventListener("pointerdown", e => {
        e.preventDefault(); stopPlay(); tlDrag = true;
        try { tlTrack.setPointerCapture(e.pointerId); } catch (_) {}
        tlFromX(e.clientX); tlBubble(e.clientX);
      });
      tlTrack.addEventListener("pointermove", e => { if (!tlDrag) return; tlFromX(e.clientX); tlBubble(e.clientX); });
      const endDrag = e => {
        if (!tlDrag) return;
        tlDrag = false;
        tlBubbleOff();
        try { tlTrack.releasePointerCapture(e.pointerId); } catch (_) {}
      };
      tlTrack.addEventListener("pointerup", endDrag);
      tlTrack.addEventListener("pointercancel", endDrag);
      tlTrack.addEventListener("pointerleave", e => { if (!tlDrag) return; });
    }

    // 时间轴左右缘：拖动裁切放大年份区间，双击恢复全览
    const applyTlView = (a, b) => {
      a = Math.max(0, Math.min(a, b - 0.06));
      b = Math.min(1, Math.max(b, a + 0.06));
      tlView = { a, b };
      if (typeof buildTimeline === "function" && DATA) buildTimeline();
      const dock = $("#scrubber-dock");
      if (dock) dock.classList.toggle("is-tl-zoom", a > 0.002 || b < 0.998);
      const p = posOfYear(focusYear);
      if (p < a - 1e-4 || p > b + 1e-4) {
        const mid = (a + b) / 2;
        const y = yearOfPos(Math.max(a, Math.min(b - 1e-6, mid)));
        setYear(y, true);
      } else {
        positionPlayhead(focusYear);
        setBubble(focusYear, stageOfFrame(curFrame));
      }
    };
    const bindTlEdge = (el, which) => {
      if (!el) return;
      let drag = null;
      el.addEventListener("pointerdown", e => {
        if (e.button) return;
        e.preventDefault(); e.stopPropagation(); stopPlay();
        const bands = $("#tl-bands");
        if (!bands) return;
        drag = { x: e.clientX, w: bands.getBoundingClientRect().width || 1, a: tlView.a, b: tlView.b };
        el.classList.add("is-drag");
        try { el.setPointerCapture(e.pointerId); } catch (_) {}
      });
      el.addEventListener("pointermove", e => {
        if (!drag) return;
        const d = (e.clientX - drag.x) / Math.max(1, drag.w);
        if (which === "a") applyTlView(Math.max(0, Math.min(drag.b - 0.06, drag.a + d)), drag.b);
        else applyTlView(drag.a, Math.min(1, Math.max(drag.a + 0.06, drag.b + d)));
      });
      const up = e => {
        if (!drag) return;
        drag = null; el.classList.remove("is-drag"); tlBubbleOff();
        try { el.releasePointerCapture(e.pointerId); } catch (_) {}
      };
      el.addEventListener("pointerup", up);
      el.addEventListener("pointercancel", up);
      el.addEventListener("dblclick", ev => { ev.preventDefault(); applyTlView(0, 1); });
      el.addEventListener("keydown", ev => {
        if (ev.key !== "ArrowLeft" && ev.key !== "ArrowRight") return;
        ev.preventDefault();
        const d = ev.key === "ArrowRight" ? 0.04 : -0.04;
        if (which === "a") applyTlView(Math.max(0, Math.min(tlView.b - 0.06, tlView.a + d)), tlView.b);
        else applyTlView(tlView.a, Math.min(1, Math.max(tlView.a + 0.06, tlView.b + d)));
      });
    };
    bindTlEdge($("#tl-edge-a"), "a");
    bindTlEdge($("#tl-edge-b"), "b");

    $("#tl-range").addEventListener("input", e => {
      stopPlay();
      const y = yearOfPos(parseInt(e.target.value, 10) / 1000);
      setYear(y, true);
      const pick = frameForYear(y);
      if (pick.frame.id !== curFrame) gotoFrame(pick.frame.id, { silent: true });
    });

    $("#btn-play").addEventListener("click", togglePlay);
    $("#btn-lang").addEventListener("click", toggleLang);
    const btnMore = $("#btn-about");
    btnMore.addEventListener("click", () => {
      const pop = $("#more-popover");
      const hidden = pop.classList.toggle("is-hidden");
      btnMore.setAttribute("aria-expanded", String(!hidden));
    });

    // 长文档 sheet（使用说明 / 制作笔记）
    const docSheet = $("#doc-sheet"), docBody = $("#doc-body");
    function openDoc(kind) {
      if (!docSheet || !docBody) return;
      const page = DOC_PAGES[kind];
      if (!page) return;
      docBody.innerHTML = page[LANG !== "zh" ? "en" : "zh"] || page.zh;
      docSheet.classList.add("on");
      docSheet.scrollTop = 0;
      $("#more-popover").classList.add("is-hidden");
      btnMore.setAttribute("aria-expanded", "false");
    }
    document.querySelectorAll("[data-open-doc]").forEach(b => b.addEventListener("click", () => openDoc(b.dataset.openDoc)));
    document.querySelectorAll("[data-open-lore]").forEach(b => b.addEventListener("click", () => {
      $("#more-popover").classList.add("is-hidden");
      btnMore.setAttribute("aria-expanded", "false");
      openLore(b.dataset.openLore, {});
    }));
    const docClose = $("[data-doc-close]");
    if (docClose) docClose.addEventListener("click", () => docSheet.classList.remove("on"));
    if (docSheet) docSheet.addEventListener("click", e => { if (e.target.id === "doc-sheet") docSheet.classList.remove("on"); });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && docSheet && docSheet.classList.contains("on")) docSheet.classList.remove("on"); });
    $("[data-open-sheet='about']").addEventListener("click", () => {
      $("#more-popover").classList.add("is-hidden");
      btnMore.setAttribute("aria-expanded", "false");
      $("#about-sheet").classList.add("on");
    });
    $("[data-close]").addEventListener("click", () => $("#about-sheet").classList.remove("on"));
    $("#about-sheet").addEventListener("click", e => { if (e.target.id === "about-sheet") e.currentTarget.classList.remove("on"); });

    $("#search-input").addEventListener("input", doSearch);

    // 搜索键盘操作：↑↓ 选、回车跳、Esc 收
    let searchIdx = -1;
    function searchItems() { return [...document.querySelectorAll("#search-results li:not(.empty)")]; }
    function setSearchActive(i) {
      const items = searchItems();
      if (!items.length) return;
      searchIdx = (i + items.length) % items.length;
      items.forEach((li, k) => li.classList.toggle("is-active", k === searchIdx));
      const el = items[searchIdx];
      if (el.scrollIntoView) el.scrollIntoView({ block: "nearest" });
    }
    const sInput = $("#search-input");
    sInput.addEventListener("keydown", e => {
      if (e.key === "ArrowDown") { e.preventDefault(); setSearchActive(searchIdx + 1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); setSearchActive(searchIdx - 1); }
      else if (e.key === "Enter") {
        const items = searchItems();
        const el = items[searchIdx] || items[0];
        if (el) { e.preventDefault(); el.click(); sInput.blur(); searchIdx = -1; }
      } else if (e.key === "Escape") {
        $("#search-results").classList.add("is-hidden");
        sInput.blur();
      }
    });
    sInput.addEventListener("input", () => { searchIdx = -1; });
    $("#search-input").addEventListener("focus", () => {
      if ($("#search-input").value.trim()) $("#search-results").classList.remove("is-hidden");
    });
    document.addEventListener("click", e => {
      if (!e.target.closest("#map-search-box")) $("#search-results").classList.add("is-hidden");
    });
    document.addEventListener("keydown", e => {
      if (e.key === "Escape") { $("#search-results").classList.add("is-hidden"); $("#about-sheet").classList.remove("on"); $("#layers-popover").classList.add("is-hidden"); $("#more-popover").classList.add("is-hidden"); }
      if (e.key === "/" && document.activeElement.tagName !== "INPUT") { e.preventDefault(); $("#search-input").focus(); }
    });

    // 图层开关
    const btnLayers = $("#btn-layers");
    if (btnLayers) btnLayers.addEventListener("click", () => {
      const pop = $("#layers-popover");
      const on = pop.classList.toggle("is-hidden");
      btnLayers.setAttribute("aria-expanded", String(!on));
    });
    const bindLayer = (id, fn) => { const el = $(id); if (el) el.addEventListener("change", () => fn(el.checked)); };
    bindLayer("#chk-polities", v => { $("#gl-polities").style.display = v ? "" : "none"; });
    bindLayer("#chk-labels", v => { $("#gl-labels").style.display = v ? "" : "none"; });
    bindLayer("#chk-sites", () => renderSites(curFrameObj()));
    bindLayer("#chk-events", () => { const st = curStage, fr = curFrame ? stageOfFrame(curFrame).frames.find(f => f.id === curFrame) : null; if (st && fr) renderMilestones(st, fr); });
    bindLayer("#chk-terrain", v => { $("#relief-img").style.display = v ? "" : "none"; $("#veil").style.display = v ? "" : "none"; });
    bindLayer("#chk-paleo", v => {
      const g = $("#gl-paleo"); if (g) g.style.display = v ? "" : "none";
      const st = stageOfFrame(curFrame), fr = st ? st.frames.find(f => f.id === curFrame) : null;
      fadePaleo(fr ? fr.year : 0);
    });
    bindLayer("#chk-regions", v => { const el = $("#gl-regions"); if (el) el.style.display = v ? "" : "none"; });
    bindLayer("#chk-rivers", v => { const el = $("#gl-rivers"); if (el) el.style.display = v ? "" : "none"; });

    // 侧栏收起 / 移动端抽屉
    const pane = $("#chronicle-pane");
    $("#act-toggle-pane").addEventListener("click", () => {
      const wb = $("#workspace-body");
      wb.classList.toggle("pane-closed");
      const closed = wb.classList.contains("pane-closed");
      const btn = $("#act-toggle-pane");
      if (btn) {
        btn.title = closed ? "展开编年侧栏" : "收起编年侧栏（全屏看图）";
        btn.setAttribute("aria-expanded", String(!closed));
      }
      // 侧栏开合改变了画布宽度，要重新量尺、重刷标签
      requestAnimationFrame(() => requestAnimationFrame(() => {
        nbox = null; labelBoxes = [];
        if (typeof fitView === "function") fitView();
        window.dispatchEvent(new Event("resize"));
      }));
    });
    const mChron = $("#act-mobile-chronicle");
    const syncChronLabel = () => {
      if (!mChron) return;
      const on = $("#workspace-body").classList.contains("pane-open");
      mChron.textContent = on ? (LANG !== "zh" ? "Collapse ▲" : "收起史志 ▲") : (LANG !== "zh" ? "Chronicle ▼" : "史志 · 事件 ▼");
      mChron.setAttribute("aria-expanded", String(on));
    };
    if (mChron) mChron.addEventListener("click", () => {
      $("#workspace-body").classList.toggle("pane-open");
      syncChronLabel();
    });
    const mOpen = $("#m-open-pane");
    if (mOpen) mOpen.addEventListener("click", () => { $("#workspace-body").classList.add("pane-open"); syncChronLabel(); });
    // 抽屉的开关不止一条路径（点空白、切语言），统一跟随
    new MutationObserver(syncChronLabel).observe($("#workspace-body"), { attributes: true, attributeFilter: ["class"] });
    $("#act-legend-collapse").addEventListener("click", () => $("#legend").classList.toggle("is-collapsed"));
    const lgTip = $("#lg-tip");
    if (lgTip) lgTip.addEventListener("click", () => {
      const sn = snapCache.get(curFrame);
      const first = sn && (sn.polities || [])[0];
      if (first) openLore("polity", first);
    });
    const grip = document.querySelector(".pane-grip");
    if (grip) grip.addEventListener("click", () => { $("#workspace-body").classList.remove("pane-open"); });
    const fs = $("#btn-fs");
    if (fs) fs.addEventListener("click", () => {
      if (document.fullscreenElement) document.exitFullscreen();
      else document.documentElement.requestFullscreen && document.documentElement.requestFullscreen();
    });

    // 年份步进
    const stepTo = dir => {
      const pick = frameForYear(focusYear);
      const idx = frameOrder.findIndex(it => it.frame.id === pick.frame.id);
      const next = frameOrder[Math.max(0, Math.min(frameOrder.length - 1, idx + dir))];
      if (next) gotoFrame(next.frame.id);
    };
    $("#step-prev").addEventListener("click", () => stepTo(-1));
    $("#step-next").addEventListener("click", () => stepTo(1));
    const mPrev = $("#m-frame-prev"), mNext = $("#m-frame-next");
    if (mPrev) mPrev.addEventListener("click", () => stepTo(-1));
    if (mNext) mNext.addEventListener("click", () => stepTo(1));
    let installEvt = null;
    window.addEventListener("beforeinstallprompt", e => {
      e.preventDefault(); installEvt = e;
      const b = $("#install-app"); if (b) { b.style.display = ""; }
    });
    const btnInstall = $("#install-app");
    if (btnInstall) btnInstall.addEventListener("click", async () => {
      if (!installEvt) return;
      installEvt.prompt();
      try { await installEvt.userChoice; } catch (_) {}
      installEvt = null; btnInstall.style.display = "none";
    });
    const btnJS = $("#open-jiangshan");
    if (btnJS) btnJS.addEventListener("click", () => openJiangshan(focusYear));
    $("#inp-year").addEventListener("change", e => {
      const raw = e.target.value.replace(/\s/g, "");
      const m = raw.match(/^(前|BCE?|bc|e?)/i);
      let n = parseInt(raw.replace(/[^0-9-]/g, ""), 10);
      if (isNaN(n)) { e.target.value = fmtYear(focusYear); return; }
      if ((raw.indexOf("前") === 0 || /bce?/i.test(raw)) && n > 0) n = -n;
      if (n < -3300 || n > 1947) n = Math.max(-3300, Math.min(1947, n));
      setYear(n);
      e.target.value = fmtYear(n);
    });
    const speedBtn = $("#act-speed");
    const SPEEDS = [1, 0.5, 2, 4];
    let speedIdx = 0;
    speedBtn.addEventListener("click", () => {
      speedIdx = (speedIdx + 1) % SPEEDS.length;
      playSpeed = SPEEDS[speedIdx];
      speedBtn.querySelector("span").textContent = playSpeed + "×";
      speedBtn.setAttribute("aria-label", LANG !== "zh" ? `Playback speed ${playSpeed}x` : `播放倍速 ${playSpeed} 倍`);
      if (playing) startPlayTimer();   // 播放中即时换挡
    });

    // 悬停年份气泡
    const railWrap = $("#scrubber-rail-wrap");
    railWrap.addEventListener("pointermove", e => {
      const r = ($("#tl-bands") || $("#tl-track")).getBoundingClientRect();
      if (e.clientX < r.left - 4 || e.clientX > r.right + 4) return;
      const pct = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      const y = yearOfPos(pct);
      const pick = frameForYear(y);
      setBubble(y, pick.stage);
      const b = $("#scrubber-Bubble");
      b.classList.add("is-on");
      b.style.left = (e.clientX - railWrap.getBoundingClientRect().left) + "px";
    });
    railWrap.addEventListener("pointerleave", () => $("#scrubber-Bubble").classList.remove("is-on"));

    window.addEventListener("resize", () => {
      nbox = null; labelBoxes = [];
      // 聚焦飞行后 1s 内忽略 resize（手机抽屉开合会触发 body 滚动条变化，冲掉飞行结果）
      if (Date.now() < cameraLockUntil) return;
      if (viewFromUrl) return;
      fitView();
    });

    // 顶栏「断代」：桌面弹出十四断代跳转表；手机仍开合编年抽屉
    function renderStageMenu() {
      const menu = $("#stage-menu");
      if (!menu || !DATA) return;
      menu.innerHTML = DATA.stages.map((st, i) => {
        const color = STAGE_COLORS[i % STAGE_COLORS.length];
        const nm = LANG !== "zh" ? (STAGE_SHORT[st.id] || st.en) : st.zh;
        const now = st.id === (curStage && curStage.id);
        const fns = st.frames.map(f => {
          const cap = LANG !== "zh" ? (f.caption_en || "") : (f.caption || "");
          return `<button type="button" class="sm-fr${f.id === curFrame ? " is-cur" : ""}" data-frame="${f.id}" title="${cap}">${f.year}</button>`;
        }).join("");
        return `<div class="sm-item${now ? " is-now" : ""}">
          <button type="button" class="sm-row" data-stage="${st.id}">
            <i class="sm-dot" style="background:${color}"></i>
            <span class="sm-name">${nm}</span>
            <span class="sm-years">${fmtSpan(st.from, st.to)}</span>
          </button>
          <div class="sm-frames">${fns}</div>
        </div>`;
      }).join("");
      menu.querySelectorAll(".sm-row").forEach(b => {
        b.addEventListener("click", () => {
          const st = DATA.stages.find(x => x.id === b.dataset.stage);
          if (!st) return;
          setStageMenu(false);
          gotoFrame(st.frames[0].id);
        });
      });
      menu.querySelectorAll(".sm-fr").forEach(b => {
        b.addEventListener("click", () => {
          setStageMenu(false);
          gotoFrame(b.dataset.frame);
        });
      });
    }
    function setStageMenu(open) {
      const menu = $("#stage-menu");
      if (!menu) return;
      if (open) {
        renderStageMenu();
        // 锚在「断代」按钮下方，右缘对齐按钮右缘，向左展开；越界时夹回视口
        const btn = $("#btn-panel");
        const b = btn.getBoundingClientRect();
        const w = menu.offsetWidth || 260;
        const h = menu.offsetHeight || 420;
        let left = b.right - w;
        left = Math.max(10, Math.min(left, window.innerWidth - w - 10));
        let top = b.bottom + 6;
        if (top + h > window.innerHeight - 8) top = Math.max(10, window.innerHeight - h - 8);
        menu.style.left = Math.round(left) + "px";
        menu.style.top = Math.round(top) + "px";
      }
      menu.classList.toggle("is-hidden", !open);
      $("#btn-panel").setAttribute("aria-expanded", String(open));
    }
    $("#btn-panel").addEventListener("click", e => {
      e.stopPropagation();
      if (window.matchMedia("(max-width: 900px)").matches) {
        $("#workspace-body").classList.toggle("pane-open");
        return;
      }
      renderStageMenu();
      setStageMenu($("#stage-menu").classList.contains("is-hidden"));
    });
    document.addEventListener("click", e => {
      const menu = $("#stage-menu");
      if (!menu || menu.classList.contains("is-hidden")) return;
      if (e.target.closest("#stage-menu") || e.target.closest("#btn-panel")) return;
      setStageMenu(false);
    });
    document.addEventListener("keydown", e => {
      if (e.key === "Escape") setStageMenu(false);
    });

    // 触屏：点击空白收起
    svg.addEventListener("click", e => {
      if (!e.target.closest(".polity") && !e.target.closest(".ms-dot")) highlightPolity(null);
      // 手机端：点地图空白收起编年抽屉
      if (window.innerWidth <= 900) {
        const body = $("#workspace-body");
        if (body && body.classList.contains("pane-open") && !document.body.classList.contains("is-gene-mode")) {
          body.classList.remove("pane-open");
        }
      }
    });

    // 键盘：←/→ 逐帧、空格播放、+/- 缩放、0 复位
    document.addEventListener("keydown", e => {
      const t = e.target;
      const tag = (t && t.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select" || (t && t.isContentEditable)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const box = vbBox().r;
      const cx = box.left + box.width / 2, cy = box.top + box.height / 2;
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        if (!DATA) return;
        const ids = flatFrames();
        const i = ids.indexOf(curFrame);
        if (i < 0) return;
        const n = i + (e.key === "ArrowRight" ? 1 : -1);
        if (n < 0 || n >= ids.length) return;
        e.preventDefault(); stopPlay(); gotoFrame(ids[n]);
      } else if (e.code === "Space" && tag !== "button") {
        e.preventDefault(); togglePlay();
      } else if (e.key === "+" || e.key === "=") {
        e.preventDefault(); animateZoom(cx, cy, transform.k * 1.3);
      } else if (e.key === "-" || e.key === "_") {
        e.preventDefault(); animateZoom(cx, cy, transform.k / 1.3);
      } else if (e.key === "0") {
        e.preventDefault();
        transform = { k: 1, x: 0, y: 0 }; applyTransform();
      }
    });
  }

  function zoomAt(clientX, clientY, factor, rect) {
    rect = rect || ($("#svg-stage-wrap") || $("#atlas")).getBoundingClientRect();
    const u = clientX - rect.left, v = clientY - rect.top;
    const k2 = Math.max(1, Math.min(6, transform.k * factor));
    // 保持指针下的内容点不动
    transform.x = u - (u - transform.x) * (k2 / transform.k);
    transform.y = v - (v - transform.y) * (k2 / transform.k);
    transform.k = k2;
    applyTransform();
  }

  /* ---------------- 时间轴 ---------------- */
  function buildTimelineStatic() {}

  const STAGE_SHORT = { sindhu: "Indus", vedic: "Vedic", mahajanapada: "16 States", maurya: "Maurya",
    shunga: "Shunga", kushan: "Kushan", gupta: "Gupta", harsha: "Harsha", tripartite: "Tripartite",
    chola: "Chola", sultanate: "Delhi", mughal: "Mughal", maratha: "Maratha", raj: "British Raj" };

  const STAGE_COLORS = ["#a89f63", "#b5934f", "#b3814f", "#a9714f", "#9a6b57",
    "#8a6d5f", "#6f7d6b", "#5f857f", "#4f8a86", "#4a7f8a", "#557487", "#66707f", "#6a6273", "#5f5a68"];

  // 时间轴可视窗口（0..1 的全局年份位置）：拖两端裁切放大，双击恢复全览（原版江山时序的做法）
  let tlView = { a: 0, b: 1 };
  const tlPct = p => (p - tlView.a) / Math.max(1e-6, tlView.b - tlView.a);

  function buildTimeline() {
    const bands = $("#tl-bands");
    bands.innerHTML = "";
    const nStage = DATA.stages.length || 14;
    DATA.stages.forEach((s, i) => {
      const ps = i / nStage, pe = (i + 1) / nStage;
      const s0 = Math.max(ps, tlView.a), s1 = Math.min(pe, tlView.b);
      if (s1 - s0 <= 1e-6) return;
      const b = document.createElement("div");
      b.className = "tl-band";
      b.dataset.stage = s.id;
      b.style.left = `${(tlPct(s0) * 100).toFixed(4)}%`;
      b.style.width = `${((s1 - s0) / (tlView.b - tlView.a) * 100).toFixed(4)}%`;
      b.style.background = STAGE_COLORS[i % STAGE_COLORS.length];
      b.title = `${s.zh} ${fmtSpan(s.from, s.to)}`;
      const EN_SHORT = { sindhu: "Indus", vedic: "Vedic", mahajanapada: "16 States", maurya: "Maurya",
        shunga: "Shunga", kushan: "Kushan", gupta: "Gupta", harsha: "Harsha", tripartite: "Tripartite",
        chola: "Chola", sultanate: "Delhi", mughal: "Mughal", maratha: "Maratha", raj: "British Raj" };
      const label = LANG !== "zh" ? (EN_SHORT[s.id] || s.en) : s.zh;
      b.dataset.label = label;
      b.innerHTML = `<span>${label}</span>`;
      bands.appendChild(b);
    });
    document.querySelectorAll(".tl-band").forEach(b => {
      b.classList.toggle("is-cur", !!(curStage && b.dataset.stage === curStage.id));
    });
    // 窄带隐藏文字
    requestAnimationFrame(() => {
      document.querySelectorAll(".tl-band").forEach(b => {
        const w = b.getBoundingClientRect().width;
        const sp = b.querySelector("span");
        sp.style.whiteSpace = "nowrap";
        if (!sp.scrollWidth) { sp.style.display = "none"; return; }
        if (w < 40) {
          // 末年几段太窄：只让当前段以小字溢出显示，其余留空
          if (!b.classList.contains("is-cur")) { sp.style.display = "none"; return; }
          const fs = LANG !== "zh" ? 7.6 : 8.2;
          sp.style.fontSize = fs + "px";
          sp.style.letterSpacing = "0";
          sp.style.padding = "0 0 0 2px";
          const max = Math.max(2, Math.floor((w - 4) / (LANG !== "zh" ? fs * 0.56 : fs)));
          const txt = b.dataset.label || sp.textContent;
          if (txt.length > max) sp.textContent = txt.slice(0, max);
          return;
        }
        if (sp.scrollWidth > w - 10) {
          sp.style.fontSize = LANG !== "zh" ? "8.5px" : "9.5px";
          sp.style.letterSpacing = "0";
          if (sp.scrollWidth > w - 8) {
          if (b.classList.contains("is-cur")) sp.style.fontSize = LANG !== "zh" ? "8px" : "9px";
          else sp.style.display = "none";
        }
        }
      });
    });

    const ticks = $("#tl-ticks");
    ticks.innerHTML = "";
    const tickEm = [];
    DATA.stages.forEach((s, i) => {
      const p = i / nStage;
      if (p < tlView.a - 1e-6 || p > tlView.b + 1e-6) return;
      const pct = tlPct(p) * 100;
      const bar = document.createElement("i");
      bar.style.left = pct + "%";
      ticks.appendChild(bar);
      const e = document.createElement("em");
      e.style.left = pct + "%";
      e.textContent = fmtYearShort(s.from);
      e.style.transform = pct < 2 ? "translateX(0)" : "translateX(-50%)";
      ticks.appendChild(e);
      tickEm.push(e);
    });
    const endPct = tlPct(1) * 100;
    if (endPct <= 100.5) {
      const end = document.createElement("em");
      end.style.left = "100%"; end.textContent = fmtYearShort(1947); end.classList.add("is-major");
      end.style.transform = "translateX(-100%)";
      ticks.appendChild(end);
    }
    // 窄屏按可用宽度抽稀刻度
    requestAnimationFrame(() => {
      const w = ticks.getBoundingClientRect().width || 900;
      const step = w / nStage < 42 ? 2 : 1;
      tickEm.forEach((e, i) => { if (step > 1 && i % step !== 0) e.style.display = "none"; });
    });
    positionPlayhead(focusYear);
  }

  let playSpeed = 1;
  function startPlayTimer() {
    clearInterval(playTimer);
    let y = focusYear;
    if (y >= 1947) y = (DATA && DATA.stages[0] && DATA.stages[0].frames[0].year) || -3300;
    playTimer = setInterval(() => {
      y += 8 * playSpeed;
      if (y >= 1947) { y = 1947; setYear(y); stopPlay(); return; }
      setYear(y, true);
      const pick = frameForYear(y);
      if (pick.frame.id !== curFrame) gotoFrame(pick.frame.id, { silent: true });
    }, Math.max(42, 90 / Math.max(0.25, playSpeed)));
  }
  function togglePlay() {
    if (playing) { stopPlay(); return; }
    playing = true;
    $("#atlas").classList.add("is-play");
    $("#btn-play").textContent = "❚❚";
    startPlayTimer();
  }
  function stopPlay() {
    playing = false;
    $("#atlas").classList.remove("is-play");
    clearInterval(playTimer);
    $("#btn-play").textContent = "▶";
    // 停下来时把年份对齐到当前帧，别让滑块和年份框停在一个空档年份上
    const fr = curFrameObj();
    if (fr && fr.year !== focusYear) {
      focusYear = fr.year;
      setYear(fr.year, true);
      const tn = $("#tl-range"); if (tn) tn.value = Math.round(posOfYear(fr.year) * 1000);
      if ($("#inp-year")) $("#inp-year").value = fmtYear(fr.year);
    }
  }

  /* ---------------- 提示 ---------------- */
  function showTip(e, p) {
    const tip = $("#tooltip");
    const name = LANG !== "zh" ? p.en : p.zh;
    const cap = LANG !== "zh" ? p.capEn : p.cap;
    tip.innerHTML = `${name}<small>${LANG !== "zh" ? "capital" : "都"} · ${cap}</small>`;
    tip.classList.add("on");
    moveTip(e);
  }
  function moveTip(e) {
    const wrap = $("#svg-stage-wrap").getBoundingClientRect();
    const tip = $("#tooltip");
    tip.style.left = (e.clientX - wrap.left) + "px";
    tip.style.top = (e.clientY - wrap.top) + "px";
  }
  function hideTip() { $("#tooltip").classList.remove("on"); }

  /* ---------------- 搜索 ---------------- */
  function buildIndex() {
    const idx = [];
    DATA.stages.forEach(s => {
      s.events.forEach(e => idx.push({ type: "event", stage: s, year: e.year, label: e.text, sub: `${fmtYear(e.year)} · ${e.site}`, e }));
    });
    Object.entries(snapCache).forEach(() => {});
    return idx;
  }

  function curYear() {
    const st = stageOfFrame(curFrame);
    const fr = st ? st.frames.find(x => x.id === curFrame) : null;
    return fr ? fr.year : 0;
  }
  function midPointOfLine(geom) {
    if (!geom) return null;
    const line = geom.type === "LineString" ? geom.coordinates
      : geom.type === "MultiLineString" ? geom.coordinates[0] : null;
    if (!line || !line.length) return null;
    const m = line[Math.floor(line.length / 2)];
    return [m[0], m[1]];
  }
  async function doSearch(e) {
    const q = e.target.value.trim().toLowerCase();
    const ul = $("#search-results");
    ul.innerHTML = "";
    if (!q) return;
    ul.classList.remove("is-hidden");
    const hits = [];
    // 年份：输入 1600 / 前300 / -300 直接跳
    const ym = q.match(/^(?:前|bce\s*)?(\d{1,4})$/) || q.match(/^-(\d{1,4})$/);
    if (ym) {
      let y = parseInt(ym[1], 10);
      if (/^(前|bce)/.test(q) || q.startsWith("-")) y = -y;
      if (y >= -3300 && y <= 1947) hits.push({ label: fmtYear(y), sub: T[LANG].year + " · " + (LANG !== "zh" ? "jump to this year" : "跳到该年"), kind: "year", y });
    }
    // 断代 / 帧
    DATA.stages.forEach(s => {
      if ((s.zh + s.en).toLowerCase().includes(q)) hits.push({ label: s.zh, sub: "断代", kind: "stage", s });
      s.frames.forEach(f => {
        if (f.caption.toLowerCase().includes(q)) hits.push({ label: f.caption, sub: fmtYear(f.year), kind: "frame", fid: f.id });
      });
      s.events.forEach(ev => {
        if ((ev.text + ev.site + " " + (ev.text_en || "") + " " + (ev.site_en || "")).toLowerCase().includes(q))
          hits.push({ label: ev.text, sub: `${fmtYear(ev.year)} · ${ev.site}`, kind: "event", fid: s.frames[0].id, ev });
      });
    });
    // 势力：全时段索引
    const pi = DATA.polity_index || {}, pm = DATA.polity_meta || {};
    Object.keys(pi).forEach(pid => {
      const m = pm[pid] || {};
      if (((m.zh || "") + (m.en || "") + (m.cap || "") + (m.capEn || "")).toLowerCase().includes(q)) {
        hits.push({ label: LANG !== "zh" ? m.en : m.zh, sub: `${(LANG !== "zh" ? m.capEn : m.cap) || ""} · ${fmtYear(m.year || 0)}`, kind: "polityjump", fid: pi[pid][0], id: pid });
      }
    });
    // 势力：仅当前帧
    const snap = snapCache.get(curFrame);
    if (snap) snap.polities.forEach(p => {
      if ((p.zh + p.en).toLowerCase().includes(q))
        hits.push({ label: LANG !== "zh" ? p.en : p.zh, sub: LANG !== "zh" ? p.capEn : p.cap, kind: "polity", id: p.id });
    });
    // 人物略传
    Object.keys(FIGURES || {}).forEach(sid => {
      (FIGURES[sid] || []).forEach(f => {
        const hay = ((f.name || "") + " " + (f.en || "") + " " + (f.note || "") + " " + (f.note_en || "") + " " + (f.en_note || "")).toLowerCase();
        if (!hay.includes(q)) return;
        // 已有略传的人物不再重复出一条「图注人物」，直接走人物志
        if (PERSONS.some(pp => pp.zh === f.name || (f.en && pp.en === f.en))) return;
        const tf = frameForYear(f.y);
        hits.push({ label: LANG !== "zh" ? (f.en || f.name) : f.name, sub: `${fmtYear(f.y)} · ${LANG !== "zh" ? "figure" : "人物"}`, kind: "figure", f, fid: tf ? tf.frame.id : null });
      });
    });
    // 圣迹地名
    (SITES || []).forEach(st => {
      if (((st.zh || "") + " " + (st.en || "")).toLowerCase().includes(q)) {
        const tf = frameForYear(st.from);
        hits.push({ label: LANG !== "zh" ? st.en : st.zh, sub: `${fmtYear(st.from)} — ${fmtYear(st.to)} · ${LANG !== "zh" ? "site" : "圣迹"}`, kind: "site", st, fid: tf ? tf.frame.id : null });
      }
    });
    // 河川
    ((RIVERS_GEO && RIVERS_GEO.features) || []).forEach(r => {
      const en = (r.properties && r.properties.name) || "";
      const zh = (RIVER_ZH && RIVER_ZH[en]) || "";
      if (!en && !zh) return;
      if (!(en + " " + zh).toLowerCase().includes(q)) return;
      const mid = midPointOfLine(r.geometry);
      if (!mid) return;
      hits.push({ label: LANG !== "zh" ? en : (zh || en), sub: `${LANG !== "zh" ? "river" : "河川"} · ${fmtYear(curYear())}`, kind: "river", name: LANG !== "zh" ? en : (zh || en), lon: mid[0], lat: mid[1] });
    });
    // 旧岸古港
    if (PALEO && PALEO.sites) PALEO.sites.forEach(pt => {
      if (((pt.zh || "") + (pt.en || "") + " " + (pt.zh_note || "")).toLowerCase().includes(q))
        hits.push({ label: LANG !== "zh" ? pt.en : pt.zh, sub: `${LANG !== "zh" ? "Old port" : "古港"} · ${fmtYear(pt.year)}`, kind: "paleo", pt });
    });
    // 人物志
    PERSONS.forEach(p => {
      const hay = ((p.zh || "") + " " + (p.en || "") + " " + (p.alias || []).join(" ") + " " + (p.role || "") + " " + (p.site || "") + " " + (p.note || "")).toLowerCase();
      if (!hay.includes(q)) return;
      hits.push({ label: LANG !== "zh" ? (p.en || p.zh) : p.zh, sub: `${fmtYear((p.y || [0])[0])} · ${p.role || ""}`, kind: "personx", p });
    });
    // 人物行迹（bio 标题与正文）
    Object.keys(PBIO).forEach(nm => {
      PBIO[nm].forEach(bb => {
        const hay = ((bb.hz || "") + " " + (bb.tz || "") + " " + (bb.hz_en || "") + " " + (bb.site || "")).toLowerCase();
        if (!hay.includes(q)) return;
        const pp = PERSONS.find(x => x.zh === nm);
        if (!pp) return;
        hits.push({ label: (LANG !== "zh" && bb.hz_en ? bb.hz_en : bb.hz), sub: `${fmtYear(bb.y)} · ${nm}${bb.site ? " · " + bb.site : ""}`, kind: "bio", p: pp, bio: bb });
      });
    });
    // 地名志
    // 驿路
    ROUTES.forEach(r => {
      const hay = ((r.zh || "") + " " + (r.en || "") + " " + (r.a || "") + " " + (r.b || "")).toLowerCase();
      if (!hay.includes(q)) return;
      hits.push({ label: LANG !== "zh" ? r.en : r.zh, sub: `${r.a} — ${r.b}`, kind: "routex", r });
    });
    // 民变
    REVOLTS.forEach(v => {
      const hay = ((v.zh || "") + " " + (v.en || "") + " " + (v.place || "")).toLowerCase();
      if (!hay.includes(q)) return;
      hits.push({ label: LANG !== "zh" ? v.en : v.zh, sub: `${fmtYear(v.y0)} · ${v.place}`, kind: "revoltx", v });
    });
    GAZ.forEach(gp => {
      const hay = ((gp.zh || "") + " " + (gp.modern || "") + " " + (gp.en || "") + " " + (gp.alias || []).join(" ")).toLowerCase();
      if (!hay.includes(q)) return;
      hits.push({ label: gp.zh, sub: `${gp.modern} · ${LANG !== "zh" ? "place" : "地名"}`, kind: "placex", gp });
    });
    // 政权志（按志文命中）
    Object.keys(POLNOTES).forEach(pid => {
      const pn = POLNOTES[pid], m = (DATA.polity_meta || {})[pid] || {};
      const hay = ((m.zh || "") + " " + (m.en || "") + " " + (pn.note || "") + " " + (pn.note_en || "") + " " + (pn.alias || []).join(" ")).toLowerCase();
      if (!hay.includes(q)) return;
      if (hits.some(h => h.kind === "polityjump" && h.id === pid)) return;
      hits.push({ label: LANG !== "zh" ? (m.en || m.zh) : m.zh, sub: `${LANG !== "zh" ? "polity" : "政权"} · ${fmtSpan(pn.from, pn.to)}`, kind: "polityx", id: pid });
    });
    // 文献引文
    QUOTES.forEach(qt => {
      const hay = ((qt.zh || "") + " " + (qt.en || "") + " " + (qt.src || "")).toLowerCase();
      if (!hay.includes(q)) return;
      hits.push({ label: qt.zh.slice(0, 24), sub: qt.src, kind: "quotex", qt });
    });
    // 大区沿革
    ((REGIONS && REGIONS.features) || []).forEach(f => {
      const p3 = f.properties || {};
      if (!((p3.zh || "") + " " + (p3.en || "")).toLowerCase().includes(q)) return;
      const sg = (REGTRACK[p3.key] || []).filter(x => x.pid);
      hits.push({ label: LANG !== "zh" ? (p3.en || p3.zh) : p3.zh, sub: `${LANG !== "zh" ? "region" : "区域沿革"} · ${sg.length} ${LANG !== "zh" ? "spans" : "段"}`, kind: "regionx", k: p3.key });
    });
    // 关隘志
    PASSES.forEach(p2 => {
      if (((p2.zh || "") + " " + (p2.en || "") + " " + (p2.note || "")).toLowerCase().includes(q))
        hits.push({ label: LANG !== "zh" ? p2.en : p2.zh, sub: `${LANG !== "zh" ? "pass" : "关隘"} · ${p2.alt.toLocaleString()} ${LANG !== "zh" ? "m" : "米"}`, kind: "passx", p: p2 });
    });
    // 诗文
    POEMS.forEach(q2 => {
      if (((q2.zh || "") + " " + (q2.en || "") + " " + (q2.by || "") + " " + (q2.text || "")).toLowerCase().includes(q))
        hits.push({ label: LANG !== "zh" ? q2.en : q2.zh, sub: `${q2.by} · ${q2.when}`, kind: "poemx", q: q2 });
    });
    // 同年中国
    (DATA.stages || []).forEach(st => {
      const ch = CHINAERA[st.id];
      if (!ch) return;
      const hay = ((ch.dyn || "") + " " + (ch.dyn_en || "") + " " + (ch.items || []).map(x => x.text + " " + (x.text_en || "")).join(" ")).toLowerCase();
      if (!hay.includes(q)) return;
      hits.push({ label: (LANG !== "zh" ? "China · " : "同期中国 · ") + (LANG !== "zh" ? (ch.dyn_en || ch.dyn) : ch.dyn), sub: LANG !== "zh" ? (ch.span_en || ch.span) : ch.span, kind: "chinalist", st });
    });
    // 海港志
    PORTS.forEach(q3 => {
      if (((q3.zh || "") + " " + (q3.en || "") + " " + (q3.note || "") + " " + (q3.era || "")).toLowerCase().includes(q))
        hits.push({ label: LANG !== "zh" ? q3.en : q3.zh, sub: `${LANG !== "zh" ? "port" : "海港"} · ${q3.era}`, kind: "portx", q: q3 });
    });
    // 战役志
    BATTLES.forEach(q4 => {
      if (((q4.zh || "") + " " + (q4.site || "") + " " + (q4.sides || "") + " " + (q4.note || "")).toLowerCase().includes(q))
        hits.push({ label: LANG !== "zh" ? q4.site : q4.zh, sub: `${fmtYear(q4.y)} · ${q4.sides}`, kind: "battlex", q: q4 });
    });
    // 寺塔志
    TEMPLES.forEach(q5 => {
      if (((q5.zh || "") + " " + (q5.en || "") + " " + (q5.note || "") + " " + (q5.era || "")).toLowerCase().includes(q))
        hits.push({ label: LANG !== "zh" ? q5.en : q5.zh, sub: `${LANG !== "zh" ? "temple" : "寺塔"} · ${q5.era}`, kind: "templex", q: q5 });
    });
    // 城堡志
    FORTS.forEach(q6 => {
      if (((q6.zh || "") + " " + (q6.en || "") + " " + (q6.note || "") + " " + (q6.era || "")).toLowerCase().includes(q))
        hits.push({ label: LANG !== "zh" ? q6.en : q6.zh, sub: `${LANG !== "zh" ? "fort" : "城堡"} · ${q6.era}`, kind: "fortx", q: q6 });
    });
    const PRI = { year: -1, passx: 0.5, portx: 0.52, templex: 0.54, fortx: 0.56, battlex: 0.58, poemx: 0.6, chinalist: 6.1, routex: 0.5, revoltx: 0.55, regionx: 1.4, polityjump: 0, stage: 1, frame: 2, polityx: 2.5, figure: 3, bio: 3.2, personx: 3.5, site: 4, placex: 4.5, river: 5, polity: 6, quotex: 6.5, paleo: 7, event: 8 };
    // 与查询字面完全相同的项排在前面，其次按类型权重
    const exact = x => ((x.label || "").toLowerCase() === q ? 0 : 1);
    hits.sort((a, b) => exact(a) - exact(b) || (PRI[a.kind] ?? 9) - (PRI[b.kind] ?? 9));
    if (!hits.length) { ul.innerHTML = `<li class="empty">${T[LANG].empty}</li>`; return; }
    hits.slice(0, 30).forEach(h => {
      const li = document.createElement("li");
      li.innerHTML = `<b>${h.label}</b><em>${h.sub}</em>`;
      li.addEventListener("click", () => {
        $("#search-results").classList.add("is-hidden");
        if (h.kind === "year") { setYear(h.y); $("#inp-year").value = fmtYear(h.y); }
        else if (h.kind === "frame") gotoFrame(h.fid);
        else if (h.kind === "stage") gotoFrame(h.s.frames[0].id);
        else if (h.kind === "event") { gotoFrame(h.fid); focusSite(h.ev); }
        else if (h.kind === "polity") highlightPolity(h.id);
        else if (h.kind === "site") {
          const go = h.fid ? gotoFrame(h.fid) : Promise.resolve();
          go.then(() => focusSite({ lon: h.st.lon, lat: h.st.lat, site: LANG !== "zh" ? h.st.en : h.st.zh }));
        }
        else if (h.kind === "regionx") openLore("regionx", h.k);
        else if (h.kind === "passx") openLore("passx", h.p);
        else if (h.kind === "portx") openLore("portx", h.q);
        else if (h.kind === "battlex") openLore("battlex", h.q);
        else if (h.kind === "templex") openLore("templex", h.q);
        else if (h.kind === "fortx") openLore("fortx", h.q);
        else if (h.kind === "poemx") openLore("poemx", h.q);
        else if (h.kind === "chinalist") openLore("chinalist", { st: h.st });
        else if (h.kind === "river") {
          focusSite({ lon: h.lon, lat: h.lat, site: h.name });
        }
        else if (h.kind === "paleo") {
          const cb = $("#chk-paleo"); if (cb && !cb.checked) { cb.checked = true; $("#gl-paleo").style.display = ""; fadePaleo(0); }
          const st = stageOfFrame(curFrame), fr = st ? st.frames.find(x => x.id === curFrame) : null;
          fadePaleo(fr ? fr.year : 0);
          focusSite({ lon: h.pt.lon, lat: h.pt.lat, site: LANG !== "zh" ? h.pt.en : h.pt.zh });
          toast(`${LANG !== "zh" ? h.pt.en : h.pt.zh} — ${LANG !== "zh" ? h.pt.en_note : h.pt.zh_note}`);
        }
        else if (h.kind === "polityjump") { gotoFrame(h.fid).then(() => highlightPolity(h.id)); }
        else if (h.kind === "personx") { openLore("person", h.p); }
        else if (h.kind === "bio") { jumpToYear(h.bio.y); openLore("person", h.p); }
        else if (h.kind === "routex") { jumpToYear(h.r.y0); openLore("routex", h.r); }
        else if (h.kind === "revoltx") { jumpToYear(h.v.y0); openLore("revoltx", h.v); }
        else if (h.kind === "placex") { openLore("place", h.gp); }
        else if (h.kind === "polityx") { openLore("polity", { id: h.id }); }
        else if (h.kind === "quotex") { openLore("quote", h.qt); }
        else if (h.kind === "figure") {
          const nm = LANG !== "zh" ? (h.f.en || h.f.name) : h.f.name;
          const go = h.fid ? gotoFrame(h.fid) : Promise.resolve();
          go.then(() => {
            const li = [...document.querySelectorAll("#p-figures li")].find(x => x.querySelector(".fig-name")?.textContent === nm);
            if (!li) return;
            document.querySelectorAll("#p-figures li").forEach(x => x.classList.remove("is-now"));
            li.classList.add("is-now");
            li.scrollIntoView({ block: "nearest", behavior: "smooth" });
          });
        }
      });
      ul.appendChild(li);
    });
  }

  /* ---------------- 语言 ---------------- */
  /* ---------------- 长文档（原 about.html / story.html，收进单文件） ---------------- */
  const DOC_PAGES = {
 "guide": {
  "zh": "<div class=\"doc-body\">\n  <div class=\"doc-kicker\" style=\"margin-top:22px\">五天竺图谱 · FIVE INDIAS ATLAS</div>\n  <h1>使用说明与凡例</h1>\n  <p class=\"doc-lead\">一张可拖动、可按年推进的印度次大陆历史地图。五十一历史大区为最小着色单元，二十八帧覆盖前 3300 年至 1947 年。</p>\n  <h2>一 · 怎么操作</h2>\n  <ul>\n    <li>拖动地图平移，滚轮或双指缩放，双击放大，松手带一点惯性；右下角「复位视图」回到全图，比例尺随缩放换算。</li>\n    <li>拖动底部色带、点击某一段断代，或在右侧输入年份，都可切换帧。</li>\n    <li>播放钮从当前年份连续推进，点击倍速可在 0.5× / 1× / 2× / 4× 间切换。</li>\n    <li>「寻址小测」有三种玩法：<b>寻址</b>给大区名，在地图上点出来，答错会标出方位；<b>排年代</b>给四个人名，按生年由早到晚依次点选，交卷后标出正确次序；<b>接句</b>给一段诗文的上句，从四项中挑出下一句，答后补出全篇与出处。三式各八题。</li>\n    <li>键盘：<code>←</code> <code>→</code> 逐节点跳转，<code>空格</code> 播放或暂停，<code>+</code> <code>-</code> 缩放，<code>0</code> 复位，<code>/</code> 聚焦搜索；搜索结果用 <code>↑</code> <code>↓</code> 选、<code>回车</code> 跳、<code>Esc</code> 收起。</li>\n    <li>点击地图上的势力色块或图例条目可高亮；点击右栏事件会定位到该地点。</li>\n    <li>右上「图层」八类开关：势力疆域、国名、大区界线、河川、圣迹地名、史迹、地形晕渲、旧岸古港；海纹为底图装饰，不单列开关。</li>\n    <li>地图右缘「全图」标签收起右栏；手机上点地图空白处可收起史志抽屉。</li>\n    <li>右上 <code>⋯</code>：「复制此刻的链接」把当前帧做成可分享的地址，「存下这一帧 · 图片」把眼前这幅图连同题签导出为 PNG。</li>\n    <li>右栏首段为「帧记」，随每一帧更换：同一断代的两帧，所记的事也不同；其下才是这一断代的总述。</li>\n    <li>右栏「人物 · 略传」每人可点开：生卒、身份、小传、关联史事、同代人物；点同代人物换人，点「跳到这一年」把年表拨到该年。</li>\n    <li>图例每个政权名后的小「志」，可读该政权的本末；侧栏「文献 · 引文」点开可见出处与按语。</li>\n    <li>放大后地图上会出现历史大区名（如摩揭陀、哲罗），点它可读该区两千余年的归属沿革。</li>\n  </ul>\n  <h2>二 · 什么是「大区」</h2>\n  <p>以摩揭陀、憍萨罗、羯陵伽、哲罗、朱罗、潘地亚等五十一个大区为最小单元，把每个断代的势力归属折算为整块色块。同一帧内一个大区只归一个势力，因此不会出现叠色、飞地或界线穿插。大区边界取现代行政单元的归并，不是历史疆界。</p>\n  <h2>三 · 断代与帧</h2>\n  <p>十四断代、二十八帧。首段自前 3300 年始，1947 年终。年表为线性刻度，近世断代在幅度上被压缩，这是刻度的代价，不是史实的比例。</p>\n  <h2>四 · 边界性质</h2>\n  <p>古代王朝没有现代国界。色块表示「势力所及」，河间、丛林、边地往往只是羁縻或朝贡；着色深浅与面积都不表示控制强度。近现代帧的土邦与英属省亦按大区归并，仅作示意。</p>\n  <h2>五 · 数据与许可</h2>\n  <ul>\n    <li>行政底图：GADM 4.1（印度到县，邻国到一级），经合并、简化后归并为五十一大区。</li>\n    <li>地形：AWS Open Data Terrain Tiles（SRTM / GMTED2010 / ETOPO 合成），hillshade 315°/45°。</li>\n    <li>年代与事件：《政事论》《大唐西域记》、各家印度史及维基百科年表校订。</li>\n    <li>本项目为独立的历史地图习作，版式与引擎参考「大和物语」日本令制国图。</li>\n  </ul>\n  <h2>六 · 志书</h2>\n  <p>地图之外另立十四部志书，或随断代更换，或通览全图：</p>\n  <ul>\n    <li><b>人物志</b>五百七十七人，分属十四代，各记生卒、身份、小传；五百七十七人皆有行迹，共一千三百二十三条，逐年系事、可点地定位。</li>\n    <li><b>地名志</b>二百一十九条，古称与今地对校：梵名、巴利名、汉译名并列，附今属与词源。</li>\n    <li><b>政权志</b>九十二条，记都城、起讫与制度大略；其中五十二家另分「立国、极盛、亡」三段细述，同一帧并存诸政权可互跳。</li>\n    <li><b>文献</b>一百三十条，自《梨俱吠陀》至宪法序言与真纳十四点，均附原文对照与按语。</li>\n    <li><b>区域沿革</b>五十一大区各一条：点地图上的大区名，或搜区名，可读此区二十八帧换了几个主人、各在哪一年、最长一段属谁，「看这一帧」直接跳到那一帧。</li>\n    <li><b>关隘志</b>二十三处山口，自开伯尔、波伦至帕尔加特，记海拔、所属与扼守之要；点「定位」可落到图上。</li>\n    <li><b>寺塔志</b>二十六处，自桑奇、摩诃菩提、阿旃陀、埃洛拉至坦贾武尔、科纳拉克、卡朱拉霍、贾玛清真寺、果阿仁慈耶稣堂，记起讫、宗派与存毁。</li>\n    <li><b>城堡志</b>二十座，自奇托尔、贡布尔加尔、瓜利尔至赖格尔、戈尔孔达、拉合尔堡，记筑者、扼守之要与几次易手。</li>\n    <li><b>海港志</b>二十二处码头，自罗塔尔、穆吉里斯至卡利卡特、苏拉特、孟买，记开港年代、所属与兴废；点「定位」可落到图上。</li>\n    <li><b>战役志</b>二十役，自跋阇之役至德里之围，记年份、双方与何以改图；点「定位」落到战场。</li>\n    <li><b>诗文</b>三十八段，自《梨俱吠陀》创造之歌至一九四七年的午夜演说，梵、巴利、泰米尔、印地、乌尔都、孟加拉诸语并列拉丁转写、中译与按语。关隘、海港、战役、寺塔、城堡、诗文与「同年中国」对照在右上 <code>⋯</code> 中打开，亦可搜索直达。</li><li><b>驿路</b>十四条，自北方大道、南方大道至大干道、中国海路与茶马道，各记起讫、里程与道上所见；每条可在地图上定位。</li><li><b>民变</b>十二起，自一七六〇年桑亚西起义至一九四六年特伦甘纳与皇家海军起义，各记缘由、经过与结局；每起可在地图上定位。</li>\n  </ul>\n  <p>史事三百五十六条，较初版增一倍余，多补社会、工艺、海贸与地方之变，不专记征伐。</p>\n  <p>右栏末尾另有「同期寰宇」与「同期唐土」两段：「同期唐土」每代四至六条，列中国同时之大事，自良渚、殷墟甲骨至洋务、辛亥，点这一段可展开十四断代的中国对照表，看清印度每一代时华夏在做什么；「同期寰宇」每代四至五条，自亚历山大东征至联合国成立，以便与印度之变对照。</p>\n  <p class=\"doc-note\">所有边界均为据史籍的示意性复原，不可用作权威或测绘依据。若发现年代或归属有误，请以史料为据指出，图上可改。</p>\n</div>",
  "en": "<div class=\"doc-body\">\n<p class=\"doc-kicker\">FIVE INDIAS ATLAS</p>\n<h1>How to read this map</h1>\n<p class=\"doc-lead\">A draggable, year-by-year historical atlas of the Indian subcontinent. Fifty-one historical regions are the smallest unit of colour; twenty-eight frames run from 3300 BCE to 1947.</p>\n<h2>1 · Moving about</h2>\n<ul>\n<li>Drag to pan, scroll or pinch to zoom, double-click to zoom in. <em>Reset view</em> returns to the whole map; the scale bar follows the zoom.</li>\n<li>Drag the bottom band, click a period, or type a year to change frame.</li>\n<li>Play advances year by year; the speed button cycles 0.5× / 1× / 2× / 4×.</li>\n<li>Keys: <code>←</code> <code>→</code> step frames, <code>space</code> plays, <code>+</code> <code>-</code> zoom, <code>0</code> resets, <code>/</code> focuses search.</li>\n<li>The quiz has three modes: <em>locate</em> (name a region, click it), <em>order</em> (put four lives in date order) and <em>finish the verse</em> (choose the closing line of a passage, then read the whole text). Eight questions each.</li>\n<li>Click a coloured region, a legend entry or an event to highlight or locate it.</li>\n<li><em>Layers</em> holds eight switches: polity fills, names, region outlines, rivers, sites and shrines, milestones, hillshade, and old shores. The sea ornament belongs to the base plate and is always on.</li>\n<li>In <em>⋯</em>: copy the link to this frame, or save the frame as a PNG plate.</li>\n<li>Every name under <em>Persons</em> opens a note: dates, office, life, related events, contemporaries. Contemporaries switch the panel; <em>Go to this year</em> moves the timeline.</li>\n<li>The small “note” after a polity in the legend opens its account; quotations in the side column open with source and comment.</li>\n<li>Zoom in and the historical region names appear; click one to read how that region changed hands over two thousand years.</li>\n</ul>\n<h2>2 · What a “region” is</h2>\n<p>Magadha, Koshala, Kalinga, Chera, Chola, Pandya and their neighbours: fifty-one blocks with stable geographic meaning. Every frame assigns each block to one power, so one colour means one ruler. The lines follow modern administrative unions, not historical frontiers.</p>\n<h2>3 · Periods and frames</h2>\n<p>Fourteen periods, twenty-eight frames, on a linear scale. Later centuries are compressed by the scale itself — a cost of the ruler, not a claim about history.</p>\n<h2>4 · What the borders mean</h2>\n<p>Ancient states had no borders in the modern sense. A colour means “influence reached here”; riverine, forested and frontier tracts were often tributary at most. Depth of colour and size of area say nothing about how tightly a place was held.</p>\n<h2>5 · Data</h2>\n<ul>\n<li>Base: GADM 4.1, merged and simplified into fifty-one regions.</li>\n<li>Terrain: AWS Open Data Terrain Tiles, hillshade 315°/45°.</li>\n<li>Dates and events: Arthashastra, the Great Tang Records, standard histories and Wikipedia chronologies, cross-checked.</li>\n<li>An independent exercise in historical cartography; layout and engine follow the Nihon map of “Yamato Monogatari”.</li>\n</ul>\n<h2>6 · The registers</h2>\n<p>Fourteen registers: a few change with the period, the rest span the whole map.</p>\n<ul>\n<li><b>Persons</b>, 577 across fourteen periods, each with dates, office and a short life, plus two stops apiece on the map.</li>\n<li><b>Places</b>, 219 entries pairing the old name with the modern site, with etymology.</li>\n<li><b>Persons in motion</b>: all 577 carry dated itineraries, 1303 stops in all, each locatable on the map.</li>\n<li><b>Polities</b>, 92 accounts of seat and span, of which 52 add separate sections on foundation, height and fall; powers of the same frame link to one another.</li>\n<li><b>Sources</b>, 130 passages from the Rigveda to the Constitution and the Fourteen Points, each with text and comment.</li>\n<li><b>Region through time</b>, one account for each of the 51 regions: click a region name on the map, or search it, to see how many powers held it across the 28 frames, in which years, and which held it longest.</li>\n<li><b>Temples</b>, 26 shrines from Sanchi and Bodh Gaya through Ajanta and Ellora to Thanjavur, Konark, Khajuraho, the Jama Masjid and Bom Jesus, with dates, faith and what survives.</li>\n<li><b>Forts</b>, 20 strongholds from Chittor and Kumbhalgarh to Raigad, Golconda and Lahore, with builder, site and the hands they passed through.</li>\n<li><b>Ports</b>, 22 harbours from Lothal and Muziris to Calicut, Surat and Bombay, with their opening years and fortunes; each can be located.</li>\n<li><b>Battles</b>, 20 fields from the Vajji war to the siege of Delhi, with the year, the sides and how the map changed after; each can be located.</li>\n<li><b>Passes</b>, 23 mountain gates from the Khyber and the Bolan to the Palghat, with altitude and what they commanded; each can be located on the map.</li>\n<li><b>Poetry</b>, 38 passages from the Hymn of Creation to the midnight speech of 1947, in Sanskrit, Pali, Tamil, Hindi, Urdu and Bengali, each with transliteration, translation and a note. Passes, ports, battles, temples, forts, poetry and the China table open from <code>⋯</code> and are searchable.</li>\n</ul>\n<p>Events now number 356, more than twice the first edition, weighted towards craft, trade and local change rather than battles alone.</p>\n<p>Each period also carries a short <b>world chronicle</b>, four or five dated entries from Alexander's march to the founding of the United Nations, so that Indian change can be read against events abroad. A <b>China</b> strip gives four to six dated entries for the same centuries; clicking it opens the full table across all fourteen periods.</p>\n<p class=\"doc-note\">All boundaries are schematic reconstructions, not survey data. Point out a wrong date or owner and it can be fixed: one frame lives in one line of the data pipeline.</p>\n</div>"
 },
 "story": {
  "zh": "<div class=\"doc-body\">\n  <div class=\"doc-kicker\" style=\"margin-top:22px\">制作笔记 · MAKING OF</div>\n  <h1>为什么按「大区」着色</h1>\n  <p class=\"doc-lead\">做印度历史地图，绕不开一个麻烦：孔雀、笈多、莫卧儿这类帝国，从来没有现代意义上的边界。史书给的是「某王征服某地」，考古给的是文化分布，行政档案只有近两百年。三条线对不上。</p>\n  <h2>一 · 放弃画边界线</h2>\n  <p>最早试过按史料逐段手绘，结果同一位王在不同书里疆域差出一倍，图上一层一层的套色也读不出信息。于是改成：先把次大陆切成五十一片有稳定地理含义的大区，再判断每一帧里这块地归谁。色块只有归属，没有强弱，读者不会把推定的边界误当成测绘结果。</p>\n  <h2>二 · 一区一主</h2>\n  <p>同一帧内一个大区只能归一个势力。这条硬约束在生成脚本里校验，冲突直接报错。好处是图上永远不会出现叠色、飞地、界线互相穿插；代价是藩属、羁縻、双主之地只能择一。取舍写在每一帧的旁注里。</p>\n  <h2>三 · 地形不是装饰</h2>\n  <p>底图用 AWS 公开高程瓦片拼成，重投影到墨卡托后做 315°/45° 晕渲，再按高程分层配色。开伯尔山口、波伦山口、德干高原的雨影带、恒河与印度河的冲积平原，这些决定了军队和商队怎么走，比任何一条国界线都稳定。</p>\n  <h2>四 · 与「大和物语」的关系</h2>\n  <p>版式取自日本令制国那张图：米纸底、朱砂、细字标、右栏编年、底部比例色带。同一套视觉语言换一片大陆，读者不必重新学怎么读图。引擎与数据结构重写，只保留设计约定。</p>\n  <h2>五 · 还没做完的</h2>\n  <ul>\n    <li>海岸线在 GADM 县级单元并集处留有五到十公里的缝隙，现以地形本色呈现。</li>\n    <li>小国在默认缩放下只显示都城点，需放大才见国名。</li>\n    <li>二十八帧的势力归属仍在逐帧复核，尤其德干与东北部。</li>\n  </ul>\n  <p class=\"doc-note\">发现错误请直接指出具体帧与区块，改起来很快：一帧的归属写在数据管线里，重跑一次即可重建全站。</p>\n</div>",
  "en": "<div class=\"doc-body\">\n<p class=\"doc-kicker\">MAKING OF</p>\n<h1>Why colour by region</h1>\n<p class=\"doc-lead\">Any map of Indian history runs into the same trouble: Mauryas, Guptas and Mughals never had borders in the modern sense. Texts give conquests, archaeology gives culture areas, archives cover two centuries. The three do not agree.</p>\n<h2>1 · Give up on drawing frontiers</h2>\n<p>The first attempt traced frontiers from the sources. The same king's realm came out twice as large in a different book, and stacked tints told the reader nothing. So the map was rebuilt the other way round: cut the subcontinent into fifty-one regions with stable geographic meaning, then decide, frame by frame, who held each one.</p>\n<h2>2 · One region, one ruler</h2>\n<p>A region can belong to only one power in a frame. The build script enforces it and fails on conflict. The map therefore never shows overlapping colour, enclaves or interleaved lines; the price is that tributaries and condominiums must be assigned to one side, and each frame's note says which.</p>\n<h2>3 · Terrain is not decoration</h2>\n<p>The relief is assembled from public elevation tiles, reprojected and shaded at 315°/45°. The Khyber and Bolan passes, the rain shadow of the Deccan, the alluvium of the Ganges and Indus decide how armies and caravans move — steadier facts than any frontier line.</p>\n<h2>4 · Under the aegis of “Yamato”</h2>\n<p>The layout comes from the Japanese province map: rice-paper ground, vermilion, small type, a chronicle column on the right, a proportional band below. One visual language across a second continent, so nothing has to be relearned. The engine and data structures are new.</p>\n<h2>5 · Still to do</h2>\n<ul>\n<li>Coastlines leave five-to-ten-kilometre gaps where county unions meet; terrain shows through.</li>\n<li>Small states appear only as capital dots until you zoom in.</li>\n<li>Ownership of all twenty-eight frames is still being rechecked, the Deccan and the north-east above all.</li>\n</ul>\n<p class=\"doc-note\">If something is wrong, name the frame and the block: an assignment is one line in the pipeline, and the whole atlas rebuilds in a minute.</p>\n</div>"
 }
};

  function applyLang() {
    document.documentElement.lang = LANG === "zh" ? "zh" : LANG === "en" ? "en" : "hi";
    if (typeof buildPhysLabels === "function" && document.querySelector("#gl-phys")) buildPhysLabels();
    const t = T[LANG];
    $("#t-brand").textContent = t.brand;
    $("#t-sub").textContent = t.sub;
    const elLayers = $("#t-layers"); if (elLayers) elLayers.textContent = t.layers;
    $("#t-stage").textContent = t.stage;
    $("#t-events").textContent = t.events;
    const elFig = $("#t-figures"); if (elFig) elFig.textContent = t.figures || (LANG !== "zh" ? "Figures" : "人物 · 略传");
    const elSeat = $("#t-seat-label"); if (elSeat) elSeat.textContent = t.seatLabel;
    const elTp = $("#t-toggle-pane"); if (elTp) elTp.textContent = t.togglePane;
    const elReset = $("#act-reset-camera span"); if (elReset) elReset.textContent = t.reset;
    const elUnit = $("#inp-year"); if (elUnit) elUnit.setAttribute("aria-label", LANG !== "zh" ? "Year" : "年份");
    $("#t-year").textContent = t.year;
    $("#search-input").placeholder = t.ph;
    const pr = $("#promo-text");
    if (pr) pr.textContent = LANG === "zh" ? "初来？" : LANG === "hi" ? "नए हैं?" : "New here?";
    const pb = LANG === "zh"
      ? { first: "从哈拉帕看起", find: "找一处地名", random: "换一帧", quiz: "寻址小测" }
      : LANG === "hi"
      ? { first: "हड़प्पा से शुरू करें", find: "स्थान खोजें", random: "दूसरा दृश्य", quiz: "क्षेत्र प्रश्नोत्तरी" }
      : { first: "Start at Harappa", find: "Find a place", random: "Another frame", quiz: "Region quiz" };
    document.querySelectorAll("[data-promo]").forEach(b => { const v = pb[b.dataset.promo]; if (v) b.textContent = v; });
    $("#about-body").innerHTML = t.about;
    $("#btn-lang").querySelector("span").textContent = LANG === "zh" ? "EN" : LANG === "en" ? "देव" : "中";
    document.querySelectorAll("[data-zh][data-en]").forEach(el => {
      const v = el.dataset[LANG === "zh" ? "zh" : LANG === "hi" ? (el.dataset.hi || el.dataset.en) : "en"];
      if (v) el.textContent = v;
    });
    document.title = LANG === "zh" ? "五天竺图谱 · 天竺历史地图" : LANG === "hi" ? "भारतवर्ष · भारत का ऐतिहासिक नक्शा" : "Five Indias Atlas";
    const sBody = $("#src-body");
    if (sBody && sBody.innerHTML) { sBody.innerHTML = SRC_DOC[LANG] || SRC_DOC.zh; const st2 = $("#src-title"); if (st2) st2.textContent = LANG !== "zh" ? "Sources" : "资料来源"; }
    document.querySelectorAll("[data-en]").forEach(el => {
      if (!el.dataset.zh) el.dataset.zh = el.textContent;
      el.textContent = LANG === "zh" ? el.dataset.zh : (LANG === "hi" ? (el.dataset.hi || el.dataset.en) : el.dataset.en);
      if (el.dataset.ariaEn) {
        if (!el.dataset.ariaZh) el.dataset.ariaZh = el.getAttribute("aria-label") || "";
        el.setAttribute("aria-label", LANG !== "zh" ? el.dataset.ariaEn : el.dataset.ariaZh);
      }
    });

    if (geneMode) { if (geneKey) renderGenealogy(geneKey); else genePlaceholder(); }
    buildPaleo();
    if (RIVERS_GEO) buildRivers(RIVERS_GEO);

    if (DATA) {
      buildTimeline();
      const st = curStage || DATA.stages[0];
      const fid = curFrame || st.frames[0].id;
      gotoFrame(fid, { silent: true });
    }
  }

  function syncLangInUrl() {
    const q = new URLSearchParams(location.search);
    if (LANG !== "zh") q.set("lang", "en"); else q.delete("lang");
    history.replaceState(null, "", "?" + q.toString());
  }

  function toggleLang() {
    const svg = $("#atlas");
    const pane = $("#chronicle-pane");
    const keepPane = pane ? pane.scrollTop : 0;
    if (svg) svg.classList.add("is-lang-switch");
    LANG = LANG === "zh" ? "en" : LANG === "en" ? "hi" : "zh";
    localStorage.setItem("bharat-lang", LANG);
    applyLang();
    if (pane && keepPane) {
      // 重排后把右栏滚回原处，别让读一半的段落跳回顶部
      pane.scrollTop = keepPane;
      requestAnimationFrame(() => { if (pane.scrollTop !== keepPane) pane.scrollTop = keepPane; });
    }
    if (svg) requestAnimationFrame(() => requestAnimationFrame(() => svg.classList.remove("is-lang-switch")));
    syncLangInUrl();
  }

  function openPanel() { if (window.innerWidth <= 900) $("#workspace-body").classList.add("pane-open"); }

  const isLocal = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    if (isLocal) {
      navigator.serviceWorker.getRegistrations().then(rs => rs.forEach(r => r.unregister())).catch(() => {});
      caches && caches.keys && caches.keys().then(ks => ks.forEach(k => caches.delete(k))).catch(() => {});
    } else {
      window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
    }
  }

  boot();
})();
