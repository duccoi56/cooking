// Bếp 1 Nồi v16.0.0 — Bộ tiền xử lý văn bản cho Giọng đọc (TTS Speech Normalizer)
(function (root) {
  'use strict';

  function stripHtmlSafe(htmlStr) {
    const raw = String(htmlStr || '');
    if (!raw) return '';
    if (typeof document !== 'undefined' && document.createElement) {
      const tmp = document.createElement('div');
      tmp.innerHTML = raw;
      return (tmp.textContent || tmp.innerText || '').replace(/\s+/g, ' ').trim();
    }
    return raw.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function normalizeForSpeech(rawText) {
    let text = stripHtmlSafe(rawText);
    if (!text) return '';

    // 1. Gỡ ký tự trang trí/emoji không cần đọc (Unicode-safe, không làm vỡ surrogate pairs)
    text = text.replace(/(?:[•·✓✔✕✖★☆→←↑↓⏰]|⏱️?|⚠️?|🔥|💡|🍲|🍳|🥘)/gu, ' ');

    // 2. Khoảng số (range): 1–2, 2-3, 180–200°C, 1000–1200W (không dùng lookbehind để an toàn Safari < 16.4)
    text = text.replace(/(\d+(?:[.,]\d+)?)\s*[–—-]\s*(\d+(?:[.,]\d+)?)/g, '$1 đến $2');

    // 3. Hỗn số & phân số nấu ăn phổ biến
    text = text
      .replace(/(\d+)\s+1\/2(?=[\s.,;:)]|$)/g, '$1 rưỡi')
      .replace(/(^|[\s(])1\/2(?=[\s.,;:)]|$)/g, '$1một phần hai')
      .replace(/(^|[\s(])1\/3(?=[\s.,;:)]|$)/g, '$1một phần ba')
      .replace(/(^|[\s(])2\/3(?=[\s.,;:)]|$)/g, '$1hai phần ba')
      .replace(/(^|[\s(])1\/4(?=[\s.,;:)]|$)/g, '$1một phần tư')
      .replace(/(^|[\s(])3\/4(?=[\s.,;:)]|$)/g, '$1ba phần tư')
      .replace(/(^|[\s(])1\/5(?=[\s.,;:)]|$)/g, '$1một phần năm');

    // 4. Bỏ dấu chấm ngăn hàng nghìn (35.000đ -> 35000đ, 1.200.000đ -> 1200000đ) trước khi xử lý số thập phân
    while (/(\d)\.(\d{3})(?=$|[^\d])/.test(text)) {
      text = text.replace(/(\d)\.(\d{3})(?=$|[^\d])/g, '$1$2');
    }
    text = text.replace(/(\d+)[.,](\d{1,2})(?=$|[^\d])/g, '$1 phẩy $2');

    // 5. Nhiệt độ & Công suất bếp từ (dùng ranh giới Unicode-safe thay cho \b)
    text = text
      .replace(/(\d+)\s*°\s*C(?=$|[\s.,;:!?)/])/gi, '$1 độ C')
      .replace(/(\d+)\s*°\s*F(?=$|[\s.,;:!?)/])/gi, '$1 độ F')
      .replace(/(\d+)\s*kW(?=$|[\s.,;:!?)/])/gi, '$1 ki-lô-oát')
      .replace(/(\d+)\s*W(?=$|[\s.,;:!?)/])/gi, '$1 oát');

    // 6. Đơn vị khối lượng, thể tích & thời gian đi sau số (ranh giới Unicode-safe tránh dính từ có dấu như "phẩy", "giờ", "lát")
    text = text
      .replace(/(\d+|rưỡi|hai|ba|tư|năm)\s*kg(?=$|[\s.,;:!?)/])/gi, '$1 ki-lô-gam')
      .replace(/(\d+|rưỡi|hai|ba|tư|năm)\s*(?:gr|g)(?=$|[\s.,;:!?)/])/gi, '$1 gam')
      .replace(/(\d+|rưỡi|hai|ba|tư|năm)\s*ml(?=$|[\s.,;:!?)/])/gi, '$1 mi-li-lít')
      .replace(/(\d+|rưỡi|hai|ba|tư|năm)\s*l(?=$|[\s.,;:!?)/])/gi, '$1 lít')
      .replace(/(\d+|rưỡi|hai|ba|tư|năm)\s*(?:tbsp|mc)(?=$|[\s.,;:!?)/])/gi, '$1 muỗng canh')
      .replace(/(\d+|rưỡi|hai|ba|tư|năm)\s*(?:tsp|mcf)(?=$|[\s.,;:!?)/])/gi, '$1 muỗng cà phê')
      .replace(/(\d+)\s*(?:ph|p)(?=$|[\s.,;:!?)/])/gi, '$1 phút')
      .replace(/(\d+)\s*s(?=$|[\s.,;:!?)/])/gi, '$1 giây');

    // 7. Ký hiệu ước lượng / phép tính
    text = text
      .replace(/~\s*(\d)/g, 'khoảng $1')
      .replace(/(\d)\s*[×x]\s*(\d)/gi, '$1 nhân $2')
      .replace(/\s*\+\s*/g, ' cộng ')
      .replace(/(\d+)\s*%/g, '$1 phần trăm');

    // 8. Làm gọn dấu câu & khoảng trắng
    text = text
      .replace(/\(\s*\)/g, '')
      .replace(/\s+([.,;:!?])/g, '$1')
      .replace(/([.,;:!?]){2,}/g, '$1')
      .replace(/\s+/g, ' ')
      .trim();

    return text;
  }

  function splitIntoChunks(text, maxLen) {
    const limit = Math.max(40, Number(maxLen) || 140);
    const cleaned = String(text || '').replace(/\s+/g, ' ').trim();
    if (!cleaned) return [];
    if (cleaned.length <= limit) return [cleaned];

    // Tách câu không dùng RegExp lookbehind (an toàn 100% trên Safari < 16.4)
    const sentences = (cleaned.match(/[^.!?;:\n]+[.!?;:\n]*/g) || [])
      .map((s) => s.trim())
      .filter(Boolean);
    const rawParts = sentences.length > 0 ? sentences : [cleaned];
    const chunks = [];
    let current = '';

    for (const part of rawParts) {
      if (part.length <= limit) {
        if (current && (current.length + 1 + part.length) <= limit) {
          current += ' ' + part;
        } else {
          if (current) chunks.push(current);
          current = part;
        }
      } else {
        if (current) {
          chunks.push(current);
          current = '';
        }
        // Tách tiếp câu quá dài theo dấu phẩy hoặc khoảng trắng
        const subParts = part.split(/,\s*/);
        let subCur = '';
        for (const sp of subParts) {
          const piece = sp.trim();
          if (!piece) continue;
          if (piece.length > limit) {
            if (subCur) { chunks.push(subCur); subCur = ''; }
            const words = piece.split(/\s+/);
            let wCur = '';
            for (const w of words) {
              if (wCur && (wCur.length + 1 + w.length) > limit) {
                chunks.push(wCur);
                wCur = w;
              } else {
                wCur = wCur ? (wCur + ' ' + w) : w;
              }
            }
            if (wCur) chunks.push(wCur);
          } else if (subCur && (subCur.length + 2 + piece.length) <= limit) {
            subCur += ', ' + piece;
          } else {
            if (subCur) chunks.push(subCur);
            subCur = piece;
          }
        }
        if (subCur) chunks.push(subCur);
      }
    }
    if (current) chunks.push(current);
    return chunks;
  }

  root.BepSpeechNormalizer = {
    stripHtmlSafe,
    normalizeForSpeech,
    splitIntoChunks
  };
})(typeof window !== 'undefined' ? window : globalThis);
