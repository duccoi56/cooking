// Bếp 1 Nồi v15.3.9 — IndexedDB High-Capacity Storage Engine
(function () {
  'use strict';
  // V12.0 IndexedDB Storage Engine (high-capacity mirror for custom photos & history)
  const Bep1NoiDB = {
    dbPromise: null,
    open() {
      if (this.dbPromise) return this.dbPromise;
      if (typeof indexedDB === 'undefined') return Promise.resolve(null);
      this.dbPromise = new Promise((resolve) => {
        try {
          const req = indexedDB.open('bep_1_noi_db', 1);
          req.onupgradeneeded = (ev) => {
            const db = ev.target.result;
            if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
          };
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => resolve(null);
        } catch (e) { resolve(null); }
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
        } catch (e) { resolve(false); }
      });
    }
  };
  window.Bep1NoiDB = Bep1NoiDB;
})();
