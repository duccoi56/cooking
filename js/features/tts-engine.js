// Bếp 1 Nồi v16.0.0 — Động cơ Giọng đọc Thống nhất (Local Neural TTS Piper WASM + IndexedDB Cache + Fallback)
(function (root) {
  'use strict';

  const DEFAULT_VOICE_ID = 'vi_VN-vais1000-medium';
  const MAX_RAM_CACHE = 16;

  const VOICES = {
    'vi_VN-vais1000-medium': {
      id: 'vi_VN-vais1000-medium',
      name: 'Nữ tự nhiên (vais1000)',
      desc: '22kHz · Tự nhiên, rõ chữ (~63 MB)'
    },
    'vi_VN-25hours_single-low': {
      id: 'vi_VN-25hours_single-low',
      name: 'Nhẹ & Nhanh (25hours)',
      desc: '16kHz · Tốc độ nhanh hơn (~63 MB)'
    }
  };

  let worker = null;
  let workerReqSeq = 0;
  const pendingReqs = new Map();
  let progressListener = null;

  let modelReadyByVoice = {};
  let cachedNativeVoice = null;

  // Audio playback state
  let ttsAudioCtx = null;
  let activeSourceNode = null;
  let activePlaybackResolve = null;
  let playbackToken = 0;
  let paused = false;
  let usingPiperPlayback = false;

  function resolveActivePlayback(val) {
    if (typeof activePlaybackResolve === 'function') {
      const fn = activePlaybackResolve;
      activePlaybackResolve = null;
      fn(val);
    }
  }

  // In-memory LRU cache: cacheKey -> ArrayBuffer (WAV)
  const ramCache = new Map();

  function hashTextKey(voiceId, text) {
    // FNV-1a 32-bit kết hợp độ dài chuỗi — nhanh, đồng bộ, không cần crypto.subtle trên HTTP/file://
    const str = voiceId + '::' + text;
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
    }
    return 'tts_' + voiceId + '_' + h.toString(16) + '_' + str.length;
  }

  function putRamCache(key, arrayBuf) {
    if (!arrayBuf || arrayBuf.byteLength === 0) return;
    if (ramCache.has(key)) ramCache.delete(key);
    ramCache.set(key, arrayBuf);
    while (ramCache.size > MAX_RAM_CACHE) {
      const oldest = ramCache.keys().next().value;
      ramCache.delete(oldest);
    }
  }

  function getTtsAudioCtx() {
    const AC = root.AudioContext || root.webkitAudioContext;
    if (!AC) return null;
    if (!ttsAudioCtx) ttsAudioCtx = new AC();
    if (ttsAudioCtx.state === 'suspended' && !paused) {
      ttsAudioCtx.resume().catch(() => {});
    }
    return ttsAudioCtx;
  }

  function ensureWorker() {
    if (worker) return worker;
    if (typeof Worker === 'undefined') return null;
    try {
      worker = new Worker('./js/workers/tts-worker.js', { type: 'module' });
      worker.onmessage = (ev) => {
        const msg = ev.data || {};
        if (msg.type === 'PROGRESS') {
          if (typeof progressListener === 'function') progressListener(msg);
          return;
        }
        const entry = msg.id ? pendingReqs.get(msg.id) : null;
        if (!entry) return;
        pendingReqs.delete(msg.id);
        if (msg.type === 'ERROR') {
          entry.reject(new Error(msg.message || 'Lỗi tổng hợp giọng AI'));
        } else {
          entry.resolve(msg);
        }
      };
      worker.onerror = (err) => {
        pendingReqs.forEach((p) => p.reject(new Error((err && err.message) || 'Lỗi Worker TTS')));
        pendingReqs.clear();
        try { worker.terminate(); } catch (_) {}
        worker = null;
      };
      return worker;
    } catch (e) {
      return null;
    }
  }

  function sendWorkerReq(payload, timeoutMs) {
    const w = ensureWorker();
    if (!w) return Promise.reject(new Error('Trình duyệt không hỗ trợ Web Worker'));
    const id = 'req_' + (++workerReqSeq);
    return new Promise((resolve, reject) => {
      const timer = timeoutMs ? setTimeout(() => {
        if (pendingReqs.has(id)) {
          pendingReqs.delete(id);
          reject(new Error('Quá thời gian phản hồi Worker TTS'));
        }
      }, timeoutMs) : null;
      pendingReqs.set(id, {
        resolve: (val) => { if (timer) clearTimeout(timer); resolve(val); },
        reject: (err) => { if (timer) clearTimeout(timer); reject(err); }
      });
      w.postMessage({ ...payload, id });
    });
  }

  function pickBestNativeVoice() {
    if (!('speechSynthesis' in root) || !root.speechSynthesis.getVoices) return null;
    const voices = root.speechSynthesis.getVoices() || [];
    const viVoices = voices.filter((v) => v && v.lang && v.lang.toLowerCase().startsWith('vi'));
    if (viVoices.length === 0) return null;
    function score(v) {
      const name = String(v.name || '').toLowerCase();
      let s = 0;
      if (name.includes('hoaimy') || name.includes('namminh')) s += 100;
      if (name.includes('natural') || name.includes('neural') || name.includes('enhanced') || name.includes('premium')) s += 60;
      if (name.includes('google')) s += 45;
      if (name.includes('linh') || name.includes('an ')) s += 30;
      if (v.localService) s += 5;
      return s;
    }
    viVoices.sort((a, b) => score(b) - score(a));
    cachedNativeVoice = viVoices[0];
    return cachedNativeVoice;
  }

  if ('speechSynthesis' in root) {
    try {
      pickBestNativeVoice();
      if (typeof root.speechSynthesis.addEventListener === 'function') {
        root.speechSynthesis.addEventListener('voiceschanged', pickBestNativeVoice);
      } else {
        root.speechSynthesis.onvoiceschanged = pickBestNativeVoice;
      }
    } catch (e) {}
  }

  async function getModelStatus(voiceId) {
    const vid = VOICES[voiceId] ? voiceId : DEFAULT_VOICE_ID;
    try {
      const res = await sendWorkerReq({ type: 'STATUS', voiceId: vid }, 8000);
      modelReadyByVoice[vid] = !!res.cached;
      return { voiceId: vid, cached: !!res.cached, totalBytes: Number(res.totalBytes) || 0 };
    } catch (e) {
      modelReadyByVoice[vid] = false;
      return { voiceId: vid, cached: false, totalBytes: 0 };
    }
  }

  async function downloadModel(voiceId, onProgress) {
    const vid = VOICES[voiceId] ? voiceId : DEFAULT_VOICE_ID;
    progressListener = typeof onProgress === 'function' ? onProgress : null;
    try {
      const res = await sendWorkerReq({ type: 'DOWNLOAD', voiceId: vid }, 0);
      modelReadyByVoice[vid] = !!res.cached;
      return { voiceId: vid, cached: !!res.cached, totalBytes: Number(res.totalBytes) || 0 };
    } finally {
      progressListener = null;
    }
  }

  async function deleteModel(voiceId) {
    const vid = VOICES[voiceId] ? voiceId : DEFAULT_VOICE_ID;
    ramCache.clear();
    if (root.Bep1NoiDB && typeof root.Bep1NoiDB.clearAudioCache === 'function') {
      await root.Bep1NoiDB.clearAudioCache().catch(() => {});
    }
    try {
      await sendWorkerReq({ type: 'DELETE', voiceId: vid }, 10000);
    } catch (e) {}
    modelReadyByVoice[vid] = false;
    return true;
  }

  async function synthesizeChunk(text, voiceId, persistInDb) {
    const vid = VOICES[voiceId] ? voiceId : DEFAULT_VOICE_ID;
    const key = hashTextKey(vid, text);

    // 1. RAM LRU cache
    if (ramCache.has(key)) {
      return ramCache.get(key).slice(0);
    }

    // 2. IndexedDB persistent cache (câu hệ thống/hẹn giờ/lời chào)
    if (persistInDb && root.Bep1NoiDB && typeof root.Bep1NoiDB.getAudio === 'function') {
      const cached = await root.Bep1NoiDB.getAudio(key);
      if (cached && cached.blob && typeof cached.blob.arrayBuffer === 'function') {
        const buf = await cached.blob.arrayBuffer();
        putRamCache(key, buf.slice(0));
        return buf;
      }
    }

    // 3. Tổng hợp trong Web Worker (Piper WASM)
    const res = await sendWorkerReq({ type: 'SYNTHESIZE', text, voiceId: vid }, 35000);
    const wavBuffer = res && res.wavBuffer;
    if (!wavBuffer || wavBuffer.byteLength === 0) {
      throw new Error('Dữ liệu âm thanh rỗng');
    }
    putRamCache(key, wavBuffer.slice(0));

    if (persistInDb && root.Bep1NoiDB && typeof root.Bep1NoiDB.setAudio === 'function') {
      const blob = new Blob([wavBuffer.slice(0)], { type: 'audio/wav' });
      root.Bep1NoiDB.setAudio(key, { blob, mimeType: 'audio/wav', size: blob.size }).catch(() => {});
    }
    return wavBuffer;
  }

  function playWavBuffer(wavBuffer, rate, myToken) {
    return new Promise((resolve, reject) => {
      if (myToken !== playbackToken) { resolve(false); return; }
      const ctx = getTtsAudioCtx();
      if (!ctx) { reject(new Error('AudioContext không khả dụng')); return; }

      let settled = false;
      const done = (val) => {
        if (settled) return;
        settled = true;
        if (activePlaybackResolve === done) activePlaybackResolve = null;
        resolve(val);
      };
      activePlaybackResolve = done;

      ctx.decodeAudioData(wavBuffer.slice(0)).then(async (audioBuf) => {
        if (settled || myToken !== playbackToken) { done(false); return; }
        if (ctx.state === 'suspended' && !paused) {
          try { await ctx.resume(); } catch (_) {}
        }
        if (settled || myToken !== playbackToken) { done(false); return; }
        const src = ctx.createBufferSource();
        src.buffer = audioBuf;
        src.playbackRate.value = Math.max(0.75, Math.min(1.4, Number(rate) || 0.96));
        src.connect(ctx.destination);
        activeSourceNode = src;
        src.onended = () => {
          if (activeSourceNode === src) activeSourceNode = null;
          done(myToken === playbackToken);
        };
        src.start(0);
      }).catch((err) => {
        if (activePlaybackResolve === done) activePlaybackResolve = null;
        if (!settled) { settled = true; reject(err); }
      });
    });
  }

  function speakNativeChunk(chunk, rate, myToken) {
    return new Promise((resolve) => {
      if (myToken !== playbackToken || !('speechSynthesis' in root)) {
        resolve(false);
        return;
      }
      let settled = false;
      const done = (val) => {
        if (settled) return;
        settled = true;
        if (activePlaybackResolve === done) activePlaybackResolve = null;
        resolve(val);
      };
      activePlaybackResolve = done;
      try {
        const utter = new SpeechSynthesisUtterance(chunk);
        utter.lang = 'vi-VN';
        utter.rate = Math.max(0.75, Math.min(1.4, Number(rate) || 0.96));
        const bestVoice = cachedNativeVoice || pickBestNativeVoice();
        if (bestVoice) utter.voice = bestVoice;
        utter.onend = () => done(myToken === playbackToken);
        utter.onerror = () => done(false);
        root.speechSynthesis.speak(utter);
      } catch (e) {
        done(false);
      }
    });
  }

  function stop() {
    playbackToken++;
    paused = false;
    usingPiperPlayback = false;
    if (activeSourceNode) {
      try { activeSourceNode.onended = null; activeSourceNode.stop(); } catch (e) {}
      activeSourceNode = null;
    }
    resolveActivePlayback(false);
    if (ttsAudioCtx && ttsAudioCtx.state === 'suspended') {
      ttsAudioCtx.resume().catch(() => {});
    }
    try {
      if ('speechSynthesis' in root) root.speechSynthesis.cancel();
    } catch (e) {}
  }

  function pause() {
    if (paused) return false;
    if (usingPiperPlayback) {
      paused = true;
      if (ttsAudioCtx && ttsAudioCtx.state === 'running') {
        ttsAudioCtx.suspend().catch(() => {});
      }
      return true;
    }
    try {
      if ('speechSynthesis' in root && (root.speechSynthesis.speaking || root.speechSynthesis.pending)) {
        paused = true;
        root.speechSynthesis.pause();
        return true;
      }
    } catch (e) {}
    return false;
  }

  function resume() {
    if (!paused) return false;
    paused = false;
    if (usingPiperPlayback && ttsAudioCtx && ttsAudioCtx.state === 'suspended') {
      ttsAudioCtx.resume().catch(() => {});
      return true;
    }
    try {
      if ('speechSynthesis' in root && root.speechSynthesis.paused) {
        root.speechSynthesis.resume();
        return true;
      }
    } catch (e) {}
    return false;
  }

  function isPaused() {
    return paused;
  }

  function shouldUsePiper(opts) {
    const engine = (opts && opts.engine) || 'auto';
    if (engine === 'native') return false;
    const vid = (opts && opts.voiceId && VOICES[opts.voiceId]) ? opts.voiceId : DEFAULT_VOICE_ID;
    return !!modelReadyByVoice[vid];
  }

  async function speakChunks(chunks, opts) {
    const list = Array.isArray(chunks) ? chunks.filter(Boolean) : [];
    if (list.length === 0) return { engine: 'none', completed: true };

    const options = opts || {};
    const vid = (options.voiceId && VOICES[options.voiceId]) ? options.voiceId : DEFAULT_VOICE_ID;
    const rate = Number(options.rate) || 0.96;
    const persistInDb = !!options.persistInDb;
    const myToken = ++playbackToken;
    paused = false;

    let spokenCount = 0;
    const tryPiper = shouldUsePiper(options);
    if (tryPiper) {
      usingPiperPlayback = true;
      try {
        // Streaming: tổng hợp trước câu i+1 trong khi đang phát câu i
        let nextPromise = synthesizeChunk(list[0], vid, persistInDb);
        for (let i = 0; i < list.length; i++) {
          if (myToken !== playbackToken) return { engine: 'piper', completed: false };
          const currentBuf = await nextPromise;
          if (!currentBuf || currentBuf.byteLength === 0) throw new Error('Bộ đệm âm thanh rỗng');
          if (myToken !== playbackToken) return { engine: 'piper', completed: false };
          if (i + 1 < list.length) {
            nextPromise = synthesizeChunk(list[i + 1], vid, persistInDb).catch(() => null);
          }
          const played = await playWavBuffer(currentBuf, rate, myToken);
          if (played) spokenCount = i + 1;
        }
        usingPiperPlayback = false;
        return { engine: 'piper', completed: myToken === playbackToken };
      } catch (err) {
        // Tự động rơi về giọng máy cho phần CÒN LẠI (không đọc lặp lại câu đã phát)
        usingPiperPlayback = false;
        if (myToken !== playbackToken) return { engine: 'piper', completed: false };
      }
    }

    // Fallback: Web Speech API nâng cấp (đọc tiếp từ spokenCount)
    usingPiperPlayback = false;
    for (let i = spokenCount; i < list.length; i++) {
      if (myToken !== playbackToken) return { engine: 'native', completed: false };
      await speakNativeChunk(list[i], rate, myToken);
    }
    return { engine: 'native', completed: myToken === playbackToken };
  }

  async function prefetchChunks(chunks, opts) {
    const options = opts || {};
    if (!shouldUsePiper(options)) return;
    const vid = (options.voiceId && VOICES[options.voiceId]) ? options.voiceId : DEFAULT_VOICE_ID;
    const list = Array.isArray(chunks) ? chunks.filter(Boolean).slice(0, 3) : [];
    for (const c of list) {
      try {
        await synthesizeChunk(c, vid, !!options.persistInDb);
      } catch (e) {
        break;
      }
    }
  }

  root.BepTTS = {
    VOICES,
    DEFAULT_VOICE_ID,
    getModelStatus,
    downloadModel,
    deleteModel,
    speakChunks,
    prefetchChunks,
    stop,
    pause,
    resume,
    isPaused,
    isPiperReady: (voiceId) => !!modelReadyByVoice[VOICES[voiceId] ? voiceId : DEFAULT_VOICE_ID],
    pickBestNativeVoice
  };
})(typeof window !== 'undefined' ? window : globalThis);
