# EasyKhata — Frontend SPA

React 19 single-page application styled with the **Cybernetic Obsidian** token system (`src/styles/vantage-tokens.css`), featuring Redux + React Context state management, custom zero-dependency SVG analytics visualizations, and Cashfree drop-in modal checkout.

---

## Architecture

```text
frontend/
├── public/
│   ├── index.html                  # App entry HTML & dynamic EasyKhata favicon target
│   ├── manifest.json               # PWA manifest
│   ├── easykhata-icon.svg          # Standard cyan/emerald brand icon
│   └── easykhata-icon-pro.svg      # Gold Pro tier brand icon
└── src/
    ├── index.js                    # Redux Provider, ExpenseProvider, StrictMode mount
    ├── App.js                      # PublicOnlyRoute, ProtectedRoute, VantageLayout routing
    ├── App.test.js                 # App shell auth-gate smoke test
    ├── setupTests.js               # Jest global virtual mocks (axios, react-router-dom)
    ├── styles/vantage-tokens.css   # Design tokens (colors, typography, spacing, shadows)
    └── components/
        ├── layout/                 # VantageLayout.jsx/.css (collapsible sidebar, topbar, Pro banner)
        ├── home/                   # home.js (Dashboard KPIs, quick entry, Pro chart previews)
        ├── transactions/           # TransactionsPage.jsx (search, filter, sort, pagination, drawer, CSV/JSON)
        ├── analytics/              # AnalyticsPage.jsx + 9 SVG charts, heatmap, date selector & insights
        ├── budgets/                # BudgetsPage.jsx (overall & per-category caps synced with /budgets)
        ├── categories/             # CategoriesPage.jsx (category spend breakdown + custom tags)
        ├── recurring/              # RecurringPage.jsx (recurring bills & 1-click ledger execution)
        ├── settings/               # SettingsPage.jsx (account, Pro card, password change, support, orders)
        ├── login/                  # login.js + Login.css (standard login + Guest 1 / Guest 2 quick access)
        ├── signup/                 # signup.js (registration form)
        ├── forget/                 # forget.js & resetp.js (forgot & reset password flows)
        ├── common/                 # EasyKhataLogo, ProBadge, QuickExpenseModal, PaymentStatusPage, LoadingSkeleton, EmptyState
        ├── spinner/                # Spinner.js/.css (Bootstrap loading indicator)
        ├── reduxComp/              # store.js, actions.js, authReducer.js, expenseReducer.js, ExpenseContext.js
        └── ProMembership.test.js   # Pro gating, branding, password & support UI tests
```

---

## Environment Variables

Copy `frontend/.env.example` to `frontend/.env`:

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `REACT_APP_BACKEND_API` | Yes | `http://localhost:5000` | Base URL for all Axios requests to the Express backend |

---

## Routes

### Public-Only / Auth Routes
- `/login` — Sign in or trigger Guest 1 (Free) / Guest 2 (Pro) demo access
- `/signup` — Create a new user account
- `/forgetpassword` — Request a password reset link
- `/resetpassword/:uuid` — Verify reset UUID and set a new password

### Protected Routes (Wrapped in `VantageLayout`)
- `/` & `/home` — Dashboard overview & quick expense entry
- `/transactions` & `/allexpenses` — Full searchable/paginated ledger
- `/analytics` — Pro-gated multi-chart intelligence dashboard
- `/budgets` — Monthly overall & category budget management
- `/categories` — Category classification & volume breakdown
- `/recurring` — Recurring subscription & bill manager
- `/settings` — Profile, Pro benefits & order history, password change, support form
- `/payment-status` — Cashfree `return_url` handler verifying `?order_id=...`
- `*` — Redirects unknown routes to `/`

---

## State Management & Payment Integration

- **Redux (`store.js`):** Holds `auth` (`token`, `isAuthenticated`, `loading`, `error`) and `expenses` (`expenses`, `loadingExpenses`).
- **Context (`ExpenseContext.js`):** Serves as the single source of truth for `userProfile`, `isPro`, `membershipLoading`, `paymentState`, `refreshMembership` (`GET /user/me`), `handlePremium` (Cashfree modal checkout via `load({ mode: "sandbox" })`), and `checkPaymentStatus`. Also dynamically switches `document.title` and favicon between `EasyKhata` and `EasyKhata Pro`.

---

## Available Scripts

```bash
npm start       # Starts CRA dev server on http://localhost:3000
npm test        # Runs Jest in interactive watch mode
npm run build   # Builds optimized production bundle into build/
```

For CI / single-run test execution on PowerShell:

```powershell
$env:CI="true"; npm test -- --watchAll=false
```
