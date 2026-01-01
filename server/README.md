# Server Payment Integration

This document explains how payments are handled by the server and how to use the offline bank-transfer flow and Paystack checkout flow.

**Files**:
- [server/src/payments.js](server/src/payments.js)

**Environment variables** (recommended to set in production)
- `PAYEE_ACCOUNT_NAME` — recipient account name (default: Nwafor Chidinma Mercy)
- `PAYEE_BANK` — recipient bank name (default: Guaranty trust bank)
- `PAYEE_ACCOUNT_NUMBER` — recipient account number (default: 0947435955)
 - (No external payment provider keys) — this project currently uses the offline bank-transfer flow and Paystack.
- `FRONTEND_URL` — Frontend base URL used in success/cancel redirects
 - `PAYSTACK_SECRET_KEY` — Paystack secret key (Bearer) used for API calls
 - `PAYSTACK_WEBHOOK_SECRET` — Paystack webhook secret for verifying webhooks

Payment flows
- Offline bank transfer (manual): customers POST to `/api/payments/offline` to create an order and receive bank instructions and a stable `reference` (externalId). The server stores the order (via Prisma if configured, otherwise in `server/orders.json`) with status `pending`.
- Paystack Checkout / Inline (recommended): the frontend initializes a Paystack transaction via `POST /api/paystack/initialize` and opens the inline widget. Webhook events update order status to `paid` automatically when configured.

Offline flow details
- Endpoint: `POST /api/payments/offline`
- Payload (JSON):

  {
    "items": [{ "productId": "abc", "name": "Thing", "price": 12.5, "quantity": 1 }],
    "total": 12.5,
    "contact": { "name": "Customer", "email": "c@example.com" }
  }

- Response: status `201` with `{ order, instructions }` where `instructions` contains:
  - `accountName` — payee name (from `PAYEE_ACCOUNT_NAME`)
  - `bank` — payee bank (from `PAYEE_BANK`)
  - `accountNumber` — payee account number (from `PAYEE_ACCOUNT_NUMBER`)
  - `reference` — the external reference customers must include in the bank transfer
  - `note` — human-friendly note

Example curl (create offline order):

```bash
curl -X POST http://localhost:3000/api/payments/offline \
  -H "Content-Type: application/json" \
  -d '{"items":[{"productId":"p1","name":"Widget","price":10.0,"quantity":1}],"total":10.0,"contact":{"email":"buyer@example.com"}}'
```

Verifying offline payments (merchant workflow)
- The server only provides instructions and records a `pending` order. Because bank transfers are external, the merchant must:
  1. Reconcile incoming bank transfers in their bank portal using the `reference` returned to the customer.
 2. Once payment is confirmed, mark the corresponding order as `paid` in the database. If you use Prisma, update the `order` record's `status` to `paid` and optionally save payment metadata (transaction id, clearedAt). If you rely on file fallback, update `server/orders.json` accordingly.

Notes & recommendations
- Keep `PAYEE_ACCOUNT_NUMBER` secret in environment configuration; do not commit it to source control.
- Consider masking or showing partial account numbers in logs and the frontend if you need to display them (for example, show only last 4 digits).
- For automated reconciliation, integrate your bank's API or use a payment provider that supports direct bank transfers with callbacks.
- Stripe flows are handled in the same file — when `STRIPE_WEBHOOK_SECRET` is set, webhook events update order status automatically (see `checkout.session.completed`).

Next steps
- I can add a small script or `curl`-based test to mark an order as paid for local testing, or update the frontend to display the `instructions.reference` on the confirmation page. Which would you like?

Testing with real bank transfers
- Overview: the offline flow returns bank instructions (account name, bank, account number) and a stable `reference`. To test with a real transfer you must send an actual bank transfer from your bank account to the `accountNumber` returned in the `instructions` and include the `reference` in the transfer description.

- Recommended steps to test end-to-end:
  1. Start the server locally and set the payee account in env vars (or rely on defaults):

