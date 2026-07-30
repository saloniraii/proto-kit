/**
 * Shows "Unsaved changes" in step footers when fields inside #body-content change.
 * Only footers with [data-action-footer-track-unsaved] are wired.
 */
(function () {
  function wireFooter(footer) {
    var layout = footer.closest(".layout-container");
    var body = layout && layout.querySelector("#body-content");
    var unsaved = footer.querySelector("[data-action-footer-unsaved]");
    if (!body || !unsaved) return;

    function showUnsaved() {
      if (!unsaved.hasAttribute("hidden")) return;
      unsaved.removeAttribute("hidden");
      unsaved.setAttribute("aria-hidden", "false");
    }

    body.addEventListener(
      "input",
      function (e) {
        if (!body.contains(e.target)) return;
        showUnsaved();
      },
      true
    );

    body.addEventListener(
      "change",
      function (e) {
        if (body.contains(e.target)) showUnsaved();
      },
      true
    );

    body.addEventListener(
      "click",
      function (e) {
        if (!body.contains(e.target)) return;
        if (e.target.closest(".getting-started-form__channel-card[data-channel-id]")) showUnsaved();
        if (
          e.target.closest("#messaging-add-rule-btn") ||
          e.target.closest("[data-remove-rule]") ||
          e.target.closest("[data-add-condition]")
        )
          showUnsaved();
      },
      true
    );
  }

  document.querySelectorAll("[data-action-footer-track-unsaved]").forEach(wireFooter);
})();
