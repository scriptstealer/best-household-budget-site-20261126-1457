// Hearth Ledger boot: wire the month picker, the hash router and the reset
// button, then render the section the URL names.
(function () {
  var V = window.HearthViews;
  var S = window.HearthStore;

  function boot() {
    V.initMonthPicker();
    window.addEventListener("hashchange", function () { V.render(V.currentRoute()); });
    var reset = document.getElementById("reset-demo");
    if (reset) {
      reset.addEventListener("click", function () {
        if (window.confirm("Reset all demo data back to the original November figures? Your edits will be lost.")) {
          S.reset();
          V.render(V.currentRoute());
        }
      });
    }
    V.render(V.currentRoute());
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
