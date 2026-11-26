// Hearth Ledger store: holds the household's data, loads the seed first,
// then layers saved edits from localStorage on top. A missing or broken
// saved copy never crashes the site — it falls back to the seed.
(function () {
  var KEY = "hearth-ledger-v1";

  function clone(obj) {
    try { return JSON.parse(JSON.stringify(obj)); } catch (e) { return null; }
  }

  function seedState() {
    var seed = window.HEARTH_SEED;
    if (!seed) return { transactions: [], budgets: {}, bills: [], goals: [], months: [], categories: [] };
    return {
      transactions: clone(seed.transactions) || [],
      budgets: clone(seed.budgets) || {},
      bills: clone(seed.bills) || [],
      goals: clone(seed.goals) || [],
      months: clone(seed.months) || [],
      categories: clone(seed.categories) || []
    };
  }

  // Try the saved copy first; fall back to the built-in seed on any failure.
  function loadState() {
    var state = seedState();
    var saved = null;
    try {
      var raw = window.localStorage && window.localStorage.getItem(KEY);
      if (raw) saved = JSON.parse(raw);
    } catch (e) {
      saved = null; // corrupted storage or storage blocked — use the seed
    }
    if (saved && typeof saved === "object") {
      if (Array.isArray(saved.transactions) && saved.transactions.length) state.transactions = saved.transactions;
      if (saved.budgets && typeof saved.budgets === "object") state.budgets = saved.budgets;
      if (Array.isArray(saved.bills) && saved.bills.length) state.bills = saved.bills;
      if (Array.isArray(saved.goals) && saved.goals.length) state.goals = saved.goals;
      if (Array.isArray(saved.months) && saved.months.length) state.months = saved.months;
    }
    return state;
  }

  var state = loadState();
  var listeners = [];

  function save() {
    try {
      if (window.localStorage) {
        window.localStorage.setItem(KEY, JSON.stringify({
          transactions: state.transactions,
          budgets: state.budgets,
          bills: state.bills,
          goals: state.goals,
          months: state.months
        }));
      }
    } catch (e) { /* storage full or blocked — the page still works in memory */ }
    listeners.forEach(function (fn) { try { fn(); } catch (e) {} });
  }

  function reset() {
    try { if (window.localStorage) window.localStorage.removeItem(KEY); } catch (e) {}
    state = seedState();
    save();
  }

  function categoryById(id) {
    var found = null;
    state.categories.forEach(function (c) { if (c.id === id) found = c; });
    return found;
  }

  function monthOf(dateStr) { return String(dateStr || "").slice(0, 7); }

  function monthTransactions(ym) {
    return state.transactions.filter(function (t) { return monthOf(t.date) === ym; });
  }

  function monthTotals(ym) {
    var income = 0, spending = 0;
    monthTransactions(ym).forEach(function (t) {
      if (t.type === "in") income += Number(t.amount) || 0;
      else spending += Number(t.amount) || 0;
    });
    return { income: income, spending: spending, remaining: income - spending };
  }

  function categorySpending(ym) {
    var totals = {};
    monthTransactions(ym).forEach(function (t) {
      if (t.type !== "out") return;
      totals[t.cat] = (totals[t.cat] || 0) + (Number(t.amount) || 0);
    });
    return totals;
  }

  function nextId(prefix) {
    return prefix + Date.now().toString(36) + Math.floor(Math.random() * 1000).toString(36);
  }

  window.HearthStore = {
    get state() { return state; },
    save: save,
    reset: reset,
    onChange: function (fn) { listeners.push(fn); },
    categoryById: categoryById,
    monthOf: monthOf,
    monthTransactions: monthTransactions,
    monthTotals: monthTotals,
    categorySpending: categorySpending,
    nextId: nextId
  };
})();
