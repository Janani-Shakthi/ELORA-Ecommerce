# ELORA — Luxury Bridal & Evening Wear

A full-stack ecommerce portfolio project for a premium women's occasion-wear brand. ELORA brings together a responsive React storefront, customer accounts, a MySQL-backed shopping bag, saved delivery addresses, order management and a simulated checkout experience.

> **Portfolio demonstration:** ELORA does not process real payments. UPI, card and net-banking outcomes are simulated locally so the checkout journey can be demonstrated safely without payment credentials or a live gateway account.

## Tech stack

- **Frontend:** React 19, Vite, React Router
- **Backend:** Node.js, Express 5
- **Database:** MySQL 8
- **Authentication:** bcrypt password hashing and JWT in an HttpOnly session cookie
- **Validation:** Zod
- **Styling:** Responsive CSS with ELORA's warm luxury visual identity

## Features

- Responsive home and collection pages with product catalogue API integration
- Product browsing and shopping bag with quantity management
- Guest shopping bag and guest-to-account cart merge
- Customer registration, sign-in, session restoration and sign-out
- Saved delivery addresses with default-address management
- Authenticated checkout and server-calculated order totals
- Cash-on-delivery order placement
- Simulated UPI, card and net-banking payment choices
- Demo success and failure states (no external gateway or real transaction)
- Customer order history and order details
- Transactional order creation, stock validation and inventory updates

## Architecture

```text
frontend/       React + Vite storefront
backend/        Express REST API
database/       MySQL schema and seed data
img/            Shared brand and product assets
.github/        CI workflow
```

The frontend communicates with the Express API using credentialed requests. The backend owns authentication, product prices, cart data, stock checks, order totals and order creation. MySQL stores customer, catalogue, address, cart, order and payment records.

## Local setup

Requirements: Node.js 20+ and MySQL 8.

### 1. Database

Create the database and tables by running `database/schema.sql` in MySQL. Then run `database/seed.sql` to insert the sample ELORA products. Create a dedicated local database user and grant it access to the `elora` database.

### 2. Backend

```bash
cd backend
npm install
```

Copy `.env.example` to `.env`, then set your local MySQL credentials and a random JWT secret of at least 32 characters.

```bash
npm run dev
```

The API runs at http://localhost:5000. Check `GET /api/v1/health`.

### 3. Frontend

In a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

The Vite storefront runs at http://localhost:5173. The frontend API base URL can be overridden with `VITE_API_BASE_URL`; see `frontend/.env.example`.

Never commit real `.env` files, database passwords or JWT secrets.

## Simulated checkout

At checkout, customers can select UPI, card, net banking or cash on delivery.

- **Simulate successful payment** calls `POST /api/v1/payments/simulate`. The backend validates the signed-in customer's address and cart, recalculates totals from MySQL, checks stock, creates the order and a demo payment record in one transaction, updates inventory and clears the cart.
- **Simulate failed payment** displays a failure state in the frontend. It does not create an order, reserve stock or clear the cart.
- **Cash on delivery** uses `POST /api/v1/orders`.

No payment gateway SDK, API credentials, webhook or real-money transaction is used.

### How a real payment gateway would work

This project is designed so the simulated payment step can be replaced by a provider integration. In a production architecture, the backend would create a provider order using a server-side secret, the customer would complete payment in the provider's secure checkout, and the backend would verify the provider signature and confirm the payment using a trusted provider response or webhook. Secrets would remain on the server, and order/payment updates would be idempotent.

This explanation describes the intended integration architecture; it does not mean a live gateway is connected to ELORA.

## Main API routes

| Area | Endpoints |
|---|---|
| Health | `GET /api/v1/health` |
| Products | `GET /api/v1/products`, `GET /api/v1/products/:slug` |
| Authentication | `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `GET /api/v1/auth/me`, `POST /api/v1/auth/logout` |
| Cart | `GET /api/v1/cart`, `POST /api/v1/cart/items`, `PATCH /api/v1/cart/items/:productId`, `DELETE /api/v1/cart/items/:productId`, `POST /api/v1/cart/merge` |
| Addresses | `GET /api/v1/addresses`, `POST /api/v1/addresses`, `PATCH /api/v1/addresses/:id`, `POST /api/v1/addresses/:id/default`, `DELETE /api/v1/addresses/:id` |
| Orders | `POST /api/v1/orders`, `GET /api/v1/orders`, `GET /api/v1/orders/:orderNumber` |
| Demo payment | `POST /api/v1/payments/simulate` |

## Project status

- [x] React storefront and responsive layout
- [x] Express API and MySQL schema
- [x] Product catalogue API
- [x] Customer authentication and session handling
- [x] Guest and authenticated shopping bags
- [x] Delivery address management
- [x] Transactional COD checkout and order history
- [x] Simulated online payment success/failure experience
- [x] GitHub Actions frontend build and backend syntax checks
- [ ] Full local MySQL end-to-end regression testing
- [ ] Accessibility and cross-device review
- [ ] Deployment configuration

## Branch strategy

The original storefront is preserved on `main`. Full-stack React migration and ongoing development are isolated on `feature/react-migration`.

## License and project note

Created as a learning and portfolio project. Product names, catalogue content and brand presentation are sample ecommerce content.
