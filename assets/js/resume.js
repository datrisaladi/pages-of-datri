/* Resume page: print button. The "Download PDF" link points at a pre-built PDF. */
(function () {
  "use strict";
  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-print]")) window.print();
  });
})();
