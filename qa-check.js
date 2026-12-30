#!/usr/bin/env node
/**
 * Bếp 1 Nồi — Bộ Kiểm Định Tự Động 6 Cửa (QA Gate v10.4.0)
 * Không cần cài thư viện ngoài (chỉ dùng Node.js chuẩn >= 16).
 *
 * Cách chạy:
 *   node qa-check.js
 *   node qa-check.js /duong-dan/toi/thu-muc-bep-1-noi-pwa
 */
"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const targetDir = process.argv[2] ? path.resolve(process.argv[2]) : __dirname;
const indexPath = path.join(targetDir, "index.html");
const swPath = path.join(targetDir, "sw.js");
const versionPath = path.join(targetDir, "version.json");
const manifestPath = path.join(targetDir, "manifest.webmanifest");

const gates = [];
function recordGate(num, name, errors, summary) {
  gates.push({ num, name, pass: errors.length === 0, errors, summary });
}

function extractBetween(src, startStr, endStr) {
  const s = src.indexOf(startStr);
  const e = src.indexOf(endStr, s);
  if (s === -1 || e === -1) throw new Error(`Không tìm thấy khối mã: ${startStr} .. ${endStr}`);
  return src.slice(s, e);
}

function parseMin(dl) {
  if (!dl) return 0;
  const s = String(dl).toLowerCase();
  const mRange = s.match(/(\d+(?:[.,]\d+)?)\s*[-–~]\s*(\d+(?:[.,]\d+)?)\s*phút/);
  if (mRange) return (parseFloat(mRange[1].replace(",", ".")) + parseFloat(mRange[2].replace(",", "."))) / 2;
  const m1 = s.match(/(\d+(?:[.,]\d+)?)\s*phút/);
  if (m1) return parseFloat(m1[1].replace(",", "."));
  const mSec = s.match(/(\d+)\s*giây/);
  if (mSec) return parseFloat(mSec[1]) / 60;
  return 0;
}

// ============================================================================
// GATE 1: CÚ PHÁP JS & ĐỒNG BỘ PHIÊN BẢN
// ============================================================================
const g1Err = [];
let html = "", fullScript = "", appVer = "";
try {
  html = fs.readFileSync(indexPath, "utf8");
  const scriptStart = html.indexOf("<script>\n    (function () {");
  const scriptEnd = html.lastIndexOf("</script>");
  if (scriptStart === -1 || scriptEnd === -1) throw new Error("Không tìm thấy thẻ <script> chính trong index.html");
  fullScript = html.slice(scriptStart + "<script>".length, scriptEnd);
  new vm.Script(fullScript);
} catch (err) {
  g1Err.push(`Lỗi cú pháp JS: ${err.message}`);
}

const mAppVer = html.match(/const\s+APP_VERSION\s*=\s*['"]([^'"]+)['"]/);
const mBadgeVer = html.match(/>v(\d+\.\d+\.\d+)<\/span>/);
appVer = mAppVer ? mAppVer[1] : "";
if (!appVer) g1Err.push("Thiếu const APP_VERSION trong index.html");
if (!mBadgeVer || mBadgeVer[1] !== appVer) g1Err.push(`Badge header (${mBadgeVer ? mBadgeVer[1] : "null"}) lệch APP_VERSION (${appVer})`);

if (fs.existsSync(swPath)) {
  const sw = fs.readFileSync(swPath, "utf8");
  const mCache = sw.match(/CACHE_NAME\s*=\s*['"]([^'"]+)['"]/);
  if (!mCache || !mCache[1].includes(appVer)) {
    g1Err.push(`sw.js CACHE_NAME (${mCache ? mCache[1] : "null"}) không khớp APP_VERSION (${appVer})`);
  }
} else {
  g1Err.push("Thiếu tệp sw.js");
}

