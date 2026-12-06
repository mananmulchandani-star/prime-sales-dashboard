# Prime Ecommerce | Sales Console Dashboard

Interactive React sales operations dashboard displaying four live summary metric cards and a sortable, filterable, paginated transaction table for Prime Ecommerce Store India (240 November 2026 mock orders in INR).

---

## Component Structure

```text
starter/
├── index.html                        # Entry HTML document with Prime favicon and page title
├── package.json                      # React 18.3.1, React DOM 18.3.1, Vite 6.4.1, test script
├── public/
│   ├── prime-mark.svg                # Brand mark used in header and favicon
│   └── data/
│       └── transactions.json         # 240 mock November 2026 INR transaction records
├── src/
│   ├── main.jsx                      # React StrictMode mount entry
│   ├── base.css                      # CSS design tokens, reset, typography, focus & sr-only styles
│   ├── App.jsx                       # Data fetching (AbortController), derived state (useMemo), handlers (useCallback)
│   ├── App.module.css                # Page layout shell and transaction panel container
│   ├── utils/
│   │   └── transactions.js           # Pure filtering, metric aggregation, deterministic sorting, pagination, INR formatting
│   └── components/
│       ├── Header.jsx                # Top brand bar with prime-mark.svg and console title (React.memo)
│       ├── Header.module.css
│       ├── SummaryCards.jsx          # 4 interactive metric button cards with active status toggle (React.memo)
│       ├── SummaryCards.module.css
│       ├── Filters.jsx               # Trimmed ID search, Status/Category selects, Clear filters button (React.memo)
│       ├── Filters.module.css
│       ├── TransactionTable.jsx      # Semantic sortable table, status pills, pagination, loading/error/empty states (React.memo)
│       └── TransactionTable.module.css
└── tests/
    └── transactions.test.mjs         # Node built-in test suite verifying metrics, sorting, filters, and pagination
```

---

## Installation & Setup

Prerequisites: **Node.js 22 LTS** (or newer) and **npm**.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

---

## Build, Preview & Test Commands

```bash
# Run unit tests against public/data/transactions.json
npm test

# Create production bundle in dist/
npm run build

# Preview production bundle locally
npm run preview
```

---

## Metric & Interaction Logic

All four summary cards compute dynamically in `computeSummaryMetrics` from the **currently filtered dataset** (combined `AND` of trimmed case-insensitive Order ID search, Category filter, and Status filter):

1. **Paid revenue**: Sum of `amount` for filtered orders where `status === 'Paid'`, formatted in Indian Rupee grouping (`Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })`).
2. **Total orders**: Total count of rows in the current filtered dataset.
3. **Average paid order**: `paidRevenue / paidCount`, rounded to the nearest whole rupee (`Math.round`), returning `₹0` when `paidCount === 0` (preventing `NaN`).
4. **Refunded orders**: Count of filtered orders where `status === 'Refunded'`.

### Card Interactions
- **Paid revenue** / **Average paid order**: Selects `Status: Paid` (clicking again when already `Paid` returns `Status: All`).
- **Refunded orders**: Selects `Status: Refunded` (clicking again when already `Refunded` returns `Status: All`).
- **Total orders**: Resets `Status` to `All`.
- Card interactions preserve active **Search** and **Category** filters and reset pagination to Page 1.

### Table Sorting & Pagination
- **Default sort**: `date` descending, with deterministic `id` descending tie-break.
- **Every column sortable**: Numeric comparison for `quantity` and `amount`, chronological comparison for ISO `date`, natural alphanumeric comparison for `id`, and alphabetical comparison for `category` and `status`, with deterministic `date` desc / `id` desc tie-breaking.
- **Pagination**: Fixed page size of `10` rows per page with Previous/Next boundary controls. Filtering, searching, card status toggling, or changing sort resets to Page 1.

---

## Responsive & Accessibility Approach

- **CSS Grid breakpoints**:
  - Desktop (`>= 1024px`): 4-column summary card grid, single-row filter toolbar, centered `1360px` max-width layout.
  - Tablet (`640px – 1023px`): 2x2 summary card grid, 2x2 filter toolbar.
  - Mobile (`390px` / `< 640px`): 2x2 summary card grid (`1` column under `340px`), 2x2 filter grid, zero page-level horizontal overflow.
- **Table horizontal scroll on narrow screens**: All 6 table columns (`Order ID`, `Date`, `Category`, `Status`, `Quantity`, `Amount`) remain accessible via a keyboard-focusable (`tabIndex="0"`, `role="region"`) horizontal scroll wrapper (`min-width: 680px` table) plus a mobile scroll hint below pagination.
- **Accessibility**: Semantic `<header>`, `<main>`, `<section>`, `<table>` with `<th scope="col" aria-sort="...">`, `aria-pressed` on metric card buttons, associated `<label>` elements, visible `:focus-visible` outlines, and status badges showing explicit text labels (`Paid`, `Pending`, `Refunded`) alongside distinct high-contrast colors.
- **Render optimization**: Derived filtering, metrics, sorting, and pagination are memoized with `useMemo`; callbacks use `useCallback`; child components use `React.memo` to avoid unnecessary re-renders during pagination or unrelated state updates.

