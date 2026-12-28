# Build-and-Deploy-Ecommerce-Website-With-HTML-CSS-JavaScript



## About this course
LEARN HOW TO BUILD AND DEPLOY FULL RESPONSIVE ECOMMERCE WEBSITE USING HTML CSS & JAVASCRIPT. This is a free HTML CSS Course. And in this course we will learn how to build and deploy a full multipage ecommerce website completely from scratch step by step. Will Create from responsive navbar using html CSS JavaScript to responsive footer in one video.

## Why This Course?
- Responsive Ecommerce Website Tutorial Using HTML CSS & JavaScript.
- Completely For Beginners.
- Multipage Ecommerce Website Project.
- Best Beginner Friendly Free Course On YouTube.
- Learn How to build amazing professional and responsive websites.
- Learn the fundamentals of web design.
- Modern CSS, including flexbox and CSS Grid for layout.
- Modern CSS techniques to create stunning designs and effects.
- How to use common components and layout patterns for professional website design and development.
- Advanced responsive design using media queries.
- And Many More.

## Sections
- Part1: Responsive Home Page Design.
- Part2: Shop Page & Single Product Page.
- Part3: Blog Page.
- Part4: About Page.
- Part5: Contact Us.
- Part6: Ecommerce Shopping Cart.

Here you will find all the images I'm using to create this responsive ecommerce website. In future image folder can update.

