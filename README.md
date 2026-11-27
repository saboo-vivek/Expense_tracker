# EasyKhata (Vantage) — Full-Stack Financial & Expense Intelligence Platform

EasyKhata is a full-stack MERN expense tracking, budgeting, recurring-bill, and financial analytics platform featuring a dark **Cybernetic Obsidian** UI, instant demo guest provisioning, **Cashfree** Pro membership checkout with webhook verification, and interactive SVG analytics.

**Live Demo:**
- https://expense-tracker-viveks-projects-56992233.vercel.app/login
- https://expense-tracker-topaz-nine-11.vercel.app/login

---

## Key Features

- **Authentication & Demo Provisioning:** Email/password signup and login with `bcrypt` hashing, 30-day JWT sessions, one-click demo logins (`guest1@vantage.local` Free tier, `guest2@vantage.local` Pro tier) auto-seeded with 6 months of realistic financial data, plus Forgot/Reset Password and Settings Change Password flows.
- **Expense Ledger (`/` & `/transactions`):** Add, edit, delete, search, filter by category, sort, paginate, inspect in a detail drawer, and export filtered CSV reports directly in the browser.
- **Budgets & Categories (`/budgets`, `/categories`):** Set an overall monthly cap and per-category monthly limits persisted in MongoDB (`/budgets`), track spend utilization with warning (`>= 80%`) and exceeded (`>= 100%`) states, and organize custom categories.
- **Recurring Subscriptions (`/recurring`):** Manage weekly/monthly/yearly bills and stamp any subscription directly into the expense ledger in one click (`POST /recurring/:id/execute`).
- **Pro Membership (`₹1,000 / month` via Cashfree):**
  - **Free Tier:** Full expense CRUD, budgets, categories, recurring bills, and dashboard savings overview.
  - **Pro Tier:** Unlocks full Analytics suite (`/analytics` — trend, cumulative vs budget, category donut, monthly comparison, top categories, spending heatmap, and financial insights), unlocks dashboard Pro charts, and switches branding to **EasyKhata Pro** (golden SVG logo & dynamic favicon).
- **Customer Support (`/support` in Settings):** Authenticated support ticket creation with category classification and optional Brevo transactional email notifications.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, React Router v7, Redux, React Context, Axios, React Icons, Bootstrap 5, `@cashfreepayments/cashfree-js` |
| **Backend** | Node.js, Express 4, Mongoose 8 / MongoDB, JSON Web Tokens (`jsonwebtoken`), `bcrypt`, Helmet, CORS, Morgan |
| **Integrations** | Cashfree Payment Gateway (v2022-09-01 Orders API + HMAC-SHA256 Webhooks), Brevo (`sib-api-v3-sdk`) |
| **Testing** | Jest + Supertest (backend), Jest + React 19 `createRoot` / `act` (frontend) |

---

## Project Structure

```text
ExpenseTracker_FULL_STACk/
├── backend/                 # Express REST API, Mongoose models, services, Jest tests
│   ├── config/db.js         # MongoDB connection, disconnect & status helper
│   ├── controllers/         # HTTP request/response handlers
│   ├── middleware/          # JWT auth, Pro gate, centralized 404/error handlers
│   ├── models/              # User, Expense, Budget, Recurring, Order, Contact, ForgotPassword
│   ├── routes/              # Modular Express routers
│   ├── scripts/             # CLI seed script (seedGuestData.js)
│   ├── services/            # Business logic, Cashfree/Brevo/seed services
│   ├── tests/               # Jest + Supertest API integration tests
│   └── README.md            # Backend-specific documentation
├── frontend/                # React SPA (Create React App)
│   ├── public/              # Static manifest & EasyKhata / EasyKhata Pro SVG icons
│   ├── src/
│   │   ├── components/      # Pages, analytics SVG charts, VantageLayout, Redux/Context
│   │   ├── styles/          # Cybernetic Obsidian design tokens (vantage-tokens.css)
│   │   ├── App.js           # Auth/protected route definitions
│   │   └── index.js         # Providers & React root
│   └── README.md            # Frontend-specific documentation
├── package.json             # Root helper scripts
├── INTERVIEW_EXPLANATION.txt
├── INTERVIEW_CROSS_QUESTIONS.txt
└── README.md
```

---

## Getting Started

### Prerequisites

- **Node.js** (v18+ recommended) and **npm**
- **MongoDB** (local service on `mongodb://127.0.0.1:27017` or a MongoDB Atlas URI)
- *(Optional)* Cashfree Sandbox credentials for Pro checkout and Brevo credentials for email delivery.

### 1. Configure Environment Variables

Copy the example environment files and fill in your values:

```bash
# Backend
cp backend/.env.example backend/.env

# Frontend
cp frontend/.env.example frontend/.env
```

See [backend/README.md](backend/README.md) and [frontend/README.md](frontend/README.md) for every environment variable.

### 2. Install Dependencies

```bash
npm --prefix backend install
npm --prefix frontend install
```

### 3. Run the Application

Open two terminals from the repository root:

```bash
# Terminal 1 — Start Backend API (default http://localhost:5000)
npm run start:backend

# Terminal 2 — Start Frontend React App (default http://localhost:3000)
npm run start:frontend
```

> On backend startup, `SeedService.ensureDemoAccountsSeeded()` automatically verifies/provisions `guest1@vantage.local` (Free) and `guest2@vantage.local` (Pro) when MongoDB is connected. You can also seed manually via `npm --prefix backend run seed`.

---

## Demo Accounts

| Account | Email | Password | Tier |
| --- | --- | --- | --- |
| Guest 1 | `guest1@vantage.local` | `guest123` | Free |
| Guest 2 | `guest2@vantage.local` | `guest123` | Pro |
| Admin | `admin@gmail.com` | `admin123` | Pro |

---

## Testing & Production Build

```bash
# Frontend unit & integration tests (mocked APIs)
CI=true npm --prefix frontend test -- --watchAll=false

# Frontend production bundle
npm run build:frontend

# Backend API integration tests (requires reachable MongoDB)
npm --prefix backend test
```

---

## Documentation Links

- [Backend Documentation](backend/README.md)
- [Frontend Documentation](frontend/README.md)
- [5–8 Min Interview Walkthrough & Cashfree Payment Flow](INTERVIEW_EXPLANATION.txt)
- [Interview Cross-Questions & Answers](INTERVIEW_CROSS_QUESTIONS.txt)
