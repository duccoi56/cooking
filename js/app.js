// Bếp 1 Nồi v16.0.0 — Main Application Runtime (Zero-Build Static PWA)
(function () {
  'use strict';
  function __bootBepApp() {
  // --- PANTRY CATALOG (for smart matching) ---
  const {
    PANTRY_GROUPS, PANTRY_PRESETS, PANTRY_ITEMS,
    escapeHtml, formatVnd, formatK,
    RECIPE_MACROS, getRecipeMacros, formatIngredientAmount, formatQty,
    getBoilingWaterLiters, getSpiceMultiplier, getSpiceLabel,
    COMMON_PASTA_RESCUE, RECIPES,
    CANONICAL_HEAT_MAP, normalizeStepHeat, getSpiceGuidanceHtml,
    scaleEmbeddedQuantitiesInName
  } = window.BEP_DATA || {};
  const Bep1NoiDB = window.Bep1NoiDB;
  const {
    safeImageUrl, normalizeViSearch, VI_SEARCH_SYNONYMS,
    getRecipeSearchHaystack, matchesSmartSearch
  } = window.BepCore || {};
  const {
    getRecipeDeepTips, SMART_SUB_RULES, getSmartSubstitutions, getFriendlyHeatLabel,
    DIETARY_TAG_META, MEAL_PREP_IDS, getRecipeDietaryTags, SMART_COMBOS_3DISH,
    CATEGORY_RESCUE_LABELS, CATEGORY_RESCUE_MAP, getRecipeRescueCategory, getRecipeRescueCases,
    getStepSensoryCue, getStepPotTip, getParallelPrepHint,
    classifyAisle, AISLE_META, ING_TO_PANTRY, PANTRY_TEXT_RULES, inferPantryIdsFromText
  } = window.BepCulinary || {};
  const {
    SYNC_ALPHABET, encodeSharePayload, decodeSharePayload, renderQrToCanvas,
    generateSyncCode, normalizeSyncCode, hashSyncCode, mergeById
  } = window.BepShare || {};

  // --- STATE ---
  const defaultState = {
    view: 'hub', // 'hub' | 'recipe'
    activeRecipeId: 'spicy-combo',
    tab: 'ingredients',
    unit: 'level',
    measureUnit: 'spoon', // 'spoon' (default friendly) | 'metric'
    servings: 1,
    spice: 'medium',
    focusMode: false,
    soundEnabled: true,
    hubSearch: '',
    hubCategory: 'all', // 'all' | 'pasta' | 'rice' | 'quick' | 'fav'
    hubFilters: { express8: false, quick: false, budget: false, lowCal: false, highProtein: false, lowCarb: false, softDigest: false, fullMatch: false, nearMatch: false, vegan: false, dairyFree: false, kidFriendly: false, mealPrep: false },
    _updatedAt: 0,
    pantry: ['egg', 'pork', 'rice', 'veggies'],
    expiringPantry: [],
    favorites: {},
    checkedByRecipe: {},
    completedByRecipe: {},
    activeStepByRecipe: {},
    activeRescueByRecipe: {},
    potType: 'nonstick', // 'nonstick' | 'stainless'
    cooktopMaxW: 2000, // 1800 | 2000 | 2200
    cooktopProfile: 'scale9', // 'scale9' | 'scale8' | 'scale10' | 'watt_only'
    shoppingCart: {}, // { recipeId: servingsCount }
    plannerDays: 5, // 3 | 5 | 7
    plannerDiet: 'all', // 'all' | 'vegan' | 'kidFriendly' | 'dairyFree' | 'healthy' | 'express'
    weeklyBudgetVnd: 250000,
    mealPlan: {}, // { dayIndex: { recipeId, servings } }
    darkMode: false,
    autoSpeak: false,
    introSpeak: true,
    timerPreAlerts: true,
    ttsEngine: 'auto',
    ttsVoiceId: 'vi_VN-vais1000-medium',
    speechRate: 0.96,
    voiceWakeWord: false,
    cookHistory: [], // [{ id, recipeId, title, servings, costVnd, kcal, cookedAt }]
    shoppingBought: {}, // { aggKey: true }
    shoppingHidePantry: false,
    recipeNotes: {}, // { recipeId: string }
    notesByRecipe: {}, // legacy alias migrated to recipeNotes
    extraShoppingItems: [], // [{ id, text, bought }]
    shoppingHideBought: false,
    kitchenSetupDone: false,
    cloudMode: '', // '' | 'google' | 'code'
    cloudSyncCode: '',
    cloudUserEmail: '',
    cloudUserName: '',
    cloudUserPhoto: '',
    cloudLastSyncAt: '',
    firebaseConfig: null,
    customRecipes: [] // user-added recipes
  };


  let state = { ...defaultState };
  let loadedFromLocal = false;
  try {
    const saved = localStorage.getItem('bep_1_noi_v1_state');
    if (saved) {
      const parsedSaved = JSON.parse(saved);
      state = {
        ...defaultState,
        ...parsedSaved,
        hubFilters: { ...defaultState.hubFilters, ...(parsedSaved.hubFilters || {}) }
      };
      if (state.notesByRecipe && typeof state.notesByRecipe === 'object') {
        state.recipeNotes = { ...state.notesByRecipe, ...(state.recipeNotes || {}) };
      }
      loadedFromLocal = true;
    }
  } catch (e) {}
  window.__bepState = state;

  let cloudSyncDebounceTimer = null;
  function saveState(skipCloud) {
    if (!skipCloud) state._updatedAt = Date.now();
    window.__bepState = state;
    try {
      localStorage.setItem('bep_1_noi_v1_state', JSON.stringify(state));
    } catch (e) {}
    Bep1NoiDB.set('app_state', state).catch(() => {});
    if (!skipCloud && typeof scheduleCloudSync === 'function') {
      scheduleCloudSync();
    }
  }

  const PRESET_IMAGES = {
    pasta: './images/spicy-combo.webp',
    rose: './images/rose-korean.webp',
    noodle: './images/korean-ramen.webp',
    rice: './images/fried-rice.webp',
    soup: './images/kimchi-soup.webp',
    braise: './images/thit-kho-trung-cut.webp',
    breakfast: './images/trung-chan-shakshuka.webp',
    eatclean: './images/uc-ga-ap-chao-bong-cai.webp',
    home: './images/ca-thu-sot-ca-chua.webp',
    vegan: './images/dau-hu-kho-nam-rom-tieu-xanh.webp',
    fusion: './images/com-ca-ri-ga-nhat.webp',
    express: './images/trung-bac-ca-chua-kieu-hoa.webp',
    dessert: './images/che-hat-sen-long-nhan-1-noi.webp'
  };


  function levelToInduction(lvl) {
    const lv = Math.max(0, Math.min(9, Number(lvl) || 0));
    if (lv === 0) return { level: 'Tắt bếp (0)', watt: '0W (Tắt)', temp: 'Tắt bếp', ledCount: 0, isOffHighlight: true, color: '#16A34A', tag: 'Tắt bếp / Chuẩn bị', intensity: 0 };
    const wMap = [0, 300, 450, 600, 800, 1000, 1200, 1400, 1600, 2000];
    const tMap = [0, 70, 90, 110, 130, 150, 170, 185, 200, 230];
    const cMap = ['#16A34A', '#0284C7', '#0284C7', '#E8961E', '#D97706', '#D97706', '#EA580C', '#EA580C', '#DC2626', '#DC2626'];
    const tag = lv <= 2 ? 'Nhiệt rất nhỏ' : lv <= 4 ? 'Nhiệt nhỏ vừa' : lv <= 6 ? 'Nhiệt vừa cao' : 'Nhiệt cao';
    return { level: 'Mức ' + lv, watt: wMap[lv] + 'W', temp: tMap[lv] + '°C', ledCount: lv, isOffHighlight: false, color: cMap[lv], tag, intensity: Math.round((lv / 9) * 100) };
  }

  function snapDiscreteWatt(w) {
    const steps = [200, 500, 800, 1200, 1600, 2000];
    let best = steps[0];
    let bestDiff = Math.abs(w - best);
    for (const s of steps) {
      const diff = Math.abs(w - s);
      if (diff < bestDiff) { best = s; bestDiff = diff; }
    }
    return best;
  }

  function calibrateHeat(heat) {
    const normHeat = (typeof normalizeStepHeat === 'function') ? normalizeStepHeat(heat) : heat;
    const maxW = Number(state.cooktopMaxW) || 2000;
    const profile = state.cooktopProfile || 'scale9';
    if (!normHeat || normHeat.isOffHighlight) return normHeat;
    if (maxW === 2000 && profile === 'scale9') return normHeat;
    heat = normHeat;
    const baseLed = Number(heat.ledCount) || 0;
    if (baseLed <= 0) return heat;

    const scaleLvNum = (lv) => {
      let adj = lv;
      if (maxW === 1800) adj = Math.min(9, lv + (lv >= 2 && lv <= 8 ? 1 : 0));
      else if (maxW === 2200) adj = Math.max(1, lv - (lv >= 3 ? 1 : 0));
      if (profile === 'scale8') return Math.max(1, Math.min(8, Math.round((adj / 9) * 8)));
      if (profile === 'scale10') return Math.max(1, Math.min(10, Math.round((adj / 9) * 10)));
      return adj;
    };

    const scaleWNum = (w) => {
      const adjW = maxW === 1800
        ? Math.min(1800, Math.round((w * 0.9) / 50) * 50)
        : w;
      return profile === 'watt_only' ? snapDiscreteWatt(adjW) : adjW;
    };

    const adjLed = Math.max(1, Math.min(9, maxW === 1800
      ? Math.min(9, baseLed + (baseLed >= 2 && baseLed <= 8 ? 1 : 0))
      : maxW === 2200 ? Math.max(1, baseLed - (baseLed >= 3 ? 1 : 0)) : baseLed));

    const rawLevel = String(heat.level || ('Mức ' + baseLed));
    const rawWatt = String(heat.watt || '1000W');

    const adjWatt = rawWatt.replace(/(\d{3,4})(?=\s*[–-]?\s*(?:\d{3,4})?\s*W)/g, (m) => String(scaleWNum(Number(m))));

    let adjLevel;
    if (profile === 'watt_only') {
      adjLevel = adjWatt;
    } else {
      const suffix = profile === 'scale8' ? ' /8' : profile === 'scale10' ? ' /10' : (maxW === 2200 ? ' (bếp âm)' : '');
      adjLevel = rawLevel.replace(/(Mức\s*)?(\d)(?:(\s*[–-]\s*)(\d))?/g, (_, pfx, a, sep, b) => {
        const prefix = pfx || '';
        const na = scaleLvNum(Number(a));
        if (b) {
          const nb = scaleLvNum(Number(b));
          return na === nb ? `${prefix}${na}` : `${prefix}${na}${sep}${nb}`;
        }
        return `${prefix}${na}`;
      }) + suffix;
    }

    return {
      ...heat,
      ledCount: adjLed,
      level: adjLevel,
      watt: adjWatt
    };
  }

  function calibrateInductionRow(row) {
    const maxW = Number(state.cooktopMaxW) || 2000;
    if (!row || (maxW === 2000 && (state.cooktopProfile || 'scale9') === 'scale9') || row.intensity === 0) return row;
    const mLv = String(row.level || '').match(/(\d+)/);
    const baseLv = mLv ? Number(mLv[1]) : 0;
    if (!baseLv) return row;
    const h = calibrateHeat({ ledCount: baseLv, watt: row.watt, level: row.level, isOffHighlight: false });
    return { ...row, level: h.level, watt: h.watt };
  }

  function getSafeCostVnd(recipeOrVal) {
    const rawVal = (recipeOrVal && typeof recipeOrVal === 'object') ? recipeOrVal.costVnd : recipeOrVal;
    if (rawVal === '' || rawVal === null || rawVal === undefined) return 32000;
    const n = Number(rawVal);
    return (Number.isFinite(n) && n >= 0) ? n : 32000;
  }

  function hydrateCustomRecipe(raw) {
    const items = (raw.rawIngredients || []).map((it, idx) => ({
      id: 'cust_' + raw.id + '_' + idx,
      name: String(it.name || ''),
      baseQty: Number(it.qty) || 1,
      unit: String(it.unit || 'phần'),
      badge: 'Bắt buộc',
      note: 'Nguyên liệu từ công thức tự thêm.'
    }));
    const stepsRaw = raw.rawSteps || [];
    return {
      id: raw.id,
      isCustom: true,
      raw: raw,
      title: String(raw.title || 'Món tự thêm'),
      shortTitle: String(raw.title || 'Món tự thêm').length > 24 ? String(raw.title || 'Món tự thêm').slice(0, 23) + '…' : String(raw.title || 'Món tự thêm'),
      category: raw.category || 'pasta',
      timeMin: Number(raw.timeMin) || 15,
      difficulty: raw.difficulty || 'Dễ',
      kcal: Number(raw.kcal) || 520,
      costVnd: getSafeCostVnd(raw),
      flavor: raw.flavor || 'Công thức tự thêm',
      hasSpiceControl: false,
      image: (typeof raw.customImage === 'string' && /^(data:image\/(png|jpeg|jpg|webp|gif);base64,|\.\/images\/)/.test(raw.customImage)) ? raw.customImage : (PRESET_IMAGES[raw.imagePreset] || PRESET_IMAGES.pasta),
      requiredPantry: [],
      optionalPantry: [],
      heroDesc: raw.tip || 'Công thức 1 nồi – 1 bếp từ do bạn tự thêm vào sổ tay cá nhân.',
      onePotLogic: 'Công thức cá nhân của bạn — mọi mức nhiệt đã được tự động quy đổi sang W, thang 1–9 và °C.',
      goldenTip: raw.tip || 'Luôn chuẩn bị sẵn nguyên liệu trước khi bật bếp từ.',
      substitutions: ['Bạn có thể bấm nút <strong>Sửa</strong> ở góc trên để cập nhật nguyên liệu hoặc bước nấu bất cứ lúc nào.'],
      ingredientGroups: [{ group: 'Nguyên liệu món tự thêm', icon: 'utensils', items }],
      buildSteps: (n) => stepsRaw.map((st, idx) => {
        const h = levelToInduction(st.level);
        const tMin = Number(st.timerMin) || 0;
        const timers = tMin > 0 ? [{ id: 'cust_tm_' + raw.id + '_' + (idx + 1), label: String(st.title || 'Hẹn giờ'), seconds: Math.round(tMin * 60) }] : [];
        return {
          id: idx + 1,
          shortName: 'Bước ' + (idx + 1),
          title: escapeHtml(st.title),
          durationLabel: tMin > 0 ? (tMin + ' phút') : 'Tùy chỉnh',
          heat: h,
          timers,
          instructions: [escapeHtml(st.detail) + (n > 1 ? ` <em>(Đang nấu ${n} phần)</em>` : '')],
          warning: escapeHtml(raw.tip || 'Quan sát đáy nồi khi nấu trên bếp từ.')
        };
      }),
      inductionRows: stepsRaw.map((st, idx) => {
        const h = levelToInduction(st.level);
        return { stage: (idx + 1) + '. ' + String(st.title || ('Bước ' + (idx + 1))), intensity: h.intensity, color: h.color, level: h.level, watt: h.watt, temp: h.temp, tip: String(st.detail || '').slice(0, 60) };
      }),
      rescueCases: (typeof CATEGORY_RESCUE_MAP !== 'undefined' && CATEGORY_RESCUE_MAP[raw.category]) || COMMON_PASTA_RESCUE
    };
  }

  function getAllRecipes() {
    const customs = (state.customRecipes || []).map(hydrateCustomRecipe);
    return [...customs, ...RECIPES];
  }

  function getCurrentRecipe() {
    const all = getAllRecipes();
    return all.find(r => r.id === state.activeRecipeId) || all[0];
  }

  function getCheckedMap(rid) {
    if (!state.checkedByRecipe[rid]) state.checkedByRecipe[rid] = {};
    return state.checkedByRecipe[rid];
  }

  function getCompletedMap(rid) {
    if (!state.completedByRecipe[rid]) state.completedByRecipe[rid] = {};
    return state.completedByRecipe[rid];
  }

  function getActiveStep(rid) {
    return state.activeStepByRecipe[rid] !== undefined ? state.activeStepByRecipe[rid] : 1;
  }

  function getActiveRescue(recipe) {
    const cases = getRecipeRescueCases(recipe);
    const saved = state.activeRescueByRecipe[recipe.id];
    if (saved && cases.some(c => c.id === saved)) return saved;
    return cases[0].id;
  }

  function showToast(msg) {
    const toast = document.getElementById('toast');
    const toastMsg = document.getElementById('toast-msg');
    toastMsg.textContent = msg;
    toast.classList.remove('hidden');
    toast.classList.remove('toast-enter');
    void toast.offsetWidth;
    toast.classList.add('toast-enter');
    clearTimeout(window._toastTimer);
    window._toastTimer = setTimeout(() => toast.classList.add('hidden'), 2600);
  }

  // --- WAKE LOCK (V13.2.0 Auto-Acquire in Cook Mode & Re-Acquire on Visibility) ---
  let wakeLockSentinel = null;
  let wakeLockUserPinned = false;
  function syncWakeLockBtnUI(active) {
    const btn = document.getElementById('wakelock-btn');
    if (!btn) return;
    btn.classList.toggle('bg-[#FFF8EE]', !!active);
    btn.classList.toggle('border-[#E8961E]', !!active);
    btn.classList.toggle('text-[#C97B0C]', !!active);
    btn.classList.toggle('bg-white', !active);
    btn.classList.toggle('border-[#E8DFD1]', !active);
    btn.classList.toggle('text-[#5A4E45]', !active);
  }
  async function ensureWakeLock(silent = true) {
    if (wakeLockSentinel) { syncWakeLockBtnUI(true); return true; }
    if (!('wakeLock' in navigator)) {
      if (!silent) showToast('Thiết bị này không hỗ trợ giữ sáng tự động');
      return false;
    }
    try {
      wakeLockSentinel = await navigator.wakeLock.request('screen');
      syncWakeLockBtnUI(true);
      if (!silent) showToast('Đã bật giữ sáng màn hình khi nấu');
      wakeLockSentinel.addEventListener('release', () => {
        wakeLockSentinel = null;
        syncWakeLockBtnUI(false);
      });
      return true;
    } catch (e) {
      if (!silent) showToast('Trình duyệt không cho phép giữ sáng tự động');
      return false;
    }
  }
  async function releaseWakeLock(silent = true) {
    if (!wakeLockSentinel) { syncWakeLockBtnUI(false); return; }
    try { await wakeLockSentinel.release(); } catch (e) {}
    wakeLockSentinel = null;
    syncWakeLockBtnUI(false);
    if (!silent) showToast('Đã tắt chế độ giữ sáng màn hình');
  }
  async function toggleWakeLock() {
    if (wakeLockSentinel) {
      wakeLockUserPinned = false;
      await releaseWakeLock(false);
      return;
    }
    const ok = await ensureWakeLock(false);
    if (ok) wakeLockUserPinned = true;
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && (cookModeOpen || wakeLockUserPinned)) {
      ensureWakeLock(true);
    }
  });

  // --- WEB AUDIO CHIME, MULTI-STAGE ALERTS & GLOBAL TIMER (v16.0.0) ---
  let audioCtx = null;
  function getAudioCtx() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    if (!audioCtx) audioCtx = new AudioContext();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function playToneSequence(notes, volume) {
    if (!state.soundEnabled) return;
    try {
      const ctx = getAudioCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const vol = volume || 0.2;
      notes.forEach((n) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = n.type || 'sine';
        osc.frequency.setValueAtTime(n.freq, now + n.start);
        gain.gain.setValueAtTime(0.001, now + n.start);
        gain.gain.exponentialRampToValueAtTime(vol, now + n.start + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.001, now + n.start + n.dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + n.start);
        osc.stop(now + n.start + n.dur + 0.04);
      });
    } catch (e) {}
  }

  function playChime() {
    playToneSequence([
      { freq: 587.33, start: 0, dur: 0.42 },
      { freq: 880, start: 0.14, dur: 0.42 },
      { freq: 1174.66, start: 0.28, dur: 0.48 }
    ], 0.24);
  }

  function playSoftCue() {
    playToneSequence([
      { freq: 659.25, start: 0, dur: 0.22 },
      { freq: 880, start: 0.13, dur: 0.28 }
    ], 0.14);
  }

  function playCountdownTick(secLeft) {
    const freq = secLeft === 1 ? 1046.5 : 783.99;
    playToneSequence([{ freq, start: 0, dur: 0.11, type: 'triangle' }], 0.12);
  }

  function playSuccessChime() {
    playToneSequence([
      { freq: 523.25, start: 0, dur: 0.24 },
      { freq: 659.25, start: 0.11, dur: 0.24 },
      { freq: 783.99, start: 0.22, dur: 0.28 },
      { freq: 1046.5, start: 0.34, dur: 0.48 }
    ], 0.2);
  }

  function sendBackgroundNotification(title, body) {
    try {
      if (!document.hidden) return;
      if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
      new Notification(title, {
        body: body || '',
        icon: './icons/icon-192.png',
        badge: './icons/icon-192.png',
        tag: 'bep-1-noi-timer',
        renotify: true
      });
    } catch (e) {}
  }

  // V3.1 + V16.0.0: Multi-Timer Stack (up to 3 concurrent timers, persistent & multi-stage alerts)
  const TIMER_STORAGE_KEY = 'bep_1_noi_v1_timers';
  let activeTimers = [];
  let masterTimerInterval = null;
  const timerState = {
    get activeId() { return activeTimers.length > 0 ? activeTimers[0].id : null; }
  };

  function saveTimersToStorage() {
    try {
      if (activeTimers.length === 0) {
        localStorage.removeItem(TIMER_STORAGE_KEY);
      } else {
        localStorage.setItem(TIMER_STORAGE_KEY, JSON.stringify(activeTimers));
      }
    } catch (e) {}
  }

  function loadTimersFromStorage() {
    try {
      const raw = localStorage.getItem(TIMER_STORAGE_KEY);
      if (!raw) return;
      const arr = JSON.parse(raw);
      if (!Array.isArray(arr) || arr.length === 0) return;
      const now = Date.now();
      const STALE_EXPIRED_MS = 15 * 60 * 1000;
      activeTimers = arr
        .filter(t => t && typeof t.id === 'string' && typeof t.label === 'string')
        .filter(t => t.paused || !t.endTime || (now - Number(t.endTime) < STALE_EXPIRED_MS))
        .slice(0, 3)
        .map(t => ({
          id: t.id,
          label: t.label,
          total: Math.max(1, Number(t.total) || 60),
          remaining: Math.max(0, Number(t.remaining) || 0),
          endTime: Number(t.endTime) || now,
          paused: !!t.paused,
          done: !!t.done,
          alarming: !!t.alarming,
          lastAlarmAt: Number(t.lastAlarmAt) || 0,
          warnedHalf: !!t.warnedHalf,
          warned60: !!t.warned60,
          warned30: !!t.warned30,
          lastTickSec: Number(t.lastTickSec) || 0
        }));
      if (activeTimers.length > 0) {
        ensureMasterTick();
      }
    } catch (e) {}
  }

  function formatClock(sec) {
    const safe = Math.max(0, sec);
    const m = Math.floor(safe / 60);
    const s = safe % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }

  function syncTimersFromClock() {
    const now = Date.now();
    const newlyFinished = [];
    let shouldRepeatAlarm = false;
    const preAlertsOn = state.timerPreAlerts !== false;
    let dirty = false;

    activeTimers.forEach(t => {
      if (t.paused) return;
      if (t.done) {
        if (t.alarming && (now - (t.lastAlarmAt || 0) >= 7000)) {
          t.lastAlarmAt = now;
          shouldRepeatAlarm = true;
        }
        return;
      }

      const left = Math.ceil(((t.endTime || now) - now) / 1000);
      t.remaining = Math.max(0, left);

      // Cảnh báo nhiều mốc trước khi hết giờ
      if (preAlertsOn && t.remaining > 0) {
        const halfMark = Math.floor(t.total / 2);
        if (t.total >= 300 && !t.warnedHalf && t.remaining <= halfMark && t.remaining > 70) {
          t.warnedHalf = true;
          dirty = true;
          playSoftCue();
          showToast(`Đã qua nửa giờ: ${t.label} — nhớ đảo đều hoặc kiểm tra nồi`);
          if (typeof enqueueSpeech === 'function' && (state.autoSpeak || state.soundEnabled)) {
            enqueueSpeech(`Đã qua nửa thời gian ${t.label}, bạn nhớ kiểm tra hoặc đảo đều nhé.`, { priority: 2, source: 'timer-half' });
          }
        } else if (t.total >= 180 && !t.warned60 && t.remaining <= 60 && t.remaining > 35) {
          t.warned60 = true;
          dirty = true;
          playSoftCue();
          showToast(`Còn 1 phút: ${t.label}`);
          if (typeof enqueueSpeech === 'function' && (state.autoSpeak || state.soundEnabled)) {
            enqueueSpeech(`Còn 1 phút nữa là xong ${t.label}.`, { priority: 2, source: 'timer-60s' });
          }
        } else if (t.total >= 75 && !t.warned30 && t.remaining <= 30 && t.remaining > 10) {
          t.warned30 = true;
          dirty = true;
          playSoftCue();
          showToast(`Còn 30 giây: ${t.label} — chuẩn bị tắt bếp hoặc lật mặt`);
          if (typeof enqueueSpeech === 'function' && (state.autoSpeak || state.soundEnabled)) {
            enqueueSpeech(`Còn 30 giây nữa, chuẩn bị cho ${t.label}.`, { priority: 2, source: 'timer-30s' });
          }
        } else if (t.remaining <= 5 && t.remaining >= 1 && t.lastTickSec !== t.remaining) {
          t.lastTickSec = t.remaining;
          playCountdownTick(t.remaining);
        }
      }

      if (t.remaining <= 0) {
        t.remaining = 0;
        t.done = true;
        t.alarming = true;
        t.lastAlarmAt = now;
        dirty = true;
        newlyFinished.push(t.label);
      }
    });

    // Đưa bộ hẹn giờ đang báo thức lên vị trí chính (index 0) để luôn thấy nút Tắt chuông / +1 phút
    const alarmingIdx = activeTimers.findIndex(t => t.done && t.alarming);
    if (alarmingIdx > 0) {
      const [alarmItem] = activeTimers.splice(alarmingIdx, 1);
      activeTimers.unshift(alarmItem);
      dirty = true;
    }

    if (newlyFinished.length > 0) {
      const msg = 'Hết giờ: ' + newlyFinished.join(', ') + '!';
      playChime();
      if (navigator.vibrate) { try { navigator.vibrate([250, 120, 250, 120, 400]); } catch (e) {} }
      showToast(msg + ' Bấm Tắt chuông hoặc +1 phút');
      sendBackgroundNotification('Hết giờ hẹn — Bếp 1 Nồi', msg);
      if (typeof enqueueSpeech === 'function' && (state.autoSpeak || state.soundEnabled)) {
        enqueueSpeech(`Hết giờ ${newlyFinished.join(' và ')}! Hãy kiểm tra nồi ngay nhé.`, { priority: 3, source: 'timer-done' });
      }
    } else if (shouldRepeatAlarm) {
      playChime();
      if (navigator.vibrate) { try { navigator.vibrate([200, 100, 200]); } catch (e) {} }
    }

    if (dirty) saveTimersToStorage();
    updateTimerUI();
  }

  function ensureMasterTick() {
    if (masterTimerInterval) return;
    masterTimerInterval = setInterval(() => {
      if (activeTimers.length === 0) {
        clearInterval(masterTimerInterval);
        masterTimerInterval = null;
        return;
      }
      syncTimersFromClock();
    }, 500);
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && activeTimers.length > 0) {
      syncTimersFromClock();
    }
  });

  function updateTimerUI() {
    const bar = document.getElementById('active-timer-bar');
    const secList = document.getElementById('secondary-timers-list');
    const cmTimer = document.getElementById('cm-live-timer');
    if (activeTimers.length === 0) {
      bar.classList.add('hidden');
      if (secList) secList.classList.add('hidden');
      if (cmTimer) cmTimer.classList.add('hidden');
      return;
    }
    const primary = activeTimers[0];
    const isAlarming = !!(primary.done && primary.alarming);
    bar.classList.remove('hidden');
    document.getElementById('active-timer-label').textContent = primary.label + (activeTimers.length > 1 ? ` (+${activeTimers.length - 1} bộ đếm khác)` : '');
    document.getElementById('active-timer-clock').textContent = formatClock(primary.remaining);
    document.getElementById('active-timer-status').textContent = isAlarming ? 'Hết giờ! Bấm tắt chuông' : primary.done ? 'Hết giờ!' : primary.paused ? 'Tạm dừng' : 'Đang chạy';

    const addBtn = document.getElementById('timer-add-15');
    const pauseBtn = document.getElementById('timer-pause-resume');
    const stopBtn = document.getElementById('timer-stop');
    const pulseDot = document.getElementById('timer-pulse-dot');
    if (addBtn) addBtn.textContent = isAlarming ? '+1 phút' : '+15s';
    if (pauseBtn) {
      pauseBtn.classList.toggle('hidden', isAlarming);
      pauseBtn.textContent = primary.paused ? 'Tiếp tục' : 'Tạm dừng';
    }
    if (stopBtn) {
      stopBtn.textContent = isAlarming ? 'Tắt chuông' : 'Dừng';
      stopBtn.classList.toggle('animate-pulse', isAlarming);
    }
    if (pulseDot) {
      pulseDot.classList.toggle('animate-pulse', !primary.paused);
      pulseDot.classList.toggle('bg-[#C83E2B]', isAlarming);
      pulseDot.classList.toggle('bg-[#E8961E]', !isAlarming);
    }
    const pct = primary.total > 0 ? Math.max(0, Math.min(100, (primary.remaining / primary.total) * 100)) : 0;
    document.getElementById('active-timer-progress').style.width = pct + '%';

    if (secList) {
      const extras = activeTimers.slice(1);
      secList.classList.toggle('hidden', extras.length === 0);
      secList.innerHTML = extras.map(t => `
        <div class="flex items-center justify-between gap-2 text-xs py-1">
          <div class="flex items-center gap-2 min-w-0">
            <span class="w-2 h-2 rounded-full ${t.done ? 'bg-[#EF4444] animate-pulse' : t.paused ? 'bg-white/40' : 'bg-[#4ADE80] animate-pulse'} shrink-0"></span>
            <span class="truncate text-white/80 font-semibold">${escapeHtml(t.label)}</span>
            <span class="font-mono font-extrabold ${t.done ? 'text-[#FCA5A5]' : 'text-[#FBBF24]'} tabular-nums">${t.done ? 'Hết giờ!' : formatClock(t.remaining)}</span>
          </div>
          <div class="flex items-center gap-1 shrink-0">
            <button type="button" data-mt-add="${escapeHtml(t.id)}" class="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-bold">${t.done ? '+1p' : '+15s'}</button>
            ${t.done ? '' : `<button type="button" data-mt-toggle="${escapeHtml(t.id)}" class="px-2 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-bold">${t.paused ? 'Chạy' : 'Dừng'}</button>`}
            <button type="button" data-mt-stop="${escapeHtml(t.id)}" class="px-2 py-1 rounded-lg bg-[#C83E2B] hover:bg-[#A52F1E] text-[11px] font-bold">${t.done ? 'Tắt' : '✕'}</button>
          </div>
        </div>
      `).join('');
    }

    if (cmTimer) {
      cmTimer.classList.remove('hidden');
      document.getElementById('cm-timer-label').textContent = primary.label + (activeTimers.length > 1 ? ` (+${activeTimers.length - 1} hẹn giờ)` : '');
      document.getElementById('cm-timer-clock').textContent = isAlarming ? 'HẾT GIỜ!' : formatClock(primary.remaining);
      const cmAdd = document.getElementById('cm-timer-add15');
      const cmToggle = document.getElementById('cm-timer-toggle');
      const cmStop = document.getElementById('cm-timer-stop');
      if (cmAdd) cmAdd.textContent = isAlarming ? '+1 phút' : '+15s';
      if (cmToggle) {
        cmToggle.classList.toggle('hidden', isAlarming);
        cmToggle.textContent = primary.paused ? 'Tiếp tục' : 'Tạm dừng';
      }
      if (cmStop) {
        cmStop.textContent = isAlarming ? 'Tắt chuông' : 'Dừng';
        cmStop.classList.toggle('animate-pulse', isAlarming);
      }
    }
  }

  function startTimer(id, label, seconds) {
    const now = Date.now();
    const sec = Math.max(1, Math.round(Number(seconds) || 60));
    const existing = activeTimers.find(t => t.id === id);
    if (existing) {
      existing.total = sec;
      existing.remaining = sec;
      existing.endTime = now + sec * 1000;
      existing.paused = false;
      existing.done = false;
      existing.alarming = false;
      existing.lastAlarmAt = 0;
      existing.warnedHalf = false;
      existing.warned60 = false;
      existing.warned30 = false;
      existing.lastTickSec = 0;
    } else {
      if (activeTimers.length >= 3) activeTimers.pop();
      activeTimers.unshift({
        id,
        label,
        total: sec,
        remaining: sec,
        endTime: now + sec * 1000,
        paused: false,
        done: false,
        alarming: false,
        lastAlarmAt: 0,
        warnedHalf: false,
        warned60: false,
        warned30: false,
        lastTickSec: 0
      });
    }
    saveTimersToStorage();
    ensureMasterTick();
    updateTimerUI();
    showToast(activeTimers.length > 1 ? `Đang chạy song song ${activeTimers.length} bộ đếm giờ` : ('Bắt đầu đếm giờ: ' + label));
  }

  function togglePauseTimer(targetId) {
    const t = targetId ? activeTimers.find(x => x.id === targetId) : activeTimers[0];
    if (!t || t.done) return;
    if (!t.paused) {
      t.remaining = Math.max(0, Math.ceil(((t.endTime || Date.now()) - Date.now()) / 1000));
      t.paused = true;
    } else {
      t.paused = false;
      t.done = false;
      t.alarming = false;
      t.endTime = Date.now() + t.remaining * 1000;
      ensureMasterTick();
    }
    saveTimersToStorage();
    updateTimerUI();
  }

  function addTimerSeconds(extra, targetId) {
    const t = targetId ? activeTimers.find(x => x.id === targetId) : activeTimers[0];
    if (!t) return;
    const addSec = (t.done && extra === 15) ? 60 : extra;
    if (!t.paused && !t.done) {
      t.remaining = Math.max(0, Math.ceil(((t.endTime || Date.now()) - Date.now()) / 1000));
    }
    t.remaining += addSec;
    t.total = Math.max(t.total, t.remaining);
    t.done = false;
    t.alarming = false;
    t.lastAlarmAt = 0;
    if (t.remaining > 35) t.warned30 = false;
    if (t.remaining > 65) t.warned60 = false;
    t.lastTickSec = 0;
    if (!t.paused) {
      t.endTime = Date.now() + t.remaining * 1000;
      ensureMasterTick();
    }
    saveTimersToStorage();
    updateTimerUI();
    showToast(addSec === 60 ? 'Đã cộng thêm 1 phút (tạm hoãn chuông)' : ('Đã cộng thêm ' + addSec + ' giây'));
  }

  function stopTimer(targetId) {
    const target = targetId ? activeTimers.find(x => x.id === targetId) : activeTimers[0];
    const wasAlarming = !!(target && target.alarming);
    if (targetId) {
      activeTimers = activeTimers.filter(x => x.id !== targetId);
    } else {
      activeTimers.shift();
    }
    if (wasAlarming && typeof stopVoice === 'function') stopVoice();
    saveTimersToStorage();
    updateTimerUI();
  }

  // --- HEADER & GLOBAL CONTROLS RENDER ---
  function renderHeader() {
    const isRecipe = state.view === 'recipe';
    const isShopping = state.view === 'shopping';
    const isPlanner = state.view === 'planner';
    const recipe = getCurrentRecipe();
    const isSubView = (isRecipe || isShopping || isPlanner);
    const brandLogoImg = document.getElementById('brand-logo-img');
    const brandIconEl = document.getElementById('brand-icon');
    if (brandLogoImg && brandIconEl) {
      brandLogoImg.classList.toggle('hidden', isSubView);
      brandIconEl.classList.toggle('hidden', !isSubView);
      brandIconEl.setAttribute('data-lucide', 'arrow-left');
    }
    document.getElementById('header-title').textContent = isRecipe ? recipe.shortTitle : isShopping ? 'Giỏ Đi Chợ' : isPlanner ? 'Thực Đơn Tuần' : 'Bếp 1 Nồi';
    const subEl = document.getElementById('header-hub-sub');
    subEl.textContent = getAllRecipes().length + ' món 1 nồi · Dễ nấu mỗi ngày';
    subEl.classList.toggle('hidden', isRecipe || isShopping || isPlanner);
    document.getElementById('header-recipe-progress').classList.toggle('hidden', !isRecipe);
    const unitGroupEl = document.getElementById('header-unit-group');
    if (unitGroupEl) unitGroupEl.classList.toggle('hidden', !isRecipe);

    const planDays = state.plannerDays || 5;
    const allIds = new Set(getAllRecipes().map(r => r.id));
    let plannedCount = 0;
    for (let i = 0; i < planDays; i++) {
      const entry = state.mealPlan && state.mealPlan[i];
      if (entry && entry.recipeId && allIds.has(entry.recipeId)) plannedCount++;
    }
    const planBadge = document.getElementById('planner-count-badge');
    if (planBadge) planBadge.textContent = String(plannedCount);

    const planBtn = document.getElementById('open-planner-btn');
    if (planBtn) {
      planBtn.classList.toggle('border-[#C83E2B]', isPlanner);
      planBtn.classList.toggle('bg-[#FFF2EE]', isPlanner);
    }

    const cartCount = Object.keys(state.shoppingCart || {}).filter(rid => allIds.has(rid)).length;
    const badge = document.getElementById('shopping-count-badge');
    if (badge) badge.textContent = String(cartCount);
    const shopBtn = document.getElementById('open-shopping-btn');
    if (shopBtn) {
      shopBtn.classList.toggle('border-[#C83E2B]', isShopping);
      shopBtn.classList.toggle('bg-[#FFF2EE]', isShopping);
    }

    document.querySelectorAll('.unit-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.unit === state.unit);
    });
    const labelMap = { watt: 'Công suất (W)', level: 'Thang số (1–9)', temp: 'Nhiệt độ (°C)' };
    const unitLabel = document.getElementById('current-unit-label');
    if (unitLabel) unitLabel.textContent = labelMap[state.unit];

    const soundIcon = document.getElementById('sound-icon');
    if (soundIcon) soundIcon.setAttribute('data-lucide', state.soundEnabled ? 'volume-2' : 'volume-x');
    const soundStatus = document.getElementById('sound-status-text');
    if (soundStatus) soundStatus.textContent = state.soundEnabled ? 'Đang bật chuông báo' : 'Đang tắt âm báo';

    const introStatus = document.getElementById('intro-speak-status-text');
    if (introStatus) introStatus.textContent = state.introSpeak !== false ? 'Đang bật lời chào & tóm tắt món' : 'Đang tắt — đọc thẳng bước 1';
    const prealertStatus = document.getElementById('prealert-status-text');
    if (prealertStatus) prealertStatus.textContent = state.timerPreAlerts !== false ? 'Nhắc mốc 50%, 1 phút, 30 giây & đếm 5s' : 'Đang tắt — chỉ báo khi hết giờ';
    const notifStatus = document.getElementById('notif-status-text');
    if (notifStatus) {
      if (typeof Notification === 'undefined') {
        notifStatus.textContent = 'Trình duyệt không hỗ trợ thông báo nền';
      } else if (Notification.permission === 'granted') {
        notifStatus.textContent = 'Đã bật thông báo nền khi ẩn màn hình';
      } else if (Notification.permission === 'denied') {
        notifStatus.textContent = 'Đã bị chặn trong cài đặt trình duyệt';
      } else {
        notifStatus.textContent = 'Bấm để cấp quyền thông báo hẹn giờ';
      }
    }

    document.documentElement.classList.toggle('dark', !!state.darkMode);
    const themeIcon = document.getElementById('theme-icon');
    if (themeIcon) themeIcon.setAttribute('data-lucide', state.darkMode ? 'sun' : 'moon');
    const themeStatus = document.getElementById('theme-status-text');
    if (themeStatus) themeStatus.textContent = state.darkMode ? 'Đang dùng chế độ Tối' : 'Đang dùng chế độ Sáng';

    const curMaxW = Number(state.cooktopMaxW) || 2000;
    const curProfile = state.cooktopProfile || 'scale9';
    const calBadge = document.getElementById('cooktop-cal-badge');
    if (calBadge) calBadge.textContent = curMaxW === 1800 ? 'Mini 1800W (+1 mức)' : curMaxW === 2200 ? 'Bếp âm 2200W+ (-1 mức)' : 'Chuẩn 2000W';
    document.querySelectorAll('.maxw-btn').forEach(btn => {
      const active = Number(btn.dataset.maxw) === curMaxW;
      btn.classList.toggle('bg-[#231914]', active);
      btn.classList.toggle('text-white', active);
      btn.classList.toggle('text-[#5A4E45]', !active);
    });
    const profMap = { scale9: 'Thang 1–9', scale8: 'Thang 1–8', scale10: 'Thang 1–10', watt_only: 'Chỉ hiện W' };
    const profBadge = document.getElementById('cooktop-profile-badge');
    if (profBadge) profBadge.textContent = profMap[curProfile] || 'Thang 1–9';
    document.querySelectorAll('.profile-btn').forEach(btn => {
      const active = btn.dataset.profile === curProfile;
      btn.classList.toggle('bg-[#C83E2B]', active);
      btn.classList.toggle('text-white', active);
      btn.classList.toggle('text-[#5A4E45]', !active);
    });

    const mobBadge = document.getElementById('mob-cart-badge');
    if (mobBadge) {
      mobBadge.textContent = String(cartCount);
      mobBadge.classList.toggle('hidden', cartCount === 0);
    }
    document.querySelectorAll('.mob-nav-btn').forEach(btn => {
      const target = btn.dataset.mobNav;
      const active = (target === 'hub' && state.view === 'hub')
        || (target === 'planner' && state.view === 'planner')
        || (target === 'cook' && state.view === 'recipe')
        || (target === 'shopping' && state.view === 'shopping');
      btn.classList.remove('text-[#6E6158]');
      btn.classList.toggle('text-[#C83E2B]', active);
      btn.classList.toggle('text-[#5A4E45]', !active);
    });
  }


  // --- HUB RENDER ---
  function computeMatch(recipe) {
    const selected = new Set(state.pantry || []);
    const expiring = new Set(state.expiringPantry || []);
    const allPantryIds = [...(recipe.requiredPantry || []), ...(recipe.optionalPantry || [])];
    const expiringMatchedIds = [...new Set(allPantryIds.filter(id => expiring.has(id)))];
    const expiringLabels = expiringMatchedIds.map(id => {
      const found = PANTRY_ITEMS.find(p => p.id === id);
      return found ? found.label : id;
    });
    if (selected.size === 0) {
      return { pct: recipe.isCustom ? 101 : 100, missingLabels: [], hasFilter: false, expiringCount: expiringMatchedIds.length, expiringLabels };
    }
    if (!recipe.requiredPantry || recipe.requiredPantry.length === 0) {
      return { pct: recipe.category === 'dessert' ? 0 : (recipe.isCustom ? 101 : 100), missingLabels: [], hasFilter: false, expiringCount: expiringMatchedIds.length, expiringLabels };
    }
    const matched = recipe.requiredPantry.filter(id => selected.has(id));
    const missingIds = recipe.requiredPantry.filter(id => !selected.has(id));
    const pct = Math.round((matched.length / recipe.requiredPantry.length) * 100);
    const missingLabels = missingIds.map(id => {
      const found = PANTRY_ITEMS.find(p => p.id === id);
      return found ? found.label : id;
    });
    return { pct, missingLabels, hasFilter: true, expiringCount: expiringMatchedIds.length, expiringLabels };
  }

  function renderHub() {
    // Pot type buttons
    document.querySelectorAll('.pot-btn').forEach(btn => {
      const active = btn.dataset.pot === state.potType;
      btn.classList.toggle('bg-[#231914]', active);
      btn.classList.toggle('text-white', active);
      btn.classList.toggle('shadow-sm', active);
      btn.classList.toggle('text-[#5A4E45]', !active);
    });

    // Pantry Chips + Zero-Waste Expiring Flag
    const expList = state.expiringPantry || [];
    document.getElementById('pantry-selected-count').textContent = expList.length > 0 ? `${state.pantry.length} · ⏰${expList.length}` : state.pantry.length;
    const clearExpBtn = document.getElementById('pantry-clear-expiring');
    if (clearExpBtn) clearExpBtn.classList.toggle('hidden', expList.length === 0);

    const pantryQuery = (document.getElementById('pantry-search-input')?.value || '').trim().toLowerCase();
    const stripEl = document.getElementById('pantry-expiring-strip');
    if (stripEl) {
      if (expList.length > 0) {
        stripEl.classList.remove('hidden');
        const expBadges = expList.map(id => {
          const found = PANTRY_ITEMS.find(p => p.id === id);
          if (!found) return '';
          return `<button type="button" data-expiring-id="${id}" class="px-2.5 py-1 rounded-lg bg-[#B45309] text-white text-[11px] font-bold inline-flex items-center gap-1 hover:bg-[#92400E] transition"><span>⏰ ${found.label}</span><span class="opacity-75">×</span></button>`;
        }).join('');
        const rescueMatchCount = getAllRecipes().filter(r => computeMatch(r).expiringCount > 0).length;
        stripEl.innerHTML = `
          <div class="flex items-center gap-2 flex-wrap">
            <span class="text-[11px] font-extrabold text-[#92400E]">Cần dùng gấp:</span>
            ${expBadges}
          </div>
          <button type="button" data-jump-rescue="1" class="px-2.5 py-1 rounded-lg bg-[#92400E] hover:bg-[#78350F] text-white text-[11px] font-bold transition shrink-0">
            Giải cứu ${rescueMatchCount} món ngay ↓
          </button>
        `;
      } else {
        stripEl.classList.add('hidden');
        stripEl.innerHTML = '';
      }
    }

    const chipsEl = document.getElementById('pantry-chips');
    const renderedGroups = PANTRY_GROUPS.map(g => {
      const items = PANTRY_ITEMS.filter(p => p.group === g.id && (!pantryQuery || p.label.toLowerCase().includes(pantryQuery)));
      if (items.length === 0) return '';
      const groupSelectedCount = items.filter(p => state.pantry.includes(p.id)).length;
      const pillsHtml = items.map(p => {
        const active = state.pantry.includes(p.id);
        const isExp = expList.includes(p.id);
        if (active) {
          return `
            <div class="inline-flex items-center rounded-xl border overflow-hidden shadow-xs transition ${isExp ? 'bg-[#B45309] border-[#B45309] text-white' : 'bg-[#231914] border-[#231914] text-white'}">
              <button type="button" data-pantry-id="${p.id}" class="pl-2.5 pr-2 py-1.5 text-xs font-bold inline-flex items-center gap-1.5">
                <span>${isExp ? '⏰' : '✓'}</span>
                <span>${p.label}</span>
              </button>
              <button type="button" data-expiring-id="${p.id}" title="${isExp ? 'Bỏ đánh dấu sắp hết hạn' : 'Đánh dấu sắp hết hạn để ưu tiên nấu ngay'}" class="px-2 py-1.5 text-[11px] font-extrabold border-l ${isExp ? 'border-white/25 bg-[#92400E] text-[#FEF3C7]' : 'border-white/15 hover:bg-white/10 text-white/75 hover:text-[#FCD34D]'} transition">
                ${isExp ? 'Gấp' : '⏰'}
              </button>
            </div>
          `;
        }
        return `
          <button type="button" data-pantry-id="${p.id}" class="px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition inline-flex items-center gap-1 bg-[#FAF7F2] border-[#E8DFD1] text-[#5A4E45] hover:bg-[#EFE8DC] hover:text-[#231914]">
            <span class="text-[#9A8D82]">+</span>
            <span>${p.label}</span>
          </button>
        `;
      }).join('');
      return `
        <div class="space-y-1.5">
          <div class="flex items-center justify-between">
            <p class="text-[11px] font-bold uppercase tracking-wider text-[#7A6B60]">${g.label}</p>
            ${groupSelectedCount > 0 ? `<span class="text-[11px] font-bold text-[#C83E2B]">Đã chọn ${groupSelectedCount}</span>` : ''}
          </div>
          <div class="flex flex-wrap gap-1.5">${pillsHtml}</div>
        </div>
      `;
    }).filter(Boolean).join('');

    chipsEl.innerHTML = renderedGroups || `<p class="text-xs text-[#7A6B60] py-2">Không tìm thấy nguyên liệu khớp với "<strong>${escapeHtml(pantryQuery)}</strong>".</p>`;

    // Live Match Summary Footer
    const allForMatch = getAllRecipes();
    let readyNowCount = 0;
    let missingOneCount = 0;
    allForMatch.forEach(r => {
      const m = computeMatch(r);
      if (m.hasFilter) {
        if (m.missingLabels.length === 0) readyNowCount++;
        else if (m.missingLabels.length === 1) missingOneCount++;
      }
    });
    const summaryEl = document.getElementById('pantry-match-summary');
    const viewBtnEl = document.getElementById('pantry-view-matches-btn');
    if (summaryEl) {
      if (state.pantry.length === 0) {
        summaryEl.innerHTML = `Chưa chọn nguyên liệu nào · Đang hiển thị đủ <strong>${allForMatch.length} món</strong>.`;
      } else {
        summaryEl.innerHTML = `Đủ đồ nấu ngay: <strong class="text-[#15803D]">${readyNowCount} món</strong> · Chỉ thiếu 1 nguyên liệu: <strong class="text-[#B45309]">${missingOneCount} món</strong>`;
      }
    }
    if (viewBtnEl) {
      viewBtnEl.classList.toggle('hidden', state.pantry.length === 0);
    }

    // Zero-Waste Rescue Banner
    const rescueBannerEl = document.getElementById('hub-rescue-banner');
    if (rescueBannerEl) {
      if (expList.length > 0) {
        const expNames = expList.map(id => (PANTRY_ITEMS.find(p => p.id === id) || { label: id }).label);
        rescueBannerEl.className = 'bg-[#FFFBEB] border border-[#FDE68A] rounded-2xl px-4 py-3 flex items-center justify-between gap-3 flex-wrap shadow-sm';
        rescueBannerEl.innerHTML = `
          <div class="flex items-center gap-2.5 text-xs text-[#92400E]">
            <span class="px-2 py-0.5 rounded-lg bg-[#D97706] text-white font-extrabold text-[11px]">⏰ Zero-Waste</span>
            <span class="font-semibold">Đang ưu tiên giải cứu: <strong>${expNames.join(', ')}</strong> — các món dùng nguyên liệu này đã được đẩy lên đầu.</span>
          </div>
          <button type="button" data-clear-expiring-banner="1" class="text-xs font-extrabold text-[#B45309] hover:underline shrink-0">Xóa ưu tiên</button>
        `;
      } else {
        rescueBannerEl.className = 'hidden';
        rescueBannerEl.innerHTML = '';
      }
    }

    // Category Pills
    const favCount = Object.values(state.favorites).filter(Boolean).length;
    const allRecipes = getAllRecipes();
    const customCount = allRecipes.filter(r => r.isCustom).length;
    // V5.1 Time-of-day warm greeting
    const hr = new Date().getHours();
    const setupStripEl = document.getElementById('hub-setup-strip');
    if (setupStripEl) {
      setupStripEl.classList.toggle('hidden', !!state.kitchenSetupDone);
    }
    const greetTitleEl = document.getElementById('hub-greeting-title');
    const greetKickerEl = document.getElementById('hub-greeting-kicker');
    if (greetTitleEl && greetKickerEl) {
      if (hr >= 5 && hr < 11) {
        greetKickerEl.textContent = 'Chào buổi sáng · Bếp 1 nồi gọn nhẹ';
        greetTitleEl.textContent = 'Sáng nay ăn gì cho nhanh gọn?';
      } else if (hr >= 11 && hr < 15) {
        greetKickerEl.textContent = 'Bữa trưa 1 nồi · Không bày biện nhiều';
        greetTitleEl.textContent = 'Trưa nay nấu món gì ngon?';
      } else if (hr >= 15 && hr < 22) {
        greetKickerEl.textContent = 'Cơm tối nhà mình · 1 nồi là đủ ngon';
        greetTitleEl.textContent = 'Tối nay cả nhà ăn món gì?';
      } else {
        greetKickerEl.textContent = 'Bữa khuya siêu tốc · 1 nồi ít rửa';
        greetTitleEl.textContent = 'Đói bụng rồi, nấu gì nhanh nhé?';
      }
    }

    const CAT_GROUPS = {
      group_home: ['home', 'braise', 'rice'],
      group_soup: ['soup'],
      group_quick: ['breakfast', 'express'],
      group_light: ['vegan', 'eatclean'],
      group_noodle: ['pasta', 'noodle', 'fusion'],
      group_dessert: ['dessert']
    };
    const categories = [
      { id: 'all', label: 'Tất cả' },
      { id: 'group_home', label: 'Cơm nhà & Kho' },
      { id: 'group_soup', label: 'Canh, Cháo & Lẩu' },
      { id: 'group_quick', label: 'Nhanh 10p & Sáng' },
      { id: 'group_light', label: 'Chay & Nhẹ bụng' },
      { id: 'group_noodle', label: 'Mì & Á – Âu' },
      { id: 'group_dessert', label: 'Chè & Tráng miệng' },
      ...(favCount > 0 ? [{ id: 'fav', label: 'Đã lưu (' + favCount + ')' }] : []),
      ...(customCount > 0 ? [{ id: 'custom', label: 'Tự thêm (' + customCount + ')' }] : [])
    ];
    document.getElementById('hub-category-pills').innerHTML = categories.map(c => {
      const active = state.hubCategory === c.id;
      return `
        <button type="button" data-hub-cat="${c.id}" class="shrink-0 px-3.5 py-2 rounded-xl border text-xs font-bold transition ${active ? 'bg-[#C83E2B] border-[#C83E2B] text-white shadow-sm' : 'bg-white border-[#E8DFD1] text-[#5A4E45] hover:bg-[#FAF7F2]'}">
          ${c.label}
        </button>
      `;
    }).join('');

    // V3.4 Multi-Condition Filter Chips
    state.hubFilters = state.hubFilters || { quick: false, budget: false, lowCal: false, highProtein: false, fullMatch: false };
    const multiFilterDefs = [
      { key: 'quick', label: 'Nhanh ≤ 15 phút' },
      { key: 'express8', label: 'Siêu tốc ≤ 8 phút' },
      { key: 'budget', label: 'Tiết kiệm dưới 25k' },
      { key: 'fullMatch', label: 'Đủ đồ nấu ngay' },
      { key: 'nearMatch', label: 'Gần đủ · Thiếu 1–2 đồ' },
      { key: 'kidFriendly', label: 'Ít cay · Cho bé' },
      { key: 'vegan', label: 'Thuần chay' },
      { key: 'dairyFree', label: 'Không sữa / Phô mai' },
      { key: 'mealPrep', label: 'Đóng hộp đi làm' },
      { key: 'lowCal', label: 'Nhẹ bụng < 450 kcal' },
      { key: 'highProtein', label: 'Giàu đạm ≥ 30g' },
      { key: 'lowCarb', label: 'Ít tinh bột ≤ 35g' },
      { key: 'softDigest', label: 'Mềm dịu · Dễ tiêu' }
    ];
    const activeFilterDefs = multiFilterDefs.filter(f => !!state.hubFilters[f.key]);
    const activeFilterCount = activeFilterDefs.length;
    const filterBtnLabel = document.getElementById('toggle-filters-label');
    if (filterBtnLabel) {
      filterBtnLabel.textContent = activeFilterCount > 0 ? `Bộ lọc (${activeFilterCount})` : 'Bộ lọc';
    }
    const activeStrip = document.getElementById('hub-active-filter-strip');
    if (activeStrip) {
      if (activeFilterCount > 0) {
        activeStrip.classList.remove('hidden');
        activeStrip.innerHTML = activeFilterDefs.map(f => `
          <button type="button" data-remove-filter="${f.key}" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#231914] text-white text-[11px] font-bold hover:bg-[#3A2D24] transition">
            <span>${f.label}</span>
            <span class="text-white/70">×</span>
          </button>
        `).join('') + `<button type="button" data-clear-multi-filters="1" class="px-2 py-1 text-xs font-bold text-[#C83E2B] hover:underline">Bỏ lọc</button>`;
      } else {
        activeStrip.classList.add('hidden');
        activeStrip.innerHTML = '';
      }
    }
    const mfEl = document.getElementById('hub-multi-filters');
    if (mfEl) {
      mfEl.innerHTML = multiFilterDefs.map(f => {
        const on = !!state.hubFilters[f.key];
        return `
          <button type="button" data-multi-filter="${f.key}" class="px-3 py-1.5 rounded-xl border text-xs font-bold transition ${on ? 'bg-[#231914] border-[#231914] text-white shadow-sm' : 'bg-[#FAF7F2] border-[#E8DFD1] text-[#5A4E45] hover:border-[#231914]'}">
            ${on ? '✓ ' : ''}${f.label}
          </button>
        `;
      }).join('') + (activeFilterCount > 0 ? `<button type="button" data-clear-multi-filters="1" class="px-2.5 py-1.5 text-xs font-extrabold text-[#C83E2B] hover:underline">Xóa tất cả (${activeFilterCount})</button>` : '');
    }

    // Filter & Sort Recipes (Zero-Waste Expiring priority first!)
    const q = (state.hubSearch || '').trim().toLowerCase();
    document.getElementById('hub-search-clear').classList.toggle('hidden', !q);

    const enriched = allRecipes.map(r => ({ recipe: r, match: computeMatch(r) }))
      .filter(({ recipe, match }) => {
        if (CAT_GROUPS[state.hubCategory] && !CAT_GROUPS[state.hubCategory].includes(recipe.category)) return false;
        if (['pasta', 'noodle', 'rice', 'soup', 'braise', 'breakfast', 'eatclean', 'home', 'vegan', 'fusion', 'express', 'dessert'].includes(state.hubCategory) && recipe.category !== state.hubCategory) return false;
        if (state.hubCategory === 'budget' && getSafeCostVnd(recipe) > 25000) return false;
        if (state.hubCategory === 'quick' && recipe.timeMin > 15) return false;
        if (state.hubCategory === 'fav' && !state.favorites[recipe.id]) return false;
        if (state.hubCategory === 'custom' && !recipe.isCustom) return false;
        // V3.4 Multi-Condition AND Filters
        if (state.hubFilters.express8 && recipe.timeMin > 8) return false;
        if (state.hubFilters.quick && recipe.timeMin > 15) return false;
        if (state.hubFilters.budget && getSafeCostVnd(recipe) > 25000) return false;
        if (state.hubFilters.lowCal && (recipe.kcal || 520) >= 450) return false;
        if (state.hubFilters.highProtein && getRecipeMacros(recipe).p < 30) return false;
      if (state.hubFilters.lowCarb && getRecipeMacros(recipe).c > 35) return false;
      if (state.hubFilters.softDigest && !recipe.softDigest && !['soup', 'breakfast'].includes(recipe.category) && !/cháo|súp|hấp|đậu hũ non/i.test(recipe.title)) return false;
        if (state.hubFilters.fullMatch && match.pct < 100) return false;
        if (state.hubFilters.nearMatch && !(match.missingLabels && match.missingLabels.length >= 1 && match.missingLabels.length <= 2)) return false;
        // V4.4 Dietary & Prep Filters
        if (state.hubFilters.vegan || state.hubFilters.dairyFree || state.hubFilters.kidFriendly || state.hubFilters.mealPrep) {
          const dTags = getRecipeDietaryTags(recipe);
          if (state.hubFilters.vegan && !dTags.vegan) return false;
          if (state.hubFilters.dairyFree && !dTags.dairyFree) return false;
          if (state.hubFilters.kidFriendly && !dTags.kidFriendly) return false;
          if (state.hubFilters.mealPrep && !dTags.mealPrep) return false;
        }
        if (q && !matchesSmartSearch(recipe, q)) return false;
        return true;
      })
      .sort((a, b) => {
        if (b.match.expiringCount !== a.match.expiringCount) return b.match.expiringCount - a.match.expiringCount;
        if (b.match.pct !== a.match.pct) return b.match.pct - a.match.pct;
        return a.recipe.timeMin - b.recipe.timeMin;
      });

    document.getElementById('hub-result-count').textContent = enriched.length + '/' + allRecipes.length + ' món';
    document.getElementById('back-hub-label').textContent = 'Thư viện ' + allRecipes.length + ' món';

    const featuredEl = document.getElementById('hub-featured-card');
    const grid = document.getElementById('hub-recipe-grid');
    if (enriched.length === 0) {
      featuredEl.innerHTML = '';
      grid.innerHTML = `
        <div class="col-span-full bg-white rounded-3xl p-10 border border-[#E8DFD1] text-center space-y-2">
          <p class="font-editorial text-xl font-semibold text-[#231914]">Không tìm thấy món phù hợp</p>
          <p class="text-xs text-[#6E6158]">Hãy thử xóa từ khóa tìm kiếm hoặc chọn tab "Tất cả".</p>
        </div>
      `;
      return;
    }

    // Featured Editorial Card (only on default 'all' view without search)
    const showFeatured = !q && state.hubCategory === 'all' && activeFilterCount === 0 && enriched.length > 1;
    let listItems = enriched;
    if (showFeatured) {
      const preferredIds = (hr >= 5 && hr < 11)
        ? ['chao-yen-mach-trung-nam', 'trung-chan-shakshuka', 'banh-mi-chao-trung-xuc-xich']
        : (hr >= 11 && hr < 15)
          ? ['ga-rim-mam-toi', 'dau-hu-sot-ca-chua', 'com-ca-ri-ga-nhat']
          : ['thit-kho-trung-cut', 'canh-chua-ca-basa', 'tom-rim-thit-ba-chi'];
      let top = enriched[0];
      if (!(top.match.expiringCount > 0 || (top.match.hasFilter && top.match.pct === 100))) {
        const preferredMatch = enriched.find(item => preferredIds.includes(item.recipe.id));
        if (preferredMatch) top = preferredMatch;
      }
      const r = top.recipe;
      const m = top.match;
      const inCart = !!state.shoppingCart[r.id];
      const kicker = m.expiringCount > 0
        ? `⏰ Giải cứu tủ lạnh · Dùng ngay ${m.expiringLabels.join(', ')}`
        : (m.hasFilter && m.pct === 100
          ? 'Khớp 100% tủ lạnh · Nấu ngay'
          : (m.hasFilter ? `Khớp ${m.pct}% tủ lạnh · Gợi ý hàng đầu` : 'Gợi ý hôm nay · Chuẩn 1 nồi'));
      featuredEl.innerHTML = `
        <article class="recipe-card bg-white rounded-3xl border border-[#EAE2D6] overflow-hidden grid grid-cols-1 lg:grid-cols-12 cursor-pointer shadow-[0_2px_12px_rgba(35,25,20,0.04)]" data-open-recipe="${escapeHtml(r.id)}">
          <div class="lg:col-span-7 relative aspect-[16/10] lg:aspect-auto lg:min-h-[300px] overflow-hidden bg-[#231914]">
            <img src="${escapeHtml(safeImageUrl(r.image))}" alt="${escapeHtml(r.title)}" class="w-full h-full object-cover object-center" />
          </div>
          <div class="lg:col-span-5 p-6 sm:p-7 flex flex-col justify-between gap-5">
            <div class="space-y-3">
              <p class="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#C83E2B]">${escapeHtml(kicker)}</p>
              <h3 class="font-editorial text-2xl sm:text-3xl font-semibold text-[#231914] leading-[1.18]">${escapeHtml(r.title)}</h3>
              <p class="text-xs sm:text-sm text-[#6E6158] leading-relaxed">${escapeHtml(r.heroDesc)}</p>
              <div class="pt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-[#5A4E45] tabular-nums">
                <span>${r.timeMin} phút</span>
                <span class="text-[#D4C8B8]">·</span>
                <span>${escapeHtml(r.difficulty)}</span>
                <span class="text-[#D4C8B8]">·</span>
                <span>~${r.kcal || 520} kcal</span>
                <span class="text-[#D4C8B8]">·</span>
                <span class="text-[#15803D] font-bold">${formatK(getSafeCostVnd(r))}/phần</span>
                ${r.prepBadge ? `<span class="px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#B45309] text-[10px] font-extrabold">${r.prepBadge}</span>` : ''}
              </div>
            </div>
            <div class="flex items-center gap-2.5 pt-2">
              <span class="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#C83E2B] hover:bg-[#A52F1E] text-white text-xs font-bold transition">
                <span>Xem công thức</span>
                <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
              </span>
              <button type="button" data-toggle-cart="${escapeHtml(r.id)}" class="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-bold transition ${inCart ? 'bg-[#DCFCE7] border-[#86EFAC] text-[#15803D]' : 'bg-[#FAF7F2] border-[#E8DFD1] text-[#5A4E45] hover:border-[#231914]'}">
                <i data-lucide="${inCart ? 'check' : 'shopping-cart'}" class="w-3.5 h-3.5"></i>
                <span>${inCart ? 'Trong giỏ' : '+ Giỏ'}</span>
              </button>
            </div>
          </div>
        </article>
      `;
      listItems = enriched.filter(item => item.recipe.id !== top.recipe.id);
    } else {
      featuredEl.innerHTML = '';
    }

    grid.innerHTML = listItems.map(({ recipe, match }) => {
      const isFav = !!state.favorites[recipe.id];
      const inCart = !!state.shoppingCart[recipe.id];
      const rescueChip = match.expiringCount > 0
        ? `<span class="px-2.5 py-1 rounded-full bg-[#D97706] text-white text-[10px] font-extrabold shadow-sm">⏰ Cứu ${match.expiringCount === 1 ? match.expiringLabels[0] : match.expiringCount + ' đồ sắp hết hạn'}</span>`
        : '';
      const matchChip = rescueChip + (match.hasFilter && match.pct === 100
        ? `<span class="px-2.5 py-1 rounded-full bg-[#15803D] text-white text-[10px] font-bold shadow-sm">Đủ đồ nấu ngay</span>`
        : '');

      const missingNote = match.hasFilter && match.missingLabels.length > 0
        ? `<p class="text-[11px] text-[#B45309] font-medium">Thiếu: ${match.missingLabels.join(', ')}</p>`
        : '';

      return `
        <article class="recipe-card recipe-card-cv bg-white rounded-2xl border border-[#EAE2D6] overflow-hidden flex flex-col cursor-pointer shadow-[0_1px_4px_rgba(35,25,20,0.03)]" data-open-recipe="${escapeHtml(recipe.id)}">
          <div class="relative aspect-[16/10] w-full overflow-hidden bg-[#231914]">
            <img src="${escapeHtml(safeImageUrl(recipe.image))}" alt="${escapeHtml(recipe.title)}" loading="lazy" decoding="async" class="w-full h-full object-cover object-center" />
            <div class="absolute top-2.5 left-2.5 flex items-center gap-1.5">
              ${recipe.isCustom ? '<span class="px-2 py-0.5 rounded-full bg-[#4338CA] text-white text-[10px] font-bold">Tự thêm</span>' : ''}
              ${matchChip}
            </div>
            <button type="button" data-toggle-fav="${escapeHtml(recipe.id)}" class="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-sm hover:scale-105 transition ${isFav ? 'text-[#C83E2B]' : 'text-[#6E6158]'}" aria-label="Yêu thích">
              <i data-lucide="heart" class="w-4 h-4 ${isFav ? 'fill-[#C83E2B]' : ''}"></i>
            </button>
          </div>

          <div class="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3.5">
            <div class="space-y-1.5">
              <p class="text-xs font-semibold text-[#6E6158] tabular-nums flex items-center gap-1.5 flex-wrap">
                <span>${recipe.timeMin} phút · <span class="text-[#15803D] font-bold">${formatK(getSafeCostVnd(recipe))}</span>${match.hasFilter && match.pct < 100 ? ` · Đủ ${match.pct}% đồ` : ''}</span>
                ${recipe.prepBadge ? `<span class="px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#B45309] text-[10px] font-extrabold">⏳ ${escapeHtml(recipe.prepBadge)}</span>` : ''}
              </p>
              <h3 class="font-editorial text-lg sm:text-[21px] font-semibold text-[#231914] leading-snug">${escapeHtml(recipe.title)}</h3>
              <p class="text-xs sm:text-[13px] text-[#6E6158] leading-relaxed line-clamp-2">${escapeHtml(recipe.heroDesc)}</p>
              ${missingNote}
            </div>

            <div class="pt-3 border-t border-[#F3EDE3] flex items-center justify-between gap-2">
              <button type="button" data-toggle-cart="${escapeHtml(recipe.id)}" class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-[11px] font-bold transition ${inCart ? 'bg-[#DCFCE7] border-[#86EFAC] text-[#15803D]' : 'bg-[#FAF7F2] border-[#E8DFD1] text-[#5A4E45] hover:border-[#C83E2B] hover:text-[#C83E2B]'}">
                <i data-lucide="${inCart ? 'check' : 'shopping-cart'}" class="w-3 h-3"></i>
                <span>${inCart ? 'Trong giỏ' : '+ Giỏ'}</span>
              </button>
              <span class="inline-flex items-center gap-1 text-xs font-bold text-[#C83E2B]">
                Công thức <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
              </span>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  // --- RECIPE DETAIL RENDERERS ---
  function renderRecipeProgress(recipe, totalSteps) {
    const compMap = getCompletedMap(recipe.id);
    const doneCount = Object.values(compMap).filter(Boolean).length;
    const pct = totalSteps > 0 ? Math.round((doneCount / totalSteps) * 100) : 0;
    document.getElementById('global-progress-bar').style.width = pct + '%';
    document.getElementById('global-progress-text').textContent = doneCount + '/' + totalSteps + ' bước';
    document.getElementById('tab-badge-steps').textContent = doneCount + '/' + totalSteps;
    document.getElementById('all-done-banner').classList.toggle('hidden', doneCount < totalSteps);
  }

  function renderRecipeTabs() {
    if (state.tab === 'induction') state.tab = 'steps';
    document.querySelectorAll('.tab-btn').forEach(btn => {
      const isActive = btn.dataset.tab === state.tab;
      btn.classList.toggle('active', isActive);
      const badge = btn.querySelector('span[id^="tab-badge-"]');
      if (badge) {
        badge.className = isActive
          ? 'px-1.5 py-0.5 rounded-md text-[10px] font-extrabold bg-white/25 text-white'
          : 'px-1.5 py-0.5 rounded-md text-[10px] font-extrabold bg-[#EFE8DC] text-[#5A4E45]';
      }
    });
    document.querySelectorAll('.tab-panel').forEach(panel => {
      panel.classList.toggle('hidden', panel.id !== 'panel-' + state.tab);
    });
  }

  function renderRecipeHero(recipe) {
    document.getElementById('recipe-remix-btn').classList.toggle('hidden', !!recipe.isCustom);
    document.getElementById('recipe-edit-custom-btn').classList.toggle('hidden', !recipe.isCustom);
    document.getElementById('recipe-delete-custom-btn').classList.toggle('hidden', !recipe.isCustom);
    const isFav = !!state.favorites[recipe.id];
    const favIcon = document.getElementById('recipe-fav-icon');
    favIcon.classList.toggle('fill-[#C83E2B]', isFav);
    favIcon.classList.toggle('text-[#C83E2B]', isFav);
    document.getElementById('recipe-fav-text').textContent = isFav ? 'Đã yêu thích' : 'Yêu thích';

    const inCart = !!state.shoppingCart[recipe.id];
    const cartBtn = document.getElementById('recipe-cart-btn');
    cartBtn.classList.toggle('bg-[#DCFCE7]', inCart);
    cartBtn.classList.toggle('border-[#86EFAC]', inCart);
    cartBtn.classList.toggle('text-[#15803D]', inCart);
    cartBtn.classList.toggle('bg-white', !inCart);
    cartBtn.classList.toggle('border-[#E8DFD1]', !inCart);
    cartBtn.classList.toggle('text-[#5A4E45]', !inCart);
    document.getElementById('recipe-cart-text').textContent = inCart ? '✓ Trong giỏ chợ' : '+ Giỏ đi chợ';



    const img = document.getElementById('recipe-hero-img');
    img.src = safeImageUrl(recipe.image);
    img.alt = recipe.title;

    const metaText = recipe.hasSpiceControl
      ? state.servings + ' phần • ' + getSpiceLabel(state.spice)
      : state.servings + ' phần • ' + recipe.flavor;

    const prepSuffix = recipe.prepBadge ? ` • ${recipe.prepBadge}` : '';
    document.getElementById('hero-time-desktop').innerHTML = `<i data-lucide="clock" class="w-3.5 h-3.5 text-[#FBBF24]"></i> ~${recipe.timeMin} phút${escapeHtml(prepSuffix)}`;
    document.getElementById('hero-time-mobile').textContent = '~' + recipe.timeMin + ' phút' + prepSuffix;
    document.getElementById('hero-meta-desktop').textContent = metaText;
    document.getElementById('hero-meta-mobile').textContent = metaText;
    document.getElementById('hero-title-desktop').textContent = recipe.title;
    document.getElementById('hero-title-mobile').textContent = recipe.title;
    document.getElementById('hero-desc-desktop').textContent = recipe.heroDesc;
    document.getElementById('hero-desc-mobile').textContent = recipe.heroDesc;
  }

  function renderIngredients(recipe) {
    document.getElementById('servings-display').textContent = state.servings;
    document.getElementById('spice-control-wrap').classList.toggle('opacity-45', !recipe.hasSpiceControl);
    document.getElementById('spice-control-wrap').classList.toggle('pointer-events-none', !recipe.hasSpiceControl);

    document.querySelectorAll('.spice-btn').forEach(btn => {
      const active = btn.dataset.spice === state.spice;
      btn.classList.toggle('bg-[#C83E2B]', active);
      btn.classList.toggle('text-white', active);
      btn.classList.toggle('border-[#C83E2B]', active);
      btn.classList.toggle('shadow-sm', active);
      btn.classList.toggle('bg-[#FAF7F2]', !active);
      btn.classList.toggle('text-[#5A4E45]', !active);
      btn.classList.toggle('border-[#E8DFD1]', !active);
    });

    const perKcal = recipe.kcal || 520;
    const perCost = getSafeCostVnd(recipe);
    const kcalEl = document.getElementById('recipe-kcal-readout');
    const costEl = document.getElementById('recipe-cost-readout');
    if (kcalEl) {
      kcalEl.textContent = state.servings > 1
        ? `~${perKcal} kcal/phần (Tổng ~${perKcal * state.servings} kcal)`
        : `~${perKcal} kcal / phần`;
    }
    if (costEl) {
      costEl.textContent = state.servings > 1
        ? `~${formatVnd(perCost)}/phần (Tổng ~${formatVnd(perCost * state.servings)})`
        : `~${formatVnd(perCost)} / phần`;
    }
    const m = getRecipeMacros(recipe);
    const srvMult = state.servings || 1;
    const pEl = document.getElementById('macro-p-val');
    const cEl = document.getElementById('macro-c-val');
    const fEl = document.getElementById('macro-f-val');
    if (pEl && cEl && fEl) {
      pEl.textContent = (m.p * srvMult) + 'g';
      cEl.textContent = (m.c * srvMult) + 'g';
      fEl.textContent = (m.f * srvMult) + 'g';
      const totCal = Math.max(1, m.p * 4 + m.c * 4 + m.f * 9);
      const pPct = Math.round((m.p * 4 / totCal) * 100);
      const cPct = Math.round((m.c * 4 / totCal) * 100);
      const fPct = Math.max(5, 100 - pPct - cPct);
      document.getElementById('macro-p-bar').style.width = pPct + '%';
      document.getElementById('macro-c-bar').style.width = cPct + '%';
      document.getElementById('macro-f-bar').style.width = fPct + '%';
    }

    document.querySelectorAll('.measure-btn').forEach(btn => {
      const isAct = btn.dataset.measure === state.measureUnit;
      btn.classList.toggle('bg-white', isAct);
      btn.classList.toggle('text-[#231914]', isAct);
      btn.classList.toggle('shadow-sm', isAct);
      btn.classList.toggle('text-[#5A4E45]', !isAct);
    });

    document.getElementById('recipe-onepot-logic').innerHTML = recipe.onePotLogic;
    const dietEl = document.getElementById('recipe-dietary-badges');
    if (dietEl) {
      const dt = getRecipeDietaryTags(recipe);
      const badges = Object.keys(DIETARY_TAG_META)
        .filter(k => dt[k])
        .map(k => `<span class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold border ${DIETARY_TAG_META[k].cls}">${DIETARY_TAG_META[k].label}</span>`);
      if (badges.length) {
        dietEl.innerHTML = `<span class="text-[11px] font-bold text-[#166534] mr-0.5">Phù hợp:</span>` + badges.join('');
        dietEl.classList.remove('hidden');
      } else {
        dietEl.innerHTML = '';
        dietEl.classList.add('hidden');
      }
    }
    const prepAlertEl = document.getElementById('recipe-prep-alert');
    if (prepAlertEl) {
      if (recipe.prepNote || recipe.prepBadge) {
        const badgePart = recipe.prepBadge ? `<strong class="font-extrabold">⏳ Chuẩn bị trước (${escapeHtml(recipe.prepBadge)}):</strong> ` : `<strong class="font-extrabold">⏳ Lưu ý chuẩn bị:</strong> `;
        const notePart = recipe.prepNote ? escapeHtml(recipe.prepNote) : 'Cần chuẩn bị hoặc sơ chế trước khi bắt đầu đứng bếp.';
        prepAlertEl.innerHTML = badgePart + notePart;
        prepAlertEl.classList.remove('hidden');
      } else {
        prepAlertEl.innerHTML = '';
        prepAlertEl.classList.add('hidden');
      }
    }
    document.querySelectorAll('.pot-btn').forEach(btn => {
      const active = btn.dataset.pot === state.potType;
      btn.classList.toggle('bg-[#231914]', active);
      btn.classList.toggle('text-white', active);
      btn.classList.toggle('shadow-sm', active);
      btn.classList.toggle('text-[#5A4E45]', !active);
    });
    const potAdviceEl = document.getElementById('recipe-pot-advice');
    if (potAdviceEl) {
      potAdviceEl.innerHTML = state.potType === 'stainless'
        ? 'Mẹo cho nồi inox đáy dày: Làm nóng nồi 40–50 giây ở mức 5–6 (nhỏ giọt nước thấy lăn tròn như hạt thủy ngân) rồi mới đổ dầu để chiên trứng &amp; xào thịt không bị dính đáy.'
        : 'Mẹo cho nồi chống dính: Không làm nóng nồi không quá 30 giây ở mức trên 1400W và dùng đũa/muôi gỗ hoặc silicon để bền lớp chống dính.';
    }
    document.getElementById('recipe-golden-tip').textContent = recipe.goldenTip;

    const checkedMap = getCheckedMap(recipe.id);
    let totalItems = 0;
    let checkedCount = 0;
    const container = document.getElementById('ingredients-container');
    container.innerHTML = recipe.ingredientGroups.map(group => {
      const rowsHtml = group.items.map(item => {
        totalItems++;
        const isChecked = !!checkedMap[item.id];
        if (isChecked) checkedCount++;

        let rawVal;
        if (item.isWaterMatched) rawVal = getBoilingWaterLiters(state.servings);
        else if (item.isSpice) rawVal = item.baseQty * state.servings * getSpiceMultiplier(state.spice);
        else rawVal = item.baseQty * state.servings;

        const qtyText = formatIngredientAmount(rawVal, item.unit, item.name);
        const badgeClass = item.badge === 'Bắt buộc' ? 'bg-[#FFF2EE] text-[#C83E2B]' : 'bg-[#FFF8EE] text-[#C97B0C]';

        return `
          <label class="check-row flex items-start gap-3.5 p-3.5 sm:p-4 rounded-2xl hover:bg-[#FAF7F2] cursor-pointer">
            <input type="checkbox" data-ing-id="${item.id}" ${isChecked ? 'checked' : ''} class="mt-0.5 w-5 h-5 rounded-md accent-[#C83E2B] shrink-0 cursor-pointer" />
            <div class="ing-content flex-1 min-w-0">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-center gap-2 flex-wrap">
                  <strong class="ing-title text-sm text-[#231914] font-bold">${escapeHtml(scaleEmbeddedQuantitiesInName(item.name, state.servings))}</strong>
                  <span class="text-[10px] font-extrabold px-2 py-0.5 rounded-full ${badgeClass}">${escapeHtml(item.badge)}</span>
                </div>
                <span class="ing-qty text-sm font-extrabold text-[#C83E2B] shrink-0">${escapeHtml(qtyText)}</span>
              </div>
              <p class="ing-note text-xs text-[#6E6158] mt-1 leading-relaxed">${escapeHtml(item.note)}</p>
            </div>
          </label>
        `;
      }).join('');

      return `
        <div class="bg-white rounded-3xl border border-[#E8DFD1] shadow-sm overflow-hidden">
          <div class="px-5 py-3.5 bg-[#FAF7F2] border-b border-[#E8DFD1] flex items-center gap-2">
            <i data-lucide="${group.icon}" class="w-4 h-4 text-[#C83E2B]"></i>
            <h4 class="text-xs font-extrabold uppercase tracking-wider text-[#5A4E45]">${group.group}</h4>
          </div>
          <div class="divide-y divide-[#F3EDE3] p-1.5">${rowsHtml}</div>
        </div>
      `;
    }).join('');

    document.getElementById('prep-counter').textContent = checkedCount + '/' + totalItems + ' đã xong';
    document.getElementById('tab-badge-ing').textContent = checkedCount + '/' + totalItems;
    const pct = totalItems > 0 ? Math.round((checkedCount / totalItems) * 100) : 0;
    document.getElementById('prep-progress-bar').style.width = pct + '%';

    // V7.1 Render Deep Tips (Prep, Pairing & Reheating)
    const deepTips = getRecipeDeepTips(recipe);
    const deepPrepEl = document.getElementById('recipe-deep-prep');
    const deepPairEl = document.getElementById('recipe-deep-pairing');
    const deepStoreEl = document.getElementById('recipe-deep-storage');
    if (deepPrepEl) deepPrepEl.textContent = deepTips.prep;
    if (deepPairEl) deepPairEl.textContent = deepTips.pairing;
    if (deepStoreEl) deepStoreEl.textContent = deepTips.storage;

    const subs = getSmartSubstitutions(recipe);
    document.getElementById('recipe-subs-list').innerHTML = subs.map(line =>
      `<li class="flex items-start gap-2"><span class="text-[#C83E2B] font-extrabold">•</span><span>${line}</span></li>`
    ).join('');

    // V5.4 Load personal note for this recipe
    const noteInput = document.getElementById('family-note-input');
    const noteSavedBadge = document.getElementById('recipe-note-saved-badge');
    const savedNote = (state.recipeNotes && state.recipeNotes[recipe.id]) || (state.notesByRecipe && state.notesByRecipe[recipe.id]) || '';
    if (noteInput) noteInput.value = savedNote;
    if (noteSavedBadge) noteSavedBadge.classList.toggle('hidden', !savedNote);
    if (typeof renderRecipeVoiceNotes === 'function') renderRecipeVoiceNotes(recipe.id);
  }

  function renderLedBar(ledCount, color, isOffHighlight) {
    const safeColor = color || '#EA580C';
    let segs = '';
    for (let i = 1; i <= 9; i++) {
      const lit = i <= ledCount;
      segs += `<div class="led-seg flex-1 h-2.5 rounded-full" style="background-color: ${lit ? safeColor : '#E5DDD0'}; opacity: ${lit ? 1 : 0.45};"></div>`;
    }
    const badge = isOffHighlight
      ? '<span class="px-2 py-0.5 rounded-md bg-[#16A34A] text-white text-[10px] font-extrabold tracking-wide">0W • TẮT BẾP</span>'
      : `<span class="text-[11px] font-extrabold text-[#5A4E45]">Mức ${ledCount}/9</span>`;
    return `<div class="flex items-center gap-1.5 mt-2"><div class="flex-1 flex items-center gap-1">${segs}</div>${badge}</div>`;
  }

  function buildQuickIngredientsHtml(recipe, darkTheme) {
    if (!recipe || !recipe.ingredientGroups) return '';
    const items = recipe.ingredientGroups.flatMap(g => g.items || []);
    const unitLabel = state.measureUnit === 'spoon' ? 'Thìa / Chén' : 'g / ml';
    const rows = items.map(item => {
      let rawVal;
      if (item.isWaterMatched) rawVal = getBoilingWaterLiters(state.servings);
      else if (item.isSpice) rawVal = item.baseQty * state.servings * getSpiceMultiplier(state.spice);
      else rawVal = item.baseQty * state.servings;
      const qtyText = formatIngredientAmount(rawVal, item.unit, item.name);
      if (darkTheme) {
        return `<li class="flex items-baseline justify-between gap-3 py-1.5 border-b border-white/10 last:border-0 text-xs sm:text-sm">
          <span class="text-white/90">${escapeHtml(scaleEmbeddedQuantitiesInName(item.name, state.servings))}</span>
          <span class="font-bold text-[#FBBF24] whitespace-nowrap shrink-0">${escapeHtml(qtyText)}</span>
        </li>`;
      }
      return `<li class="flex items-baseline justify-between gap-3 py-1.5 border-b border-[#F3EDE3] last:border-0 text-xs sm:text-sm">
        <span class="text-[#231914] font-medium">${escapeHtml(scaleEmbeddedQuantitiesInName(item.name, state.servings))}</span>
        <span class="font-bold text-[#C83E2B] whitespace-nowrap shrink-0">${escapeHtml(qtyText)}</span>
      </li>`;
    }).join('');
    return { unitLabel, count: items.length, rows };
  }

  function renderSteps(recipe) {
    const steps = recipe.buildSteps(state.servings, state.spice);
    renderRecipeProgress(recipe, steps.length);

    const compMap = getCompletedMap(recipe.id);
    const activeStepId = getActiveStep(recipe.id);
    document.getElementById('stepper-heading').textContent = 'Thứ tự ' + steps.length + ' bước (1 nồi • 1 bếp)';
    const noteBanner = document.getElementById('steps-personal-note-banner');
    const noteBannerText = document.getElementById('steps-personal-note-text');
    const rawStepNote = (state.recipeNotes && state.recipeNotes[recipe.id]) || (state.notesByRecipe && state.notesByRecipe[recipe.id]) || '';
    const savedStepNote = String(rawStepNote).trim();
    if (noteBanner && noteBannerText) {
      noteBannerText.textContent = savedStepNote;
      noteBanner.classList.toggle('hidden', !savedStepNote);
    }
    const qiWrap = document.getElementById('steps-quick-ingredients-wrap');
    if (qiWrap) {
      const qi = buildQuickIngredientsHtml(recipe, false);
      qiWrap.innerHTML = qi ? `
        <details class="group bg-white rounded-2xl border border-[#EAE2D6] px-4 py-3 shadow-[0_1px_3px_rgba(35,25,20,0.03)]">
          <summary class="list-none cursor-pointer flex items-center justify-between gap-2 text-xs sm:text-sm font-bold text-[#231914] select-none">
            <span class="inline-flex items-center gap-2">
              <i data-lucide="list-checks" class="w-4 h-4 text-[#C83E2B]"></i>
              <span>Xem nhanh nguyên liệu (${qi.count} mục · ${state.servings} phần · ${qi.unitLabel})</span>
            </span>
            <i data-lucide="chevron-down" class="w-4 h-4 text-[#9A8E85] transition-transform group-open:rotate-180"></i>
          </summary>
          <ul class="mt-3 pt-2 border-t border-[#F3EDE3] grid grid-cols-1 sm:grid-cols-2 gap-x-6">${qi.rows}</ul>
        </details>
      ` : '';
    }
    document.getElementById('focus-mode-toggle').checked = state.focusMode;

    const pillsEl = document.getElementById('step-pills');
    pillsEl.style.gridTemplateColumns = 'repeat(' + steps.length + ', minmax(0, 1fr))';
    pillsEl.innerHTML = steps.map(s => {
      const done = !!compMap[s.id];
      const active = activeStepId === s.id;
      let cls = 'bg-[#FAF7F2] border-[#E8DFD1] text-[#6E6158] hover:bg-[#EFE8DC]';
      if (active) cls = 'bg-[#C83E2B] border-[#C83E2B] text-white shadow-sm';
      else if (done) cls = 'bg-[#DCFCE7] border-[#86EFAC] text-[#15803D]';
      return `
        <button type="button" data-jump-step="${s.id}" class="py-2 px-1 rounded-xl border text-center transition flex flex-col items-center justify-center gap-0.5 ${cls}">
          <span class="text-xs font-extrabold leading-none">${done ? '✓' : s.id}</span>
          <span class="text-[10px] font-semibold truncate max-w-full hidden sm:block">${s.shortName}</span>
        </button>
      `;
    }).join('');

    const visibleSteps = state.focusMode
      ? steps.filter(s => s.id === (activeStepId || 1))
      : steps;

    document.getElementById('steps-container').innerHTML = visibleSteps.map(s => {
      const done = !!compMap[s.id];
      const active = state.focusMode || activeStepId === s.id;
      const calHeat = calibrateHeat(s.heat);
      const heatText = calHeat[state.unit] || calHeat.level || '0W (Tắt)';

      const timersHtml = s.timers.length ? `
        <div class="flex flex-wrap items-center gap-2 pt-1">
          ${s.timers.map((t, tIdx) => `
            <button type="button" data-start-timer="${escapeHtml(t.id || (recipe.id + '_s' + s.id + '_' + tIdx))}" data-timer-label="${escapeHtml(recipe.shortTitle + ': ' + t.label)}" data-timer-sec="${t.seconds}" class="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#231914] hover:bg-[#3A2D24] active:scale-[0.98] text-white text-xs font-bold transition shadow-sm">
              <i data-lucide="timer" class="w-4 h-4 text-[#E8961E]"></i>
              <span>Hẹn giờ: ${escapeHtml(t.label)}</span>
            </button>
          `).join('')}
        </div>
      ` : '';

      const prevBtn = s.id > 1
        ? `<button type="button" data-jump-step="${s.id - 1}" class="px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E8DFD1] text-xs font-bold text-[#5A4E45] hover:bg-[#EFE8DC] transition">← Bước ${s.id - 1}</button>`
        : '<div></div>';
      const nextBtn = s.id < steps.length
        ? `<button type="button" data-complete-next="${s.id}" class="px-4 py-2.5 rounded-xl bg-[#C83E2B] hover:bg-[#A52F1E] active:scale-[0.98] text-white text-xs font-extrabold transition shadow-sm">Xong bước ${s.id} → Bước ${s.id + 1}</button>`
        : `<button type="button" data-complete-next="${s.id}" class="px-4 py-2.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] active:scale-[0.98] text-white text-xs font-extrabold transition shadow-sm">Hoàn thành món ăn!</button>`;

      return `
        <article id="step-card-${s.id}" class="step-card bg-white rounded-3xl border-2 ${active ? 'active-step' : done ? 'completed-step' : 'border-[#E8DFD1]'} overflow-hidden">
          <div class="p-4 sm:p-5 flex items-start justify-between gap-3 cursor-pointer" data-focus-step="${s.id}">
            <div class="flex items-start gap-3.5 min-w-0">
              <button type="button" data-toggle-step="${s.id}" class="mt-0.5 w-9 h-9 rounded-full border-2 flex items-center justify-center shrink-0 font-extrabold text-xs transition ${done ? 'bg-[#16A34A] border-[#16A34A] text-white' : active ? 'border-[#C83E2B] text-[#C83E2B] bg-[#FFF2EE]' : 'border-[#D6CCC0] text-[#6E6158]'}" aria-label="Đánh dấu hoàn thành bước ${s.id}">
                ${done ? '✓' : s.id}
              </button>
              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-2">
                  <h3 class="text-sm sm:text-base font-extrabold text-[#231914] ${done && !active ? 'line-through opacity-70' : ''}">${s.title}</h3>
                  <span class="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#FAF7F2] border border-[#E8DFD1] text-[#6E6158]">${s.durationLabel}</span>
                </div>
                <div class="mt-2 flex flex-wrap items-center gap-2">
                  <span class="inline-flex items-center gap-1.5 text-xs font-extrabold px-2.5 py-1 rounded-lg ${s.heat.isOffHighlight ? 'bg-[#ECFDF5] text-[#15803D]' : 'bg-[#FFF2EE] text-[#C83E2B]'}">
                    <i data-lucide="flame" class="w-3.5 h-3.5"></i>
                    <span>${getFriendlyHeatLabel(calHeat)}</span>
                    <span class="font-semibold opacity-80">· ${heatText}</span>
                  </span>
                </div>
              </div>
            </div>
            ${state.focusMode ? '' : `<i data-lucide="${active ? 'chevron-up' : 'chevron-down'}" class="w-5 h-5 text-[#9A8E85] shrink-0 mt-1"></i>`}
          </div>

          ${active ? `
            <div class="px-4 sm:px-5 pb-5 pt-2 border-t border-[#F3EDE3] space-y-4">
              <div class="bg-[#FAF7F2] rounded-2xl p-3.5 border border-[#EAE2D6]">
                <div class="flex flex-wrap items-center justify-between gap-1 text-xs sm:text-sm">
                  <span class="font-extrabold ${s.heat.isOffHighlight ? 'text-[#15803D]' : 'text-[#231914]'}">${getFriendlyHeatLabel(calHeat)} <span class="font-medium text-[#6E6158]">(${s.heat.tag})</span></span>
                  <span class="font-bold ${s.heat.isOffHighlight ? 'text-[#15803D]' : 'text-[#C83E2B]'} tabular-nums">${heatText}</span>
                </div>
                ${renderLedBar(calHeat.ledCount, calHeat.color, calHeat.isOffHighlight)}
              </div>

              <ul class="space-y-3 text-[15px] sm:text-base text-[#231914] leading-relaxed">
                ${s.instructions.map(line => `
                  <li class="flex items-start gap-2.5">
                    <span class="w-2 h-2 rounded-full bg-[#C83E2B] mt-2 shrink-0"></span>
                    <span>${line}</span>
                  </li>
                `).join('')}
              </ul>

              ${timersHtml}

              <!-- V5.2 Clean Cookbook Sensory Cue (Single calm editorial line, zero rainbow boxes) -->
              <div class="border-l-[3px] border-[#C83E2B] pl-3.5 py-0.5">
                <p class="text-xs sm:text-sm text-[#4A3F37] leading-relaxed"><strong class="text-[#231914] not-italic">Đạt chuẩn khi:</strong> <span class="italic">${getStepSensoryCue(s, recipe)}</span></p>
              </div>

              <!-- V5.2 Collapsible Extra Notes (Pot tip + 1-pot note + parallel prep tucked neatly) -->
              <details class="group rounded-2xl bg-[#FAF7F2] border border-[#EAE2D6] px-3.5 py-2.5">
                <summary class="list-none cursor-pointer flex items-center justify-between gap-2 text-xs font-bold text-[#5A4E45] hover:text-[#231914] select-none">
                  <span>Mẹo ${state.potType === 'stainless' ? 'nồi inox 3 đáy' : 'chảo chống dính'} &amp; lưu ý nhỏ cho bước này</span>
                  <i data-lucide="chevron-down" class="w-4 h-4 text-[#9A8E85] transition-transform group-open:rotate-180 shrink-0"></i>
                </summary>
                <div class="mt-2.5 pt-2.5 border-t border-[#EAE2D6] space-y-2 text-xs text-[#5A4E45] leading-relaxed">
                  <p><strong class="text-[#231914]">Lưu ý 1 nồi:</strong> ${s.warning}</p>
                  <p><strong class="text-[#231914]">Mẹo ${state.potType === 'stainless' ? 'Inox 3 đáy' : 'Chống dính'}:</strong> ${getStepPotTip(s, state.potType, recipe).replace(/^(Inox 3 đáy|Chống dính)[^:]*:\s*/, '')}</p>
                  ${(() => {
                    const prepHint = getParallelPrepHint(recipe, s);
                    return prepHint ? `<p><strong class="text-[#15803D]">Tranh thủ lúc chờ:</strong> ${prepHint}</p>` : '';
                  })()}
                </div>
              </details>

              <div class="flex items-center justify-between gap-2 pt-2">
                ${prevBtn}
                ${nextBtn}
              </div>
            </div>
          ` : ''}
        </article>
      `;
    }).join('');
  }

  function getEffectiveInductionRows(recipe) {
    if (recipe && Array.isArray(recipe.inductionRows) && recipe.inductionRows.length > 0) {
      return recipe.inductionRows;
    }
    const steps = (recipe && typeof recipe.buildSteps === 'function')
      ? recipe.buildSteps(state.servings || 2, state.spice || 'medium')
      : [];
    return steps.map((st, idx) => {
      const h = normalizeStepHeat(st.heat);
      const led = Number(h.ledCount) || 0;
      return {
        stage: `${idx + 1}. ${st.shortName || st.title}`,
        intensity: h.isOffHighlight ? 0 : Math.round((led / 9) * 100),
        color: h.color || '#EA580C',
        level: h.level || 'Mức 5',
        watt: h.watt || '1000W',
        temp: h.temp || '150°C',
        tip: h.tag || st.durationLabel || 'Theo dõi trực tiếp đáy nồi'
      };
    });
  }

  function renderInductionTable(recipe) {
    const calRows = getEffectiveInductionRows(recipe).map(calibrateInductionRow);
    document.getElementById('induction-cards-mobile').innerHTML = calRows.map(row => `
      <div class="p-4 space-y-2.5">
        <div class="flex items-start justify-between gap-2">
          <h4 class="text-sm font-extrabold text-[#231914]">${escapeHtml(row.stage)}</h4>
          <span class="shrink-0 px-2.5 py-1 rounded-lg bg-[#FFF2EE] text-[#C83E2B] text-xs font-extrabold">${row[state.unit]}</span>
        </div>
        <div class="h-2 bg-[#EFE8DC] rounded-full overflow-hidden">
          <div class="h-full rounded-full" style="width: ${Math.max(row.intensity, 6)}%; background-color: ${row.color};"></div>
        </div>
        <div class="grid grid-cols-3 gap-1.5 text-[11px] pt-0.5">
          <div class="rounded-lg px-2 py-1 ${state.unit === 'level' ? 'bg-[#FFF2EE] text-[#C83E2B] font-extrabold' : 'bg-[#FAF7F2] text-[#5A4E45]'}">Số: ${row.level}</div>
          <div class="rounded-lg px-2 py-1 ${state.unit === 'watt' ? 'bg-[#FFF2EE] text-[#C83E2B] font-extrabold' : 'bg-[#FAF7F2] text-[#5A4E45]'}">${row.watt}</div>
          <div class="rounded-lg px-2 py-1 ${state.unit === 'temp' ? 'bg-[#FFF2EE] text-[#C83E2B] font-extrabold' : 'bg-[#FAF7F2] text-[#5A4E45]'}">${row.temp}</div>
        </div>
        <p class="text-xs text-[#6E6158]">${escapeHtml(row.tip)}</p>
      </div>
    `).join('');

    document.getElementById('induction-table-body').innerHTML = calRows.map(row => {
      const hl = (u) => state.unit === u ? 'bg-[#FFF2EE] font-extrabold text-[#C83E2B]' : 'text-[#231914] font-semibold';
      return `
        <tr class="hover:bg-[#FAF7F2] transition">
          <td class="py-3.5 px-4 font-bold text-[#231914] whitespace-nowrap">${escapeHtml(row.stage)}</td>
          <td class="py-3.5 px-3 w-28">
            <div class="h-2 bg-[#EFE8DC] rounded-full overflow-hidden">
              <div class="h-full rounded-full" style="width: ${Math.max(row.intensity, 6)}%; background-color: ${row.color};"></div>
            </div>
          </td>
          <td class="py-3.5 px-3 whitespace-nowrap ${hl('level')}">${row.level}</td>
          <td class="py-3.5 px-3 whitespace-nowrap ${hl('watt')}">${row.watt}</td>
          <td class="py-3.5 px-3 whitespace-nowrap ${hl('temp')}">${row.temp}</td>
          <td class="py-3.5 px-4 text-xs text-[#6E6158]">${escapeHtml(row.tip)}</td>
        </tr>
      `;
    }).join('');
  }

  function renderRescue(recipe) {
    const cases = getRecipeRescueCases(recipe);
    const activeId = getActiveRescue(recipe);
    const catLabel = CATEGORY_RESCUE_LABELS[recipe.category] || 'Món 1 nồi';
    const rescueHeaderEl = document.getElementById('rescue-category-badge');
    if (rescueHeaderEl) {
      rescueHeaderEl.textContent = 'Bộ cứu món chuyên sâu: ' + catLabel;
    }
    document.getElementById('rescue-selector').innerHTML = cases.map(c => {
      const active = c.id === activeId;
      return `
        <button type="button" data-rescue-id="${c.id}" class="p-3.5 rounded-2xl border text-left transition flex items-center gap-2 ${active ? 'bg-[#C83E2B] border-[#C83E2B] text-white shadow-sm' : 'bg-[#FAF7F2] border-[#E8DFD1] text-[#231914] hover:bg-[#EFE8DC]'}">
          <i data-lucide="${c.icon}" class="w-4 h-4 shrink-0"></i>
          <span class="text-xs font-extrabold leading-tight">${c.label}</span>
        </button>
      `;
    }).join('');

    const current = cases.find(c => c.id === activeId) || cases[0];
    document.getElementById('rescue-detail').innerHTML = `
      <div>
        <span class="text-[11px] font-extrabold uppercase tracking-wider text-[#C83E2B]">Nguyên nhân thường gặp</span>
        <p class="text-sm text-[#231914] mt-1 font-semibold">${current.cause}</p>
      </div>
      <div class="space-y-2.5">
        <span class="text-[11px] font-extrabold uppercase tracking-wider text-[#15803D]">Cách xử lý ngay trong 30 giây</span>
        <ul class="space-y-2.5 text-sm text-[#2E241E] leading-relaxed">
          ${current.fixes.map(f => `
            <li class="flex items-start gap-2.5 bg-white p-3.5 rounded-xl border border-[#E8DFD1]">
              <i data-lucide="check-circle-2" class="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5"></i>
              <span>${f}</span>
            </li>
          `).join('')}
        </ul>
      </div>
      <div class="rounded-xl bg-[#FEF2F2] border border-[#FECACA] p-3.5 flex items-start gap-2.5">
        <i data-lucide="x-circle" class="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5"></i>
        <p class="text-xs text-[#991B1B] leading-relaxed"><strong>Tránh làm:</strong> ${current.dont}</p>
      </div>
    `;
  }

  function canonicalizeShoppingName(rawName) {
    const clean = String(rawName || '')
      .replace(/\s*\([^)]*\)/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    const low = clean.toLowerCase();
    const rules = [
      // Gia vị & rau thơm cơ bản
      [/^nước mắm(\s+(ngon|cốt|nhỉ))?$/i, 'nước mắm', 'Nước mắm'],
      [/^nước tương(\s+(ngon|đậm đặc))?$/i, 'nước tương', 'Nước tương'],
      [/^dầu hào$/i, 'dầu hào', 'Dầu hào'],
      [/^dầu hào chay$/i, 'dầu hào chay', 'Dầu hào chay'],
      [/^dầu ăn(\s+thực vật)?$/i, 'dầu ăn', 'Dầu ăn'],
      [/^dầu mè(\s+thơm)?$/i, 'dầu mè', 'Dầu mè'],
      [/^đường(\s+(cát|cát trắng|trắng))?$/i, 'đường cát', 'Đường cát'],
      [/^muối(\s+(tinh|ăn|trắng))?$/i, 'muối tinh', 'Muối tinh'],
      [/^(tiêu|tiêu đen|tiêu xay|tiêu đen xay|hạt tiêu xay)$/i, 'tiêu đen xay', 'Tiêu đen xay'],
      [/^hạt nêm(\s+dịu)?$/i, 'hạt nêm', 'Hạt nêm'],
      [/^hạt nêm chay$/i, 'hạt nêm chay', 'Hạt nêm chay'],
      [/^tỏi(\s+(tươi|băm|băm nhỏ|băm nhuyễn|đập dập|thái lát|thái lát mỏng|lát))?$/i, 'tỏi tươi', 'Tỏi tươi'],
      [/^hành tím(\s+(băm|băm nhỏ|thái lát|cắt lát|tươi|nguyên củ))?$/i, 'hành tím', 'Hành tím'],
      [/^hành lá(\s+(cắt nhỏ|cắt khúc.*|chẻ sợi|băm|thái nhỏ))?$/i, 'hành lá', 'Hành lá'],
      [/^gừng(\s+(tươi|thái sợi|đập dập|băm|lát|thái lát).*)?$/i, 'gừng tươi', 'Gừng tươi'],
      [/^ớt(\s+(tươi|lát|thái lát|cắt lát|đỏ|hiểm|sừng|chỉ|băm).*)?$/i, 'ớt tươi', 'Ớt tươi'],
      [/^lá dứa(\s+thắt nút)?$/i, 'lá dứa', 'Lá dứa'],
      [/^(ngò rí|rau mùi)(\s+(cắt nhỏ|thái nhỏ))?$/i, 'ngò rí', 'Ngò rí (rau mùi)'],
      [/^mè(\s+(trắng|rang|trắng rang|giã).*)?$/i, 'mè trắng rang', 'Mè trắng rang'],
      // Đạm chính & Trứng (V15.3.1: gộp thông minh khi chọn Combo 3 món / Thực đơn tuần)
      [/^thịt ba chỉ(\s+(heo|cắt|thái).*)?$/i, 'thịt ba chỉ', 'Thịt ba chỉ'],
      [/^ức gà(\s+(phi lê|cắt|thái).*)?$/i, 'ức gà phi lê', 'Ức gà phi lê'],
      [/^thịt đùi gà(\s+(lọc xương|cắt|thái).*)?$/i, 'thịt đùi gà lọc xương', 'Thịt đùi gà lọc xương'],
      [/^thịt heo(\s+nạc vai)?\s+bằm(\s+nhuyễn)?$/i, 'thịt heo bằm', 'Thịt heo bằm'],
      [/^thịt bò(\s+(thăn|vai|mềm|thái|cắt).*)?$/i, 'thịt bò tươi', 'Thịt bò tươi'],
      [/^tôm(\s+(tươi|sú|thẻ|đất))?(\s+(tươi|bóc vỏ|cắt râu|rút chỉ).*)?$/i, 'tôm tươi', 'Tôm tươi'],
      [/^trứng gà(\s+(tươi|đánh tan|ốp la.*|luộc.*))?$/i, 'trứng gà', 'Trứng gà'],
      [/^trứng cút(\s+(đã luộc|luộc).*)?$/i, 'trứng cút', 'Trứng cút'],
      // Đậu hũ & Rau củ dùng chung phổ biến
      [/^đậu hũ non(\s+(cắt|thái).*)?$/i, 'đậu hũ non', 'Đậu hũ non'],
      [/^đậu hũ chiên(\s+(sẵn|cắt|thái).*)?$/i, 'đậu hũ chiên', 'Đậu hũ chiên'],
      [/^đậu hũ trắng(\s+(chắc|mềm|cứng|cắt|thái).*)?$/i, 'đậu hũ trắng', 'Đậu hũ trắng'],
      [/^cà chua(\s+(chín|đỏ|bổ|thái|cắt|băm).*)?$/i, 'cà chua chín', 'Cà chua chín'],
      [/^bông cải xanh(\s+(tách|cắt).*)?$/i, 'bông cải xanh', 'Bông cải xanh'],
      [/^hành tây(\s+(bổ|thái|cắt).*)?$/i, 'hành tây', 'Hành tây'],
      [/^cà rốt(\s+(gọt vỏ|cắt|thái).*)?$/i, 'cà rốt', 'Cà rốt'],
      [/^khoai tây(\s+(gọt vỏ|cắt|thái).*)?$/i, 'khoai tây', 'Khoai tây'],
      [/^bí đỏ(\s+(gọt vỏ|cắt|thái).*)?$/i, 'bí đỏ', 'Bí đỏ'],
      [/^cải thìa(\s+(cắt|rửa|chẻ).*)?$/i, 'cải thìa', 'Cải thìa'],
      [/^cải thảo(\s+(cắt|rửa).*)?$/i, 'cải thảo', 'Cải thảo'],
      [/^cải ngọt(\s+(cắt|rửa).*)?$/i, 'cải ngọt', 'Cải ngọt'],
      [/^cải bó xôi(\s+(rửa|băm|cắt).*)?$/i, 'cải bó xôi', 'Cải bó xôi'],
    ];
    for (const [re, keyName, displayName] of rules) {
      if (re.test(low)) return { canonicalName: keyName, displayName };
    }
    return { canonicalName: low, displayName: clean || rawName };
  }

  function buildAggregatedShopping() {
    const cartIds = Object.keys(state.shoppingCart || {});
    const map = {};
    cartIds.forEach(rid => {
      const recipe = getAllRecipes().find(r => r.id === rid);
      if (!recipe) return;
      const srv = state.shoppingCart[rid] || 1;
      recipe.ingredientGroups.forEach(g => {
        g.items.forEach(item => {
          let qty;
          if (item.isWaterMatched) qty = getBoilingWaterLiters(srv);
          else if (item.isSpice) qty = item.baseQty * srv * getSpiceMultiplier(state.spice);
          else qty = item.baseQty * srv;

          const rawNameLow = String(item.name || '').toLowerCase().trim();
          // Bỏ qua nước lọc/nước luộc thông thường khỏi danh sách cần mua
          if (/^(nước(\s*\([^)]*\))?$|nước lọc\b|nước ấm\b|nước sôi\b|nước lạnh\b|nước luộc\b)/.test(rawNameLow) && !/\+/.test(rawNameLow)) {
            return;
          }
          const normInfo = canonicalizeShoppingName(item.name);
          const canonicalName = normInfo.canonicalName;
          const displayName = normInfo.displayName;
          const normUnit = String(item.unit || '').toLowerCase().trim();
          // Gộp thông minh muỗng canh/cà phê (1 mc = 3 mcp), ml/lít (1 lít = 1000 ml), g/kg (1 kg = 1000 g)
          const isSpoon = normUnit === 'muỗng canh' || normUnit === 'muỗng cà phê';
          const isLiquid = normUnit === 'ml' || normUnit === 'lít' || normUnit === 'l';
          const isWeight = normUnit === 'g' || normUnit === 'kg';
          const unitBucket = isSpoon ? '__spoon__' : (isLiquid ? '__ml__' : (isWeight ? '__g__' : normUnit));
          const addQty = isSpoon
            ? (normUnit === 'muỗng canh' ? qty * 3 : qty)
            : (isLiquid ? ((normUnit === 'lít' || normUnit === 'l') ? qty * 1000 : qty)
              : (isWeight ? (normUnit === 'kg' ? qty * 1000 : qty) : qty));
          const key = canonicalName + '||' + unitBucket;
          if (!map[key]) {
            const pantryIds = inferPantryIdsFromText(item.name, item.id);
            map[key] = {
              key,
              id: item.id,
              name: displayName,
              unit: isSpoon ? 'muỗng cà phê' : (isLiquid ? 'ml' : (isWeight ? 'g' : item.unit)),
              _isSpoon: isSpoon,
              _isLiquid: isLiquid,
              _isWeight: isWeight,
              totalQty: 0,
              totalServings: 0,
              dishes: [],
              pantryIds,
              inPantry: pantryIds.some(pid => state.pantry.includes(pid)),
              isSpiceOrOil: ['chili', 'oil', 'garlic', 'butter', 'salt', 'pepper'].includes(item.id) || /^(dầu ăn|dầu mè|dầu hào|muối|đường|tiêu|hạt nêm|nước mắm|nước tương|tỏi|hành tím|gừng|ớt tươi)/.test(canonicalName)
            };
          }
          map[key].totalQty += addQty;
          map[key].totalServings += srv;
          if (!map[key].dishes.includes(recipe.shortTitle)) {
            map[key].dishes.push(recipe.shortTitle);
          }
        });
      });
    });
    return Object.values(map).map(entry => {
      if (entry._isSpoon) {
        if (entry.totalQty >= 3) {
          entry.totalQty = Math.round((entry.totalQty / 3) * 4) / 4; // làm tròn 1/4 muỗng canh
          entry.unit = 'muỗng canh';
        } else {
          entry.totalQty = Math.round(entry.totalQty * 4) / 4;
          entry.unit = 'muỗng cà phê';
        }
      } else if (entry._isLiquid && entry.totalQty >= 1000) {
        entry.totalQty = Math.round((entry.totalQty / 1000) * 100) / 100;
        entry.unit = 'lít';
      } else if (entry._isWeight && entry.totalQty >= 1000) {
        entry.totalQty = Math.round((entry.totalQty / 1000) * 100) / 100;
        entry.unit = 'kg';
      } else {
        entry.totalQty = Math.round(entry.totalQty * 100) / 100;
      }
      delete entry._isSpoon;
      delete entry._isLiquid;
      delete entry._isWeight;
      return entry;
    });
  }

  function renderShopping() {
    const allRecs = getAllRecipes();
    const validRecMap = new Map(allRecs.map(x => [x.id, x]));
    const cartIds = Object.keys(state.shoppingCart || {}).filter(rid => validRecMap.has(rid));
    const totalBudget = cartIds.reduce((sum, rid) => {
      const r = validRecMap.get(rid);
      return sum + getSafeCostVnd(r) * (state.shoppingCart[rid] || 1);
    }, 0);
    document.getElementById('shopping-summary-pill').textContent = cartIds.length > 0
      ? `${cartIds.length} món • ~${formatVnd(totalBudget)}`
      : '0 món đã chọn';
    document.getElementById('shopping-hide-pantry').checked = !!state.shoppingHidePantry;
    const hideBoughtEl = document.getElementById('shopping-hide-bought');
    if (hideBoughtEl) hideBoughtEl.checked = !!state.shoppingHideBought;

    // V5.3 Render Extra Market Items
    const extraListEl = document.getElementById('shopping-extra-list');
    const extras = Array.isArray(state.extraShoppingItems) ? state.extraShoppingItems : [];
    if (extraListEl) {
      if (extras.length === 0) {
        extraListEl.innerHTML = '';
      } else {
        extraListEl.innerHTML = extras.map(ex => `
          <div class="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl bg-[#FAF7F2] border border-[#EAE2D6]">
            <label class="flex items-center gap-3 flex-1 cursor-pointer min-w-0">
              <input type="checkbox" data-extra-toggle="${escapeHtml(ex.id)}" ${ex.bought ? 'checked' : ''} class="w-5 h-5 rounded accent-[#16A34A] cursor-pointer shrink-0" />
              <span class="text-sm font-semibold truncate ${ex.bought ? 'line-through text-[#9A8E85]' : 'text-[#231914]'}">${escapeHtml(ex.text)}</span>
            </label>
            <button type="button" data-extra-remove="${escapeHtml(ex.id)}" class="p-1 text-[#9A8E85] hover:text-[#C83E2B] shrink-0" aria-label="Xóa mục">
              <i data-lucide="x" class="w-4 h-4"></i>
            </button>
          </div>
        `).join('');
      }
    }

    const recList = document.getElementById('shopping-recipes-list');
    const listSec = document.getElementById('shopping-list-section');

    if (cartIds.length === 0) {
      listSec.classList.add('hidden');
      recList.innerHTML = `
        <div class="rounded-2xl bg-[#FAF7F2] border border-dashed border-[#D8C9B5] p-6 text-center space-y-3">
          <p class="text-sm font-extrabold text-[#231914]">Giỏ đi chợ đang trống</p>
          <p class="text-xs text-[#6E6158]">Bấm nút <strong>"+ Giỏ"</strong> trên 2–3 món bạn dự định nấu trong tuần, app sẽ tự gộp tổng nguyên liệu cho bạn.</p>
          <button type="button" id="shopping-empty-go-hub" class="px-4 py-2.5 rounded-xl bg-[#C83E2B] text-white text-xs font-extrabold hover:bg-[#A52F1E] transition">Chọn món từ thư viện</button>
        </div>
      `;
      return;
    }

    listSec.classList.remove('hidden');
    recList.innerHTML = cartIds.map(rid => {
      const r = validRecMap.get(rid);
      if (!r) return '';
      const srv = state.shoppingCart[rid] || 1;
      const safeRid = escapeHtml(rid);
      return `
        <div class="flex items-center justify-between gap-3 p-3 rounded-2xl bg-[#FAF7F2] border border-[#E8DFD1]">
          <div class="flex items-center gap-3 min-w-0">
            <img src="${escapeHtml(safeImageUrl(r.image))}" alt="${escapeHtml(r.shortTitle)}" class="w-12 h-12 rounded-xl object-cover shrink-0" />
            <div class="min-w-0">
              <p class="text-sm font-extrabold text-[#231914] truncate">${escapeHtml(r.shortTitle)}</p>
              <p class="text-[11px] text-[#6E6158]">${r.timeMin} phút • ${escapeHtml(r.flavor)}</p>
            </div>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <button type="button" data-cart-dec="${safeRid}" class="w-8 h-8 rounded-lg bg-white border border-[#E8DFD1] font-extrabold text-sm hover:bg-[#EFE8DC]">−</button>
            <span class="text-xs font-extrabold w-12 text-center text-[#C83E2B]">${srv} phần</span>
            <button type="button" data-cart-inc="${safeRid}" class="w-8 h-8 rounded-lg bg-white border border-[#E8DFD1] font-extrabold text-sm hover:bg-[#EFE8DC]">+</button>
            <button type="button" data-cart-remove="${safeRid}" class="w-8 h-8 rounded-lg text-[#9A8E85] hover:text-[#C83E2B] hover:bg-[#FFF2EE] flex items-center justify-center" aria-label="Xóa món">
              <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
          </div>
        </div>
      `;
    }).join('');

    const allAggItems = buildAggregatedShopping();
    const inPantryCount = allAggItems.filter(it => it.inPantry).length;
    const hidePantryLbl = document.getElementById('shopping-hide-pantry-label');
    if (hidePantryLbl) {
      hidePantryLbl.textContent = inPantryCount > 0
        ? `Chỉ mua đồ còn thiếu (ẩn ${inPantryCount} đồ sẵn)`
        : 'Chỉ mua đồ còn thiếu';
    }

    // V8.2 Restock Fridge Button: collect pantryIds from bought recipe items + bought extra items
    const restockIds = new Set();
    allAggItems.forEach(it => {
      if (state.shoppingBought[it.key] && Array.isArray(it.pantryIds)) {
        it.pantryIds.forEach(pid => {
          if (!state.pantry.includes(pid) || (state.expiringPantry || []).includes(pid)) {
            restockIds.add(pid);
          }
        });
      }
    });
    extras.forEach(ex => {
      if (ex.bought) {
        inferPantryIdsFromText(ex.text).forEach(pid => {
          if (!state.pantry.includes(pid) || (state.expiringPantry || []).includes(pid)) {
            restockIds.add(pid);
          }
        });
      }
    });
    const restockBtn = document.getElementById('shopping-restock-fridge-btn');
    const restockLbl = document.getElementById('shopping-restock-fridge-label');
    if (restockBtn && restockLbl) {
      if (restockIds.size > 0) {
        restockBtn.classList.remove('hidden');
        restockLbl.textContent = `Cất ${restockIds.size} đồ đã mua vào Tủ lạnh`;
      } else {
        restockBtn.classList.add('hidden');
      }
    }

    let items = allAggItems;
    if (state.shoppingHidePantry) {
      items = items.filter(it => !it.inPantry);
    }

    const totalItemsCount = items.length;
    const boughtCount = items.filter(it => state.shoppingBought[it.key]).length;
    const pctBought = totalItemsCount > 0 ? Math.round((boughtCount / totalItemsCount) * 100) : 0;
    document.getElementById('shopping-bought-counter').textContent = totalItemsCount > 0
      ? `Đã mua ${boughtCount}/${totalItemsCount} món (${pctBought}%)`
      : '0/0 mục đã mua';
    const progBar = document.getElementById('shopping-progress-bar');
    if (progBar) progBar.style.width = pctBought + '%';

    if (state.shoppingHideBought) {
      items = items.filter(it => !state.shoppingBought[it.key]);
    }

    const container = document.getElementById('shopping-items-container');
    if (items.length === 0) {
      container.innerHTML = state.shoppingHideBought && totalItemsCount > 0
        ? `<p class="text-sm text-[#15803D] font-bold bg-[#F0FDF4] border border-[#BBF7D0] rounded-2xl p-4">Tuyệt vời! Bạn đã mua đủ toàn bộ ${totalItemsCount} món rồi.</p>`
        : `<p class="text-sm text-[#15803D] font-bold bg-[#F0FDF4] border border-[#BBF7D0] rounded-2xl p-4">Tuyệt vời! Bạn đã có sẵn toàn bộ nguyên liệu trong tủ lạnh rồi.</p>`;
      return;
    }

    const renderGroup = (title, arr) => {
      if (arr.length === 0) return '';
      return `
        <div class="space-y-2">
          <h4 class="text-[11px] font-extrabold uppercase tracking-wider text-[#6E6158] px-1">${title}</h4>
          <div class="divide-y divide-[#F3EDE3] rounded-2xl border border-[#E8DFD1] overflow-hidden">
            ${arr.map(it => {
              const checked = !!state.shoppingBought[it.key];
              return `
                <label class="check-row flex items-center gap-3.5 p-4 bg-white hover:bg-[#FAF7F2] cursor-pointer ${checked ? 'opacity-60' : ''}">
                  <input type="checkbox" data-bought-key="${escapeHtml(it.key)}" ${checked ? 'checked' : ''} class="mt-0.5 w-5 h-5 rounded-md accent-[#16A34A] shrink-0 cursor-pointer" />
                  <div class="ing-content flex-1 min-w-0">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                      <div class="flex items-center gap-2 flex-wrap">
                        <strong class="ing-title text-sm font-bold text-[#231914]">${escapeHtml(scaleEmbeddedQuantitiesInName(it.name, it.totalServings || 1))}</strong>
                        ${it.inPantry ? '<span class="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#15803D]">Có trong tủ</span>' : ''}
                      </div>
                      <span class="ing-qty text-sm font-extrabold text-[#C83E2B] shrink-0">${escapeHtml(formatQty(it.totalQty))} ${escapeHtml(it.unit)}</span>
                    </div>
                    <p class="ing-note text-[11px] text-[#6E6158] mt-0.5">Dùng cho: ${it.dishes.map(escapeHtml).join(', ')}</p>
                  </div>
                </label>
              `;
            }).join('')}
          </div>
        </div>
      `;
    };

    const byAisle = { protein: [], produce: [], pantry: [], spices: [] };
    items.forEach(it => { byAisle[classifyAisle(it)].push(it); });
    container.innerHTML = AISLE_META.map(a => renderGroup(a.title, byAisle[a.id])).join('');
  }

  function renderApp() {
    const isRecipe = state.view === 'recipe';
    const isShopping = state.view === 'shopping';
    const isPlanner = state.view === 'planner';
    document.getElementById('view-hub').classList.toggle('hidden', isRecipe || isShopping || isPlanner);
    document.getElementById('view-recipe').classList.toggle('hidden', !isRecipe);
    document.getElementById('view-shopping').classList.toggle('hidden', !isShopping);
    document.getElementById('view-planner').classList.toggle('hidden', !isPlanner);
    renderHeader();

    if (isPlanner) {
      renderPlanner();
    } else if (isShopping) {
      renderShopping();
    } else if (!isRecipe) {
      document.getElementById('hub-search-input').value = state.hubSearch;
      renderHub();
    } else {
      const recipe = getCurrentRecipe();
      renderRecipeHero(recipe);
      renderRecipeTabs();
      renderIngredients(recipe);
      renderSteps(recipe);
      renderInductionTable(recipe);
      renderRescue(recipe);
    }
    if (window.lucide) window.lucide.createIcons();
  }

  // --- EVENT LISTENERS ---
  function goHub() {
    state.view = 'hub';
    saveState();
    renderApp();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openRecipe(id) {
    state.activeRecipeId = id;
    state.view = 'recipe';
    state.tab = 'ingredients';
    saveState();
    renderApp();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  document.getElementById('brand-home-btn').addEventListener('click', goHub);
  document.getElementById('back-to-hub-btn').addEventListener('click', goHub);

  document.querySelectorAll('.unit-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.unit = btn.dataset.unit;
      saveState();
      renderApp();
      const names = { watt: 'Công suất (W)', level: 'Thang số 1–9', temp: 'Nhiệt độ (°C)' };
      showToast('Đã chuyển bếp từ sang ' + names[state.unit]);
    });
  });

  document.getElementById('wakelock-btn').addEventListener('click', toggleWakeLock);
  document.getElementById('sound-toggle-btn').addEventListener('click', () => {
    state.soundEnabled = !state.soundEnabled;
    saveState();
    renderHeader();
    if (window.lucide) window.lucide.createIcons();
    showToast(state.soundEnabled ? 'Đã bật âm báo hẹn giờ' : 'Đã tắt âm báo hẹn giờ');
  });

  document.getElementById('intro-speak-toggle-btn')?.addEventListener('click', () => {
    state.introSpeak = state.introSpeak === false;
    saveState();
    renderHeader();
    showToast(state.introSpeak ? 'Đã bật lời mở đầu khi vào Chế độ nấu' : 'Đã tắt lời mở đầu Chế độ nấu');
  });
  document.getElementById('prealert-toggle-btn')?.addEventListener('click', () => {
    state.timerPreAlerts = state.timerPreAlerts === false;
    saveState();
    renderHeader();
    showToast(state.timerPreAlerts ? 'Đã bật nhắc chuẩn bị hết hẹn giờ' : 'Đã tắt nhắc trước khi hết giờ');
  });
  document.getElementById('notif-toggle-btn')?.addEventListener('click', async () => {
    if (typeof Notification === 'undefined') {
      showToast('Trình duyệt hiện tại không hỗ trợ thông báo nền');
      return;
    }
    if (Notification.permission === 'granted') {
      showToast('Thông báo nền hẹn giờ đã được bật sẵn');
      return;
    }
    if (Notification.permission === 'denied') {
      showToast('Thông báo đang bị chặn — hãy bật lại trong cài đặt trình duyệt');
      return;
    }
    try {
      const perm = await Notification.requestPermission();
      renderHeader();
      showToast(perm === 'granted' ? 'Đã bật thông báo nền cho hẹn giờ!' : 'Chưa cấp quyền thông báo nền');
    } catch (e) {
      showToast('Không thể yêu cầu quyền thông báo lúc này');
    }
  });

  document.getElementById('timer-add-15').addEventListener('click', () => addTimerSeconds(15));
  document.getElementById('timer-pause-resume').addEventListener('click', () => togglePauseTimer());
  document.getElementById('timer-stop').addEventListener('click', () => {
    const wasAlarm = activeTimers[0] && activeTimers[0].alarming;
    stopTimer();
    showToast(wasAlarm ? 'Đã tắt chuông hẹn giờ' : 'Đã dừng hẹn giờ');
  });

  // Hub Controls
  document.getElementById('hub-search-input').addEventListener('input', (e) => {
    state.hubSearch = e.target.value;
    saveState();
    renderHub();
    if (window.lucide) window.lucide.createIcons();
  });

  document.getElementById('hub-search-clear').addEventListener('click', () => {
    state.hubSearch = '';
    document.getElementById('hub-search-input').value = '';
    saveState();
    renderHub();
    if (window.lucide) window.lucide.createIcons();
  });

  document.getElementById('pantry-chips').addEventListener('click', (e) => {
    const expBtn = e.target.closest('[data-expiring-id]');
    if (expBtn) {
      const eid = expBtn.dataset.expiringId;
      state.expiringPantry = state.expiringPantry || [];
      if (state.expiringPantry.includes(eid)) {
        state.expiringPantry = state.expiringPantry.filter(x => x !== eid);
      } else {
        state.expiringPantry.push(eid);
        if (!state.pantry.includes(eid)) state.pantry.push(eid);
      }
      saveState();
      renderHub();
      if (window.lucide) window.lucide.createIcons();
      return;
    }
    const btn = e.target.closest('[data-pantry-id]');
    if (!btn) return;
    const pid = btn.dataset.pantryId;
    if (state.pantry.includes(pid)) {
      state.pantry = state.pantry.filter(x => x !== pid);
      state.expiringPantry = (state.expiringPantry || []).filter(x => x !== pid);
    } else {
      state.pantry.push(pid);
    }
    saveState();
    renderHub();
    if (window.lucide) window.lucide.createIcons();
  });

  document.getElementById('pantry-clear-expiring').addEventListener('click', () => {
    state.expiringPantry = [];
    saveState();
    renderHub();
    if (window.lucide) window.lucide.createIcons();
  });

  document.getElementById('hub-rescue-banner').addEventListener('click', (e) => {
    if (!e.target.closest('[data-clear-expiring-banner]')) return;
    state.expiringPantry = [];
    saveState();
    renderHub();
    if (window.lucide) window.lucide.createIcons();
  });

  document.getElementById('pantry-select-all').addEventListener('click', () => {
    state.pantry = PANTRY_ITEMS.map(p => p.id);
    saveState();
    renderHub();
    if (window.lucide) window.lucide.createIcons();
  });

  document.getElementById('pantry-clear').addEventListener('click', () => {
    state.pantry = [];
    state.expiringPantry = [];
    const sInp = document.getElementById('pantry-search-input');
    if (sInp) sInp.value = '';
    saveState();
    renderHub();
    if (window.lucide) window.lucide.createIcons();
  });

  const pantrySearchEl = document.getElementById('pantry-search-input');
  if (pantrySearchEl) {
    pantrySearchEl.addEventListener('input', () => {
      renderHub();
    });
  }

  const pantryPresetsBar = document.getElementById('pantry-presets-bar');
  if (pantryPresetsBar) {
    pantryPresetsBar.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-pantry-preset]');
      if (!btn) return;
      const preset = PANTRY_PRESETS[btn.dataset.pantryPreset];
      if (!preset) return;
      state.pantry = [...preset.items];
      state.expiringPantry = (state.expiringPantry || []).filter(id => state.pantry.includes(id));
      saveState();
      renderHub();
      if (window.lucide) window.lucide.createIcons();
      showToast('Đã chọn nhanh: ' + preset.label);
    });
  }

  const pantryExpStrip = document.getElementById('pantry-expiring-strip');
  if (pantryExpStrip) {
    pantryExpStrip.addEventListener('click', (e) => {
      if (e.target.closest('[data-jump-rescue]')) {
        const drawer = document.getElementById('pantry-drawer');
        if (drawer) drawer.classList.add('hidden');
        const grid = document.getElementById('hub-recipe-grid');
        if (grid) grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      const btn = e.target.closest('[data-expiring-id]');
      if (!btn) return;
      const id = btn.dataset.expiringId;
      state.expiringPantry = (state.expiringPantry || []).filter(x => x !== id);
      saveState();
      renderHub();
      if (window.lucide) window.lucide.createIcons();
    });
  }

  const restockFridgeBtn = document.getElementById('shopping-restock-fridge-btn');
  if (restockFridgeBtn) {
    restockFridgeBtn.addEventListener('click', () => {
      const allAgg = buildAggregatedShopping();
      const extras = Array.isArray(state.extraShoppingItems) ? state.extraShoppingItems : [];
      const toAdd = new Set();
      allAgg.forEach(it => {
        if (state.shoppingBought[it.key] && Array.isArray(it.pantryIds)) {
          it.pantryIds.forEach(pid => toAdd.add(pid));
        }
      });
      extras.forEach(ex => {
        if (ex.bought) {
          inferPantryIdsFromText(ex.text).forEach(pid => toAdd.add(pid));
        }
      });
      let addedCount = 0;
      toAdd.forEach(pid => {
        if (!state.pantry.includes(pid)) {
          state.pantry.push(pid);
          addedCount++;
        }
        if ((state.expiringPantry || []).includes(pid)) {
          state.expiringPantry = state.expiringPantry.filter(x => x !== pid);
        }
      });
      saveState();
      renderShopping();
      renderHub();
      if (window.lucide) window.lucide.createIcons();
      showToast(addedCount > 0 ? `Đã cất ${addedCount} nguyên liệu mới vào Tủ lạnh!` : 'Đã làm mới trạng thái nguyên liệu trong Tủ lạnh!');
    });
  }

  const pantryViewBtn = document.getElementById('pantry-view-matches-btn');
  if (pantryViewBtn) {
    pantryViewBtn.addEventListener('click', () => {
      const drawer = document.getElementById('pantry-drawer');
      if (drawer) drawer.classList.add('hidden');
      const grid = document.getElementById('hub-recipe-grid');
      if (grid) grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  document.getElementById('hub-category-pills').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-hub-cat]');
    if (!btn) return;
    state.hubCategory = btn.dataset.hubCat;
    saveState();
    renderHub();
    if (window.lucide) window.lucide.createIcons();
  });

  document.getElementById('hub-recipe-grid').addEventListener('click', (e) => {
    const favBtn = e.target.closest('[data-toggle-fav]');
    if (favBtn) {
      e.stopPropagation();
      const rid = favBtn.dataset.toggleFav;
      state.favorites[rid] = !state.favorites[rid];
      saveState();
      renderHub();
      if (window.lucide) window.lucide.createIcons();
      showToast(state.favorites[rid] ? 'Đã lưu vào Yêu thích' : 'Đã bỏ khỏi Yêu thích');
      return;
    }
    const cartBtn = e.target.closest('[data-toggle-cart]');
    if (cartBtn) {
      e.stopPropagation();
      const rid = cartBtn.dataset.toggleCart;
      if (state.shoppingCart[rid]) {
        delete state.shoppingCart[rid];
        showToast('Đã bỏ khỏi giỏ đi chợ');
      } else {
        state.shoppingCart[rid] = state.servings || 1;
        showToast('Đã thêm vào giỏ đi chợ!');
      }
      saveState();
      renderHeader();
      renderHub();
      if (window.lucide) window.lucide.createIcons();
      return;
    }
    const card = e.target.closest('[data-open-recipe]');
    if (card) openRecipe(card.dataset.openRecipe);
  });

  // Recipe Controls
  document.getElementById('recipe-fav-btn').addEventListener('click', () => {
    const rid = state.activeRecipeId;
    state.favorites[rid] = !state.favorites[rid];
    saveState();
    renderRecipeHero(getCurrentRecipe());
    if (window.lucide) window.lucide.createIcons();
    showToast(state.favorites[rid] ? 'Đã lưu vào Yêu thích' : 'Đã bỏ khỏi Yêu thích');
  });

  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.tab = btn.dataset.tab;
      saveState();
      renderRecipeTabs();
    });
  });

  function jumpToCooking() {
    state.tab = 'steps';
    saveState();
    renderRecipeTabs();
    document.getElementById('panel-steps').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  document.getElementById('start-cooking-cta').addEventListener('click', jumpToCooking);
  document.getElementById('start-cooking-cta-mobile').addEventListener('click', jumpToCooking);
  document.getElementById('go-to-steps-btn').addEventListener('click', jumpToCooking);

  document.getElementById('banner-rescue-btn').addEventListener('click', () => {
    state.tab = 'rescue';
    saveState();
    renderRecipeTabs();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  document.getElementById('servings-dec').addEventListener('click', () => {
    if (state.servings > 1) {
      state.servings -= 1;
      saveState();
      renderApp();
    }
  });

  document.getElementById('servings-inc').addEventListener('click', () => {
    if (state.servings < 6) {
      state.servings += 1;
      saveState();
      renderApp();
    }
  });

  document.getElementById('spice-selector').addEventListener('click', (e) => {
    const btn = e.target.closest('.spice-btn');
    if (!btn) return;
    state.spice = btn.dataset.spice;
    saveState();
    renderApp();
  });

  document.getElementById('ingredients-container').addEventListener('change', (e) => {
    const cb = e.target.closest('input[data-ing-id]');
    if (!cb) return;
    const map = getCheckedMap(state.activeRecipeId);
    map[cb.dataset.ingId] = cb.checked;
    saveState();
    renderIngredients(getCurrentRecipe());
    if (window.lucide) window.lucide.createIcons();
  });

  document.getElementById('reset-prep-btn').addEventListener('click', () => {
    state.checkedByRecipe[state.activeRecipeId] = {};
    saveState();
    renderIngredients(getCurrentRecipe());
    if (window.lucide) window.lucide.createIcons();
    showToast('Đã đặt lại danh sách nguyên liệu');
  });

  document.getElementById('focus-mode-toggle').addEventListener('change', (e) => {
    state.focusMode = e.target.checked;
    if (state.focusMode && !getActiveStep(state.activeRecipeId)) {
      state.activeStepByRecipe[state.activeRecipeId] = 1;
    }
    saveState();
    renderSteps(getCurrentRecipe());
    if (window.lucide) window.lucide.createIcons();
  });

  document.getElementById('reset-steps-btn').addEventListener('click', () => {
    state.completedByRecipe[state.activeRecipeId] = {};
    state.activeStepByRecipe[state.activeRecipeId] = 1;
    stopTimer();
    saveState();
    renderSteps(getCurrentRecipe());
    if (window.lucide) window.lucide.createIcons();
    showToast('Đã làm mới tiến độ nấu');
  });

  document.getElementById('step-pills').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-jump-step]');
    if (!btn) return;
    state.activeStepByRecipe[state.activeRecipeId] = Number(btn.dataset.jumpStep);
    saveState();
    renderSteps(getCurrentRecipe());
    if (window.lucide) window.lucide.createIcons();
  });

  document.getElementById('steps-container').addEventListener('click', (e) => {
    const recipe = getCurrentRecipe();
    const totalSteps = recipe.buildSteps(state.servings, state.spice).length;

    const timerBtn = e.target.closest('[data-start-timer]');
    if (timerBtn) {
      startTimer(timerBtn.dataset.startTimer, timerBtn.dataset.timerLabel, Number(timerBtn.dataset.timerSec));
      return;
    }

    const completeNext = e.target.closest('[data-complete-next]');
    if (completeNext) {
      const stepId = Number(completeNext.dataset.completeNext);
      const compMap = getCompletedMap(recipe.id);
      compMap[stepId] = true;
      if (stepId < totalSteps) {
        state.activeStepByRecipe[recipe.id] = stepId + 1;
      } else {
        recordCookSession(recipe, state.servings);
        showToast('Hoàn thành món ' + recipe.shortTitle + ' — đã lưu vào lịch sử nấu!');
        if (typeof window.confetti === 'function') {
          window.confetti({ particleCount: 75, spread: 70, origin: { y: 0.7 } });
        }
      }
      saveState();
      renderSteps(recipe);
      if (window.lucide) window.lucide.createIcons();
      return;
    }

    const jumpBtn = e.target.closest('[data-jump-step]');
    if (jumpBtn) {
      state.activeStepByRecipe[recipe.id] = Number(jumpBtn.dataset.jumpStep);
      saveState();
      renderSteps(recipe);
      if (window.lucide) window.lucide.createIcons();
      return;
    }

    const toggleBtn = e.target.closest('[data-toggle-step]');
    if (toggleBtn) {
      e.stopPropagation();
      const stepId = Number(toggleBtn.dataset.toggleStep);
      const compMap = getCompletedMap(recipe.id);
      compMap[stepId] = !compMap[stepId];
      saveState();
      renderSteps(recipe);
      if (window.lucide) window.lucide.createIcons();
      return;
    }

    if (!state.focusMode) {
      const focusHeader = e.target.closest('[data-focus-step]');
      if (focusHeader) {
        const stepId = Number(focusHeader.dataset.focusStep);
        const cur = getActiveStep(recipe.id);
        state.activeStepByRecipe[recipe.id] = cur === stepId ? 0 : stepId;
        saveState();
        renderSteps(recipe);
        if (window.lucide) window.lucide.createIcons();
      }
    }
  });

  document.getElementById('rescue-selector').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-rescue-id]');
    if (!btn) return;
    state.activeRescueByRecipe[state.activeRecipeId] = btn.dataset.rescueId;
    saveState();
    renderRescue(getCurrentRecipe());
    if (window.lucide) window.lucide.createIcons();
  });

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || cookModeOpen) return;
    const tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable)) return;
    const hasModalOpen = Array.isArray(window.BepShortcuts && window.BepShortcuts.MODAL_CLOSE_MAP)
      && window.BepShortcuts.MODAL_CLOSE_MAP.some(([mid]) => {
        const mEl = document.getElementById(mid);
        return !!(mEl && !mEl.classList.contains('hidden'));
      });
    if (hasModalOpen) return;
    if (state.view === 'recipe' && state.tab === 'steps') {
      const recipe = getCurrentRecipe();
      const total = recipe.buildSteps(state.servings, state.spice).length;
      const cur = getActiveStep(recipe.id);
      if (e.key === 'ArrowRight' && cur < total) {
        state.activeStepByRecipe[recipe.id] = cur + 1;
        saveState();
        renderSteps(recipe);
        if (window.lucide) window.lucide.createIcons();
      } else if (e.key === 'ArrowLeft' && cur > 1) {
        state.activeStepByRecipe[recipe.id] = cur - 1;
        saveState();
        renderSteps(recipe);
        if (window.lucide) window.lucide.createIcons();
      }
    }
    const isInteractive = tag === 'BUTTON' || tag === 'A' || (e.target && e.target.getAttribute && e.target.getAttribute('role') === 'button');
    if (e.code === 'Space' && !isInteractive && timerState.activeId) {
      e.preventDefault();
      togglePauseTimer();
    }
  });

  // --- PHASE 2 EVENT LISTENERS ---
  document.getElementById('open-shopping-btn').addEventListener('click', () => {
    state.view = state.view === 'shopping' ? 'hub' : 'shopping';
    saveState();
    renderApp();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  document.getElementById('shopping-back-btn').addEventListener('click', goHub);

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-pot]');
    if (!btn) return;
    state.potType = btn.dataset.pot;
    saveState();
    renderHub();
    if (state.view === 'recipe') {
      const curRecipe = getCurrentRecipe();
      renderIngredients(curRecipe);
      renderSteps(curRecipe);
    }
    if (cookModeOpen) {
      renderCookMode();
    }
    if (window.lucide) window.lucide.createIcons();
    showToast(state.potType === 'stainless' ? 'Đã chuyển sang chế độ Nồi inox 3 đáy' : 'Đã chuyển sang chế độ Chảo/Nồi chống dính');
  });

  document.getElementById('recipe-cart-btn').addEventListener('click', () => {
    const rid = state.activeRecipeId;
    if (state.shoppingCart[rid]) {
      delete state.shoppingCart[rid];
      showToast('Đã bỏ khỏi giỏ đi chợ');
    } else {
      state.shoppingCart[rid] = state.servings || 1;
      showToast('Đã thêm ' + state.servings + ' phần vào giỏ đi chợ!');
    }
    saveState();
    renderHeader();
    renderRecipeHero(getCurrentRecipe());
    if (window.lucide) window.lucide.createIcons();
  });

  // Personal Notes Auto-save & Quick Tags


  // Shopping View Interactions
  document.getElementById('shopping-recipes-list').addEventListener('click', (e) => {
    if (e.target.closest('#shopping-empty-go-hub')) {
      goHub();
      return;
    }
    const dec = e.target.closest('[data-cart-dec]');
    if (dec) {
      const rid = dec.dataset.cartDec;
      if ((state.shoppingCart[rid] || 1) > 1) {
        state.shoppingCart[rid] -= 1;
        saveState();
        renderShopping();
        if (window.lucide) window.lucide.createIcons();
      }
      return;
    }
    const inc = e.target.closest('[data-cart-inc]');
    if (inc) {
      const rid = inc.dataset.cartInc;
      if ((state.shoppingCart[rid] || 1) < 6) {
        state.shoppingCart[rid] = (state.shoppingCart[rid] || 1) + 1;
        saveState();
        renderShopping();
        if (window.lucide) window.lucide.createIcons();
      }
      return;
    }
    const rem = e.target.closest('[data-cart-remove]');
    if (rem) {
      delete state.shoppingCart[rem.dataset.cartRemove];
      saveState();
      renderHeader();
      renderShopping();
      if (window.lucide) window.lucide.createIcons();
    }
  });

  document.getElementById('shopping-hide-pantry').addEventListener('change', (e) => {
    state.shoppingHidePantry = e.target.checked;
    saveState();
    renderShopping();
    if (window.lucide) window.lucide.createIcons();
  });

  document.getElementById('shopping-items-container').addEventListener('change', (e) => {
    const cb = e.target.closest('input[data-bought-key]');
    if (!cb) return;
    state.shoppingBought[cb.dataset.boughtKey] = cb.checked;
    saveState();
    renderShopping();
    if (window.lucide) window.lucide.createIcons();
  });

  document.getElementById('shopping-clear-all-btn').addEventListener('click', () => {
    state.shoppingCart = {};
    state.shoppingBought = {};
    saveState();
    renderHeader();
    renderShopping();
    if (window.lucide) window.lucide.createIcons();
    showToast('Đã làm trống giỏ đi chợ');
  });

  document.getElementById('shopping-copy-btn').addEventListener('click', () => {
    let items = buildAggregatedShopping();
    if (state.shoppingHidePantry) items = items.filter(it => !it.inPantry);
    if (state.shoppingHideBought) items = items.filter(it => !state.shoppingBought[it.key]);
    let extras = Array.isArray(state.extraShoppingItems) ? state.extraShoppingItems : [];
    if (state.shoppingHideBought) extras = extras.filter(ex => !ex.bought);
    if (items.length === 0 && extras.length === 0) {
      showToast('Chưa có nguyên liệu nào để sao chép');
      return;
    }
    const dishes = Object.keys(state.shoppingCart || {}).map(rid => {
      const r = getAllRecipes().find(x => x.id === rid);
      return r ? `- ${r.shortTitle} (${state.shoppingCart[rid]} phần)` : '';
    }).filter(Boolean).join('\n');
    const byAisle = { protein: [], produce: [], pantry: [], spices: [] };
    items.forEach(it => {
      const aid = classifyAisle(it);
      (byAisle[aid] || byAisle.pantry).push(it);
    });
    const sections = AISLE_META.map(a => {
      const arr = byAisle[a.id];
      if (!arr || arr.length === 0) return '';
      return `• ${a.title.toUpperCase()}\n` + arr.map(it => `  [${state.shoppingBought[it.key] ? 'x' : ' '}] ${it.name}: ${formatQty(it.totalQty)} ${it.unit}`).join('\n');
    }).filter(Boolean);
    if (extras.length > 0) {
      sections.push('• MUA THÊM NGOÀI CHỢ\n' + extras.map(ex => `  [${ex.bought ? 'x' : ' '}] ${ex.text}`).join('\n'));
    }
    const listText = sections.join('\n\n');
    const headerPart = dishes ? ('DANH SÁCH ĐI CHỢ (BẾP 1 NỒI)\n' + dishes + '\n\n') : 'DANH SÁCH ĐI CHỢ (BẾP 1 NỒI)\n\n';
    const fullText = headerPart + 'NGUYÊN LIỆU CẦN MUA:\n' + listText;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(fullText).then(() => {
        showToast('Đã sao chép danh sách đi chợ!');
      }).catch(() => {
        fallbackCopy(fullText);
      });
    } else {
      fallbackCopy(fullText);
    }
  });

  function fallbackCopy(text) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast('Đã sao chép danh sách đi chợ!');
    } catch (e) {
      showToast('Không thể sao chép tự động');
    }
  }

  // --- CHẶNG 1: CUSTOM RECIPE BUILDER & JSON BACKUP ---
  function openCustomModal(editRaw) {
    const modal = document.getElementById('modal-custom-recipe');
    document.getElementById('custom-modal-title').textContent = editRaw ? 'Chỉnh sửa công thức tự thêm' : 'Thêm công thức 1 nồi của riêng bạn';
    document.getElementById('cf-edit-id').value = editRaw ? (editRaw.id || '') : '';
    document.getElementById('cf-custom-image').value = editRaw ? (editRaw.customImage || '') : '';
    document.getElementById('cf-title').value = editRaw ? editRaw.title : '';
    document.getElementById('cf-category').value = editRaw ? (editRaw.category || 'pasta') : 'pasta';
    document.getElementById('cf-time').value = editRaw ? (editRaw.timeMin || 15) : 15;
    document.getElementById('cf-difficulty').value = editRaw ? (editRaw.difficulty || 'Dễ') : 'Dễ';
    document.getElementById('cf-flavor').value = editRaw ? (editRaw.flavor || '') : 'Thơm ngon, dễ nấu';
    document.getElementById('cf-image-preset').value = editRaw ? (editRaw.imagePreset || 'pasta') : 'pasta';
    document.getElementById('cf-kcal').value = editRaw ? (editRaw.kcal || 520) : 520;
    document.getElementById('cf-cost').value = editRaw ? getSafeCostVnd(editRaw) : 32000;
    document.getElementById('cf-tip').value = editRaw ? (editRaw.tip || '') : '';
    document.getElementById('cf-ingredients').value = editRaw
      ? (editRaw.rawIngredients || []).map(i => `${i.name} | ${i.qty} | ${i.unit}`).join('\n')
      : '';
    document.getElementById('cf-steps').value = editRaw
      ? (editRaw.rawSteps || []).map(st => st.timerMin ? `${st.title} | ${st.level} | ${st.detail} | ${st.timerMin}` : `${st.title} | ${st.level} | ${st.detail}`).join('\n')
      : '';
    const prevWrap = document.getElementById('cf-photo-preview-wrap');
    const prevImg = document.getElementById('cf-photo-preview');
    const photoInput = document.getElementById('cf-photo-input');
    if (photoInput) photoInput.value = '';
    if (editRaw && editRaw.customImage) {
      if (prevImg) prevImg.src = safeImageUrl(editRaw.customImage);
      if (prevWrap) prevWrap.classList.remove('hidden');
    } else {
      if (prevImg) prevImg.src = '';
      if (prevWrap) prevWrap.classList.add('hidden');
    }
    modal.classList.remove('hidden');
    if (window.lucide) window.lucide.createIcons();
  }

  function closeCustomModal() {
    document.getElementById('modal-custom-recipe').classList.add('hidden');
  }

  document.getElementById('open-add-recipe-btn').addEventListener('click', () => openCustomModal(null));
  document.getElementById('close-custom-modal').addEventListener('click', closeCustomModal);
  document.getElementById('cancel-custom-modal').addEventListener('click', closeCustomModal);

  document.getElementById('recipe-edit-custom-btn').addEventListener('click', () => {
    const cur = getCurrentRecipe();
    if (cur && cur.isCustom) openCustomModal(cur.raw);
  });

  document.getElementById('recipe-delete-custom-btn').addEventListener('click', () => {
    const cur = getCurrentRecipe();
    if (!cur || !cur.isCustom) return;
    if (!state._deletedIds || typeof state._deletedIds !== 'object') state._deletedIds = {};
    state._deletedIds[String(cur.id)] = Date.now();
    state.customRecipes = (state.customRecipes || []).filter(r => r.id !== cur.id);
    if (state.shoppingCart) delete state.shoppingCart[cur.id];
    if (state.favorites) delete state.favorites[cur.id];
    if (state.recipeNotes) delete state.recipeNotes[cur.id];
    if (state.checkedByRecipe) delete state.checkedByRecipe[cur.id];
    if (state.completedByRecipe) delete state.completedByRecipe[cur.id];
    if (state.activeStepByRecipe) delete state.activeStepByRecipe[cur.id];
    if (state.mealPlan && typeof state.mealPlan === 'object') {
      Object.keys(state.mealPlan).forEach(k => {
        if (state.mealPlan[k] && state.mealPlan[k].recipeId === cur.id) delete state.mealPlan[k];
      });
    }
    state.view = 'hub';
    saveState();
    renderApp();
    showToast('Đã xóa công thức tự thêm');
  });

  document.getElementById('custom-recipe-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('cf-title').value.trim();
    if (!title) return;

    const ingLines = document.getElementById('cf-ingredients').value.split('\n').map(l => l.trim()).filter(Boolean);
    const rawIngredients = ingLines.map(line => {
      const parts = line.split('|').map(p => p.trim());
      return {
        name: parts[0] || line,
        qty: parseFloat((parts[1] || '1').replace(',', '.')) || 1,
        unit: parts[2] || 'phần'
      };
    });

    const stepLines = document.getElementById('cf-steps').value.split('\n').map(l => l.trim()).filter(Boolean);
    const rawSteps = stepLines.map((line, idx) => {
      const parts = line.split('|').map(p => p.trim());
      if (parts.length >= 4) {
        const lastNum = parseFloat(String(parts[parts.length - 1]).replace(',', '.'));
        if (!isNaN(lastNum) && lastNum > 0 && lastNum <= 240) {
          return { title: parts[0], level: Number(parts[1]) || 0, detail: parts.slice(2, -1).join(' | '), timerMin: lastNum };
        }
      }
      if (parts.length >= 3) {
        return { title: parts[0], level: Number(parts[1]) || 0, detail: parts.slice(2).join(' | '), timerMin: 0 };
      }
      if (parts.length === 2) {
        return { title: parts[0], level: 5, detail: parts[1] };
      }
      return { title: 'Bước ' + (idx + 1), level: 5, detail: parts[0] };
    });

    if (rawIngredients.length === 0 || rawSteps.length === 0) {
      showToast('Vui lòng nhập ít nhất 1 nguyên liệu và 1 bước nấu');
      return;
    }

    const editId = document.getElementById('cf-edit-id').value;
    const existingCustom = editId ? (state.customRecipes || []).find(r => r.id === editId) : null;
    const nowTs = Date.now();
    const payload = {
      id: editId || ('custom-' + nowTs),
      createdAt: (existingCustom && existingCustom.createdAt) ? existingCustom.createdAt : nowTs,
      updatedAt: nowTs,
      title,
      category: document.getElementById('cf-category').value,
      timeMin: Number(document.getElementById('cf-time').value) || 15,
      difficulty: document.getElementById('cf-difficulty').value,
      flavor: document.getElementById('cf-flavor').value.trim() || 'Thơm ngon, dễ nấu',
      imagePreset: document.getElementById('cf-image-preset').value,
      customImage: document.getElementById('cf-custom-image').value || '',
      kcal: Number(document.getElementById('cf-kcal').value) || 520,
      costVnd: getSafeCostVnd(document.getElementById('cf-cost').value),
      tip: document.getElementById('cf-tip').value.trim(),
      rawIngredients,
      rawSteps
    };

    if (!state.customRecipes) state.customRecipes = [];
    if (editId) {
      state.customRecipes = state.customRecipes.map(r => r.id === editId ? payload : r);
      showToast('Đã cập nhật công thức: ' + title);
    } else {
      state.customRecipes.unshift(payload);
      state.activeRecipeId = payload.id;
      state.view = 'recipe';
      state.tab = 'ingredients';
      showToast('Đã thêm món mới: ' + title);
    }
    saveState();
    closeCustomModal();
    renderApp();
  });

  // Backup & Restore JSON Modal
  function getExportPayload() {
    return JSON.stringify({
      app: 'Bep1Noi',
      version: 5,
      exportedAt: new Date().toISOString(),
      data: {
        unit: state.unit,
        measureUnit: state.measureUnit,
        potType: state.potType,
        cooktopMaxW: state.cooktopMaxW || 2000,
        cooktopProfile: state.cooktopProfile || 'scale9',
        servings: state.servings || 1,
        spice: state.spice || 'medium',
        pantry: state.pantry,
        expiringPantry: state.expiringPantry || [],
        favorites: state.favorites,
        shoppingCart: state.shoppingCart,
        shoppingBought: state.shoppingBought || {},
        shoppingHidePantry: !!state.shoppingHidePantry,
        shoppingHideBought: !!state.shoppingHideBought,
        extraShoppingItems: state.extraShoppingItems || [],
        _deletedIds: state._deletedIds || {},
        plannerDays: state.plannerDays,
        weeklyBudgetVnd: state.weeklyBudgetVnd || 250000,
        mealPlan: state.mealPlan,
        darkMode: !!state.darkMode,
        soundEnabled: state.soundEnabled !== false,
        autoSpeak: !!state.autoSpeak,
        introSpeak: state.introSpeak !== false,
        timerPreAlerts: state.timerPreAlerts !== false,
        ttsVoiceId: state.ttsVoiceId || 'vi_VN-vais1000-medium',
        speechRate: Number(state.speechRate) || 0.96,
        voiceWakeWord: !!state.voiceWakeWord,
        kitchenSetupDone: !!state.kitchenSetupDone,
        cookHistory: state.cookHistory || [],
        recipeNotes: state.recipeNotes || {},
        notesByRecipe: state.recipeNotes || {},
        customRecipes: state.customRecipes || []
      }
    }, null, 2);
  }

  document.getElementById('open-backup-btn').addEventListener('click', () => {
    syncCloudUI();
    document.getElementById('modal-backup').classList.remove('hidden');
    if (window.lucide) window.lucide.createIcons();
  });

  document.getElementById('close-backup-modal').addEventListener('click', () => {
    document.getElementById('modal-backup').classList.add('hidden');
  });
  document.getElementById('modal-backup')?.addEventListener('click', (e) => {
    if (e.target.id === 'modal-backup') e.target.classList.add('hidden');
  });
  document.getElementById('modal-custom-recipe')?.addEventListener('click', (e) => {
    if (e.target.id === 'modal-custom-recipe') closeCustomModal();
  });

  document.getElementById('backup-download-btn').addEventListener('click', () => {
    try {
      const blob = new Blob([getExportPayload()], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'bep-1-noi-backup.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('Đã tải file sao lưu bep-1-noi-backup.json');
    } catch (e) {
      showToast('Không thể tải file, hãy dùng nút Sao chép JSON');
    }
  });

  document.getElementById('backup-copy-btn').addEventListener('click', () => {
    const text = getExportPayload();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast('Đã sao chép mã JSON sao lưu!')).catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
  });

  document.getElementById('backup-file-input').addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      document.getElementById('backup-import-text').value = String(reader.result || '');
      showToast('Đã đọc file — bấm Khôi phục dữ liệu để áp dụng');
    };
    reader.readAsText(file);
  });

  document.getElementById('backup-restore-btn').addEventListener('click', () => {
    const rawText = document.getElementById('backup-import-text').value.trim();
    if (!rawText) {
      showToast('Vui lòng dán mã JSON hoặc chọn file trước');
      return;
    }
    try {
      const parsed = JSON.parse(rawText);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new Error('invalid-format');
      }
      const d = (parsed.data && typeof parsed.data === 'object' && !Array.isArray(parsed.data)) ? parsed.data : parsed;
      const knownKeys = ['pantry', 'favorites', 'shoppingCart', 'mealPlan', 'customRecipes', 'cookHistory', 'recipeNotes', 'notesByRecipe', 'unit', 'potType', 'cooktopProfile'];
      const hasKnown = parsed.app === 'Bep1Noi' || knownKeys.some(k => Object.prototype.hasOwnProperty.call(d, k));
      if (!hasKnown) {
        showToast('Mã JSON không đúng định dạng sao lưu của Bếp 1 Nồi');
        return;
      }
      if (['level', 'watt', 'temp'].includes(d.unit)) state.unit = d.unit;
      if (['metric', 'spoon'].includes(d.measureUnit)) state.measureUnit = d.measureUnit;
      if (['nonstick', 'stainless'].includes(d.potType)) state.potType = d.potType;
      if ([1800, 2000, 2200].includes(Number(d.cooktopMaxW))) state.cooktopMaxW = Number(d.cooktopMaxW);
      if (['scale9', 'scale8', 'scale10', 'watt_only'].includes(d.cooktopProfile)) state.cooktopProfile = d.cooktopProfile;
      if (Array.isArray(d.pantry)) state.pantry = d.pantry.filter(x => typeof x === 'string');
      if (d.favorites && typeof d.favorites === 'object' && !Array.isArray(d.favorites)) state.favorites = d.favorites;
      if (d.shoppingCart && typeof d.shoppingCart === 'object' && !Array.isArray(d.shoppingCart)) state.shoppingCart = d.shoppingCart;
      if ([3, 5, 7].includes(Number(d.plannerDays))) state.plannerDays = Number(d.plannerDays);
      if (d.mealPlan && typeof d.mealPlan === 'object' && !Array.isArray(d.mealPlan)) state.mealPlan = d.mealPlan;
      if (typeof d.darkMode === 'boolean') state.darkMode = d.darkMode;
      if (typeof d.soundEnabled === 'boolean') state.soundEnabled = d.soundEnabled;
      if (typeof d.autoSpeak === 'boolean') state.autoSpeak = d.autoSpeak;
      if (typeof d.introSpeak === 'boolean') state.introSpeak = d.introSpeak;
      if (typeof d.timerPreAlerts === 'boolean') state.timerPreAlerts = d.timerPreAlerts;
      if (typeof d.ttsVoiceId === 'string' && d.ttsVoiceId) state.ttsVoiceId = d.ttsVoiceId;
      if (typeof d.speechRate === 'number' && Number.isFinite(d.speechRate)) state.speechRate = Math.max(0.85, Math.min(1.25, d.speechRate));
      if (typeof d.voiceWakeWord === 'boolean') state.voiceWakeWord = d.voiceWakeWord;
      if (d.servings) state.servings = Math.max(1, Math.min(20, Number(d.servings) || 1));
      if (['mild', 'medium', 'hot'].includes(d.spice)) state.spice = d.spice;
      if (d._deletedIds && typeof d._deletedIds === 'object' && !Array.isArray(d._deletedIds)) {
        const cleanDel = {};
        for (const [k, v] of Object.entries(d._deletedIds)) {
          const ts = Number(v);
          if (Number.isFinite(ts) && ts > 0) cleanDel[String(k).slice(0, 80)] = ts;
        }
        state._deletedIds = cleanDel;
      }
      if (Array.isArray(d.expiringPantry)) state.expiringPantry = d.expiringPantry.filter(x => typeof x === 'string');
      if (d.shoppingBought && typeof d.shoppingBought === 'object' && !Array.isArray(d.shoppingBought)) state.shoppingBought = d.shoppingBought;
      if (typeof d.shoppingHidePantry === 'boolean') state.shoppingHidePantry = d.shoppingHidePantry;
      if (typeof d.shoppingHideBought === 'boolean') state.shoppingHideBought = d.shoppingHideBought;
      if (Array.isArray(d.extraShoppingItems)) {
        state.extraShoppingItems = d.extraShoppingItems
          .filter(x => x && typeof x === 'object' && typeof x.text === 'string')
          .map(x => ({ id: String(x.id || ('ex_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6))).replace(/[^a-zA-Z0-9_-]/g, ''), text: String(x.text).slice(0, 140), bought: !!x.bought, updatedAt: Number(x.updatedAt) || Date.now() }));
      }
      if (d.weeklyBudgetVnd) state.weeklyBudgetVnd = Math.max(50000, Math.min(10000000, Number(d.weeklyBudgetVnd) || 250000));
      if (typeof d.kitchenSetupDone === 'boolean') state.kitchenSetupDone = d.kitchenSetupDone;
      if (Array.isArray(d.cookHistory)) {
        state.cookHistory = d.cookHistory
          .filter(h => h && typeof h === 'object' && typeof h.title === 'string')
          .map(h => ({
            ...h,
            id: String(h.id || ('log_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6))).replace(/[^a-zA-Z0-9_-]/g, ''),
            servings: Math.max(1, Math.min(50, Number(h.servings) || 1)),
            costVnd: Math.max(0, Number(h.costVnd) || 0)
          }))
          .slice(0, 200);
      }
      if (d.recipeNotes && typeof d.recipeNotes === 'object' && !Array.isArray(d.recipeNotes)) {
        state.recipeNotes = d.recipeNotes;
      } else if (d.notesByRecipe && typeof d.notesByRecipe === 'object' && !Array.isArray(d.notesByRecipe)) {
        state.recipeNotes = d.notesByRecipe;
      }
      if (Array.isArray(d.customRecipes)) {
        const restoreTs = Date.now();
        state.customRecipes = d.customRecipes
          .filter(x => x && typeof x === 'object' && typeof x.title === 'string')
          .map(x => ({
            ...x,
            id: String(x.id || ('custom_' + restoreTs)).replace(/[^a-zA-Z0-9_-]/g, ''),
            createdAt: Number(x.createdAt) || restoreTs,
            updatedAt: Number(x.updatedAt) || Number(x.createdAt) || restoreTs
          }));
      }
      saveState();
      document.getElementById('modal-backup').classList.add('hidden');
      document.getElementById('backup-import-text').value = '';
      renderApp();
      showToast('Khôi phục dữ liệu thành công!');
    } catch (err) {
      showToast('Mã JSON không hợp lệ, vui lòng kiểm tra lại');
    }
  });

  // --- CHẶNG 2: MEASURE UNIT TOGGLE, COOKING MODE & MOBILE NAV ---
  document.querySelectorAll('.measure-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.measureUnit = btn.dataset.measure;
      saveState();
      renderIngredients(getCurrentRecipe());
      if (window.lucide) window.lucide.createIcons();
      showToast(state.measureUnit === 'spoon' ? 'Đã chuyển sang đơn vị Thìa / Chén' : 'Đã chuyển sang đơn vị chuẩn g / ml');
    });
  });

  let cookModeOpen = false;

  function renderCookMode() {
    if (!cookModeOpen) return;
    const recipe = getCurrentRecipe();
    const steps = recipe.buildSteps(state.servings, state.spice);
    const total = steps.length;
    let curId = getActiveStep(recipe.id);
    if (!curId || curId < 1 || curId > total) {
      curId = 1;
      state.activeStepByRecipe[recipe.id] = 1;
    }
    const step = steps[curId - 1];
    const compMap = getCompletedMap(recipe.id);
    const isDone = !!compMap[step.id];

    document.getElementById('cm-step-counter').textContent = `Bước ${curId}/${total}`;
    document.getElementById('cm-recipe-title').textContent = `${recipe.shortTitle} (${state.servings} phần)`;
    document.getElementById('cm-progress-bar').style.width = Math.round((curId / total) * 100) + '%';

    document.querySelectorAll('.cm-unit-btn').forEach(btn => {
      const act = btn.dataset.cmUnit === state.unit;
      btn.classList.toggle('bg-[#C83E2B]', act);
      btn.classList.toggle('text-white', act);
      btn.classList.toggle('text-white/75', !act);
    });

    const calHeat = calibrateHeat(step.heat);
    const heatText = (state.unit === 'watt' ? calHeat.watt : state.unit === 'level' ? calHeat.level : calHeat.temp) || calHeat.level || '0W (Tắt)';
    const isOff = !!step.heat.isOffHighlight;
    const heatBg = isOff
      ? 'bg-[#14532D]/60 border-[#4ADE80]/50'
      : 'bg-white/5 border-white/15';

    const timersHtml = (step.timers && step.timers.length > 0)
      ? `<div class="flex flex-wrap gap-2.5 pt-1">
          ${step.timers.map((tm, idx) => `
            <button type="button" data-cm-start-timer="${idx}" class="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-[#E8961E] hover:bg-[#D48310] text-white text-sm sm:text-base font-extrabold shadow-md transition">
              <i data-lucide="timer" class="w-5 h-5"></i>
              <span>${escapeHtml(tm.label)}</span>
            </button>
          `).join('')}
        </div>`
      : '';

    const potNote = state.potType === 'stainless'
      ? 'Nồi inox đáy dày: Chú ý làm nóng nồi đúng chuẩn rồi mới cho dầu để không dính đáy.'
      : 'Nồi chống dính: Đảo nhẹ bằng muôi gỗ/silicon, không để nồi rỗng quá lâu trên lửa lớn.';

    document.getElementById('cm-body').innerHTML = `
      <div class="rounded-3xl border p-4 sm:p-5 ${heatBg} space-y-3">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span class="text-[11px] font-bold text-white/65">Mức lửa cho bước này</span>
            <div class="flex items-baseline gap-3 mt-1 flex-wrap">
              <span class="text-3xl sm:text-4xl font-extrabold tracking-tight" style="color:${isOff ? '#4ADE80' : '#FBBF24'}">${getFriendlyHeatLabel(calHeat)}</span>
              <span class="text-sm sm:text-base font-bold text-white/90 tabular-nums">${heatText}</span>
              <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white/10 text-white/80">${step.heat.tag}</span>
            </div>
          </div>
          <span class="text-[11px] font-semibold text-white/55">Vuốt trái/phải để chuyển bước</span>
        </div>
        <div class="grid grid-cols-9 gap-1.5 pt-1" aria-label="Thang công suất 9 mức">
          ${Array.from({ length: 9 }, (_, i) => {
            const lv = i + 1;
            const lit = !isOff && lv <= (calHeat.ledCount || 0);
            const bg = lit ? (lv >= 7 ? '#DC2626' : lv >= 4 ? '#E8961E' : '#38BDF8') : 'rgba(255,255,255,0.1)';
            return `<div class="flex flex-col items-center gap-1">
              <div class="h-2.5 w-full rounded-full transition-all" style="background:${bg};${lit ? 'box-shadow:0 0 10px ' + bg + '88;' : ''}"></div>
              <span class="text-[10px] font-bold tabular-nums ${lit ? 'text-white' : 'text-white/35'}">${lv}</span>
            </div>`;
          }).join('')}
        </div>
      </div>

      <div class="space-y-3">
        <div class="flex items-center gap-2 flex-wrap">
          <span class="px-2.5 py-1 rounded-lg bg-white/10 text-xs font-bold text-white/80 inline-flex items-center gap-1">
            <i data-lucide="clock" class="w-3.5 h-3.5 text-[#FBBF24]"></i> ${step.durationLabel}
          </span>
          ${isDone ? '<span class="px-2.5 py-1 rounded-lg bg-[#16A34A]/30 border border-[#4ADE80]/40 text-[#4ADE80] text-xs font-extrabold">Đã hoàn thành bước này</span>' : ''}
        </div>
        <h2 class="font-editorial text-2xl sm:text-4xl font-semibold leading-snug text-white">${step.title}</h2>
      </div>

      <ol class="space-y-3.5 text-base sm:text-xl text-white/95 leading-relaxed">
        ${step.instructions.map((line, i) => `
          <li class="flex items-start gap-3 bg-white/[0.04] border border-white/10 rounded-2xl p-4">
            <span class="w-7 h-7 rounded-full bg-[#C83E2B] text-white text-sm font-extrabold flex items-center justify-center shrink-0 mt-0.5">${i + 1}</span>
            <span>${line}</span>
          </li>
        `).join('')}
      </ol>

      ${timersHtml}

      <!-- V5.2 Clean Sensory Cue Line in Cook Mode -->
      <div class="border-l-[3px] border-[#FBBF24] pl-4 py-1">
        <p class="text-sm sm:text-base text-white/90 leading-relaxed"><strong class="text-[#FBBF24]">Đạt chuẩn khi:</strong> <span class="italic">${getStepSensoryCue(step, recipe)}</span></p>
      </div>

      <!-- V5.2 Collapsible Quick Ingredients & Extra Notes in Cook Mode -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        ${(() => {
          const qi = buildQuickIngredientsHtml(recipe, true);
          return qi ? `
            <details class="group rounded-2xl bg-white/5 border border-white/15 px-4 py-3">
              <summary class="list-none cursor-pointer flex items-center justify-between gap-2 text-xs sm:text-sm font-bold text-white/90 select-none">
                <span>Xem nhanh nguyên liệu (${qi.count} mục · ${qi.unitLabel})</span>
                <i data-lucide="chevron-down" class="w-4 h-4 text-white/60 transition-transform group-open:rotate-180 shrink-0"></i>
              </summary>
              <ul class="mt-2.5 pt-2 border-t border-white/10 max-h-48 overflow-y-auto">${qi.rows}</ul>
            </details>
          ` : '';
        })()}

        <details class="group rounded-2xl bg-white/5 border border-white/15 px-4 py-3">
          <summary class="list-none cursor-pointer flex items-center justify-between gap-2 text-xs sm:text-sm font-bold text-white/90 select-none">
            <span>Mẹo ${state.potType === 'stainless' ? 'Inox 3 đáy' : 'Chống dính'} &amp; lưu ý thêm</span>
            <i data-lucide="chevron-down" class="w-4 h-4 text-white/60 transition-transform group-open:rotate-180 shrink-0"></i>
          </summary>
          <div class="mt-2.5 pt-2.5 border-t border-white/10 space-y-2.5 text-xs sm:text-sm text-white/80 leading-relaxed">
            <p><strong class="text-[#FBBF24]">Lưu ý 1 nồi:</strong> ${step.warning}</p>
            <p><strong class="text-white">Mẹo ${state.potType === 'stainless' ? 'Inox 3 đáy' : 'Chống dính'}:</strong> ${getStepPotTip(step, state.potType, recipe).replace(/^(Inox 3 đáy|Chống dính)[^:]*:\s*/, '')}</p>
            ${(() => {
              const prepHint = getParallelPrepHint(recipe, step);
              return prepHint ? `<p><strong class="text-[#4ADE80]">Tranh thủ lúc chờ:</strong> ${prepHint}</p>` : '';
            })()}
            <button type="button" data-pot="${state.potType === 'stainless' ? 'nonstick' : 'stainless'}" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition">
              <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i> Đổi sang ${state.potType === 'stainless' ? 'Chống dính' : 'Inox 3 đáy'}
            </button>
          </div>
        </details>
      </div>
    `;

    const prevBtn = document.getElementById('cm-prev-btn');
    prevBtn.disabled = curId <= 1;

    const doneBtn = document.getElementById('cm-done-btn');
    doneBtn.classList.toggle('bg-[#16A34A]', isDone);
    doneBtn.classList.toggle('border-[#4ADE80]', isDone);
    doneBtn.classList.toggle('bg-white/10', !isDone);
    document.getElementById('cm-done-text').textContent = isDone ? 'Đã xong ✓' : 'Đánh dấu xong';
    document.getElementById('cm-next-text').textContent = curId >= total ? 'Hoàn tất món!' : 'Bước tiếp';

    const autoBtn = document.getElementById('cm-autospeak-btn');
    if (autoBtn) {
      autoBtn.classList.toggle('bg-[#16A34A]', !!state.autoSpeak);
      autoBtn.classList.toggle('text-white', !!state.autoSpeak);
      autoBtn.classList.toggle('bg-white/10', !state.autoSpeak);
      autoBtn.classList.toggle('text-white/75', !state.autoSpeak);
    }

    updateTimerUI();
    if (window.lucide) window.lucide.createIcons();
  }

  let cookSessionIntroSpokenFor = null;
  function openCookMode() {
    cookModeOpen = true;
    document.getElementById('modal-cook-mode').classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    ensureWakeLock(true);
    renderCookMode();
    const recipe = getCurrentRecipe();
    if (state.autoSpeak && recipe) {
      const curId = getActiveStep(recipe.id) || 1;
      if (state.introSpeak !== false && curId === 1 && cookSessionIntroSpokenFor !== recipe.id) {
        cookSessionIntroSpokenFor = recipe.id;
        speakCookIntroAndStep();
      } else {
        speakCurrentStep();
      }
    }
  }

  function closeCookMode() {
    stopVoice();
    stopVoiceCommands();
    if (window.BepVoice && typeof window.BepVoice.isRecordingNote === 'function' && window.BepVoice.isRecordingNote()) {
      window.BepVoice.stopVoiceNote();
    }
    cookModeOpen = false;
    if (!wakeLockUserPinned) releaseWakeLock(true);
    document.getElementById('modal-cook-mode').classList.add('hidden');
    document.body.style.overflow = '';
    renderApp();
  }

  document.getElementById('open-cook-mode-hero').addEventListener('click', openCookMode);
  document.getElementById('open-cook-mode-mobile').addEventListener('click', openCookMode);
  document.getElementById('open-cook-mode-steps').addEventListener('click', openCookMode);
  document.getElementById('close-cook-mode').addEventListener('click', closeCookMode);

  document.getElementById('cm-rescue-btn').addEventListener('click', () => {
    stopVoice();
    stopVoiceCommands();
    if (window.BepVoice && typeof window.BepVoice.isRecordingNote === 'function' && window.BepVoice.isRecordingNote()) {
      window.BepVoice.stopVoiceNote();
    }
    cookModeOpen = false;
    if (!wakeLockUserPinned) releaseWakeLock(true);
    document.getElementById('modal-cook-mode').classList.add('hidden');
    document.body.style.overflow = '';
    state.view = 'recipe';
    state.tab = 'rescue';
    saveState();
    renderApp();
  });

  document.querySelectorAll('.cm-unit-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.unit = btn.dataset.cmUnit;
      saveState();
      renderHeader();
      renderCookMode();
    });
  });

  document.getElementById('cm-body').addEventListener('click', (e) => {
    const tmBtn = e.target.closest('[data-cm-start-timer]');
    if (!tmBtn) return;
    const recipe = getCurrentRecipe();
    const steps = recipe.buildSteps(state.servings, state.spice);
    const step = steps[(getActiveStep(recipe.id) || 1) - 1];
    const tm = step && step.timers && step.timers[Number(tmBtn.dataset.cmStartTimer)];
    if (tm) startTimer(recipe.id + '_s' + step.id + '_' + tmBtn.dataset.cmStartTimer, tm.label, tm.seconds);
  });

  document.getElementById('cm-timer-add15').addEventListener('click', () => addTimerSeconds(15));
  document.getElementById('cm-timer-toggle').addEventListener('click', () => togglePauseTimer());
  document.getElementById('cm-timer-stop').addEventListener('click', () => stopTimer());

  document.getElementById('cm-prev-btn').addEventListener('click', () => {
    const recipe = getCurrentRecipe();
    const cur = getActiveStep(recipe.id);
    if (cur > 1) {
      state.activeStepByRecipe[recipe.id] = cur - 1;
      saveState();
      renderCookMode();
      if (state.autoSpeak) speakCurrentStep();
    }
  });

  document.getElementById('cm-done-btn').addEventListener('click', () => {
    const recipe = getCurrentRecipe();
    const cur = getActiveStep(recipe.id) || 1;
    const compMap = getCompletedMap(recipe.id);
    compMap[cur] = !compMap[cur];
    saveState();
    renderCookMode();
  });

  document.getElementById('cm-next-btn').addEventListener('click', () => {
    const recipe = getCurrentRecipe();
    const total = recipe.buildSteps(state.servings, state.spice).length;
    const cur = getActiveStep(recipe.id) || 1;
    const compMap = getCompletedMap(recipe.id);
    compMap[cur] = true;
    if (cur < total) {
      state.activeStepByRecipe[recipe.id] = cur + 1;
      saveState();
      renderCookMode();
      if (state.autoSpeak) speakCurrentStep();
    } else {
      recordCookSession(recipe, state.servings);
      saveState();
      cookSessionIntroSpokenFor = null;
      closeCookMode();
      playSuccessChime();
      showToast('Chúc mừng! Đã hoàn thành & lưu lịch sử món ' + recipe.shortTitle + '!');
      if (state.autoSpeak) {
        enqueueSpeech(`Chúc mừng! Bạn đã hoàn thành món ${recipe.shortTitle}. Chúc bạn ngon miệng!`, { priority: 2, source: 'cook-outro' });
      }
    }
  });

  // Mobile Bottom Navigation
  document.querySelectorAll('.mob-nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.mobNav;
      if (target === 'hub') {
        goHub();
      } else if (target === 'planner') {
        state.view = 'planner';
        saveState();
        renderApp();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (target === 'cook') {
        if (state.view === 'recipe') {
          openCookMode();
        } else {
          state.view = 'recipe';
          saveState();
          renderApp();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      } else if (target === 'shopping') {
        state.view = 'shopping';
        saveState();
        renderApp();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (target === 'add') {
        openCustomModal(null);
      }
    });
  });

  // Cook Mode keyboard shortcuts (Esc, ArrowLeft/Right, Space, T, R, D) are managed centrally by js/features/shortcuts.js

  // --- CHẶNG 3: WEEKLY MEAL PLANNER (3–7 DAYS) ---
  const DAY_LABELS = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ nhật'];

  function renderPlannerCombos(byId) {
    const grid = document.getElementById('planner-combos-grid');
    if (!grid) return;
    const srv = state.servings || 1;
    grid.innerHTML = SMART_COMBOS_3DISH.map(combo => {
      const items = combo.recipeIds.map(id => byId[id]).filter(Boolean);
      if (items.length === 0) return '';
      const totalCost = items.reduce((s, r) => s + getSafeCostVnd(r) * srv, 0);
      return `
        <div class="min-w-[270px] max-w-[295px] shrink-0 snap-start rounded-2xl bg-[#FAF7F2] border border-[#E8DFD1] p-3.5 flex flex-col justify-between gap-2.5">
          <div class="space-y-1.5">
            <div class="flex items-start justify-between gap-2">
              <div>
                <span class="inline-block px-2 py-0.5 rounded-full bg-[#FFF0EC] text-[#C83E2B] text-[10px] font-extrabold">${combo.badge}</span>
                <h4 class="text-xs sm:text-sm font-extrabold text-[#231914] mt-1">${combo.title}</h4>
              </div>
              <span class="text-xs font-extrabold text-[#15803D] whitespace-nowrap shrink-0">~${formatVnd(totalCost)}</span>
            </div>
            <p class="text-[11px] font-bold text-[#166534] bg-[#F0FDF4] border border-[#BBF7D0] rounded-xl px-2.5 py-1.5">
              Chung nguyên liệu: ${combo.shared}
            </p>
            <ol class="text-xs text-[#5A4E45] space-y-0.5 pl-4 list-decimal">
              ${items.map(r => `<li class="truncate">${escapeHtml(r.title)}</li>`).join('')}
            </ol>
          </div>
          <div class="flex items-center gap-2 pt-1">
            <button type="button" data-apply-combo="${combo.id}" class="flex-1 px-3 py-2 rounded-xl bg-[#231914] hover:bg-[#3A2D24] text-white text-[11px] font-extrabold transition">
              Xếp vào lịch 3 ngày
            </button>
            <button type="button" data-apply-combo-cart="${combo.id}" class="px-3 py-2 rounded-xl bg-white border border-[#E8DFD1] hover:border-[#C83E2B] text-[#C83E2B] text-[11px] font-extrabold transition whitespace-nowrap">
              + Giỏ chợ
            </button>
          </div>
        </div>
      `;
    }).join('');
  }

  function renderPlanner() {
    const dietSelSync = document.getElementById('planner-diet-select');
    if (dietSelSync) dietSelSync.value = state.plannerDiet || 'all';
    const days = state.plannerDays || 5;
    if (!state.mealPlan || typeof state.mealPlan !== 'object') state.mealPlan = {};
    const recipes = getAllRecipes();
    const byId = {};
    recipes.forEach(r => { byId[r.id] = r; });
    renderPlannerCombos(byId);

    document.querySelectorAll('.plan-days-btn').forEach(btn => {
      const active = Number(btn.dataset.planDays) === days;
      btn.classList.toggle('bg-white', active);
      btn.classList.toggle('text-[#231914]', active);
      btn.classList.toggle('shadow-sm', active);
      btn.classList.toggle('text-[#5A4E45]', !active);
    });

    let filledCount = 0;
    let totalKcal = 0;
    let totalCost = 0;
    let totalServings = 0;
    let totalP = 0, totalC = 0, totalF = 0;

    const container = document.getElementById('planner-days-container');
    const cards = [];
    for (let i = 0; i < days; i++) {
      const entry = state.mealPlan[i];
      const recipe = (entry && entry.recipeId && byId[entry.recipeId]) ? byId[entry.recipeId] : null;
      const srv = recipe ? Math.max(1, Number(entry.servings) || 1) : 1;

      if (recipe) {
        filledCount++;
        totalKcal += (recipe.kcal || 520);
        totalCost += getSafeCostVnd(recipe) * srv;
        totalServings += srv;
        const rm = getRecipeMacros(recipe);
        totalP += rm.p;
        totalC += rm.c;
        totalF += rm.f;
      }

      const optionsHtml = [
        `<option value="">— Chưa chọn món cho ${DAY_LABELS[i]} —</option>`,
        ...recipes.map(r => `<option value="${escapeHtml(r.id)}" ${recipe && recipe.id === r.id ? 'selected' : ''}>${escapeHtml(r.shortTitle)} (${r.timeMin}p • ${formatK(getSafeCostVnd(r))})</option>`)
      ].join('');

      const detailHtml = recipe
        ? `<div class="mt-3 pt-3 border-t border-[#F3EDE3] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
             <div class="flex items-center gap-3 min-w-0">
               <img src="${escapeHtml(safeImageUrl(recipe.image))}" alt="${escapeHtml(recipe.shortTitle)}" class="w-14 h-14 rounded-2xl object-cover shrink-0 bg-[#231914]" />
               <div class="min-w-0">
                 <p class="text-sm font-extrabold text-[#231914] truncate">${escapeHtml(recipe.title)}</p>
                 <p class="text-[11px] text-[#6E6158] mt-0.5">${recipe.timeMin} phút • ~${recipe.kcal || 520} kcal/phần • <span class="text-[#15803D] font-bold">~${formatVnd(getSafeCostVnd(recipe) * srv)}</span></p>
               </div>
             </div>
             <div class="flex items-center gap-2 shrink-0">
               <div class="inline-flex items-center bg-[#FAF7F2] rounded-xl border border-[#E8DFD1] p-0.5">
                 <button type="button" data-plan-dec="${i}" class="w-7 h-7 rounded-lg hover:bg-[#EFE8DC] font-extrabold text-sm">−</button>
                 <span class="text-xs font-extrabold w-12 text-center text-[#C83E2B]">${srv} phần</span>
                 <button type="button" data-plan-inc="${i}" class="w-7 h-7 rounded-lg hover:bg-[#EFE8DC] font-extrabold text-sm">+</button>
               </div>
               <button type="button" data-plan-cook="${escapeHtml(recipe.id)}" class="px-3 py-2 rounded-xl bg-[#231914] hover:bg-[#3A2D24] text-white text-xs font-extrabold transition">Nấu</button>
               <button type="button" data-plan-clear="${i}" class="w-8 h-8 rounded-xl text-[#9A8E85] hover:text-[#C83E2B] hover:bg-[#FFF2EE] flex items-center justify-center" aria-label="Xóa món ngày này">
                 <i data-lucide="x" class="w-4 h-4"></i>
               </button>
             </div>
           </div>`
        : '';

      cards.push(`
        <div class="bg-white rounded-3xl p-4 border border-[#E8DFD1] shadow-sm">
          <div class="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3">
            <div class="flex items-center gap-2 shrink-0 sm:w-28">
              <span class="w-7 h-7 rounded-xl ${recipe ? 'bg-[#C83E2B] text-white' : 'bg-[#EFE8DC] text-[#5A4E45]'} text-xs font-extrabold flex items-center justify-center">${i + 1}</span>
              <span class="text-sm font-extrabold text-[#231914]">${DAY_LABELS[i]}</span>
            </div>
            <div class="flex items-center gap-1.5 flex-1 min-w-0">
              <select data-plan-select="${i}" class="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E8DFD1] text-xs sm:text-sm font-semibold text-[#231914] focus:outline-none focus:border-[#C83E2B] focus:bg-white">
                ${optionsHtml}
              </select>
              <div class="inline-flex items-center gap-1 shrink-0">
                <button type="button" data-plan-swap-up="${i}" ${i === 0 ? 'disabled' : ''} title="Đổi lên ngày trước" class="w-8 h-9 rounded-xl border border-[#E8DFD1] bg-[#FAF7F2] hover:bg-[#EFE8DC] disabled:opacity-35 disabled:cursor-not-allowed text-xs font-extrabold text-[#5A4E45] flex items-center justify-center transition">↑</button>
                <button type="button" data-plan-swap-down="${i}" ${i === days - 1 ? 'disabled' : ''} title="Đổi xuống ngày sau" class="w-8 h-9 rounded-xl border border-[#E8DFD1] bg-[#FAF7F2] hover:bg-[#EFE8DC] disabled:opacity-35 disabled:cursor-not-allowed text-xs font-extrabold text-[#5A4E45] flex items-center justify-center transition">↓</button>
              </div>
            </div>
          </div>
          ${detailHtml}
        </div>
      `);
    }

    container.innerHTML = cards.join('');
    document.getElementById('planner-kpi-meals').textContent = `${filledCount}/${days} ngày`;
    const avgKcal = filledCount > 0 ? Math.round(totalKcal / filledCount) : 0;
    document.getElementById('planner-kpi-kcal').textContent = avgKcal > 0 ? `~${avgKcal} kcal/ngày` : '0 kcal';
    const macrosEl = document.getElementById('planner-kpi-macros');
    if (macrosEl) {
      const avgP = filledCount > 0 ? Math.round(totalP / filledCount) : 0;
      const avgC = filledCount > 0 ? Math.round(totalC / filledCount) : 0;
      const avgF = filledCount > 0 ? Math.round(totalF / filledCount) : 0;
      macrosEl.textContent = `P ${avgP}g · C ${avgC}g · F ${avgF}g`;
    }
    document.getElementById('planner-kpi-cost').textContent = totalCost > 0 ? `~${formatVnd(totalCost)}` : '0đ';
    const stickySum = document.getElementById('planner-sticky-summary');
    if (stickySum) {
      stickySum.textContent = filledCount > 0
        ? `${filledCount} bữa · ~${formatVnd(totalCost)}`
        : 'Chưa chọn món nào';
    }
    const sugDrawer = document.getElementById('planner-suggestions-drawer');
    if (sugDrawer && !sugDrawer.dataset.userToggled) {
      sugDrawer.open = (filledCount === 0);
    }

    // Weekly Budget Cap bar
    const budget = Math.max(50000, Number(state.weeklyBudgetVnd) || 250000);
    const budgetInput = document.getElementById('planner-budget-input');
    if (budgetInput && document.activeElement !== budgetInput) {
      budgetInput.value = Math.round(budget / 1000);
    }
    document.querySelectorAll('.budget-preset-btn').forEach(btn => {
      const isAct = Number(btn.dataset.budgetPreset) === budget;
      btn.classList.toggle('bg-[#231914]', isAct);
      btn.classList.toggle('text-white', isAct);
      btn.classList.toggle('border-[#231914]', isAct);
      btn.classList.toggle('bg-white', !isAct);
      btn.classList.toggle('text-[#5A4E45]', !isAct);
    });
    const pct = Math.round((totalCost / budget) * 100);
    const barEl = document.getElementById('planner-budget-bar');
    const statusEl = document.getElementById('planner-budget-status');
    const pctEl = document.getElementById('planner-budget-pct');
    if (barEl && statusEl && pctEl) {
      barEl.style.width = Math.min(100, pct) + '%';
      pctEl.textContent = pct + '%';
      if (totalCost === 0) {
        barEl.className = 'h-full rounded-full bg-[#16A34A] transition-all duration-300';
        statusEl.className = 'text-[#6E6158]';
        statusEl.textContent = `Hạn mức hiện tại: ${formatVnd(budget)} cho ${days} ngày.`;
      } else if (totalCost <= budget * 0.85) {
        barEl.className = 'h-full rounded-full bg-[#16A34A] transition-all duration-300';
        statusEl.className = 'text-[#15803D]';
        statusEl.textContent = `Trong hạn mức · Còn dư ${formatVnd(budget - totalCost)}`;
      } else if (totalCost <= budget) {
        barEl.className = 'h-full rounded-full bg-[#D97706] transition-all duration-300';
        statusEl.className = 'text-[#B45309]';
        statusEl.textContent = `Sát hạn mức · Còn dư ${formatVnd(budget - totalCost)}`;
      } else {
        barEl.className = 'h-full rounded-full bg-[#DC2626] transition-all duration-300';
        statusEl.className = 'text-[#DC2626]';
        statusEl.textContent = `Vượt hạn mức ${formatVnd(totalCost - budget)} — thử đổi 1–2 món dưới 25k!`;
      }
    }
  }

  document.getElementById('open-planner-btn').addEventListener('click', () => {
    state.view = 'planner';
    saveState();
    renderApp();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  document.getElementById('planner-back-btn').addEventListener('click', goHub);

  document.querySelectorAll('.plan-days-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.plannerDays = Number(btn.dataset.planDays) || 5;
      saveState();
      renderHeader();
      renderPlanner();
      if (window.lucide) window.lucide.createIcons();
    });
  });

  document.getElementById('planner-days-container').addEventListener('change', (e) => {
    const sel = e.target.closest('select[data-plan-select]');
    if (!sel) return;
    const idx = Number(sel.dataset.planSelect);
    if (!state.mealPlan) state.mealPlan = {};
    if (!sel.value) {
      delete state.mealPlan[idx];
    } else {
      const prevSrv = (state.mealPlan[idx] && state.mealPlan[idx].servings) || state.servings || 1;
      state.mealPlan[idx] = { recipeId: sel.value, servings: prevSrv };
    }
    saveState();
    renderHeader();
    renderPlanner();
    if (window.lucide) window.lucide.createIcons();
  });

  document.getElementById('planner-days-container').addEventListener('click', (e) => {
    const up = e.target.closest('[data-plan-swap-up]');
    if (up) {
      const idx = Number(up.dataset.planSwapUp);
      if (idx > 0) {
        state.mealPlan = state.mealPlan || {};
        const tmp = state.mealPlan[idx - 1];
        if (state.mealPlan[idx]) state.mealPlan[idx - 1] = state.mealPlan[idx];
        else delete state.mealPlan[idx - 1];
        if (tmp) state.mealPlan[idx] = tmp;
        else delete state.mealPlan[idx];
        saveState();
        renderPlanner();
        if (window.lucide) window.lucide.createIcons();
        showToast(`Đã đổi chỗ ${DAY_LABELS[idx]} ↔ ${DAY_LABELS[idx - 1]}`);
      }
      return;
    }
    const dn = e.target.closest('[data-plan-swap-down]');
    if (dn) {
      const idx = Number(dn.dataset.planSwapDown);
      const days = state.plannerDays || 5;
      if (idx < days - 1) {
        state.mealPlan = state.mealPlan || {};
        const tmp = state.mealPlan[idx + 1];
        if (state.mealPlan[idx]) state.mealPlan[idx + 1] = state.mealPlan[idx];
        else delete state.mealPlan[idx + 1];
        if (tmp) state.mealPlan[idx] = tmp;
        else delete state.mealPlan[idx];
        saveState();
        renderPlanner();
        if (window.lucide) window.lucide.createIcons();
        showToast(`Đã đổi chỗ ${DAY_LABELS[idx]} ↔ ${DAY_LABELS[idx + 1]}`);
      }
      return;
    }
    const dec = e.target.closest('[data-plan-dec]');
    if (dec) {
      const idx = Number(dec.dataset.planDec);
      if (state.mealPlan[idx]) {
        state.mealPlan[idx].servings = Math.max(1, (state.mealPlan[idx].servings || 1) - 1);
        saveState();
        renderPlanner();
        if (window.lucide) window.lucide.createIcons();
      }
      return;
    }
    const inc = e.target.closest('[data-plan-inc]');
    if (inc) {
      const idx = Number(inc.dataset.planInc);
      if (state.mealPlan[idx]) {
        state.mealPlan[idx].servings = Math.min(8, (state.mealPlan[idx].servings || 1) + 1);
        saveState();
        renderPlanner();
        if (window.lucide) window.lucide.createIcons();
      }
      return;
    }
    const clr = e.target.closest('[data-plan-clear]');
    if (clr) {
      const idx = Number(clr.dataset.planClear);
      delete state.mealPlan[idx];
      saveState();
      renderHeader();
      renderPlanner();
      if (window.lucide) window.lucide.createIcons();
      return;
    }
    const cookBtn = e.target.closest('[data-plan-cook]');
    if (cookBtn) {
      openRecipe(cookBtn.dataset.planCook);
    }
  });

  const plannerDietSelect = document.getElementById('planner-diet-select');
  if (plannerDietSelect) {
    plannerDietSelect.value = state.plannerDiet || 'all';
    plannerDietSelect.addEventListener('change', (e) => {
      state.plannerDiet = e.target.value || 'all';
      saveState();
    });
  }

  const PLANNER_DIET_LABELS = {
    all: '',
    vegan: 'Thuần chay',
    kidFriendly: 'Không cay / Có bé',
    dairyFree: 'Không sữa & bơ',
    healthy: 'Thanh nhẹ ≤ 420 kcal',
    express: 'Nấu nhanh ≤ 15p'
  };

  document.getElementById('planner-autofill-btn').addEventListener('click', () => {
    const days = state.plannerDays || 5;
    const srv = state.servings || 1;
    const budget = Math.max(50000, Number(state.weeklyBudgetVnd) || 250000);
    const dietMode = (plannerDietSelect && plannerDietSelect.value) || state.plannerDiet || 'all';
    state.plannerDiet = dietMode;
    const SWEET_BREAKFAST_IDS = new Set(['chao-yen-mach-sua-chuoi', 'banh-kech-yen-mach-chuoi', 'banh-mi-nuong-bo-sua-trung-kieu-phap']);
    const basePool = getAllRecipes().filter(r => r.category !== 'dessert' && !SWEET_BREAKFAST_IDS.has(r.id));
    const filteredPool = basePool.filter(r => {
      if (dietMode === 'all') return true;
      const dt = getRecipeDietaryTags(r);
      if (dietMode === 'vegan') return !!dt.vegan;
      if (dietMode === 'kidFriendly') return !!dt.kidFriendly;
      if (dietMode === 'dairyFree') return !!dt.dairyFree;
      if (dietMode === 'healthy') return (r.kcal || 500) <= 420;
      if (dietMode === 'express') return (r.timeMin || 20) <= 15;
      return true;
    });
    const allPool = filteredPool.length > 0 ? filteredPool : basePool;
    if (allPool.length === 0) return;

    // Budget-aware randomized selection with category diversity across consecutive days
    const shuffled = [...allPool].sort(() => Math.random() - 0.5);
    const cheapSorted = [...allPool].sort((a, b) => getSafeCostVnd(a) - getSafeCostVnd(b));
    const chosen = [];
    let spent = 0;

    for (let i = 0; i < days; i++) {
      const remainingDays = days - i;
      const prevCat = chosen.length > 0 ? chosen[chosen.length - 1].category : null;
      const minFutureCost = cheapSorted
        .filter(r => !chosen.some(c => c.id === r.id))
        .slice(0, Math.max(0, remainingDays - 1))
        .reduce((s, r) => s + getSafeCostVnd(r) * srv, 0);
      const maxForToday = budget - spent - minFutureCost;
      const candidate = shuffled.find(r => !chosen.some(c => c.id === r.id) && r.category !== prevCat && getSafeCostVnd(r) * srv <= maxForToday)
        || shuffled.find(r => !chosen.some(c => c.id === r.id) && getSafeCostVnd(r) * srv <= maxForToday)
        || cheapSorted.find(r => !chosen.some(c => c.id === r.id) && r.category !== prevCat)
        || cheapSorted.find(r => !chosen.some(c => c.id === r.id))
        || shuffled[i % shuffled.length];
      chosen.push(candidate);
      spent += getSafeCostVnd(candidate) * srv;
    }

    state.mealPlan = {};
    chosen.forEach((r, idx) => {
      state.mealPlan[idx] = { recipeId: r.id, servings: srv };
    });
    saveState();
    renderHeader();
    renderPlanner();
    if (window.lucide) window.lucide.createIcons();
    const dietTag = PLANNER_DIET_LABELS[dietMode] ? ` (${PLANNER_DIET_LABELS[dietMode]})` : '';
    if (spent <= budget) {
      showToast(`Đã gợi ý thực đơn ${days} ngày${dietTag} (~${formatVnd(spent)}) gọn trong hạn mức ${formatVnd(budget)}!`);
    } else {
      showToast(`Đã chọn ${days} món${dietTag} tiết kiệm nhất (~${formatVnd(spent)}) gần sát hạn mức nhất!`);
    }
  });

  // V3.3 Weekly Budget Input & Presets
  document.getElementById('planner-budget-input').addEventListener('change', (e) => {
    const valK = Math.max(50, Math.min(5000, Number(e.target.value) || 250));
    state.weeklyBudgetVnd = Math.round(valK * 1000);
    saveState();
    renderPlanner();
  });

  document.querySelectorAll('.budget-preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.weeklyBudgetVnd = Number(btn.dataset.budgetPreset) || 250000;
      saveState();
      renderPlanner();
    });
  });


  // V4.4 Smart 3-Dish Combo Clicks
  const plannerCombosGrid = document.getElementById('planner-combos-grid');
  if (plannerCombosGrid) {
    plannerCombosGrid.addEventListener('click', (e) => {
      const applyBtn = e.target.closest('[data-apply-combo]');
      const cartBtn = e.target.closest('[data-apply-combo-cart]');
      const comboId = applyBtn ? applyBtn.dataset.applyCombo : (cartBtn ? cartBtn.dataset.applyComboCart : null);
      if (!comboId) return;
      const combo = SMART_COMBOS_3DISH.find(c => c.id === comboId);
      if (!combo) return;

      const srv = state.servings || 1;
      if ((state.plannerDays || 5) < 3) state.plannerDays = 3;
      const totalDays = state.plannerDays || 5;
      if (!state.mealPlan || typeof state.mealPlan !== 'object') state.mealPlan = {};

      // Find up to 3 empty slots first; if fewer than 3 empty, fill slots 0, 1, 2
      const emptySlots = [];
      for (let i = 0; i < totalDays; i++) {
        if (!state.mealPlan[i] || !state.mealPlan[i].recipeId) emptySlots.push(i);
      }
      const targetSlots = emptySlots.length >= combo.recipeIds.length
        ? emptySlots.slice(0, combo.recipeIds.length)
        : [0, 1, 2];

      combo.recipeIds.forEach((rid, idx) => {
        state.mealPlan[targetSlots[idx]] = { recipeId: rid, servings: srv };
        if (cartBtn) {
          if (!state.shoppingCart || typeof state.shoppingCart !== 'object' || Array.isArray(state.shoppingCart)) state.shoppingCart = {};
          state.shoppingCart[rid] = (Number(state.shoppingCart[rid]) || 0) + srv;
        }
      });

      saveState();
      renderHeader();
      renderPlanner();
      if (window.lucide) window.lucide.createIcons();
      showToast(cartBtn
        ? `Đã xếp "${combo.title}" vào lịch & thêm 3 món vào Giỏ đi chợ!`
        : `Đã xếp "${combo.title}" vào 3 ngày trong Thực đơn tuần!`);
    });
  }

  // V7.2: 8 National Vietnamese Sauces + Cheat Drawer Tabs
  const NATIONAL_SAUCES_8 = [
    {
      id: 'rim-mam-toi',
      name: 'Sốt Rim Mắm Tỏi Ớt',
      useFor: 'Gà rim, tôm rim, cánh gà, thịt ba chỉ',
      items: [
        { qty: 1.5, unit: 'muỗng canh', name: 'nước mắm ngon' },
        { qty: 1.5, unit: 'muỗng canh', name: 'đường' },
        { qty: 2, unit: 'muỗng canh', name: 'nước lọc' },
        { qty: 1, unit: 'muỗng cà phê', name: 'tương ớt (kèm tỏi ớt băm)' }
      ],
      tip: 'Phi thơm tỏi rồi đổ chén sốt vào rim lửa nhỏ mức 3 đến khi keo bóng.'
    },
    {
      id: 'chua-ngot',
      name: 'Sốt Chua Ngọt Cánh Gián',
      useFor: 'Sườn xào chua ngọt, cá rán, đậu hũ sốt',
      items: [
        { qty: 2, unit: 'muỗng canh', name: 'tương cà (ketchup)' },
        { qty: 1.5, unit: 'muỗng canh', name: 'đường' },
        { qty: 1.5, unit: 'muỗng canh', name: 'giấm gạo (nếu dùng nước cốt chanh chỉ lấy 1 muỗng canh)' },
        { qty: 1, unit: 'muỗng canh', name: 'nước mắm ngon' },
        { qty: 2, unit: 'muỗng canh', name: 'nước lọc' }
      ],
      tip: 'Khuấy tan trước khi đổ vào chảo để sốt lên màu đỏ cam bóng đẹp.'
    },
    {
      id: 'nuoc-mam-chua-ngot',
      name: 'Nước Mắm Chua Ngọt Quốc Dân',
      useFor: 'Chấm gỏi cuốn, bún thịt nướng, cá chiên',
      items: [
        { qty: 1, unit: 'muỗng canh', name: 'nước mắm ngon' },
        { qty: 1, unit: 'muỗng canh', name: 'đường' },
        { qty: 0.75, unit: 'muỗng canh', name: 'nước cốt chanh/tắc (chỉnh 0,5–1 mc tùy độ chua)' },
        { qty: 3, unit: 'muỗng canh', name: 'nước ấm (thêm tỏi ớt băm sau cùng)' }
      ],
      tip: 'Khuấy tan đường với nước ấm và mắm trước, cho tỏi ớt sau cùng để nổi đẹp.'
    },
    {
      id: 'tieu-den',
      name: 'Sốt Tiêu Đen Đậm Đà',
      useFor: 'Bò áp chảo, cơm bò tiêu đen, gà chiên',
      items: [
        { qty: 1.5, unit: 'muỗng canh', name: 'nước tương' },
        { qty: 1, unit: 'muỗng canh', name: 'dầu hào' },
        { qty: 1, unit: 'muỗng cà phê', name: 'tiêu đen đập dập' },
        { qty: 1, unit: 'muỗng cà phê', name: 'đường' },
        { qty: 3, unit: 'muỗng canh', name: 'nước lọc' },
        { qty: 0.5, unit: 'muỗng cà phê', name: 'bột bắp (hòa tan)' }
      ],
      tip: 'Đun lửa nhỏ mức 3 khuấy đều 1 phút là sốt sánh mượt, thơm nồng vị tiêu.'
    },
    {
      id: 'teriyaki',
      name: 'Sốt Teriyaki Mè Rang',
      useFor: 'Ức gà áp chảo, cá hồi, thịt bằm, đậu hũ',
      items: [
        { qty: 2, unit: 'muỗng canh', name: 'nước tương Nhật / nước tương ngon' },
        { qty: 1, unit: 'muỗng canh', name: 'mật ong (hoặc đường nâu)' },
        { qty: 1, unit: 'muỗng cà phê', name: 'gừng tỏi băm' },
        { qty: 2, unit: 'muỗng canh', name: 'nước lọc (rắc thêm mè trắng rang)' }
      ],
      tip: 'Rưới vào 2 phút cuối ở lửa nhỏ để sốt áo bóng mà mật ong không bị cháy.'
    },
    {
      id: 'salad-me',
      name: 'Sốt Trộn Gỏi / Salad Thanh Đạm',
      useFor: 'Salad ức gà, rau trộn dầu giấm, gỏi cuốn',
      items: [
        { qty: 1.5, unit: 'muỗng canh', name: 'nước cốt chanh hoặc giấm táo' },
        { qty: 1, unit: 'muỗng canh', name: 'dầu ô liu (hoặc dầu mè)' },
        { qty: 1, unit: 'muỗng cà phê', name: 'mật ong' },
        { qty: 0.5, unit: 'muỗng cà phê', name: 'muối tinh' },
        { qty: 1, unit: 'muỗng cà phê', name: 'mè rang giã nhẹ (kèm chút tiêu xay)' }
      ],
      tip: 'Lắc đều trong chén/hũ nhỏ rồi rưới ngay trước khi ăn để rau giữ độ giòn.'
    },
    {
      id: 'sa-te-xao',
      name: 'Sốt Xào Sa Tế Cay Thơm',
      useFor: 'Mực xào, bò xào hành tây, mì trộn cay',
      items: [
        { qty: 1, unit: 'muỗng canh', name: 'sa tế tôm / sa tế chay' },
        { qty: 1, unit: 'muỗng canh', name: 'dầu hào (hoặc nước tương)' },
        { qty: 1, unit: 'muỗng cà phê', name: 'đường' },
        { qty: 1, unit: 'muỗng canh', name: 'nước lọc (thêm sả băm)' }
      ],
      tip: 'Xào lửa lớn mức 6–7 nhanh tay trong 2 phút để nguyên liệu giòn, không ra nước.'
    },
    {
      id: 'muoi-ot-xanh',
      name: 'Muối Ớt Xanh Chấm Hải Sản & Gà',
      useFor: 'Tôm hấp, mực hấp, gà luộc, cá nướng',
      items: [
        { qty: 1, unit: 'muỗng cà phê', name: 'muối hạt' },
        { qty: 1.5, unit: 'muỗng canh', name: 'đường' },
        { qty: 2, unit: 'muỗng canh', name: 'nước cốt chanh / tắc' },
        { qty: 1, unit: 'muỗng canh', name: 'sữa đặc (tạo độ sánh dịu)' },
        { qty: 2, unit: 'trái', name: 'ớt xiêm xanh' },
        { qty: 3, unit: 'lá', name: 'lá chanh thái nhỏ' }
      ],
      tip: 'Giã nhuyễn hoặc xay mịn, cất hũ kín ngăn mát dùng dần được cả tuần.'
    }
  ];

  let cheatSauceScale = 1;

  function fmtSauceQty(q) {
    const val = Math.round(q * 10) / 10;
    return Number.isInteger(val) ? String(val) : String(val).replace('.', ',');
  }

  function renderCheatSauces() {
    const listEl = document.getElementById('cheat-sauces-list');
    if (!listEl) return;
    listEl.innerHTML = NATIONAL_SAUCES_8.map(s => `
      <div class="bg-white rounded-2xl p-3.5 border border-[#E8DFD1] flex flex-col justify-between gap-2.5">
        <div class="space-y-1.5">
          <div class="flex items-start justify-between gap-2">
            <div>
              <h4 class="text-xs sm:text-sm font-extrabold text-[#231914]">${s.name}</h4>
              <p class="text-[11px] font-medium text-[#C83E2B]">Hợp: ${s.useFor}</p>
            </div>
            <button type="button" data-copy-sauce="${s.id}" class="px-2 py-1 rounded-lg bg-[#FAF7F2] hover:bg-[#EFE8DC] border border-[#E8DFD1] text-[10px] font-bold text-[#5A4E45] shrink-0 transition" title="Chép công thức sốt">Chép</button>
          </div>
          <ul class="space-y-1 text-xs text-[#2E241E] pt-1">
            ${s.items.map(it => `<li class="flex items-baseline gap-1.5"><span class="text-[#C83E2B] font-bold">•</span><span><strong>${fmtSauceQty(it.qty * cheatSauceScale)} ${it.unit}</strong> ${it.name}</span></li>`).join('')}
          </ul>
        </div>
        <p class="text-[11px] text-[#6E6158] pt-2 border-t border-[#F3EDE3] italic">${s.tip}</p>
      </div>
    `).join('');
  }

  renderCheatSauces();

  const cheatTabsBar = document.getElementById('cheat-tabs-bar');
  if (cheatTabsBar) {
    cheatTabsBar.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cheat-tab]');
      if (!btn) return;
      const target = btn.dataset.cheatTab;
      document.querySelectorAll('.cheat-tab-btn').forEach(b => {
        const on = b.dataset.cheatTab === target;
        b.classList.toggle('bg-[#231914]', on);
        b.classList.toggle('text-white', on);
        b.classList.toggle('shadow-xs', on);
        b.classList.toggle('text-[#5A4E45]', !on);
      });
      document.querySelectorAll('.cheat-panel').forEach(p => {
        p.classList.toggle('hidden', p.id !== 'cheat-panel-' + target);
      });
    });
  }

  const sauceScaleGroup = document.getElementById('sauce-scale-group');
  if (sauceScaleGroup) {
    sauceScaleGroup.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-sauce-scale]');
      if (!btn) return;
      cheatSauceScale = Number(btn.dataset.sauceScale) || 1;
      document.querySelectorAll('.sauce-scale-btn').forEach(b => {
        const on = Number(b.dataset.sauceScale) === cheatSauceScale;
        b.classList.toggle('bg-[#231914]', on);
        b.classList.toggle('text-white', on);
        b.classList.toggle('text-[#5A4E45]', !on);
      });
      renderCheatSauces();
    });
  }

  const saucesListEl = document.getElementById('cheat-sauces-list');
  if (saucesListEl) {
    saucesListEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-copy-sauce]');
      if (!btn) return;
      const sauce = NATIONAL_SAUCES_8.find(s => s.id === btn.dataset.copySauce);
      if (!sauce) return;
      const lines = [
        `${sauce.name} (×${cheatSauceScale} phần) — Hợp: ${sauce.useFor}`,
        ...sauce.items.map(it => `- ${fmtSauceQty(it.qty * cheatSauceScale)} ${it.unit} ${it.name}`),
        `Mẹo: ${sauce.tip}`
      ].join('\n');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(lines).then(() => showToast(`Đã chép công thức ${sauce.name}`)).catch(() => {
          const ta = document.createElement('textarea');
          ta.value = lines; document.body.appendChild(ta); ta.select();
          try { document.execCommand('copy'); } catch (err) {}
          ta.remove();
          showToast(`Đã chép công thức ${sauce.name}`);
        });
      } else {
        const ta = document.createElement('textarea');
        ta.value = lines; document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); } catch (err) {}
        ta.remove();
        showToast(`Đã chép công thức ${sauce.name}`);
      }
    });
  }

  // V6.2: Planner Top Bar More Menu (•••) & Suggestions Toggle Memory
  const plannerMoreBtn = document.getElementById('planner-more-btn');
  const plannerMoreMenu = document.getElementById('planner-more-menu');
  if (plannerMoreBtn && plannerMoreMenu) {
    plannerMoreBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      plannerMoreMenu.classList.toggle('hidden');
    });
    plannerMoreMenu.addEventListener('click', () => {
      plannerMoreMenu.classList.add('hidden');
    });
    document.addEventListener('click', (e) => {
      if (!plannerMoreMenu.classList.contains('hidden') && !e.target.closest('#planner-more-menu') && !e.target.closest('#planner-more-btn')) {
        plannerMoreMenu.classList.add('hidden');
      }
    });
  }
  const sugDrawerEl = document.getElementById('planner-suggestions-drawer');
  if (sugDrawerEl) {
    const sugSummary = sugDrawerEl.querySelector('summary');
    if (sugSummary) {
      sugSummary.addEventListener('click', () => {
        sugDrawerEl.dataset.userToggled = '1';
      });
    }
  }

  // V6.1: Recipe Top Bar More Menu (•••)
  const recipeMoreBtn = document.getElementById('recipe-more-btn');
  const recipeMoreMenu = document.getElementById('recipe-more-menu');
  if (recipeMoreBtn && recipeMoreMenu) {
    recipeMoreBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      recipeMoreMenu.classList.toggle('hidden');
    });
    recipeMoreMenu.addEventListener('click', () => {
      recipeMoreMenu.classList.add('hidden');
    });
    document.addEventListener('click', (e) => {
      if (!recipeMoreMenu.classList.contains('hidden') && !e.target.closest('#recipe-more-menu') && !e.target.closest('#recipe-more-btn')) {
        recipeMoreMenu.classList.add('hidden');
      }
    });
  }

  // V5.4: Personal Recipe Notes Listeners
  function saveCurrentRecipeNote(silent) {
    const recipe = getCurrentRecipe();
    const inp = document.getElementById('family-note-input');
    const badge = document.getElementById('recipe-note-saved-badge');
    if (!recipe || !inp) return;
    const val = inp.value.trim();
    if (!state.recipeNotes || typeof state.recipeNotes !== 'object') state.recipeNotes = {};
    if (val) {
      state.recipeNotes[recipe.id] = val;
    } else {
      delete state.recipeNotes[recipe.id];
    }
    saveState();
    if (badge) badge.classList.toggle('hidden', !val);
    renderSteps(recipe);
    if (!silent) showToast(val ? 'Đã lưu ghi chú riêng cho món này!' : 'Đã xóa ghi chú món này');
  }

  const noteSaveBtn = document.getElementById('recipe-note-save-btn');
  if (noteSaveBtn) noteSaveBtn.addEventListener('click', () => saveCurrentRecipeNote(false));
  const noteInputEl = document.getElementById('family-note-input');
  if (noteInputEl) noteInputEl.addEventListener('blur', () => saveCurrentRecipeNote(true));
  const notePresetsEl = document.getElementById('recipe-note-presets');
  if (notePresetsEl) {
    notePresetsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-note-preset]');
      if (!btn || !noteInputEl) return;
      const phrase = btn.dataset.notePreset;
      const cur = noteInputEl.value.trim();
      if (!cur.includes(phrase)) {
        noteInputEl.value = cur ? (cur + '; ' + phrase) : phrase;
        saveCurrentRecipeNote(false);
      }
    });
  }

  // V5.3: 3-Tap Kitchen Setup Wizard & Market List Extras
  let wizDraft = { unit: 'level', potType: 'nonstick', servings: 1 };

  function syncWizardUI() {
    document.querySelectorAll('.wiz-unit-btn').forEach(b => {
      const on = b.dataset.wizUnit === wizDraft.unit;
      b.className = 'wiz-unit-btn py-2.5 px-2 rounded-xl border text-xs font-bold transition text-center ' + (on ? 'bg-[#231914] border-[#231914] text-white shadow-sm' : 'bg-[#FAF7F2] border-[#E8DFD1] text-[#231914] hover:border-[#231914]');
    });
    document.querySelectorAll('.wiz-pot-btn').forEach(b => {
      const on = b.dataset.wizPot === wizDraft.potType;
      b.className = 'wiz-pot-btn py-3 px-3 rounded-xl border text-xs font-bold transition text-center ' + (on ? 'bg-[#231914] border-[#231914] text-white shadow-sm' : 'bg-[#FAF7F2] border-[#E8DFD1] text-[#231914] hover:border-[#231914]');
    });
    document.querySelectorAll('.wiz-srv-btn').forEach(b => {
      const on = Number(b.dataset.wizServings) === wizDraft.servings;
      b.className = 'wiz-srv-btn py-2.5 rounded-xl border text-xs font-bold transition ' + (on ? 'bg-[#231914] border-[#231914] text-white shadow-sm' : 'bg-[#FAF7F2] border-[#E8DFD1] text-[#231914] hover:border-[#231914]');
    });
  }

  function openKitchenWizard() {
    wizDraft = {
      unit: state.unit || 'level',
      potType: state.potType || 'nonstick',
      servings: Math.min(4, Math.max(1, Number(state.servings) || 1))
    };
    syncWizardUI();
    const setModal = document.getElementById('modal-settings');
    if (setModal) setModal.classList.add('hidden');
    const wizModal = document.getElementById('modal-kitchen-wizard');
    if (wizModal) wizModal.classList.remove('hidden');
    if (window.lucide) window.lucide.createIcons();
  }

  const hubOpenWiz = document.getElementById('hub-open-wizard-btn');
  if (hubOpenWiz) hubOpenWiz.addEventListener('click', openKitchenWizard);
  const settingsOpenWiz = document.getElementById('open-kitchen-wizard-btn');
  if (settingsOpenWiz) settingsOpenWiz.addEventListener('click', openKitchenWizard);
  const hubDismissWiz = document.getElementById('hub-dismiss-wizard-btn');
  if (hubDismissWiz) {
    hubDismissWiz.addEventListener('click', () => {
      state.kitchenSetupDone = true;
      saveState();
      renderHub();
    });
  }
  const closeWizBtn = document.getElementById('close-kitchen-wizard');
  if (closeWizBtn) {
    closeWizBtn.addEventListener('click', () => {
      document.getElementById('modal-kitchen-wizard').classList.add('hidden');
    });
  }
  const wizModalEl = document.getElementById('modal-kitchen-wizard');
  if (wizModalEl) {
    wizModalEl.addEventListener('click', (e) => {
      if (e.target === wizModalEl) {
        wizModalEl.classList.add('hidden');
        return;
      }
      const uBtn = e.target.closest('[data-wiz-unit]');
      if (uBtn) { wizDraft.unit = uBtn.dataset.wizUnit; syncWizardUI(); return; }
      const pBtn = e.target.closest('[data-wiz-pot]');
      if (pBtn) { wizDraft.potType = pBtn.dataset.wizPot; syncWizardUI(); return; }
      const sBtn = e.target.closest('[data-wiz-servings]');
      if (sBtn) { wizDraft.servings = Number(sBtn.dataset.wizServings) || 1; syncWizardUI(); return; }
    });
  }
  const saveWizBtn = document.getElementById('save-kitchen-wizard-btn');
  if (saveWizBtn) {
    saveWizBtn.addEventListener('click', () => {
      state.unit = wizDraft.unit;
      state.potType = wizDraft.potType;
      state.servings = wizDraft.servings;
      state.kitchenSetupDone = true;
      saveState();
      document.getElementById('modal-kitchen-wizard').classList.add('hidden');
      renderApp();
      showToast('Đã lưu cài đặt Bếp nhà mình!');
    });
  }

  // V5.3 Shopping Hide Bought & Extra Market Items
  const hideBoughtCheck = document.getElementById('shopping-hide-bought');
  if (hideBoughtCheck) {
    hideBoughtCheck.addEventListener('change', (e) => {
      state.shoppingHideBought = !!e.target.checked;
      saveState();
      renderShopping();
      if (window.lucide) window.lucide.createIcons();
    });
  }
  const extraForm = document.getElementById('shopping-extra-form');
  if (extraForm) {
    extraForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = document.getElementById('shopping-extra-input');
      const txt = (inp && inp.value || '').trim();
      if (!txt) return;
      if (!Array.isArray(state.extraShoppingItems)) state.extraShoppingItems = [];
      state.extraShoppingItems.unshift({ id: 'ex_' + Date.now(), text: txt, bought: false });
      inp.value = '';
      saveState();
      renderShopping();
      if (window.lucide) window.lucide.createIcons();
    });
  }
  const extraListContainer = document.getElementById('shopping-extra-list');
  if (extraListContainer) {
    extraListContainer.addEventListener('click', (e) => {
      const rmBtn = e.target.closest('[data-extra-remove]');
      if (rmBtn) {
        const id = rmBtn.dataset.extraRemove;
        if (!state._deletedIds || typeof state._deletedIds !== 'object') state._deletedIds = {};
        state._deletedIds[String(id)] = Date.now();
        state.extraShoppingItems = (state.extraShoppingItems || []).filter(x => x.id !== id);
        saveState();
        renderShopping();
        if (window.lucide) window.lucide.createIcons();
      }
    });
    extraListContainer.addEventListener('change', (e) => {
      const cb = e.target.closest('[data-extra-toggle]');
      if (!cb) return;
      const id = cb.dataset.extraToggle;
      const item = (state.extraShoppingItems || []).find(x => x.id === id);
      if (item) {
        item.bought = !!cb.checked;
        saveState();
        renderShopping();
        if (window.lucide) window.lucide.createIcons();
      }
    });
  }

  // V5.1 Collapsible Filter Drawer & Active Strip
  const toggleFiltersBtn = document.getElementById('toggle-filters-btn');
  const filtersPanel = document.getElementById('hub-multi-filters-panel');
  const closeFiltersBtn = document.getElementById('close-filters-btn');
  if (toggleFiltersBtn && filtersPanel) {
    toggleFiltersBtn.addEventListener('click', () => {
      filtersPanel.classList.toggle('hidden');
    });
  }
  if (closeFiltersBtn && filtersPanel) {
    closeFiltersBtn.addEventListener('click', () => {
      filtersPanel.classList.add('hidden');
    });
  }
  const activeFilterStripEl = document.getElementById('hub-active-filter-strip');
  if (activeFilterStripEl) {
    activeFilterStripEl.addEventListener('click', (e) => {
      if (e.target.closest('[data-clear-multi-filters]')) {
        state.hubFilters = { express8: false, quick: false, budget: false, lowCal: false, highProtein: false, lowCarb: false, softDigest: false, fullMatch: false, nearMatch: false, vegan: false, dairyFree: false, kidFriendly: false, mealPrep: false };
        saveState();
        renderHub();
        if (window.lucide) window.lucide.createIcons();
        return;
      }
      const rmBtn = e.target.closest('[data-remove-filter]');
      if (!rmBtn) return;
      const k = rmBtn.dataset.removeFilter;
      if (state.hubFilters) state.hubFilters[k] = false;
      saveState();
      renderHub();
      if (window.lucide) window.lucide.createIcons();
    });
  }

  // V5.1 Everyday Quick-Entry Cards
  const quickEntriesEl = document.getElementById('hub-quick-entries');
  if (quickEntriesEl) {
    quickEntriesEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-quick-entry]');
      if (!btn) return;
      const mode = btn.dataset.quickEntry;
      state.hubFilters = { express8: false, quick: false, budget: false, lowCal: false, highProtein: false, lowCarb: false, softDigest: false, fullMatch: false, nearMatch: false, vegan: false, dairyFree: false, kidFriendly: false, mealPrep: false };
      state.hubCategory = 'all';
      if (mode === 'quick-home') {
        state.hubFilters.quick = true;
        showToast('Đang hiện các món nấu nhanh dưới 15 phút');
      } else if (mode === 'pantry-now') {
        const drawer = document.getElementById('pantry-drawer');
        const chev = document.getElementById('pantry-chevron');
        if (drawer) drawer.classList.remove('hidden');
        if (chev) chev.classList.add('rotate-180');
        showToast('Chọn nguyên liệu đang có trong tủ lạnh nhé!');
      } else if (mode === 'kid-friendly') {
        state.hubFilters.kidFriendly = true;
        showToast('Đang hiện các món vị dịu, ít cay cho cả nhà');
      } else if (mode === 'light-vegan') {
        state.hubCategory = 'group_light';
        showToast('Đang hiện các món Chay & Thanh đạm');
      }
      saveState();
      renderHub();
      if (window.lucide) window.lucide.createIcons();
      const gridEl = document.getElementById('hub-category-pills');
      if (mode !== 'pantry-now' && gridEl) {
        gridEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }

  // V3.4 Multi-Condition Filter Clicks
  document.getElementById('hub-multi-filters').addEventListener('click', (e) => {
    if (e.target.closest('[data-clear-multi-filters]')) {
      state.hubFilters = { express8: false, quick: false, budget: false, lowCal: false, highProtein: false, lowCarb: false, softDigest: false, fullMatch: false, nearMatch: false, vegan: false, dairyFree: false, kidFriendly: false, mealPrep: false };
      saveState();
      renderHub();
      if (window.lucide) window.lucide.createIcons();
      return;
    }
    const btn = e.target.closest('[data-multi-filter]');
    if (!btn) return;
    const key = btn.dataset.multiFilter;
    state.hubFilters = state.hubFilters || {};
    state.hubFilters[key] = !state.hubFilters[key];
    if (key === 'fullMatch' && state.hubFilters.fullMatch) state.hubFilters.nearMatch = false;
    if (key === 'nearMatch' && state.hubFilters.nearMatch) state.hubFilters.fullMatch = false;
    saveState();
    renderHub();
    if (window.lucide) window.lucide.createIcons();
  });

  // V3.4 Shuffle Days in Weekly Planner
  document.getElementById('planner-shuffle-days-btn').addEventListener('click', () => {
    const days = state.plannerDays || 5;
    state.mealPlan = state.mealPlan || {};
    const filledIndices = [];
    const entries = [];
    for (let i = 0; i < days; i++) {
      if (state.mealPlan[i] && state.mealPlan[i].recipeId) {
        filledIndices.push(i);
        entries.push(state.mealPlan[i]);
      }
    }
    if (entries.length < 2) {
      showToast('Cần ít nhất 2 ngày có món để đảo thứ tự');
      return;
    }
    for (let i = entries.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [entries[i], entries[j]] = [entries[j], entries[i]];
    }
    filledIndices.forEach((dayIdx, k) => {
      state.mealPlan[dayIdx] = entries[k];
    });
    saveState();
    renderPlanner();
    if (window.lucide) window.lucide.createIcons();
    showToast('Đã đảo thứ tự các ngày trong thực đơn tuần!');
  });

  // V3.4 Kitchen Cheat Drawer Modal & 1-Tap Timers
  function openCheatDrawer() {
    const maxW = state.cooktopMaxW || 2000;
    const noteEl = document.getElementById('cheat-power-note');
    if (noteEl) {
      const lowW = Math.round(600 * (maxW / 2000) / 50) * 50;
      const midW = Math.round(1000 * (maxW / 2000) / 50) * 50;
      noteEl.textContent = `Bếp đang hiệu chuẩn: ${maxW}W · Kho/rim giữ ~${lowW}W, xào áp chảo ~${midW}W, đun sôi nhanh dùng tối đa ${maxW}W.`;
    }
    document.getElementById('modal-cheat-drawer').classList.remove('hidden');
    if (window.lucide) window.lucide.createIcons();
  }

  document.getElementById('open-cheat-btn').addEventListener('click', openCheatDrawer);
  document.getElementById('close-cheat-drawer').addEventListener('click', () => {
    document.getElementById('modal-cheat-drawer').classList.add('hidden');
  });
  document.getElementById('modal-cheat-drawer').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) {
      e.currentTarget.classList.add('hidden');
      return;
    }
    const tBtn = e.target.closest('[data-cheat-timer]');
    if (!tBtn) return;
    const tid = 'cheat_' + tBtn.dataset.cheatTimer;
    const label = tBtn.dataset.cheatLabel;
    const sec = Number(tBtn.dataset.cheatSec) || 180;
    startTimer(tid, label, sec);
    document.getElementById('modal-cheat-drawer').classList.add('hidden');
  });

  // V3.3 Print Recipe (uses print-mode-recipe to print full ingredients + steps cleanly)
  document.getElementById('recipe-print-btn').addEventListener('click', () => {
    if (window.BepPrint && typeof window.BepPrint.triggerPrint === 'function') {
      window.BepPrint.triggerPrint('print-mode-recipe');
    } else {
      window.print();
    }
  });

  // V3.3 Shareable PNG Card Preview Modal helpers
  function openCardPreview(dataUrl, filename, titleText) {
    document.getElementById('card-preview-title').textContent = titleText || 'Thẻ ảnh chia sẻ (PNG)';
    document.getElementById('card-preview-img').src = dataUrl;
    const dl = document.getElementById('card-preview-download');
    dl.href = dataUrl;
    dl.setAttribute('download', filename || 'bep-1-noi-card.png');
    document.getElementById('modal-card-preview').classList.remove('hidden');
    if (window.lucide) window.lucide.createIcons();
  }

  document.getElementById('close-card-preview').addEventListener('click', () => {
    document.getElementById('modal-card-preview').classList.add('hidden');
  });

  document.getElementById('modal-card-preview').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) e.currentTarget.classList.add('hidden');
  });

  function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
    const words = String(text || '').split(/\s+/);
    let line = '';
    let lines = 0;
    for (let i = 0; i < words.length; i++) {
      const test = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxWidth && line) {
        lines++;
        if (maxLines && lines >= maxLines) {
          ctx.fillText(line + '…', x, y);
          return y + lineHeight;
        }
        ctx.fillText(line, x, y);
        line = words[i];
        y += lineHeight;
      } else {
        line = test;
      }
    }
    if (line) {
      ctx.fillText(line, x, y);
      y += lineHeight;
    }
    return y;
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // Export Active Recipe as Editorial PNG Card
  document.getElementById('recipe-export-png-btn').addEventListener('click', () => {
    const recipe = getCurrentRecipe();
    if (!recipe) return;
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext('2d');

    // Background
    ctx.fillStyle = '#FAF7F2';
    ctx.fillRect(0, 0, 1080, 1350);

    // Header bar
    ctx.fillStyle = '#C83E2B';
    ctx.font = '800 26px Inter, sans-serif';
    ctx.fillText('BẾP 1 NỒI  ·  1 NỒI • 1 BẾP TỪ', 64, 74);
    ctx.fillStyle = '#6E6158';
    ctx.font = '600 22px Inter, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${state.servings} phần ăn  ·  Bếp ${state.cooktopMaxW || 2000}W`, 1016, 74);
    ctx.textAlign = 'left';

    const drawRest = () => {
      // Title
      ctx.fillStyle = '#231914';
      ctx.font = '700 46px Georgia, serif';
      let y = wrapCanvasText(ctx, recipe.title, 64, 620, 952, 56, 2);

      // Meta strip
      const srv = state.servings || 1;
      const m = getRecipeMacros(recipe);
      const kcalTotal = (recipe.kcal || 520) * srv;
      const costTotal = getSafeCostVnd(recipe) * srv;
      ctx.fillStyle = '#5A4E45';
      ctx.font = '700 24px Inter, sans-serif';
      ctx.fillText(`${recipe.timeMin} phút   •   ${recipe.difficulty}   •   ~${kcalTotal} kcal   •   ~${formatVnd(costTotal)}`, 64, y + 14);
      y += 46;

      // Macro box
      drawRoundedRect(ctx, 64, y, 952, 86, 20);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = '#E8DFD1';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.font = '700 24px Inter, sans-serif';
      ctx.fillStyle = '#C83E2B';
      ctx.fillText(`Đạm (P): ${m.p * srv}g`, 96, y + 38);
      ctx.fillStyle = '#D97706';
      ctx.fillText(`Tinh bột (C): ${m.c * srv}g`, 390, y + 38);
      ctx.fillStyle = '#15803D';
      ctx.fillText(`Béo (F): ${m.f * srv}g`, 740, y + 38);

      // Macro bar
      const tot = Math.max(1, m.p * 4 + m.c * 4 + m.f * 9);
      const bw = 888;
      const pw = Math.round((m.p * 4 / tot) * bw);
      const cw = Math.round((m.c * 4 / tot) * bw);
      const fw = bw - pw - cw;
      ctx.fillStyle = '#C83E2B'; ctx.fillRect(96, y + 54, pw, 12);
      ctx.fillStyle = '#F59E0B'; ctx.fillRect(96 + pw, y + 54, cw, 12);
      ctx.fillStyle = '#16A34A'; ctx.fillRect(96 + pw + cw, y + 54, fw, 12);
      y += 120;

      // Ingredients section
      ctx.fillStyle = '#C83E2B';
      ctx.font = '800 22px Inter, sans-serif';
      ctx.fillText('NGUYÊN LIỆU CHÍNH', 64, y);
      y += 34;

      const allItems = (recipe.ingredientGroups || []).flatMap(g => g.items).slice(0, 8);
      ctx.fillStyle = '#231914';
      ctx.font = '600 23px Inter, sans-serif';
      allItems.forEach(item => {
        const rawExportQty = item.isWaterMatched ? getBoilingWaterLiters(srv) : (item.isSpice ? (item.baseQty || 0) * srv * getSpiceMultiplier(state.spice) : (item.baseQty || 0) * srv);
        const qtyStr = rawExportQty ? `${formatQty(rawExportQty)} ${item.unit} ` : '';
        y = wrapCanvasText(ctx, `•  ${qtyStr}${scaleEmbeddedQuantitiesInName(item.name, state.servings)}`, 64, y, 952, 34, 1);
      });

      // One-Pot Logic Footer Box
      y = Math.min(Math.max(y + 14, 1140), 1196);
      drawRoundedRect(ctx, 64, y, 952, 124, 22);
      ctx.fillStyle = '#231914';
      ctx.fill();
      ctx.fillStyle = '#FCD34D';
      ctx.font = '800 20px Inter, sans-serif';
      ctx.fillText('MẠCH NẤU 1 NỒI KHÔNG RỬA GIỮA CHỪNG', 92, y + 36);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '500 21px Inter, sans-serif';
      const cleanOnePotText = String(recipe.onePotLogic || recipe.goldenTip || '')
        .replace(/<[^>]+>/g, '')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/&nbsp;/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      wrapCanvasText(ctx, cleanOnePotText, 92, y + 70, 896, 30, 2);

      try {
        const url = canvas.toDataURL('image/png');
        openCardPreview(url, `bep-1-noi-${recipe.id}.png`, `Thẻ món: ${recipe.shortTitle}`);
      } catch (err) {
        showToast('Không thể xuất ảnh thẻ món này');
      }
    };

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      ctx.save();
      drawRoundedRect(ctx, 64, 102, 952, 456, 28);
      ctx.clip();
      const ratio = Math.max(952 / img.width, 456 / img.height);
      const dw = img.width * ratio;
      const dh = img.height * ratio;
      ctx.drawImage(img, 64 + (952 - dw) / 2, 102 + (456 - dh) / 2, dw, dh);
      ctx.restore();
      drawRest();
    };
    img.onerror = () => {
      drawRoundedRect(ctx, 64, 102, 952, 456, 28);
      ctx.fillStyle = '#231914';
      ctx.fill();
      drawRest();
    };
    img.src = safeImageUrl(recipe.image);
  });

  // Export Weekly Meal Plan as Editorial PNG Card
  document.getElementById('planner-export-png-btn').addEventListener('click', () => {
    const days = state.plannerDays || 5;
    const recipes = getAllRecipes();
    const byId = {};
    recipes.forEach(r => { byId[r.id] = r; });

    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#FAF7F2';
    ctx.fillRect(0, 0, 1080, 1350);

    ctx.fillStyle = '#C83E2B';
    ctx.font = '800 26px Inter, sans-serif';
    ctx.fillText('BẾP 1 NỒI  ·  THỰC ĐƠN TUẦN', 64, 80);

    ctx.fillStyle = '#231914';
    ctx.font = '700 48px Georgia, serif';
    ctx.fillText(`Lịch Nấu Ăn ${days} Ngày Chuẩn 1 Nồi`, 64, 148);

    let totalCost = 0, totalKcal = 0, filled = 0, totP = 0, totC = 0, totF = 0;
    let y = 210;
    for (let i = 0; i < days; i++) {
      const entry = (state.mealPlan || {})[i];
      const r = entry && byId[entry.recipeId];
      const srv = r ? Math.max(1, Number(entry.servings) || 1) : 1;
      if (r) {
        filled++;
        totalCost += getSafeCostVnd(r) * srv;
        totalKcal += (r.kcal || 520);
        const rm = getRecipeMacros(r);
        totP += rm.p; totC += rm.c; totF += rm.f;
      }

      drawRoundedRect(ctx, 64, y, 952, 122, 22);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = '#E8DFD1';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#C83E2B';
      ctx.font = '800 22px Inter, sans-serif';
      ctx.fillText(DAY_LABELS[i].toUpperCase(), 92, y + 40);

      if (r) {
        ctx.fillStyle = '#231914';
        ctx.font = '700 28px Georgia, serif';
        wrapCanvasText(ctx, r.title, 92, y + 76, 680, 32, 1);
        const rm = getRecipeMacros(r);
        ctx.fillStyle = '#6E6158';
        ctx.font = '600 20px Inter, sans-serif';
        ctx.fillText(`${srv} phần  ·  ${r.timeMin}p  ·  ~${r.kcal || 520} kcal  ·  P ${rm.p}g / C ${rm.c}g / F ${rm.f}g`, 92, y + 106);

        ctx.textAlign = 'right';
        ctx.fillStyle = '#15803D';
        ctx.font = '800 26px Inter, sans-serif';
        ctx.fillText(`~${formatVnd(getSafeCostVnd(r) * srv)}`, 984, y + 72);
        ctx.textAlign = 'left';
      } else {
        ctx.fillStyle = '#9C8E82';
        ctx.font = '600 24px Inter, sans-serif';
        ctx.fillText('Chưa chọn món', 92, y + 80);
      }
      y += 138;
    }

    // Summary Footer
    const budget = Math.max(50000, Number(state.weeklyBudgetVnd) || 250000);
    const avgK = filled ? Math.round(totalKcal / filled) : 0;
    const avgP = filled ? Math.round(totP / filled) : 0;
    const avgC = filled ? Math.round(totC / filled) : 0;
    const avgF = filled ? Math.round(totF / filled) : 0;

    const fy = 1190;
    drawRoundedRect(ctx, 64, fy, 952, 110, 24);
    ctx.fillStyle = '#231914';
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 26px Inter, sans-serif';
    ctx.fillText(`Tổng dự chi: ~${formatVnd(totalCost)} / Hạn mức ${formatVnd(budget)}`, 96, fy + 48);
    ctx.fillStyle = '#FCD34D';
    ctx.font = '700 22px Inter, sans-serif';
    ctx.fillText(`TB mỗi ngày: ~${avgK} kcal  ·  Đạm ${avgP}g  ·  Tinh bột ${avgC}g  ·  Béo ${avgF}g`, 96, fy + 84);

    try {
      const url = canvas.toDataURL('image/png');
      openCardPreview(url, `bep-1-noi-thuc-don-${days}-ngay.png`, `Thẻ Thực Đơn ${days} Ngày (PNG)`);
    } catch (err) {
      showToast('Không thể xuất ảnh thực đơn tuần');
    }
  });

  document.getElementById('planner-clear-btn').addEventListener('click', () => {
    state.mealPlan = {};
    saveState();
    renderHeader();
    renderPlanner();
    if (window.lucide) window.lucide.createIcons();
    showToast('Đã xóa sạch lịch thực đơn tuần');
  });

  document.getElementById('planner-push-cart-btn').addEventListener('click', () => {
    const days = state.plannerDays || 5;
    const allIds = new Set(getAllRecipes().map(r => r.id));
    const aggregated = {};
    let mealCount = 0;
    for (let i = 0; i < days; i++) {
      const entry = state.mealPlan && state.mealPlan[i];
      if (!entry || !entry.recipeId || !allIds.has(entry.recipeId)) continue;
      aggregated[entry.recipeId] = (aggregated[entry.recipeId] || 0) + (Number(entry.servings) || 1);
      mealCount++;
    }
    if (mealCount === 0) {
      showToast('Hãy chọn ít nhất 1 món trong lịch trước khi đổ sang Giỏ chợ');
      return;
    }
    state.shoppingCart = aggregated;
    state.view = 'shopping';
    saveState();
    renderApp();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(`Đã đổ ${mealCount} bữa từ thực đơn tuần sang Giỏ đi chợ!`);
  });

  document.getElementById('planner-copy-btn').addEventListener('click', () => {
    const days = state.plannerDays || 5;
    const byId = {};
    getAllRecipes().forEach(r => { byId[r.id] = r; });
    const lines = [];
    for (let i = 0; i < days; i++) {
      const entry = state.mealPlan && state.mealPlan[i];
      const r = (entry && byId[entry.recipeId]) ? byId[entry.recipeId] : null;
      if (r) {
        const srv = Number(entry.servings) || 1;
        lines.push(`${DAY_LABELS[i]}: ${r.title} (${srv} phần • ~${formatVnd(getSafeCostVnd(r) * srv)})`);
      } else {
        lines.push(`${DAY_LABELS[i]}: (Chưa chọn món)`);
      }
    }
    const text = `THỰC ĐƠN ${days} NGÀY — BẾP 1 NỒI\n` + lines.join('\n');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast('Đã sao chép lịch thực đơn tuần!')).catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
  });

  // --- CHẶNG 4: DARK MODE, VOICE READ-ALOUD & COOKING STATS ---
  document.getElementById('theme-toggle-btn').addEventListener('click', () => {
    state.darkMode = !state.darkMode;
    saveState();
    renderHeader();
    if (window.lucide) window.lucide.createIcons();
    showToast(state.darkMode ? 'Đã bật Chế độ tối (Dark Mode)' : 'Đã chuyển sang Chế độ sáng');
  });

  // --- V16.0.0 GIAI ĐOẠN 2: UNIFIED AUDIO QUEUE + LOCAL NEURAL TTS (PIPER WASM) ---
  let speechQueue = [];
  let activeSpeechItem = null;
  let speechPlaybackToken = 0;
  let isAppSpeaking = false;
  let lastSpeechEndedAt = 0;

  function emitSpeechEvent(name, detail) {
    try {
      window.dispatchEvent(new CustomEvent(name, { detail: detail || {} }));
    } catch (e) {}
  }

  function updateSpeechPauseBtnUI() {
    const btn = document.getElementById('cm-speech-pause-btn');
    const pauseIcon = document.getElementById('cm-speech-pause-icon');
    const resumeIcon = document.getElementById('cm-speech-resume-icon');
    const lbl = document.getElementById('cm-speech-pause-label');
    if (!btn) return;
    btn.classList.toggle('hidden', !isAppSpeaking);
    const isP = !!(window.BepTTS && window.BepTTS.isPaused());
    if (pauseIcon) pauseIcon.classList.toggle('hidden', isP);
    if (resumeIcon) resumeIcon.classList.toggle('hidden', !isP);
    if (lbl) lbl.textContent = isP ? 'Tiếp tục' : 'Tạm dừng';
  }

  function stopVoice() {
    speechPlaybackToken++;
    speechQueue = [];
    activeSpeechItem = null;
    if (window.BepTTS && typeof window.BepTTS.stop === 'function') {
      window.BepTTS.stop();
    } else {
      try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) {}
    }
    if (isAppSpeaking) {
      isAppSpeaking = false;
      lastSpeechEndedAt = Date.now();
      emitSpeechEvent('bep:speech-end', { aborted: true });
    }
    updateSpeechPauseBtnUI();
  }

  function stripHtml(htmlStr) {
    if (window.BepSpeechNormalizer && typeof window.BepSpeechNormalizer.stripHtmlSafe === 'function') {
      return window.BepSpeechNormalizer.stripHtmlSafe(htmlStr);
    }
    const tmp = document.createElement('div');
    tmp.innerHTML = htmlStr || '';
    return (tmp.textContent || tmp.innerText || '').replace(/\s+/g, ' ').trim();
  }

  function normalizeSpeechText(rawText) {
    if (window.BepSpeechNormalizer && typeof window.BepSpeechNormalizer.normalizeForSpeech === 'function') {
      return window.BepSpeechNormalizer.normalizeForSpeech(rawText);
    }
    return stripHtml(rawText);
  }

  function chunkSpeechText(text) {
    if (window.BepSpeechNormalizer && typeof window.BepSpeechNormalizer.splitIntoChunks === 'function') {
      return window.BepSpeechNormalizer.splitIntoChunks(text, 140);
    }
    return text ? [text] : [];
  }

  function processSpeechQueue() {
    if (activeSpeechItem || speechQueue.length === 0) return;

    speechQueue.sort((a, b) => (b.priority - a.priority) || (a.enqueuedAt - b.enqueuedAt));
    const item = speechQueue.shift();
    if (!item || !item.chunks || item.chunks.length === 0) {
      processSpeechQueue();
      return;
    }

    activeSpeechItem = item;
    const myToken = ++speechPlaybackToken;

    if (!isAppSpeaking) {
      isAppSpeaking = true;
      emitSpeechEvent('bep:speech-start', { priority: item.priority, source: item.source });
      updateSpeechPauseBtnUI();
    }

    const persistInDb = item.source === 'cook-intro' || item.source === 'cook-outro' || String(item.source || '').startsWith('timer-');
    const opts = {
      engine: state.ttsEngine || 'auto',
      voiceId: state.ttsVoiceId || 'vi_VN-vais1000-medium',
      rate: item.rate || Number(state.speechRate) || 0.96,
      persistInDb
    };

    const finishItem = () => {
      if (myToken !== speechPlaybackToken) return;
      activeSpeechItem = null;
      if (speechQueue.length > 0) {
        processSpeechQueue();
      } else {
        isAppSpeaking = false;
        lastSpeechEndedAt = Date.now();
        emitSpeechEvent('bep:speech-end', { source: item.source });
        updateSpeechPauseBtnUI();
      }
    };

    if (window.BepTTS && typeof window.BepTTS.speakChunks === 'function') {
      window.BepTTS.speakChunks(item.chunks, opts).then(finishItem).catch(finishItem);
    } else if ('speechSynthesis' in window) {
      try {
        const utter = new SpeechSynthesisUtterance(item.chunks.join(' '));
        utter.lang = 'vi-VN';
        utter.rate = opts.rate;
        utter.onend = finishItem;
        utter.onerror = finishItem;
        window.speechSynthesis.speak(utter);
      } catch (e) { finishItem(); }
    } else {
      finishItem();
    }
  }

  function enqueueSpeech(rawText, opts) {
    const options = opts || {};
    const priority = Number(options.priority) || 1;
    const normalized = normalizeSpeechText(rawText);
    const chunks = chunkSpeechText(normalized);
    if (chunks.length === 0) return false;

    if (options.replace || (activeSpeechItem && priority > activeSpeechItem.priority)) {
      speechPlaybackToken++;
      if (options.replace) {
        speechQueue = speechQueue.filter(q => q.priority > priority);
      }
      activeSpeechItem = null;
      if (window.BepTTS && typeof window.BepTTS.stop === 'function') {
        window.BepTTS.stop();
      } else {
        try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) {}
      }
      updateSpeechPauseBtnUI();
    }

    speechQueue.push({
      chunks,
      priority,
      rate: options.rate || Number(state.speechRate) || 0.96,
      source: options.source || 'general',
      enqueuedAt: Date.now()
    });
    processSpeechQueue();
    return true;
  }

  function buildCookIntroScript(recipe, steps) {
    const srv = Math.max(1, Number(state.servings) || 1);
    const title = stripHtml(recipe.shortTitle || recipe.title);
    const totalSteps = Array.isArray(steps) ? steps.length : 0;
    const mins = recipe.timeMin || recipe.totalMinutes || recipe.time || 0;
    const timePart = mins > 0 ? `, dự kiến khoảng ${mins} phút` : '';
    return `Bắt đầu nấu món ${title} cho ${srv} phần ăn, gồm ${totalSteps} bước${timePart}. Sẵn sàng nhé!`;
  }

  function buildStepSpeechScript(recipe, steps, curId) {
    const step = steps[curId - 1];
    if (!step) return '';
    const calH = calibrateHeat(step.heat);
    const friendlyHeat = getFriendlyHeatLabel(calH);
    const heatSpoken = state.unit === 'watt' ? calH.watt : state.unit === 'level' ? calH.level : calH.temp;
    const bodyText = step.instructions.map(stripHtml).join('. ');
    const sensoryText = stripHtml(getStepSensoryCue(step, recipe));
    return `Bước ${curId}: ${stripHtml(step.title)}. Chỉnh bếp ${friendlyHeat}, ${heatSpoken}. ${bodyText}. Đạt chuẩn khi: ${sensoryText}`;
  }

  function prefetchNextStepAudio(recipe, steps, curId) {
    if (!window.BepTTS || typeof window.BepTTS.prefetchChunks !== 'function') return;
    if (!window.BepTTS.isPiperReady(state.ttsVoiceId)) return;
    if (!recipe || !Array.isArray(steps) || curId >= steps.length) return;
    const nextScript = buildStepSpeechScript(recipe, steps, curId + 1);
    if (!nextScript) return;
    const chunks = chunkSpeechText(normalizeSpeechText(nextScript));
    window.BepTTS.prefetchChunks(chunks, {
      engine: state.ttsEngine || 'auto',
      voiceId: state.ttsVoiceId || 'vi_VN-vais1000-medium'
    }).catch(() => {});
  }

  function speakCookIntroAndStep() {
    const recipe = getCurrentRecipe();
    if (!recipe) return;
    const steps = recipe.buildSteps(state.servings, state.spice);
    const curId = Math.max(1, Math.min(steps.length, getActiveStep(recipe.id) || 1));
    const introScript = buildCookIntroScript(recipe, steps);
    const stepScript = buildStepSpeechScript(recipe, steps, curId);
    if (!stepScript) return;

    enqueueSpeech(introScript, { priority: 1, replace: true, source: 'cook-intro' });
    enqueueSpeech(stepScript, { priority: 1, replace: false, source: 'cook-step' });
    prefetchNextStepAudio(recipe, steps, curId);
    const usingAi = window.BepTTS && window.BepTTS.isPiperReady(state.ttsVoiceId);
    showToast(usingAi ? `Giọng AI đang giới thiệu & đọc Bước ${curId}...` : `Đang giới thiệu & đọc Bước ${curId}...`);
  }

  function speakCurrentStep() {
    const recipe = getCurrentRecipe();
    if (!recipe) return;
    const steps = recipe.buildSteps(state.servings, state.spice);
    const curId = Math.max(1, Math.min(steps.length, getActiveStep(recipe.id) || 1));
    const fullScript = buildStepSpeechScript(recipe, steps, curId);
    if (!fullScript) return;

    enqueueSpeech(fullScript, { priority: 1, replace: true, source: 'cook-step' });
    prefetchNextStepAudio(recipe, steps, curId);
    const usingAi = window.BepTTS && window.BepTTS.isPiperReady(state.ttsVoiceId);
    showToast(usingAi ? `Giọng AI đang đọc Bước ${curId}...` : `Đang đọc Bước ${curId}...`);
  }

  // Cook Mode Pause/Resume Speech button
  document.getElementById('cm-speech-pause-btn')?.addEventListener('click', () => {
    if (!window.BepTTS) return;
    if (window.BepTTS.isPaused()) {
      window.BepTTS.resume();
    } else {
      window.BepTTS.pause();
    }
    updateSpeechPauseBtnUI();
  });

  // --- LOCAL NEURAL TTS (PIPER WASM) SETTINGS CONTROLLER ---
  let ttsDownloading = false;
  async function refreshTtsSettingsUI() {
    const voiceSel = document.getElementById('tts-voice-select');
    const badge = document.getElementById('tts-model-badge');
    const info = document.getElementById('tts-cache-info');
    const dlBtn = document.getElementById('tts-download-btn');
    const dlLbl = document.getElementById('tts-download-btn-label');
    const delBtn = document.getElementById('tts-delete-btn');
    const rateLbl = document.getElementById('tts-rate-label');

    const curVoice = state.ttsVoiceId || 'vi_VN-vais1000-medium';
    const curRate = Number(state.speechRate) || 0.96;
    if (voiceSel) voiceSel.value = curVoice;
    if (rateLbl) rateLbl.textContent = curRate.toFixed(2).replace(/\.00$/, '') + 'x';
    document.querySelectorAll('.tts-rate-btn').forEach((b) => {
      const active = Math.abs(Number(b.dataset.ttsRate) - curRate) < 0.02;
      b.classList.toggle('tts-rate-active', active);
      b.classList.toggle('bg-[#231914]', active);
      b.classList.toggle('border-[#231914]', active);
      b.classList.toggle('text-white', active);
      b.classList.toggle('bg-white', !active);
      b.classList.toggle('border-[#E8DFD1]', !active);
      b.classList.toggle('text-[#5A4E45]', !active);
    });

    if (!window.BepTTS || ttsDownloading) return;
    const st = await window.BepTTS.getModelStatus(curVoice);
    const audioStats = (window.Bep1NoiDB && typeof window.Bep1NoiDB.getAudioCacheStats === 'function')
      ? await window.Bep1NoiDB.getAudioCacheStats()
      : { count: 0, totalBytes: 0 };

    if (st.cached) {
      const mb = ((st.totalBytes + audioStats.totalBytes) / (1024 * 1024)).toFixed(1);
      if (badge) {
        badge.textContent = 'Sẵn sàng Offline';
        badge.className = 'text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#DCFCE7] border border-[#86EFAC] text-[#15803D]';
      }
      if (info) info.textContent = `Đã lưu cục bộ (${mb} MB · ${audioStats.count} câu cache) — đọc không cần mạng.`;
      if (dlLbl) dlLbl.textContent = 'Đã tải gói AI';
      if (dlBtn) { dlBtn.classList.add('opacity-75'); dlBtn.disabled = true; }
      if (delBtn) delBtn.classList.remove('hidden');
    } else {
      if (badge) {
        badge.textContent = 'Chưa tải';
        badge.className = 'text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#FAF7F2] border border-[#E8DFD1] text-[#6E6158]';
      }
      if (info) info.textContent = 'Chưa tải gói AI — hiện dùng giọng mặc định của thiết bị (tải 1 lần ~63 MB).';
      if (dlLbl) dlLbl.textContent = 'Tải gói giọng AI';
      if (dlBtn) { dlBtn.classList.remove('opacity-75'); dlBtn.disabled = false; }
      if (delBtn) delBtn.classList.add('hidden');
    }
  }

  document.getElementById('tts-voice-select')?.addEventListener('change', (e) => {
    state.ttsVoiceId = e.target.value || 'vi_VN-vais1000-medium';
    saveState();
    refreshTtsSettingsUI();
  });

  document.getElementById('tts-rate-group')?.addEventListener('click', (e) => {
    const btn = e.target.closest('.tts-rate-btn');
    if (!btn) return;
    const rate = Math.max(0.85, Math.min(1.25, Number(btn.dataset.ttsRate) || 0.96));
    state.speechRate = rate;
    saveState();
    refreshTtsSettingsUI();
    showToast(`Đã chỉnh tốc độ đọc ${rate}x`);
  });

  document.getElementById('tts-download-btn')?.addEventListener('click', async () => {
    if (ttsDownloading || !window.BepTTS) return;
    const curVoice = state.ttsVoiceId || 'vi_VN-vais1000-medium';
    const progWrap = document.getElementById('tts-download-progress-wrap');
    const progBar = document.getElementById('tts-download-progress-bar');
    const progPct = document.getElementById('tts-download-pct');
    const progStage = document.getElementById('tts-download-stage');
    const dlLbl = document.getElementById('tts-download-btn-label');

    ttsDownloading = true;
    if (progWrap) progWrap.classList.remove('hidden');
    if (dlLbl) dlLbl.textContent = 'Đang tải...';
    try {
      const st = await window.BepTTS.downloadModel(curVoice, (p) => {
        const pct = Math.max(0, Math.min(100, Number(p.percent) || 0));
        if (progBar) progBar.style.width = pct + '%';
        if (progPct) progPct.textContent = pct + '%';
        if (progStage) {
          const map = { config: 'Đang tải cấu hình giọng...', model: 'Đang tải mô hình AI ONNX...', runtime: 'Đang khởi tạo Piper WASM...', ready: 'Hoàn tất!' };
          progStage.textContent = map[p.stage] || 'Đang tải gói giọng đọc...';
        }
      });
      showToast(st.cached ? 'Đã tải xong gói giọng đọc AI ngoại tuyến!' : 'Đã hoàn tất thiết lập giọng đọc');
    } catch (err) {
      showToast('Chưa tải được gói AI (kiểm tra mạng/CORS) — tiếp tục dùng giọng thiết bị');
    } finally {
      ttsDownloading = false;
      if (progWrap) setTimeout(() => progWrap.classList.add('hidden'), 1200);
      refreshTtsSettingsUI();
    }
  });

  document.getElementById('tts-test-btn')?.addEventListener('click', () => {
    enqueueSpeech('Xin chào! Giọng đọc Bếp 1 Nồi đã sẵn sàng đồng hành cùng bạn trong gian bếp.', {
      priority: 2,
      replace: true,
      source: 'tts-test'
    });
  });

  document.getElementById('tts-delete-btn')?.addEventListener('click', async () => {
    if (!window.BepTTS) return;
    stopVoice();
    await window.BepTTS.deleteModel(state.ttsVoiceId || 'vi_VN-vais1000-medium');
    refreshTtsSettingsUI();
    showToast('Đã xóa gói giọng AI và giải phóng bộ nhớ');
  });

  // Khởi kiểm tra trạng thái model đã tải sẵn ngay khi mở app
  if (window.BepTTS && typeof window.BepTTS.getModelStatus === 'function') {
    window.BepTTS.getModelStatus(state.ttsVoiceId || 'vi_VN-vais1000-medium').catch(() => {});
  }

  document.getElementById('steps-speak-btn').addEventListener('click', speakCurrentStep);
  document.getElementById('cm-speak-btn').addEventListener('click', speakCurrentStep);
  document.getElementById('cm-autospeak-btn').addEventListener('click', () => {
    state.autoSpeak = !state.autoSpeak;
    saveState();
    renderCookMode();
    showToast(state.autoSpeak ? 'Đã bật tự động đọc khi chuyển bước' : 'Đã tắt tự động đọc');
    if (state.autoSpeak) speakCurrentStep();
    else stopVoice();
  });

  function recordCookSession(recipe, servings) {
    if (!Array.isArray(state.cookHistory)) state.cookHistory = [];
    const srv = Math.max(1, Number(servings) || 1);
    state.cookHistory.unshift({
      id: 'log-' + Date.now(),
      recipeId: recipe.id,
      title: recipe.shortTitle || recipe.title,
      servings: srv,
      costVnd: getSafeCostVnd(recipe) * srv,
      kcal: (recipe.kcal || 520) * srv,
      cookedAt: new Date().toISOString()
    });
    if (state.cookHistory.length > 200) state.cookHistory = state.cookHistory.slice(0, 200);
  }

  function renderStatsModal() {
    const hist = Array.isArray(state.cookHistory) ? state.cookHistory : [];
    const totalMeals = hist.length;
    const uniqueSet = new Set(hist.map(h => h.recipeId));
    const totalRecipes = getAllRecipes().length;

    // Estimate savings vs eating out (~65,000đ per serving)
    const totalSaved = hist.reduce((sum, h) => {
      const eatingOut = 65000 * (h.servings || 1);
      const cost = (typeof h.costVnd === 'number' && Number.isFinite(h.costVnd)) ? h.costVnd : 32000;
      return sum + Math.max(0, eatingOut - cost);
    }, 0);

    const counts = {};
    hist.forEach(h => { counts[h.title] = (counts[h.title] || 0) + 1; });
    let topDish = '—';
    let topCount = 0;
    Object.keys(counts).forEach(k => {
      if (counts[k] > topCount) { topCount = counts[k]; topDish = k; }
    });

    document.getElementById('stat-total-meals').textContent = String(totalMeals);
    document.getElementById('stat-unique-dishes').textContent = `${uniqueSet.size}/${totalRecipes}`;
    document.getElementById('stat-saved-vnd').textContent = totalSaved > 0 ? `~${formatVnd(totalSaved)}` : '0đ';
    document.getElementById('stat-top-dish').textContent = topCount > 0 ? `${topDish} (${topCount} lần)` : '—';

    const listEl = document.getElementById('stats-history-list');
    if (hist.length === 0) {
      listEl.innerHTML = `
        <div class="rounded-2xl bg-[#FAF7F2] border border-dashed border-[#D8C9B5] p-5 text-center space-y-1.5">
          <p class="text-sm font-extrabold text-[#231914]">Chưa có lịch sử nấu ăn</p>
          <p class="text-xs text-[#6E6158]">Hoàn thành một món trong Chế độ nấu toàn màn hình hoặc bấm <strong>Lưu lịch sử nấu</strong> để bắt đầu theo dõi nhé.</p>
        </div>
      `;
    } else {
      listEl.innerHTML = hist.map(item => {
        const d = new Date(item.cookedAt);
        const dateStr = isNaN(d.getTime()) ? '' : `${d.getDate()}/${d.getMonth() + 1} • ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
        return `
          <div class="flex items-center justify-between gap-3 p-3 rounded-2xl bg-[#FAF7F2] border border-[#E8DFD1]">
            <div class="min-w-0">
              <p class="text-sm font-extrabold text-[#231914] truncate">${escapeHtml(item.title)}</p>
              <p class="text-[11px] text-[#6E6158]">${dateStr} • ${Math.max(1, Number(item.servings) || 1)} phần • ~${formatVnd(item.costVnd)}</p>
            </div>
            <button type="button" data-del-log="${escapeHtml(item.id)}" class="w-8 h-8 rounded-lg text-[#9A8E85] hover:text-[#C83E2B] hover:bg-[#FFF2EE] flex items-center justify-center shrink-0" aria-label="Xóa mục lịch sử">
              <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
          </div>
        `;
      }).join('');
    }
    if (window.lucide) window.lucide.createIcons();
  }

  document.getElementById('open-stats-btn').addEventListener('click', () => {
    document.getElementById('modal-stats').classList.remove('hidden');
    renderStatsModal();
  });

  document.getElementById('close-stats-modal').addEventListener('click', () => {
    document.getElementById('modal-stats').classList.add('hidden');
  });
  document.getElementById('modal-stats')?.addEventListener('click', (e) => {
    if (e.target.id === 'modal-stats') e.target.classList.add('hidden');
  });

  document.getElementById('log-cooked-btn').addEventListener('click', () => {
    const recipe = getCurrentRecipe();
    recordCookSession(recipe, state.servings);
    saveState();
    showToast('Đã lưu vào lịch sử nấu ăn: ' + recipe.shortTitle);
  });

  document.getElementById('stats-history-list').addEventListener('click', (e) => {
    const del = e.target.closest('[data-del-log]');
    if (!del) return;
    if (!state._deletedIds || typeof state._deletedIds !== 'object') state._deletedIds = {};
    state._deletedIds[String(del.dataset.delLog)] = Date.now();
    state.cookHistory = (state.cookHistory || []).filter(h => h.id !== del.dataset.delLog);
    saveState();
    renderStatsModal();
  });

  document.getElementById('stats-clear-btn').addEventListener('click', () => {
    if (!state._deletedIds || typeof state._deletedIds !== 'object') state._deletedIds = {};
    const nowTs = Date.now();
    (state.cookHistory || []).forEach(h => { if (h && h.id) state._deletedIds[String(h.id)] = nowTs; });
    state.cookHistory = [];
    saveState();
    renderStatsModal();
    showToast('Đã xóa toàn bộ lịch sử nấu ăn');
  });

  // --- V2.1: EDITORIAL DRAWERS (SETTINGS & PANTRY) + FEATURED CARD ---
  const pantryDrawer = document.getElementById('pantry-drawer');
  const pantryChevron = document.getElementById('pantry-chevron');
  document.getElementById('toggle-pantry-btn').addEventListener('click', () => {
    const isHidden = pantryDrawer.classList.toggle('hidden');
    if (pantryChevron) pantryChevron.style.transform = isHidden ? '' : 'rotate(180deg)';
  });

  const settingsModal = document.getElementById('modal-settings');
  document.getElementById('open-settings-btn').addEventListener('click', () => {
    settingsModal.classList.remove('hidden');
    refreshTtsSettingsUI();
    if (window.lucide) window.lucide.createIcons();
  });
  document.getElementById('close-settings-modal').addEventListener('click', () => {
    settingsModal.classList.add('hidden');
  });
  settingsModal.addEventListener('click', (e) => {
    if (e.target === settingsModal) settingsModal.classList.add('hidden');
  });

  // Close Settings modal when jumping to Stats or Backup from inside Settings
  document.getElementById('open-stats-btn').addEventListener('click', () => {
    settingsModal.classList.add('hidden');
  });
  document.getElementById('open-backup-btn').addEventListener('click', () => {
    settingsModal.classList.add('hidden');
  });

  // Featured Card click delegation (same as recipe grid)
  document.getElementById('hub-featured-card').addEventListener('click', (e) => {
    const cartBtn = e.target.closest('[data-toggle-cart]');
    if (cartBtn) {
      e.stopPropagation();
      const rid = cartBtn.dataset.toggleCart;
      if (state.shoppingCart[rid]) {
        delete state.shoppingCart[rid];
        showToast('Đã bỏ khỏi Giỏ đi chợ');
      } else {
        state.shoppingCart[rid] = state.servings || 1;
        showToast('Đã thêm vào Giỏ đi chợ');
      }
      saveState();
      renderHeader();
      renderHub();
      if (window.lucide) window.lucide.createIcons();
      return;
    }
    const card = e.target.closest('[data-open-recipe]');
    if (card) openRecipe(card.dataset.openRecipe);
  });

  // --- V2.3: TOUCH SWIPE GESTURES IN COOK MODE ---
  (function () {
    const cmEl = document.getElementById('modal-cook-mode');
    if (!cmEl) return;
    let startX = 0, startY = 0;
    cmEl.addEventListener('touchstart', (e) => {
      if (!cookModeOpen || !e.touches || e.touches.length !== 1) return;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    }, { passive: true });
    cmEl.addEventListener('touchend', (e) => {
      if (!cookModeOpen || !e.changedTouches || e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        if (dx < 0) document.getElementById('cm-next-btn').click();
        else document.getElementById('cm-prev-btn').click();
      }
    }, { passive: true });
  })();

  // --- V3.1: COOKTOP CALIBRATION, RECIPE REMIX & SECONDARY TIMERS ---
  document.getElementById('cooktop-power-selector').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-maxw]');
    if (!btn) return;
    state.cooktopMaxW = Number(btn.dataset.maxw) || 2000;
    saveState();
    renderApp();
    showToast('Đã hiệu chuẩn mức nhiệt cho bếp ' + (state.cooktopMaxW === 2200 ? '2200W+ (bếp âm)' : state.cooktopMaxW + 'W'));
  });

  document.getElementById('recipe-remix-btn').addEventListener('click', () => {
    const cur = getCurrentRecipe();
    if (!cur || cur.isCustom) return;
    const rawIngredients = (cur.ingredientGroups || []).flatMap(g => g.items || []).map(it => ({
      name: it.name,
      qty: it.baseQty || 1,
      unit: it.unit || 'phần'
    }));
    const rawSteps = cur.buildSteps(1, state.spice).map(st => {
      const firstSec = (st.timers && st.timers[0] && st.timers[0].seconds) ? st.timers[0].seconds : 0;
      const timerMin = firstSec > 0 ? Math.round((firstSec / 60) * 10) / 10 : 0;
      return {
        title: stripHtml(st.title),
        level: st.heat && !st.heat.isOffHighlight ? (st.heat.ledCount || 5) : 0,
        detail: (st.instructions || []).map(stripHtml).join(' '),
        timerMin
      };
    });
    openCustomModal({
      id: '',
      title: cur.shortTitle + ' (Bản riêng)',
      category: cur.category || 'pasta',
      timeMin: cur.timeMin || 15,
      difficulty: cur.difficulty || 'Dễ',
      flavor: cur.flavor || '',
      imagePreset: cur.category || 'pasta',
      customImage: cur.image,
      kcal: cur.kcal || 520,
      costVnd: getSafeCostVnd(cur),
      tip: cur.goldenTip || '',
      rawIngredients,
      rawSteps
    });
    document.getElementById('custom-modal-title').textContent = 'Biến tấu công thức: ' + cur.shortTitle;
  });

  document.getElementById('secondary-timers-list').addEventListener('click', (e) => {
    const addBtn = e.target.closest('[data-mt-add]');
    if (addBtn) { addTimerSeconds(15, addBtn.dataset.mtAdd); return; }
    const togBtn = e.target.closest('[data-mt-toggle]');
    if (togBtn) { togglePauseTimer(togBtn.dataset.mtToggle); return; }
    const stpBtn = e.target.closest('[data-mt-stop]');
    if (stpBtn) { stopTimer(stpBtn.dataset.mtStop); }
  });


  // --- V11.0 STAGE 2: COOKTOP PROFILE, PHOTO UPLOAD, FRIDGE RESCUE PLANNER & VOICE COMMANDS ---
  const profileSelEl = document.getElementById('cooktop-profile-selector');
  if (profileSelEl) {
    profileSelEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-profile]');
      if (!btn) return;
      state.cooktopProfile = btn.dataset.profile || 'scale9';
      saveState();
      renderApp();
      const pNames = { scale9: 'Thang 1–9', scale8: 'Thang 1–8', scale10: 'Thang 1–10', watt_only: 'Chỉ hiện W (bếp đơn)' };
      showToast('Đã chuyển hồ sơ bếp từ: ' + (pNames[state.cooktopProfile] || 'Thang 1–9'));
    });
  }

  // Custom Recipe Photo Upload & Canvas Compression
  const cfPhotoInput = document.getElementById('cf-photo-input');
  if (cfPhotoInput) {
    cfPhotoInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const maxW = 720;
          const scale = img.width > maxW ? (maxW / img.width) : 1;
          const cw = Math.round(img.width * scale);
          const ch = Math.round(img.height * scale);
          const canvas = document.createElement('canvas');
          canvas.width = cw;
          canvas.height = ch;
          canvas.getContext('2d').drawImage(img, 0, 0, cw, ch);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.78);
          document.getElementById('cf-custom-image').value = dataUrl;
          const prevImg = document.getElementById('cf-photo-preview');
          const prevWrap = document.getElementById('cf-photo-preview-wrap');
          if (prevImg) prevImg.src = dataUrl;
          if (prevWrap) prevWrap.classList.remove('hidden');
          showToast('Đã nén & gắn ảnh món thành công!');
        };
        img.src = String(reader.result || '');
      };
      reader.readAsDataURL(file);
    });
  }
  const cfPhotoClear = document.getElementById('cf-photo-clear');
  if (cfPhotoClear) {
    cfPhotoClear.addEventListener('click', () => {
      document.getElementById('cf-custom-image').value = '';
      const prevImg = document.getElementById('cf-photo-preview');
      const prevWrap = document.getElementById('cf-photo-preview-wrap');
      const photoInput = document.getElementById('cf-photo-input');
      if (prevImg) prevImg.src = '';
      if (prevWrap) prevWrap.classList.add('hidden');
      if (photoInput) photoInput.value = '';
      showToast('Đã bỏ ảnh riêng, dùng ảnh gợi ý');
    });
  }

  // Smart Fridge Rescue Meal Planner (prioritizes expiringPantry + pantry + shared ingredients + budget)
  const plannerRescueBtn = document.getElementById('planner-rescue-btn');
  if (plannerRescueBtn) {
    plannerRescueBtn.addEventListener('click', () => {
      const days = state.plannerDays || 5;
      const srv = state.servings || 1;
      const budget = Math.max(50000, Number(state.weeklyBudgetVnd) || 250000);
      const expiringSet = new Set(state.expiringPantry || []);
      const pantrySet = new Set(state.pantry || []);
      const pool = getAllRecipes().filter(r => r.category !== 'dessert');
      const chosen = [];
      const coveredExpiring = new Set();
      const usedFreshPantry = new Set();
      let spent = 0;

      for (let i = 0; i < days; i++) {
        const remainingDays = days - i;
        const remainingPool = pool.filter(r => !chosen.some(c => c.id === r.id));
        if (remainingPool.length === 0) break;
        const minFutureCost = [...remainingPool]
          .sort((a, b) => getSafeCostVnd(a) - getSafeCostVnd(b))
          .slice(0, Math.max(0, remainingDays - 1))
          .reduce((s, r) => s + getSafeCostVnd(r) * srv, 0);
        const maxForToday = budget - spent - minFutureCost;

        let best = null;
        let bestScore = -Infinity;
        for (const r of remainingPool) {
          const cost = getSafeCostVnd(r) * srv;
          const allP = [...(r.requiredPantry || []), ...(r.optionalPantry || [])];
          let score = 0;
          allP.forEach(pid => {
            if (expiringSet.has(pid)) score += coveredExpiring.has(pid) ? 25 : 70;
            if (pantrySet.has(pid)) score += 18;
            if (usedFreshPantry.has(pid)) score += 12;
          });
          if (cost > maxForToday) score -= 45;
          score += Math.random() * 4; // slight variety on ties
          if (score > bestScore) { bestScore = score; best = r; }
        }
        if (best) {
          chosen.push(best);
          spent += getSafeCostVnd(best) * srv;
          [...(best.requiredPantry || []), ...(best.optionalPantry || [])].forEach(pid => {
            if (expiringSet.has(pid)) coveredExpiring.add(pid);
            usedFreshPantry.add(pid);
          });
        }
      }

      state.mealPlan = {};
      chosen.forEach((r, idx) => { state.mealPlan[idx] = { recipeId: r.id, servings: srv }; });
      saveState();
      renderPlanner();
      renderHeader();
      if (window.lucide) window.lucide.createIcons();
      const expMsg = expiringSet.size > 0
        ? `đã giải cứu ${coveredExpiring.size}/${expiringSet.size} món sắp hết hạn · `
        : 'ưu tiên nguyên liệu có sẵn trong tủ · ';
      showToast(`Đã xếp ${chosen.length} bữa (${expMsg}~${formatVnd(spent)})`);
    });
  }

  // --- V16.0.0 GIAI ĐOẠN 3: HANDS-FREE VOICE CONTROLLER (BEPVOICE) + VOICE COOKING NOTES ---
  let voiceCmdActive = false;
  let voicePttActive = false;

  function updateVoiceVuBars(level) {
    const bars = document.querySelectorAll('#cm-vu-meter .cm-vu-bar');
    if (!bars || bars.length === 0) return;
    const multipliers = [0.65, 1.0, 0.85, 1.1, 0.7];
    bars.forEach((b, idx) => {
      const h = Math.max(4, Math.min(16, Math.round(4 + level * 14 * (multipliers[idx] || 1))));
      b.style.height = h + 'px';
      b.style.backgroundColor = level > 0.75 ? '#FBBF24' : '#4ADE80';
    });
  }

  function updateVoiceCmdUI(heardText, isFinal) {
    const btn = document.getElementById('cm-voice-cmd-btn');
    const lbl = document.getElementById('cm-voice-cmd-label');
    const pttBtn = document.getElementById('cm-ptt-btn');
    const pttLbl = document.getElementById('cm-ptt-label');
    const bar = document.getElementById('cm-voice-bar');
    const statusEl = document.getElementById('cm-voice-status');
    const heardEl = document.getElementById('cm-voice-heard');
    const wakeBtn = document.getElementById('cm-wakeword-btn');

    const listening = voiceCmdActive || voicePttActive;
    if (btn) {
      btn.classList.toggle('bg-[#16A34A]', voiceCmdActive);
      btn.classList.toggle('text-white', voiceCmdActive);
      btn.classList.toggle('bg-white/10', !voiceCmdActive);
    }
    if (lbl) lbl.textContent = voiceCmdActive ? 'Đang nghe' : 'Lệnh nói';
    if (pttBtn) {
      pttBtn.classList.toggle('bg-[#E8961E]', voicePttActive);
      pttBtn.classList.toggle('text-white', voicePttActive);
      pttBtn.classList.toggle('bg-white/10', !voicePttActive);
    }
    if (pttLbl) pttLbl.textContent = voicePttActive ? 'Đang thu...' : 'Giữ nói';
    if (bar) bar.classList.toggle('hidden', !listening);
    if (wakeBtn) {
      const ww = !!state.voiceWakeWord;
      wakeBtn.textContent = ww ? 'Gọi "Bếp ơi": Bật' : 'Gọi "Bếp ơi": Tắt';
      wakeBtn.classList.toggle('bg-[#16A34A]', ww);
      wakeBtn.classList.toggle('text-white', ww);
      wakeBtn.classList.toggle('bg-white/10', !ww);
    }
    if (statusEl) {
      if (voicePttActive) {
        statusEl.textContent = 'Đang thu lệnh nhấn giữ — thả tay sau khi nói xong...';
      } else if (state.voiceWakeWord) {
        statusEl.textContent = 'Chế độ chống ồn: nói "Bếp ơi, bước tiếp" · "Bếp ơi, hẹn giờ 3 phút"...';
      } else {
        statusEl.textContent = 'Đang nghe: "Bước tiếp" · "Sang bước 3" · "Đọc nguyên liệu" · "Còn bao lâu" · "Tắt chuông"';
      }
    }
    if (heardEl && heardText) {
      heardEl.textContent = (isFinal === false ? '... ' : 'Vừa nghe: ') + '"' + heardText + '"';
    }
    if (!listening) updateVoiceVuBars(0);
  }

  function stopVoiceCommands() {
    voiceCmdActive = false;
    voicePttActive = false;
    if (window.BepVoice && typeof window.BepVoice.stop === 'function') {
      window.BepVoice.stop();
    }
    updateVoiceCmdUI('');
  }

  function parseVietnameseTimerSeconds(rawText) {
    const t = String(rawText || '').toLowerCase().trim();
    if (!t) return 0;
    const UNITS = { 'không': 0, 'một': 1, 'mốt': 1, 'hai': 2, 'ba': 3, 'bốn': 4, 'tư': 4, 'năm': 5, 'lăm': 5, 'sáu': 6, 'bảy': 7, 'bẩy': 7, 'tám': 8, 'chín': 9 };
    const TENS = { 'hai': 20, 'ba': 30, 'bốn': 40, 'năm': 50, 'sáu': 60, 'bảy': 70, 'bẩy': 70, 'tám': 80, 'chín': 90 };
    const normalized = t.replace(/(\d)[,.](\d)/g, '$1__DEC__$2');
    const words = normalized.replace(/[^a-zA-ZÀ-ỹ0-9_\s]/g, ' ').replace(/__DEC__/g, '.').split(/\s+/).filter(Boolean);
    function extractNumberBefore(unitIdx) {
      if (unitIdx <= 0) return null;
      const prev = words[unitIdx - 1];
      if (/^\d+(?:\.\d+)?$/.test(prev)) return Number(prev);
      if (prev === 'nửa') return 0.5;
      const w3 = unitIdx >= 3 ? words[unitIdx - 3] : '';
      const w2 = unitIdx >= 2 ? words[unitIdx - 2] : '';
      const w1 = prev;
      if (w2 === 'mươi' && w3 in TENS && w1 in UNITS) return TENS[w3] + UNITS[w1];
      if (w1 === 'mươi' && w2 in TENS) return TENS[w2];
      if (w2 === 'mười' && w1 in UNITS) return 10 + UNITS[w1];
      if (w2 in TENS && (w1 === 'lăm' || w1 === 'mốt' || w1 === 'tư')) return TENS[w2] + UNITS[w1];
      if (w1 === 'mười') return 10;
      if (w1 in UNITS) return UNITS[w1];
      return null;
    }
    function extractNumberAt(startIdx) {
      if (startIdx >= words.length) return null;
      const w1 = words[startIdx] || '';
      const w2 = words[startIdx + 1] || '';
      const w3 = words[startIdx + 2] || '';
      if (/^\d+$/.test(w1)) return Number(w1);
      if (w1 in TENS && w2 === 'mươi' && w3 in UNITS) return TENS[w1] + UNITS[w3];
      if (w1 in TENS && w2 === 'mươi') return TENS[w1];
      if (w1 === 'mười' && w2 in UNITS) return 10 + UNITS[w2];
      if (w1 in TENS && (w2 === 'lăm' || w2 === 'mốt' || w2 === 'tư')) return TENS[w1] + UNITS[w2];
      if (w1 === 'mười') return 10;
      if (w1 in UNITS) return UNITS[w1];
      return null;
    }
    let totalSec = 0;
    const minIdx = words.indexOf('phút');
    const secIdx = words.indexOf('giây');
    if (minIdx !== -1) {
      const mVal = extractNumberBefore(minIdx);
      if (mVal !== null && mVal > 0) {
        totalSec += Math.round(mVal * 60);
        if (words[minIdx + 1] === 'rưỡi') {
          totalSec += 30;
        } else if (secIdx === -1) {
          const trailingSec = extractNumberAt(minIdx + 1);
          if (trailingSec !== null && trailingSec > 0 && trailingSec < 60) {
            totalSec += Math.round(trailingSec);
          }
        }
      } else if (words[minIdx + 1] === 'rưỡi') {
        totalSec += 90;
      }
    }
    if (secIdx !== -1) {
      const sVal = extractNumberBefore(secIdx);
      if (sVal !== null && sVal > 0) totalSec += Math.round(sVal);
    }
    return totalSec;
  }

  function executeVoiceCommand(cmd) {
    if (!cmd || !cookModeOpen) return;
    const recipe = getCurrentRecipe();
    const steps = recipe ? (recipe.buildSteps(state.servings, state.spice) || []) : [];
    const curId = recipe ? Math.max(1, Math.min(steps.length, getActiveStep(recipe.id) || 1)) : 1;
    const curStep = steps[curId - 1];

    switch (cmd.action) {
      case 'alarm_stop': {
        const alarming = activeTimers.find(x => x.alarming);
        if (alarming) {
          stopTimer(alarming.id);
          showToast('Đã tắt chuông hẹn giờ');
        } else {
          stopVoice();
        }
        return;
      }
      case 'voice_stop':
        stopVoice();
        showToast('Đã tắt giọng đọc');
        return;
      case 'timer_remaining': {
        const primary = activeTimers[0];
        if (!primary) {
          showToast('Hiện không có bộ hẹn giờ nào đang chạy');
          enqueueSpeech('Hiện không có bộ hẹn giờ nào đang chạy.', { priority: 2, replace: true, source: 'voice-reply' });
          return;
        }
        const m = Math.floor(primary.remaining / 60);
        const s = primary.remaining % 60;
        const spoken = m > 0 ? (s > 0 ? `${m} phút ${s} giây` : `${m} phút`) : `${s} giây`;
        showToast(`${primary.label}: còn ${spoken}`);
        enqueueSpeech(`${primary.label} còn ${spoken}.`, { priority: 2, replace: true, source: 'voice-reply' });
        return;
      }
      case 'timer_add': {
        const sec = parseVietnameseTimerSeconds(cmd.text);
        if (sec > 0 && activeTimers.length > 0) {
          addTimerSeconds(sec);
          const am = Math.floor(sec / 60);
          const as = sec % 60;
          const addSpoken = am > 0 ? (as > 0 ? `${am} phút ${as} giây` : `${am} phút`) : `${as} giây`;
          enqueueSpeech(`Đã cộng thêm ${addSpoken}.`, { priority: 2, replace: true, source: 'voice-reply' });
        } else if (sec > 0) {
          startTimer('voice_custom_' + Date.now(), 'Hẹn giờ giọng nói', sec);
        }
        return;
      }
      case 'timer_toggle':
        togglePauseTimer();
        showToast('Đã chuyển trạng thái bộ đếm giờ');
        return;
      case 'timer_start': {
        const totalSec = parseVietnameseTimerSeconds(cmd.text);
        if (totalSec > 0) {
          startTimer('voice_custom_' + Date.now(), 'Hẹn giờ giọng nói', totalSec);
          return;
        }
        if (curStep && curStep.timers && curStep.timers[0]) {
          const tm = curStep.timers[0];
          startTimer(recipe.id + '_cm_' + curStep.id + '_0', tm.label, tm.seconds);
        } else {
          showToast('Bước này không có hẹn giờ sẵn — hãy nói "Hẹn giờ 3 phút"');
        }
        return;
      }
      case 'jump_step': {
        if (!recipe || steps.length === 0) return;
        const target = Math.max(1, Math.min(steps.length, Number(cmd.step) || 1));
        state.activeStepByRecipe[recipe.id] = target;
        saveState();
        renderCookMode();
        showToast(`Đã chuyển sang Bước ${target}`);
        if (state.autoSpeak) speakCurrentStep();
        return;
      }
      case 'step_done':
        document.getElementById('cm-done-btn')?.click();
        return;
      case 'step_next':
        document.getElementById('cm-next-btn')?.click();
        return;
      case 'step_prev':
        document.getElementById('cm-prev-btn')?.click();
        return;
      case 'read_ingredients': {
        if (!recipe) return;
        const rawItems = (recipe.ingredientGroups || []).flatMap(g => g.items || []);
        const topList = rawItems.slice(0, 10).map((item) => {
          let rawVal;
          if (item.isWaterMatched) rawVal = getBoilingWaterLiters(state.servings);
          else if (item.isSpice) rawVal = item.baseQty * state.servings * getSpiceMultiplier(state.spice);
          else rawVal = item.baseQty * state.servings;
          const qtyText = formatIngredientAmount(rawVal, item.unit, item.name);
          const nameText = stripHtml(scaleEmbeddedQuantitiesInName(item.name || '', state.servings));
          return `${qtyText} ${nameText}`.trim();
        }).filter(Boolean).join(', ');
        if (topList) {
          showToast('Đang đọc nhanh danh sách nguyên liệu...');
          enqueueSpeech(`Nguyên liệu cho ${state.servings} phần gồm: ${topList}.`, { priority: 2, replace: true, source: 'voice-reply' });
        }
        return;
      }
      case 'read_heat': {
        if (!curStep) return;
        const calH = calibrateHeat(curStep.heat);
        const friendly = getFriendlyHeatLabel(calH);
        const val = state.unit === 'watt' ? calH.watt : state.unit === 'level' ? calH.level : calH.temp;
        showToast(`Mức nhiệt Bước ${curId}: ${friendly} (${val})`);
        enqueueSpeech(`Bước ${curId} chỉnh bếp ${friendly}, mức ${val}.`, { priority: 2, replace: true, source: 'voice-reply' });
        return;
      }
      case 'rate_change': {
        const nextRate = Math.round(Math.max(0.85, Math.min(1.25, (Number(state.speechRate) || 0.96) + (Number(cmd.delta) || 0))) * 100) / 100;
        state.speechRate = nextRate;
        saveState();
        refreshTtsSettingsUI();
        showToast(`Đã chỉnh tốc độ đọc ${nextRate}x`);
        enqueueSpeech(`Đã chỉnh tốc độ đọc ${nextRate} lần.`, { priority: 2, replace: true, source: 'voice-reply' });
        return;
      }
      case 'read_again':
        speakCurrentStep();
        return;
      case 'rescue':
        document.getElementById('cm-rescue-btn')?.click();
        showToast('Đã mở Mẹo cứu món khẩn cấp');
        return;
    }
  }

  function handleVoiceCommandTranscript(rawText) {
    if (!window.BepVoice || !cookModeOpen) return;
    const cmd = window.BepVoice.parseCommandFromAlternatives([{ transcript: rawText, confidence: 1 }], {
      wakeWordMode: !!state.voiceWakeWord,
      isInterim: false
    });
    if (cmd) executeVoiceCommand(cmd);
  }

  function startBepVoiceSession(isPtt) {
    if (!window.BepVoice) {
      showToast('Mô-đun giọng nói chưa sẵn sàng');
      return;
    }
    const ok = window.BepVoice.start({
      pushToTalk: !!isPtt,
      wakeWordMode: !!state.voiceWakeWord,
      onHeard: (text, isFinal) => updateVoiceCmdUI(text, isFinal),
      onLevel: (lvl) => updateVoiceVuBars(lvl),
      onCommand: (cmd) => executeVoiceCommand(cmd),
      onStateChange: (isListening, ptt) => {
        voiceCmdActive = isListening && !ptt;
        voicePttActive = isListening && !!ptt;
        updateVoiceCmdUI('');
      },
      onError: (code) => {
        if (code === 'unsupported') {
          showToast('Trình duyệt chưa hỗ trợ nhận lệnh giọng nói — hãy dùng Chrome/Edge/Safari mới nhất');
        } else if (code === 'permission') {
          showToast('Vui lòng cấp quyền Micro để dùng điều khiển giọng nói');
        } else if (code === 'repeated') {
          showToast('Tạm tắt Lệnh nói do lỗi Micro/mạng liên tiếp — bấm lại hoặc dùng nút Giữ nói');
        } else {
          showToast('Không thể khởi động Micro lúc này');
        }
      }
    });
    if (ok && !isPtt) {
      showToast(state.voiceWakeWord
        ? 'Đã bật Lệnh nói (chế độ "Bếp ơi") — chống ồn nhà bếp'
        : 'Đã bật Lệnh nói rảnh tay: thử "Bước tiếp", "Sang bước 2", "Còn bao lâu"');
    }
  }

  function toggleVoiceCommands() {
    if (voiceCmdActive) {
      stopVoiceCommands();
      showToast('Đã tắt điều khiển giọng nói');
      return;
    }
    startBepVoiceSession(false);
  }

  document.getElementById('cm-voice-cmd-btn')?.addEventListener('click', toggleVoiceCommands);

  document.getElementById('cm-wakeword-btn')?.addEventListener('click', () => {
    state.voiceWakeWord = !state.voiceWakeWord;
    saveState();
    if (window.BepVoice) window.BepVoice.setWakeWordMode(state.voiceWakeWord);
    updateVoiceCmdUI('');
    showToast(state.voiceWakeWord ? 'Đã bật chế độ gọi "Bếp ơi" chống nhiễu bếp' : 'Đã chuyển sang chế độ nói lệnh trực tiếp');
  });

  // Push-to-Talk (Nhấn giữ để nói — không kêu bíp lặp trên Android)
  const cmPttBtn = document.getElementById('cm-ptt-btn');
  if (cmPttBtn) {
    let pttEndTimer = null;
    const startPtt = (e) => {
      e.preventDefault();
      if (pttEndTimer) { clearTimeout(pttEndTimer); pttEndTimer = null; }
      if (cmPttBtn.setPointerCapture && e.pointerId !== undefined) {
        try { cmPttBtn.setPointerCapture(e.pointerId); } catch (_) {}
      }
      if (voicePttActive) return;
      startBepVoiceSession(true);
    };
    const endPtt = () => {
      if (!voicePttActive) return;
      if (pttEndTimer) clearTimeout(pttEndTimer);
      pttEndTimer = setTimeout(() => {
        pttEndTimer = null;
        if (voicePttActive) stopVoiceCommands();
      }, 850);
    };
    cmPttBtn.addEventListener('contextmenu', (e) => e.preventDefault());
    cmPttBtn.addEventListener('pointerdown', startPtt);
    cmPttBtn.addEventListener('pointerup', endPtt);
    cmPttBtn.addEventListener('pointercancel', endPtt);
    cmPttBtn.addEventListener('lostpointercapture', endPtt);
  }

  // --- GHI CHÚ GIỌNG NÓI KHI NẤU (MEDIARECORDER + INDEXEDDB) ---
  let voiceNoteObjectUrls = [];
  let voiceNotesRenderSeq = 0;
  function updateVoiceNoteButtonsUI(recording, elapsedSec) {
    const cmBtn = document.getElementById('cm-voice-note-btn');
    const cmLbl = document.getElementById('cm-voice-note-label');
    const recBtn = document.getElementById('recipe-voice-note-btn');
    const recLbl = document.getElementById('recipe-voice-note-label');
    const txt = recording ? `Dừng (${elapsedSec || 0}s)` : 'Ghi chú';
    if (cmBtn) {
      cmBtn.classList.toggle('bg-[#C83E2B]', recording);
      cmBtn.classList.toggle('text-white', recording);
      cmBtn.classList.toggle('animate-pulse', recording);
      cmBtn.classList.toggle('bg-white/10', !recording);
    }
    if (cmLbl) cmLbl.textContent = txt;
    if (recBtn) {
      recBtn.classList.toggle('is-recording', recording);
      recBtn.classList.toggle('animate-pulse', recording);
      recBtn.classList.toggle('bg-[#C83E2B]', recording);
      recBtn.classList.toggle('text-white', recording);
      recBtn.classList.toggle('border-[#C83E2B]', recording);
      recBtn.classList.toggle('bg-[#FAF7F2]', !recording);
      recBtn.classList.toggle('text-[#231914]', !recording);
      recBtn.classList.toggle('border-[#E8DFD1]', !recording);
    }
    if (recLbl) recLbl.textContent = recording ? `Đang ghi (${elapsedSec || 0}s) · Bấm dừng` : 'Ghi âm nhanh';
  }

  async function renderRecipeVoiceNotes(recipeId) {
    const listEl = document.getElementById('recipe-voice-notes-list');
    if (!listEl || !window.Bep1NoiDB || typeof window.Bep1NoiDB.getVoiceNotes !== 'function') return;
    const mySeq = ++voiceNotesRenderSeq;
    const notes = await window.Bep1NoiDB.getVoiceNotes(recipeId);
    if (mySeq !== voiceNotesRenderSeq) return;
    voiceNoteObjectUrls.forEach((u) => { try { URL.revokeObjectURL(u); } catch (e) {} });
    voiceNoteObjectUrls = [];
    if (!notes || notes.length === 0) {
      listEl.innerHTML = '';
      return;
    }
    listEl.innerHTML = notes.map((n) => {
      const url = n.blob ? URL.createObjectURL(n.blob) : '';
      if (url) voiceNoteObjectUrls.push(url);
      const d = new Date(n.createdAt || Date.now());
      const timeStr = `${d.getDate()}/${d.getMonth() + 1} · ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
      return `
        <div class="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl bg-[#FAF7F2] border border-[#E8DFD1]">
          <div class="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2 min-w-0 flex-1">
            <audio controls preload="none" src="${escapeHtml(url)}" class="h-8 w-full max-w-[240px] sm:max-w-[260px]"></audio>
            <span class="text-[11px] font-semibold text-[#6E6158] whitespace-nowrap pl-1 sm:pl-0">${escapeHtml(timeStr)} · ${Number(n.durationSec) || 1}s</span>
          </div>
          <button type="button" data-del-voice-note="${escapeHtml(n.id)}" class="w-7 h-7 rounded-lg text-[#9A8E85] hover:text-[#C83E2B] hover:bg-[#FFF2EE] flex items-center justify-center shrink-0" aria-label="Xóa ghi chú giọng nói">
            <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
          </button>
        </div>
      `;
    }).join('');
    if (window.lucide) window.lucide.createIcons();
  }

  async function toggleQuickVoiceNote() {
    if (!window.BepVoice) return;
    if (window.BepVoice.isRecordingNote()) {
      window.BepVoice.stopVoiceNote();
      return;
    }
    const recipe = getCurrentRecipe();
    if (!recipe) return;
    if (voiceCmdActive || voicePttActive) stopVoiceCommands();
    stopVoice();

    const started = await window.BepVoice.startVoiceNote({
      maxSeconds: 30,
      onTick: (elapsed) => updateVoiceNoteButtonsUI(true, elapsed),
      onComplete: async ({ blob, mimeType, durationSec }) => {
        updateVoiceNoteButtonsUI(false, 0);
        if (!blob || blob.size < 200) {
          showToast('Đoạn ghi âm quá ngắn, chưa lưu');
          return;
        }
        const noteObj = {
          id: 'vn_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
          recipeId: recipe.id,
          blob,
          mimeType,
          durationSec,
          createdAt: Date.now()
        };
        if (window.Bep1NoiDB && typeof window.Bep1NoiDB.addVoiceNote === 'function') {
          const saved = await window.Bep1NoiDB.addVoiceNote(noteObj);
          if (!saved) {
            showToast('Không thể lưu ghi chú giọng nói (kiểm tra dung lượng trình duyệt)');
            return;
          }
          const curRec = getCurrentRecipe();
          if (curRec && curRec.id === recipe.id) await renderRecipeVoiceNotes(recipe.id);
          showToast(`Đã lưu ghi chú giọng nói (${durationSec}s) cho món ${recipe.shortTitle || recipe.title}`);
        }
      },
      onError: (code) => {
        updateVoiceNoteButtonsUI(false, 0);
        showToast(code === 'permission' ? 'Vui lòng cấp quyền Micro để ghi chú giọng nói' : 'Trình duyệt chưa hỗ trợ ghi âm MediaRecorder');
      }
    });
    if (started) {
      showToast('Đang ghi chú giọng nói (tối đa 30s) — bấm lại để lưu');
    }
  }

  document.getElementById('cm-voice-note-btn')?.addEventListener('click', toggleQuickVoiceNote);
  document.getElementById('recipe-voice-note-btn')?.addEventListener('click', toggleQuickVoiceNote);
  document.getElementById('recipe-voice-notes-list')?.addEventListener('click', async (e) => {
    const delBtn = e.target.closest('[data-del-voice-note]');
    if (!delBtn) return;
    const noteId = delBtn.dataset.delVoiceNote;
    if (window.Bep1NoiDB && typeof window.Bep1NoiDB.deleteVoiceNote === 'function') {
      await window.Bep1NoiDB.deleteVoiceNote(noteId);
      const recipe = getCurrentRecipe();
      if (recipe) await renderRecipeVoiceNotes(recipe.id);
      showToast('Đã xóa ghi chú giọng nói');
    }
  });


  // --- V12.0 STAGE 3: SERVERLESS LINK/QR SHARING, INDEXEDDB HYDRATION & GOOGLE DRIVE SYNC ---
  function buildCompactShareUrl(type) {
    const idToIdx = {};
    RECIPES.forEach((r, idx) => { idToIdx[r.id] = idx; });
    const payload = { t: type, i: [] };
    if (type === 'cart') {
      Object.entries(state.shoppingCart || {}).forEach(([rid, srv]) => {
        const key = idToIdx[rid] !== undefined ? idToIdx[rid] : rid;
        payload.i.push([key, Number(srv) || 1]);
      });
    } else if (type === 'plan') {
      payload.d = state.plannerDays || 5;
      for (let d = 0; d < payload.d; d++) {
        const entry = state.mealPlan && state.mealPlan[d];
        if (entry && entry.recipeId) {
          const key = idToIdx[entry.recipeId] !== undefined ? idToIdx[entry.recipeId] : entry.recipeId;
          payload.i.push([d, key, Number(entry.servings) || 1]);
        }
      }
    }
    const base = (window.location.origin && window.location.origin !== 'null')
      ? (window.location.origin + window.location.pathname)
      : window.location.href.split('#')[0];
    return base + '#share=' + encodeSharePayload(payload);
  }

  function openShareQrModal(type) {
    const isCart = type === 'cart';
    if (isCart && Object.keys(state.shoppingCart || {}).length === 0) {
      showToast('Giỏ đi chợ đang trống — hãy thêm ít nhất 1 món trước!');
      return;
    }
    if (!isCart && Object.values(state.mealPlan || {}).filter(e => e && e.recipeId).length === 0) {
      showToast('Thực đơn tuần đang trống — hãy chọn món trước khi chia sẻ!');
      return;
    }
    const shareUrl = buildCompactShareUrl(type);
    document.getElementById('share-qr-title').textContent = isCart ? 'Chia sẻ Giỏ đi chợ (Link & QR)' : 'Chia sẻ Thực đơn tuần (Link & QR)';
    document.getElementById('share-qr-url-input').value = shareUrl;
    const qrBytes = new Blob([shareUrl]).size;
    const okQr = renderQrToCanvas(document.getElementById('share-qr-canvas'), shareUrl);
    const noteEl = document.getElementById('share-qr-note');
    if (!okQr) {
      noteEl.textContent = `Danh sách dài (${qrBytes} byte) vượt ngưỡng mã QR — hãy bấm Sao chép Link hoặc dùng Mã đồng bộ gia đình`;
      noteEl.classList.add('text-amber-700', 'font-semibold');
    } else if (qrBytes > 250) {
      noteEl.textContent = `Cảnh báo: Link dài ${qrBytes} byte (>250 byte) khiến QR dày khó quét — khuyên dùng nút Sao chép Link`;
      noteEl.classList.add('text-amber-700', 'font-semibold');
    } else {
      noteEl.textContent = 'Quét bằng camera điện thoại để nhập ngay danh sách';
      noteEl.classList.remove('text-amber-700', 'font-semibold');
    }
    document.getElementById('modal-share-qr').classList.remove('hidden');
    if (window.lucide) window.lucide.createIcons();
  }

  function handleIncomingShareHash() {
    const hash = window.location.hash || '';
    if (hash.startsWith('#sync=')) {
      const rawCode = decodeURIComponent(hash.slice('#sync='.length));
      const norm = normalizeSyncCode(rawCode);
      if (norm) {
        const sameRoom = state.cloudMode === 'code' && state.cloudSyncCode === norm;
        if (!sameRoom && typeof window.confirm === 'function' && !window.confirm(`Bạn có muốn kết nối đồng bộ dữ liệu bếp với Mã gia đình "${norm}" không? Dữ liệu trên máy sẽ được hợp nhất với phòng này.`)) {
          try { history.replaceState(null, '', window.location.pathname + window.location.search); } catch (e) {}
          return false;
        }
        state.cloudMode = 'code';
        state.cloudSyncCode = norm;
        saveState(true);
        syncCloudUI();
        if (getEffectiveFirebaseConfig()) {
          connectSyncCodeRoom(norm, false);
        } else {
          document.getElementById('modal-backup')?.classList.remove('hidden');
          if (window.lucide) window.lucide.createIcons();
          showToast('Đã nhận Mã đồng bộ ' + norm + '!');
        }
        try { history.replaceState(null, '', window.location.pathname + window.location.search); } catch (e) {}
        return true;
      }
      return false;
    }
    if (!hash.startsWith('#share=')) return false;
    const data = decodeSharePayload(hash.slice('#share='.length));
    if (!data || !Array.isArray(data.i) || data.i.length === 0) return false;
    const validIds = new Set(getAllRecipes().map(r => r.id));
    const resolveId = (k) => {
      const rid = (typeof k === 'number' && RECIPES[k]) ? RECIPES[k].id : String(k);
      return validIds.has(rid) ? rid : null;
    };
    let imported = false;
    if (data.t === 'cart') {
      const nextCart = {};
      let skippedCart = 0;
      data.i.forEach(([k, srv]) => {
        const rid = resolveId(k);
        if (rid) nextCart[rid] = Math.max(1, Number(srv) || 1);
        else skippedCart++;
      });
      const cnt = Object.keys(nextCart).length;
      if (cnt > 0) {
        const curCartCnt = Object.keys(state.shoppingCart || {}).filter(k => Number(state.shoppingCart[k]) > 0).length;
        if (curCartCnt > 0 && typeof window.confirm === 'function' && !window.confirm(`Giỏ đi chợ hiện có ${curCartCnt} món. Bạn có muốn thay thế bằng giỏ chia sẻ (${cnt} món) không?`)) {
          try { history.replaceState(null, '', window.location.pathname + window.location.search); } catch (e) {}
          return false;
        }
        state.shoppingCart = nextCart;
        state.shoppingBought = {};
        state.view = 'shopping';
        saveState();
        renderApp();
        showToast(skippedCart > 0
          ? `Đã nhập Giỏ đi chợ chia sẻ (${cnt} món, bỏ qua ${skippedCart} món tự thêm không có trên máy này)!`
          : `Đã nhập Giỏ đi chợ chia sẻ (${cnt} món)!`);
        imported = true;
      } else if (skippedCart > 0) {
        showToast('Link chia sẻ chỉ chứa món tự thêm không có trên máy này.');
      }
    } else if (data.t === 'plan') {
      const nextPlan = {};
      let skippedPlan = 0;
      data.i.forEach(([dayIdx, k, srv]) => {
        const rid = resolveId(k);
        const dIdx = Number(dayIdx);
        if (rid && Number.isInteger(dIdx) && dIdx >= 0 && dIdx < 7) {
          nextPlan[dIdx] = { recipeId: rid, servings: Math.max(1, Number(srv) || 1) };
        } else {
          skippedPlan++;
        }
      });
      const cnt = Object.keys(nextPlan).length;
      if (cnt > 0) {
        const curPlanCnt = Object.keys(state.mealPlan || {}).length;
        if (curPlanCnt > 0 && typeof window.confirm === 'function' && !window.confirm(`Thực đơn tuần hiện có ${curPlanCnt} bữa. Bạn có muốn thay thế bằng thực đơn chia sẻ (${cnt} bữa) không?`)) {
          try { history.replaceState(null, '', window.location.pathname + window.location.search); } catch (e) {}
          return false;
        }
        state.plannerDays = [3, 5, 7].includes(Number(data.d)) ? Number(data.d) : 5;
        state.mealPlan = nextPlan;
        state.view = 'planner';
        saveState();
        renderApp();
        showToast(skippedPlan > 0
          ? `Đã nhập Thực đơn tuần chia sẻ (${cnt} bữa, bỏ qua ${skippedPlan} món tự thêm không có trên máy này)!`
          : `Đã nhập Thực đơn tuần chia sẻ (${cnt} bữa)!`);
        imported = true;
      } else if (skippedPlan > 0) {
        showToast('Link thực đơn chia sẻ chỉ chứa món tự thêm không có trên máy này.');
      }
    }
    try { history.replaceState(null, '', window.location.pathname + window.location.search); } catch (e) {}
    return imported;
  }

  const shopShareBtn = document.getElementById('shopping-share-link-btn');
  if (shopShareBtn) shopShareBtn.addEventListener('click', () => openShareQrModal('cart'));
  const planShareBtn = document.getElementById('planner-share-link-btn');
  if (planShareBtn) planShareBtn.addEventListener('click', () => {
    document.getElementById('planner-more-menu')?.classList.add('hidden');
    openShareQrModal('plan');
  });
  const closeShareQrBtn = document.getElementById('close-share-qr-modal');
  if (closeShareQrBtn) closeShareQrBtn.addEventListener('click', () => {
    document.getElementById('modal-share-qr')?.classList.add('hidden');
  });
  document.getElementById('modal-share-qr')?.addEventListener('click', (e) => {
    if (e.target.id === 'modal-share-qr') e.target.classList.add('hidden');
  });
  const shareCopyBtn = document.getElementById('share-qr-copy-btn');
  if (shareCopyBtn) shareCopyBtn.addEventListener('click', () => {
    const u = document.getElementById('share-qr-url-input').value;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(u).then(() => showToast('Đã sao chép đường link chia sẻ!')).catch(() => fallbackCopy(u));
    } else fallbackCopy(u);
  });
  const shareNativeBtn = document.getElementById('share-qr-native-btn');
  if (shareNativeBtn) shareNativeBtn.addEventListener('click', async () => {
    const u = document.getElementById('share-qr-url-input').value;
    const t = document.getElementById('share-qr-title').textContent;
    if (navigator.share) {
      try { await navigator.share({ title: t, text: 'Mở link để xem danh sách Bếp 1 Nồi:', url: u }); } catch (e) {}
    } else {
      shareCopyBtn?.click();
    }
  });

  // --- V12.0 REAL-TIME CLOUD SYNC: FIREBASE GOOGLE SIGN-IN + HOUSEHOLD SYNC CODE + SMART MERGE ---
  let firebaseLoaded = false;
  let fbAuth = null;
  let fbDb = null;
  let cloudUnsubscribe = null;
  let activeCloudDocRef = null;
  let lastCloudPushedAt = 0;

  function getEffectiveFirebaseConfig() {
    const candidates = [state.firebaseConfig, window.BEP_CLOUD_CONFIG];
    for (const cfg of candidates) {
      if (cfg && typeof cfg === 'object' && cfg.apiKey && cfg.authDomain && cfg.projectId) {
        const out = {
          apiKey: String(cfg.apiKey).trim(),
          authDomain: String(cfg.authDomain).trim(),
          projectId: String(cfg.projectId).trim(),
          appId: String(cfg.appId || '').trim()
        };
        if (cfg.storageBucket) out.storageBucket = String(cfg.storageBucket).trim();
        if (cfg.messagingSenderId) out.messagingSenderId = String(cfg.messagingSenderId).trim();
        if (cfg.measurementId) out.measurementId = String(cfg.measurementId).trim();
        return out;
      }
    }
    return null;
  }

  function mergeCloudPayload(remoteData, remoteUpdatedAt) {
    if (!remoteData || typeof remoteData !== 'object') return false;
    const localTs = Number(state._updatedAt) || 0;
    const remoteTs = Number(remoteUpdatedAt) || 0;
    const remoteIsNewer = remoteTs >= localTs;

    // Merge deletion tombstones (retain up to 90 days) so deleted items don't resurrect across devices
    const nowCutoff = Date.now() - 90 * 24 * 60 * 60 * 1000;
    const mergedDeleted = {};
    const localDel = (state._deletedIds && typeof state._deletedIds === 'object') ? state._deletedIds : {};
    const remoteDel = (remoteData._deletedIds && typeof remoteData._deletedIds === 'object') ? remoteData._deletedIds : {};
    for (const [k, ts] of Object.entries({ ...localDel, ...remoteDel })) {
      const best = Math.max(Number(localDel[k]) || 0, Number(remoteDel[k]) || 0);
      if (best > nowCutoff) mergedDeleted[k] = best;
    }
    state._deletedIds = mergedDeleted;
    const isNotDeleted = (item) => {
      if (!item || !item.id) return false;
      const delTs = mergedDeleted[String(item.id)] || 0;
      if (!delTs) return true;
      const raw = item.updatedAt || item.cookedAt || item.createdAt || 0;
      const itemTs = typeof raw === 'number' ? raw : (Date.parse(raw || '') || 0);
      return itemTs > delTs;
    };

    // Respect remoteIsNewer for mutable maps so un-favoriting, note edits/deletions & bought toggles sync accurately in both directions
    const rawRemoteNotes = (remoteData.recipeNotes && typeof remoteData.recipeNotes === 'object' && !Array.isArray(remoteData.recipeNotes))
      ? remoteData.recipeNotes
      : ((remoteData.notesByRecipe && typeof remoteData.notesByRecipe === 'object' && !Array.isArray(remoteData.notesByRecipe)) ? remoteData.notesByRecipe : {});
    if (remoteIsNewer) {
      state.favorites = (remoteData.favorites && typeof remoteData.favorites === 'object' && !Array.isArray(remoteData.favorites)) ? { ...remoteData.favorites } : {};
      state.recipeNotes = { ...rawRemoteNotes };
      state.shoppingBought = (remoteData.shoppingBought && typeof remoteData.shoppingBought === 'object' && !Array.isArray(remoteData.shoppingBought)) ? { ...remoteData.shoppingBought } : {};
    }
    const safeRemoteCustom = Array.isArray(remoteData.customRecipes)
      ? remoteData.customRecipes
        .filter(x => x && typeof x === 'object' && typeof x.title === 'string')
        .map(x => ({ ...x, id: String(x.id || ('custom_' + Date.now())).replace(/[^a-zA-Z0-9_-]/g, '') }))
      : [];
    const safeRemoteHistory = Array.isArray(remoteData.cookHistory)
      ? remoteData.cookHistory
        .filter(h => h && typeof h === 'object' && typeof h.title === 'string')
        .map(h => ({
          ...h,
          id: String(h.id || ('log_' + Date.now())).replace(/[^a-zA-Z0-9_-]/g, ''),
          servings: Math.max(1, Math.min(50, Number(h.servings) || 1)),
          costVnd: Math.max(0, Number(h.costVnd) || 0)
        }))
      : [];
    const safeRemoteExtras = Array.isArray(remoteData.extraShoppingItems)
      ? remoteData.extraShoppingItems
        .filter(x => x && typeof x === 'object' && typeof x.text === 'string')
        .map(x => ({ id: String(x.id || ('ex_' + Date.now())).replace(/[^a-zA-Z0-9_-]/g, ''), text: String(x.text).slice(0, 140), bought: !!x.bought, updatedAt: Number(x.updatedAt) || 0 }))
      : [];
    state.customRecipes = mergeById(state.customRecipes, safeRemoteCustom).filter(isNotDeleted);
    state.cookHistory = mergeById(state.cookHistory, safeRemoteHistory)
      .filter(isNotDeleted)
      .sort((a, b) => new Date(b.cookedAt || 0) - new Date(a.cookedAt || 0))
      .slice(0, 200);
    state.extraShoppingItems = mergeById(state.extraShoppingItems, safeRemoteExtras).filter(isNotDeleted);

    // Adopt newer snapshot with strict whitelist validation for plan/cart/settings fields
    if (remoteIsNewer) {
      if (['level', 'watt', 'temp'].includes(remoteData.unit)) state.unit = remoteData.unit;
      if (['metric', 'spoon'].includes(remoteData.measureUnit)) state.measureUnit = remoteData.measureUnit;
      if (['nonstick', 'stainless'].includes(remoteData.potType)) state.potType = remoteData.potType;
      if ([1800, 2000, 2200].includes(Number(remoteData.cooktopMaxW))) state.cooktopMaxW = Number(remoteData.cooktopMaxW);
      if (['scale9', 'scale8', 'scale10', 'watt_only'].includes(remoteData.cooktopProfile)) state.cooktopProfile = remoteData.cooktopProfile;
      if (remoteData.servings) state.servings = Math.max(1, Math.min(20, Number(remoteData.servings) || 1));
      if (['mild', 'medium', 'hot'].includes(remoteData.spice)) state.spice = remoteData.spice;
      if (Array.isArray(remoteData.pantry)) state.pantry = remoteData.pantry.filter(x => typeof x === 'string');
      if (Array.isArray(remoteData.expiringPantry)) state.expiringPantry = remoteData.expiringPantry.filter(x => typeof x === 'string');
      if (remoteData.shoppingCart && typeof remoteData.shoppingCart === 'object' && !Array.isArray(remoteData.shoppingCart)) state.shoppingCart = remoteData.shoppingCart;
      if (typeof remoteData.shoppingHidePantry === 'boolean') state.shoppingHidePantry = remoteData.shoppingHidePantry;
      if (typeof remoteData.shoppingHideBought === 'boolean') state.shoppingHideBought = remoteData.shoppingHideBought;
      if ([3, 5, 7].includes(Number(remoteData.plannerDays))) state.plannerDays = Number(remoteData.plannerDays);
      if (remoteData.weeklyBudgetVnd) state.weeklyBudgetVnd = Math.max(50000, Math.min(10000000, Number(remoteData.weeklyBudgetVnd) || 250000));
      if (remoteData.mealPlan && typeof remoteData.mealPlan === 'object' && !Array.isArray(remoteData.mealPlan)) state.mealPlan = remoteData.mealPlan;
      if (typeof remoteData.darkMode === 'boolean') state.darkMode = remoteData.darkMode;
      if (typeof remoteData.soundEnabled === 'boolean') state.soundEnabled = remoteData.soundEnabled;
      if (typeof remoteData.autoSpeak === 'boolean') state.autoSpeak = remoteData.autoSpeak;
      if (typeof remoteData.introSpeak === 'boolean') state.introSpeak = remoteData.introSpeak;
      if (typeof remoteData.timerPreAlerts === 'boolean') state.timerPreAlerts = remoteData.timerPreAlerts;
      if (typeof remoteData.ttsVoiceId === 'string' && remoteData.ttsVoiceId) state.ttsVoiceId = remoteData.ttsVoiceId;
      if (typeof remoteData.speechRate === 'number' && Number.isFinite(remoteData.speechRate)) state.speechRate = Math.max(0.85, Math.min(1.25, remoteData.speechRate));
      if (typeof remoteData.voiceWakeWord === 'boolean') state.voiceWakeWord = remoteData.voiceWakeWord;
      if (typeof remoteData.kitchenSetupDone === 'boolean') state.kitchenSetupDone = remoteData.kitchenSetupDone;
      state._updatedAt = Math.max(localTs, remoteTs);
    }
    return true;
  }

  function loadScriptOnce(url) {
    return new Promise((resolve, reject) => {
      if (document.querySelector('script[src="' + url + '"]')) { resolve(); return; }
      const s = document.createElement('script');
      s.src = url;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => { s.remove(); reject(new Error('Không thể tải Firebase SDK (kiểm tra kết nối mạng)')); };
      document.head.appendChild(s);
    });
  }

  async function ensureFirebaseReady() {
    const cfg = getEffectiveFirebaseConfig();
    if (!cfg) {
      throw new Error('Chưa cấu hình Firebase trong data/cloud-config.js');
    }
    if (!firebaseLoaded) {
      const base = 'https://www.gstatic.com/firebasejs/10.14.1/';
      await loadScriptOnce(base + 'firebase-app-compat.js');
      await loadScriptOnce(base + 'firebase-auth-compat.js');
      await loadScriptOnce(base + 'firebase-firestore-compat.js');
      firebaseLoaded = true;
    }
    if (!window.firebase) throw new Error('Firebase SDK chưa sẵn sàng');
    if (!window.firebase.apps || window.firebase.apps.length === 0) {
      window.firebase.initializeApp(cfg);
    }
    fbAuth = window.firebase.auth();
    fbDb = window.firebase.firestore();
    try { fbDb.enablePersistence({ synchronizeTabs: true }).catch(() => {}); } catch (e) {}
    return { auth: fbAuth, db: fbDb };
  }

  function stopRealtimeSyncListener() {
    if (typeof cloudUnsubscribe === 'function') {
      try { cloudUnsubscribe(); } catch (e) {}
    }
    cloudUnsubscribe = null;
    activeCloudDocRef = null;
  }

  async function pushStateToCloudNow(isManual) {
    if (!activeCloudDocRef) {
      if (isManual) showToast('Chưa kết nối máy chủ đồng bộ Firebase');
      return false;
    }
    try {
      const nowTs = Math.max(Date.now(), (Number(state._updatedAt) || 0));
      state._updatedAt = nowTs;
      lastCloudPushedAt = nowTs;
      const exported = JSON.parse(getExportPayload());
      let cloudData = exported.data;
      let strippedPhotos = false;
      if (new TextEncoder().encode(JSON.stringify(cloudData)).length > 900000 && Array.isArray(cloudData.customRecipes)) {
        for (const threshold of [80000, 20000, 0]) {
          if (new TextEncoder().encode(JSON.stringify(cloudData)).length <= 900000) break;
          cloudData = {
            ...cloudData,
            customRecipes: cloudData.customRecipes.map(r => (r && typeof r.customImage === 'string' && r.customImage.length > threshold)
              ? { ...r, customImage: '' }
              : r)
          };
          strippedPhotos = true;
        }
      }
      await activeCloudDocRef.set({
        app: 'Bep1Noi',
        version: 5,
        mode: state.cloudMode || 'code',
        updatedAt: nowTs,
        data: cloudData
      });
      state.cloudLastSyncAt = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
      saveState(true);
      syncCloudUI();
      if (isManual) showToast(strippedPhotos ? 'Đã đồng bộ lên đám mây (ảnh dung lượng lớn được giữ riêng trên máy)' : 'Đã đồng bộ dữ liệu lên đám mây!');
      return true;
    } catch (err) {
      if (isManual) showToast('Lỗi đồng bộ đám mây: ' + (err.message || 'Kiểm tra kết nối mạng'));
      return false;
    }
  }

  function scheduleCloudSync() {
    if (!activeCloudDocRef) return;
    if (cloudSyncDebounceTimer) clearTimeout(cloudSyncDebounceTimer);
    cloudSyncDebounceTimer = setTimeout(() => {
      pushStateToCloudNow(false);
    }, 2500);
  }

  function startRealtimeSyncListener(docRef) {
    stopRealtimeSyncListener();
    activeCloudDocRef = docRef;
    let initialHandled = false;
    cloudUnsubscribe = docRef.onSnapshot((snap) => {
      if (!snap.exists) {
        if (!initialHandled) {
          initialHandled = true;
          pushStateToCloudNow(false);
        }
        return;
      }
      const doc = snap.data() || {};
      const remoteTs = Number(doc.updatedAt) || 0;
      if (remoteTs && remoteTs === lastCloudPushedAt) {
        initialHandled = true;
        return;
      }
      const localTs = Number(state._updatedAt) || 0;
      if (doc.data && typeof doc.data === 'object') {
        mergeCloudPayload(doc.data, remoteTs);
        state.cloudLastSyncAt = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
        saveState(true);
        renderApp();
        syncCloudUI();
        if (!initialHandled && localTs > remoteTs) {
          pushStateToCloudNow(false);
        }
        initialHandled = true;
      }
    }, (err) => {
      console.warn('Firestore sync listener error:', err);
    });
  }

  async function connectGoogleCloudSync(interactive) {
    try {
      const { auth, db } = await ensureFirebaseReady();
      let user = auth.currentUser;
      if (!user || user.isAnonymous) {
        if (!interactive) return;
        const provider = new window.firebase.auth.GoogleAuthProvider();
        provider.setCustomParameters({ prompt: 'select_account' });
        try {
          const cred = await auth.signInWithPopup(provider);
          user = cred.user;
        } catch (popErr) {
          if (popErr && popErr.code === 'auth/popup-blocked') {
            state.cloudMode = 'google';
            saveState(true);
            await auth.signInWithRedirect(provider);
            return;
          }
          throw popErr;
        }
      }
      if (!user) return;
      state.cloudMode = 'google';
      state.cloudUserEmail = user.email || '';
      state.cloudUserName = user.displayName || 'Tài khoản Google';
      state.cloudUserPhoto = user.photoURL || '';
      saveState(true);
      syncCloudUI();
      const docRef = db.collection('users').doc(user.uid).collection('sync').doc('state');
      startRealtimeSyncListener(docRef);
      if (interactive) showToast('Đã bật đồng bộ thời gian thực với Google!');
    } catch (err) {
      if (interactive) {
        showToast('Không thể đăng nhập Google: ' + (err.message || 'Kiểm tra cấu hình Firebase'));
      }
    }
  }

  async function connectSyncCodeRoom(code, isNew) {
    const norm = normalizeSyncCode(code);
    if (!norm) {
      showToast('Mã đồng bộ không hợp lệ (định dạng BEP-XXXX-XXXX-XXXX)');
      return;
    }
    state.cloudMode = 'code';
    state.cloudSyncCode = norm;
    state.cloudUserEmail = '';
    state.cloudUserName = '';
    state.cloudUserPhoto = '';
    saveState(true);
    syncCloudUI();

    const cfg = getEffectiveFirebaseConfig();
    if (!cfg) {
      showToast(isNew
        ? ('Đã tạo mã ' + norm + ' — dán cấu hình Firebase để đồng bộ trực tuyến!')
        : ('Đã lưu mã ' + norm + ' — dán cấu hình Firebase để kết nối trực tuyến!'));
      return;
    }
    try {
      const { auth, db } = await ensureFirebaseReady();
      if (!auth.currentUser) {
        await auth.signInAnonymously();
      }
      const roomHash = await hashSyncCode(norm);
      const docRef = db.collection('syncRooms').doc(roomHash);
      startRealtimeSyncListener(docRef);
      showToast(isNew
        ? ('Đã tạo & bật đồng bộ mã gia đình: ' + norm)
        : ('Đã kết nối đồng bộ thời gian thực với mã: ' + norm));
    } catch (err) {
      showToast('Lỗi kết nối mã đồng bộ: ' + (err.message || 'Kiểm tra Anonymous Auth & mạng'));
    }
  }

  function buildSyncCodeShareUrl(code) {
    const base = (window.location.origin && window.location.origin !== 'null')
      ? (window.location.origin + window.location.pathname)
      : window.location.href.split('#')[0];
    return base + '#sync=' + encodeURIComponent(code);
  }

  function syncCloudUI() {
    const stEl = document.getElementById('cloud-sync-status');
    const connBox = document.getElementById('cloud-connected-box');
    const discBox = document.getElementById('cloud-disconnected-box');
    const hintEl = document.getElementById('cloud-config-hint');
    const cfgInput = document.getElementById('cloud-firebase-config-input');
    const hasCfg = !!getEffectiveFirebaseConfig();

    if (hintEl) hintEl.classList.toggle('hidden', hasCfg);
    if (cfgInput && !cfgInput.value && state.firebaseConfig) {
      cfgInput.value = JSON.stringify(state.firebaseConfig);
    }

    const isConnected = state.cloudMode === 'google' || (state.cloudMode === 'code' && !!state.cloudSyncCode);
    if (connBox) connBox.classList.toggle('hidden', !isConnected);
    if (discBox) discBox.classList.toggle('hidden', isConnected);

    if (isConnected) {
      const av = document.getElementById('cloud-user-avatar');
      const icon = document.getElementById('cloud-code-badge-icon');
      const titleEl = document.getElementById('cloud-identity-title');
      const subEl = document.getElementById('cloud-identity-sub');
      const codeActs = document.getElementById('cloud-code-actions');

      if (state.cloudMode === 'google') {
        if (av && state.cloudUserPhoto) {
          av.src = state.cloudUserPhoto;
          av.classList.remove('hidden');
          if (icon) icon.classList.add('hidden');
        } else {
          if (av) av.classList.add('hidden');
          if (icon) icon.classList.remove('hidden');
        }
        if (titleEl) titleEl.textContent = state.cloudUserName || 'Tài khoản Google';
        if (subEl) subEl.textContent = state.cloudUserEmail || 'Đồng bộ riêng tư';
        if (codeActs) codeActs.classList.add('hidden');
      } else {
        if (av) av.classList.add('hidden');
        if (icon) icon.classList.remove('hidden');
        if (titleEl) titleEl.textContent = 'Mã đồng bộ gia đình';
        if (subEl) subEl.textContent = state.cloudSyncCode;
        if (codeActs) codeActs.classList.remove('hidden');
      }
      if (stEl) {
        stEl.textContent = state.cloudLastSyncAt
          ? ('Đã đồng bộ • ' + state.cloudLastSyncAt)
          : (hasCfg ? 'Đang kết nối...' : 'Chờ cấu hình Firebase');
        stEl.className = 'text-[10px] font-bold px-2 py-0.5 rounded-full ' + (hasCfg ? 'bg-[#DCFCE7] text-[#15803D]' : 'bg-[#FEF3C7] text-[#B45309]');
      }
    } else {
      if (stEl) {
        stEl.textContent = hasCfg ? 'Sẵn sàng kết nối' : 'Chưa bật';
        stEl.className = 'text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F3EDE3] text-[#6E6158]';
      }
    }
    if (window.lucide) window.lucide.createIcons();
  }

  document.getElementById('cloud-google-signin-btn')?.addEventListener('click', () => {
    if (!getEffectiveFirebaseConfig()) {
      document.getElementById('cloud-firebase-setup')?.setAttribute('open', '');
      showToast('Cần điền cấu hình Firebase (trong data/cloud-config.js hoặc mục dưới) trước khi đăng nhập Google');
      return;
    }
    connectGoogleCloudSync(true);
  });

  document.getElementById('cloud-create-code-btn')?.addEventListener('click', () => {
    const newCode = generateSyncCode();
    connectSyncCodeRoom(newCode, true);
  });

  document.getElementById('cloud-join-code-btn')?.addEventListener('click', () => {
    const val = document.getElementById('cloud-join-code-input')?.value || '';
    const norm = normalizeSyncCode(val);
    if (!norm) {
      showToast('Vui lòng nhập đúng mã dạng BEP-XXXX-XXXX-XXXX');
      return;
    }
    connectSyncCodeRoom(norm, false);
    const inp = document.getElementById('cloud-join-code-input');
    if (inp) inp.value = '';
  });

  document.getElementById('cloud-copy-code-btn')?.addEventListener('click', () => {
    const code = state.cloudSyncCode || '';
    if (!code) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).then(() => showToast('Đã sao chép mã: ' + code)).catch(() => fallbackCopy(code));
    } else fallbackCopy(code);
  });

  document.getElementById('cloud-qr-code-btn')?.addEventListener('click', () => {
    const code = state.cloudSyncCode || '';
    if (!code) return;
    const syncUrl = buildSyncCodeShareUrl(code);
    document.getElementById('share-qr-title').textContent = 'Quét QR để đồng bộ gia đình';
    document.getElementById('share-qr-url-input').value = syncUrl;
    const okQr = renderQrToCanvas(document.getElementById('share-qr-canvas'), syncUrl);
    const qrNoteEl = document.getElementById('share-qr-note');
    if (qrNoteEl) {
      qrNoteEl.textContent = okQr
        ? ('Quét mã hoặc nhập thủ công: ' + code)
        : ('Sao chép link hoặc nhập mã: ' + code);
      qrNoteEl.classList.toggle('text-amber-700', !okQr);
      qrNoteEl.classList.toggle('font-semibold', !okQr);
    }
    document.getElementById('modal-share-qr')?.classList.remove('hidden');
    if (window.lucide) window.lucide.createIcons();
  });

  document.getElementById('cloud-sync-now-btn')?.addEventListener('click', async () => {
    if (!activeCloudDocRef && getEffectiveFirebaseConfig()) {
      if (state.cloudMode === 'google') await connectGoogleCloudSync(true);
      else if (state.cloudMode === 'code' && state.cloudSyncCode) await connectSyncCodeRoom(state.cloudSyncCode, false);
    }
    await pushStateToCloudNow(true);
  });

  document.getElementById('cloud-disconnect-btn')?.addEventListener('click', async () => {
    stopRealtimeSyncListener();
    if (fbAuth && fbAuth.currentUser) {
      try { await fbAuth.signOut(); } catch (e) {}
    }
    state.cloudMode = '';
    state.cloudSyncCode = '';
    state.cloudUserEmail = '';
    state.cloudUserName = '';
    state.cloudUserPhoto = '';
    state.cloudLastSyncAt = '';
    saveState(true);
    syncCloudUI();
    showToast('Đã ngắt kết nối đồng bộ đám mây (dữ liệu trên máy vẫn được giữ nguyên)');
  });

  document.getElementById('cloud-save-config-btn')?.addEventListener('click', () => {
    const raw = (document.getElementById('cloud-firebase-config-input')?.value || '').trim();
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.apiKey || !parsed.authDomain || !parsed.projectId) {
        throw new Error('Thiếu apiKey / authDomain / projectId');
      }
      state.firebaseConfig = {
        apiKey: String(parsed.apiKey).trim(),
        authDomain: String(parsed.authDomain).trim(),
        projectId: String(parsed.projectId).trim(),
        appId: String(parsed.appId || '').trim()
      };
      saveState(true);
      syncCloudUI();
      showToast('Đã lưu cấu hình Firebase! Bạn có thể bấm Đăng nhập Google hoặc dùng Mã đồng bộ.');
    } catch (err) {
      showToast('JSON cấu hình Firebase không hợp lệ: ' + err.message);
    }
  });

  document.getElementById('cloud-clear-config-btn')?.addEventListener('click', () => {
    state.firebaseConfig = null;
    const inp = document.getElementById('cloud-firebase-config-input');
    if (inp) inp.value = '';
    saveState(true);
    syncCloudUI();
    showToast('Đã xóa cấu hình Firebase tùy chỉnh');
  });

  function initCloudAutoReconnect() {
    if (!getEffectiveFirebaseConfig()) return;
    if (state.cloudMode === 'google') {
      ensureFirebaseReady().then(({ auth, db }) => {
        if (typeof auth.getRedirectResult === 'function') {
          auth.getRedirectResult().catch(() => {});
        }
        auth.onAuthStateChanged((user) => {
          if (user && !user.isAnonymous && state.cloudMode === 'google') {
            state.cloudUserEmail = user.email || state.cloudUserEmail;
            state.cloudUserName = user.displayName || state.cloudUserName;
            state.cloudUserPhoto = user.photoURL || state.cloudUserPhoto;
            syncCloudUI();
            const docRef = db.collection('users').doc(user.uid).collection('sync').doc('state');
            startRealtimeSyncListener(docRef);
          }
        });
      }).catch(() => {});
    } else if (state.cloudMode === 'code' && state.cloudSyncCode) {
      connectSyncCodeRoom(state.cloudSyncCode, false);
    }
  }

  // Expose cloud helpers for QA verification
  window.__bepCloudHelpers = { generateSyncCode, normalizeSyncCode, mergeCloudPayload, hashSyncCode, parseVietnameseTimerSeconds, calibrateHeat, calibrateInductionRow, getSafeCostVnd };

  // --- V8.4: AUTO-UPDATE & PWA ENGINE ---
  const APP_VERSION = '16.0.0';
  let waitingServiceWorker = null;
  let deferredInstallPrompt = null;

  function compareSemver(a, b) {
    const pa = String(a || '0.0.0').split('.').map(n => parseInt(n, 10) || 0);
    const pb = String(b || '0.0.0').split('.').map(n => parseInt(n, 10) || 0);
    for (let i = 0; i < 3; i++) {
      if ((pa[i] || 0) > (pb[i] || 0)) return 1;
      if ((pa[i] || 0) < (pb[i] || 0)) return -1;
    }
    return 0;
  }

  function showUpdateBanner(newVersion, note) {
    const banner = document.getElementById('app-update-banner');
    const titleEl = document.getElementById('app-update-banner-title');
    const descEl = document.getElementById('app-update-banner-desc');
    if (!banner) return;
    if (titleEl) titleEl.textContent = newVersion ? ('Có bản mới v' + newVersion + '!') : 'Đã tải xong bản cập nhật mới!';
    if (descEl) descEl.textContent = note || 'Bấm Cập nhật để làm mới — dữ liệu cá nhân được giữ nguyên.';
    banner.classList.remove('hidden');
    if (window.lucide) window.lucide.createIcons();
  }

  async function checkForAppUpdate(isManual) {
    const statusEl = document.getElementById('app-update-status');
    const isHostedHttp = /^https?:$/i.test(window.location.protocol) &&
      !window.location.hostname.includes('googleusercontent') &&
      !window.location.hostname.includes('scf.usercontent') &&
      window.location.hostname !== 'localhost' &&
      window.location.hostname !== '127.0.0.1';

    if (!isHostedHttp) {
      if (isManual) {
        if (statusEl) statusEl.textContent = 'Đang dùng bản mới nhất v' + APP_VERSION + ' (chế độ xem trước)';
        showToast('Bạn đang dùng bản mới nhất v' + APP_VERSION + '. Cơ chế tự động cập nhật sẽ tự chạy khi đưa gói PWA lên web!');
      }
      return;
    }

    if (isManual && statusEl) statusEl.textContent = 'Đang kiểm tra bản cập nhật...';
    try {
      const res = await fetch('./version.json?t=' + Date.now(), { cache: 'no-store' });
      if (!res.ok) throw new Error('no-manifest');
      const data = await res.json();
      if (data && data.version && compareSemver(data.version, APP_VERSION) > 0) {
        const firstNote = Array.isArray(data.changelog) && data.changelog[0] ? data.changelog[0] : 'Đã có cải tiến và công thức mới.';
        if (statusEl) statusEl.textContent = 'Có bản mới v' + data.version + '!';
        showUpdateBanner(data.version, firstNote);
      } else {
        if (statusEl) statusEl.textContent = 'Đang dùng bản mới nhất v' + APP_VERSION;
        if (isManual) showToast('Bếp 1 Nồi đang ở phiên bản mới nhất v' + APP_VERSION + '!');
      }
    } catch (err) {
      if (isManual) {
        if (statusEl) statusEl.textContent = 'Đang dùng bản v' + APP_VERSION;
        showToast('Không thể kết nối máy chủ cập nhật lúc này.');
      }
    }
  }

  function initPwaAndAutoUpdate() {
    const isHostedHttp = /^https?:$/i.test(window.location.protocol) &&
      !window.location.hostname.includes('googleusercontent') &&
      !window.location.hostname.includes('scf.usercontent') &&
      window.location.hostname !== 'localhost' &&
      window.location.hostname !== '127.0.0.1';

    if (isHostedHttp && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').then((reg) => {
        if (reg.waiting) {
          waitingServiceWorker = reg.waiting;
          showUpdateBanner(null, 'Bản cập nhật đã sẵn sàng cài đặt.');
        }
        reg.addEventListener('updatefound', () => {
          const newWorker = reg.installing;
          if (!newWorker) return;
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              waitingServiceWorker = newWorker;
              showUpdateBanner(null, 'Bản cập nhật đã tải xong ở nền.');
            }
          });
        });
        setInterval(() => { reg.update().catch(() => {}); checkForAppUpdate(false); }, 30 * 60 * 1000);
      }).catch(() => {});

      let refreshing = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!refreshing) {
          refreshing = true;
          window.location.reload();
        }
      });

      setTimeout(() => checkForAppUpdate(false), 3000);
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      const btn = document.getElementById('btn-install-pwa');
      if (btn) btn.classList.remove('hidden');
    });

    const checkBtn = document.getElementById('btn-check-update');
    if (checkBtn) checkBtn.addEventListener('click', () => checkForAppUpdate(true));

    const applyBtn = document.getElementById('btn-apply-update');
    if (applyBtn) {
      applyBtn.addEventListener('click', async () => {
        if (waitingServiceWorker) {
          waitingServiceWorker.postMessage({ type: 'SKIP_WAITING' });
          return;
        }
        try {
          if ('serviceWorker' in navigator) {
            const reg = await navigator.serviceWorker.getRegistration();
            if (reg) await reg.update().catch(() => {});
          }
          if ('caches' in window) {
            const keys = await caches.keys();
            await Promise.all(keys.filter(k => k.startsWith('bep-1-noi-v')).map(k => caches.delete(k)));
          }
        } catch (e) {}
        window.location.reload();
      });
    }

    const dismissBtn = document.getElementById('btn-dismiss-update');
    if (dismissBtn) {
      dismissBtn.addEventListener('click', () => {
        document.getElementById('app-update-banner')?.classList.add('hidden');
      });
    }


    // V13.2.0: Offline 200 Images Prefetcher
    const IMG_CACHE_NAME_CLIENT = 'bep-1-noi-images-v2';
    let prefetchAbort = false;
    let prefetchRunning = false;

    async function refreshOfflineImageStatus() {
      const stEl = document.getElementById('offline-img-status');
      const btnEl = document.getElementById('btn-prefetch-images');
      if (!stEl || !('caches' in window)) return;
      try {
        const cache = await caches.open(IMG_CACHE_NAME_CLIENT);
        const urls = [...new Set(RECIPES.map(r => r.image).filter(Boolean).map(u => new URL(u, window.location.href).href))];
        let cachedCount = 0;
        for (const u of urls) {
          if (await cache.match(u)) cachedCount++;
        }
        if (cachedCount >= urls.length) {
          stEl.textContent = 'Đã lưu trọn bộ ' + cachedCount + '/' + urls.length + ' ảnh offline';
          if (btnEl && !prefetchRunning) btnEl.textContent = 'Đã đủ ảnh';
        } else {
          stEl.textContent = 'Đã lưu ' + cachedCount + '/' + urls.length + ' ảnh offline (~8,9 MB)';
          if (btnEl && !prefetchRunning) btnEl.textContent = cachedCount > 0 ? 'Tải nốt ảnh' : 'Tải 200 ảnh';
        }
      } catch (_) {}
    }

    async function prefetchAllOfflineImages() {
      const stEl = document.getElementById('offline-img-status');
      const btnEl = document.getElementById('btn-prefetch-images');
      const barWrap = document.getElementById('offline-img-bar-wrap');
      const barEl = document.getElementById('offline-img-bar');
      if (!('caches' in window)) {
        showToast('Trình duyệt không hỗ trợ lưu Cache ngoại tuyến (cần HTTPS hoặc localhost).');
        return;
      }
      if (prefetchRunning) {
        prefetchAbort = true;
        if (btnEl) btnEl.textContent = 'Đang dừng...';
        return;
      }
      prefetchRunning = true;
      prefetchAbort = false;
      if (btnEl) btnEl.textContent = 'Dừng tải';
      if (barWrap) barWrap.classList.remove('hidden');
      try {
        const cache = await caches.open(IMG_CACHE_NAME_CLIENT);
        const urls = [...new Set(RECIPES.map(r => r.image).filter(Boolean).map(u => new URL(u, window.location.href).href))];
        const total = urls.length;
        let done = 0;
        let saved = 0;
        let failed = 0;
        const BATCH = 6;
        for (let i = 0; i < total; i += BATCH) {
          if (prefetchAbort) break;
          const chunk = urls.slice(i, i + BATCH);
          await Promise.all(chunk.map(async (u) => {
            try {
              const hit = await cache.match(u);
              if (hit) {
                saved++;
              } else {
                const res = await fetch(u);
                if (res && res.ok) {
                  await cache.put(u, res.clone());
                  saved++;
                } else {
                  failed++;
                }
              }
            } catch (_) {
              failed++;
            }
            done++;
          }));
          const pct = Math.round((done / total) * 100);
          if (barEl) barEl.style.width = pct + '%';
          if (stEl) stEl.textContent = 'Đang lưu ảnh offline: ' + saved + '/' + total + ' (' + pct + '%)';
        }
        if (prefetchAbort) {
          showToast('Đã tạm dừng tải ảnh offline (' + saved + '/' + total + ')');
        } else if (failed > 0) {
          showToast('Đã lưu ' + saved + '/' + total + ' ảnh (' + failed + ' ảnh lỗi mạng — hãy kiểm tra kết nối và bấm Tải nốt ảnh).');
        } else {
          showToast('Đã lưu trọn bộ ' + total + ' ảnh món ăn để xem ngoại tuyến!');
        }
      } catch (e) {
        showToast('Không thể tải gói ảnh lúc này — kiểm tra kết nối mạng.');
      } finally {
        prefetchRunning = false;
        prefetchAbort = false;
        if (barWrap) setTimeout(() => barWrap.classList.add('hidden'), 1200);
        refreshOfflineImageStatus();
      }
    }

    const prefetchBtn = document.getElementById('btn-prefetch-images');
    if (prefetchBtn) {
      prefetchBtn.addEventListener('click', prefetchAllOfflineImages);
      refreshOfflineImageStatus();
    }

    const installBtn = document.getElementById('btn-install-pwa');
    if (installBtn) {
      installBtn.addEventListener('click', async () => {
        if (!deferredInstallPrompt) return;
        deferredInstallPrompt.prompt();
        await deferredInstallPrompt.userChoice;
        deferredInstallPrompt = null;
        installBtn.classList.add('hidden');
      });
    }
  }

  // --- INIT ---
  loadTimersFromStorage();
  renderApp();
  const importedShareOnBoot = handleIncomingShareHash();
  window.addEventListener('hashchange', handleIncomingShareHash);
  if (!importedShareOnBoot) {
    Bep1NoiDB.get('app_state').then((idbState) => {
      if (idbState && typeof idbState === 'object') {
        const idbTs = Number(idbState._updatedAt) || 0;
        const localTs = Number(state._updatedAt) || 0;
        if (!loadedFromLocal || idbTs > localTs) {
          state = {
            ...defaultState,
            ...idbState,
            hubFilters: { ...defaultState.hubFilters, ...(idbState.hubFilters || {}) }
          };
          window.__bepState = state;
          renderApp();
        }
      }
    }).catch(() => {});
  }
  // V15.0.0 Public Feature Bridge API for Zero-Build Feature Modules (js/features/*.js)
  window.BepAppAPI = {
    getAllRecipes,
    getState: () => state,
    computeMatch,
    openRecipe,
    toggleCart: (rid) => {
      if (!rid) return;
      if (state.shoppingCart[rid]) {
        delete state.shoppingCart[rid];
        showToast('Đã bỏ khỏi giỏ đi chợ');
      } else {
        state.shoppingCart[rid] = Number(state.servings) || 1;
        showToast('Đã thêm vào giỏ đi chợ');
      }
      saveState();
      renderApp();
    },
    setView: (v) => {
      if (!v) return;
      state.view = v;
      saveState();
      renderApp();
    },
    showToast,
    renderApp
  };
  try { window.dispatchEvent(new CustomEvent('bep:app-ready')); } catch (_) {}
  initCloudAutoReconnect();
  initPwaAndAutoUpdate();
  }
  if (window.BEP_DATA && Array.isArray(window.BEP_DATA.RECIPES)) {
    __bootBepApp();
  } else {
    if (typeof window.__renderInstantHubShell === 'function') window.__renderInstantHubShell();
    window.addEventListener('DOMContentLoaded', function () {
      if (window.BEP_DATA && Array.isArray(window.BEP_DATA.RECIPES)) {
        __bootBepApp();
      } else {
        var s = document.createElement('script');
        s.src = './data/recipes-data.js';
        s.onload = __bootBepApp;
        document.head.appendChild(s);
      }
    }, { once: true });
  }
})();
