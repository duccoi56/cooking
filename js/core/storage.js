// Bếp 1 Nồi v16.0.0 — IndexedDB High-Capacity Storage Engine (v2: kv + audio_cache + voice_notes)
(function () {
  'use strict';
  const MAX_AUDIO_CACHE_BYTES = 50 * 1024 * 1024; // 50 MB LRU cap

  const Bep1NoiDB = {
    dbPromise: null,
    open() {
      if (this.dbPromise) return this.dbPromise;
      if (typeof indexedDB === 'undefined') return Promise.resolve(null);
      this.dbPromise = new Promise((resolve) => {
        try {
          const req = indexedDB.open('bep_1_noi_db', 2);
          req.onupgradeneeded = (ev) => {
            const db = ev.target.result;
            if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
            if (!db.objectStoreNames.contains('audio_cache')) db.createObjectStore('audio_cache');
            if (!db.objectStoreNames.contains('voice_notes')) db.createObjectStore('voice_notes');
          };
          req.onsuccess = () => {
            const db = req.result;
            if (db) {
              db.onclose = () => { this.dbPromise = null; };
              db.onversionchange = () => { try { db.close(); } catch (_) {} this.dbPromise = null; };
            }
            resolve(db);
          };
          req.onerror = () => { this.dbPromise = null; resolve(null); };
          req.onblocked = () => { this.dbPromise = null; resolve(null); };
        } catch (e) { this.dbPromise = null; resolve(null); }
      });
      return this.dbPromise;
    },
    async get(key) {
      const db = await this.open();
      if (!db) return null;
      return new Promise((resolve) => {
        try {
          const tx = db.transaction('kv', 'readonly');
          const req = tx.objectStore('kv').get(key);
          req.onsuccess = () => resolve(req.result !== undefined ? req.result : null);
          req.onerror = () => resolve(null);
        } catch (e) { resolve(null); }
      });
    },
    async set(key, val) {
      const db = await this.open();
      if (!db) return false;
      return new Promise((resolve) => {
        try {
          const tx = db.transaction('kv', 'readwrite');
          tx.objectStore('kv').put(val, key);
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
          tx.onabort = () => resolve(false);
        } catch (e) { resolve(false); }
      });
    },
    async getAudio(key) {
      const db = await this.open();
      if (!db || !db.objectStoreNames.contains('audio_cache')) return null;
      return new Promise((resolve) => {
        try {
          const tx = db.transaction('audio_cache', 'readonly');
          const req = tx.objectStore('audio_cache').get(key);
          req.onsuccess = () => {
            const val = req.result !== undefined ? req.result : null;
            if (val && typeof val === 'object') {
              try {
                const wtx = db.transaction('audio_cache', 'readwrite');
                wtx.onerror = () => {};
                wtx.onabort = () => {};
                wtx.objectStore('audio_cache').put({ ...val, lastUsedAt: Date.now() }, key);
              } catch (e) {}
            }
            resolve(val);
          };
          req.onerror = () => resolve(null);
        } catch (e) { resolve(null); }
      });
    },
    async setAudio(key, entry) {
      const db = await this.open();
      if (!db || !db.objectStoreNames.contains('audio_cache')) return false;
      const payload = {
        blob: entry.blob,
        mimeType: entry.mimeType || 'audio/wav',
        size: Number(entry.size) || (entry.blob ? entry.blob.size : 0),
        createdAt: Number(entry.createdAt) || Date.now(),
        lastUsedAt: Date.now()
      };
      const ok = await new Promise((resolve) => {
        try {
          const tx = db.transaction('audio_cache', 'readwrite');
          tx.objectStore('audio_cache').put(payload, key);
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
          tx.onabort = () => resolve(false);
        } catch (e) { resolve(false); }
      });
      if (ok) this.trimAudioCache(MAX_AUDIO_CACHE_BYTES).catch(() => {});
      return ok;
    },
    async trimAudioCache(maxBytes) {
      const db = await this.open();
      if (!db || !db.objectStoreNames.contains('audio_cache')) return;
      const limit = Number(maxBytes) || MAX_AUDIO_CACHE_BYTES;
      const entries = await new Promise((resolve) => {
        const list = [];
        try {
          const tx = db.transaction('audio_cache', 'readonly');
          const req = tx.objectStore('audio_cache').openCursor();
          req.onsuccess = (ev) => {
            const cursor = ev.target.result;
            if (cursor) {
              const v = cursor.value || {};
              list.push({ key: cursor.key, size: Number(v.size) || 0, lastUsedAt: Number(v.lastUsedAt) || Number(v.createdAt) || 0 });
              cursor.continue();
            } else {
              resolve(list);
            }
          };
          req.onerror = () => resolve(list);
        } catch (e) { resolve(list); }
      });
      let total = entries.reduce((sum, e) => sum + e.size, 0);
      if (total <= limit) return;
      entries.sort((a, b) => a.lastUsedAt - b.lastUsedAt);
      const toDelete = [];
      for (const e of entries) {
        if (total <= limit * 0.85) break;
        toDelete.push(e.key);
        total -= e.size;
      }
      if (toDelete.length === 0) return;
      await new Promise((resolve) => {
        try {
          const tx = db.transaction('audio_cache', 'readwrite');
          const store = tx.objectStore('audio_cache');
          toDelete.forEach((k) => store.delete(k));
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
          tx.onabort = () => resolve(false);
        } catch (e) { resolve(false); }
      });
    },
    async getAudioCacheStats() {
      const db = await this.open();
      if (!db || !db.objectStoreNames.contains('audio_cache')) return { count: 0, totalBytes: 0 };
      return new Promise((resolve) => {
        let count = 0;
        let totalBytes = 0;
        try {
          const tx = db.transaction('audio_cache', 'readonly');
          const req = tx.objectStore('audio_cache').openCursor();
          req.onsuccess = (ev) => {
            const cursor = ev.target.result;
            if (cursor) {
              count++;
              totalBytes += Number((cursor.value || {}).size) || 0;
              cursor.continue();
            } else {
              resolve({ count, totalBytes });
            }
          };
          req.onerror = () => resolve({ count, totalBytes });
        } catch (e) { resolve({ count, totalBytes }); }
      });
    },
    async clearAudioCache() {
      const db = await this.open();
      if (!db || !db.objectStoreNames.contains('audio_cache')) return false;
      return new Promise((resolve) => {
        try {
          const tx = db.transaction('audio_cache', 'readwrite');
          tx.objectStore('audio_cache').clear();
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
          tx.onabort = () => resolve(false);
        } catch (e) { resolve(false); }
      });
    },
    async getVoiceNotes(recipeId) {
      const db = await this.open();
      if (!db || !db.objectStoreNames.contains('voice_notes')) return [];
      return new Promise((resolve) => {
        const list = [];
        try {
          const tx = db.transaction('voice_notes', 'readonly');
          const req = tx.objectStore('voice_notes').openCursor();
          req.onsuccess = (ev) => {
            const cursor = ev.target.result;
            if (cursor) {
              const v = cursor.value;
              if (v && (!recipeId || v.recipeId === recipeId)) list.push(v);
              cursor.continue();
            } else {
              list.sort((a, b) => (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0));
              resolve(list);
            }
          };
          req.onerror = () => resolve(list);
        } catch (e) { resolve(list); }
      });
    },
    async addVoiceNote(noteObj) {
      const db = await this.open();
      if (!db || !db.objectStoreNames.contains('voice_notes') || !noteObj || !noteObj.id) return false;
      return new Promise((resolve) => {
        try {
          const tx = db.transaction('voice_notes', 'readwrite');
          tx.objectStore('voice_notes').put(noteObj, noteObj.id);
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
          tx.onabort = () => resolve(false);
        } catch (e) { resolve(false); }
      });
    },
    async deleteVoiceNote(noteId) {
      const db = await this.open();
      if (!db || !db.objectStoreNames.contains('voice_notes') || !noteId) return false;
      return new Promise((resolve) => {
        try {
          const tx = db.transaction('voice_notes', 'readwrite');
          tx.objectStore('voice_notes').delete(noteId);
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
          tx.onabort = () => resolve(false);
        } catch (e) { resolve(false); }
      });
    }
  };
  window.Bep1NoiDB = Bep1NoiDB;
})();
