
/* =====================================================
   NOOR WEBSITE
   FILE: js/storage.js
   Local Storage Management
   ===================================================== */

"use strict";

(function () {
    const STORAGE_PREFIX = "noor_";

    const DEFAULTS = {
        settings: {
            theme: "dark",
            language: "ar",
            notifications: true,
            sound: true,
            fontSize: "medium"
        },

        bookmarks: {
            quran: [],
            hadith: [],
            adhkar: []
        },

        progress: {
            dailyWird: {},
            completedTasks: [],
            totalTasbeeh: 0,
            readingPages: 0,
            coins: 0
        },

        tasbeeh: {
            count: 0,
            selectedDhikr: "سبحان الله",
            customDhikr: []
        },

        lastReading: {
            surah: 1,
            ayah: 1,
            page: 1
        }
    };

    const listeners = new Map();

    function getStorage() {
        try {
            const testKey = STORAGE_PREFIX + "test";
            localStorage.setItem(testKey, "1");
            localStorage.removeItem(testKey);
            return localStorage;
        } catch (error) {
            console.warn("Local storage is unavailable:", error);
            return null;
        }
    }

    function makeKey(key) {
        return STORAGE_PREFIX + String(key);
    }

    function clone(value) {
        return JSON.parse(JSON.stringify(value));
    }

    function get(key, fallback = null) {
        const storage = getStorage();

        if (!storage) {
            return clone(fallback);
        }

        try {
            const saved = storage.getItem(makeKey(key));

            if (saved === null) {
                return clone(fallback);
            }

            return JSON.parse(saved);
        } catch (error) {
            console.warn("Could not read saved data:", key, error);
            return clone(fallback);
        }
    }

    function set(key, value) {
        const storage = getStorage();

        if (!storage) {
            return false;
        }

        try {
            const serialized = JSON.stringify(value);

            storage.setItem(makeKey(key), serialized);

            notify(key, value);

            return true;
        } catch (error) {
            console.error("Could not save data:", key, error);
            return false;
        }
    }

    function remove(key) {
        const storage = getStorage();

        if (!storage) {
            return false;
        }

        try {
            storage.removeItem(makeKey(key));
            notify(key, null);
            return true;
        } catch (error) {
            console.error("Could not remove data:", key, error);
            return false;
        }
    }

    function exists(key) {
        const storage = getStorage();

        if (!storage) {
            return false;
        }

        return storage.getItem(makeKey(key)) !== null;
    }

    function update(key, updater, fallback = {}) {
        const current = get(key, fallback);

        if (typeof updater !== "function") {
            return current;
        }

        const updated = updater(current);

        set(key, updated);

        return updated;
    }

    function getAllKeys() {
        const storage = getStorage();

        if (!storage) {
            return [];
        }

        const keys = [];

        for (let i = 0; i < storage.length; i++) {
            const key = storage.key(i);

            if (key && key.startsWith(STORAGE_PREFIX)) {
                keys.push(key.substring(STORAGE_PREFIX.length));
            }
        }

        return keys;
    }

    function clearAll() {
        const storage = getStorage();

        if (!storage) {
            return false;
        }

        const keys = getAllKeys();

        keys.forEach(function (key) {
            storage.removeItem(makeKey(key));
            notify(key, null);
        });

        return true;
    }

    function notify(key, value) {
        const callbacks = listeners.get(key);

        if (!callbacks) {
            return;
        }

        callbacks.forEach(function (callback) {
            try {
                callback(value);
            } catch (error) {
                console.error("Storage listener error:", error);
            }
        });
    }

    function subscribe(key, callback) {
        if (typeof callback !== "function") {
            return function () {};
        }

        if (!listeners.has(key)) {
            listeners.set(key, new Set());
        }

        listeners.get(key).add(callback);

        return function unsubscribe() {
            const callbacks = listeners.get(key);

            if (!callbacks) {
                return;
            }

            callbacks.delete(callback);

            if (callbacks.size === 0) {
                listeners.delete(key);
            }
        };
    }

    function initializeDefaults() {
        Object.keys(DEFAULTS).forEach(function (key) {
            if (!exists(key)) {
                set(key, DEFAULTS[key]);
            }
        });
    }

    function getSettings() {
        return get("settings", DEFAULTS.settings);
    }

    function saveSettings(settings) {
        return set("settings", settings);
    }

    function getBookmarks(type) {
        const bookmarks = get("bookmarks", DEFAULTS.bookmarks);

        if (!Array.isArray(bookmarks[type])) {
            bookmarks[type] = [];
        }

        return bookmarks[type];
    }

    function addBookmark(type, item) {
        const bookmarks = get("bookmarks", DEFAULTS.bookmarks);

        if (!Array.isArray(bookmarks[type])) {
            bookmarks[type] = [];
        }

        const existsAlready = bookmarks[type].some(function (saved) {
            return JSON.stringify(saved) === JSON.stringify(item);
        });

        if (existsAlready) {
            return false;
        }

        bookmarks[type].push(item);

        return set("bookmarks", bookmarks);
    }

    function removeBookmark(type, identifier) {
        const bookmarks = get("bookmarks", DEFAULTS.bookmarks);

        if (!Array.isArray(bookmarks[type])) {
            return false;
        }

        bookmarks[type] = bookmarks[type].filter(function (item) {
            return item.id !== identifier;
        });

        return set("bookmarks", bookmarks);
    }

    function saveLastReading(surah, ayah, page) {
        return set("lastReading", {
            surah: Number(surah) || 1,
            ayah: Number(ayah) || 1,
            page: Number(page) || 1,
            updatedAt: new Date().toISOString()
        });
    }

    function getLastReading() {
        return get("lastReading", DEFAULTS.lastReading);
    }

    function getTasbeeh() {
        return get("tasbeeh", DEFAULTS.tasbeeh);
    }

    function saveTasbeeh(data) {
        return set("tasbeeh", data);
    }

    function incrementTasbeeh(amount = 1) {
        const data = getTasbeeh();

        data.count = Math.max(
            0,
            Number(data.count || 0) + Number(amount || 1)
        );

        const progress = get("progress", DEFAULTS.progress);

        progress.totalTasbeeh =
            Number(progress.totalTasbeeh || 0) +
            Number(amount || 1);

        saveTasbeeh(data);
        set("progress", progress);

        return data.count;
    }

    function getProgress() {
        return get("progress", DEFAULTS.progress);
    }

    function saveProgress(progress) {
        return set("progress", progress);
    }

    function getCoins() {
        const progress = getProgress();
        return Number(progress.coins || 0);
    }

    function addCoins(amount) {
        amount = Math.max(0, Number(amount) || 0);

        const progress = getProgress();

        progress.coins = Number(progress.coins || 0) + amount;

        saveProgress(progress);

        return progress.coins;
    }

    function spendCoins(amount) {
        amount = Math.max(0, Number(amount) || 0);

        const progress = getProgress();
        const balance = Number(progress.coins || 0);

        if (balance < amount) {
            return false;
        }

        progress.coins = balance - amount;

        saveProgress(progress);

        return true;
    }

    function getDailyWird(date) {
        const key = date || new Date().toISOString().slice(0, 10);

        const allWird = get(
            "dailyWird",
            {}
        );

        return allWird[key] || [];
    }

    function saveDailyWird(tasks, date) {
        const key = date || new Date().toISOString().slice(0, 10);

        const allWird = get("dailyWird", {});

        allWird[key] = tasks;

        return set("dailyWird", allWird);
    }

    function getStorageInfo() {
        return {
            available: Boolean(getStorage()),
            keysCount: getAllKeys().length,
            keys: getAllKeys()
        };
    }

    const NoorStorage = {
        defaults: clone(DEFAULTS),

        get,
        set,
        remove,
        exists,
        update,
        getAllKeys,
        clearAll,

        subscribe,

        initializeDefaults,

        getSettings,
        saveSettings,

        getBookmarks,
        addBookmark,
        removeBookmark,

        saveLastReading,
        getLastReading,

        getTasbeeh,
        saveTasbeeh,
        incrementTasbeeh,

        getProgress,
        saveProgress,

        getCoins,
        addCoins,
        spendCoins,

        getDailyWird,
        saveDailyWird,

        getStorageInfo
    };

    window.NoorStorage = NoorStorage;

    initializeDefaults();

    document.dispatchEvent(
        new CustomEvent("noor:storage-ready")
    );

})();
