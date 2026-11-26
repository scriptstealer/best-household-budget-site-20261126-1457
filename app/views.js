// Hearth Ledger views: dashboard, transactions, budgets, bills & savings, reports.
// Each view renders into its section from the store; every control wires up here.
(function () {
  var S = window.HearthStore;
  var F = window.HearthFormat;
  var C = window.HearthCharts;

  var views = ["dashboard", "transactions", "budgets", "bills", "reports"];
  var currentMonth = "2026-11";
  var txFilter = { cat: "all", type: "all", q: "" };
  var editingTx = null;

  function el(id) { return document.getElementById(id); }

  function categoryOptions(selected) {
    var opts = '<option value="all">All categories</option>';
    S.state.categories.forEach(function (c) {
      opts += '<option value="' + F.esc(c.id) + '"' + (c.id === selected ? " selected" : "") + '>' + F.esc(c.name) + '</option>';
    });
    return opts;
  }

  function catName(id) {
    if (id === "income") return "Income";
    var c = S.categoryById(id);
    return c ? c.name : id;
  }

  function catColor(id) {
    var c = S.categoryById(id);
    return c ? c.color : "#6b7a72";
  }

  // ---------- Dashboard ----------
  function renderDashboard() {
    var ym = currentMonth;
    var totals = S.monthTotals(ym);
    var hist = null;
    S.state.months.forEach(function (m) { if (m.month === ym) hist = m; });
    if (hist && totals.income === 0 && totals.spending === 0) {
      totals = { income: hist.income, spending: hist.spending, remaining: hist.income - hist.spending };
    }
    var saveRate = totals.income > 0 ? Math.max(0, Math.round((totals.remaining / totals.income) * 100)) : 0;
    var spent = S.categorySpending(ym);
    var parts = S.state.categories.map(function (c) {
      return { label: c.name, value: spent[c.id] || 0, color: c.color };
    }).filter(function (p) { return p.value > 0; }).sort(function (a, b) { return b.value - a.value; });
    var top = parts.slice(0, 6);
    var legend = top.map(function (p) {
      return '<li><span><span class="dot" style="background:' + F.esc(p.color) + '"></span>' + F.esc(p.label) +
        '</span><strong>' + F.esc(F.money(p.value)) + '</strong></li>';
    }).join("");

    var recent = S.monthTransactions(ym).slice().sort(function (a, b) { return b.date.localeCompare(a.date); }).slice(0, 6);
    var recentHtml = recent.length ? recent.map(function (t) {
      return '<div class="list-row"><div class="grow"><div class="who">' + F.esc(t.desc) + '</div>' +
        '<div class="sub">' + F.esc(F.prettyDate(t.date)) + ' &middot; ' + F.esc(catName(t.cat)) + '</div></div>' +
        '<span class="money amount ' + (t.type === "in" ? "pos" : "neg") + '">' + (t.type === "in" ? "+" : "&minus;") +
        F.esc(F.money(t.amount)) + '</span></div>';
    }).join("") : '<p class="muted">No itemised transactions for this month — November 2026 is the fully itemised month.</p>';

    var upcoming = S.state.bills.filter(function (b) { return !b.paid; })
      .slice().sort(function (a, b) { return a.due.localeCompare(b.due); }).slice(0, 4);
    var upcomingHtml = upcoming.map(function (b) {
      return '<div class="list-row"><div class="grow"><div class="who">' + F.esc(b.name) + '</div>' +
        '<div class="sub">Due ' + F.esc(F.prettyDate(b.due)) + ' &middot; ' + F.esc(b.recurring) + '</div></div>' +
        '<span class="money">' + F.esc(F.money(b.amount)) + '</span></div>';
    }).join("");

    var over = S.state.categories.filter(function (c) {
      return (spent[c.id] || 0) > (S.state.budgets[c.id] || 0) && (S.state.budgets[c.id] || 0) > 0;
    }).map(function (c) { return c.name; });
    var warn = over.length
      ? '<div class="callout"><strong>Heads up:</strong> ' + F.esc(over.join(", ")) + (over.length > 1 ? " are" : " is") +
        ' over budget this month. See <a href="#/budgets">Budgets</a> to adjust.</div>'
      : '<div class="callout green"><strong>On track:</strong> every category is inside its budget for ' + F.esc(F.monthName(ym)) + '.</div>';

    el("view-dashboard").innerHTML =
      '<h2>' + F.esc(F.monthName(ym)) + ' at a glance</h2>' +
      '<p class="muted">Wren &amp; Elias Calloway, with Nora (9), Milo (6) and Biscuit the dog. Two salaries, one shared pot.</p>' +
      '<div class="grid three">' +
      '<div class="card stat"><p class="stat-label">Money in</p><p class="stat-value income">' + F.esc(F.money(totals.income)) + '</p>' +
      '<p class="stat-note">Salaries plus Wren&rsquo;s tutoring</p></div>' +
      '<div class="card stat"><p class="stat-label">Money out</p><p class="stat-value spending">' + F.esc(F.money(totals.spending)) + '</p>' +
      '<p class="stat-note">' + S.monthTransactions(ym).filter(function (t) { return t.type === "out"; }).length + ' spending transactions</p></div>' +
      '<div class="card stat"><p class="stat-label">Left over</p><p class="stat-value left">' + F.esc(F.money(totals.remaining)) + '</p>' +
      '<p class="stat-note">Saving ' + saveRate + '% of income this month</p></div>' +
      '</div>' + warn +
      '<div class="grid two">' +
      '<div class="card"><h3>Where the money went</h3><div class="chart-wrap">' +
      (parts.length ? C.donut(parts, totals.spending) + '<ul class="legend">' + legend + '</ul>' : '<p class="muted">No spending recorded for this month yet.</p>') +
      '</div><p class="muted">Housing is the biggest slice, as usual — the mortgage alone is ' + F.esc(F.money(S.state.budgets.housing || 0)) + '.</p></div>' +
      '<div class="card"><h3>Recent transactions</h3>' + recentHtml +
      '<p><a href="#/transactions">See all transactions &rarr;</a></p></div>' +
      '</div>' +
      '<div class="card"><h3>Bills coming up</h3>' + (upcomingHtml || '<p class="muted">Nothing due — everything is paid.</p>') +
      '<p><a href="#/bills">Manage bills &amp; savings &rarr;</a></p></div>';
  }

  // ---------- Transactions ----------
  function filteredTransactions() {
    var list = S.monthTransactions(currentMonth).slice().sort(function (a, b) {
      return b.date.localeCompare(a.date) || b.id.localeCompare(a.id);
    });
    var q = txFilter.q.trim().toLowerCase();
    return list.filter(function (t) {
      if (txFilter.cat !== "all" && t.cat !== txFilter.cat) return false;
      if (txFilter.type !== "all" && t.type !== txFilter.type) return false;
      if (q && (t.desc + " " + (t.note || "")).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
  }

  function txRow(t) {
    if (editingTx === t.id) {
      var catOpts = S.state.categories.map(function (c) {
        return '<option value="' + F.esc(c.id) + '"' + (c.id === t.cat ? " selected" : "") + '>' + F.esc(c.name) + '</option>';
      }).join("");
      return '<tr><td colspan="5"><form class="form-grid" data-edit-form="' + F.esc(t.id) + '">' +
        '<div><label>Date</label><input type="date" name="date" value="' + F.esc(t.date) + '" required></div>' +
        '<div><label>Description</label><input type="text" name="desc" value="' + F.esc(t.desc) + '" required maxlength="80"></div>' +
        '<div><label>Category</label><select name="cat">' + catOpts + '</select></div>' +
        '<div><label>Type</label><select name="type"><option value="out"' + (t.type === "out" ? " selected" : "") + '>Spending</option>' +
        '<option value="in"' + (t.type === "in" ? " selected" : "") + '>Income</option></select></div>' +
        '<div><label>Amount ($)</label><input type="number" name="amount" min="0.01" step="0.01" value="' + t.amount.toFixed(2) + '" required></div>' +
        '<div class="edit-row"><button type="submit">Save</button><button type="button" class="secondary" data-cancel-edit>Cancel</button></div>' +
        '</form></td></tr>';
    }
    return '<tr><td>' + F.esc(F.prettyDate(t.date)) + '</td><td>' + F.esc(t.desc) +
      (t.note ? '<br><span class="muted">' + F.esc(t.note) + '</span>' : '') + '</td>' +
      '<td><span class="pill">' + F.esc(catName(t.cat)) + '</span></td>' +
      '<td class="amount ' + (t.type === "in" ? "pos" : "neg") + '">' + (t.type === "in" ? "+" : "&minus;") + F.esc(F.money(t.amount)) + '</td>' +
      '<td><div class="edit-row"><button type="button" class="secondary small" data-edit-tx="' + F.esc(t.id) + '">Edit</button>' +
      '<button type="button" class="danger small" data-del-tx="' + F.esc(t.id) + '">Delete</button></div></td></tr>';
  }

  function renderTransactions() {
    var list = filteredTransactions();
    var totals = S.monthTotals(currentMonth);
    var rows = list.map(txRow).join("");
    el("view-transactions").innerHTML =
      '<h2>Transactions — ' + F.esc(F.monthName(currentMonth)) + '</h2>' +
      '<p class="muted">Every dollar in and out. Add, edit or delete anything; your changes are saved in this browser.</p>' +
      '<div class="card"><h3>Add a transaction</h3>' +
      '<form id="add-tx-form" class="form-grid">' +
      '<div><label for="add-date">Date</label><input type="date" id="add-date" name="date" value="' + F.esc(currentMonth + "-26") + '" required></div>' +
      '<div><label for="add-desc">Description</label><input type="text" id="add-desc" name="desc" placeholder="e.g. GreenMart weekly shop" required maxlength="80"></div>' +
      '<div><label for="add-cat">Category</label><select id="add-cat" name="cat">' +
      S.state.categories.map(function (c) { return '<option value="' + F.esc(c.id) + '">' + F.esc(c.name) + '</option>'; }).join("") +
      '</select></div>' +
      '<div><label for="add-type">Type</label><select id="add-type" name="type"><option value="out">Spending</option><option value="in">Income</option></select></div>' +
      '<div><label for="add-amount">Amount ($)</label><input type="number" id="add-amount" name="amount" min="0.01" step="0.01" placeholder="0.00" required></div>' +
      '<div><button type="submit">Add transaction</button></div>' +
      '</form></div>' +
      '<div class="card"><div class="filters">' +
      '<select id="filter-cat" aria-label="Filter by category">' + categoryOptions(txFilter.cat) + '</select>' +
      '<select id="filter-type" aria-label="Filter by type"><option value="all"' + (txFilter.type === "all" ? " selected" : "") + '>All types</option>' +
      '<option value="out"' + (txFilter.type === "out" ? " selected" : "") + '>Spending only</option>' +
      '<option value="in"' + (txFilter.type === "in" ? " selected" : "") + '>Income only</option></select>' +
      '<input type="text" id="filter-q" placeholder="Search descriptions…" value="' + F.esc(txFilter.q) + '" aria-label="Search transactions">' +
      '</div>' +
      '<p class="muted">Showing ' + list.length + ' of ' + S.monthTransactions(currentMonth).length +
      ' transactions &middot; spent ' + F.esc(F.money(totals.spending)) + ' &middot; earned ' + F.esc(F.money(totals.income)) + '</p>' +
      (rows ? '<div class="table-scroll"><table><thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="amount">Amount</th><th>Actions</th></tr></thead><tbody>' + rows + '</tbody></table></div>'
        : '<p>No transactions match. Try clearing the filters, or <a href="#/dashboard">go back to November</a> for the full month.</p>') +
      '</div>';

    el("add-tx-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var f = e.target;
      var amount = parseFloat(f.amount.value);
      if (!f.date.value || !f.desc.value.trim() || !(amount > 0)) return;
      S.state.transactions.push({
        id: S.nextId("t"), date: f.date.value, desc: f.desc.value.trim(),
        cat: f.cat.value, type: f.type.value, amount: Math.round(amount * 100) / 100, note: ""
      });
      S.save();
      renderTransactions();
    });
    el("filter-cat").addEventListener("change", function (e) { txFilter.cat = e.target.value; renderTransactions(); });
    el("filter-type").addEventListener("change", function (e) { txFilter.type = e.target.value; renderTransactions(); });
    el("filter-q").addEventListener("input", function (e) { txFilter.q = e.target.value; renderTransactions(); keepFocus("filter-q"); });
    el("view-transactions").querySelectorAll("[data-edit-tx]").forEach(function (b) {
      b.addEventListener("click", function () { editingTx = b.getAttribute("data-edit-tx"); renderTransactions(); });
    });
    el("view-transactions").querySelectorAll("[data-del-tx]").forEach(function (b) {
      b.addEventListener("click", function () {
        var id = b.getAttribute("data-del-tx");
        var t = null;
        S.state.transactions.forEach(function (x) { if (x.id === id) t = x; });
        if (t && window.confirm('Delete "' + t.desc + '" (' + F.money(t.amount) + ')?')) {
          S.state.transactions = S.state.transactions.filter(function (x) { return x.id !== id; });
          S.save();
          renderTransactions();
        }
      });
    });
    el("view-transactions").querySelectorAll("[data-cancel-edit]").forEach(function (b) {
      b.addEventListener("click", function () { editingTx = null; renderTransactions(); });
    });
    el("view-transactions").querySelectorAll("[data-edit-form]").forEach(function (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var id = form.getAttribute("data-edit-form");
        var amount = parseFloat(form.amount.value);
        S.state.transactions.forEach(function (t) {
          if (t.id === id) {
            t.date = form.date.value; t.desc = form.desc.value.trim();
            t.cat = form.cat.value; t.type = form.type.value;
            t.amount = Math.round(amount * 100) / 100;
          }
        });
        editingTx = null;
        S.save();
        renderTransactions();
      });
    });
  }

  // Keep the caret in the search box after a re-render while typing.
  function keepFocus(id) {
    var input = el(id);
    if (input) { input.focus(); var v = input.value; input.value = ""; input.value = v; }
  }

  // ---------- Budgets ----------
  function renderBudgets() {
    var ym = currentMonth;
    var spent = S.categorySpending(ym);
    var totalBudget = 0, totalSpent = 0;
    var rows = S.state.categories.map(function (c) {
      var budget = S.state.budgets[c.id] || 0;
      var s = spent[c.id] || 0;
      totalBudget += budget; totalSpent += s;
      var over = s - budget;
      var w = budget > 0 ? Math.min(100, (s / budget) * 100) : (s > 0 ? 100 : 0);
      var cls = s > budget ? "red" : (s > budget * 0.85 ? "amber" : "");
      var status = s > budget
        ? '<span class="over">' + F.esc(F.money(over)) + ' over</span>'
        : '<span class="under">' + F.esc(F.money(budget - s)) + ' left</span>';
      return '<div class="budget-row"><div class="budget-head"><strong>' + F.esc(c.name) + '</strong>' +
        '<span>' + F.esc(F.money(s)) + ' of ' + F.esc(F.money(budget)) + ' &middot; ' + status + '</span></div>' +
        '<div class="bar-track"><div class="bar-fill ' + cls + '" style="width:' + w.toFixed(1) + '%"></div></div>' +
        '<div class="edit-row" style="margin-top:0.45rem"><label class="muted" for="budget-' + F.esc(c.id) + '">Monthly budget $</label>' +
        '<input type="number" id="budget-' + F.esc(c.id) + '" min="0" step="1" value="' + budget + '" style="width:110px">' +
        '<button type="button" class="secondary small" data-save-budget="' + F.esc(c.id) + '">Save budget</button></div></div>';
    }).join("");
    el("view-budgets").innerHTML =
      '<h2>Budgets — ' + F.esc(F.monthName(ym)) + '</h2>' +
      '<p class="muted">Each category gets a monthly limit. Change any amount and save it — the new limit applies right away.</p>' +
      '<div class="card"><div class="bar-row"><span><strong>All categories</strong></span><span><strong>' +
      F.esc(F.money(totalSpent)) + '</strong> of ' + F.esc(F.money(totalBudget)) + '</span></div>' +
      '<div class="bar-track"><div class="bar-fill ' + (totalSpent > totalBudget ? "red" : "") + '" style="width:' +
      (totalBudget > 0 ? Math.min(100, (totalSpent / totalBudget) * 100).toFixed(1) : 0) + '%"></div></div>' +
      '<p class="muted">' + (totalSpent > totalBudget ? "Over the household limit by " + F.esc(F.money(totalSpent - totalBudget)) + " — trim a category below."
        : F.esc(F.money(totalBudget - totalSpent)) + " of headroom left across all budgets.") + '</p></div>' +
      '<div class="card">' + rows + '</div>';
    el("view-budgets").querySelectorAll("[data-save-budget]").forEach(function (b) {
      b.addEventListener("click", function () {
        var id = b.getAttribute("data-save-budget");
        var input = el("budget-" + id);
        var v = parseFloat(input.value);
        if (isNaN(v) || v < 0) { input.focus(); return; }
        S.state.budgets[id] = Math.round(v);
        S.save();
        renderBudgets();
      });
    });
  }

  // ---------- Bills & Savings ----------
  function renderBills() {
    var unpaid = S.state.bills.filter(function (b) { return !b.paid; })
      .slice().sort(function (a, b) { return a.due.localeCompare(b.due); });
    var paid = S.state.bills.filter(function (b) { return b.paid; });
    var unpaidTotal = unpaid.reduce(function (s, b) { return s + b.amount; }, 0);
    var billRow = function (b) {
      return '<div class="list-row"><div class="grow"><div class="who">' + F.esc(b.name) + '</div>' +
        '<div class="sub">Due ' + F.esc(F.prettyDate(b.due)) + ' &middot; ' + F.esc(b.recurring) + '</div></div>' +
        '<span class="money">' + F.esc(F.money(b.amount)) + '</span>' +
        (b.paid
          ? '<span class="pill">Paid</span><button type="button" class="secondary small" data-bill="' + F.esc(b.id) + '" data-paid="false">Mark unpaid</button>'
          : '<button type="button" class="small" data-bill="' + F.esc(b.id) + '" data-paid="true">Mark paid</button>') +
        '</div>';
    };
    var goalHtml = S.state.goals.map(function (g) {
      var p = g.target > 0 ? Math.min(100, (g.saved / g.target) * 100) : 0;
      return '<div class="budget-row"><div class="budget-head"><strong>' + F.esc(g.name) + '</strong>' +
        '<span>' + F.esc(F.money(g.saved)) + ' of ' + F.esc(F.money(g.target)) + ' &middot; ' + Math.round(p) + '%</span></div>' +
        '<div class="bar-track"><div class="bar-fill blue" style="width:' + p.toFixed(1) + '%"></div></div>' +
        '<p class="muted">' + F.esc(g.note) + ' &middot; ' + F.esc(F.money(Math.max(0, g.target - g.saved))) + ' to go.</p>' +
        '<div class="edit-row"><label class="muted" for="goal-' + F.esc(g.id) + '">Add savings $</label>' +
        '<input type="number" id="goal-' + F.esc(g.id) + '" min="1" step="1" placeholder="50" style="width:110px">' +
        '<button type="button" class="secondary small" data-add-goal="' + F.esc(g.id) + '">Add to goal</button></div></div>';
    }).join("");
    el("view-bills").innerHTML =
      '<h2>Bills &amp; savings</h2>' +
      '<p class="muted">What is still due, what is already paid, and what the family is saving for.</p>' +
      '<div class="card"><h3>Upcoming bills</h3>' +
      '<p class="muted">' + unpaid.length + ' unpaid &middot; ' + F.esc(F.money(unpaidTotal)) + ' still to pay.</p>' +
      (unpaid.length ? unpaid.map(billRow).join("") : '<p>All bills are paid. Nice work.</p>') + '</div>' +
      '<div class="card"><h3>Add a bill</h3><form id="add-bill-form" class="form-grid">' +
      '<div><label for="bill-name">Bill</label><input type="text" id="bill-name" name="name" placeholder="e.g. Gym membership" required maxlength="60"></div>' +
      '<div><label for="bill-amount">Amount ($)</label><input type="number" id="bill-amount" name="amount" min="0.01" step="0.01" required></div>' +
      '<div><label for="bill-due">Due date</label><input type="date" id="bill-due" name="due" value="2026-12-05" required></div>' +
      '<div><label for="bill-rec">Repeats</label><select id="bill-rec" name="rec"><option>Monthly</option><option>Quarterly</option><option>Yearly</option><option>One-off</option></select></div>' +
      '<div><button type="submit">Add bill</button></div></form></div>' +
      '<div class="card"><h3>Paid bills</h3>' +
      (paid.length ? paid.map(billRow).join("") : '<p class="muted">Nothing paid yet this cycle.</p>') + '</div>' +
      '<div class="card"><h3>Savings goals</h3>' + goalHtml +
      '<form id="add-goal-form" class="form-grid" style="margin-top:0.8rem">' +
      '<div><label for="goal-name">New goal</label><input type="text" id="goal-name" name="name" placeholder="e.g. New washing machine" required maxlength="60"></div>' +
      '<div><label for="goal-target">Target ($)</label><input type="number" id="goal-target" name="target" min="1" step="1" required></div>' +
      '<div><button type="submit">Add goal</button></div></form></div>';

    el("add-bill-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var f = e.target;
      var amount = parseFloat(f.amount.value);
      if (!f.name.value.trim() || !(amount > 0) || !f.due.value) return;
      S.state.bills.push({ id: S.nextId("b"), name: f.name.value.trim(), amount: Math.round(amount * 100) / 100, due: f.due.value, recurring: f.rec.value, paid: false });
      S.save();
      renderBills();
    });
    el("add-goal-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var f = e.target;
      var target = parseFloat(f.target.value);
      if (!f.name.value.trim() || !(target > 0)) return;
      S.state.goals.push({ id: S.nextId("g"), name: f.name.value.trim(), target: Math.round(target), saved: 0, note: "Started " + F.monthName(currentMonth) });
      S.save();
      renderBills();
    });
    el("view-bills").querySelectorAll("[data-bill]").forEach(function (b) {
      b.addEventListener("click", function () {
        var id = b.getAttribute("data-bill");
        var paid = b.getAttribute("data-paid") === "true";
        S.state.bills.forEach(function (x) { if (x.id === id) x.paid = paid; });
        S.save();
        renderBills();
      });
    });
    el("view-bills").querySelectorAll("[data-add-goal]").forEach(function (b) {
      b.addEventListener("click", function () {
        var id = b.getAttribute("data-add-goal");
        var input = el("goal-" + id);
        var v = parseFloat(input.value);
        if (isNaN(v) || v <= 0) { input.focus(); return; }
        S.state.goals.forEach(function (g) { if (g.id === id) g.saved = Math.round((g.saved + v) * 100) / 100; });
        S.save();
        renderBills();
      });
    });
  }

  // ---------- Reports ----------
  function renderReports() {
    var rows = S.state.months.slice();
    var nov = S.monthTotals("2026-11");
    rows.push({ month: "2026-11", income: nov.income, spending: nov.spending });
    var spent = S.categorySpending("2026-11");
    var maxSpent = 0;
    S.state.categories.forEach(function (c) { maxSpent = Math.max(maxSpent, spent[c.id] || 0); });
    var topCats = S.state.categories.map(function (c) {
      return { name: c.name, value: spent[c.id] || 0, color: c.color };
    }).filter(function (x) { return x.value > 0; }).sort(function (a, b) { return b.value - a.value; }).slice(0, 5);
    var topHtml = topCats.map(function (x) { return C.hbar(x.name, x.value, maxSpent, x.color); }).join("");
    var best = rows.slice().sort(function (a, b) { return (a.income - a.spending) - (b.income - b.spending); }).pop();
    var avgSpend = rows.reduce(function (s, r) { return s + r.spending; }, 0) / rows.length;
    var novSave = nov.income > 0 ? Math.round(((nov.income - nov.spending) / nov.income) * 100) : 0;
    el("view-reports").innerHTML =
      '<h2>Reports — June to November 2026</h2>' +
      '<p class="muted">Six months of the Calloway household, side by side. November is the live month; the rest is the family&rsquo;s recorded history.</p>' +
      '<div class="card"><h3>Income vs spending</h3>' + C.monthBars(rows) +
      '<table><thead><tr><th>Month</th><th class="amount">Income</th><th class="amount">Spending</th><th class="amount">Saved</th></tr></thead><tbody>' +
      rows.slice().reverse().map(function (r) {
        return '<tr><td>' + F.esc(F.monthName(r.month)) + '</td><td class="amount pos">' + F.esc(F.money(r.income)) + '</td>' +
          '<td class="amount neg">' + F.esc(F.money(r.spending)) + '</td><td class="amount">' + F.esc(F.money(r.income - r.spending)) + '</td></tr>';
      }).join("") + '</tbody></table></div>' +
      '<div class="grid two"><div class="card"><h3>Top spending — November</h3>' + topHtml + '</div>' +
      '<div class="card"><h3>What the numbers say</h3>' +
      '<p><strong>Best month:</strong> ' + F.esc(F.monthName(best.month)) + ' — kept ' + F.esc(F.money(best.income - best.spending)) + ' of its income.</p>' +
      '<p><strong>Average monthly spending:</strong> ' + F.esc(F.money(avgSpend)) + ' over the last six months.</p>' +
      '<p><strong>November savings rate:</strong> ' + novSave + '% of income stayed in the pot.</p>' +
      '<p><strong>Biggest cost:</strong> ' + F.esc(topCats.length ? topCats[0].name : "—") + ' at ' + F.esc(F.money(topCats.length ? topCats[0].value : 0)) + ' in November — mostly the mortgage, which never moves.</p>' +
      '<p class="muted">Tip: the family&rsquo;s easiest win is dining out — it is the only flexible category that ran hot two months running.</p>' +
      '</div></div>';
  }

  // ---------- Router ----------
  function render(route) {
    views.forEach(function (v) {
      var sec = el("view-" + v);
      if (sec) sec.hidden = (v !== route);
    });
    document.querySelectorAll(".main-nav a").forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("data-route") === route);
    });
    if (route === "dashboard") renderDashboard();
    else if (route === "transactions") renderTransactions();
    else if (route === "budgets") renderBudgets();
    else if (route === "bills") renderBills();
    else if (route === "reports") renderReports();
  }

  function currentRoute() {
    var hash = window.location.hash || "#/dashboard";
    var name = hash.replace(/^#\/?/, "").split("/")[0];
    return views.indexOf(name) === -1 ? "dashboard" : name;
  }

  function initMonthPicker() {
    var sel = el("month-select");
    var months = ["2026-06", "2026-07", "2026-08", "2026-09", "2026-10", "2026-11"];
    sel.innerHTML = months.map(function (m) {
      return '<option value="' + m + '"' + (m === currentMonth ? " selected" : "") + '>' + F.esc(F.monthName(m)) + '</option>';
    }).join("");
    sel.addEventListener("change", function () {
      currentMonth = sel.value;
      editingTx = null;
      render(currentRoute());
    });
  }

  window.HearthViews = {
    render: render,
    currentRoute: currentRoute,
    initMonthPicker: initMonthPicker,
    setMonth: function (m) { currentMonth = m; }
  };
})();
