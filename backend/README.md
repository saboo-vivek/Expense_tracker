# EasyKhata — Backend API

Node.js, Express, and MongoDB/Mongoose REST API powering authentication, expense tracking, analytics aggregations, budgets, recurring outflows, Cashfree Pro subscriptions, password recovery, and support tickets.

---

## Architecture

```text
backend/
├── app.js                     # Express app setup, middleware, routes, server startup & shutdown
├── config/
│   └── db.js                  # Mongoose connectDB / disconnectDB / getStatus helpers
├── controllers/               # Request parsing, status codes & service delegation
│   ├── auth.js                # signup, login, /user/me
│   ├── budget.js              # budget CRUD & monthly utilization status
│   ├── expense.js             # expense CRUD & analytics
│   ├── password.js            # forgot password, token verify/update, authenticated change password
│   ├── premium.js             # leaderboard & monthly report queries
│   ├── purchase.js            # Cashfree order creation, status verification, webhook, order history
│   ├── recurring.js           # recurring subscription CRUD & ledger execution
│   └── support.js             # support ticket creation & user ticket history
├── middleware/
│   ├── authentication.js      # authenticate (JWT + expiry auto-downgrade), optionalAuthenticate, checkPremium
│   └── errorHandler.js        # notFound & centralized errorHandler
├── models/                    # Mongoose schemas & compound indexes
│   ├── budget.js              # Unique (userId, category) budget rules
│   ├── contactus.js           # Support tickets + SUPPORT_CATEGORIES
│   ├── expense.js             # Expenses indexed by (userId, createdAt) & (userId, category)
│   ├── forgotpassword.js      # Single-use password reset UUID records
│   ├── order.js               # Cashfree orders indexed by orderId & (userId, createdAt)
│   ├── recurring.js           # Recurring bill definitions
│   └── user.js                # Users, Pro membership flags, expiry, totalexpenses
├── routes/                    # Express routers mounted at root in app.js
├── scripts/
│   └── seedGuestData.js       # CLI seeder for demo accounts
├── services/                  # Business logic & external integrations
│   ├── authService.js
│   ├── budgetService.js
│   ├── emailService.js        # Shared Brevo transactional email helper
│   ├── expenseService.js
│   ├── recurringService.js
│   └── seedService.js
└── tests/                     # Jest + Supertest suites
```

---

## Environment Variables

Copy `backend/.env.example` to `backend/.env`:

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `BACKEND_PORT` | No | `5000` | HTTP port Express listens on |
| `BACKEND_BASE_URL` | No | `http://localhost:5000` | Used for Cashfree `notify_url` (`/purchase/webhook`) |
| `NODE_ENV` | No | — | Shows error stack traces when set to `development` |
| `MONGO_URL` | Recommended | `mongodb://127.0.0.1:27017/expense_tracker_2` | MongoDB connection string |
| `TOKEN_KEY` | Yes (prod) | `"secretkey"` (fallback) | HMAC secret for signing/verifying 30-day JWTs |
| `FRONTEND_BASE_URL` | No | `http://localhost:3000` | Used for Cashfree `return_url` and reset links |
| `FRONTEND_RESETLINK` | No | `${FRONTEND_BASE_URL}/resetpassword` | Override base URL for password reset links |
| `CASHFREE_APP_ID` | For payments | — | Cashfree `x-client-id` |
| `CASHFREE_SECRET_KEY` | For payments | — | Cashfree `x-client-secret` & webhook HMAC key |
| `CASHFREE_ENV` | No | `TEST` | `TEST` (`sandbox.cashfree.com`) or `PROD`/`PRODUCTION` (`api.cashfree.com`) |
| `API_KEY` | Optional | — | Brevo (`sib-api-v3-sdk`) API key |
| `SENDER_EMAIL` | Optional | — | Brevo verified sender email |
| `SENDER_NAME` | Optional | `EasyKhata Support` | Email sender display name |

---

## Available Scripts

