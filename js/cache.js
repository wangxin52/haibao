/**
 * 海报设计大师 - IndexedDB 缓存模块
 * AI生成/搜索结果本地缓存，永不过期（用户手动清理）
 */
var HBCache = (function () {
    var DB_NAME = 'hb_cache';
    var DB_VERSION = 1;
    var STORE_NAME = 'cache';
    var _db = null;
    var _dbAvailable = true;

    function init() {
        if (_db) return Promise.resolve(_db);
        if (!_dbAvailable) return Promise.resolve(null);
        return new Promise(function (resolve) {
            try {
                var request = indexedDB.open(DB_NAME, DB_VERSION);
                request.onupgradeneeded = function (e) {
                    var db = e.target.result;
                    if (!db.objectStoreNames.contains(STORE_NAME)) {
                        db.createObjectStore(STORE_NAME, { keyPath: 'key' });
                    }
                };
                request.onsuccess = function (e) {
                    _db = e.target.result;
                    resolve(_db);
                };
                request.onerror = function () {
                    _dbAvailable = false;
                    resolve(null);
                };
            } catch (ex) {
                _dbAvailable = false;
                resolve(null);
            }
        });
    }

    function get(key) {
        return init().then(function (db) {
            if (!db) return null;
            return new Promise(function (resolve) {
                try {
                    var tx = db.transaction(STORE_NAME, 'readonly');
                    var store = tx.objectStore(STORE_NAME);
                    var req = store.get(key);
                    req.onsuccess = function () {
                        var entry = req.result;
                        resolve(entry ? entry.data : null);
                    };
                    req.onerror = function () { resolve(null); };
                } catch (ex) { resolve(null); }
            });
        });
    }

    function set(key, data, source) {
        return init().then(function (db) {
            if (!db) return;
            return new Promise(function (resolve) {
                try {
                    var tx = db.transaction(STORE_NAME, 'readwrite');
                    var store = tx.objectStore(STORE_NAME);
                    store.put({
                        key: key,
                        data: data,
                        createdAt: Date.now(),
                        source: source || 'unknown'
                    });
                    tx.oncomplete = function () { resolve(); };
                    tx.onerror = function () { resolve(); };
                } catch (ex) { resolve(); }
            });
        });
    }

    function deleteEntry(key) {
        return init().then(function (db) {
            if (!db) return;
            return new Promise(function (resolve) {
                try {
                    var tx = db.transaction(STORE_NAME, 'readwrite');
                    var store = tx.objectStore(STORE_NAME);
                    store.delete(key);
                    tx.oncomplete = function () { resolve(); };
                    tx.onerror = function () { resolve(); };
                } catch (ex) { resolve(); }
            });
        });
    }

    function list() {
        return init().then(function (db) {
            if (!db) return [];
            return new Promise(function (resolve) {
                try {
                    var tx = db.transaction(STORE_NAME, 'readonly');
                    var store = tx.objectStore(STORE_NAME);
                    var req = store.getAll();
                    req.onsuccess = function () { resolve(req.result || []); };
                    req.onerror = function () { resolve([]); };
                } catch (ex) { resolve([]); }
            });
        });
    }

    function clearAll() {
        return init().then(function (db) {
            if (!db) return;
            return new Promise(function (resolve) {
                try {
                    var tx = db.transaction(STORE_NAME, 'readwrite');
                    var store = tx.objectStore(STORE_NAME);
                    store.clear();
                    tx.oncomplete = function () { resolve(); };
                    tx.onerror = function () { resolve(); };
                } catch (ex) { resolve(); }
            });
        });
    }

    function clearBySource(source) {
        return init().then(function (db) {
            if (!db) return;
            return new Promise(function (resolve) {
                try {
                    var tx = db.transaction(STORE_NAME, 'readwrite');
                    var store = tx.objectStore(STORE_NAME);
                    var req = store.openCursor();
                    req.onsuccess = function (e) {
                        var cursor = e.target.result;
                        if (cursor) {
                            if (cursor.value.source === source) {
                                cursor.delete();
                            }
                            cursor.continue();
                        }
                    };
                    tx.oncomplete = function () { resolve(); };
                    tx.onerror = function () { resolve(); };
                } catch (ex) { resolve(); }
            });
        });
    }

    function makeGenKey(text, style, colorChoice) {
        return 'gen_' + text + '_' + (style || '') + '_' + (colorChoice || '');
    }

    function makeSearchKey(keyword) {
        return 'search_' + keyword;
    }

    return {
        init: init,
        get: get,
        set: set,
        delete: deleteEntry,
        list: list,
        clearAll: clearAll,
        clearBySource: clearBySource,
        makeGenKey: makeGenKey,
        makeSearchKey: makeSearchKey
    };
})();