```powershell
# from server/ directory (Windows PowerShell)
$env:PAYEE_ACCOUNT_NAME = 'Your Recipient Name'
$env:PAYEE_BANK = 'Your Bank'
$env:PAYEE_ACCOUNT_NUMBER = '1234567890'
$env:PORT = '3000'
$env:ENABLE_DEV_ENDPOINTS = 'true'        # enable dev admin endpoints for testing
$env:ADMIN_TOKEN = 'your-secure-token'    # required to call admin endpoints
npm run dev
```

  2. Create an offline order (customer): POST to `/api/payments/offline` (use the `test-offline.ps1` script or `curl`). The response contains `instructions.reference`.
  3. From your bank, make the transfer to the displayed `accountNumber`, and include the `reference` in the transfer description.
  4. Verify the incoming transfer in your bank portal (most banks show the transfer description/reference). Confirm the amount and reference match the order.
  5. Mark the order as paid in the server:
     - For local testing you can use the admin endpoint (only available when `ENABLE_DEV_ENDPOINTS=true` and `ADMIN_TOKEN` set):

```bash
curl -X POST http://localhost:3000/api/payments/dev/mark-paid \
  -H "Content-Type: application/json" \
  -H "x-admin-token: your-secure-token" \
  -d '{"externalId":"ORD-...reference..."}'
```

     - Or update your database via Prisma or your admin UI to set `status = 'paid'` and save payment metadata (bank transaction id, paidAt).

- Verifying transactions (recommended approaches):
  - Manual reconciliation: use the `reference` and amount to locate the bank transaction in your bank's portal, then update the order status manually.
  - CSV / statement import: download bank statement CSV and match rows by reference/amount to automate reconciliation.
  - Bank API: if your bank offers APIs (or PSD2/open-banking), integrate to pull transactions programmatically and match on `reference`.
  - Payment provider with bank-transfer callbacks: consider a provider (e.g., Stripe ACH/SEPA or local providers) that can issue transfers and send callbacks/webhooks when transfers clear.

Security & production notes
- Do NOT enable `ENABLE_DEV_ENDPOINTS` in production. The admin token and dev endpoints are intended for local testing only.
- Keep `ADMIN_TOKEN` and `PAYEE_ACCOUNT_NUMBER` in a secure environment (not in source control). Use a secrets manager when possible.
- For production reconciliation, avoid manual marking where possible — prefer automated callbacks or bank APIs for reliability and audit trails.

If you want, I can:
- Add an admin UI page to reconcile incoming transfers by uploading a bank CSV and matching references automatically.
- Add a small webhook/receipt-upload endpoint so merchants can attach bank transaction screenshots to orders for manual review.
- Integrate with a specific bank API or payment provider — tell me which provider and I'll draft an integration plan.
# 9-to-Thrive Backend (Minimal)

This is a minimal Express backend used for local development and to replace `mockProducts.ts` with a simple API.

Quick start:

```bash
cd server
npm install
npm run dev
```

API endpoints:
- `GET /api/health` - health check
- `GET /api/products` - list products with query params: `q`, `category`, `minPrice`, `maxPrice`, `minRating`, `inStock` (true|false), `sort`, `page`, `pageSize`
- `GET /api/products/:id` - get single product
 - `POST /api/orders` - create an order (guest or include Bearer token to associate with user)
 - `GET /api/orders` - list authenticated user's orders (requires Bearer token)
 - `GET /api/orders/:id` - get single order (requires Bearer token)
 - `POST /api/payments/webhook` - payment webhook stub (logs payload)

Database (Prisma / SQLite):

This project includes a Prisma schema at `server/prisma/schema.prisma` and a seed script.

To enable DB persistence locally:

```bash
cd server
npm install
# generate Prisma client
npx prisma generate
# create SQLite DB and run migrations (first-time)
npx prisma migrate dev --name init --preview-feature
# seed products from server/src/products.json
node prisma/seed.js
# then start the server
npm run dev
```

The server will prefer the database when available but will fall back to the file-based `server/src/products.json` and `server/src/users.json` if Prisma client is not generated or DB isn't seeded.

This is intentionally minimal; next steps: add auth, DB persistence, orders endpoints, and Swagger docs.
