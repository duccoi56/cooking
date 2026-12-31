// Bếp 1 Nồi v15.3.9 — Serverless Link/QR Encoding & Household Sync Crypto Helpers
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
    if (cell < 1) {
      ctx.fillStyle = '#6E6158';
      ctx.font = '600 12px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Khung QR quá nhỏ để vẽ', canvas.width / 2, canvas.height / 2);
      return false;
    }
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
    // Pure-JS standard SHA-256 fallback (identical to WebCrypto SHA-256 on non-HTTPS/file://)
    const K = [
      0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
      0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
      0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
      0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
      0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
      0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
      0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
      0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2
    ];
    const H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    const bitLen = bytes.length * 8;
    const padLen = ((bytes.length + 9 + 63) & ~63);
    const padded = new Uint8Array(padLen);
    padded.set(bytes);
    padded[bytes.length] = 0x80;
    const dv = new DataView(padded.buffer);
    dv.setUint32(padLen - 8, Math.floor(bitLen / 0x100000000), false);
    dv.setUint32(padLen - 4, bitLen >>> 0, false);
    const W = new Uint32Array(64);
    const rotr = (x, n) => (x >>> n) | (x << (32 - n));
    for (let off = 0; off < padLen; off += 64) {
      for (let i = 0; i < 16; i++) W[i] = dv.getUint32(off + i * 4, false);
      for (let i = 16; i < 64; i++) {
        const s0 = rotr(W[i - 15], 7) ^ rotr(W[i - 15], 18) ^ (W[i - 15] >>> 3);
        const s1 = rotr(W[i - 2], 17) ^ rotr(W[i - 2], 19) ^ (W[i - 2] >>> 10);
        W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
      }
      let [a, b, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        const ch = (e & f) ^ (~e & g);
        const t1 = (h + S1 + ch + K[i] + W[i]) >>> 0;
        const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + t1) >>> 0;
        d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
      H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
    }
    return H.map(v => v.toString(16).padStart(8, '0')).join('');
  }


  function mergeById(localArr, remoteArr) {
    const getTs = (item) => {
      if (!item || typeof item !== 'object') return 0;
      const raw = item.updatedAt || item.cookedAt || item.createdAt || 0;
      const ts = typeof raw === 'number' ? raw : Date.parse(raw || '');
      return Number.isFinite(ts) ? ts : 0;
    };
    const map = new Map();
    (Array.isArray(localArr) ? localArr : []).forEach(item => {
      if (item && item.id) map.set(String(item.id), item);
    });
    (Array.isArray(remoteArr) ? remoteArr : []).forEach(item => {
      if (!item || !item.id) return;
      const k = String(item.id);
      const existing = map.get(k);
      if (!existing || getTs(item) >= getTs(existing)) {
        if (existing && typeof existing.customImage === 'string' && existing.customImage.length > 0 && item.customImage === '') {
          map.set(k, { ...item, customImage: existing.customImage });
        } else {
          map.set(k, item);
        }
      }
    });
    return Array.from(map.values()).filter(item => !(item && item._deleted));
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
