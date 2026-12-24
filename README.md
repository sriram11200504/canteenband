# Campus Canteen Delivery Quote & Burst Orders

Full-stack technical assessment project containing:
- **Part 1 (`/backend` & `/frontend`)**: Campus Canteen Delivery Quote REST API (Node.js, Express, TypeScript, Zod) and React frontend (Vite, TypeScript).
- **Part 2 (`/dsa`)**: `firstBurstCustomer` algorithm and unit tests in JavaScript.

---

## Running Locally

### Prerequisites
- Node.js v20+ (tested on v22.12.0)
- npm

### 1. Backend API
```bash
cd backend
npm install
npm run dev
```
The API runs on `http://localhost:3001`.

Run backend unit and API integration tests:
```bash
cd backend
npm test
```

### 2. Frontend
In a separate terminal:
```bash
cd frontend
npm install
npm run dev
```
The React app runs on `http://localhost:5173` and proxies `/api/*` requests to `http://localhost:3001`.

### 3. Part 2: Burst Orders (DSA)
```bash
node --test dsa/burstOrders.test.js
```

---

## What Was Built

### Part 1: Campus Canteen Delivery Quote
- **Backend (`/backend`)**:
  - `src/pricing.ts`: Pure `calculateDeliveryQuote` and `calculateHaversineMeters` functions implementing Haversine distance, 3,000 m delivery range check, small-order surcharge (< ₹150), distance-stepped delivery fee (₹20 base + ₹5 per started 250 m beyond 500 m), night fee (10% rounded up for 22:00–05:59), and free delivery threshold (≥ ₹500).
  - `src/app.ts`: Express app with `GET /api/canteens`, `POST /api/quotes`, and `GET /api/quotes?canteen=<slug>`, validated with Zod.
  - `src/pricing.test.ts` & `src/app.test.ts`: 12 Vitest tests (7 pricing unit tests + 5 Supertest API integration tests).
- **Frontend (`/frontend`)**:
  - Simple, mobile-friendly React interface with canteen selection, rupee cart input (converted to paise), latitude/longitude inputs with browser Geolocation (`Use my location`), 24-hour order time defaulting to current time, client-side validation, loading/error states, price breakdown, and a filterable recent quotes list.

### Part 2: Burst Orders (`/dsa`)
- `dsa/burstOrders.js`: `firstBurstCustomer(orders, k, windowMins)` using a per-customer timestamp list to check the last `k` orders in $O(1)$ per order ($O(N)$ total time, $O(N)$ space).
- `dsa/burstOrders.test.js`: 5 unit tests using Node's built-in test runner covering ordering, strict `< windowMins` boundary, `k = 1`, empty input, and sliding windows.

---

## Trade-offs Made
- **In-memory quote store**: Keeps setup zero-dependency and fast to test. Quotes reset on server restart; swapping `QuoteStore` for SQLite or Postgres is straightforward.
- **Plain CSS & `fetch`**: Chose plain CSS and native `fetch` over Tailwind/UI libraries or TanStack Query to keep the frontend minimal and easy to inspect.
- **Storing all timestamps per customer in `dsa/burstOrders.js`**: Checking `times[times.length - k]` keeps the code simple and $O(N)$ time/space; if memory were tighter for huge `N` and small `k`, a fixed-size ring buffer of size `k` per customer would bound space to $O(\text{customers} \times k)$.

---

## How AI Tools Were Used
- Used an AI coding assistant (Antigravity) to scaffold the TypeScript/Express/Vite project structure, draft the Zod validation schema, React components, unit/integration tests, and README, and then reviewed and verified all pricing edge cases, API status codes, and test outputs directly.

---

## What I Would Improve With More Time
- Persist quotes in SQLite so data survives restarts.
- Add frontend component/E2E tests (e.g. React Testing Library or Playwright).
- Add a canteen map picker or preset hostel/department coordinates so students don't have to type coordinates manually if geolocation is blocked.