---

## Actual Test Results

### 1. Automated Unit Tests (`npm test`, Node.js v24.23.0)
- **Result**: **9 / 9 passed** (`0 failed`, `362.55ms` total).
- Verified 240 unique valid records, categories (`Electronics`, `Fashion`, `Home`, `Office`), baseline metrics (`Paid revenue: ₹6,11,679`, `Total orders: 240`, `Average paid order: ₹3,823`, `Refunded orders: 22`), default descending date + ID tie-break (`PR-1240` first, `PR-1001` last), numeric amount/quantity sorting, trimmed case-insensitive search (`"  pr-1240  "`), zero-match `NaN`-free metrics, `Electronics + Paid` (`50` orders, `₹2,07,706`, `₹4,154` avg), and complete 24-page pagination without duplicates or gaps.

### 2. Production Build (`npm run build`, Vite 6.4.1)
- **Result**: **Passed** in `1.90s`.
- Output: `dist/index.html` (`0.48 kB`), `dist/assets/index-51p_TDQy.css` (`11.43 kB`), `dist/assets/index-BNQlURRe.js` (`157.38 kB`).

### 3. Browser End-to-End Verification (`http://127.0.0.1:4173/`, `vite preview`)
Tested in built-in Chromium webview browser across **1440×900**, **768×900**, and **390×844** viewports:
- **Test Case 1 (Initial Load)**: Passed — 240 orders loaded, `PR-1240` (`2026-11-30`) first on Page 1 of 24 (`Showing 1–10 of 240 transactions`), summary cards matched JSON (`₹6,11,679`, `240`, `₹3,823`, `22`).
- **Test Case 2 (Sorting)**: Passed — Verified Amount (`₹12,495` desc / `₹499` asc), Date (`2026-11-30` desc / `2026-11-01` asc), and Category (`Electronics` asc / `Office` desc) with `aria-sort` updates and row count preserved at `240`.
- **Test Case 3 (Search)**: Passed — `"  pr-1240  "` matched 1 row (`PR-1240`); `"NONEXISTENT-999"` showed empty state and `₹0` / `0` metrics without `NaN`; `Clear filters` restored `240` rows.
- **Test Case 4 (Combined Filters)**: Passed — `Category: Electronics` + `Status: Paid` returned `50` rows (`₹2,07,706` paid revenue, `₹4,154` avg, `0` refunded); `Clear filters` restored `240` rows.
- **Test Case 5 (Card Interactions)**: Passed — Verified with `Category: Fashion` active (`63` orders): clicking `Paid revenue` selected `Paid` (`38` orders, `₹1,67,623`, `₹4,411` avg, `aria-pressed="true"`); clicking `Average paid order` toggled back to `All` (`63` orders); clicking `Refunded orders` selected `Refunded` (`10` orders); clicking `Total orders` cleared status back to `All`, retaining `Fashion`.
- **Test Case 6 (Pagination)**: Passed — Verified Page 1 `Previous` disabled, `Next` advanced to Page 2 (`PR-1179` first), `Previous` returned to Page 1, single-page boundary (`Fashion + Refunded`, 10 rows) disabled both buttons, and changing filter from Page 2 reset to Page 1.
- **Test Case 7 (Responsive & Keyboard)**: Passed — Measured `scrollWidth <= innerWidth` with zero page-level overflow at `390×844`, `768×900`, and `1440×900`; verified local table horizontal scrolling on `390×844` (`316px` scroll region containing `680px` table) and complete keyboard `Tab` focus flow.
- **Test Case 8 (Console Check)**: Passed — Observed **0 console errors**, **0 page errors**, and **0 console warnings**.
- **Test Case 9 (Live Deployment Verification — `https://prime-sales-dashboard.vercel.app`)**: **Passed** — Verified live production build on Vercel (`dpl_C7QjFUzGkXasMxQCieczC3FFsK8K`): public HTTP 200 load with no auth gate, `₹6,11,679` / `240` / `₹3,823` / `22` baseline cards, `Amount` desc/asc sorting (`₹12,495` / `₹499`), trimmed search (`"  pr-1240  "`), `Electronics + Paid` (`50` orders, `₹2,07,706` revenue, `₹4,154` avg), `Refunded orders` card toggle (`22` <-> `240`), Page 1/2 pagination, `390×844` responsive layout with local table scroll and no page overflow, `0` failed network requests (`5/5` HTTP < 400), and `0` browser `ConsoleErrors` in the headless webview runner.

---

## Live Deployment

- **Production URL**: https://prime-sales-dashboard.vercel.app
- **Alternate Alias**: https://prime-sales-dashboard-sbnm.vercel.app

---

## Limitations

- Uses the static client-side mock dataset (`public/data/transactions.json`) with no backend API, authentication, or order editing persistence.
- `Average paid order` displays rounded whole-rupee INR values (`Math.round(paidRevenue / paidCount)`) for consistency with integer order amounts and compact mobile card sizing.
- Pushing the local Git repository to GitHub and uploading/sharing the submission folder on Google Drive require your authenticated GitHub and Google Drive accounts.
