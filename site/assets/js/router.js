/* Single same-document routing layer: Navigation API where available,
   History API fallback everywhere else. External links and downloads are
   never intercepted. */
export function createRouter({ onApply }) {
  const navApi = typeof window.navigation !== "undefined" ? window.navigation : null;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let busy = false;

  function isInternalUrl(input) {
    let url;
    try {
      url = new URL(input, window.location.href);
    } catch (error) {
      return false;
    }
    if (url.origin !== window.location.origin) return false;
    const path = url.pathname;
    return path.endsWith("/") || path.endsWith("/index.html") || path === "/";
  }

  async function fetchDocument(url) {
    const response = await fetch(url.href, { credentials: "same-origin" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const text = await response.text();
    return new DOMParser().parseFromString(text, "text/html");
  }

  async function applyDocument(newDoc, targetUrl) {
    const run = () => onApply(newDoc, targetUrl);
    if (typeof document.startViewTransition === "function" && !reduceMotion.matches) {
      let transition;
      try {
        transition = document.startViewTransition(run);
      } catch (error) {
        run();
        return;
      }
      if (transition && transition.finished && typeof transition.finished.then === "function") {
        await transition.finished.catch(() => {});
      }
    } else {
      run();
    }
  }

  async function loadInto(targetUrl, { push }) {
    if (busy) return;
    busy = true;
    try {
      const url = new URL(targetUrl, window.location.href);
      const newDoc = await fetchDocument(url);
      if (push) window.history.pushState({ internal: true }, "", url.href);
      await applyDocument(newDoc, url);
    } catch (error) {
      window.location.href = new URL(targetUrl, window.location.href).href;
    } finally {
      busy = false;
    }
  }

  let navigateImpl;
  if (navApi && typeof navApi.addEventListener === "function") {
    navApi.addEventListener("navigate", (event) => {
      if (!event.canIntercept || event.hashChange || event.formData || event.downloadRequest) return;
      let url;
      try {
        url = new URL(event.destination.url);
      } catch (error) {
        return;
      }
      if (!isInternalUrl(url)) return;
      /* history.replaceState (filter query updates) fires a navigate event with
         navigationType "replace" and canIntercept. The page has already updated
         its URL and state synchronously, so intercepting would refetch the
         document and replace <body>, losing focus, the open panel/sheet and the
         toast. Let the browser finish the same-document replace untouched. */
      if (event.navigationType === "replace" && url.pathname === window.location.pathname) return;
      event.intercept({
        handler: async () => {
          try {
            const newDoc = await fetchDocument(url);
            await applyDocument(newDoc, url);
          } catch (error) {
            window.location.href = url.href;
          }
        },
      });
    });
    navigateImpl = (href) => {
      let url;
      try {
        url = new URL(href, window.location.href);
      } catch (error) {
        return;
      }
      if (!isInternalUrl(url)) {
        window.location.href = url.href;
        return;
      }
      navApi.navigate(url.href);
    };
  } else {
    document.addEventListener("click", (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = event.target && event.target.closest ? event.target.closest("a[href]") : null;
      if (!anchor || !anchor.hasAttribute("data-internal")) return;
      if (anchor.hasAttribute("download")) return;
      const url = new URL(anchor.href, window.location.href);
      if (!isInternalUrl(url)) return;
      event.preventDefault();
      loadInto(url, { push: true });
    });
    window.addEventListener("popstate", () => {
      loadInto(window.location.href, { push: false });
    });
    navigateImpl = (href) => loadInto(href, { push: true });
  }

  return {
    start() {},
    navigate: navigateImpl,
    isInternal: isInternalUrl,
  };
}
