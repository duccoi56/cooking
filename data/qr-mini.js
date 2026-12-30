// Compact ISO/IEC 18004 QR Code Generator (Byte mode, ECC Level L, Versions 1..10, up to 271 bytes)
(function (root) {
  const EXP = new Uint8Array(512), LOG = new Uint8Array(256);
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x; LOG[x] = i;
    x <<= 1; if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];

  function gfMul(a, b) { return (a === 0 || b === 0) ? 0 : EXP[LOG[a] + LOG[b]]; }
  function rsGenPoly(deg) {
    let p = [1];
    for (let i = 0; i < deg; i++) {
      const next = new Array(p.length + 1).fill(0);
      for (let j = 0; j < p.length; j++) {
        next[j] ^= p[j];
        next[j + 1] ^= gfMul(p[j], EXP[i]);
      }
      p = next;
    }
    return p;
  }
  function rsEncode(data, ecLen) {
    const gen = rsGenPoly(ecLen);
    const res = new Uint8Array(ecLen);
    for (let i = 0; i < data.length; i++) {
      const f = data[i] ^ res[0];
      for (let j = 0; j < ecLen - 1; j++) res[j] = res[j + 1];
      res[ecLen - 1] = 0;
      if (f !== 0) for (let j = 0; j < ecLen; j++) res[j] ^= gfMul(gen[j + 1], f);
    }
    return res;
  }

  // [version]: [totalDataCodewords, ecPerBlock, [[numBlocks, dataPerBlock], ...], alignPositions]
  const VER_INFO = {
    1:  [19,  7,  [[1, 19]], []],
    2:  [34,  10, [[1, 34]], [6, 18]],
    3:  [55,  15, [[1, 55]], [6, 22]],
    4:  [80,  20, [[1, 80]], [6, 26]],
    5:  [108, 26, [[1, 108]], [6, 30]],
    6:  [136, 18, [[2, 68]], [6, 34]],
    7:  [156, 20, [[2, 78]], [6, 22, 38]],
    8:  [194, 24, [[2, 97]], [6, 24, 42]],
    9:  [232, 30, [[2, 116]], [6, 26, 46]],
    10: [274, 18, [[2, 68], [2, 69]], [6, 28, 50]]
  };

  function encodeQR(text) {
    const bytes = new TextEncoder().encode(String(text || ''));
    let ver = 0;
    for (let v = 1; v <= 10; v++) {
      const lenBits = v <= 9 ? 8 : 16;
      const cap = VER_INFO[v][0] - (lenBits === 8 ? 2 : 3);
      if (bytes.length <= cap) { ver = v; break; }
    }
    if (!ver) return null;

    const [totalData, ecPerBlock, blockSpec, alignPos] = VER_INFO[ver];
    const bits = [];
    const pushBits = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
    pushBits(0b0100, 4); // Byte mode
    pushBits(bytes.length, ver <= 9 ? 8 : 16);
    for (const b of bytes) pushBits(b, 8);
    const maxBits = totalData * 8;
    pushBits(0, Math.min(4, maxBits - bits.length));
    while (bits.length % 8 !== 0) bits.push(0);
    const padBytes = [0xec, 0x11];
    let pi = 0;
    while (bits.length < maxBits) { pushBits(padBytes[pi++ & 1], 8); }

    const dataCw = new Uint8Array(totalData);
    for (let i = 0; i < totalData; i++) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | bits[i * 8 + j];
      dataCw[i] = b;
    }

    const dataBlocks = [], ecBlocks = [];
    let offset = 0;
    for (const [cnt, sz] of blockSpec) {
      for (let b = 0; b < cnt; b++) {
        const blk = dataCw.slice(offset, offset + sz);
        offset += sz;
        dataBlocks.push(blk);
        ecBlocks.push(rsEncode(blk, ecPerBlock));
      }
    }
    const finalCw = [];
    const maxD = Math.max(...dataBlocks.map(b => b.length));
    for (let i = 0; i < maxD; i++) for (const b of dataBlocks) if (i < b.length) finalCw.push(b[i]);
    for (let i = 0; i < ecPerBlock; i++) for (const b of ecBlocks) finalCw.push(b[i]);

    const size = ver * 4 + 17;
    const mat = Array.from({ length: size }, () => new Int8Array(size).fill(-1));
    const isFunc = Array.from({ length: size }, () => new Uint8Array(size));
    const setMod = (r, c, v, fn) => { if (r >= 0 && r < size && c >= 0 && c < size) { mat[r][c] = v ? 1 : 0; if (fn) isFunc[r][c] = 1; } };

    // Finder patterns + separators
    const drawFinder = (r0, c0) => {
      for (let dr = -1; dr <= 7; dr++) for (let dc = -1; dc <= 7; dc++) {
        const r = r0 + dr, c = c0 + dc;
        if (r < 0 || r >= size || c < 0 || c >= size) continue;
        const on = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6 &&
          (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
        setMod(r, c, on, true);
      }
    };
    drawFinder(0, 0); drawFinder(0, size - 7); drawFinder(size - 7, 0);

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      setMod(6, i, i % 2 === 0, true);
      setMod(i, 6, i % 2 === 0, true);
    }

    // Alignment patterns
    for (const r of alignPos) for (const c of alignPos) {
      if ((r <= 8 && c <= 8) || (r <= 8 && c >= size - 8) || (r >= size - 8 && c <= 8)) continue;
      for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) {
        const on = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
        setMod(r + dr, c + dc, on, true);
      }
    }

    // Reserve format info + dark module
    for (let i = 0; i < 9; i++) { isFunc[8][i] = 1; isFunc[i][8] = 1; }
    for (let i = size - 8; i < size; i++) { isFunc[8][i] = 1; isFunc[i][8] = 1; }
    setMod(size - 8, 8, 1, true);

    // Version info for ver >= 7: BCH(18, 6) with generator polynomial 0x1f25
    if (ver >= 7) {
      let rem = ver << 12;
      for (let i = 5; i >= 0; i--) {
        if ((rem >>> (i + 12)) & 1) rem ^= (0x1f25 << i);
      }
      const vBits = (ver << 12) | (rem & 0xfff);
      for (let i = 0; i < 18; i++) {
        const bit = (vBits >>> i) & 1;
        const a = size - 11 + (i % 3), b = Math.floor(i / 3);
        setMod(a, b, bit, true);
        setMod(b, a, bit, true);
      }
    }

    // Place data bits (mask 0: (r+c)%2 === 0)
    let bitIdx = 0;
    const totalBits = finalCw.length * 8;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < size; vert++) {
        for (let j = 0; j < 2; j++) {
          const c = right - j;
          const upward = ((right + 1) & 2) === 0;
          const r = upward ? (size - 1 - vert) : vert;
          if (isFunc[r][c]) continue;
          let bit = 0;
          if (bitIdx < totalBits) {
            bit = (finalCw[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1;
            bitIdx++;
          }
          if ((r + c) % 2 === 0) bit ^= 1; // Mask pattern 0
          mat[r][c] = bit;
        }
      }
    }

    // Format info for ECC L (01) + Mask 0 (000) => data = 0b01000 = 8 -> 15-bit BCH + XOR 0x5412 = 0x77c4
    const fmt = 0x77c4;
    for (let i = 0; i <= 5; i++) setMod(8, i, (fmt >>> (14 - i)) & 1, true);
    setMod(8, 7, (fmt >>> 8) & 1, true);
    setMod(8, 8, (fmt >>> 7) & 1, true);
    setMod(7, 8, (fmt >>> 6) & 1, true);
    for (let i = 0; i < 6; i++) setMod(5 - i, 8, (fmt >>> (5 - i)) & 1, true);
    for (let i = 0; i < 8; i++) setMod(8, size - 1 - i, (fmt >>> i) & 1, true);
    // Bottom-left format info: row (size - 1) gets bit 14 up to row (size - 7) getting bit 8
    for (let i = 0; i < 7; i++) setMod(size - 1 - i, 8, (fmt >>> (14 - i)) & 1, true);

    return { size, matrix: mat };
  }

  root.encodeQrMatrix = encodeQR;
})(typeof window !== 'undefined' ? window : globalThis);
