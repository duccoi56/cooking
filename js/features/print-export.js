// Bếp 1 Nồi v16.0.0 — Print-Friendly Kitchen Sheets & PWA Shortcut Deep-Links
(function () {
  'use strict';

  function triggerPrint(modeClass) {
    document.body.classList.remove('print-mode-shopping', 'print-mode-recipe');
    if (modeClass) document.body.classList.add(modeClass);
    let fallbackTimer = null;
    const cleanup = () => {
      if (fallbackTimer) { clearTimeout(fallbackTimer); fallbackTimer = null; }
      document.body.classList.remove('print-mode-shopping', 'print-mode-recipe');
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    fallbackTimer = setTimeout(cleanup, 60000);
    window.print();
  }

  function handleShortcutHash() {
    const h = String(window.location.hash || '');
    if (!h.startsWith('#open=')) return;
    const target = h.slice('#open='.length).trim().toLowerCase();
    const api = window.BepAppAPI;
    if (!api) return;

    if (target === 'picker' && window.BepSmartPicker) {
      api.setView('hub');
      window.BepSmartPicker.open();
    } else if (target === 'planner') {
      api.setView('planner');
    } else if (target === 'shopping') {
      api.setView('shopping');
    } else if (target === 'pantry') {
      api.setView('hub');
      const btn = document.getElementById('toggle-pantry-btn');
      if (btn) btn.click();
    }
    try {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    } catch (_) {}
  }

  function bindPrintAndLinks() {
    const shopPrintBtn = document.getElementById('shopping-print-btn');
    if (shopPrintBtn) {
      shopPrintBtn.addEventListener('click', () => triggerPrint('print-mode-shopping'));
    }
    window.addEventListener('hashchange', handleShortcutHash);
    window.addEventListener('bep:app-ready', handleShortcutHash);
    if (window.BepAppAPI) {
      setTimeout(handleShortcutHash, 50);
    }
  }

  window.BepPrint = {
    triggerPrint,
    handleShortcutHash
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindPrintAndLinks, { once: true });
  } else {
    bindPrintAndLinks();
  }
})();
