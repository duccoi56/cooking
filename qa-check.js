#!/usr/bin/env node
/**
 * Bếp 1 Nồi — Bộ Kiểm Định Tự Động 12 Cửa (QA Gate v12.0.0)
 * Hỗ trợ kiến trúc mô-đun (index.html + data/recipes-data.js + data/qr-mini.js).
 * Không cần cài thư viện ngoài (chỉ dùng Node.js chuẩn >= 16).
 */
"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const targetDir = process.argv[2] ? path.resolve(process.argv[2]) : __dirname;
const indexPath = path.join(targetDir, "index.html");
const dataPath = path.join(targetDir, "data", "recipes-data.js");
const qrPath = path.join(targetDir, "data", "qr-mini.js");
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
// GATE 1: CÚ PHÁP JS (INDEX + DATA + QR) & ĐỒNG BỘ PHIÊN BẢN
// ============================================================================
const g1Err = [];
let html = "", htmlHeadBody = "", fullScript = "", dataSrc = "", qrSrc = "", appVer = "";
try {
  html = fs.readFileSync(indexPath, "utf8");
  const scriptStart = html.indexOf("<script>\n    (function () {");
  const scriptEnd = html.lastIndexOf("</script>");
  if (scriptStart === -1 || scriptEnd === -1) throw new Error("Không tìm thấy thẻ <script> chính trong index.html");
  htmlHeadBody = html.slice(0, scriptStart);
  fullScript = html.slice(scriptStart + "<script>".length, scriptEnd);
  new vm.Script(fullScript);
} catch (err) {
  g1Err.push(`Lỗi cú pháp JS trong index.html: ${err.message}`);
}

try {
  dataSrc = fs.readFileSync(dataPath, "utf8");
  new vm.Script(dataSrc);
} catch (err) {
  g1Err.push(`Lỗi cú pháp data/recipes-data.js: ${err.message}`);
}

try {
  qrSrc = fs.readFileSync(qrPath, "utf8");
  new vm.Script(qrSrc);
} catch (err) {
  g1Err.push(`Lỗi cú pháp data/qr-mini.js: ${err.message}`);
}

const mAppVer = html.match(/const\s+APP_VERSION\s*=\s*['"]([^'"]+)['"]/);
const mBadgeVer = html.match(/>v(\d+\.\d+\.\d+)<\/span>/);
appVer = mAppVer ? mAppVer[1] : "";
if (!appVer) g1Err.push("Thiếu const APP_VERSION trong index.html");
if (!mBadgeVer || mBadgeVer[1] !== appVer) g1Err.push(`Badge header (${mBadgeVer ? mBadgeVer[1] : "null"}) lệch APP_VERSION (${appVer})`);