if (fs.existsSync(versionPath)) {
  try {
    const vj = JSON.parse(fs.readFileSync(versionPath, "utf8"));
    if (vj.version !== appVer) g1Err.push(`version.json (${vj.version}) lệch APP_VERSION (${appVer})`);
  } catch (e) {
    g1Err.push(`version.json lỗi JSON: ${e.message}`);
  }
} else {
  g1Err.push("Thiếu tệp version.json");
}
recordGate(1, "Cú pháp JS & Đồng bộ phiên bản", g1Err, `v${appVer || "?"} | 0 lỗi cú pháp`);

if (!fullScript || g1Err.some(e => e.startsWith("Lỗi cú pháp"))) {
  printReportAndExit();
}

// Load runtime recipe environment
const evalCode = `
  const state = { cooktopMaxW: 2000, servings: 2, spice: 'medium' };
  ${extractBetween(fullScript, "function formatVnd(amount)", "const defaultState =")}
  ${extractBetween(fullScript, "const CATEGORY_RESCUE_LABELS =", "const AISLE_META =")}
  ${extractBetween(fullScript, "function getEffectiveInductionRows(recipe)", "function renderInductionTable(recipe)")}
  return {
    RECIPES,
    COMMON_PASTA_RESCUE,
    CATEGORY_RESCUE_MAP,
    getRecipeRescueCategory,
    getRecipeRescueCases,
    getEffectiveInductionRows,
    scaleEmbeddedQuantitiesInName
  };
`;
const env = new Function(evalCode)();
const { RECIPES, getEffectiveInductionRows, getRecipeRescueCases } = env;

// ============================================================================
// GATE 2: NGUYÊN LIỆU, ĐỊNH LƯỢNG & ĐƠN VỊ ĐO
// ============================================================================
const g2Err = [];
const VAGUE_WORDS = /\b(xíu|chút|vài|ít|vừa đủ|tùy ý|tùy thích)\b/i;
const ODD_UNITS = new Set(["ít", "thìa cà phê", "thìa canh", "muỗng cà phê tiêu", "muỗng canh nước tương", "tép tỏi", "lít"]);
let totalItems = 0;

for (const r of RECIPES) {
  const allItems = (r.ingredientGroups || []).flatMap(g => g.items || []);
  totalItems += allItems.length;
  if (allItems.length <= 3) {
    g2Err.push(`[${r.id}] chỉ có ${allItems.length} dòng nguyên liệu (yêu cầu ≥ 4)`);
  }
  const seenIds = new Set();
  for (const it of allItems) {
    if (!it.id) g2Err.push(`[${r.id}] dòng nguyên liệu thiếu id`);
    if (seenIds.has(it.id)) g2Err.push(`[${r.id}] trùng mã nguyên liệu (${it.id})`);
    seenIds.add(it.id);

    const nm = it.name || "";
    const bq = it.baseQty;
    const u = it.unit || "";
    const ul = u.toLowerCase();

    if (ODD_UNITS.has(u)) {
      g2Err.push(`[${r.id}] (${it.id}) dùng đơn vị chưa chuẩn "${u}"`);
    }
    if (bq && (ul === "g" || ul === "ml")) {
      const dupRx = new RegExp(`\\(?\\b${bq}\\s*${ul}\\b\\)?`, "i");
      if (dupRx.test(nm)) g2Err.push(`[${r.id}] (${it.id}) lặp số lượng [${bq} ${u}] trong "${nm}"`);
    }
    if (VAGUE_WORDS.test(nm)) {
      g2Err.push(`[${r.id}] (${it.id}) chứa từ định lượng mơ hồ trong "${nm}"`);
    }
    if (/\b(thìa|muỗng)\b(?!\s*(canh|cà phê|cafe|cf))/i.test(nm) && !/cải thìa/i.test(nm)) {
      g2Err.push(`[${r.id}] (${it.id}) ghi "thìa/muỗng" thiếu canh/cà phê trong "${nm}"`);
    }
    if (nm.includes("+")) {
      const parts = nm.split("+").map(p => p.trim());
      const unq = parts.slice(1).filter(p =>
        /(nước mắm|nước tương|đường|muối|hạt nêm|dầu hào|giấm|tương ớt|tương cà|sa tế|bột năng|dầu ăn|dầu mè|bơ lạt|sữa tươi|nước lọc|nước dừa)/i.test(p)
        && !/\d/.test(p)
        && !/mỗi thứ|tỷ lệ/i.test(nm)
      );
      if (unq.length > 0) g2Err.push(`[${r.id}] (${it.id}) gia vị gộp thiếu định lượng: ${unq.join(", ")}`);
    }
  }
}
recordGate(2, "Nguyên liệu, Định lượng & Đơn vị đo", g2Err, `${RECIPES.length} món | ${totalItems} dòng nguyên liệu chuẩn`);