```bash
npm start     # Runs nodemon app.js
npm test      # Runs jest --runInBand --detectOpenHandles
npm run seed  # Runs node scripts/seedGuestData.js (auto-seeds guest demo accounts)
```

---

## API Reference

### Health & Auth
- `GET /health` — Returns service uptime and MongoDB connection state (`operational`).
- `POST /signup` — Register user `{ name, email, password }`.
- `POST /login` — Authenticate `{ email, password }`; auto-provisions demo presets on first login; returns `{ token, user }`.
- `GET /user/me` *(Auth)* — Returns authoritative user profile (triggers expiry check if Pro expired).

### Expenses & Reports
- `GET /pastentries` & `GET /expenses` *(Auth)* — List user expenses; supports optional `category`, `search`, `page`, `limit`, `sortBy`, `sortOrder`.
- `POST /addexpense` *(Auth)* — Create expense `{ price, description, category }` and `$inc` user's `totalexpenses`.
- `PUT /update/:id` *(Auth)* — Update expense and atomically adjust `totalexpenses` by delta.
- `DELETE /deletexpense/:id` *(Auth)* — Delete expense and subtract amount from `totalexpenses`.
- `GET /expenses/analytics` *(Auth + Pro)* — MongoDB aggregation returning category totals, 30-day daily timeline, and summary metrics.
- `GET /premium/getleaderboard` *(Auth)* — Users sorted by `totalexpenses`.
- `POST /premium/report/data/:userId` *(Auth)* — Monthly filtered expense entries `{ month, year }`.

### Budgets & Recurring
- `GET /budgets` *(Auth)* — List user budgets.
- `GET /budgets/status` *(Auth)* — Current month spent vs allocated per category & `OVERALL`.
- `POST /budgets` & `POST /budget` *(Auth)* — Upsert budget `{ category, amount, period }`.
- `DELETE /budgets/:id` & `DELETE /budget/:id` *(Auth)* — Delete budget.
- `GET /recurring` *(Auth)* — List recurring subscriptions.
- `POST /recurring` *(Auth)* — Create subscription `{ name, amount, category, frequency, dueDay }`.
- `DELETE /recurring/:id` *(Auth)* — Delete subscription.
- `POST /recurring/:id/execute` *(Auth)* — Stamp subscription as a new `Expense`, increment `totalexpenses`, and update `lastExecuted`.

### Cashfree Pro Membership
- `GET /purchase/premium` *(Auth)* — Creates Cashfree `₹1000 INR` order + `PENDING` `Order` record; returns `{ payment_session_id, order_id, amount, currency }`.
- `POST /purchase/updatetransactionstatus` *(Auth)* — Handles cancellation (`cancelled: true`) or verifies payment directly with Cashfree Orders API; idempotently activates Pro and returns a refreshed JWT.
- `POST /purchase/webhook` *(Public, HMAC-SHA256 verified)* — Verifies `x-webhook-signature` + `x-webhook-timestamp` over `req.rawBody`, re-queries Cashfree API, and idempotently activates Pro.
- `GET /purchase/orders` *(Auth)* — Lists up to 20 recent Pro orders for the user.

### Password & Support
- `POST /password/forgotpassword` — Generates single-use UUID token (and sends Brevo email if configured).
- `GET /password/verify/:uuid` — Validates active reset token.
- `POST /password/update/:uuid` — Marks token inactive and updates hashed password.
- `POST /password/change` *(Auth)* — Changes password after verifying `currentPassword`.
- `POST /support` *(Optional Auth)* — Persists support ticket entry.
- `GET /support/my-tickets` *(Auth)* — Returns last 10 support tickets for current user.

---

## Testing Notes

Backend tests in `tests/` (`auth.test.js`, `budget.test.js`, `expense.test.js`, `health.test.js`, `password.test.js`, `proMembership.test.js`) connect directly to MongoDB (`MONGO_URL` or `mongodb://127.0.0.1:27017/expense_tracker_test`) and use Supertest against `app.js`. Ensure a MongoDB instance is running before executing `npm test`.
