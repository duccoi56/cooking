// Bếp 1 Nồi v16.0.0 — Hệ thống Ghi âm, Lệnh nói Rảnh tay Chống nhiễu & Ghi chú Giọng nói
(function (root) {
  'use strict';

  const URGENT_RE = /(tắt chuông|tắt báo thức|tắt chuồng|tắt chung|hết kêu|tắt giọng|im lặng|ngừng đọc|tắt đọc)/;
  const WAKE_WORD_RE = /^(?:này\s+)?(?:bếp ơi|ơi bếp|bếp nhà|bếp à|bếp nha|bếp ới)[,\s]+/;

  const PHONETIC_ALIASES = [
    [/(nước tiếp|bước kiếp|bước thiết|bước tiệp)/g, 'bước tiếp'],
    [/(hiện giờ|hàng giờ|hẹn dờ|hẹn nhờ|hẹn dơ)/g, 'hẹn giờ'],
    [/(cứu muốn|cứu móm|cứu mon)/g, 'cứu món'],
    [/(tắt chuồng|tắt chung|tắt chuông)/g, 'tắt chuông'],
    [/(đọc loại|lặp loại|đọc lợi)/g, 'đọc lại'],
    [/(quay loại|lùi loại)/g, 'quay lại']
  ];

  const STEP_WORD_MAP = {
    'một': 1, 'hai': 2, 'ba': 3, 'bốn': 4, 'tư': 4,
    'năm': 5, 'sáu': 6, 'bảy': 7, 'bẩy': 7, 'tám': 8, 'chín': 9, 'mười': 10
  };

  function normalizeTranscript(raw) {
    let t = String(raw || '').toLowerCase().trim();
    if (!t) return '';
    for (let i = 0; i < PHONETIC_ALIASES.length; i++) {
      t = t.replace(PHONETIC_ALIASES[i][0], PHONETIC_ALIASES[i][1]);
    }
    return t.replace(/\s+/g, ' ').trim();
  }

  function parseStepNumber(text) {
    const mNum = text.match(/(?:sang\s+bước|nhảy\s+(?:tới|đến)\s+bước|bước\s+số|bước\s+thứ|bước)\s+(\d+)/);
    if (mNum) return Math.max(1, Number(mNum[1]));
    const mWord = text.match(/(?:sang\s+bước|nhảy\s+(?:tới|đến)\s+bước|bước\s+số|bước\s+thứ|bước)\s+(một|hai|ba|bốn|tư|năm|sáu|bảy|bẩy|tám|chín|mười)(?=$|[\s.,!?])/);
    if (mWord && STEP_WORD_MAP[mWord[1]]) return STEP_WORD_MAP[mWord[1]];
    return 0;
  }

  function matchSingleTranscript(rawText, opts) {
    const options = opts || {};
    const wakeWordMode = !!options.wakeWordMode;
    const isInterim = !!options.isInterim;
    let t = normalizeTranscript(rawText);
    if (!t) return null;

    const isUrgent = URGENT_RE.test(t);

    // Ở chế độ interim chỉ khớp lệnh khẩn cấp để phản hồi tức thì mà không chạy nhầm
    if (isInterim && !isUrgent) return null;

    // Nếu bật chế độ từ khóa đánh thức "Bếp ơi", yêu cầu có tiền tố (trừ lệnh khẩn cấp)
    if (wakeWordMode && !isUrgent) {
      if (!WAKE_WORD_RE.test(t)) return null;
      t = t.replace(WAKE_WORD_RE, '').trim();
      if (!t) return null;
    } else if (WAKE_WORD_RE.test(t)) {
      t = t.replace(WAKE_WORD_RE, '').trim();
    }

    if (/(tắt chuông|tắt báo thức|hết kêu)/.test(t)) {
      return { action: 'alarm_stop', text: t, urgent: true };
    }
    if (/(tắt giọng|im lặng|ngừng đọc|tắt đọc)/.test(t)) {
      return { action: 'voice_stop', text: t, urgent: true };
    }
    if (/(còn bao lâu|còn mấy phút|còn bao nhiêu phút|còn bao nhiêu giây|mấy phút nữa)/.test(t)) {
      return { action: 'timer_remaining', text: t };
    }
    if (/(thêm|cộng thêm|cộng)\s+/.test(t) && /(phút|giây|rưỡi)/.test(t)) {
      return { action: 'timer_add', text: t };
    }
    if (/(tạm dừng|dừng đồng hồ|dừng hẹn giờ|tiếp tục đồng hồ|tiếp tục hẹn giờ|chạy lại đồng hồ|pause)/.test(t)) {
      return { action: 'timer_toggle', text: t };
    }
    if (/(hẹn giờ|đếm giờ|bật giờ|timer)/.test(t)) {
      return { action: 'timer_start', text: t };
    }
    if (/(đọc chậm|chậm lại|nói chậm|giảm tốc độ)/.test(t)) {
      return { action: 'rate_change', delta: -0.1, text: t };
    }
    if (/(đọc nhanh|nhanh hơn|nói nhanh|tăng tốc độ)/.test(t)) {
      return { action: 'rate_change', delta: 0.1, text: t };
    }
    if (/(đọc nguyên liệu|nguyên liệu gì|cần những gì|có những nguyên liệu)/.test(t)) {
      return { action: 'read_ingredients', text: t };
    }
    if (/(lửa bao nhiêu|mức lửa|chỉnh lửa|nhiệt độ bao nhiêu|mấy oát|bao nhiêu độ)/.test(t)) {
      return { action: 'read_heat', text: t };
    }
    const stepNum = parseStepNumber(t);
    if (stepNum > 0 && !/(bước tiếp|bước trước)/.test(t)) {
      return { action: 'jump_step', step: stepNum, text: t };
    }
    if (/(đánh dấu xong|hoàn thành bước|xong rồi)/.test(t)) {
      return { action: 'step_done', text: t };
    }
    if (/(bước tiếp|tiếp theo|tiếp tục|xong bước|qua bước|next)/.test(t)) {
      return { action: 'step_next', text: t };
    }
    if (/(quay lại|bước trước|lùi lại|trở lại|back)/.test(t)) {
      return { action: 'step_prev', text: t };
    }
    if (/(đọc lại|lặp lại|đọc bước|nói lại)/.test(t)) {
      return { action: 'read_again', text: t };
    }
    if (/(cứu món|mẹo cứu|bị mặn|bị cháy|bị khét|khắc phục)/.test(t)) {
      return { action: 'rescue', text: t };
    }
    return null;
  }

  function parseCommandFromAlternatives(alternatives, opts) {
    const list = Array.isArray(alternatives) ? alternatives : [{ transcript: String(alternatives || ''), confidence: 1 }];
    for (let i = 0; i < list.length; i++) {
      const alt = list[i];
      if (!alt || !alt.transcript) continue;
      // Bỏ qua ứng viên độ tin cậy quá thấp (Safari thường trả confidence === 0 nên cho qua khi === 0)
      if (typeof alt.confidence === 'number' && alt.confidence > 0 && alt.confidence < 0.52) continue;
      const matched = matchSingleTranscript(alt.transcript, opts);
      if (matched) return matched;
    }
    return null;
  }

  // --- LIVE SPEECH RECOGNITION CONTROLLER (HALF-DUPLEX + BACKOFF + PTT) ---
  let rec = null;
  let active = false;
  let pttMode = false;
  let wakeWordEnabled = false;
  let errCount = 0;
  let restartTimer = null;
  let lastCmdAt = 0;
  let lastCmdKey = '';
  let callbacks = {};

  let appSpeaking = false;
  let lastSpeechEndAt = 0;

  // Lắng nghe sự kiện TTS từ Giai đoạn 1/2 để chống tự nghe lại chính mình (Half-Duplex)
  if (typeof root.addEventListener === 'function') {
    root.addEventListener('bep:speech-start', () => {
      appSpeaking = true;
    });
    root.addEventListener('bep:speech-end', () => {
      appSpeaking = false;
      lastSpeechEndAt = Date.now();
    });
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (!active || pttMode) return;
        if (document.hidden) {
          if (restartTimer) { clearTimeout(restartTimer); restartTimer = null; }
          try { if (rec) rec.stop(); } catch (e) {}
        } else if (active) {
          scheduleRestart(400);
        }
      });
    }
  }

  // --- VU METER (PHẢN HỒI SÓNG ÂM TRỰC QUAN) ---
  let vuStream = null;
  let vuCtx = null;
  let vuAnalyser = null;
  let vuRaf = 0;
  let vuToken = 0;

  async function startVuMeter(onLevel) {
    stopVuMeter();
    const myVuToken = ++vuToken;
    if (typeof navigator === 'undefined' || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
      });
      if (myVuToken !== vuToken || !active) {
        try { stream.getTracks().forEach((tr) => tr.stop()); } catch (e) {}
        return;
      }
      vuStream = stream;
      const AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) {
        stopVuMeter();
        return;
      }
      vuCtx = new AC();
      const src = vuCtx.createMediaStreamSource(vuStream);
      vuAnalyser = vuCtx.createAnalyser();
      vuAnalyser.fftSize = 64;
      src.connect(vuAnalyser);
      const data = new Uint8Array(vuAnalyser.frequencyBinCount);
      const tick = () => {
        if (!vuAnalyser || myVuToken !== vuToken) return;
        vuAnalyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) sum += data[i];
        const avg = sum / (data.length * 255);
        if (typeof onLevel === 'function') onLevel(Math.min(1, avg * 2.2));
        vuRaf = root.requestAnimationFrame(tick);
      };
      vuRaf = root.requestAnimationFrame(tick);
    } catch (e) {
      // Không chặn SpeechRecognition nếu getUserMedia bị từ chối hoặc đang bận
    }
  }

  function stopVuMeter() {
    vuToken++;
    if (vuRaf) {
      try { root.cancelAnimationFrame(vuRaf); } catch (e) {}
      vuRaf = 0;
    }
    if (vuStream) {
      try { vuStream.getTracks().forEach((tr) => tr.stop()); } catch (e) {}
      vuStream = null;
    }
    if (vuCtx) {
      try { vuCtx.close(); } catch (e) {}
      vuCtx = null;
    }
    vuAnalyser = null;
  }

  function scheduleRestart(delayMs) {
    if (restartTimer) clearTimeout(restartTimer);
    if (!active || pttMode || (typeof document !== 'undefined' && document.hidden)) return;
    restartTimer = setTimeout(() => {
      restartTimer = null;
      if (!active || pttMode || !rec || (typeof document !== 'undefined' && document.hidden)) return;
      try { rec.start(); } catch (e) {}
    }, delayMs);
  }

  function dispatchMatchedCommand(cmd) {
    if (!cmd) return;
    const now = Date.now();
    const key = cmd.action + ':' + (cmd.step || cmd.delta || '');
    // Chống chạy trùng 2 lần giữa interim và final trong vòng 1.2 giây
    if (key === lastCmdKey && (now - lastCmdAt) < 1200) return;
    lastCmdKey = key;
    lastCmdAt = now;
    if (typeof callbacks.onCommand === 'function') callbacks.onCommand(cmd);
  }

  function start(opts) {
    const SR = root.SpeechRecognition || root.webkitSpeechRecognition;
    if (!SR) {
      if (opts && typeof opts.onError === 'function') opts.onError('unsupported');
      return false;
    }
    stop();
    callbacks = opts || {};
    pttMode = !!callbacks.pushToTalk;
    wakeWordEnabled = !!callbacks.wakeWordMode;
    errCount = 0;

    try {
      rec = new SR();
      rec.lang = 'vi-VN';
      rec.continuous = !pttMode;
      rec.interimResults = true;
      rec.maxAlternatives = 3;

      rec.onresult = (event) => {
        errCount = 0;
        const last = event.results[event.results.length - 1];
        if (!last || !last[0]) return;

        const isFinal = !!last.isFinal;
        const alts = [];
        for (let i = 0; i < last.length; i++) {
          alts.push({ transcript: last[i].transcript, confidence: last[i].confidence });
        }

        const primaryText = String(alts[0].transcript || '').trim();
        if (typeof callbacks.onHeard === 'function') {
          callbacks.onHeard(primaryText, isFinal);
        }
        if (typeof callbacks.onLevel === 'function' && !vuAnalyser) {
          callbacks.onLevel(isFinal ? 0.45 : 0.78);
        }

        const cmd = parseCommandFromAlternatives(alts, {
          wakeWordMode: pttMode ? false : wakeWordEnabled,
          isInterim: !isFinal
        });
        if (!cmd) return;

        // Chống tự nghe lại giọng đọc của app (cho phép lệnh khẩn cấp đi qua ngay)
        const inEchoWindow = appSpeaking || (Date.now() - lastSpeechEndAt < 450);
        if (inEchoWindow && !cmd.urgent) return;

        dispatchMatchedCommand(cmd);
      };

      rec.onerror = (ev) => {
        const code = ev && ev.error ? ev.error : 'unknown';
        if (code === 'no-speech') {
          // Im lặng bình thường — không tính là lỗi
          return;
        }
        if (code === 'not-allowed' || code === 'service-not-allowed') {
          stop();
          if (typeof callbacks.onError === 'function') callbacks.onError('permission');
          return;
        }
        errCount++;
        if (errCount >= 4) {
          stop();
          if (typeof callbacks.onError === 'function') callbacks.onError('repeated');
        }
      };

      rec.onend = () => {
        if (pttMode) {
          active = false;
          stopVuMeter();
          if (typeof callbacks.onStateChange === 'function') callbacks.onStateChange(false, true);
          return;
        }
        if (active && errCount < 4) {
          const backoff = errCount === 0 ? 450 : Math.min(3000, 500 * Math.pow(2, errCount));
          scheduleRestart(backoff);
        }
      };

      rec.start();
      active = true;
      if (typeof callbacks.onLevel === 'function') {
        const isMobileUa = typeof navigator !== 'undefined' && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
        if (!isMobileUa) {
          startVuMeter(callbacks.onLevel);
        } else {
          callbacks.onLevel(0.35);
        }
      }
      if (typeof callbacks.onStateChange === 'function') callbacks.onStateChange(true, pttMode);
      return true;
    } catch (e) {
      stop();
      if (typeof callbacks.onError === 'function') callbacks.onError('start-failed');
      return false;
    }
  }

  function stop() {
    active = false;
    pttMode = false;
    if (restartTimer) { clearTimeout(restartTimer); restartTimer = null; }
    if (rec) {
      try { rec.onend = null; rec.onerror = null; rec.stop(); } catch (e) {}
      rec = null;
    }
    stopVuMeter();
    if (typeof callbacks.onStateChange === 'function') callbacks.onStateChange(false, false);
  }

  function setWakeWordMode(enabled) {
    wakeWordEnabled = !!enabled;
  }

  // --- MEDIA RECORDER: GHI CHÚ GIỌNG NÓI KHI NẤU (TỐI ĐA 30 GIÂY) ---
  let mediaRec = null;
  let recStream = null;
  let recChunks = [];
  let recStartAt = 0;
  let recMaxTimer = null;
  let recTickTimer = null;
  let recActive = false;
  let recStarting = false;
  let recAbortRequested = false;

  function cleanupVoiceNoteResources() {
    recActive = false;
    recStarting = false;
    recAbortRequested = false;
    if (recMaxTimer) { clearTimeout(recMaxTimer); recMaxTimer = null; }
    if (recTickTimer) { clearInterval(recTickTimer); recTickTimer = null; }
    if (recStream) {
      try { recStream.getTracks().forEach((t) => t.stop()); } catch (e) {}
      recStream = null;
    }
    mediaRec = null;
  }

  function pickRecordingMimeType() {
    if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') return '';
    const candidates = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm', 'audio/ogg;codecs=opus'];
    for (let i = 0; i < candidates.length; i++) {
      if (MediaRecorder.isTypeSupported(candidates[i])) return candidates[i];
    }
    return '';
  }

  async function startVoiceNote(opts) {
    if (recActive || recStarting) return false;
    if (typeof MediaRecorder === 'undefined' || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      if (opts && typeof opts.onError === 'function') opts.onError('unsupported');
      return false;
    }
    const maxSec = Math.max(5, Math.min(60, Number(opts && opts.maxSeconds) || 30));
    recStarting = true;
    recAbortRequested = false;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
      });
      if (recAbortRequested) {
        try { stream.getTracks().forEach((t) => t.stop()); } catch (e) {}
        recStarting = false;
        recAbortRequested = false;
        return false;
      }
      recStream = stream;
      const mimeType = pickRecordingMimeType();
      mediaRec = mimeType ? new MediaRecorder(recStream, { mimeType }) : new MediaRecorder(recStream);
      recChunks = [];
      recStartAt = Date.now();
      recStarting = false;
      recActive = true;

      mediaRec.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) recChunks.push(ev.data);
      };

      mediaRec.onerror = () => {
        recChunks = [];
        cleanupVoiceNoteResources();
        if (opts && typeof opts.onError === 'function') opts.onError('record-error');
      };

      mediaRec.onstop = () => {
        const durationSec = Math.max(1, Math.round((Date.now() - recStartAt) / 1000));
        const finalMime = (mediaRec && mediaRec.mimeType) || mimeType || 'audio/webm';
        const blob = new Blob(recChunks, { type: finalMime });
        recChunks = [];
        cleanupVoiceNoteResources();
        if (opts && typeof opts.onComplete === 'function') {
          opts.onComplete({ blob, mimeType: finalMime, durationSec });
        }
      };

      mediaRec.start();
      if (opts && typeof opts.onTick === 'function') {
        opts.onTick(0, maxSec);
        recTickTimer = setInterval(() => {
          const elapsed = Math.min(maxSec, Math.floor((Date.now() - recStartAt) / 1000));
          opts.onTick(elapsed, maxSec);
        }, 500);
      }
      recMaxTimer = setTimeout(() => stopVoiceNote(), maxSec * 1000);
      return true;
    } catch (e) {
      recChunks = [];
      cleanupVoiceNoteResources();
      if (opts && typeof opts.onError === 'function') opts.onError('permission');
      return false;
    }
  }

  function stopVoiceNote() {
    if (recStarting) {
      recAbortRequested = true;
      return;
    }
    if (!recActive || !mediaRec) return;
    try { mediaRec.stop(); } catch (e) { cleanupVoiceNoteResources(); }
  }

  root.BepVoice = {
    normalizeTranscript,
    parseStepNumber,
    parseCommandFromAlternatives,
    start,
    stop,
    setWakeWordMode,
    isActive: () => active,
    isPushToTalk: () => pttMode,
    startVoiceNote,
    stopVoiceNote,
    isRecordingNote: () => recActive
  };
})(typeof window !== 'undefined' ? window : globalThis);
