// Hearth Ledger seed data — a fictional household, invented figures.
// The Calloway family: Wren and Elias, kids Nora (9) and Milo (6), dog Biscuit.
window.HEARTH_SEED = (function () {
  var categories = [
    { id: "groceries", name: "Groceries", color: "#1f4d3a" },
    { id: "dining", name: "Dining Out", color: "#c97b1e" },
    { id: "housing", name: "Housing", color: "#2f5d7c" },
    { id: "utilities", name: "Utilities", color: "#5b7a6b" },
    { id: "transport", name: "Transport", color: "#7a5a2e" },
    { id: "health", name: "Health", color: "#a83c2a" },
    { id: "kids", name: "Kids & School", color: "#8a6d9b" },
    { id: "pets", name: "Pets", color: "#4a7a5c" },
    { id: "fun", name: "Entertainment", color: "#b5654a" },
    { id: "clothing", name: "Clothing", color: "#6b5b7a" },
    { id: "subs", name: "Subscriptions", color: "#3a6b6b" },
    { id: "household", name: "Household", color: "#8c7a5b" }
  ];

  var budgets = {
    groceries: 720, dining: 180, housing: 1450, utilities: 260, transport: 310,
    health: 150, kids: 200, pets: 90, fun: 120, clothing: 100, subs: 65, household: 110
  };

  // November 2026 transactions. type: "out" (spending) or "in" (income).
  var transactions = [
    { id: "t01", date: "2026-11-01", desc: "Wren — monthly salary", cat: "income", type: "in", amount: 3850.00, note: "Payday, first of the month" },
    { id: "t02", date: "2026-11-01", desc: "Mortgage — First County Bank", cat: "housing", type: "out", amount: 1450.00, note: "Monthly mortgage" },
    { id: "t03", date: "2026-11-02", desc: "GreenMart weekly shop", cat: "groceries", type: "out", amount: 148.20, note: "Fruit, veg, pantry staples" },
    { id: "t04", date: "2026-11-02", desc: "City power bill", cat: "utilities", type: "out", amount: 96.40, note: "October usage" },
    { id: "t05", date: "2026-11-03", desc: "Elias — monthly salary", cat: "income", type: "in", amount: 3400.00, note: "Payday" },
    { id: "t06", date: "2026-11-03", desc: "Fuel — Route 9 station", cat: "transport", type: "out", amount: 52.75, note: "Full tank, family car" },
    { id: "t07", date: "2026-11-04", desc: "Nora's school lunch money", cat: "kids", type: "out", amount: 24.00, note: "Two weeks of lunches" },
    { id: "t08", date: "2026-11-05", desc: "Pizza night — Tony's Slice", cat: "dining", type: "out", amount: 31.50, note: "Friday treat" },
    { id: "t09", date: "2026-11-06", desc: "Vet check — Biscuit", cat: "pets", type: "out", amount: 68.00, note: "Annual check-up and shots" },
    { id: "t10", date: "2026-11-07", desc: "GreenMart weekly shop", cat: "groceries", type: "out", amount: 132.85, note: "Weekly shop" },
    { id: "t11", date: "2026-11-08", desc: "Streaming bundle", cat: "subs", type: "out", amount: 24.99, note: "Movies + music" },
    { id: "t12", date: "2026-11-09", desc: "Water bill", cat: "utilities", type: "out", amount: 41.20, note: "Quarterly, part 1" },
    { id: "t13", date: "2026-11-10", desc: "Milo's new trainers", cat: "clothing", type: "out", amount: 46.00, note: "Outgrew the old pair" },
    { id: "t14", date: "2026-11-10", desc: "Wren tutoring — two evenings", cat: "income", type: "in", amount: 210.00, note: "Side income" },
    { id: "t15", date: "2026-11-11", desc: "Internet — Northline", cat: "utilities", type: "out", amount: 59.00, note: "Monthly broadband" },
    { id: "t16", date: "2026-11-12", desc: "Dentist — Elias check-up", cat: "health", type: "out", amount: 85.00, note: "Six-month check" },
    { id: "t17", date: "2026-11-13", desc: "GreenMart weekly shop", cat: "groceries", type: "out", amount: 161.40, note: "Weekly shop + baking supplies" },
    { id: "t18", date: "2026-11-13", desc: "Cinema — family film night", cat: "fun", type: "out", amount: 38.00, note: "Two adults, two kids" },
    { id: "t19", date: "2026-11-14", desc: "Fuel — Route 9 station", cat: "transport", type: "out", amount: 48.30, note: "Half tank" },
    { id: "t20", date: "2026-11-15", desc: "Pharmacy — Milo's inhaler", cat: "health", type: "out", amount: 22.50, note: "Prescription refill" },
    { id: "t21", date: "2026-11-16", desc: "Dog food — Biscuit", cat: "pets", type: "out", amount: 34.90, note: "Large bag, lasts a month" },
    { id: "t22", date: "2026-11-17", desc: "Takeaway — Noodle House", cat: "dining", type: "out", amount: 27.80, note: "Busy Tuesday, no cooking" },
    { id: "t23", date: "2026-11-18", desc: "GreenMart weekly shop", cat: "groceries", type: "out", amount: 127.60, note: "Weekly shop" },
    { id: "t24", date: "2026-11-19", desc: "Car insurance — monthly", cat: "transport", type: "out", amount: 112.00, note: "Family car policy" },
    { id: "t25", date: "2026-11-20", desc: "Nora's art class term fee", cat: "kids", type: "out", amount: 60.00, note: "Winter term" },
    { id: "t26", date: "2026-11-21", desc: "Hardware store — tap washers", cat: "household", type: "out", amount: 18.45, note: "Fixed the kitchen tap" },
    { id: "t27", date: "2026-11-22", desc: "GreenMart weekly shop", cat: "groceries", type: "out", amount: 139.75, note: "Weekly shop" },
    { id: "t28", date: "2026-11-23", desc: "Wren tutoring — weekend", cat: "income", type: "in", amount: 210.00, note: "Side income" },
    { id: "t29", date: "2026-11-23", desc: "Lunch out — Wren & Elias", cat: "dining", type: "out", amount: 34.60, note: "Anniversary lunch" },
    { id: "t30", date: "2026-11-24", desc: "Phone plan — Elias", cat: "utilities", type: "out", amount: 35.00, note: "Monthly mobile" },
    { id: "t31", date: "2026-11-24", desc: "Winter coats — Nora & Milo", cat: "clothing", type: "out", amount: 74.50, note: "Sale, two coats" },
    { id: "t32", date: "2026-11-25", desc: "Fuel — Route 9 station", cat: "transport", type: "out", amount: 55.10, note: "Full tank" },
    { id: "t33", date: "2026-11-25", desc: "Board game night supplies", cat: "fun", type: "out", amount: 21.99, note: "New card game" },
    { id: "t34", date: "2026-11-26", desc: "GreenMart weekly shop", cat: "groceries", type: "out", amount: 118.30, note: "Weekly shop, lighter week" },
    { id: "t35", date: "2026-11-26", desc: "Laundry detergent & cleaning", cat: "household", type: "out", amount: 26.80, note: "Monthly restock" },
    { id: "t36", date: "2026-11-26", desc: "Cloud storage — family photos", cat: "subs", type: "out", amount: 9.99, note: "Monthly plan" },
    { id: "t37", date: "2026-11-26", desc: "Library fine — overdue book", cat: "kids", type: "out", amount: 2.50, note: "Milo's dinosaur book" },
    { id: "t38", date: "2026-11-26", desc: "Bus fare — Nora school trip", cat: "transport", type: "out", amount: 12.00, note: "Museum trip" }
  ];

  var bills = [
    { id: "b01", name: "Mortgage — First County Bank", amount: 1450.00, due: "2026-12-01", recurring: "Monthly", paid: true },
    { id: "b02", name: "City power", amount: 98.00, due: "2026-12-02", recurring: "Monthly", paid: false },
    { id: "b03", name: "Internet — Northline", amount: 59.00, due: "2026-12-11", recurring: "Monthly", paid: false },
    { id: "b04", name: "Water bill", amount: 41.20, due: "2026-12-09", recurring: "Quarterly", paid: false },
    { id: "b05", name: "Car insurance", amount: 112.00, due: "2026-12-19", recurring: "Monthly", paid: false },
    { id: "b06", name: "Phone plan — Wren", amount: 35.00, due: "2026-12-24", recurring: "Monthly", paid: false },
    { id: "b07", name: "Phone plan — Elias", amount: 35.00, due: "2026-12-24", recurring: "Monthly", paid: false },
    { id: "b08", name: "Streaming bundle", amount: 24.99, due: "2026-12-08", recurring: "Monthly", paid: false },
    { id: "b09", name: "Home insurance", amount: 64.00, due: "2026-12-15", recurring: "Monthly", paid: false }
  ];

  var goals = [
    { id: "g01", name: "Emergency fund", target: 6000, saved: 4250, note: "Six months of essentials, slowly growing" },
    { id: "g02", name: "Summer trip to the coast", target: 1800, saved: 940, note: "Two weeks by the sea in July" },
    { id: "g03", name: "New roof fund", target: 4500, saved: 1200, note: "Roof is 18 years old — start now" },
    { id: "g04", name: "Nora's bike", target: 220, saved: 165, note: "Birthday in March" }
  ];

  // Monthly totals for the reports view (June–October 2026, real-seeming history).
  var months = [
    { month: "2026-06", income: 7420, spending: 3560 },
    { month: "2026-07", income: 7510, spending: 3985 },
    { month: "2026-08", income: 7380, spending: 3720 },
    { month: "2026-09", income: 7660, spending: 3410 },
    { month: "2026-10", income: 7450, spending: 3890 }
  ];

  return { categories: categories, budgets: budgets, transactions: transactions, bills: bills, goals: goals, months: months };
})();
