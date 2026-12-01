# ShopEase – Full-Stack E-Commerce Platform

> A role-based online store where customers browse and order products and admins manage the catalogue, orders and users.

**Web Development 3 – Capstone Project** · Team: `<add names>` · Repo: `<add GitHub link>`

---

## A. Problem Statement

**Problem:** Small and medium retailers often sell through chat apps, phone calls and spreadsheets. Orders get lost, stock counts go out of date, and customers cannot see the status of what they ordered.

**Target users:**
- Local shop owners/administrators who need one place to manage products, stock and orders.
- Customers who want to browse, order and track purchases online.

**Real-world use case:** A shop owner lists products with prices and stock. A customer registers, adds items to a cart and places an order. Stock reduces automatically, and the owner moves the order through Pending → Shipped → Delivered while the customer sees live status.

**Why it is needed:** It replaces manual order handling with a secure, role-controlled system that prevents overselling, keeps prices tamper-proof and gives both sides a clear view of every order.

---

## B. Solution & Technology Stack

### Solution
ShopEase is a MERN-stack application. A React single-page frontend talks to a REST API built with Express. Data is stored in MongoDB. Authentication uses JWT, and every protected route is checked for the user's role.

### Features Implemented
- Registration, login and profile management (JWT + bcrypt-hashed passwords)
- Role-based access control (`user`, `admin`)
- Product catalogue with search, category filter and pagination
- Persistent shopping cart (browser storage)
- Order placement with server-side price calculation and stock validation
- Order history and cancellation of pending orders (stock is restored)
- Admin dashboard: statistics, product CRUD, order status management, user management
- Centralised error handling and consistent JSON response format

### Technology Stack
| Layer | Technology | How it is used |
|---|---|---|
| Frontend | React 18, Vite, React Router | SPA, protected routes, role-based navigation |
| State | Context API | Auth session and cart state |
| HTTP client | Axios | API calls with JWT interceptor |
| Backend | Node.js, Express | REST API, routing, middleware |
| Database | MongoDB, Mongoose | Schemas for User, Product, Order |
| Auth | jsonwebtoken, bcryptjs | Stateless login, password hashing |
| Tooling | nodemon, dotenv, cors | Dev reload, config, cross-origin access |

---

## C. How to Run the Application

