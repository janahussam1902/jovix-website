/* Page loader. Loaded in <head> without defer so the overlay is up before the first paint,
   then held until the page has loaded. Links that open another page raise it before leaving;
   links that jump to a section (#...) never show it, on this page or on the page they open. */
(function () {
  var root = document.documentElement;
  var KEY = "jx-nav";
  var MIN_FIRST = 1100;
  var MIN_AFTER_NAV = 650;
  var MAX_WAIT = 10000;
  var LEAVE_DELAY = 780;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var started = Date.now();
  var arrival = null;
  try { arrival = sessionStorage.getItem(KEY); sessionStorage.removeItem(KEY); } catch (e) {}
  var cameFromNav = arrival === "1";

  if (arrival !== "section") root.classList.add("jx-ld", "jx-ld-now");
  if (cameFromNav) root.classList.add("jx-ready");

  function hide() {
    root.classList.remove("jx-ld-now", "jx-ld", "jx-ready");
  }

  function hideWhenReady() {
    var min = reduce ? 0 : cameFromNav ? MIN_AFTER_NAV : MIN_FIRST;
    var wait = Math.max(0, min - (Date.now() - started));
    setTimeout(hide, wait);
  }

  if (document.readyState === "complete") hideWhenReady();
  else window.addEventListener("load", hideWhenReady, { once: true });
  setTimeout(hide, MAX_WAIT);

  /* back/forward cache restores the page exactly as it was left, overlay included */
  window.addEventListener("pageshow", function (ev) { if (ev.persisted) hide(); });

  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target && a.target !== "_self") return;
    if (a.hasAttribute("download")) return;
    var url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !/\.html$|\/$/.test(url.pathname)) return;
    if (url.pathname === location.pathname && url.search === location.search) return;
    if (url.hash) { try { sessionStorage.setItem(KEY, "section"); } catch (err) {} return; }
    e.preventDefault();
    try { sessionStorage.setItem(KEY, "1"); } catch (err) {}
    root.classList.remove("jx-ld-now", "jx-ready");
    root.classList.add("jx-ld");
    setTimeout(function () { location.href = url.href; }, reduce ? 0 : LEAVE_DELAY);
  });
})();
