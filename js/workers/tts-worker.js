// Bếp 1 Nồi v16.0.0 — Web Worker tổng hợp giọng đọc AI ngoại tuyến (Piper / ONNX WASM Single-Thread)
'use strict';

const MODEL_CACHE_NAME = 'bep-1-noi-models-v1';
const PIPER_CDN_ESM = 'https://cdn.jsdelivr.net/npm/@mintplex-labs/piper-tts-web@1.0.4/dist/piper-tts-web.js';

const VOICE_CATALOG = {
  'vi_VN-vais1000-medium': {
    id: 'vi_VN-vais1000-medium',
    label: 'Giọng nữ tự nhiên (vais1000 medium)',
    sampleRate: 22050,
    approxMB: 63,
    onnxUrl: 'https://huggingface.co/rhasspy/piper-voices/resolve/main/vi/vi_VN/vais1000/medium/vi_VN-vais1000-medium.onnx',
    configUrl: 'https://huggingface.co/rhasspy/piper-voices/resolve/main/vi/vi_VN/vais1000/medium/vi_VN-vais1000-medium.onnx.json'
  },
  'vi_VN-25hours_single-low': {
    id: 'vi_VN-25hours_single-low',
    label: 'Giọng nhẹ nhanh 16kHz (25hours low)',
    sampleRate: 16000,
    approxMB: 63,
    onnxUrl: 'https://huggingface.co/rhasspy/piper-voices/resolve/main/vi/vi_VN/25hours_single/low/vi_VN-25hours_single-low.onnx',
    configUrl: 'https://huggingface.co/rhasspy/piper-voices/resolve/main/vi/vi_VN/25hours_single/low/vi_VN-25hours_single-low.onnx.json'
  }
};

let piperMod = null;
let piperModPromise = null;
let initializedVoiceId = null;

function getVoiceMeta(voiceId) {
  return VOICE_CATALOG[voiceId] || VOICE_CATALOG['vi_VN-vais1000-medium'];
}

async function ensurePiperModule() {
  if (piperMod) return piperMod;
  if (piperModPromise) return piperModPromise;
  piperModPromise = import(PIPER_CDN_ESM).then((mod) => {
    // Buộc chạy single-thread WASM để không cần header COOP/COEP (tương thích GitHub Pages + Firebase Auth popup)
    if (mod && mod.ort && mod.ort.env && mod.ort.env.wasm) {
      mod.ort.env.wasm.numThreads = 1;
    }
    if (typeof self !== 'undefined' && self.ort && self.ort.env && self.ort.env.wasm) {
      self.ort.env.wasm.numThreads = 1;
    }
    piperMod = mod;
    return piperMod;
  }).catch((err) => {
    piperModPromise = null;
    throw err;
  });
  return piperModPromise;
}

async function fetchAndCacheWithProgress(url, cache, stageLabel, onProgress) {
  const cached = await cache.match(url);
  if (cached && cached.ok) {
    const buf = await cached.clone().arrayBuffer();
    if (onProgress) onProgress(buf.byteLength, buf.byteLength, 100, stageLabel);
    return buf;
  }

  const res = await fetch(url, { mode: 'cors' });
  if (!res.ok) throw new Error('HTTP ' + res.status + ' khi tải ' + stageLabel);

  const total = Number(res.headers.get('content-length')) || 0;
  if (!res.body || !res.body.getReader) {
    const buf = await res.arrayBuffer();
    await cache.put(url, new Response(buf, { headers: { 'Content-Type': res.headers.get('content-type') || 'application/octet-stream' } }));
    if (onProgress) onProgress(buf.byteLength, buf.byteLength, 100, stageLabel);
    return buf;
  }

  const reader = res.body.getReader();
  const chunks = [];
  let loaded = 0;
  let reading = true;
      while (reading) {
    const { done, value } = await reader.read();
    if (done) { reading = false; break; }
    if (value) {
      chunks.push(value);
      loaded += value.byteLength;
      if (onProgress) {
        const pct = total > 0 ? Math.min(99, Math.round((loaded / total) * 100)) : 50;
        onProgress(loaded, total || loaded, pct, stageLabel);
      }
    }
  }

  const merged = new Uint8Array(loaded);
  let offset = 0;
  for (const c of chunks) {
    merged.set(c, offset);
    offset += c.byteLength;
  }
  await cache.put(url, new Response(merged.buffer, {
    headers: { 'Content-Type': res.headers.get('content-type') || 'application/octet-stream' }
  }));
  if (onProgress) onProgress(loaded, loaded, 100, stageLabel);
  return merged.buffer;
}

