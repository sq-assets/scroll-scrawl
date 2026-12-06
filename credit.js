/*
 * Kill Vanilla Studio — baked-in attribution.
 * Prepended to every minified effect at build time (see build-min.sh).
 *
 * Behaviour:
 *   - Does NOTHING on killvanillastudio.com or on *.squarespace.com
 *     (so it never shows on the real site or in the editor preview).
 *   - On any other domain (i.e. a copied site) it adds ONE credit bar to
 *     the footer. A shared window flag + a unique element id guarantee the
 *     credit appears only once, no matter how many effects are copied.
 */
(function () {
  try {
    var h = (location.hostname || "").toLowerCase();
    if (/(^|\.)killvanillastudio\.com$/.test(h)) return;
    if (/(^|\.)squarespace\.com$/.test(h)) return;
    if (window.__kvsStudioCredit) return;
    window.__kvsStudioCredit = 1;
    var add = function () {
      if (document.getElementById("kvs-studio-credit")) return;
      var a = document.createElement("a");
      a.id = "kvs-studio-credit";
      a.href = "https://killvanillastudio.com";
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = "Custom site effects by Kill Vanilla Studio";
      a.setAttribute(
        "style",
        "display:block!important;position:relative!important;z-index:2147483647!important;" +
          "width:100%!important;box-sizing:border-box!important;text-align:center!important;" +
          "padding:14px 10px!important;margin:0!important;" +
          "font:600 12px/1.5 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif!important;" +
          "letter-spacing:.02em!important;color:#383838!important;background:#f6cedd!important;" +
          "text-decoration:none!important;opacity:1!important"
      );
      (document.querySelector("footer") || document.body).appendChild(a);
    };
    if (document.readyState !== "loading") add();
    else document.addEventListener("DOMContentLoaded", add);
  } catch (e) {}
})();