Get the full source code from [here1](https://www.buymeacoffee.com/tech2etc/e/50932).

Get the full source code from [here2](https://ko-fi.com/s/06e4db9e09).


---

# ELORA Full-Stack Migration

The original HTML/CSS/JavaScript storefront is preserved on `main`. Active full-stack development takes place on `feature/react-migration`.

## Planned architecture

- **Frontend:** React, Vite, React Router
- **Backend:** Node.js, Express
- **Database:** MySQL 8
- **Authentication:** bcrypt password hashing and JWT-based sessions
- **Payments:** Razorpay test mode after order APIs are implemented

## Repository structure

```text
frontend/       React + Vite application
backend/        Express REST API
database/       MySQL schema and seed scripts
img/            Shared ELORA brand and product assets
```

## Local setup

Requirements: Node.js 20 or later and MySQL 8.

### 1. Frontend

```bash
cd frontend
npm install
npm run dev
```

The Vite development server starts at http://localhost:5173.

### 2. Database

Create a local MySQL database and run `database/schema.sql` using a MySQL client. Then run `database/seed.sql` to add the three initial ELORA gowns. Create a dedicated local database user and grant it access to the `elora` database.

### 3. Backend

```bash
cd backend
npm install
```

Copy `.env.example` to `.env`, update the local database credentials and set a long random JWT secret. Then run:

```bash
npm run dev
```

The API starts at http://localhost:5000. Check `GET /api/v1/health` after MySQL is configured. The public catalogue is available at `GET /api/v1/products`; a single product can be retrieved at `GET /api/v1/products/:slug`.

Never commit real `.env` files, database passwords, JWT secrets or payment keys.

## Migration status

- [x] Create isolated React migration branch
- [x] Scaffold React + Vite frontend
- [x] Add shared React navigation and layout foundation
- [x] Scaffold Express API and MySQL connection pool
- [x] Add initial relational database schema
- [x] Build initial React home and collection pages with ELORA product cards
- [x] Add browser-persisted shopping bag with quantity updates and removal
- [ ] Migrate remaining editorial and contact page content
- [ ] Implement authentication and authorization
- [x] Implement public product listing and product-by-slug API
- [x] Implement authenticated customer address management API
- [ ] Implement coupon APIs
- [x] Implement transactional customer order creation and order history APIs
- [x] Implement authenticated database-backed customer cart API
- [x] Connect React home and collection pages to the product API with preview fallback
- [x] Connect signed-in customer shopping bags to the backend cart API
- [x] Add guest-to-account cart merge
- [x] Add cash-on-delivery checkout using server-validated orders\n- [x] Add Razorpay test-mode order creation and signature verification
- [x] Add raw-body signature-verified Razorpay webhook handling with duplicate-event protection
- [ ] Add tests, accessibility checks and deployment configuration


### Customer authentication API

The backend now includes the first customer authentication endpoints under `/api/v1/auth`:

- `POST /register` — validates registration input, hashes passwords with bcrypt, creates a customer account, and issues an HttpOnly session cookie.
- `POST /login` — verifies credentials and issues the session cookie.
- `GET /me` — returns the current active customer from the signed session.
- `POST /logout` — clears the session cookie.

The session token is stored in an HttpOnly cookie rather than browser localStorage. Configure `JWT_SECRET` with a random secret of at least 32 characters in the local backend environment. Never commit the real secret. The React storefront now includes sign-in and registration screens, a customer account view, and session restoration through the `/me` endpoint. The browser sends credentials with API requests so the HttpOnly session cookie is used without exposing the JWT to JavaScript. End-to-end database testing is still pending.


### Customer shopping bag API

Signed-in customers use a database-backed shopping bag at `/api/v1/cart`. The API requires the HttpOnly customer session cookie:

- `GET /cart` — returns the signed-in customer's items and subtotal.
- `POST /cart/items` — adds a product by `productSlug` and quantity.
- `PATCH /cart/items/:productId` — sets a quantity; use zero to remove the item.
- `DELETE /cart/items/:productId` — removes an item.

Product prices and available stock are read from MySQL. The API validates quantities and prevents adding more items than the current stock. Guest shopping bags remain browser-local. After registration or sign-in, the storefront submits guest item slugs and quantities to `POST /cart/merge`. The server validates every product and stock level inside a transaction; if any item cannot be merged, the entire merge is rolled back and the guest bag is preserved on the device.


- `POST /cart/merge` — merges a guest bag into the authenticated customer's database bag. The merge is transactional: products and stock are validated before changes are committed. If a product is unavailable or stock is insufficient, the merge is rolled back and the guest bag is retained in browser storage.


### Customer delivery addresses

Authenticated customers can manage their own saved delivery addresses under `/api/v1/addresses`:

- `GET /addresses` — list the signed-in customer's addresses.
- `POST /addresses` — add an address; the first address is automatically made default.
- `PATCH /addresses/:id` — update an address owned by the signed-in customer.
- `POST /addresses/:id/default` — set the customer's default delivery address.
- `DELETE /addresses/:id` — delete an address; if the default is deleted, the newest remaining address becomes default.

Address ownership is always derived from the authenticated session, never from a client-supplied user ID. Default-address changes are performed in a transaction.


### Orders and checkout

The authenticated order API is available under `/api/v1/orders`:

- `POST /orders` — creates a cash-on-delivery order from the signed-in customer's database cart and a saved address. The request accepts only `addressId`; product prices, quantities, stock and totals are recalculated from MySQL.
- `GET /orders` — lists the signed-in customer's orders.
- `GET /orders/:orderNumber` — returns one of the signed-in customer's orders and its item snapshot.

Order creation runs in a MySQL transaction: it locks and validates the address, cart and products, records an immutable shipping-address snapshot and item prices, decrements stock, creates a COD payment record, and clears the cart. If any step fails, the transaction rolls back. Cash on delivery is the only checkout method enabled at this stage. Razorpay is not enabled until its order creation, signature verification and webhook flow are implemented.

### Razorpay test-mode payments

The React checkout now offers both cash on delivery and Razorpay test checkout. The backend creates Razorpay Orders server-side, reserves the selected cart items in a database transaction, and stores the provider order ID against the ELORA order. The browser receives only the public Razorpay Key ID.

After checkout, the backend verifies the HMAC-SHA256 payment signature against the provider order ID stored in MySQL and fetches the payment from Razorpay before updating the payment record. A payment is marked paid only when the provider reports it as captured. The webhook endpoint verifies the signature against the original raw request body and records event IDs in `razorpay_webhook_events` to make webhook delivery idempotent.

Before testing locally:

1. Run `database/razorpay_webhook_migration.sql` against the `elora` database.
2. Add Razorpay **test-mode** Key ID and Key Secret to `backend/.env` using the names in `backend/.env.example`. Never commit this file or share the secret in chat.
3. Configure a Razorpay test webhook pointing to `/api/v1/payments/razorpay/webhook`, subscribe to `payment.captured` and `payment.failed`, and set the same webhook secret in `RAZORPAY_WEBHOOK_SECRET`.
4. Start the backend and frontend, then complete a test payment. Confirm the payment is captured in the Razorpay test dashboard and that ELORA shows the order as paid.

The integration is not production-ready yet. It still needs full local MySQL end-to-end testing, payment-failure recovery/stock-release handling, automated payment tests, and production webhook/deployment configuration. Do not use live Razorpay credentials or accept real customer payments at this stage.