async function getCachedVoiceStatus(voiceId) {
  const meta = getVoiceMeta(voiceId);
  // Ưu tiên kiểm tra kho OPFS của piper-tts-web (tránh tải trùng 2 lần)
  try {
    const mod = await ensurePiperModule();
    if (mod && typeof mod.stored === 'function') {
      const list = await mod.stored();
      if (Array.isArray(list) && list.includes(meta.id)) {
        return { voiceId: meta.id, cached: true, totalBytes: meta.approxMB * 1024 * 1024 };
      }
    }
  } catch (e) {}

  // Fallback kiểm tra kho MODEL_CACHE_NAME
  if (typeof caches === 'undefined') return { voiceId: meta.id, cached: false, totalBytes: 0 };
  try {
    const cache = await caches.open(MODEL_CACHE_NAME);
    const [onnxRes, cfgRes] = await Promise.all([cache.match(meta.onnxUrl), cache.match(meta.configUrl)]);
    if (!onnxRes || !cfgRes) return { voiceId: meta.id, cached: false, totalBytes: 0 };
    const onnxBuf = await onnxRes.clone().arrayBuffer();
    const cfgBuf = await cfgRes.clone().arrayBuffer();
    return {
      voiceId: meta.id,
      cached: onnxBuf.byteLength > 100000,
      totalBytes: onnxBuf.byteLength + cfgBuf.byteLength
    };
  } catch (e) {
    return { voiceId: meta.id, cached: false, totalBytes: 0 };
  }
}

async function deleteCachedVoice(voiceId) {
  const meta = getVoiceMeta(voiceId);
  if (typeof caches !== 'undefined') {
    const cache = await caches.open(MODEL_CACHE_NAME);
    await Promise.all([cache.delete(meta.onnxUrl), cache.delete(meta.configUrl)]);
  }
  try {
    const mod = await ensurePiperModule();
    if (mod && typeof mod.remove === 'function') {
      await mod.remove(meta.id);
    }
  } catch (e) {}
  if (initializedVoiceId === meta.id) initializedVoiceId = null;
}

async function downloadAndInitVoice(voiceId) {
  const meta = getVoiceMeta(voiceId);
  // Nạp runtime Piper WASM single-thread trước và tải đúng 1 lần duy nhất (~63 MB)
  self.postMessage({ type: 'PROGRESS', voiceId: meta.id, stage: 'runtime', loaded: 0, total: 100, percent: 3 });
  const mod = await ensurePiperModule();

  if (mod && typeof mod.download === 'function') {
    await mod.download(meta.id, (progress) => {
      if (progress && progress.total > 0) {
        const pct = Math.min(99, Math.max(4, Math.round((progress.loaded / progress.total) * 95) + 3));
        self.postMessage({
          type: 'PROGRESS',
          voiceId: meta.id,
          stage: 'model',
          loaded: progress.loaded,
          total: progress.total,
          percent: pct
        });
      }
    });
  } else {
    // Fallback tải trực tiếp vào MODEL_CACHE_NAME nếu runtime không có hàm download()
    if (typeof caches === 'undefined') throw new Error('Cache API không khả dụng');
    const cache = await caches.open(MODEL_CACHE_NAME);
    await fetchAndCacheWithProgress(meta.configUrl, cache, 'Cấu hình giọng đọc', (loaded, total, pct) => {
      self.postMessage({ type: 'PROGRESS', voiceId: meta.id, stage: 'config', loaded, total, percent: Math.min(5, Math.round(pct * 0.05)) });
    });
    await fetchAndCacheWithProgress(meta.onnxUrl, cache, 'Mô hình giọng AI ONNX', (loaded, total, pct) => {
      self.postMessage({ type: 'PROGRESS', voiceId: meta.id, stage: 'model', loaded, total, percent: 5 + Math.round(pct * 0.94) });
    });
  }

  initializedVoiceId = meta.id;
  const status = await getCachedVoiceStatus(meta.id);
  self.postMessage({ type: 'PROGRESS', voiceId: meta.id, stage: 'ready', loaded: status.totalBytes, total: status.totalBytes, percent: 100 });
  return status;
}

self.onmessage = async (ev) => {
  const msg = ev.data || {};
  const reqId = msg.id || '';

  try {
    if (msg.type === 'STATUS') {
      const status = await getCachedVoiceStatus(msg.voiceId);
      self.postMessage({ type: 'STATUS_RESULT', id: reqId, ...status });
      return;
    }

    if (msg.type === 'DOWNLOAD') {
      const status = await downloadAndInitVoice(msg.voiceId);
      self.postMessage({ type: 'DOWNLOAD_DONE', id: reqId, ...status });
      return;
    }

    if (msg.type === 'DELETE') {
      await deleteCachedVoice(msg.voiceId);
      self.postMessage({ type: 'DELETE_DONE', id: reqId, voiceId: getVoiceMeta(msg.voiceId).id });
      return;
    }

    if (msg.type === 'SYNTHESIZE') {
      const meta = getVoiceMeta(msg.voiceId);
      const text = String(msg.text || '').trim();
      if (!text) {
        self.postMessage({ type: 'ERROR', id: reqId, message: 'Văn bản rỗng' });
        return;
      }

      const mod = await ensurePiperModule();
      if (!mod || typeof mod.predict !== 'function') {
        throw new Error('Piper WASM runtime chưa sẵn sàng');
      }

      const wavBlob = await mod.predict({
        text,
        voiceId: meta.id
      });
      if (!wavBlob || typeof wavBlob.arrayBuffer !== 'function') {
        throw new Error('Không tạo được dữ liệu âm thanh WAV');
      }
      const wavBuffer = await wavBlob.arrayBuffer();
      self.postMessage({ type: 'AUDIO', id: reqId, voiceId: meta.id, wavBuffer }, [wavBuffer]);
      return;
    }
  } catch (err) {
    self.postMessage({
      type: 'ERROR',
      id: reqId,
      message: (err && err.message) ? err.message : String(err || 'Lỗi Worker TTS')
    });
  }
};
