// Bếp 1 Nồi v14.0.0 — Serverless Link/QR Encoding & Household Sync Crypto Helpers
(function () {
  'use strict';
  function encodeSharePayload(obj) {
    const jsonStr = JSON.stringify(obj);
    const bytes = new TextEncoder().encode(jsonStr);
    let bin = '';
    bytes.forEach(b => { bin += String.fromCharCode(b); });
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function decodeSharePayload(str) {
    try {
      let b64 = String(str || '').replace(/-/g, '+').replace(/_/g, '/');
      while (b64.length % 4) b64 += '=';
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return JSON.parse(new TextDecoder().decode(bytes));
    } catch (e) {
      return null;
    }
  }

  function renderQrToCanvas(canvas, text) {
    if (!canvas) return false;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (typeof window.encodeQrMatrix !== 'function') return false;
    const qr = window.encodeQrMatrix(text);
    if (!qr) {
      ctx.fillStyle = '#6E6158';
      ctx.font = '600 12px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Link dài hơn giới hạn QR', canvas.width / 2, canvas.height / 2 - 6);
      ctx.fillText('Hãy dùng nút Sao chép Link', canvas.width / 2, canvas.height / 2 + 14);
      return false;
    }
    const quiet = 4;
    const totalMods = qr.size + quiet * 2;
    const cell = Math.floor(canvas.width / totalMods);
    const offset = Math.floor((canvas.width - cell * totalMods) / 2);
    ctx.fillStyle = '#231914';
    for (let r = 0; r < qr.size; r++) {
      for (let c = 0; c < qr.size; c++) {
        if (qr.matrix[r][c] === 1) {
          ctx.fillRect(offset + (c + quiet) * cell, offset + (r + quiet) * cell, cell, cell);
        }
      }
    }
    return true;
  }


  const SYNC_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

  function generateSyncCode() {
    const arr = new Uint8Array(12);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(arr);
    } else {
      for (let i = 0; i < 12; i++) arr[i] = Math.floor(Math.random() * 256);
    }
    let raw = '';
    for (let i = 0; i < 12; i++) raw += SYNC_ALPHABET[arr[i] % SYNC_ALPHABET.length];
    return 'BEP-' + raw.slice(0, 4) + '-' + raw.slice(4, 8) + '-' + raw.slice(8, 12);
  }

  function normalizeSyncCode(input) {
    const cleaned = String(input || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const body = cleaned.startsWith('BEP') ? cleaned.slice(3) : cleaned;
    if (body.length !== 12) return null;
    for (let i = 0; i < 12; i++) {
      if (!SYNC_ALPHABET.includes(body[i])) return null;
    }
    return 'BEP-' + body.slice(0, 4) + '-' + body.slice(4, 8) + '-' + body.slice(8, 12);
  }

  async function hashSyncCode(code) {
    const norm = normalizeSyncCode(code) || String(code || '');
    const bytes = new TextEncoder().encode('bep1noi-room-v1:' + norm);
    if (window.crypto && window.crypto.subtle) {
      const buf = await window.crypto.subtle.digest('SHA-256', bytes);
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
    }
    // Fallback deterministic 64-hex hash for non-HTTPS file:// preview
    let h1 = 0x811c9dc5, h2 = 0x01000193, h3 = 0x9e3779b9, h4 = 0x85ebca6b;
    for (let i = 0; i < bytes.length; i++) {
      const b = bytes[i];
      h1 = Math.imul(h1 ^ b, 0x01000193) >>> 0;
      h2 = Math.imul(h2 ^ (b + i), 0x85ebca6b) >>> 0;
      h3 = Math.imul(h3 ^ (b * 3), 0xc2b2ae35) >>> 0;
      h4 = Math.imul(h4 ^ (b + 17), 0x27d4eb2f) >>> 0;
    }
    return [h1, h2, h3, h4, h1 ^ h3, h2 ^ h4, (h1 + h2) >>> 0, (h3 + h4) >>> 0]
      .map(v => v.toString(16).padStart(8, '0')).join('');
  }


  function mergeById(localArr, remoteArr) {
    const map = new Map();
    (Array.isArray(localArr) ? localArr : []).forEach(item => {
      if (item && item.id) map.set(String(item.id), item);
    });
    (Array.isArray(remoteArr) ? remoteArr : []).forEach(item => {
      if (item && item.id) map.set(String(item.id), item);
    });
    return Array.from(map.values());
  }


  window.BepShare = {
    SYNC_ALPHABET,
    encodeSharePayload,
    decodeSharePayload,
    renderQrToCanvas,
    generateSyncCode,
    normalizeSyncCode,
    hashSyncCode,
    mergeById
  };
})();