let swSrc = "";
if (fs.existsSync(swPath)) {
  swSrc = fs.readFileSync(swPath, "utf8");
  const mCache = swSrc.match(/CACHE_NAME\s*=\s*['"]([^'"]+)['"]/);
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
recordGate(1, "Cú pháp JS (App + Data + QR) & Đồng bộ phiên bản", g1Err, `v${appVer || "?"} | 0 lỗi cú pháp`);

if (!fullScript || !dataSrc || g1Err.some(e => e.startsWith("Lỗi cú pháp"))) {
  printReportAndExit();
}

// Load modular data & runtime helpers
const sandbox = { window: {}, globalThis: {}, TextEncoder, TextDecoder, Uint8Array, Int8Array, btoa, atob };
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
vm.runInNewContext(dataSrc, sandbox);
vm.runInNewContext(qrSrc, sandbox);

const evalCode = `
  const state = { cooktopMaxW: 2000, cooktopProfile: 'scale9', servings: 2, spice: 'medium', pantry: [] };
  const {
    PANTRY_GROUPS, PANTRY_PRESETS, PANTRY_ITEMS,
    escapeHtml, formatVnd, formatK,
    RECIPE_MACROS, getRecipeMacros, formatIngredientAmount, formatQty,
    getBoilingWaterLiters, getSpiceMultiplier, getSpiceLabel,
    COMMON_PASTA_RESCUE, RECIPES,
    CANONICAL_HEAT_MAP, normalizeStepHeat, getSpiceGuidanceHtml,
    scaleEmbeddedQuantitiesInName
  } = BEP_DATA;
  ${extractBetween(fullScript, "function levelToInduction(lvl)", "function hydrateCustomRecipe(raw)")}
  ${extractBetween(fullScript, "const DIETARY_TAG_META =", "const CATEGORY_RESCUE_LABELS =")}
  ${extractBetween(fullScript, "const CATEGORY_RESCUE_LABELS =", "const AISLE_META =")}
  ${extractBetween(fullScript, "function getEffectiveInductionRows(recipe)", "function renderInductionTable(recipe)")}
  ${extractBetween(fullScript, "function encodeSharePayload(obj)", "function renderQrToCanvas(canvas, text)")}
  return {
    state, escapeHtml, RECIPE_MACROS, RECIPES,
    getRecipeRescueCases, getEffectiveInductionRows,
    scaleEmbeddedQuantitiesInName, getRecipeDietaryTags, calibrateHeat,
    encodeSharePayload, decodeSharePayload
  };
`;
const env = new Function("BEP_DATA", evalCode)(sandbox.BEP_DATA);
const {
  RECIPES, RECIPE_MACROS, getEffectiveInductionRows, getRecipeRescueCases,
  getRecipeDietaryTags, scaleEmbeddedQuantitiesInName, calibrateHeat, escapeHtml,
  encodeSharePayload, decodeSharePayload
} = env;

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
  if (allItems.length <= 3) g2Err.push(`[${r.id}] chỉ có ${allItems.length} dòng nguyên liệu (yêu cầu ≥ 4)`);
  const seenIds = new Set();
  for (const it of allItems) {
    if (!it.id) g2Err.push(`[${r.id}] dòng nguyên liệu thiếu id`);
    if (seenIds.has(it.id)) g2Err.push(`[${r.id}] trùng mã nguyên liệu (${it.id})`);
    seenIds.add(it.id);
    const nm = it.name || "", bq = it.baseQty, u = it.unit || "", ul = u.toLowerCase();
    if (ODD_UNITS.has(u)) g2Err.push(`[${r.id}] (${it.id}) dùng đơn vị chưa chuẩn "${u}"`);
    if (bq && (ul === "g" || ul === "ml")) {
      const dupRx = new RegExp(`\\(?\\b${bq}\\s*${ul}\\b\\)?`, "i");
      if (dupRx.test(nm)) g2Err.push(`[${r.id}] (${it.id}) lặp số lượng [${bq} ${u}] trong "${nm}"`);
    }
    if (VAGUE_WORDS.test(nm)) g2Err.push(`[${r.id}] (${it.id}) chứa từ định lượng mơ hồ trong "${nm}"`);
    if (/\b(thìa|muỗng)\b(?!\s*(canh|cà phê|cafe|cf))/i.test(nm) && !/cải thìa/i.test(nm)) {
      g2Err.push(`[${r.id}] (${it.id}) ghi "thìa/muỗng" thiếu canh/cà phê trong "${nm}"`);
    }
    if (nm.includes("+")) {
      const parts = nm.split("+").map(p => p.trim());
      const unq = parts.slice(1).filter(p =>
        /(nước mắm|nước tương|đường|muối|hạt nêm|dầu hào|giấm|tương ớt|tương cà|sa tế|bột năng|dầu ăn|dầu mè|bơ lạt|sữa tươi|nước lọc|nước dừa)/i.test(p)
        && !/\d/.test(p) && !/mỗi thứ|tỷ lệ/i.test(nm)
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
  const s1 = r.buildSteps(1, "mild"), s2 = r.buildSteps(2, "medium"), s4 = r.buildSteps(4, "hot");
  if (s2.length >= 3) stepGe3++;
  if (r.hasSpiceControl) {
    spiceTotal++;
    if (JSON.stringify(r.buildSteps(2, "mild")) !== JSON.stringify(r.buildSteps(2, "hot"))) spiceOk++;
    else g4Err.push(`[${r.id}] bật hasSpiceControl nhưng không đổi nội dung theo độ cay`);
  }
  for (const steps of [s1, s2, s4]) {
    for (const st of steps) {
      const txt = (st.instructions || []).join(" ");
      if (/\b(undefined|NaN|null)\b/.test(txt)) g4Err.push(`[${r.id}] B${st.id} lỗi biến template`);
    }
  }
  let sumSteps = 0;
  for (const st of s2) {
    const h = st.heat || {};
    if (h.isOffHighlight && h.ledCount > 0) g4Err.push(`[${r.id}] B${st.id} bước tắt bếp nhưng ledCount > 0`);
    const dur = parseMin(st.durationLabel);
    sumSteps += dur;
    const tList = st.timers || [];
    const tMin = tList.reduce((a, t) => a + (t.seconds || 0), 0) / 60;
    if (dur >= 2 && !h.isOffHighlight && (h.ledCount || 0) > 0 && tList.length === 0) g4Err.push(`[${r.id}] B${st.id} thiếu timer`);
    if (dur > 0 && tMin > dur + 1.5) g4Err.push(`[${r.id}] B${st.id} tổng timer vượt thời lượng bước`);
  }
  if (r.timeMin && sumSteps > 0 && Math.abs(r.timeMin - sumSteps) >= 5) g4Err.push(`[${r.id}] timeMin lệch tổng bước`);
}
recordGate(4, "Bếp từ, Timer, Chia khẩu phần & Độ cay", g4Err, `${stepGe3}/100 món ≥ 3 bước | ${spiceOk}/${spiceTotal} món cay chuẩn`);

// ============================================================================
// GATE 5: MẸO CỨU MÓN & THAY THẾ NGUYÊN LIỆU
// ============================================================================
const g5Err = [];
let bespokeCount = 0, subOk = 0;
for (const r of RECIPES) {
  const cases = getRecipeRescueCases(r);
  if (!Array.isArray(cases) || cases.length < 3) g5Err.push(`[${r.id}] quá ít thẻ cứu món`);
  if (Array.isArray(r.rescueCases) && r.rescueCases.length > 0) bespokeCount++;
  else g5Err.push(`[${r.id}] chưa có rescueCases`);
  if (Array.isArray(r.substitutions) && r.substitutions.length >= 2) subOk++;
  else g5Err.push(`[${r.id}] thiếu gợi ý thay thế`);
}
recordGate(5, "Mẹo cứu món & Thay thế nguyên liệu", g5Err, `${bespokeCount}/100 mẹo cứu riêng | ${subOk}/100 thay thế ≥ 2 mẹo`);

// ============================================================================
// GATE 6: CẤU TRÚC TỆP PWA & MANIFEST
// ============================================================================
const g6Err = [];
const requiredFiles = [
  "index.html", "sw.js", "version.json", "manifest.webmanifest",
  "data/recipes-data.js", "data/qr-mini.js",
  "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon-180.png", "icons/favicon-32.png", "icons/brand-logo.webp"
];
for (const rf of requiredFiles) {
  if (!fs.existsSync(path.join(targetDir, rf))) g6Err.push(`Thiếu tệp PWA bắt buộc: ${rf}`);
}
if (fs.existsSync(manifestPath)) {
  try {
    const mf = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    if (!mf.name || !mf.icons || mf.icons.length === 0) g6Err.push("manifest.webmanifest thiếu name hoặc icons");
    if (mf.icons && mf.icons.some(ic => ic.purpose === "any maskable")) g6Err.push('manifest.webmanifest không nên gộp "any maskable"');
  } catch (e) { g6Err.push(`manifest.webmanifest lỗi JSON: ${e.message}`); }
}
recordGate(6, "Cấu trúc tệp PWA & Manifest", g6Err, `${requiredFiles.length}/${requiredFiles.length} tệp chuẩn PWA`);

// ============================================================================
// GATE 7: AN TOÀN RUNTIME (DOM ID, HÀM CHƯA KHAI BÁO, XSS)
// ============================================================================
const g7Err = [];
const getByIdMatches = [...fullScript.matchAll(/getElementById\(\s*['"]([^'"]+)['"]\s*\)/g)].map(m => m[1]);
const staticIds = new Set([...htmlHeadBody.matchAll(/\bid\s*=\s*['"]([^'"]+)['"]/g)].map(m => m[1]));
const dynamicIds = new Set([...fullScript.matchAll(/\bid\s*=\s*['"]([^'"$]+)['"]/g)].map(m => m[1]));
for (const id of new Set(getByIdMatches)) {
  if (!staticIds.has(id) && !dynamicIds.has(id)) g7Err.push(`getElementById('${id}') không tồn tại trong HTML`);
}
if (/\bgetActiveRecipe\s*\(/.test(fullScript)) g7Err.push("Phát hiện gọi hàm không tồn tại getActiveRecipe()");
if (/\brenderRecipeDetail\s*\(/.test(fullScript)) g7Err.push("Phát hiện gọi hàm không tồn tại renderRecipeDetail()");
if (typeof escapeHtml !== "function" || escapeHtml("<script>") !== "&lt;script&gt;") g7Err.push("Thiếu hoặc lỗi escapeHtml()");
if (fullScript.includes(">${ex.text}</span>")) g7Err.push("Mục mua thêm chưa escapeHtml");
recordGate(7, "An toàn Runtime (DOM, Hàm & XSS)", g7Err, `${new Set(getByIdMatches).size} DOM ID khớp | 0 hàm lỗi`);

// ============================================================================
// GATE 8: HIỆU NĂNG & TRUE OFFLINE PWA
// ============================================================================
const g8Err = [];
let imgChecked = 0;
for (const r of RECIPES) {
  if (!r.image || r.image.startsWith("data:image/")) { g8Err.push(`[${r.id}] vẫn nhúng base64`); continue; }
  const absImg = path.join(targetDir, r.image.replace(/^\.\//, ""));
  if (!fs.existsSync(absImg)) g8Err.push(`[${r.id}] thiếu tệp ảnh ${r.image}`);
  else imgChecked++;
}
if (html.includes("data:image/")) g8Err.push("index.html vẫn còn chuỗi data:image/ base64");
if (!swSrc.includes("CDN_CACHE_NAME") || !swSrc.includes("IMG_CACHE_NAME")) g8Err.push("sw.js thiếu cache CDN/ảnh riêng");
const htmlSizeKb = Math.round(Buffer.byteLength(html, "utf8") / 1024);
recordGate(8, "Hiệu năng & True Offline PWA", g8Err, `index.html ${htmlSizeKb} KB | ${imgChecked}/100 ảnh WebP rời`);

// ============================================================================
// GATE 9: SAO LƯU, NHÃN CHAY/SỮA & CHÍNH XÁC MACRO
// ============================================================================
const g9Err = [];
if (!fullScript.includes("recipeNotes: state.recipeNotes")) g9Err.push("getExportPayload() chưa xuất state.recipeNotes");
for (const r of RECIPES) {
  const tags = getRecipeDietaryTags(r);
  const ingText = (r.ingredientGroups || []).flatMap(g => g.items.map(i => i.name)).join(" ").toLowerCase();
  if (tags.vegan && /(phô mai|bơ lạt|sữa tươi|kem tươi|sữa đặc|parmesan|mozzarella|cheddar)/.test(ingText)) {
    g9Err.push(`[${r.id}] gắn nhầm nhãn Chay dù có bơ/sữa/phô mai`);
  }
  const m = RECIPE_MACROS[r.id];
  if (!m) g9Err.push(`[${r.id}] thiếu RECIPE_MACROS`);
  else if (Math.abs((m.p * 4 + m.c * 4 + m.f * 9) - (r.kcal || 0)) > 60) g9Err.push(`[${r.id}] lệch kcal vs macro`);
}
recordGate(9, "Sao lưu, Nhãn Chay/Sữa & Chính xác Macro", g9Err, `100/100 món chuẩn nhãn & macro | Backup đủ trường`);

// ============================================================================
// GATE 10: GIỎ ĐI CHỢ, NHÂN ĐỊNH LƯỢNG, BẾP TỪ & TÍNH NĂNG GIAI ĐOẠN 2
// ============================================================================
const g10Err = [];
if (!fullScript.includes("const canonicalName =")) g10Err.push("buildAggregatedShopping() chưa chuẩn hóa tên nguyên liệu");
if (scaleEmbeddedQuantitiesInName("Đậu hũ non (loại hộp 300g, khía lát nhẹ)", 2).includes("600g")) g10Err.push("scaleEmbeddedQuantitiesInName nhân nhầm quy cách hộp");
const sRieu = scaleEmbeddedQuantitiesInName("Cua đồng (hoặc 1 hũ riêu cua + 1 trứng + 50g thịt bằm)", 2);
if (!sRieu.includes("2 hũ") || !sRieu.includes("2 trứng")) g10Err.push("scaleEmbeddedQuantitiesInName nhân thiếu đơn vị hũ/trứng");
env.state.cooktopMaxW = 1800;
const cal1800 = calibrateHeat({ level: "Đun sôi: Mức 9 → Luộc: Mức 6–7", watt: "Đun sôi: 1800–2000W → Luộc: 1200–1400W", ledCount: 7 });
if (!cal1800.level.includes("→") || !cal1800.watt.includes("→")) g10Err.push("calibrateHeat(1800W) làm mất cấu trúc nhiệt 2 giai đoạn");
env.state.cooktopMaxW = 2000;
env.state.cooktopProfile = "scale8";
if (!calibrateHeat({ level: "Mức 9", watt: "2000W", ledCount: 9 }).level.includes("Mức 8")) g10Err.push("cooktopProfile scale8 sai");
env.state.cooktopProfile = "watt_only";
if (!/^(800|1200)W$/.test(calibrateHeat({ level: "Mức 5", watt: "1000W", ledCount: 5 }).level)) g10Err.push("cooktopProfile watt_only sai");
env.state.cooktopProfile = "scale9";
if (!fullScript.includes("toggleVoiceCommands") || !fullScript.includes("planner-rescue-btn")) g10Err.push("Thiếu tính năng Giai đoạn 2");
recordGate(10, "Giỏ đi chợ, Bếp từ đa thang & Lệnh nói", g10Err, `Gộp đi chợ | 4 hồ sơ bếp từ | Lệnh nói & Giải cứu tủ`);

// ============================================================================
// GATE 11: KIẾN TRÚC MÔ-ĐUN DỮ LIỆU & INDEXEDDB (GIAI ĐOẠN 3)
// ============================================================================
const g11Err = [];
if (!swSrc.includes("./data/recipes-data.js") || !swSrc.includes("./data/qr-mini.js")) {
  g11Err.push("sw.js chưa pre-cache ./data/recipes-data.js hoặc ./data/qr-mini.js");
}
if (!fullScript.includes("const Bep1NoiDB =") || !fullScript.includes("indexedDB.open")) {
  g11Err.push("Thiếu bộ lưu trữ IndexedDB (Bep1NoiDB)");
}
if (htmlSizeKb > 600) {
  g11Err.push(`index.html (${htmlSizeKb} KB) chưa được tách gọn dữ liệu (< 600 KB)`);
}
const dataKb = Math.round(Buffer.byteLength(dataSrc, "utf8") / 1024);
recordGate(11, "Kiến trúc mô-đun dữ liệu & IndexedDB", g11Err, `index.html ${htmlSizeKb} KB + data ${dataKb} KB | IndexedDB sẵn sàng`);

// ============================================================================
// GATE 12: CHIA SẺ LINK/QR NGOẠI TUYẾN & ĐỒNG BỘ GOOGLE DRIVE (GIAI ĐOẠN 3)
// ============================================================================
const g12Err = [];
const sampleShare = { t: "cart", i: [[0, 2], [5, 1]] };
const encoded = encodeSharePayload(sampleShare);
const decoded = decodeSharePayload(encoded);
if (!decoded || decoded.t !== "cart" || decoded.i.length !== 2) {
  g12Err.push("Lỗi mã hóa / giải mã payload chia sẻ Link/QR");
}
const qrMat = typeof sandbox.encodeQrMatrix === "function" ? sandbox.encodeQrMatrix("https://bep1noi.app/#share=" + encoded) : null;
if (!qrMat || !qrMat.size || qrMat.size < 21) {
  g12Err.push("Bộ tạo mã QR ngoại tuyến (qr-mini.js) không hoạt động");
}
if (!fullScript.includes("cloud-google-signin-btn") || !fullScript.includes("generateSyncCode") || !fullScript.includes("mergeCloudPayload")) {
  g12Err.push("Thiếu mô-đun đồng bộ Google Sign-In / Mã đồng bộ gia đình / Smart Merge");
}
if (!fs.existsSync(path.join(targetDir, "data", "cloud-config.js")) || !swSrc.includes("./data/cloud-config.js")) {
  g12Err.push("Thiếu tệp data/cloud-config.js hoặc chưa pre-cache trong sw.js");
}
recordGate(12, "Chia sẻ Link/QR ngoại tuyến & Đồng bộ Google/Mã gia đình", g12Err, `QR ${qrMat ? qrMat.size + "x" + qrMat.size : "ERR"} | Link Share + Firebase Google/Sync Code`);

printReportAndExit();

function printReportAndExit() {
  console.log(`\n=============================================================`);
  console.log(`  BẾP 1 NỒI — KIỂM ĐỊNH TỰ ĐỘNG 12 CỬA (QA GATE v12.0)`);
  console.log(`  Thư mục: ${targetDir}`);
  console.log(`=============================================================`);
  let totalErrors = 0;
  for (const g of gates) {
    const badge = g.pass ? "[PASS]" : "[FAIL]";
    console.log(`${badge} Cửa ${String(g.num).padStart(2, " ")}: ${g.name} — ${g.summary}`);
    if (!g.pass) {
      totalErrors += g.errors.length;
      g.errors.slice(0, 15).forEach(e => console.log(`           - ${e}`));
    }
  }
  console.log(`-------------------------------------------------------------`);
  if (totalErrors === 0) {
    console.log(`KẾT QUẢ: ĐẠT ${gates.length}/${gates.length} CỬA (0 LỖI) — SẴN SÀNG PHÁT HÀNH!`);
    process.exit(0);
  } else {
    console.log(`KẾT QUẢ: CHƯA ĐẠT (${totalErrors} LỖI CẦN SỬA TRƯỚC KHI PHÁT HÀNH)`);
    process.exit(1);
  }
}
