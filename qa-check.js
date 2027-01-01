#!/usr/bin/env node
/**
 * Bếp 1 Nồi — Bộ Kiểm Định Tự Động 15 Cửa (QA Gate v16.1.0)
 * Hỗ trợ kiến trúc mô-đun Web tĩnh Zero-Build (index.html + assets/app.css + js/*.js + data/*.js).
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
// GATE 1: CÚ PHÁP JS (MÔ-ĐUN JS + DATA + QR) & ĐỒNG BỘ PHIÊN BẢN
// ============================================================================
const g1Err = [];
let html = "", htmlHeadBody = "", fullScript = "", dataSrc = "", qrSrc = "", appVer = "";
const jsModuleFiles = [
  "js/boot-shell.js",
  "js/core/storage.js",
  "js/core/search.js",
  "js/core/culinary-engine.js",
  "js/core/share-crypto.js",
  "js/core/speech-normalizer.js",
  "js/features/tts-engine.js",
  "js/features/voice-controller.js",
  "js/workers/tts-worker.js",
  "js/app.js",
  "js/features/smart-picker.js",
  "js/features/shortcuts.js",
  "js/features/print-export.js"
];
const jsModuleSources = {};
try {
  html = fs.readFileSync(indexPath, "utf8");
  htmlHeadBody = html;
  if (/<style\b[^>]*>[\s\S]{500,}<\/style>/i.test(html)) {
    g1Err.push("index.html vẫn còn khối <style> nội tuyến lớn chưa tách ra assets/app.css");
  }
  if (/<script\b(?![^>]*\bsrc=)[^>]*>[\s\S]{500,}<\/script>/i.test(html)) {
    g1Err.push("index.html vẫn còn khối <script> nội tuyến lớn chưa tách ra js/*.js");
  }
  for (const modRel of jsModuleFiles) {
    const modAbs = path.join(targetDir, modRel);
    if (!fs.existsSync(modAbs)) {
      g1Err.push(`Thiếu tệp mô-đun JS: ${modRel}`);
      continue;
    }
    const modSrc = fs.readFileSync(modAbs, "utf8");
    try {
      new vm.Script(modSrc, { filename: modRel });
    } catch (e) {
      g1Err.push(`Lỗi cú pháp JS trong ${modRel}: ${e.message}`);
    }
    jsModuleSources[modRel] = modSrc;
  }
  fullScript = jsModuleFiles.map(m => jsModuleSources[m] || "").join("\n");
} catch (err) {
  g1Err.push(`Lỗi đọc index.html / mô-đun JS: ${err.message}`);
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

const mAppVer = fullScript.match(/const\s+APP_VERSION\s*=\s*['"]([^'"]+)['"]/);
const mBadgeVer = html.match(/>v(\d+\.\d+\.\d+)<\/span>/);
appVer = mAppVer ? mAppVer[1] : "";
if (!appVer) g1Err.push("Thiếu const APP_VERSION trong js/app.js");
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

// Load modular data & core JS modules directly in Node VM (matching browser load order)
const sandbox = { window: {}, globalThis: {}, TextEncoder, TextDecoder, Uint8Array, Int8Array, btoa, atob };
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
vm.runInNewContext(dataSrc, sandbox);
vm.runInNewContext(qrSrc, sandbox);
vm.runInNewContext(jsModuleSources["js/core/search.js"], sandbox);
vm.runInNewContext(jsModuleSources["js/core/culinary-engine.js"], sandbox);
vm.runInNewContext(jsModuleSources["js/core/share-crypto.js"], sandbox);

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
  const { getRecipeRescueCases, getRecipeDietaryTags } = BepCulinary;
  const { encodeSharePayload, decodeSharePayload } = BepShare;
  ${extractBetween(jsModuleSources["js/app.js"], "function levelToInduction(lvl)", "function hydrateCustomRecipe(raw)")}
  ${extractBetween(jsModuleSources["js/app.js"], "function getEffectiveInductionRows(recipe)", "function renderInductionTable(recipe)")}
  return {
    state, escapeHtml, RECIPE_MACROS, RECIPES,
    getRecipeRescueCases, getEffectiveInductionRows,
    scaleEmbeddedQuantitiesInName, getRecipeDietaryTags, calibrateHeat,
    encodeSharePayload, decodeSharePayload
  };
`;
const env = new Function("BEP_DATA", "BepCulinary", "BepShare", evalCode)(sandbox.BEP_DATA, sandbox.BepCulinary, sandbox.BepShare);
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
  else g4Err.push(`[${r.id}] chỉ có ${s2.length} bước (yêu cầu ≥ 3 bước)`);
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
recordGate(4, "Bếp từ, Timer, Chia khẩu phần & Độ cay", g4Err, `${stepGe3}/${RECIPES.length} món ≥ 3 bước | ${spiceOk}/${spiceTotal} món cay chuẩn`);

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
recordGate(5, "Mẹo cứu món & Thay thế nguyên liệu", g5Err, `${bespokeCount}/${RECIPES.length} mẹo cứu riêng | ${subOk}/${RECIPES.length} thay thế ≥ 2 mẹo`);

// ============================================================================
// GATE 6: CẤU TRÚC TỆP PWA & MANIFEST
// ============================================================================
const g6Err = [];
const requiredFiles = [
  "index.html", "sw.js", "version.json", "manifest.webmanifest",
  "assets/tailwind-static.css", "assets/app.css",
  "vendor/lucide.min.js", "vendor/confetti.browser.min.js",
  "data/recipes-index.js", "data/recipes-data.js", "data/qr-mini.js", "data/cloud-config.js",
  "js/boot-shell.js", "js/core/storage.js", "js/core/search.js",
  "js/core/culinary-engine.js", "js/core/share-crypto.js", "js/core/speech-normalizer.js", "js/features/tts-engine.js", "js/features/voice-controller.js", "js/workers/tts-worker.js", "js/app.js",
  "js/features/smart-picker.js", "js/features/shortcuts.js", "js/features/print-export.js",
  "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon-180.png", "icons/favicon-32.png", "icons/brand-logo.webp"
];
for (const rf of requiredFiles) {
  if (!fs.existsSync(path.join(targetDir, rf))) g6Err.push(`Thiếu tệp PWA bắt buộc: ${rf}`);
}
if (fs.existsSync(manifestPath)) {
  try {
    const mf = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    if (!mf.name || !mf.icons || mf.icons.length === 0) g6Err.push("manifest.webmanifest thiếu name hoặc icons");
    if (!Array.isArray(mf.shortcuts) || mf.shortcuts.length < 3) g6Err.push("manifest.webmanifest thiếu shortcuts PWA (>= 3 lối tắt)");
    if (mf.icons && mf.icons.some(ic => ic.purpose === "any maskable")) g6Err.push('manifest.webmanifest không nên gộp "any maskable"');
    if (RECIPES.length >= 200 && /100\s*(món|công thức)/i.test((mf.name || "") + " " + (mf.description || ""))) g6Err.push("manifest.webmanifest vẫn ghi cũ 100 món");
    if (RECIPES.length >= 200 && /<title>[^<]*100\s*món/i.test(html)) g6Err.push("index.html <title> vẫn ghi cũ 100 món");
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
if (fullScript.includes("<li class=\"truncate\">${r.title}</li>")) g7Err.push("Combo lịch tuần chưa escapeHtml(r.title)");
if (!fullScript.includes("safeImageUrl(")) g7Err.push("Thiếu kiểm tra safeImageUrl() cho ảnh món ăn");
if (fullScript.includes("state.shoppingCart[rid] = {")) g7Err.push("BepAppAPI.toggleCart gán object vào shoppingCart thay vì số nguyên");
if (fullScript.includes("state.cookedHistory")) g7Err.push("smart-picker.js dùng sai tên trường state.cookedHistory (đúng là state.cookHistory)");
recordGate(7, "An toàn Runtime (DOM, Hàm & XSS)", g7Err, `${new Set(getByIdMatches).size} DOM ID khớp | 0 hàm lỗi`);

// ============================================================================
// GATE 8: HIỆU NĂNG & TRUE OFFLINE PWA
// ============================================================================
const g8Err = [];
let imgChecked = 0;
const seenIds = new Set();
const seenImgs = new Set();
const seenShorts = new Set();
for (const r of RECIPES) {
  if (seenIds.has(r.id)) g8Err.push(`Trùng ID công thức: ${r.id}`);
  seenIds.add(r.id);
  if (r.shortTitle) {
    if (seenShorts.has(r.shortTitle)) g8Err.push(`Trùng shortTitle: ${r.shortTitle} (${r.id})`);
    seenShorts.add(r.shortTitle);
  }
  if (!r.image || r.image.startsWith("data:image/")) { g8Err.push(`[${r.id}] vẫn nhúng base64`); continue; }
  if (seenImgs.has(r.image)) g8Err.push(`Trùng đường dẫn ảnh: ${r.image} (${r.id})`);
  seenImgs.add(r.image);
  const absImg = path.join(targetDir, r.image.replace(/^\.\//, ""));
  if (!fs.existsSync(absImg)) g8Err.push(`[${r.id}] thiếu tệp ảnh ${r.image}`);
  else imgChecked++;
}
if (html.includes("data:image/")) g8Err.push("index.html vẫn còn chuỗi data:image/ base64");
if (/cdn\.tailwindcss\.com|unpkg\.com\/lucide|canvas-confetti/i.test(html)) g8Err.push("index.html vẫn còn phụ thuộc CDN ngoài cho CSS/Icon/Confetti");
if (!swSrc.includes("./assets/tailwind-static.css") || !swSrc.includes("./assets/app.css") || !swSrc.includes("./vendor/lucide.min.js")) g8Err.push("sw.js chưa pre-cache assets/tailwind-static.css, assets/app.css hoặc vendor/lucide.min.js");
for (const modRel of jsModuleFiles) {
  if (!swSrc.includes("./" + modRel)) g8Err.push(`sw.js chưa pre-cache ./${modRel}`);
}
if (!swSrc.includes("CDN_CACHE_NAME") || !swSrc.includes("IMG_CACHE_NAME")) g8Err.push("sw.js thiếu cache CDN/ảnh riêng");
const maxImgMatch = swSrc.match(/MAX_IMG_CACHE_ENTRIES\s*=\s*(\d+)/);
if (maxImgMatch && Number(maxImgMatch[1]) < RECIPES.length) {
  g8Err.push(`sw.js MAX_IMG_CACHE_ENTRIES (${maxImgMatch[1]}) nhỏ hơn tổng số món (${RECIPES.length})`);
}
const appCssSrc = fs.existsSync(path.join(targetDir, "assets", "app.css")) ? fs.readFileSync(path.join(targetDir, "assets", "app.css"), "utf8") : "";
if (!appCssSrc.includes("#active-timer-bar") || !appCssSrc.includes("#toast")) g8Err.push("assets/app.css @media print thiếu #active-timer-bar hoặc #toast");
if (!appCssSrc.includes("content-visibility: auto") || !appCssSrc.includes("@media print")) g8Err.push("assets/app.css thiếu tối ưu content-visibility hoặc @media print (v15.0)");
const htmlSizeKb = Math.round(Buffer.byteLength(html, "utf8") / 1024);
recordGate(8, "Hiệu năng & True Offline PWA", g8Err, `index.html ${htmlSizeKb} KB | ${imgChecked}/${RECIPES.length} ảnh WebP rời`);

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
  if (r.softDigest && r.hasSpiceControl) g9Err.push(`[${r.id}] mâu thuẫn softDigest=true với hasSpiceControl=true`);
  if (/\(Meal Prep\)/i.test(r.title || "") && !r.mealPrep) g9Err.push(`[${r.id}] tiêu đề có (Meal Prep) nhưng thiếu cờ mealPrep: true`);
  const m = RECIPE_MACROS[r.id];
  if (!m) g9Err.push(`[${r.id}] thiếu RECIPE_MACROS`);
  else if (Math.abs((m.p * 4 + m.c * 4 + m.f * 9) - (r.kcal || 0)) > 60) g9Err.push(`[${r.id}] lệch kcal vs macro`);
}
const recipeIdSet = new Set(RECIPES.map(r => r.id));
for (const mk of Object.keys(RECIPE_MACROS)) {
  if (!recipeIdSet.has(mk)) g9Err.push(`RECIPE_MACROS dư key mồ côi: ${mk}`);
}
recordGate(9, "Sao lưu, Nhãn Chay/Sữa & Chính xác Macro", g9Err, `${RECIPES.length}/${RECIPES.length} món chuẩn nhãn & macro | Backup đủ trường`);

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
if (!fullScript.includes("normalizeViSearch") || !fullScript.includes("matchesSmartSearch")) g10Err.push("Thiếu tìm kiếm không dấu & từ đồng nghĩa (v13.2)");
if (!fullScript.includes("ensureWakeLock") || !fullScript.includes("prefetchAllOfflineImages")) g10Err.push("Thiếu Auto Wake Lock hoặc tải 200 ảnh offline (v13.2)");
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
if (!html.includes('<script defer src="./data/recipes-data.js">') || !html.includes('<script src="./js/boot-shell.js">') || !html.includes('<script defer src="./js/app.js">')) {
  g11Err.push("index.html chưa nạp đủ chuỗi mô-đun tĩnh Zero-Build (boot-shell.js, recipes-data.js, app.js)");
}
if (!html.includes('<link rel="stylesheet" href="./assets/app.css"')) {
  g11Err.push("index.html chưa liên kết ./assets/app.css");
}
if (htmlSizeKb > 150) {
  g11Err.push(`index.html (${htmlSizeKb} KB) chưa được tách gọn CSS/JS (< 150 KB)`);
}
const dataKb = Math.round(Buffer.byteLength(dataSrc, "utf8") / 1024);
const jsTotalKb = Math.round(Buffer.byteLength(fullScript, "utf8") / 1024);
recordGate(11, "Kiến trúc mô-đun Zero-Build & IndexedDB", g11Err, `index.html ${htmlSizeKb} KB + 9 mô-đun JS ${jsTotalKb} KB + data ${dataKb} KB`);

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

// ============================================================================
// GATE 13: KIỂM ĐỊNH SÂU NGỮ NGHĨA ẨM THỰC, CHAY/TRÁNG MIỆNG & TÁCH NGUYÊN LIỆU
// ============================================================================
const g13Err = [];
const {
  getRecipeDeepTips: g13DeepTips,
  getStepSensoryCue: g13SensoryCue,
  getParallelPrepHint: g13ParallelHint,
  CATEGORY_RESCUE_MAP: g13RescueMap,
  SMART_COMBOS_3DISH: g13Combos
} = sandbox.BepCulinary || {};

let g13CompoundCount = 0;
let g13VeganChecked = 0;
let g13DessertChecked = 0;
let g13SoakChecked = 0;
const g13TitleSet = new Set();

for (const r of RECIPES) {
  // 1. Unique recipe title check
  const normTitle = String(r.title || "").toLowerCase().trim();
  if (g13TitleSet.has(normTitle)) {
    g13Err.push(`[${r.id}] Trùng tiêu đề công thức: "${r.title}"`);
  }
  g13TitleSet.add(normTitle);

  // 2. Zero top-level compound '+' ingredient rows & zero malformed split names
  for (const g of (r.ingredientGroups || [])) {
    for (const it of (g.items || [])) {
      const nm = String(it.name || "").trim();
      const noParen = nm.replace(/\([^)]*\)/g, "");
      if (/\+/.test(noParen)) {
        g13CompoundCount++;
        g13Err.push(`[${r.id}] Dòng nguyên liệu vẫn gộp dấu '+': "${nm}"`);
      }
      if (/^\d/.test(nm) || (/^Dứa\b/i.test(nm) && it.unit === "lá")) {
        g13Err.push(`[${r.id}] Tên/đơn vị nguyên liệu lệch chuẩn: "${nm}" (${it.baseQty} ${it.unit})`);
      }
    }
  }

  // 3. Vegan semantic integrity
  const dTags = getRecipeDietaryTags(r);
  if (dTags.vegan) {
    g13VeganChecked++;
    if (typeof g13DeepTips === "function") {
      const tipsText = JSON.stringify(g13DeepTips(r) || "");
      if (/lọc da gà|khử hôi gà|mổ cá|bóc vỏ tôm|thịt heo|thịt bò/i.test(tipsText)) {
        g13Err.push(`[${r.id}] Món thuần chay nhưng mẹo sơ chế nhắc nguyên liệu động vật`);
      }
    }
    if (typeof g13ParallelHint === "function") {
      for (const st of (r.steps || [])) {
        const ph = String(g13ParallelHint(r, st) || "");
        if (/ướp thịt|thái thịt|sơ chế cá|đập trứng/i.test(ph)) {
          g13Err.push(`[${r.id}] Món thuần chay nhưng gợi ý làm song song nhắc thịt/cá/trứng: "${ph}"`);
          break;
        }
      }
    }
  }

  // 4. Dessert semantic integrity
  if (r.category === "dessert") {
    g13DessertChecked++;
    if (typeof g13SensoryCue === "function") {
      for (const st of (r.steps || [])) {
        const cue = String(g13SensoryCue(st, r) || "");
        if (/phi tỏi|nước mắm|thịt săn|xào săn/i.test(cue)) {
          g13Err.push(`[${r.id}] Món tráng miệng nhưng dấu hiệu cảm quan bước nấu là món mặn: "${cue}"`);
          break;
        }
      }
    }
    if (typeof g13ParallelHint === "function") {
      for (const st of (r.steps || [])) {
        const ph = String(g13ParallelHint(r, st) || "");
        if (/hành tỏi|thái thịt|ướp thịt|sơ chế cá/i.test(ph)) {
          g13Err.push(`[${r.id}] Món tráng miệng nhưng gợi ý song song nhắc món mặn: "${ph}"`);
          break;
        }
      }
    }
  }

  // 5. Long-soaking recipes must expose prepBadge & prepNote
  const allText = JSON.stringify({ ing: r.ingredientGroups, steps: r.steps });
  if (/ngâm[^".,;]{0,50}(tiếng|giờ|qua đêm)/i.test(allText)) {
    g13SoakChecked++;
    if (!r.prepBadge || !r.prepNote) {
      g13Err.push(`[${r.id}] Món cần ngâm dài nhưng thiếu prepBadge hoặc prepNote`);
    }
  }
}

// 6. Vegan rescue map must not suggest animal products
if (g13RescueMap && Array.isArray(g13RescueMap.vegan)) {
  const veganRescueText = JSON.stringify(g13RescueMap.vegan);
  if (/trứng gà|thịt gà|sữa chua|nước mắm cá/i.test(veganRescueText)) {
    g13Err.push("CATEGORY_RESCUE_MAP.vegan còn chứa gợi ý nguyên liệu động vật");
  }
}

// 7. SMART_COMBOS_3DISH integrity
if (Array.isArray(g13Combos)) {
  for (const cb of g13Combos) {
    const ids = Array.isArray(cb.recipeIds) ? cb.recipeIds : (Array.isArray(cb.ids) ? cb.ids : []);
    if (ids.length !== 3 || new Set(ids).size !== 3) {
      g13Err.push(`Combo "${cb.name || cb.id}" không đủ 3 món khác nhau`);
    }
    for (const cid of ids) {
      if (!recipeIdSet.has(cid)) {
        g13Err.push(`Combo "${cb.name || cb.id}" trỏ tới ID không tồn tại: ${cid}`);
      }
    }
  }
}

// 8. Phase 2 & Phase 3 UI/Logic features present
if (!fullScript.includes("canonicalizeShoppingName")) {
  g13Err.push("Thiếu hàm canonicalizeShoppingName() gộp thông minh giỏ đi chợ");
}
if (!html.includes('id="recipe-prep-alert"') || !html.includes('id="planner-diet-select"')) {
  g13Err.push("Thiếu phần tử #recipe-prep-alert hoặc #planner-diet-select trong index.html");
}

recordGate(
  13,
  "Ngữ nghĩa Ẩm thực, Chay/Tráng miệng & Nguyên liệu tách đơn",
  g13Err,
  `0 dòng gộp '+' | ${g13VeganChecked} chay + ${g13DessertChecked} chè/bánh + ${g13SoakChecked} ngâm chuẩn | ${Array.isArray(g13Combos) ? g13Combos.length : 0} combo khớp`
);

// ============================================================================
// CỬA 14: KHÓA CHẶT ĐỊNH LƯỢNG, ĐƠN VỊ, PANTRY ID, QUẦY CHỢ & MẸO NẤU & HỒI QUY (v15.3.5)
// ============================================================================
const g14Err = [];
const pantryIdSet = new Set(((sandbox.BEP_DATA && sandbox.BEP_DATA.PANTRY_ITEMS) || []).map(p => p.id));

// 1. Pantry ID integrity across PANTRY_PRESETS & all 200 recipes
for (const [presetKey, pIds] of Object.entries((sandbox.BEP_DATA && sandbox.BEP_DATA.PANTRY_PRESETS) || {})) {
  const arr = Array.isArray(pIds) ? pIds : (Array.isArray(pIds.items) ? pIds.items : []);
  for (const pid of arr) {
    if (!pantryIdSet.has(pid)) g14Err.push(`PANTRY_PRESETS.${presetKey} tham chiếu ID không tồn tại: "${pid}"`);
  }
}
for (const r of RECIPES) {
  for (const pid of [...(r.requiredPantry || []), ...(r.optionalPantry || [])]) {
    if (!pantryIdSet.has(pid)) g14Err.push(`[${r.id}] pantry ID không có trong PANTRY_ITEMS: "${pid}"`);
  }
}

// 2. Ingredient name/unit/quantity sanity & duplicate check per recipe
for (const r of RECIPES) {
  const seenNames = new Set();
  const allItems = (r.ingredientGroups || []).flatMap(g => g.items || []);
  for (const it of allItems) {
    const nm = String(it.name || '');
    const u = String(it.unit || '');
    const q = Number(it.baseQty);
    if (/cải muỗng canh/i.test(nm)) g14Err.push(`[${r.id}] Lỗi tên "Cải muỗng canh": ${nm}`);
    const coreForUnit = nm.replace(/\([^)]*\)/g, ' ').trim();
    if (u === 'ml' && !/^nước\s/i.test(coreForUnit) && /gừng|hạt nêm|mè rang|sả đập|bánh mì|dầu mè/i.test(coreForUnit)) {
      g14Err.push(`[${r.id}] Nguyên liệu khô/dầu dùng sai đơn vị ml: ${nm} (${q} ${u})`);
    }
    if (u === 'ổ' && !/bánh mì/i.test(nm)) {
      g14Err.push(`[${r.id}] Nguyên liệu không phải bánh mì dùng đơn vị ổ: ${nm}`);
    }
    if (/vani/i.test(nm) && u === 'g' && q >= 15) {
      g14Err.push(`[${r.id}] Vani định lượng quá lớn: ${q}${u}`);
    }
    if (/^tiêu\b/i.test(nm) && u === 'muỗng canh' && q >= 0.5) {
      g14Err.push(`[${r.id}] Tiêu dùng quá nhiều (muỗng canh): ${nm} ${q} ${u}`);
    }
    if (/bún tươi ăn kèm/i.test(nm) && u === 'g' && q <= 30) {
      g14Err.push(`[${r.id}] Bún tươi ăn kèm định lượng quá nhỏ: ${q}g`);
    }
    const normKey = nm.toLowerCase().replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
    if (seenNames.has(normKey)) {
      g14Err.push(`[${r.id}] Nguyên liệu bị trùng lặp: "${nm}"`);
    }
    seenNames.add(normKey);
  }
}

// 3. classifyAisle regression checks
const classifyAisleFn = sandbox.BepCulinary && sandbox.BepCulinary.classifyAisle;
if (typeof classifyAisleFn === 'function') {
  const aisleExpectations = [
    [{ name: 'Phi lê cá hồi còn da' }, 'protein'],
    [{ name: 'Má đùi gà lọc xương' }, 'protein'],
    [{ name: 'Lòng đỏ trứng muối' }, 'protein'],
    [{ name: 'Nghêu tươi sống' }, 'protein'],
    [{ name: 'Giò sống' }, 'protein'],
    [{ name: 'Sữa tươi không đường' }, 'pantry'],
    [{ name: 'Đậu hũ trứng' }, 'produce'],
    [{ name: 'Nấm đùi gà' }, 'produce'],
    [{ name: 'Cải thìa' }, 'produce'],
    [{ name: 'Gói gia vị bò kho' }, 'spices'],
    [{ name: 'Bắp bò' }, 'protein'],
    [{ name: 'Bắp mỹ ngọt' }, 'produce']
  ];
  for (const [sample, expected] of aisleExpectations) {
    const got = classifyAisleFn(sample);
    if (got !== expected) {
      g14Err.push(`classifyAisle("${sample.name}") = "${got}", kỳ vọng "${expected}"`);
    }
  }
}

// 4. getRecipeDeepTips semantic regression checks
const deepTipsFn = sandbox.BepCulinary && sandbox.BepCulinary.getRecipeDeepTips;
if (typeof deepTipsFn === 'function') {
  const byId = Object.fromEntries(RECIPES.map(r => [r.id, r]));
  const checks = [
    ['com-thit-bam-trung-op-la', t => !/rửa nhanh thịt heo qua nước muối/i.test(t.prep), 'Thịt bằm không được khuyên rửa nước muối'],
    ['ba-chi-xao-kim-chi-1-chao', t => !/chần sơ thịt/i.test(t.prep), 'Ba chỉ xào nhanh không khuyên chần sơ 2-3 phút'],
    ['dau-hu-trung-sot-nam-dong-co', t => !/ngâm đậu hũ.*nước ấm/i.test(t.prep), 'Đậu hũ trứng không khuyên ngâm nước muối'],
    ['pumpkin-cream-soup', t => !/cơm trắng|nước mắm/i.test(t.pairing), 'Súp kem bí đỏ không ghép cơm trắng + nước mắm'],
    ['chao-thit-bam-bi-do', t => !/cơm trắng|nước mắm/i.test(t.pairing), 'Cháo không ghép cơm trắng + nước mắm'],
    ['chao-yen-mach-sua-chuoi', t => !/trứng ốp la|rửa rau củ/i.test(t.prep + ' ' + t.pairing), 'Bữa sáng ngọt không khuyên rửa rau / trứng ốp la'],
    ['salad-am-uc-ga-ca-chua-trung', t => /để riêng|trộn/i.test(t.storage), 'Salad ấm cần khuyên tách rau khi bảo quản']
  ];
  for (const [rid, pred, msg] of checks) {
    if (byId[rid]) {
      const tips = deepTipsFn(byId[rid]);
      if (!pred(tips)) g14Err.push(`[${rid}] ${msg}`);
    }
  }
}

// 5. Liquid dishes must list water/broth/coconut/milk
const liquidMustHave = [
  'chao-thit-bam-bi-do', 'chao-ca-hoi-cai-bo-xoi', 'chao-ga-hat-sen-nam-huong',
  'chao-tom-rau-ngot', 'sup-ga-ngo-non-trung-cut', 'bun-rieu-cua-1-noi',
  'hu-tieu-nam-vang-1-noi', 'banh-canh-cua-gio-heo-1-noi', 'chan-gio-ham-nam-dong-co-1-noi',
  'lau-rieu-cua-bap-bo-1-noi', 'vit-om-sau-khoai-mon-1-noi', 'lau-ga-la-e-1-noi',
  'bo-sot-vang-ruou-do-1-noi', 'che-dau-den-nuoc-cot-dua-1-noi'
];
for (const rid of liquidMustHave) {
  const r = RECIPES.find(x => x.id === rid);
  if (r) {
    const hasLiq = (r.ingredientGroups || []).flatMap(g => g.items || []).some(it => it.unit === 'ml' && Number(it.baseQty) >= 200);
    if (!hasLiq) g14Err.push(`[${rid}] Món nước/cháo/lẩu/chè thiếu nước lọc/nước dùng (>=200ml)`);
  }
}


// 6. v15.3.5 deep regression checks (herbs, pantry, dietary tags, rescue, sensory, parallel prep, SmartPicker)
for (const r of RECIPES) {
  const allItems = (r.ingredientGroups || []).flatMap(g => g.items || []);
  for (const it of allItems) {
    const nm = String(it.name || '');
    if (/hành lá|ngò rí|hành ngò|lá hương thảo/i.test(nm) && it.unit === 'muỗng cà phê' && Number(it.baseQty) <= 0.5) {
      g14Err.push(`[${r.id}] Rau thơm dùng đơn vị quá nhỏ: ${nm} (${it.baseQty} ${it.unit})`);
    }
  }
}
const rById14 = Object.fromEntries(RECIPES.map(r => [r.id, r]));
if (rById14['mi-tron-bo-dau-phong-cay'] && (rById14['mi-tron-bo-dau-phong-cay'].requiredPantry || []).includes('tuna')) {
  g14Err.push('[mi-tron-bo-dau-phong-cay] requiredPantry không được chứa "tuna"');
}
if (rById14['com-chien-kim-chi-pho-mai']) {
  const k = rById14['com-chien-kim-chi-pho-mai'];
  const kt = [k.heroDesc, k.onePotLogic, ...(k.steps || []).map(s => s.instruction)].join(' ');
  if (/xúc xích|ba chỉ/i.test(kt)) g14Err.push('[com-chien-kim-chi-pho-mai] còn nhắc nguyên liệu ảo xúc xích/ba chỉ');
}
const dietFn14 = sandbox.BepCulinary && sandbox.BepCulinary.getRecipeDietaryTags;
if (typeof dietFn14 === 'function') {
  for (const id of ['che-bap-nuoc-cot-dua-1-noi', 'che-dau-den-nuoc-cot-dua-1-noi', 'che-khoai-mon-sap-cot-dua', 'tao-pho-duong-hoa-nhai-1-noi']) {
    if (rById14[id] && !dietFn14(rById14[id]).vegan) g14Err.push(`[${id}] Chè/tào phớ thuần thực vật phải có nhãn vegan=true`);
  }
  if (rById14['ngheu-hap-sa-ot-10-phut'] && dietFn14(rById14['ngheu-hap-sa-ot-10-phut']).vegan) {
    g14Err.push('[ngheu-hap-sa-ot-10-phut] Món nghêu không được gắn nhãn vegan=true');
  }
}
const rescueFn14 = sandbox.BepCulinary && sandbox.BepCulinary.getRecipeRescueCases;
const sensoryFn14 = sandbox.BepCulinary && sandbox.BepCulinary.getStepSensoryCue;
const prepFn14 = sandbox.BepCulinary && sandbox.BepCulinary.getParallelPrepHint;
for (const r of RECIPES) {
  if (typeof rescueFn14 === 'function' && /cháo|cơm chiên|cơm rang/i.test(r.title)) {
    const rIds = rescueFn14(r).map(c => c.id);
    if (rIds.includes('rice-mushy') || rIds.includes('rice-hard')) {
      g14Err.push(`[${r.id}] Cháo/cơm chiên bị gán thẻ cứu cơm nhão/khô: ${rIds.join(',')}`);
    }
  }
  if (typeof sensoryFn14 === 'function' && /cháo/i.test(r.title)) {
    for (const st of r.steps || []) {
      const cue = sensoryFn14(r, st);
      if (cue && /cạn mặt|xới tơi/i.test(cue)) g14Err.push(`[${r.id}] Cháo bị gán cảm quan cơm khô: "${cue}"`);
    }
  }
  if (typeof prepFn14 === 'function') {
    const ingLow = (r.ingredientGroups || []).flatMap(g => g.items || []).map(i => i.name).join(' ').toLowerCase();
    const cleanedEgg = ingLow.replace(/mì trứng|đậu hũ trứng|trứng muối|trứng cút luộc|trứng bắc thảo/g, '');
    const hasRawEgg = /trứng gà|trứng vịt|\btrứng\b/.test(cleanedEgg);
    for (const st of r.steps || []) {
      const hint = prepFn14(r, st);
      if (hint && /đập trứng/i.test(hint) && !hasRawEgg) {
        g14Err.push(`[${r.id}] Gợi ý song song khuyên đập trứng khi không có trứng tươi`);
      }
    }
  }
}
try {
  const spSandbox = {
    window: {},
    document: { getElementById: () => null, querySelectorAll: () => [], addEventListener: () => {} },
    localStorage: { getItem: () => null, setItem: () => {} },
    BepCulinary: sandbox.BepCulinary,
    BepAppAPI: { getAllRecipes: () => RECIPES, getState: () => ({ cookHistory: [] }) }
  };
  spSandbox.window = spSandbox;
  vm.createContext(spSandbox);
  vm.runInContext(jsModuleSources["js/features/smart-picker.js"], spSandbox);
  if (spSandbox.BepSmartPicker && typeof spSandbox.BepSmartPicker.buildCandidatePool === 'function') {
    for (const mood of ['savory', 'all']) {
      const pool = spSandbox.BepSmartPicker.buildCandidatePool({ mood });
      const bad = pool.filter(r => r.category === 'dessert');
      if (bad.length > 0) g14Err.push(`SmartPicker mood="${mood}" trả về ${bad.length} món tráng miệng`);
    }
  }
} catch (e) {
  g14Err.push(`Lỗi kiểm tra SmartPicker: ${e.message}`);
}

// 7. v15.3.5 deep regression checks (index macros, Lucide icons, PNG HTML strip, CSS/A11y, express time)
try {
  const idxCtx = { window: {}, globalThis: {} };
  idxCtx.window = idxCtx; idxCtx.globalThis = idxCtx;
  vm.runInNewContext(fs.readFileSync(path.join(targetDir, 'data/recipes-index.js'), 'utf8'), idxCtx);
  const idxArr = idxCtx.BEP_RECIPE_INDEX || [];
  const emptyIdxMacro = idxArr.filter(x => !x.macro || typeof x.macro.p !== 'number' || typeof x.macro.c !== 'number' || typeof x.macro.f !== 'number');
  if (emptyIdxMacro.length > 0) g14Err.push(`recipes-index.js có ${emptyIdxMacro.length} mục thiếu macro {p,c,f}`);
} catch (e) { g14Err.push('Lỗi đọc recipes-index.js: ' + e.message); }

if (!fs.readFileSync(path.join(targetDir, 'js/app.js'), 'utf8').includes('cleanOnePotText')) {
  g14Err.push('js/app.js chưa bóc thẻ HTML trước khi vẽ onePotLogic lên ảnh PNG');
}
const appCssText = fs.readFileSync(path.join(targetDir, 'assets/app.css'), 'utf8');
if (!appCssText.includes('.shadow-xs')) g14Err.push('assets/app.css thiếu class .shadow-xs');
if (!appCssText.includes('.print-mode-shopping') || !appCssText.includes('.print-mode-recipe')) {
  g14Err.push('assets/app.css thiếu quy tắc .print-mode-shopping / .print-mode-recipe');
}
const htmlText = fs.readFileSync(path.join(targetDir, 'index.html'), 'utf8');
if ((htmlText.match(/role="dialog" aria-modal="true"/g) || []).length < 10) {
  g14Err.push('index.html thiếu role="dialog" aria-modal="true" trên các modal');
}
if (RECIPES.some(r => r.category === 'express' && r.timeMin > 15)) {
  g14Err.push('Danh mục express còn món có timeMin > 15 phút');
}
if (fs.readFileSync(path.join(targetDir, 'data/recipes-data.js'), 'utf8').includes("icon: 'salt'")) {
  g14Err.push("data/recipes-data.js còn dùng icon 'salt' không tồn tại trong Lucide");
}

// 8. v15.3.5 deep audit regression checks (security, cloud sync, print, recipes)
const appJsText1535 = fs.readFileSync(path.join(targetDir, 'js/app.js'), 'utf8');
if (appJsText1535.includes("Cần mở ứng dụng qua HTTPS (hoặc localhost) để đồng bộ Mã gia đình")) {
  g14Err.push('js/app.js còn khối chặn crypto.subtle vô hiệu hóa SHA-256 thuần JS');
}
if (!appJsText1535.includes('it.dishes.map(escapeHtml).join')) {
  g14Err.push('js/app.js renderShopping chưa escapeHtml cho it.dishes');
}
if (!appJsText1535.includes("triggerPrint('print-mode-recipe')")) {
  g14Err.push('js/app.js nút in công thức chưa dùng BepPrint.triggerPrint(print-mode-recipe)');
}
if (!appJsText1535.includes('s.remove(); reject(')) {
  g14Err.push('js/app.js loadScriptOnce chưa gỡ thẻ script lỗi khi onerror');
}
if (!appJsText1535.includes('Bạn có muốn kết nối đồng bộ dữ liệu bếp với Mã gia đình')) {
  g14Err.push('js/app.js chưa hỏi xác nhận trước khi kết nối phòng từ #sync=');
}
if (!appCssText.includes('body.print-mode-recipe #panel-ingredients')) {
  g14Err.push('assets/app.css print-mode-recipe chưa hiển thị đồng thời bảng nguyên liệu và các bước');
}
const tktxRec = RECIPES.find(r => r.id === 'thit-kho-tieu-xanh-1-noi');
const tktxPep = tktxRec && tktxRec.ingredientGroups.flatMap(g => g.items).find(i => i.id === 'tktx_pep');
if (!tktxPep || tktxPep.baseQty > 20) {
  g14Err.push('thit-kho-tieu-xanh-1-noi định lượng tiêu xanh vẫn bất thường (>20g)');
}

// 9. v15.3.7 deep audit regression checks (cache sync, Firestore delete, XSS, CSS shadows, A11y, scaling)
const swImgMatch = swSrc.match(/IMG_CACHE_NAME\s*=\s*['"]([^'"]+)['"]/);
const appImgMatch = appJsText1535.match(/IMG_CACHE_NAME_CLIENT\s*=\s*['"]([^'"]+)['"]/);
if (!swImgMatch || !appImgMatch || swImgMatch[1] !== appImgMatch[1]) {
  g14Err.push(`Lệch tên cache ảnh giữa sw.js (${swImgMatch ? swImgMatch[1] : 'null'}) và js/app.js (${appImgMatch ? appImgMatch[1] : 'null'})`);
}
if (/activeCloudDocRef\.set\([\s\S]{0,220}\{\s*merge:\s*true\s*\}/.test(appJsText1535)) {
  g14Err.push('js/app.js activeCloudDocRef.set vẫn dùng { merge: true } gây lỗi xóa khóa trên Firestore');
}
if (appJsText1535.includes('data-extra-toggle="${ex.id}"') || appJsText1535.includes('data-cart-dec="${rid}"')) {
  g14Err.push('js/app.js renderShopping vẫn chưa escapeHtml cho ex.id hoặc rid');
}
const reqShadows = [
  'shadow-\\[0_-4px_16px_rgba\\(35\\,25\\,20\\,0\\.05\\)\\]',
  'shadow-\\[0_1px_2px_rgba\\(35\\,25\\,20\\,0\\.03\\)\\]',
  'shadow-\\[0_1px_3px_rgba\\(35\\,25\\,20\\,0\\.03\\)\\]',
  'shadow-\\[0_1px_4px_rgba\\(35\\,25\\,20\\,0\\.03\\)\\]',
  'shadow-\\[0_2px_12px_rgba\\(35\\,25\\,20\\,0\\.04\\)\\]'
];
for (const sh of reqShadows) {
  if (!appCssText.includes(sh)) g14Err.push(`assets/app.css thiếu lớp bóng đổ tùy biến ${sh}`);
}
const htmlText1536 = fs.readFileSync(path.join(targetDir, 'index.html'), 'utf8');
if (!/id="close-card-preview"[^>]*aria-label=/.test(htmlText1536)) {
  g14Err.push('index.html nút #close-card-preview thiếu aria-label');
}
const sgnRec = RECIPES.find(r => r.id === 'sup-ga-ngo-non-trung-cut');
const sgnEgg = sgnRec && sgnRec.ingredientGroups.flatMap(g => g.items).find(i => i.id === 'sgn_egg');
if (!sgnEgg || sgnEgg.unit !== 'quả') {
  g14Err.push('sup-ga-ngo-non-trung-cut đơn vị trứng gà chưa chuẩn (phải là quả)');
}
for (const r of RECIPES) {
  const s1Txt = r.buildSteps(1, 'medium').map(s => (s.instructions || []).join(' ')).join(' ');
  if (/\/khẩu phần/i.test(s1Txt)) {
    g14Err.push(`${r.id} vẫn còn ghi cứng "/khẩu phần" thay vì tự nhân theo n`);
  }
}

// v15.3.7 Regression Locks: Complete heat fields, zero XSS in quick ingredients, Unicode-safe Vietnamese voice timer, & Cloud Sync deletion integrity
for (const r of RECIPES) {
  const s1 = r.buildSteps(1, 'medium');
  for (let si = 0; si < s1.length; si++) {
    const h = s1[si] && s1[si].heat;
    if (!h || !h.level || !h.watt || !h.temp || !h.color) {
      g14Err.push(`${r.id} bước ${si + 1} thiếu trường heat (level/watt/temp/color)`);
    }
  }
}
if (appJsText1535.includes('>${scaleEmbeddedQuantitiesInName(item.name, state.servings)}</span>') || appJsText1535.includes('>${qtyText}</span>')) {
  g14Err.push('js/app.js buildQuickIngredientsHtml chưa bọc escapeHtml chống Stored XSS');
}
if (appJsText1535.includes('data-del-log="${item.id}"') || appJsText1535.includes('data-open-recipe="${recipe.id}"')) {
  g14Err.push('js/app.js vẫn còn thuộc tính data-* chưa escapeHtml');
}
if (!appJsText1535.includes('function parseVietnameseTimerSeconds(')) {
  g14Err.push('js/app.js thiếu hàm parseVietnameseTimerSeconds chuẩn hóa số tiếng Việt');
}
if (!/state\.cookHistory\s*=\s*mergeById\(state\.cookHistory,\s*(?:remoteData\.cookHistory|safeRemoteHistory)\)\s*\.filter\(isNotDeleted\)/.test(appJsText1535)) {
  g14Err.push('js/app.js mergeCloudPayload chưa lọc isNotDeleted cho cookHistory');
}
if (appJsText1535.includes(': { ...(remoteData.favorites || {}), ...(state.favorites || {}) }')) {
  g14Err.push('js/app.js mergeCloudPayload vẫn trộn ngược favorites cũ từ cloud khi máy cục bộ mới hơn');
}

// v15.3.8 Regression Locks: LED color, custom recipe updatedAt, voice timer decimals/shorthand, Cloud Sync whitelist, Smart Picker fallback, TTS stripHtml & storage falsy
if (!appJsText1535.includes('updatedAt: nowTs')) {
  g14Err.push('js/app.js custom-recipe-form thiếu updatedAt cho đồng bộ Cloud Sync');
}
if (!appJsText1535.includes('stripHtml(step.title)')) {
  g14Err.push('js/app.js speakCurrentStep chưa dùng stripHtml(step.title)');
}
if (!appJsText1535.includes("['level', 'watt', 'temp'].includes(remoteData.unit)")) {
  g14Err.push('js/app.js mergeCloudPayload thiếu whitelist validation');
}
if (!appJsText1535.includes("typeof remoteData.soundEnabled === 'boolean'") || !appJsText1535.includes("typeof remoteData.autoSpeak === 'boolean'")) {
  g14Err.push('js/app.js mergeCloudPayload thiếu đồng bộ soundEnabled/autoSpeak');
}
if (!appJsText1535.includes('escapeHtml(prepSuffix)')) {
  g14Err.push('js/app.js renderRecipeHero chưa escapeHtml(prepSuffix)');
}
{
  const fnMatch = appJsText1535.match(/function parseVietnameseTimerSeconds\(rawText\)[\s\S]*?\n  \}/);
  if (!fnMatch) {
    g14Err.push('Không trích xuất được parseVietnameseTimerSeconds để kiểm thử');
  } else {
    const parseTimer = new Function('rawText', fnMatch[0] + '\nreturn parseVietnameseTimerSeconds(rawText);');
    const timerCases = [
      ['hẹn giờ 1,5 phút', 90],
      ['hẹn giờ 1.5 phút', 90],
      ['hẹn giờ phút rưỡi', 90],
      ['hẹn giờ 1 phút 30', 90],
      ['hẹn giờ bẩy phút', 420],
      ['hẹn giờ hai mươi lăm phút', 1500],
      ['hẹn giờ nửa phút', 30]
    ];
    for (const [inp, exp] of timerCases) {
      const got = parseTimer(inp);
      if (got !== exp) g14Err.push(`parseVietnameseTimerSeconds("${inp}") trả về ${got}s (kỳ vọng ${exp}s)`);
    }
  }
}
{
  const spTxt = fs.readFileSync(path.join(targetDir, 'js/features/smart-picker.js'), 'utf8');
  if (!spTxt.includes("mood !== 'dessert' && nonDessert.length > 0")) {
    g14Err.push('js/features/smart-picker.js chưa loại dessert cho mọi nhóm mặn/mì/canh/cay khi mở rộng bộ lọc');
  }
  const stTxt = fs.readFileSync(path.join(targetDir, 'js/core/storage.js'), 'utf8');
  if (!stTxt.includes('req.result !== undefined ? req.result : null')) {
    g14Err.push('js/core/storage.js chưa bảo toàn giá trị falsy');
  }
}

// v16.0.0 Regression Locks: Safari lookbehind-free timer, calibrateInductionRow bare levels, bibimbap parens, 5 aisle fixes, getSafeCostVnd, offline prefetch failure tracking, screen-only Dark Mode & 10/10 modal A11y
if (/\(\?<[=!]/.test(appJsText1535)) {
  g14Err.push('js/app.js chứa RegExp lookbehind gây crash Safari < 16.4');
}
if (!appJsText1535.includes('function getSafeCostVnd(') || /\.costVnd\s*\|\|\s*32000/.test(appJsText1535)) {
  g14Err.push('js/app.js vẫn còn chỗ ép costVnd=0 thành 32000 thay vì dùng getSafeCostVnd');
}
if (!appJsText1535.includes('let failed = 0;')) {
  g14Err.push('js/app.js prefetchAllOfflineImages chưa đếm lỗi mạng khi tải ảnh offline');
}
{
  const cssTxt = fs.readFileSync(path.join(targetDir, 'assets/app.css'), 'utf8');
  if (!cssTxt.includes('@media screen {\nhtml.dark body')) {
    g14Err.push('assets/app.css chưa bọc Dark Mode trong @media screen');
  }
  const htmlTxt = fs.readFileSync(path.join(targetDir, 'index.html'), 'utf8');
  const modalTags = [...htmlTxt.matchAll(/<div[^>]*\bid="(modal-[^"]+)"[^>]*>/g)];
  modalTags.forEach(m => {
    if (!/aria-label(?:ledby)?=/.test(m[0])) {
      g14Err.push(`index.html #${m[1]} thiếu aria-label/aria-labelledby`);
    }
  });
  // Verify 5 aisle fixes
  const aisleChecks = [
    ['Nghệ tươi (cạo vỏ, giã dập hoặc thái lát mỏng)', 'produce'],
    ['Lá húng quế hoặc hành lá', 'produce'],
    ['Dầu màu điều', 'spices'],
    ['Dầu nóng', 'spices'],
    ['Tương đậu Tứ Xuyên', 'spices']
  ];
  if (typeof classifyAisle === 'function') {
    for (const [nm, exp] of aisleChecks) {
      const got = classifyAisle({ name: nm, isSpiceOrOil: nm.includes('Lá húng') });
      if (got !== exp) g14Err.push(`classifyAisle("${nm}") trả về "${got}" (kỳ vọng "${exp}")`);
    }
  }
  // Verify unbalanced parentheses across all 200 recipes steps
  for (const r of RECIPES) {
    const steps = r.buildSteps(1, 'medium');
    for (const st of steps) {
      for (const ins of (st.instructions || [])) {
        const plain = String(ins).replace(/<[^>]+>/g, '');
        if ((plain.match(/\(/g) || []).length !== (plain.match(/\)/g) || []).length) {
          g14Err.push(`${r.id} bước ${st.id} bị lệch dấu ngoặc đơn`);
        }
      }
    }
  }
}


// v16.0.0 Stage 1 Regression Locks: BepSpeechNormalizer, Unified AudioQueue, Cook Intro/Outro & Multi-stage Timer
{
  const normSrc = fs.readFileSync(path.join(targetDir, 'js/core/speech-normalizer.js'), 'utf8');
  if (/\(\?<!|\(\?<=/.test(normSrc)) {
    g14Err.push('js/core/speech-normalizer.js chứa RegExp lookbehind không tương thích Safari < 16.4');
  }
  const normCtx = {};
  vm.createContext(normCtx);
  vm.runInContext(normSrc, normCtx);
  const norm = normCtx.BepSpeechNormalizer;
  if (!norm || typeof norm.normalizeForSpeech !== 'function' || typeof norm.splitIntoChunks !== 'function') {
    g14Err.push('BepSpeechNormalizer thiếu API normalizeForSpeech/splitIntoChunks');
  } else {
    const sample = norm.normalizeForSpeech('Đun <b>180–200°C</b> hoặc 1200W trong 1/2 phút với 1,5g muối và 200ml nước');
    if (!sample.includes('180 đến 200 độ C') || !sample.includes('1200 oát') || !sample.includes('một phần hai phút') || !sample.includes('1 phẩy 5 gam') || !sample.includes('200 mi-li-lít')) {
      g14Err.push('BepSpeechNormalizer.normalizeForSpeech chuẩn hóa sai: ' + sample);
    }
    const chunks = norm.splitIntoChunks('Câu một rất ngắn. Câu hai cũng rất ngắn. ' + 'Từ '.repeat(60) + 'kết thúc.', 100);
    if (chunks.length < 2 || chunks.some(c => c.length > 105)) {
      g14Err.push('BepSpeechNormalizer.splitIntoChunks tách đoạn chưa đạt ngưỡng: ' + chunks.length);
    }
  }
  const requiredStage1Symbols = ['enqueueSpeech', 'buildCookIntroScript', 'speakCookIntroAndStep', 'playCountdownTick', 'playSuccessChime', 'saveTimersToStorage', 'loadTimersFromStorage', 'bep:speech-start', 'bep:speech-end'];
  for (const sym of requiredStage1Symbols) {
    if (!appJsText1535.includes(sym)) {
      g14Err.push('js/app.js thiếu thành phần Giai đoạn 1: ' + sym);
    }
  }
}


// v16.0.0 Stage 2 Regression Locks: Piper ONNX WASM Worker (single-thread), BepTTS, IndexedDB v2 audio_cache & MODEL_CACHE_NAME
{
  const workerSrc = fs.readFileSync(path.join(targetDir, 'js/workers/tts-worker.js'), 'utf8');
  if (!workerSrc.includes('numThreads = 1')) {
    g14Err.push('js/workers/tts-worker.js chưa ép WASM single-thread (numThreads = 1)');
  }
  if (/\(\?<!|\(\?<=/.test(workerSrc)) {
    g14Err.push('js/workers/tts-worker.js chứa RegExp lookbehind không tương thích Safari < 16.4');
  }
  const ttsSrc = fs.readFileSync(path.join(targetDir, 'js/features/tts-engine.js'), 'utf8');
  const ttsCtx = { window: {}, globalThis: {} };
  ttsCtx.window = ttsCtx;
  vm.createContext(ttsCtx);
  vm.runInContext(ttsSrc, ttsCtx);
  if (!ttsCtx.BepTTS || typeof ttsCtx.BepTTS.speakChunks !== 'function' || typeof ttsCtx.BepTTS.downloadModel !== 'function' || typeof ttsCtx.BepTTS.prefetchChunks !== 'function') {
    g14Err.push('js/features/tts-engine.js thiếu API BepTTS chuẩn');
  }
  const st2Txt = fs.readFileSync(path.join(targetDir, 'js/core/storage.js'), 'utf8');
  if (!st2Txt.includes("'audio_cache'") || !st2Txt.includes("'voice_notes'") || !st2Txt.includes("indexedDB.open('bep_1_noi_db', 2)")) {
    g14Err.push('js/core/storage.js chưa nâng cấp IndexedDB v2 (audio_cache + voice_notes)');
  }
  const sw2Txt = fs.readFileSync(path.join(targetDir, 'sw.js'), 'utf8');
  if (!sw2Txt.includes("MODEL_CACHE_NAME = 'bep-1-noi-models-v1'") || !sw2Txt.includes('CDN_CACHE_NAME, MODEL_CACHE_NAME')) {
    g14Err.push('sw.js chưa cấu hình kho MODEL_CACHE_NAME bền vững qua các bản cập nhật');
  }
}


// v16.0.0 Stage 3 Regression Locks: BepVoice phonetic aliases, Wake Word, 15 commands, Half-Duplex & voice_notes DB
{
  const vcSrc = fs.readFileSync(path.join(targetDir, 'js/features/voice-controller.js'), 'utf8');
  if (/\(\?<!|\(\?<=/.test(vcSrc)) {
    g14Err.push('js/features/voice-controller.js chứa RegExp lookbehind không tương thích Safari < 16.4');
  }
  const vcCtx = { window: {}, globalThis: {} };
  vcCtx.window = vcCtx;
  vm.createContext(vcCtx);
  vm.runInContext(vcSrc, vcCtx);
  const bv = vcCtx.BepVoice;
  if (!bv || typeof bv.parseCommandFromAlternatives !== 'function') {
    g14Err.push('js/features/voice-controller.js thiếu API BepVoice');
  } else {
    const c1 = bv.parseCommandFromAlternatives([{ transcript: 'nước tiếp', confidence: 0.9 }], { wakeWordMode: false });
    if (!c1 || c1.action !== 'step_next') g14Err.push('BepVoice chưa chuẩn hóa từ đồng âm "nước tiếp" -> step_next');
    const c2 = bv.parseCommandFromAlternatives([{ transcript: 'sang bước ba', confidence: 0.9 }], { wakeWordMode: false });
    if (!c2 || c2.action !== 'jump_step' || c2.step !== 3) g14Err.push('BepVoice chưa nhận lệnh "sang bước ba" -> jump_step 3');
    const c3 = bv.parseCommandFromAlternatives([{ transcript: 'bước tiếp', confidence: 0.9 }], { wakeWordMode: true });
    if (c3 !== null) g14Err.push('BepVoice không lọc bỏ lệnh thiếu từ khóa "Bếp ơi" khi bật wakeWordMode');
    const c4 = bv.parseCommandFromAlternatives([{ transcript: 'bếp ơi, còn bao lâu', confidence: 0.9 }], { wakeWordMode: true });
    if (!c4 || c4.action !== 'timer_remaining') g14Err.push('BepVoice chưa khớp "bếp ơi, còn bao lâu" khi bật wakeWordMode');
    const c5 = bv.parseCommandFromAlternatives([{ transcript: 'tắt chuồng', confidence: 0.9 }], { wakeWordMode: true, isInterim: true });
    if (!c5 || c5.action !== 'alarm_stop') g14Err.push('BepVoice chưa khớp khẩn cấp interim "tắt chuồng" -> alarm_stop');
  }
  const st3Txt = fs.readFileSync(path.join(targetDir, 'js/core/storage.js'), 'utf8');
  if (!st3Txt.includes('getVoiceNotes') || !st3Txt.includes('addVoiceNote') || !st3Txt.includes('deleteVoiceNote')) {
    g14Err.push('js/core/storage.js thiếu API getVoiceNotes/addVoiceNote/deleteVoiceNote');
  }
}

recordGate(
  14,
  "Định lượng, Đơn vị, Pantry ID, Quầy chợ, Mẹo sâu & Hồi quy (v16.0.0)",
  g14Err,
  `Pantry khớp 100% | 0 lỗi định lượng/rau thơm | 12/12 quầy chợ | Chay/Cứu món/Cảm quan/SmartPicker chuẩn`
);

// --- CỬA 15: HỆ THỐNG GIỌNG ĐỌC AI (PIPER WASM), HẸN GIỜ ĐA MỐC & GHI ÂM/LỆNH NÓI (v16.0.0) ---
const g15Err = [];
{
  const swText16 = fs.readFileSync(path.join(targetDir, 'sw.js'), 'utf8');
  const idxModelRoute = swText16.indexOf('MODEL_CACHE_NAME).then');
  const idxCdnRoute = swText16.indexOf('CDN_CACHE_NAME).then');
  if (idxModelRoute === -1 || idxCdnRoute === -1 || idxModelRoute > idxCdnRoute) {
    g15Err.push('sw.js phải định tuyến MODEL_CACHE_NAME (.onnx/.wasm) TRƯỚC CDN_CACHE_NAME để bắt đúng model cross-origin');
  }
  const coreModules = [
    './js/core/speech-normalizer.js',
    './js/features/tts-engine.js',
    './js/features/voice-controller.js',
    './js/workers/tts-worker.js'
  ];
  for (const cm of coreModules) {
    if (!swText16.includes(cm)) g15Err.push(`sw.js CORE_ASSETS thiếu ${cm}`);
  }
  const workerTxt16 = fs.readFileSync(path.join(targetDir, 'js/workers/tts-worker.js'), 'utf8');
  if (!workerTxt16.includes('numThreads = 1')) g15Err.push('tts-worker.js chưa ép single-thread WASM (numThreads = 1)');
  if (!workerTxt16.includes("MODEL_CACHE_NAME = 'bep-1-noi-models-v1'")) g15Err.push('tts-worker.js lệch tên kho MODEL_CACHE_NAME');

  const vcTxt16 = fs.readFileSync(path.join(targetDir, 'js/features/voice-controller.js'), 'utf8');
  if (!vcTxt16.includes('bep:speech-start') || !vcTxt16.includes('bep:speech-end')) {
    g15Err.push('voice-controller.js thiếu cơ chế Half-Duplex chống echo TTS');
  }
  if (!vcTxt16.includes('MediaRecorder') || !vcTxt16.includes('audio/mp4')) {
    g15Err.push('voice-controller.js thiếu MediaRecorder hoặc fallback audio/mp4 cho iOS Safari');
  }

  const docTxt16 = fs.readFileSync(path.join(targetDir, 'HUONG-DAN-DONG-GOI-VA-CAP-NHAT.md'), 'utf8');

  // Kiểm tra vá 9 lỗi sâu (v16.0.0 audit)
  const css16 = fs.readFileSync(path.join(targetDir, 'assets/app.css'), 'utf8');
  for (const mustCss of ['.grid-cols-5', '#cm-ptt-btn', 'touch-action: none', '.bg-\\[\\#EF4444\\]']) {
    if (!css16.includes(mustCss)) g15Err.push(`assets/app.css thiếu lớp tiện ích tĩnh: ${mustCss}`);
  }
  const norm16Ctx = {};
  vm.createContext(norm16Ctx);
  vm.runInContext(fs.readFileSync(path.join(targetDir, 'js/core/speech-normalizer.js'), 'utf8'), norm16Ctx);
  const sThousands = norm16Ctx.BepSpeechNormalizer.normalizeForSpeech('Giá 35.000đ, bếp 1.200W, đun 1 1/2 phút hoặc 2p');
  if (sThousands.includes('phẩy 000') || sThousands.includes('phẩy 200') || !sThousands.includes('1 rưỡi phút') || !sThousands.includes('2 phút')) {
    g15Err.push('speech-normalizer.js lỗi xử lý hàng nghìn/hỗn số/đơn vị p: ' + sThousands);
  }
  const vc16Ctx = { window: {}, globalThis: {} };
  vc16Ctx.window = vc16Ctx;
  vm.createContext(vc16Ctx);
  vm.runInContext(vcTxt16, vc16Ctx);
  const st2 = vc16Ctx.BepVoice.parseCommandFromAlternatives([{ transcript: 'bước thứ hai', confidence: 0.9 }], {});
  if (!st2 || st2.action !== 'jump_step' || st2.step !== 2) g15Err.push('BepVoice chưa hiểu lệnh "bước thứ hai"');
  const ttsTxt16 = fs.readFileSync(path.join(targetDir, 'js/features/tts-engine.js'), 'utf8');
  if (!ttsTxt16.includes('for (let i = spokenCount; i < list.length; i++)')) {
    g15Err.push('tts-engine.js chưa tiếp tục fallback từ spokenCount (có nguy cơ đọc lặp câu)');
  }
  if (!appJsText1535.includes('STALE_EXPIRED_MS') || !appJsText1535.includes('voiceNotesRenderSeq')) {
    g15Err.push('js/app.js thiếu lọc timer quá hạn cũ hoặc chống race condition renderRecipeVoiceNotes');
  }

  // Khóa hồi quy v16.1.0 (kiểm thử giao diện thực tế Đọc & Ghi âm)
  const appCss161 = fs.existsSync(path.join(targetDir, 'assets', 'app.css')) ? fs.readFileSync(path.join(targetDir, 'assets', 'app.css'), 'utf8') : '';
  if (!appCss161.includes('.w-1 { width: 0.25rem; }')) g15Err.push('app.css thiếu .w-1 cho cột sóng âm VU meter');
  if (!appCss161.includes('.sm\\:inline { display: inline !important; }')) g15Err.push('app.css thiếu .sm:inline !important để không bị .hidden !important ẩn nhãn');
  if (!appCss161.includes('#recipe-voice-note-btn.is-recording')) g15Err.push('app.css thiếu style .is-recording tương phản cao cho nút ghi âm');
  if (!html.includes('id="cm-speech-resume-icon"')) g15Err.push('index.html thiếu #cm-speech-resume-icon để đổi biểu tượng Pause/Play');
  const appJs161 = fs.readFileSync(path.join(targetDir, 'js', 'app.js'), 'utf8');
  if (!appJs161.includes('dlBtn.disabled = true')) g15Err.push('app.js chưa khóa nút tải gói AI khi đã tải xong');

  if (!docTxt16.includes('v16.1.0')) {
    g15Err.push('HUONG-DAN-DONG-GOI-VA-CAP-NHAT.md chưa cập nhật phiên bản v16.1.0');
  }
}

recordGate(
  15,
  "Giọng đọc AI Piper WASM, Hẹn giờ đa mốc & Ghi âm chống nhiễu (v16.0.0)",
  g15Err,
  "SpeechNormalizer + Piper WASM single-thread + MODEL_CACHE_NAME cross-origin + BepVoice 15 lệnh + MediaRecorder iOS/Android"
);


printReportAndExit();

function printReportAndExit() {
  console.log(`\n=============================================================`);
  console.log(`  BẾP 1 NỒI — KIỂM ĐỊNH TỰ ĐỘNG 15 CỬA (QA GATE v16.1.0)`);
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
