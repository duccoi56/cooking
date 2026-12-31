// Bếp 1 Nồi v15.3.9 — Instant First-Paint Shell (runs synchronously after recipes-index.js)
(function () {
  'use strict';
  function __renderInstantHubShell() {
    try {
      const idxList = window.BEP_RECIPE_INDEX;
      const grid = document.getElementById('hub-recipe-grid');
      if (!Array.isArray(idxList) || !idxList.length || !grid || grid.children.length > 0) return;
      const countEl = document.getElementById('hub-result-count');
      if (countEl) countEl.textContent = idxList.length + '/' + idxList.length + ' món';
      const esc = (s) => String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
      grid.innerHTML = idxList.slice(0, 12).map((r) => `
        <article class="bg-white rounded-2xl border border-[#EAE2D6] overflow-hidden shadow-sm opacity-95">
          <div class="relative aspect-[16/9] bg-[#F4EEE4] overflow-hidden">
            <img src="${esc(r.image)}" alt="${esc(r.title)}" loading="lazy" decoding="async" class="w-full h-full object-cover" />
          </div>
          <div class="p-3.5">
            <h3 class="text-sm font-extrabold text-[#231914] line-clamp-2 leading-snug">${esc(r.title)}</h3>
            <div class="mt-2 flex items-center gap-2 text-[11px] font-semibold text-[#6E6158]">
              <span>⏱ ${r.timeMin || 15} phút</span>
              <span>•</span>
              <span>🔥 ${r.kcal || 350} kcal</span>
            </div>
          </div>
        </article>
      `).join('');
    } catch (_) {}
  }
  window.__renderInstantHubShell = __renderInstantHubShell;
  if (!(window.BEP_DATA && Array.isArray(window.BEP_DATA.RECIPES))) {
    __renderInstantHubShell();
  }
})();