// ============================================================================
// GATE 3: KHỚP CHÉO BƯỚC NẤU ↔ BẢNG NGUYÊN LIỆU
// ============================================================================
const g3Err = [];
const CHECK_INGS = [
  { key: "nước mắm", rxStep: /nước mắm/i, rxIng: /nước mắm|mắm ngon|mắm tép|mắm nêm/i },
  { key: "nước tương / xì dầu", rxStep: /nước tương|xì dầu/i, rxIng: /nước tương|xì dầu/i },
  { key: "dầu hào", rxStep: /dầu hào/i, rxIng: /dầu hào/i },
  { key: "đường", rxStep: /\bđường\b|đường phèn|đường nâu|đường thốt nốt|đường vàng/i, rxIng: /đường|mật ong|sữa đặc/i },
  { key: "muối", rxStep: /\bmuối\b/i, rxIng: /muối|hạt nêm/i },
  { key: "hạt nêm", rxStep: /hạt nêm/i, rxIng: /hạt nêm/i },
  { key: "bột năng / bột bắp", rxStep: /bột năng|bột bắp/i, rxIng: /bột năng|bột bắp|bột sắn/i },
  { key: "dầu điều", rxStep: /dầu điều|dầu màu điều/i, rxIng: /dầu điều|màu điều|hạt điều màu/i },
  { key: "dầu mè", rxStep: /dầu mè/i, rxIng: /dầu mè/i },
  { key: "dầu ăn / dầu ô liu", rxStep: /dầu ăn|dầu ô liu|thìa dầu/i, rxIng: /dầu ăn|dầu ô liu|dầu mè|dầu điều|bơ lạt|mỡ/i },
  { key: "bơ lạt", rxStep: /bơ lạt/i, rxIng: /bơ lạt|\bbơ\b/i },
  { key: "gừng", rxStep: /\bgừng\b/i, rxIng: /gừng/i },
  { key: "tỏi", rxStep: /\btỏi\b/i, rxIng: /tỏi/i },
  { key: "hành tím / hành tây", rxStep: /hành tím|hành tây/i, rxIng: /hành tím|hành tây|hành boa/i },
  { key: "tiêu", rxStep: /tiêu đen|tiêu xay|rắc tiêu/i, rxIng: /tiêu/i },
  { key: "nước lọc / nước dùng", rxStep: /ml nước lọc|ml nước dùng/i, rxIng: /nước lọc|nước dùng|nước dừa|nước/i },
  { key: "giấm / chanh / tắc", rxStep: /giấm|cốt chanh|nước cốt tắc/i, rxIng: /giấm|chanh|tắc|quất|me\b/i }
];

for (const r of RECIPES) {
  const allItems = (r.ingredientGroups || []).flatMap(g => g.items || []);
  const ingTextAll = allItems.map(i => `${i.name || ""} ${i.note || ""}`).join(" ");
  const stepsText = r.buildSteps(1, "medium").map(s => (s.instructions || []).join(" ").replace(/<[^>]+>/g, " ")).join(" ");
  for (const chk of CHECK_INGS) {
    if (chk.rxStep.test(stepsText) && !chk.rxIng.test(ingTextAll)) {
      g3Err.push(`[${r.id}] bước nấu có nhắc [${chk.key}] nhưng thiếu trong bảng nguyên liệu`);
    }
  }
}
recordGate(3, "Khớp chéo Bước nấu ↔ Bảng nguyên liệu", g3Err, `17 nhóm gia vị thiết yếu | 0 món sót`);

