
/* NOOR - API Manager */
(() => {
  "use strict";

  const DEFAULT_TIMEOUT = 15000;

  async function request(url, options = {}) {
    const controller = new AbortController();
    const timeout = setTimeout(
      () => controller.abort(),
      options.timeout || DEFAULT_TIMEOUT
    );

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
        headers: {
          Accept: "application/json",
          ...options.headers
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
      }

      return await response.json();
    } finally {
      clearTimeout(timeout);
    }
  }

  async function get(url, options = {}) {
    return request(url, {
      method: "GET",
      ...options
    });
  }

  async function post(url, data, options = {}) {
    return request(url, {
      method: "POST",
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers
      },
      body: JSON.stringify(data)
    });
  }

  function isOnline() {
    return navigator.onLine;
  }

  window.addEventListener("online", () => {
    document.dispatchEvent(new Event("noor:online"));
  });

  window.addEventListener("offline", () => {
    document.dispatchEvent(new Event("noor:offline"));
  });

  window.NoorAPI = {
    request,
    get,
    post,
    isOnline
  };
})();
