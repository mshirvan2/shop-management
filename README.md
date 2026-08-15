# Ledgerly — Shop Management, Inventory & Profit Tracking (SaaS)

Production-ready multi-tenant SaaS built with **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS**, **shadcn/ui**, **MongoDB + Mongoose**, **Auth.js (Credentials + JWT)**, **React Hook Form + Zod**, **Zustand**, **Framer Motion**, **TanStack Table**, **Recharts**, **SheetJS**, and **Server Actions**.

One account = one shop. Every query is automatically scoped to the authenticated account's `_id` (`shopId`), derived from the server session — never trusted from the client.

## Features

- **Auth** — Register / Login / Logout, bcrypt hashing, JWT sessions, middleware-protected routes.
- **Dashboard** — 20+ KPI cards (today/weekly/monthly/yearly/overall revenue, profit, expenses, net profit, receivables, payables, inventory value, counts, low/out-of-stock) + Recharts (30-day revenue/profit area, monthly overview bars, profit trend, top products & customers) + latest sales/purchases.
- **Customers / Suppliers** — CRUD, ledgers, purchase & payment history, outstanding balances, profit generated, search + pagination.
- **Products** — CRUD, categories, SKU/barcode, purchase/selling price, live profit %, min-stock, low-stock badges, per-product inventory history, manual stock adjustment.
- **Purchases / Sales** — Multi-line invoice builder, auto totals, auto stock in/out, auto per-item & invoice profit, remaining amounts, printable invoices.
- **Expenses / Payments** — CRUD, categories, customer receipts & supplier payments with automatic balance recalculation.
- **Reports** — 15 reports (sales, purchases, expenses, profit, net profit, customer profit, supplier purchases, inventory, low stock, payments, receivables, payables, top products/customers, most profitable) with date presets + Excel/CSV/Print export.
- **UX** — Light/Dark mode, glassmorphism, command palette (⌘K global search), toasts, confirmation dialogs, empty states, loading skeletons, breadcrumbs, responsive layout.

## Business logic

- **Purchase** → increases stock, writes inventory history, updates supplier balance, computes remaining.
- **Sale** → validates & decreases stock, writes inventory history, computes item + invoice profit, updates customer balance, computes remaining.
- **Customer balance** = opening + Σ sales − Σ receipts. **Supplier balance** = opening + Σ purchases − Σ payments.
- **Net profit** = sales profit − expenses. **Inventory value** = Σ (purchase price × stock).

## Getting started

```bash
# 1. Install
npm install

# 2. Configure environment
cp .env.example .env.local
#   MONGODB_URI  — your MongoDB connection string
#   AUTH_SECRET  — generate with: openssl rand -base64 32

# 3. Run (make sure MongoDB is running)
npm run dev        # http://localhost:3000

# Production
npm run build && npm run start
```

Open `/register`, create your shop account, and you're in. Mongoose creates indexes automatically in development.

## Architecture

```
src/
  app/            App Router — (auth) & (app) route groups, pages
  actions/        Server Actions (auth, CRUD, business logic, reports, search, dashboard)
  services/       Domain services (balances, inventory, pagination/query)
  models/         Mongoose models (all collections carry shopId)
  validators/     Zod schemas
  components/     ui/ (shadcn), shared/, layout/, dashboard/, products/
  hooks/ store/   React hooks + Zustand stores
  lib/            db connection, auth config, session, utils, constants, dates
  types/          Shared TypeScript types
```

## Security

- `shopId` is always read from the authenticated Auth.js session (`getShopId` / `requireShopId`).
- Every model includes an indexed `shopId`; every query filters by it.
- All mutations validate input with Zod before touching the database.
