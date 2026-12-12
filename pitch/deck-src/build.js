const pptxgen = require("pptxgenjs");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");
const Fi = require("react-icons/fi");
const { applyTheme } = require(process.env.APPLY_THEME || "./apply_theme.js");

const THEME = {
  name: "Common Ground",
  headFontFace: "Arial",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "1B1F3B", lt1: "FFFFFF", dk2: "4A5078", lt2: "EEF0FA",
    accent1: "FF6B5B", accent2: "7C83FD", accent3: "2EC4B6", accent4: "FFB347",
    accent5: "B9BEDD", accent6: "E85D75", hlink: "7C83FD", folHlink: "4A5078",
  },
};
const HEX = THEME.colors;

async function icon(Comp, color, size = 256) {
  const svg = ReactDOMServer.renderToStaticMarkup(React.createElement(Comp, { color: "#" + color, size: String(size) }));
  const buf = await sharp(Buffer.from(svg)).png().toBuffer();
  return "image/png;base64," + buf.toString("base64");
}

(async () => {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5
  pres.title = "Common Ground";
  pres.author = "Team KLUSKI";
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  const C = pres.SchemeColor;
  const W = 13.333;

  // ---------- Layouts ----------
  pres.defineSlideMaster({
    title: "DARK",
    background: { color: C.text1 },
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: 0.7, y: 0.6, w: 11.9, h: 1.2, fontSize: 40, bold: true, color: C.background1, fontFace: THEME.headFontFace, valign: "top", align: "left", margin: 0 }, text: "" } },
    ],
  });
  pres.defineSlideMaster({
    title: "LIGHT",
    background: { color: C.background1 },
    margin: [0.5, 0.6, 0.6, 0.6],
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: 0.7, y: 0.45, w: 11.9, h: 0.95, fontSize: 34, bold: true, color: C.text1, fontFace: THEME.headFontFace, valign: "top", align: "left", margin: 0 }, text: "" } },
      { text: { text: "Common Ground  ·  Talk to the Future 2026", options: { x: 0.7, y: 7.0, w: 6, h: 0.3, fontSize: 10, color: C.text2, margin: 0 } } },
    ],
    slideNumber: { x: 12.2, y: 7.0, w: 0.5, h: 0.3, fontSize: 10, color: C.text2, align: "right" },
  });

  const ic = {
    book: await icon(Fi.FiBookOpen, HEX.lt1),
    check: await icon(Fi.FiCheckCircle, HEX.lt1),
    eye: await icon(Fi.FiEye, HEX.lt1),
    package: await icon(Fi.FiPackage, HEX.accent3),
    msg: await icon(Fi.FiMessageSquare, HEX.accent3),
    wifi: await icon(Fi.FiWifi, HEX.accent3),
    help: await icon(Fi.FiHelpCircle, HEX.accent1),
    arrow: await icon(Fi.FiArrowRight, HEX.accent5),
    phone: await icon(Fi.FiPhoneCall, HEX.lt1),
  };

  const txt = (slide, text, opts) => slide.addText(text, Object.assign({ isTextBox: true, margin: 0, fontFace: THEME.bodyFontFace }, opts));

  // ---------- 1. Title ----------
  pres.addSection({ title: "Pitch" });
  let s = pres.addSlide({ masterName: "DARK", sectionTitle: "Pitch" });
  s.addShape(pres.shapes.OVAL, { x: 7.5, y: 1.4, w: 4.0, h: 4.0, fill: { color: C.accent1, transparency: 35 }, line: { type: "none" }, objectName: "Circle you" });
  s.addShape(pres.shapes.OVAL, { x: 9.0, y: 1.4, w: 4.0, h: 4.0, fill: { color: C.accent2, transparency: 35 }, line: { type: "none" }, objectName: "Circle me" });
  txt(s, "what is meant", { x: 9.0, y: 3.15, w: 2.5, h: 0.5, fontSize: 16, bold: true, color: C.background1, align: "center", objectName: "Overlap label" });
  txt(s, "Common Ground", { x: 0.7, y: 2.0, w: 6.6, h: 1.2, fontSize: 54, bold: true, color: C.background1, fontFace: THEME.headFontFace, objectName: "Name" });
  txt(s, "Say it your way. Be understood as you meant it.", { x: 0.7, y: 3.3, w: 6.4, h: 1.0, fontSize: 22, italic: true, color: C.accent5, objectName: "Tagline" });
  txt(s, "Talk to the Future  ·  WorldDirect challenge  ·  12 December 2026", { x: 0.7, y: 6.4, w: 8, h: 0.4, fontSize: 12, color: C.accent5, objectName: "Event" });
  s.addNotes("Open with the purpose: Nobody should be misunderstood. Our mission is to close the gap between what people say and what they mean, across cultures, across expertise and across generations.");

  // ---------- 2. Problem ----------
  s = pres.addSlide({ masterName: "LIGHT", sectionTitle: "Pitch" });
  s.addText("We solved words. We never solved meaning", { placeholder: "title" });
  const cases = [
    { tag: "Across cultures", said: "“Your design has three errors.”", meant: "Let’s fix it together by Friday.", heard: "You failed." },
    { tag: "Across expertise", said: "“There is a 5% risk.”", meant: "It is safe to go ahead.", heard: "It is dangerous." },
    { tag: "Across generations", said: "“Call me when you have time.”", meant: "I miss you. Please call this week.", heard: "No rush." },
  ];
  cases.forEach((c, i) => {
    const x = 0.7 + i * 4.05;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.6, w: 3.8, h: 4.45, rectRadius: 0.15, fill: { color: C.background2 }, line: { type: "none" }, objectName: `Case ${i + 1}` });
    txt(s, c.tag.toUpperCase(), { x: x + 0.3, y: 1.85, w: 3.2, h: 0.35, fontSize: 12, bold: true, color: C.accent2, charSpacing: 2 });
    const rows = [["SAID", c.said, C.text1], ["MEANT", c.meant, C.text1], ["HEARD", c.heard, C.accent1]];
    rows.forEach((r, j) => {
      const y = 2.35 + j * 1.2;
      txt(s, r[0], { x: x + 0.3, y, w: 3.2, h: 0.3, fontSize: 11, bold: true, color: C.text2 });
      txt(s, r[1], { x: x + 0.3, y: y + 0.3, w: 3.2, h: 0.8, fontSize: 16, bold: j === 2, color: r[2], valign: "top" });
    });
  });
  txt(s, "Every one of these is translated perfectly in 2026. And still misunderstood.", { x: 0.7, y: 6.25, w: 11.9, h: 0.5, fontSize: 18, bold: true, color: C.text1 });
  s.addNotes("Tell the three stories. A German engineer says your design has three errors; he means let's fix it together, his Japanese partner hears you failed. An engineer says 5% risk, means safe, the CEO hears dangerous. Grandma says call me when you have time, means I miss you, her grandson hears no rush. Every one is translated perfectly and still misunderstood. Backup fact: communication failures were a factor in 30% of 23,658 US malpractice cases (CRICO).");

  // ---------- 3. Insight ----------
  s = pres.addSlide({ masterName: "DARK", sectionTitle: "Pitch" });
  s.addText("We confirm everything except understanding", { placeholder: "title" });
  const tiles = [
    { img: ic.package, label: "Parcel", state: "Tracked", ok: true },
    { img: ic.msg, label: "Message", state: "Read", ok: true },
    { img: ic.wifi, label: "Data packet", state: "Delivered", ok: true },
    { img: ic.help, label: "Meaning", state: "Understood?", ok: false },
  ];
  tiles.forEach((t, i) => {
    const x = 0.7 + i * 3.05;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 2.2, w: 2.75, h: 3.3, rectRadius: 0.15, fill: { color: C.text2, transparency: t.ok ? 40 : 0 }, line: t.ok ? { type: "none" } : { color: C.accent1, width: 2 }, objectName: `Tile ${t.label}` });
    s.addImage({ data: t.img, x: x + 0.9, y: 2.6, w: 0.95, h: 0.95, altText: t.label });
    txt(s, t.label, { x: x + 0.2, y: 3.8, w: 2.35, h: 0.45, fontSize: 18, color: C.background1, align: "center" });
    txt(s, t.state, { x: x + 0.2, y: 4.35, w: 2.35, h: 0.6, fontSize: 24, bold: true, color: t.ok ? C.accent3 : C.accent1, align: "center" });
  });
  txt(s, "Communication today is one-way and stateless. Every message starts from zero, and nothing tells you whether it landed.", { x: 0.7, y: 5.95, w: 11.9, h: 0.8, fontSize: 18, color: C.accent5 });
  s.addNotes("The insight: meaning doesn't live in words, it lives in the shared ground between two people. We have tracking for parcels, read receipts for messages, the internet confirms every packet. Nothing confirms that we were understood.");

  // ---------- 4. Solution ----------
  s = pres.addSlide({ masterName: "LIGHT", sectionTitle: "Pitch" });
  s.addText("A shared meaning layer, owned by the relationship", { placeholder: "title" });
  const pillars = [
    { img: ic.book, col: C.accent2, head: "The dictionary of us", body: "Learns how two people or a team mean things. “When Mum says ‘when you have time’, she means this week.” Both sides see it, confirm it, correct it." },
    { img: ic.check, col: C.accent3, head: "Understood receipts", body: "Not just seen, but understood as meant. When the gap is too big, it asks instead of rewriting: “Do you agree, or do you want to pause?”" },
    { img: ic.eye, col: C.accent1, head: "The unsaid, surfaced", body: "Spots the assumptions nobody says out loud, like “she knows the deadline moved”, and brings them up before they cause damage." },
  ];
  pillars.forEach((p, i) => {
    const x = 0.7 + i * 4.05;
    s.addShape(pres.shapes.OVAL, { x, y: 1.7, w: 0.95, h: 0.95, fill: { color: p.col }, line: { type: "none" }, objectName: `Icon circle ${i + 1}` });
    s.addImage({ data: p.img, x: x + 0.22, y: 1.92, w: 0.51, h: 0.51, altText: p.head });
    txt(s, p.head, { x, y: 2.9, w: 3.7, h: 0.5, fontSize: 22, bold: true, color: C.text1, fontFace: THEME.headFontFace });
    txt(s, p.body, { x, y: 3.5, w: 3.7, h: 2.0, fontSize: 16, color: C.text2, valign: "top" });
  });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.7, y: 5.8, w: 11.9, h: 0.8, rectRadius: 0.4, fill: { color: C.background2 }, line: { type: "none" }, objectName: "Principles" });
  txt(s, "It never speaks for you   ·   Both sides see everything   ·   It asks, it doesn’t assume", { x: 0.9, y: 5.8, w: 11.5, h: 0.8, fontSize: 18, bold: true, color: C.text1, align: "center", valign: "middle" });
  s.addNotes("Common Ground is a layer of shared meaning that lives between people, not inside one app. Three things no tool does today. Key principle: people stay the authors, the AI never speaks for you. Success means needing it less, because you learn each other.");

  // ---------- 5. Product ----------
  s = pres.addSlide({ masterName: "LIGHT", sectionTitle: "Pitch" });
  s.addText("Said, meant, understood", { placeholder: "title" });
  const steps = [
    { k: "SAID", v: "“Fine.”", fill: C.background2, col: C.text1 },
    { k: "MEANT", v: "I disagree, but I’m tired of discussing it.", fill: C.background2, col: C.text1 },
    { k: "COMMON GROUND ASKS", v: "“Do you agree, or do you want to pause and talk tomorrow?”", fill: C.accent4, col: C.text1 },
    { k: "UNDERSTOOD", v: "Both sides now mean the same thing.", fill: C.accent3, col: C.text1 },
  ];
  steps.forEach((st, i) => {
    const y = 1.6 + i * 1.3;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.7, y, w: 6.9, h: 1.05, rectRadius: 0.12, fill: { color: st.fill }, line: { type: "none" }, objectName: `Step ${i + 1}` });
    txt(s, st.k, { x: 1.0, y: y + 0.12, w: 6.3, h: 0.3, fontSize: 11, bold: true, color: C.text2 });
    txt(s, st.v, { x: 1.0, y: y + 0.42, w: 6.3, h: 0.55, fontSize: 17, bold: i === 0, color: st.col });
  });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 8.1, y: 1.6, w: 4.5, h: 5.05, rectRadius: 0.15, fill: { color: C.text1 }, line: { type: "none" }, objectName: "Dictionary card" });
  txt(s, "DICTIONARY OF US", { x: 8.45, y: 1.85, w: 3.9, h: 0.3, fontSize: 12, bold: true, color: C.accent5, charSpacing: 2 });
  txt(s, "Mum and me", { x: 8.45, y: 2.2, w: 3.9, h: 0.5, fontSize: 22, bold: true, color: C.background1, fontFace: THEME.headFontFace });
  const entries = [
    ["“When you have time”", "= this week, she misses you"],
    ["“Fine.”", "= let’s pause, not agreement"],
    ["“Don’t worry about me”", "= please check in"],
  ];
  entries.forEach((e, i) => {
    const y = 3.0 + i * 1.1;
    txt(s, e[0], { x: 8.45, y, w: 3.9, h: 0.4, fontSize: 16, bold: true, color: C.background1 });
    txt(s, e[1], { x: 8.45, y: y + 0.4, w: 3.9, h: 0.4, fontSize: 15, color: C.accent3 });
  });
  txt(s, "Confirmed by both  ✓", { x: 8.45, y: 6.05, w: 3.9, h: 0.35, fontSize: 13, color: C.accent5 });
  s.addNotes("Live demo of the proof of concept here. Two people talk by voice (ElevenLabs speech to text and text to speech). The layer shows Said, Meant and Understood, asks when the gap is too big, and builds dictionary entries both people confirm.");

  // ---------- 6. Why now ----------
  s = pres.addSlide({ masterName: "LIGHT", sectionTitle: "Pitch" });
  s.addText("For the first time, machines can understand intent", { placeholder: "title" });
  const stats = [
    { n: "1bn+", l: "people use generative AI platforms every month", src: "DataReportal, Digital 2026" },
    { n: "150+", l: "organisations back the agent-to-agent protocol A2A", src: "Linux Foundation, 2026" },
    { n: "50+", l: "languages translated live inside a phone network", src: "T-Mobile, Feb 2026" },
  ];
  stats.forEach((st, i) => {
    const x = 0.7 + i * 4.05;
    txt(s, st.n, { x, y: 1.9, w: 3.7, h: 1.3, fontSize: 66, bold: true, color: [C.accent2, C.accent1, C.accent3][i], fontFace: THEME.headFontFace });
    txt(s, st.l, { x, y: 3.3, w: 3.6, h: 1.1, fontSize: 18, color: C.text1, valign: "top" });
    txt(s, st.src, { x, y: 4.5, w: 3.6, h: 0.3, fontSize: 11, color: C.text2 });
  });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.7, y: 5.45, w: 11.9, h: 1.15, rectRadius: 0.15, fill: { color: C.background2 }, line: { type: "none" }, objectName: "Why now message" });
  txt(s, "Words are being solved. Meaning is next, and nobody has built the layer that shares it.", { x: 1.0, y: 5.45, w: 11.3, h: 1.15, fontSize: 20, bold: true, color: C.text1, valign: "middle" });
  s.addNotes("Until recently software could only move words. Now AI understands intent, tone and context, and over a billion people use it monthly. Translation is in earbuds and networks, which makes the meaning problem visible. Nobody has built the layer that shares meaning.");

  // ---------- 7. Roadmap ----------
  s = pres.addSlide({ masterName: "LIGHT", sectionTitle: "Pitch" });
  s.addText("Today a proof of concept. In 2036, invisible", { placeholder: "title" });
  s.addShape(pres.shapes.LINE, { x: 1.1, y: 3.85, w: 10.3, h: 0, line: { color: C.accent5, width: 2 }, objectName: "Timeline" });
  const road = [
    { y: "2026", t: "Proof of concept", d: "Voice conversations between two people" },
    { y: "2028", t: "Business calls", d: "Pilot in WorldDirect telephony and Teams: international teams, healthcare" },
    { y: "2031", t: "Every channel", d: "Calls, messages, email, meetings share one dictionary of us" },
    { y: "2036", t: "Part of the network", d: "No app. Every relationship carries its own common ground, like caller ID today" },
  ];
  road.forEach((r, i) => {
    const x = 0.8 + i * 3.05;
    const last = i === road.length - 1;
    s.addShape(pres.shapes.OVAL, { x: x + 0.15, y: 3.6, w: 0.5, h: 0.5, fill: { color: last ? C.accent1 : C.accent2 }, line: { color: C.background1, width: 3 }, objectName: `Milestone ${r.y}` });
    txt(s, r.y, { x, y: 2.65, w: 2.8, h: 0.7, fontSize: 32, bold: true, color: last ? C.accent1 : C.text1, fontFace: THEME.headFontFace });
    txt(s, r.t, { x, y: 4.4, w: 2.8, h: 0.45, fontSize: 20, bold: true, color: C.text1 });
    txt(s, r.d, { x, y: 4.9, w: 2.75, h: 1.6, fontSize: 15, color: C.text2, valign: "top" });
  });
  s.addNotes("Optional if time is short. Roadmap: proof of concept today, business calls inside WorldDirect telephony by 2028, every channel by 2031, and in 2036 the meaning layer is part of the network like caller ID.");

  // ---------- 8. Business model ----------
  s = pres.addSlide({ masterName: "LIGHT", sectionTitle: "Pitch" });
  s.addText("Sold by the network that already carries the call", { placeholder: "title" });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.7, y: 1.75, w: 4.6, h: 4.85, rectRadius: 0.15, fill: { color: C.text1 }, line: { type: "none" }, objectName: "WorldDirect card" });
  s.addImage({ data: ic.phone, x: 1.05, y: 2.1, w: 0.6, h: 0.6, altText: "Phone" });
  txt(s, "80,000+", { x: 1.05, y: 2.9, w: 4.0, h: 1.1, fontSize: 60, bold: true, color: C.accent1, fontFace: THEME.headFontFace });
  txt(s, "business phone connections already run on WorldDirect’s CCS cloud telephony", { x: 1.05, y: 4.05, w: 3.95, h: 1.1, fontSize: 17, color: C.background1, valign: "top" });
  txt(s, "Hosted in the EU. No transfer to third countries.", { x: 1.05, y: 5.6, w: 3.95, h: 0.7, fontSize: 14, color: C.accent5, valign: "top" });
  const streams = [
    { h: "Business add-on", d: "Per seat per month, inside WorldDirect telephony and Teams integration" },
    { h: "Vertical packages", d: "Hospitals, public sector, multinational teams: audit trail and domain dictionaries" },
    { h: "Family tier, later", d: "A shared dictionary across generations, bundled into A1 mobile plans" },
  ];
  streams.forEach((st, i) => {
    const y = 1.75 + i * 1.65;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 5.75, y, w: 6.85, h: 1.45, rectRadius: 0.12, fill: { color: C.background2 }, line: { type: "none" }, objectName: `Stream ${i + 1}` });
    txt(s, st.h, { x: 6.1, y: y + 0.2, w: 6.2, h: 0.45, fontSize: 20, bold: true, color: C.text1 });
    txt(s, st.d, { x: 6.1, y: y + 0.68, w: 6.2, h: 0.65, fontSize: 15, color: C.text2, valign: "top" });
  });
  s.addNotes("We don't sell an app. WorldDirect and A1 sell Common Ground per seat inside business telephony, hosted in the EU. They already carry the calls and sell to the sectors with the worst misunderstandings: healthcare, public sector, finance.");

  // ---------- 8b. Market ----------
  s = pres.addSlide({ masterName: "LIGHT", sectionTitle: "Pitch" });
  s.addText("A \u20AC41bn market. We start with WorldDirect", { placeholder: "title" });
  s.addShape(pres.shapes.OVAL, { x: 0.8, y: 1.65, w: 4.9, h: 4.9, fill: { color: C.background2 }, line: { color: C.accent5, width: 1.5 }, objectName: "TAM circle" });
  s.addShape(pres.shapes.OVAL, { x: 1.65, y: 3.25, w: 3.2, h: 3.2, fill: { color: C.accent2 }, line: { type: "none" }, objectName: "SAM circle" });
  s.addShape(pres.shapes.OVAL, { x: 2.45, y: 4.8, w: 1.6, h: 1.6, fill: { color: C.accent1 }, line: { type: "none" }, objectName: "SOM circle" });
  txt(s, "TAM", { x: 2.25, y: 2.15, w: 2.0, h: 0.4, fontSize: 18, bold: true, color: C.text1, align: "center" });
  txt(s, "SAM", { x: 2.25, y: 3.65, w: 2.0, h: 0.4, fontSize: 18, bold: true, color: C.background1, align: "center" });
  txt(s, "SOM", { x: 2.45, y: 5.4, w: 1.6, h: 0.4, fontSize: 18, bold: true, color: C.background1, align: "center" });
  const mk = [
    { tag: "TAM  \u00B7  WORLDWIDE", v: "\u20AC41bn", d: "1.14 billion knowledge workers x \u20AC36 a year", col: C.text1 },
    { tag: "SAM  \u00B7  EUROPEAN UNION", v: "\u20AC3.7bn", d: "104 million EU workers who use business communication tools", col: C.accent2 },
    { tag: "SOM  \u00B7  WORLDDIRECT FIRST", v: "\u20AC2.9m", d: "80,000+ business connections on WorldDirect CCS, ready to switch on. Then A1 Group: \u20AC10.8m by year 5", col: C.accent1 },
  ];
  mk.forEach((m, i) => {
    const y = 1.65 + i * 1.65;
    txt(s, m.tag, { x: 6.3, y, w: 6.3, h: 0.3, fontSize: 12, bold: true, color: C.text2, charSpacing: 2 });
    txt(s, m.v, { x: 6.3, y: y + 0.3, w: 2.4, h: 0.8, fontSize: 40, bold: true, color: m.col, fontFace: THEME.headFontFace });
    txt(s, m.d, { x: 8.75, y: y + 0.35, w: 3.85, h: 1.1, fontSize: 15, color: C.text1, valign: "top" });
  });
  txt(s, "Price of \u20AC3 per seat per month, the 50% EU share and the 300,000 A1 seats are our assumptions. Sources: Gartner, Eurostat, WorldDirect, A1 Group.", { x: 6.3, y: 6.35, w: 6.3, h: 0.5, fontSize: 11, color: C.text2, valign: "top" });
  s.addNotes("TAM: 1.14 billion knowledge workers worldwide (Gartner) times 36 euros a year is 41 billion euros. SAM: 208 million employed in the EU (Eurostat), half of them on business communication tools (our assumption), is 3.7 billion. SOM: we start with WorldDirect's 80,000+ CCS connections, 2.9 million euros a year, then A1 Group business customers. Cross-check: the world already spends about 140 billion dollars a year on communication tools (IDC, 69.2bn) and translation (Nimdzi, about 72.6bn).");

  // ---------- 9. Close ----------
  s = pres.addSlide({ masterName: "DARK", sectionTitle: "Pitch" });
  s.addShape(pres.shapes.OVAL, { x: 9.3, y: 4.3, w: 2.2, h: 2.2, fill: { color: C.accent1, transparency: 35 }, line: { type: "none" }, objectName: "Circle you small" });
  s.addShape(pres.shapes.OVAL, { x: 10.3, y: 4.3, w: 2.2, h: 2.2, fill: { color: C.accent2, transparency: 35 }, line: { type: "none" }, objectName: "Circle me small" });
  txt(s, "In 2026 we had a receipt for every parcel.", { x: 0.7, y: 1.6, w: 11.9, h: 0.9, fontSize: 38, bold: true, color: C.background1, fontFace: THEME.headFontFace });
  txt(s, "None for being understood.", { x: 0.7, y: 2.5, w: 11.9, h: 0.9, fontSize: 38, bold: true, color: C.accent1, fontFace: THEME.headFontFace });
  txt(s, "Common Ground", { x: 0.7, y: 4.6, w: 7, h: 0.7, fontSize: 28, bold: true, color: C.background1, fontFace: THEME.headFontFace });
  txt(s, "Team KLUSKI", { x: 0.7, y: 5.35, w: 7, h: 0.5, fontSize: 18, color: C.accent5 });
  s.addNotes("Close: In 2026 we had a receipt for every parcel, but none for being understood. In 2036 that will seem unbelievable. Then introduce the team: names, languages spoken, fields.");

  // ---------- Appendix ----------
  pres.addSection({ title: "Backup" });
  const hdr = (t) => ({ text: t, options: { bold: true, color: C.background1, fill: { color: C.text1 }, fontSize: 15 } });
  const cell = (t, o = {}) => ({ text: t, options: Object.assign({ fontSize: 15, color: C.text1 }, o) });
  s = pres.addSlide({ masterName: "LIGHT", sectionTitle: "Backup" });
  s.addText("Backup: others move words, we share meaning", { placeholder: "title" });
  s.addTable([
    [hdr("Who"), hdr("What they do"), hdr("What they miss")],
    [cell("Translators", { bold: true }), cell("DeepL, AirPods Live Translation, in-network call translation"), cell("Same language, different meaning. “Fine.” is translated perfectly and still misunderstood.")],
    [cell("Writing assistants", { bold: true }), cell("Grammarly, Copilot rewrite: fix the tone of one message"), cell("One-sided and stateless. They don’t know the receiver or whether it landed.")],
    [cell("Meeting note takers", { bold: true }), cell("Granola, Otter, Teams summaries"), cell("They capture words, not whether people understood each other.")],
    [cell("Common Ground", { bold: true, color: C.accent1 }), cell("Works on the relationship, for both sides", { bold: true }), cell("Knows whether you were understood, and keeps your words", { bold: true })],
  ], { x: 0.7, y: 1.7, w: 11.9, colW: [2.6, 4.4, 4.9], border: { type: "solid", color: HEX.accent5, pt: 0.75 }, fill: { color: C.background1 }, margin: 0.12, objectName: "Competition table" });
  s.addNotes("Backup for Q&A: isn't this just a translator with context? No: translators work on one message for one side and replace your words. We work on the relationship, for both sides, and check understanding.");

  s = pres.addSlide({ masterName: "LIGHT", sectionTitle: "Backup" });
  s.addText("Sources", { placeholder: "title" });
  const srcs = [
    "Communication failures in 30% of 23,658 US malpractice cases, 1,744 deaths: CRICO, Feb 2016",
    "USD 1.2 trillion cost of poor communication to US businesses: Grammarly and The Harris Poll, Jan 2022 (vendor)",
    "1bn+ monthly generative AI users: DataReportal, Digital 2026",
    "150+ organisations support A2A: Linux Foundation, 2026",
    "50+ languages, in-network live translation: T-Mobile via Business Wire, Feb 2026",
    "1.14bn knowledge workers worldwide: Gartner, Sep 2019 (forecast for 2023)",
    "208.4m employed in the EU, Q4 2025: Eurostat",
    "UC&C market USD 69.2bn in 2024: IDC, Apr 2025",
    "80,000+ CCS connections, no transfer to third countries: WorldDirect",
    "Full links: pitch/sources.md in our repository",
  ];
  s.addText(srcs.map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < srcs.length - 1 } })), { x: 0.7, y: 1.6, w: 11.9, h: 5.0, fontSize: 15, color: C.text1, paraSpaceAfter: 8, valign: "top", isTextBox: true, margin: 0 });

  await pres.writeFile({ fileName: "common-ground-pitch.pptx" });
  await applyTheme("common-ground-pitch.pptx", THEME);
  console.log("written");
})();
