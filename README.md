# Hearth Ledger — Household Budget Site

[![Competition](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/scriptstealer/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/scriptstealer/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

Hearth Ledger is a working household budget site for one fictional family —
Wren and Elias Calloway, kids Nora (9) and Milo (6), and Biscuit the dog.
It runs entirely from static files in `app/`, with no build step and no
network requests: serve `app/` with any static server and open `index.html`.

## What it does

- **Dashboard** — November 2026 at a glance: money in, money out, what is
  left, a savings rate, a spending-by-category donut chart, recent
  transactions and bills coming up.
- **Transactions** — the full month's list with real figures. Add a
  transaction, edit or delete one, filter by category or type, and search
  descriptions. Every control works.
- **Budgets** — a monthly limit per category with a progress bar and the
  over/under amount. Change any budget and save it; the new limit applies
  right away.
- **Bills & Savings** — upcoming bills with due dates and paid toggles, an
  add-a-bill form, and savings goals with progress bars you can add money to.
- **Reports** — income vs spending across June–November 2026, a month table,
  top spending categories and plain-language takeaways.

Your edits are saved in the browser's localStorage and never leave your
device. **Reset demo data** in the footer restores the original figures.

## Layout

```
app/
  index.html   page shell, nav and section containers
  style.css    the whole look: warm paper theme, phone layout included
  data.js      the fictional household's seed figures
  format.js    money, date and safe-text helpers
  store.js     state, localStorage save/load with seed fallback
  charts.js    SVG donut and bar charts, no library
  views.js     dashboard, transactions, budgets, bills, reports
  main.js      boot, hash router, reset button
main.ts        hand-in program: copies app/ + screenshots/ to /output
               and writes /output/dossier.json
vendor/
  makefun-frontend.ts   the kit's dossier library, unchanged
screenshots/  real browser renders of the site
```

## Run it

```sh
# serve app/ (any static server works; the kit's serve.ts does too)
node serve.ts        # or: python3 -m http.server --directory app 8080
# then open http://localhost:8080
```

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
