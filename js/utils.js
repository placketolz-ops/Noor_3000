
/* ==========================================
   NOOR WEBSITE
   FILE: js/utils.js
   General Utilities
   ========================================== */

"use strict";

(function () {

    const NoorUtils = {

        // Select one element
        $(selector, parent = document) {
            return parent.querySelector(selector);
        },

        // Select multiple elements
        $$(selector, parent = document) {
            return Array.from(parent.querySelectorAll(selector));
        },

        // Create an HTML element safely
        createElement(tag, options = {}) {
            const element = document.createElement(tag);

            if (options.className) {
                element.className = options.className;
            }

            if (options.text !== undefined) {
                element.textContent = options.text;
            }

            if (options.id) {
                element.id = options.id;
            }

            if (options.attributes) {
                Object.entries(options.attributes).forEach(
                    ([key, value]) => {
                        element.setAttribute(key, value);
                    }
                );
            }

            return element;
        },

        // Wait for a specified duration
        wait(milliseconds = 300) {
            return new Promise(resolve => {
                setTimeout(resolve, milliseconds);
            });
        },

        // Format numbers using Arabic numerals
        formatNumber(number) {
            return new Intl.NumberFormat("ar-EG").format(
                Number(number) || 0
            );
        },

        // Format date
        formatDate(date = new Date()) {
            return new Intl.DateTimeFormat("ar-EG", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric"
            }).format(new Date(date));
        },

        // Format time
        formatTime(date = new Date()) {
            return new Intl.DateTimeFormat("ar-EG", {
                hour: "2-digit",
                minute: "2-digit"
            }).format(new Date(date));
        },

        // Get Hijri date
        getHijriDate(date = new Date()) {
            try {
                return new Intl.DateTimeFormat("ar-SA-u-ca-islamic", {
                    day: "numeric",
                    month: "long",
                    year: "numeric"
                }).format(new Date(date));
            } catch (error) {
                return "التاريخ الهجري غير متاح";
            }
        },

        // Convert seconds to readable time
        formatDuration(seconds) {
            seconds = Math.max(0, Number(seconds) || 0);

            const hours = Math.floor(seconds / 3600);
            const minutes = Math.floor((seconds % 3600) / 60);
            const remainingSeconds = Math.floor(seconds % 60);

            return [
                String(hours).padStart(2, "0"),
                String(minutes).padStart(2, "0"),
                String(remainingSeconds).padStart(2, "0")
            ].join(":");
        },

        // Clamp a number between two values
        clamp(value, min, max) {
            return Math.min(
                Math.max(Number(value) || 0, min),
                max
            );
        },

        // Generate a unique identifier
        generateId(prefix = "noor") {
            return prefix + "_" +
                Date.now().toString(36) + "_" +
                Math.random().toString(36).slice(2, 9);
        },

        // Escape HTML text
        escapeHTML(value) {
            const element = document.createElement("div");
            element.textContent = String(value ?? "");
            return element.innerHTML;
        },

        // Check if a value is empty
        isEmpty(value) {
            return (
                value === null ||
                value === undefined ||
                String(value).trim() === ""
            );
        },

        // Safely parse JSON
        parseJSON(value, fallback = null) {
            try {
                return JSON.parse(value);
            } catch (error) {
                return fallback;
            }
        },

        // Copy text to clipboard
        async copyText(text) {
            try {
                await navigator.clipboard.writeText(String(text));
                return true;
            } catch (error) {
                const textarea = document.createElement("textarea");

                textarea.value = String(text);
                textarea.style.position = "fixed";
                textarea.style.opacity = "0";

                document.body.appendChild(textarea);
                textarea.select();

                let success = false;

                try {
                    success = document.execCommand("copy");
                } catch (copyError) {
                    success = false;
                }

                textarea.remove();

                return success;
            }
        },

        // Download text as a file
        downloadText(filename, content, type = "text/plain") {
            const blob = new Blob([content], { type });
            const url = URL.createObjectURL(blob);

            const link = document.createElement("a");

            link.href = url;
            link.download = filename;

            document.body.appendChild(link);
            link.click();
            link.remove();

            URL.revokeObjectURL(url);
        },

        // Debounce function
        debounce(callback, delay = 300) {
            let timer;

            return function (...args) {
                clearTimeout(timer);

                timer = setTimeout(() => {
                    callback.apply(this, args);
                }, delay);
            };
        },

        // Throttle function
        throttle(callback, delay = 300) {
            let waiting = false;

            return function (...args) {
                if (waiting) return;

                callback.apply(this, args);

                waiting = true;

                setTimeout(() => {
                    waiting = false;
                }, delay);
            };
        },

        // Random item from array
        randomItem(items = []) {
            if (!Array.isArray(items) || !items.length) {
                return null;
            }

            return items[
                Math.floor(Math.random() * items.length)
            ];
        },

        // Check network status
        isOnline() {
            return navigator.onLine;
        },

        // Listen to network changes
        onNetworkChange(callback) {
            window.addEventListener("online", () => {
                callback(true);
            });

            window.addEventListener("offline", () => {
                callback(false);
            });
        },

        // Smooth scroll to an element
        scrollTo(selector, behavior = "smooth") {
            const element = document.querySelector(selector);

            if (!element) return false;

            element.scrollIntoView({
                behavior,
                block: "start"
            });

            return true;
        },

        // Show or hide an element
        toggle(selector, force) {
            const element = document.querySelector(selector);

            if (!element) return false;

            if (typeof force === "boolean") {
                element.classList.toggle("hidden", !force);
            } else {
                element.classList.toggle("hidden");
            }

            return true;
        },

        // Get current local date key
        getTodayKey() {
            const date = new Date();

            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, "0");
            const day = String(date.getDate()).padStart(2, "0");

            return `${year}-${month}-${day}`;
        },

        // Validate a positive number
        positiveNumber(value, fallback = 0) {
            const number = Number(value);

            if (!Number.isFinite(number) || number < 0) {
                return fallback;
            }

            return number;
        },

        // Wait until DOM is ready
        domReady(callback) {
            if (document.readyState === "loading") {
                document.addEventListener(
                    "DOMContentLoaded",
                    callback,
                    { once: true }
                );
            } else {
                callback();
            }
        }

    };

    window.NoorUtils = NoorUtils;

    document.dispatchEvent(
        new CustomEvent("noor:utils-ready")
    );

})();