### Prerequisites
- [Node.js](https://nodejs.org) v18 or newer (includes npm)
- [MongoDB](https://www.mongodb.com/try/download/community) running locally **or** a free MongoDB Atlas connection string
- Git

### 1. Clone the repository
```bash
git clone https://github.com/<your-username>/<your-repo>.git
cd <your-repo>
```

### 2. Install dependencies
```bash
cd backend && npm install
cd ../frontend && npm install
```

### 3. Configure environment variables
```bash
# from the project root
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```
(On Windows PowerShell use `copy` instead of `cp`.)

`backend/.env`
| Variable | Description | Example |
|---|---|---|
| `PORT` | API port | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/shopease` |
| `JWT_SECRET` | Long random secret for signing tokens | `any_long_random_string` |
| `JWT_EXPIRES_IN` | Token lifetime | `7d` |
| `CLIENT_URL` | Allowed frontend origin (CORS) | `http://localhost:5173` |

`frontend/.env`
| Variable | Description | Example |
|---|---|---|
| `VITE_API_URL` | Base URL of the API | `http://localhost:5000/api` |

### 4. Database setup
Make sure MongoDB is running (or that your Atlas URI is in `MONGO_URI`). The database and collections are created automatically. To load demo data:
```bash
cd backend
npm run seed
```
This creates:

| Role | Email | Password |
|---|---|---|
| Admin | `admin@example.com` | `Admin@123` |
| User | `user@example.com` | `User@123` |

It also adds 6 sample products. **Warning:** the seed script clears existing users, products and orders.

### 5. Run the application
Open two terminals.
```bash
# Terminal 1 – backend
cd backend
npm run dev        # or: npm start

# Terminal 2 – frontend
cd frontend
npm run dev
```

### 6. Access URLs
| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:5000/api |
| Health check | http://localhost:5000/api/health |

---

## D. Actors / User Roles

| Actor | Responsibilities | Permissions |
|---|---|---|
| **Guest** (not logged in) | Explore the store | View products, register, login |
| **User / Customer** | Shop and track orders | Everything a guest can, plus: manage own profile, place orders, view own orders, cancel own pending orders |
| **Admin** | Run the store | Everything above for data they own, plus: create/update/delete products, view all orders and change their status, view and delete users, view dashboard statistics |

Notes:
- Public registration always creates a `user`. Admins are created only through the seed script or directly in the database.
- Admins cannot delete themselves or other admin accounts from the UI.

---

## E. Actor-Wise API Documentation

**Base URL:** `http://localhost:5000/api`
**Content type:** `application/json`
**Authentication:** Protected endpoints require `Authorization: Bearer <JWT>`.

All responses follow this shape:
```json
{ "success": true, "message": "Human readable message", "data": {} }
```
Errors return `success: false` with a `message` and the matching status code (`400` validation, `401` not authenticated, `403` wrong role, `404` not found).

---

### Actor: Guest (Public)

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/users/register` | Register a new customer account | None |
| POST | `/users/login` | Login and receive JWT | None |
| GET | `/products` | Browse products (`?search=&category=&page=&limit=`) | None |
| GET | `/products/:id` | View a single product | None |
| GET | `/health` | API health check | None |

#### `POST /api/users/register`
Request:
```json
{ "name": "Riya Sharma", "email": "riya@example.com", "password": "secret123", "address": "Delhi, India" }
```
Response `201`:
```json
{
  "success": true,
  "message": "Registered successfully",
  "data": {
    "user": { "id": "665f1c...", "name": "Riya Sharma", "email": "riya@example.com", "role": "user", "address": "Delhi, India" },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

#### `POST /api/users/login`
Request:
```json
{ "email": "user@example.com", "password": "User@123" }
```
Response `200`:
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { "id": "665f1c...", "name": "Demo User", "email": "user@example.com", "role": "user", "address": "Delhi, India" },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```
Error `401`: `{ "success": false, "message": "Invalid email or password" }`

#### `GET /api/products?search=key&category=Electronics&page=1&limit=12`
Response `200`:
```json
{
  "success": true,
  "message": "Products fetched",
  "data": {
    "products": [
      { "_id": "665f2a...", "name": "Mechanical Keyboard", "description": "RGB backlit, blue switches", "price": 3299, "category": "Electronics", "stock": 15 }
    ],
    "total": 1, "page": 1, "pages": 1
  }
}
```

---

### Actor: User / Customer
All endpoints below require a valid token with role `user` (or `admin` for profile).

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/users/profile` | View own profile | Any logged-in user |
| PUT | `/users/profile` | Update name, address or password | Any logged-in user |
| POST | `/orders` | Place an order | Logged-in user |
| GET | `/orders/my-orders` | List own orders | Logged-in user |
| GET | `/orders/:orderId` | View one of own orders | Logged-in user |
| PUT | `/orders/:orderId/cancel` | Cancel own pending order | Logged-in user |

#### `GET /api/users/profile`
Response `200`:
```json
{
  "success": true,
  "message": "Profile fetched",
  "data": { "id": "665f1c...", "name": "Demo User", "email": "user@example.com", "role": "user", "address": "Delhi, India" }
}
```

#### `PUT /api/users/profile`
Request (all fields optional):
```json
{ "name": "Riya S.", "address": "Noida, India", "password": "newpass123" }
```
Response `200`:
```json
{ "success": true, "message": "Profile updated", "data": { "id": "665f1c...", "name": "Riya S.", "email": "riya@example.com", "role": "user", "address": "Noida, India" } }
```

#### `POST /api/orders`
Request:
```json
{
  "items": [ { "productId": "665f2a...", "quantity": 2 } ],
  "shippingAddress": "Delhi, India"
}
```
Response `201`:
```json
{
  "success": true,
  "message": "Order placed successfully",
  "data": { "orderId": "ORD-1001", "status": "Pending", "totalAmount": 6598 }
}
```
Errors: `400` `Insufficient stock for Mechanical Keyboard`, `404` `Product not found`, `401` `Not authorized, token missing`.
Prices are always read from the database, never from the request.

#### `GET /api/orders/my-orders`
Response `200`:
```json
{
  "success": true,
  "message": "Orders fetched",
  "data": [
    {
      "orderId": "ORD-1001",
      "items": [ { "name": "Mechanical Keyboard", "price": 3299, "quantity": 2 } ],
      "shippingAddress": "Delhi, India",
      "totalAmount": 6598,
      "status": "Pending",
      "createdAt": "2026-11-30T10:15:00.000Z"
    }
  ]
}
```

#### `GET /api/orders/:orderId`
Returns one order object (same shape as above) or `404 Order not found`.

#### `PUT /api/orders/:orderId/cancel`
Response `200`:
```json
{ "success": true, "message": "Order cancelled", "data": { "orderId": "ORD-1001", "status": "Cancelled" } }
```
Error `400`: `Only pending orders can be cancelled`. Stock is restored on cancel.

---

### Actor: Admin
All endpoints require a token whose role is `admin`. Other roles receive `403 Access denied for your role`.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/admin/stats` | Dashboard totals |
| GET | `/admin/users` | List all users |
| DELETE | `/admin/users/:id` | Delete a user |
| GET | `/admin/orders` | List all orders (`?status=Pending`) |
| PUT | `/admin/orders/:orderId/status` | Update order status |
| POST | `/products` | Create product |
| PUT | `/products/:id` | Update product |
| DELETE | `/products/:id` | Delete product |

#### `GET /api/admin/stats`
Response `200`:
```json
{ "success": true, "message": "Stats fetched", "data": { "users": 12, "products": 6, "orders": 30, "revenue": 84500 } }
```

#### `GET /api/admin/users`
Response `200`: `data` is an array of users (`_id`, `name`, `email`, `role`, `address`, `createdAt`). Passwords are never returned.

#### `DELETE /api/admin/users/:id`
Response `200`: `{ "success": true, "message": "User deleted", "data": null }`
Error `400`: `You cannot delete yourself`.

#### `GET /api/admin/orders?status=Pending`
Response `200`: `data` is an array of orders, each with `user: { name, email }`.

#### `PUT /api/admin/orders/:orderId/status`
Request:
```json
{ "status": "Shipped" }
```
Allowed values: `Pending`, `Shipped`, `Delivered`, `Cancelled`.
Response `200`:
```json
{ "success": true, "message": "Order status updated", "data": { "orderId": "ORD-1001", "status": "Shipped" } }
```

#### `POST /api/products`
Request:
```json
{ "name": "Desk Lamp", "description": "LED lamp", "price": 899, "category": "Home", "stock": 20 }
```
Response `201`:
```json
{ "success": true, "message": "Product created", "data": { "_id": "665f3b...", "name": "Desk Lamp", "price": 899, "category": "Home", "stock": 20 } }
```

#### `PUT /api/products/:id`
Request: any subset of product fields, e.g. `{ "price": 799, "stock": 35 }`.
Response `200`: `{ "success": true, "message": "Product updated", "data": { ...updated product } }`

#### `DELETE /api/products/:id`
Response `200`: `{ "success": true, "message": "Product deleted", "data": null }`

---

## Folder Structure
```
shopease/
├── backend/
│   ├── config/db.js
│   ├── controllers/        # user, product, order, admin logic
│   ├── middleware/         # auth (JWT + roles), error handling
│   ├── models/             # User, Product, Order (Mongoose)
│   ├── routes/
│   ├── seed.js             # demo data + admin account
│   ├── server.js
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/Navbar.jsx
│   │   ├── pages/          # Products, Login, Register, Cart, Orders, Profile, Admin
│   │   ├── api.js          # Axios instance with JWT interceptor
│   │   ├── context.jsx     # Auth + Cart providers
│   │   └── App.jsx
│   └── .env.example
├── .gitignore
└── README.md
```

## Security Notes
- Passwords hashed with bcrypt; never returned by the API.
- JWT verified on every protected route; role checked via `authorize()` middleware.
- Order totals computed server-side from database prices.
- `.env` files are git-ignored; only `.env.example` is committed.

## Team Members & Contributions
| Name | Contribution |
|---|---|
| `<Name 1>` | `<e.g., Auth, user APIs>` |
| `<Name 2>` | `<e.g., Products and orders APIs>` |
| `<Name 3>` | `<e.g., React frontend, admin dashboard>` |
