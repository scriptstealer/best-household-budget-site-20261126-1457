// Charts for Hearth Ledger: plain SVG donut and plain HTML bars, no library.
(function () {
  var F = window.HearthFormat;

  // A donut chart of spending by category. Returns an SVG string.
  // parts: [{ label, value, color }]. Center shows the total.
  function donut(parts, total, size) {
    size = size || 180;
    var r = size / 2 - 14, cx = size / 2, cy = size / 2;
    var circ = 2 * Math.PI * r;
    var offset = 0;
    var slices = "";
    parts.forEach(function (p) {
      var frac = total > 0 ? p.value / total : 0;
      var len = Math.max(frac * circ - 2, 0);
      slices += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' +
        F.esc(p.color) + '" stroke-width="26" stroke-dasharray="' + len.toFixed(1) + ' ' +
        (circ - len).toFixed(1) + '" stroke-dashoffset="' + (-offset).toFixed(1) +
        '" transform="rotate(-90 ' + cx + ' ' + cy + ')" />';
      offset += frac * circ;
    });
    var center = '<text x="' + cx + '" y="' + (cy - 4) + '" text-anchor="middle" font-size="15" font-weight="700" fill="#22302a">' +
      F.esc(F.money(total)) + '</text>' +
      '<text x="' + cx + '" y="' + (cy + 16) + '" text-anchor="middle" font-size="11" fill="#6b7a72">spent</text>';
    return '<svg class="donut" width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size +
      '" role="img" aria-label="Spending by category, total ' + F.esc(F.money(total)) + '">' + slices + center + '</svg>';
  }

  // A horizontal bar row: label, value, fraction of max, colour.
  function hbar(label, value, max, color) {
    var w = max > 0 ? Math.min(100, (value / max) * 100) : 0;
    return '<div class="bar-row"><span>' + F.esc(label) + '</span><span class="money">' +
      F.esc(F.money(value)) + '</span></div>' +
      '<div class="bar-track" role="img" aria-label="' + F.esc(label) + ' ' + F.esc(F.money(value)) + '">' +
      '<div class="bar-fill" style="width:' + w.toFixed(1) + '%;background:' + F.esc(color) + '"></div></div>';
  }

  // Month-by-month income vs spending bars for the reports view.
  function monthBars(rows) {
    var max = 0;
    rows.forEach(function (r) { max = Math.max(max, r.income, r.spending); });
    var cols = rows.map(function (r) {
      var hi = max > 0 ? (r.income / max) * 140 : 0;
      var ho = max > 0 ? (r.spending / max) * 140 : 0;
      return '<div class="month-col"><div class="bars">' +
        '<i class="inc" style="height:' + hi.toFixed(0) + 'px" title="Income ' + F.esc(F.money(r.income)) + '"></i>' +
        '<i class="out" style="height:' + ho.toFixed(0) + 'px" title="Spending ' + F.esc(F.money(r.spending)) + '"></i>' +
        '</div><span class="lbl">' + F.esc(F.shortMonth(r.month)) + '</span></div>';
    }).join("");
    return '<div class="month-bars">' + cols + '</div>' +
      '<p class="muted"><span style="color:#1f4d3a">&#9632;</span> Income &nbsp; <span style="color:#c97b1e">&#9632;</span> Spending</p>';
  }

  window.HearthCharts = { donut: donut, hbar: hbar, monthBars: monthBars };
})();
