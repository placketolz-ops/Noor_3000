
/* NOOR - Settings Manager */
(() => {
  "use strict";

  const defaults = {
    theme: "dark",
    language: "ar",
    fontSize: 17,
    notifications: true,
    prayerNotifications: true,
    adhanEnabled: true,
    vibration: true,
    sound: true,
    city: "القاهرة",
    country: "مصر",
    calculationMethod: 5,
    asrMethod: 0,
    autoLocation: false,
    dailyGoal: 100,
    animations: true
  };

  const storage = window.NoorStorage;
  const utils = window.NoorUtils;

  let settings = {
    ...defaults,
    ...(storage?.getSettings?.() || {})
  };

  function getAll() {
    return { ...settings };
  }

  function get(key) {
    return settings[key];
  }

  function save(changes) {
    settings = { ...settings, ...changes };

    storage?.saveSettings?.(settings);

    document.dispatchEvent(new CustomEvent(
      "noor:settings-changed",
      { detail: getAll() }
    ));

    return getAll();
  }

  function reset() {
    settings = { ...defaults };
    storage?.saveSettings?.(settings);
    applySettings();
    return getAll();
  }

  function applySettings() {
    document.documentElement.dataset.theme = settings.theme;
    document.documentElement.style.fontSize =
      `${utils?.clamp?.(settings.fontSize, 12, 28) || 17}px`;

    document.documentElement.lang = settings.language;
    document.documentElement.dir =
      settings.language === "ar" ? "rtl" : "ltr";

    document.body.classList.toggle(
      "no-animations",
      !settings.animations
    );
  }

  function bindControls() {
    document.querySelectorAll("[data-setting]").forEach(control => {
      const key = control.dataset.setting;
      if (!(key in settings)) return;

      if (control.type === "checkbox") {
        control.checked = Boolean(settings[key]);
      } else {
        control.value = settings[key];
      }

      control.addEventListener("change", () => {
        let value = control.type === "checkbox"
          ? control.checked
          : control.value;

        if (control.type === "number" || control.type === "range") {
          value = Number(value);
        }

        save({ [key]: value });
        applySettings();
      });
    });
  }

  window.NoorSettings = {
    defaults,
    getAll,
    get,
    save,
    reset,
    applySettings
  };

  applySettings();

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindControls);
  } else {
    bindControls();
  }
})();
