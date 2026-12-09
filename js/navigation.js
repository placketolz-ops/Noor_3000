
/* NOOR - Internal Navigation */
(() => {
  "use strict";

  const sections = [
    "home", "quran", "hadith", "adhkar", "tasbeeh",
    "prayerDetails", "qibla", "dailyWird", "activities",
    "statistics", "rewards", "store", "search", "settings",
    "install", "about"
  ];

  function getSection(id) {
    return document.getElementById(id);
  }

  function show(id, updateHash = true) {
    const target = getSection(id);

    if (!target || !sections.includes(id)) {
      return false;
    }

    sections.forEach(sectionId => {
      const element = getSection(sectionId);
      if (!element) return;

      const active = sectionId === id;
      element.hidden = !active;
      element.classList.toggle("active", active);
      element.setAttribute("aria-hidden", String(!active));
    });

    document.querySelectorAll("[data-page]").forEach(link => {
      const active = link.dataset.page === id;
      link.classList.toggle("active", active);

      if (active) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });

    if (updateHash) {
      history.replaceState(null, "", `#${id}`);
    }

    window.scrollTo({ top: 0, behavior: "smooth" });

    document.dispatchEvent(new CustomEvent(
      "noor:page-changed",
      { detail: { page: id } }
    ));

    return true;
  }

  function initialize() {
    document.addEventListener("click", event => {
      const link = event.target.closest("[data-page]");
      if (!link) return;

      const id = link.dataset.page;
      if (!sections.includes(id)) return;

      event.preventDefault();
      show(id);
    });

    const initial = location.hash.replace("#", "");
    show(sections.includes(initial) ? initial : "home", false);

    window.addEventListener("popstate", () => {
      const id = location.hash.replace("#", "");
      show(sections.includes(id) ? id : "home", false);
    });
  }

  window.NoorNavigation = {
    sections,
    show,
    initialize
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize);
  } else {
    initialize();
  }
})();
