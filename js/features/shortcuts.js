// Bếp 1 Nồi v16.0.0 — Global Keyboard Shortcuts & Accessibility Navigation
(function () {
  'use strict';

  const MODAL_CLOSE_MAP = [
    ['modal-smart-picker', 'close-smart-picker'],
    ['modal-cook-mode', 'close-cook-mode'],
    ['modal-card-preview', 'close-card-preview'],
    ['modal-share-qr', 'close-share-qr-modal'],
    ['modal-settings', 'close-settings-modal'],
    ['modal-cheat-drawer', 'close-cheat-drawer'],
    ['modal-stats', 'close-stats-modal'],
    ['modal-backup', 'close-backup-modal'],
    ['modal-custom-recipe', 'close-custom-modal'],
    ['modal-kitchen-wizard', 'close-kitchen-wizard']
  ];

  function isTypingTarget(el) {
    if (!el) return false;
    const tag = (el.tagName || '').toUpperCase();
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!el.isContentEditable;
  }

  function isVisible(id) {
    const el = document.getElementById(id);
    return !!(el && !el.classList.contains('hidden'));
  }

  function handleKeydown(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const key = e.key;

    // Esc closes the topmost open modal cleanly
    if (key === 'Escape') {
      for (const [modalId, closeId] of MODAL_CLOSE_MAP) {
        if (isVisible(modalId)) {
          const closeBtn = document.getElementById(closeId);
          if (closeBtn) {
            e.preventDefault();
            closeBtn.click();
            return;
          }
        }
      }
      return;
    }

    if (isTypingTarget(e.target)) return;

    // Cook Mode hands-free keyboard controls
    if (isVisible('modal-cook-mode')) {
      const targetTag = (e.target && e.target.tagName || '').toUpperCase();
      const isInteractiveFocus = targetTag === 'BUTTON' || targetTag === 'A' || (e.target && e.target.getAttribute && e.target.getAttribute('role') === 'button');
      if (key === 'ArrowRight' || (key === ' ' && !isInteractiveFocus)) {
        const nextBtn = document.getElementById('cm-next-btn');
        if (nextBtn && !nextBtn.disabled) { e.preventDefault(); nextBtn.click(); }
        return;
      }
      if (key === 'ArrowLeft') {
        const prevBtn = document.getElementById('cm-prev-btn');
        if (prevBtn && !prevBtn.disabled) { e.preventDefault(); prevBtn.click(); }
        return;
      }
      if (key === 't' || key === 'T') {
        if (isVisible('cm-live-timer')) {
          const tBtn = document.getElementById('cm-timer-toggle');
          if (tBtn) { e.preventDefault(); tBtn.click(); }
        } else {
          const cmBody = document.getElementById('cm-body');
          const startBtn = cmBody && typeof cmBody.querySelector === 'function'
            ? cmBody.querySelector('[data-cm-start-timer], [data-start-timer], [data-timer-sec], button[data-timer]')
            : null;
          if (startBtn) { e.preventDefault(); startBtn.click(); }
        }
        return;
      }
      if (key === 'r' || key === 'R') {
        const sBtn = document.getElementById('cm-speak-btn');
        if (sBtn) { e.preventDefault(); sBtn.click(); }
        return;
      }
      if (key === 'd' || key === 'D') {
        const dBtn = document.getElementById('cm-done-btn');
        if (dBtn) { e.preventDefault(); dBtn.click(); }
        return;
      }
      return;
    }

    const hasOpenModal = MODAL_CLOSE_MAP.some(([modalId]) => isVisible(modalId));
    if (hasOpenModal) return;

    // '/' focuses Hub search bar
    if (key === '/') {
      const api = window.BepAppAPI;
      if (api && typeof api.setView === 'function') api.setView('hub');
      const searchEl = document.getElementById('hub-search-input');
      if (searchEl) {
        e.preventDefault();
        searchEl.focus();
        searchEl.select();
      }
      return;
    }

    // 's' opens Smart Picker on Hub
    if ((key === 's' || key === 'S') && isVisible('view-hub') && window.BepSmartPicker) {
      e.preventDefault();
      window.BepSmartPicker.open();
    }
  }

  function initShortcuts() {
    document.addEventListener('keydown', handleKeydown);
  }

  window.BepShortcuts = { handleKeydown, MODAL_CLOSE_MAP };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initShortcuts, { once: true });
  } else {
    initShortcuts();
  }
})();
