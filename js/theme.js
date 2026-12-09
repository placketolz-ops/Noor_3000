
/* NOOR - Theme Controller */
(() => {
  "use strict";

  const settings = window.NoorSettings;

  function setTheme(theme) {
    if (!["dark", "light"].includes(theme)) return;

    document.documentElement.dataset.theme = theme;
    settings?.save({ theme });

    document.querySelectorAll("[data-theme-toggle]").forEach(button => {
      button.setAttribute(
        "aria-label",
        theme === "dark" ? "تفعيل الوضع النهاري" : "تفعيل الوضع الليلي"
      );

      button.textContent = theme === "dark" ? "☀️" : "🌙";
    });

    document.dispatchEvent(new CustomEvent(
      "noor:theme-changed",
      { detail: { theme } }
    ));
  }

  function toggle() {
    const current = document.documentElement.dataset.theme || "dark";
    setTheme(current === "dark" ? "light" : "dark");
  }

  function initialize() {
    const current = settings?.get("theme") || "dark";
    setTheme(current);

    document.querySelectorAll("[data-theme-toggle]").forEach(button => {
      button.addEventListener("click", toggle);
    });
  }

  window.NoorTheme = {
    setTheme,
    toggle,
    initialize
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize);
  } else {
    initialize();
  }
})();
