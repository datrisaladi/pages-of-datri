/* Resume page: print button, and "Copy link" for the shareable PDF.
   The PDF at the site root (/resume.pdf) is the original resume, copied as-is,
   so the link to share is simply <your-domain>/resume.pdf.
   tools/update-resume.ps1 swaps in a newer one. */
(function () {
  "use strict";

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    // fallback for plain http (e.g. some local previews)
    return new Promise(function (resolve, reject) {
      var t = document.createElement("textarea");
      t.value = text;
      t.setAttribute("readonly", "");
      t.style.position = "fixed";
      t.style.opacity = "0";
      document.body.appendChild(t);
      t.select();
      var ok = document.execCommand("copy");
      document.body.removeChild(t);
      if (ok) resolve();
      else reject(new Error("copy failed"));
    });
  }

  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-print]")) {
      window.print();
      return;
    }
    var btn = e.target.closest("[data-copy-link]");
    if (!btn) return;
    var url = new URL(btn.getAttribute("data-copy-link"), location.href).href;
    var label = btn.querySelector("[data-copy-label]");
    copyText(url).then(
      function () {
        if (label) label.textContent = "Link copied";
        btn.setAttribute("aria-label", "Link copied: " + url);
        setTimeout(function () {
          if (label) label.textContent = "Copy link";
          btn.removeAttribute("aria-label");
        }, 2200);
      },
      function () {
        window.prompt("Copy this link:", url);
      }
    );
  });
})();
