# 🍔 FoodApp — Online Food Ordering System

A full-stack food ordering web app built with the MERN stack. Supports Arabic & English, order tracking, and an admin dashboard.

---

## Tech Stack

**Backend:** Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs, Upstash Redis (rate limiting)  
**Frontend:** React, Vite, Zustand, TanStack Query, React Router, i18next, Axios

---

## Features

- 🍽️ Full menu with categories, images, and prices
- 🛒 Cart with quantity controls (persisted in localStorage)
- 🔐 User authentication (register / login / JWT)
- 💳 Payment options — Cash on Delivery or Online
- 📦 Order status tracking with visual progress bar
- 🛠️ Admin dashboard — manage menu items and orders
- 🌐 Arabic & English with full RTL support

---

## Project Structure

```
food-ordering-app/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── server.js
└── frontend/
    └── src/
        ├── api/
        ├── components/
        ├── context/
        ├── i18n/
        └── pages/
            └── admin/
```

---

## Getting Started

### 1. Backend

```bash
cd backend
npm install
```

Create a `.env` file:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/foodapp
JWT_SECRET=your_secret_key
CLIENT_URL=http://localhost:5173
UPSTASH_REDIS_REST_URL=your_upstash_url
UPSTASH_REDIS_REST_TOKEN=your_upstash_token
```

```bash
npm run dev
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

App runs at `http://localhost:5173`. API calls proxy to `http://localhost:5000`.

---

## API Overview

| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/menu` | Public |
| POST | `/api/menu` | Admin |
| POST | `/api/orders` | User |
| GET | `/api/orders/my` | User |
| GET | `/api/orders/all` | Admin |
| PUT | `/api/orders/:id/status` | Admin |
| GET | `/api/admin/stats` | Admin |

---

## Default Admin Account

```
Email:    admin@foodapp.com
Password: admin123
```

> Create this account via the `/api/auth/register` endpoint and manually set `role: "admin"` in MongoDB.

---

## License

MIT
