// Formatting helpers for Hearth Ledger: money, dates and safe text.
(function () {
  var moneyFmt = null;
  try { moneyFmt = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }); } catch (e) { moneyFmt = null; }

  function money(n) {
    var v = Number(n) || 0;
    if (moneyFmt) return moneyFmt.format(v);
    var sign = v < 0 ? "-" : "";
    return sign + "$" + Math.abs(v).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  function monthName(ym) {
    var parts = String(ym || "").split("-");
    var y = Number(parts[0]), m = Number(parts[1]);
    if (!y || !m || m < 1 || m > 12) return String(ym || "");
    return MONTHS[m - 1] + " " + y;
  }

  function shortMonth(ym) {
    var parts = String(ym || "").split("-");
    var m = Number(parts[1]);
    if (!m || m < 1 || m > 12) return String(ym || "");
    return MONTHS[m - 1].slice(0, 3);
  }

  function prettyDate(iso) {
    var parts = String(iso || "").split("-");
    var y = Number(parts[0]), m = Number(parts[1]), d = Number(parts[2]);
    if (!y || !m || !d) return String(iso || "");
    return MONTHS[m - 1].slice(0, 3) + " " + d + ", " + y;
  }

  function pct(part, whole) {
    if (!whole) return 0;
    return Math.round((part / whole) * 100);
  }

  // Escape text before it goes into innerHTML so a typed description can't break the page.
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  window.HearthFormat = { money: money, monthName: monthName, shortMonth: shortMonth, prettyDate: prettyDate, pct: pct, esc: esc };
})();