// ============================================================================
// GATE 4: BẾP TỪ, BƯỚC NẤU, TIMER, CHIA KHẨU PHẦN & ĐỘ CAY
// ============================================================================
const g4Err = [];
let spiceTotal = 0, spiceOk = 0, stepGe3 = 0;

for (const r of RECIPES) {
  const rows = getEffectiveInductionRows(r);
  if (!Array.isArray(rows) || rows.length === 0) g4Err.push(`[${r.id}] thiếu bảng nhiệt bếp từ (inductionRows)`);

  const s1 = r.buildSteps(1, "mild");
  const s2 = r.buildSteps(2, "medium");
  const s4 = r.buildSteps(4, "hot");
  if (s2.length >= 3) stepGe3++;

  if (r.hasSpiceControl) {
    spiceTotal++;
    if (JSON.stringify(r.buildSteps(2, "mild")) !== JSON.stringify(r.buildSteps(2, "hot"))) spiceOk++;
    else g4Err.push(`[${r.id}] bật hasSpiceControl nhưng không đổi nội dung theo độ cay`);
  }

  for (const steps of [s1, s2, s4]) {
    for (const st of steps) {
      const txt = (st.instructions || []).join(" ");
      if (/\b(undefined|NaN|null)\b/.test(txt)) {
        g4Err.push(`[${r.id}] B${st.id} lỗi biến template: ${txt.slice(0, 80)}`);
      }
    }
  }

  // Check crammed 2-step, LED & timers
  let sumSteps = 0;
  for (const st of s2) {
    const h = st.heat || {};
    if (h.isOffHighlight && h.ledCount > 0) {
      g4Err.push(`[${r.id}] B${st.id} bước tắt bếp nhưng ledCount > 0`);
    }
    const dur = parseMin(st.durationLabel);
    sumSteps += dur;
    const tList = st.timers || [];
    const tMin = tList.reduce((a, t) => a + (t.seconds || 0), 0) / 60;
    if (dur >= 2 && !h.isOffHighlight && (h.ledCount || 0) > 0 && tList.length === 0) {
      g4Err.push(`[${r.id}] B${st.id} thiếu timer dù nấu ${st.durationLabel}`);
    }
    if (dur > 0 && tMin > dur + 1.5) {
      g4Err.push(`[${r.id}] B${st.id} tổng timer (${tMin.toFixed(1)}p) vượt thời lượng bước (${st.durationLabel})`);
    }
    if (s2.length <= 2) {
      const clean = (st.instructions || []).join(" ").replace(/<[^>]+>/g, " ").toLowerCase();
      const hasHigh = /đun sôi|lửa lớn|1800w|2000w|1600w|mức 8|mức 9/.test(clean);
      const hasLow = /hạ nhỏ|hạ xuống|liu riu|mức 2|mức 3|mức 4|500w|600w|400w|300w|tắt bếp/.test(clean);
      if (hasHigh && hasLow) g4Err.push(`[${r.id}] B${st.id} món 2 bước nhồi lửa cao + thấp`);
      if (tList.length >= 2) g4Err.push(`[${r.id}] B${st.id} món 2 bước nhồi ${tList.length} timer trong cùng 1 bước`);
    }
  }
  if (r.timeMin && sumSteps > 0 && Math.abs(r.timeMin - sumSteps) >= 5) {
    g4Err.push(`[${r.id}] timeMin (${r.timeMin}p) lệch tổng các bước (${sumSteps}p)`);
  }
}
recordGate(4, "Bếp từ, Timer, Chia khẩu phần & Độ cay", g4Err, `${stepGe3}/100 món ≥ 3 bước | ${spiceOk}/${spiceTotal} món cay chuẩn`);

