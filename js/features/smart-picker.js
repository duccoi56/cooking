// Bếp 1 Nồi v16.0.0 — Smart "Hôm nay ăn gì?" Picker (Zero-Build Feature Module)
(function () {
  'use strict';

  const RECENT_DAYS_MS = 3 * 24 * 60 * 60 * 1000;
  let lastPickedIds = [];
  let currentPick = null;

  function getApi() {
    return window.BepAppAPI || null;
  }

  function getRecentlyCookedIds(state) {
    const recent = new Set();
    const now = Date.now();
    const hist = Array.isArray(state && state.cookHistory) ? state.cookHistory : [];
    for (const entry of hist) {
      if (!entry) continue;
      const rid = entry.recipeId || entry.id;
      if (!rid) continue;
      const ts = typeof entry.cookedAt === 'number'
        ? entry.cookedAt
        : Date.parse(entry.cookedAt || '');
      if (Number.isFinite(ts) && ts > 0 && (now - ts) <= RECENT_DAYS_MS) {
        recent.add(rid);
      }
    }
    return recent;
  }

  function matchesMood(recipe, mood) {
    if (!mood || mood === 'all') return true;
    const cat = String(recipe.category || '').toLowerCase();
    const title = String(recipe.title || '').toLowerCase();
    if (mood === 'savory') {
      if (cat === 'dessert') return false;
      return ['rice', 'braise', 'home', 'fusion', 'express'].includes(cat) || /(?:^|\s)(kho|rim|xào|sốt|áp chảo|cơm)(?:\s|$)/i.test(title);
    }
    if (mood === 'noodle') {
      if (cat === 'dessert') return false;
      return cat === 'noodle' || cat === 'pasta' || /mì|bún|miến|phở|hủ tiếu|nui/i.test(title);
    }
    if (mood === 'soup') {
      if (cat === 'dessert') return false;
      return cat === 'soup' || /canh|súp|cháo|lẩu/i.test(title);
    }
    if (mood === 'light') {
      if (cat === 'dessert') return false;
      if (recipe.hasSpiceControl || /kem tươi|phô mai|tứ xuyên|mapo|sa tế|chiên giòn|bơ tỏi/i.test(title)) return false;
      return cat === 'vegan' || cat === 'eatclean' || /chay|hấp|luộc|thanh đạm/i.test(title);
    }
    if (mood === 'spicy') {
      if (cat === 'dessert') return false;
      return Boolean(recipe.hasSpiceControl) || /cay|sa tế|tứ xuyên|kim chi|tiêu xanh|ớt|tomyum|pad kra pao/i.test(title);
    }
    return true;
  }

  function buildCandidatePool(opts) {
    const api = getApi();
    if (!api) return [];
    const all = api.getAllRecipes() || [];
    const state = api.getState() || {};
    const maxMin = Number(opts && opts.maxMin) || 0;
    const mood = (opts && opts.mood) || 'all';
    const preferPantry = !!(opts && opts.preferPantry);
    const recentIds = getRecentlyCookedIds(state);

    let pool = all.filter((r) => {
      if (mood === 'all' && String(r.category || '').toLowerCase() === 'dessert') return false;
      if (maxMin > 0 && (Number(r.timeMin) || 20) > maxMin) return false;
      if (!matchesMood(r, mood)) return false;
      return true;
    });

    let relaxedFilter = false;
    if (pool.length === 0) {
      relaxedFilter = true;
      const nonDessert = all.filter((r) => String(r.category || '').toLowerCase() !== 'dessert');
      pool = (mood !== 'dessert' && nonDessert.length > 0) ? nonDessert : all.slice();
    }

    // Exclude recently cooked dishes (last 3 days) when enough options remain
    const freshPool = pool.filter((r) => !recentIds.has(r.id));
    if (freshPool.length >= 3) pool = freshPool;

    if (preferPantry && typeof api.computeMatch === 'function') {
      const scored = pool.map((r) => ({ r, m: api.computeMatch(r) }));
      const good = scored.filter((x) => x.m && (x.m.expiringCount > 0 || x.m.pct >= 50));
      if (good.length >= 2) {
        good.sort((a, b) => (b.m.expiringCount - a.m.expiringCount) || (b.m.pct - a.m.pct));
        pool = good.slice(0, Math.min(good.length, 24)).map((x) => x.r);
      }
    }
    pool._relaxedFilter = relaxedFilter;
    return pool;
  }

  function pickOne(opts) {
    const pool = buildCandidatePool(opts);
    if (!pool.length) return null;
    let fresh = pool.filter((r) => !lastPickedIds.includes(r.id));
    if (!fresh.length) {
      lastPickedIds = [];
      fresh = pool;
    }
    const chosen = fresh[Math.floor(Math.random() * fresh.length)];
    lastPickedIds.push(chosen.id);
    if (lastPickedIds.length > 15) lastPickedIds.shift();
    currentPick = chosen;
    return { recipe: chosen, poolSize: pool.length, relaxedFilter: !!pool._relaxedFilter };
  }

  function getCurrentOpts() {
    const timeEl = document.getElementById('sp-time-select');
    const moodEl = document.getElementById('sp-mood-select');
    const pantryEl = document.getElementById('sp-pantry-check');
    return {
      maxMin: timeEl ? Number(timeEl.value) || 0 : 0,
      mood: moodEl ? moodEl.value : 'all',
      preferPantry: pantryEl ? !!pantryEl.checked : false
    };
  }

  function renderPick() {
    const api = getApi();
    const cardEl = document.getElementById('sp-result-card');
    const countEl = document.getElementById('sp-pool-count');
    if (!api || !cardEl) return;

    const result = pickOne(getCurrentOpts());
    if (!result || !result.recipe) {
      cardEl.innerHTML = '<p class="text-xs text-[#6E6158] text-center py-6">Không có món phù hợp với bộ lọc hiện tại.</p>';
      return;
    }

    const r = result.recipe;
    const esc = (window.BEP_DATA && window.BEP_DATA.escapeHtml) || ((s) => String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
    const safeUrl = (window.BepCore && window.BepCore.safeImageUrl) || ((u) => u);
    const match = typeof api.computeMatch === 'function' ? api.computeMatch(r) : null;
    const state = api.getState() || {};
    const inCart = !!(state.shoppingCart && Number(state.shoppingCart[r.id]) > 0);

    if (countEl) {
      countEl.textContent = result.relaxedFilter
        ? `Không có món khớp 100% bộ lọc — đang gợi ý mở rộng từ ${result.poolSize} món`
        : `Đã lọc ${result.poolSize} món phù hợp (tự tránh món vừa nấu 3 ngày qua)`;
    }

    const matchBadge = match && match.hasFilter
      ? `<span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#ECFDF5] text-[#15803D]">Khớp ${match.pct}% tủ lạnh</span>`
      : '';

    cardEl.innerHTML = `
      <div class="sp-preview-card rounded-2xl border border-[#EAE2D6] overflow-hidden bg-[#FAF7F2]">
        <div class="relative aspect-[16/9] bg-[#F4EEE4] overflow-hidden">
          <img src="${esc(safeUrl(r.image))}" alt="${esc(r.title)}" class="w-full h-full object-cover" />
        </div>
        <div class="p-4 space-y-2">
          <div class="flex items-center gap-1.5 flex-wrap">
            <span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#FFF2EE] text-[#C83E2B]">⏱ ${Number(r.timeMin) || 15} phút</span>
            <span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-white border border-[#E8DFD1] text-[#5A4E45]">🔥 ${Number(r.kcal) || 350} kcal</span>
            ${matchBadge}
          </div>
          <h4 class="font-editorial text-xl font-bold text-[#231914] leading-snug">${esc(r.title)}</h4>
          <p class="text-xs text-[#6E6158] leading-relaxed">${esc(r.flavor || String(r.onePotLogic || '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&') || 'Chuẩn 1 nồi, gọn bếp từ.')}</p>
        </div>
      </div>
    `;

    const cartBtn = document.getElementById('sp-cart-btn');
    if (cartBtn) {
      cartBtn.textContent = inCart ? '✓ Đã có trong giỏ' : '+ Thêm vào giỏ';
    }
  }

  function openModal() {
    const modal = document.getElementById('modal-smart-picker');
    if (!modal) return;
    modal.classList.remove('hidden');
    renderPick();
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      try { window.lucide.createIcons(); } catch (_) {}
    }
  }

  function closeModal() {
    const modal = document.getElementById('modal-smart-picker');
    if (modal) modal.classList.add('hidden');
  }

  function bindEvents() {
    const openBtn = document.getElementById('open-smart-picker-btn');
    const closeBtn = document.getElementById('close-smart-picker');
    const modal = document.getElementById('modal-smart-picker');
    const spinBtn = document.getElementById('sp-spin-btn');
    const cookBtn = document.getElementById('sp-cook-btn');
    const cartBtn = document.getElementById('sp-cart-btn');
    const timeEl = document.getElementById('sp-time-select');
    const moodEl = document.getElementById('sp-mood-select');
    const pantryEl = document.getElementById('sp-pantry-check');

    if (openBtn) openBtn.addEventListener('click', openModal);
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
      });
    }
    if (spinBtn) spinBtn.addEventListener('click', renderPick);
    if (timeEl) timeEl.addEventListener('change', renderPick);
    if (moodEl) moodEl.addEventListener('change', renderPick);
    if (pantryEl) pantryEl.addEventListener('change', renderPick);

    if (cookBtn) {
      cookBtn.addEventListener('click', () => {
        const api = getApi();
        if (api && currentPick) {
          closeModal();
          api.openRecipe(currentPick.id);
        }
      });
    }
    if (cartBtn) {
      cartBtn.addEventListener('click', () => {
        const api = getApi();
        if (api && currentPick) {
          api.toggleCart(currentPick.id);
          const st = api.getState() || {};
          const inCart = !!(st.shoppingCart && Number(st.shoppingCart[currentPick.id]) > 0);
          cartBtn.textContent = inCart ? '✓ Đã có trong giỏ' : '+ Thêm vào giỏ';
        }
      });
    }
  }

  window.BepSmartPicker = {
    open: openModal,
    close: closeModal,
    pickOne,
    buildCandidatePool,
    getRecentlyCookedIds
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindEvents, { once: true });
  } else {
    bindEvents();
  }
})();