// ============================================================================
// GATE 5: MẸO CỨU MÓN & THAY THẾ NGUYÊN LIỆU
// ============================================================================
const g5Err = [];
let bespokeCount = 0, subOk = 0;

for (const r of RECIPES) {
  const cases = getRecipeRescueCases(r);
  if (!Array.isArray(cases) || cases.length < 3) {
    g5Err.push(`[${r.id}] có quá ít thẻ cứu món (${cases ? cases.length : 0})`);
  }
  if (Array.isArray(r.rescueCases) && r.rescueCases.length > 0) bespokeCount++;
  else g5Err.push(`[${r.id}] chưa có thẻ cứu món riêng (rescueCases)`);

  const seenR = new Set();
  for (const c of (cases || [])) {
    if (!c.id || !c.label || !c.icon || !c.cause || !Array.isArray(c.fixes) || c.fixes.length === 0 || !c.dont) g5Err.push(`[${r.id}] thẻ cứu món (${c.id || "?"}) thiếu trường bắt buộc`);
    if (seenR.has(c.id)) g5Err.push(`[${r.id}] trùng ID thẻ cứu món (${c.id})`);
    seenR.add(c.id);
  }

  if (Array.isArray(r.substitutions) && r.substitutions.length >= 2) subOk++;
  else g5Err.push(`[${r.id}] thiếu gợi ý thay thế nguyên liệu (cần ≥ 2)`);
}
recordGate(5, "Mẹo cứu món & Thay thế nguyên liệu", g5Err, `${bespokeCount}/100 mẹo cứu riêng | ${subOk}/100 thay thế ≥ 2 mẹo`);

// ============================================================================
// GATE 6: CẤU TRÚC TỆP PWA & MANIFEST
// ============================================================================
const g6Err = [];
const requiredFiles = [
  "index.html", "sw.js", "version.json", "manifest.webmanifest",
  "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon-180.png", "icons/favicon-32.png"
];
for (const rf of requiredFiles) {
  if (!fs.existsSync(path.join(targetDir, rf))) g6Err.push(`Thiếu tệp PWA bắt buộc: ${rf}`);
}
if (fs.existsSync(manifestPath)) {
  try {
    const mf = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    if (!mf.name || !mf.icons || mf.icons.length === 0) g6Err.push("manifest.webmanifest thiếu name hoặc icons");
  } catch (e) {
    g6Err.push(`manifest.webmanifest lỗi JSON: ${e.message}`);
  }
}
recordGate(6, "Cấu trúc tệp PWA & Manifest", g6Err, `${requiredFiles.length}/${requiredFiles.length} tệp chuẩn PWA`);

printReportAndExit();

function printReportAndExit() {
  console.log(`\n=============================================================`);
  console.log(`  BẾP 1 NỒI — KIỂM ĐỊNH TỰ ĐỘNG 6 CỬA (QA GATE)`);
  console.log(`  Thư mục: ${targetDir}`);
  console.log(`=============================================================`);
  let totalErrors = 0;
  for (const g of gates) {
    const badge = g.pass ? "[PASS]" : "[FAIL]";
    console.log(`${badge} Cửa ${g.num}: ${g.name} — ${g.summary}`);
    if (!g.pass) {
      totalErrors += g.errors.length;
      g.errors.slice(0, 15).forEach(e => console.log(`         - ${e}`));
      if (g.errors.length > 15) console.log(`         ... (+${g.errors.length - 15} lỗi khác)`);
    }
  }
  console.log(`-------------------------------------------------------------`);
  if (totalErrors === 0) {
    console.log(`KẾT QUẢ: ĐẠT 6/6 CỬA (0 LỖI) — SẴN SÀNG PHÁT HÀNH!`);
    process.exit(0);
  } else {
    console.log(`KẾT QUẢ: CHƯA ĐẠT (${totalErrors} LỖI CẦN SỬA TRƯỚC KHI PHÁT HÀNH)`);
    process.exit(1);
  }
}
