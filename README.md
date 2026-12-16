# ProductHub — Product Management App

A full-stack Product Management application built with **Next.js (App Router)**, **Redux Toolkit (RTK Query)**, **Node.js**, **Express**, and **MongoDB**. Users can sign up, manage a two-level Category / Sub-category tree, create and edit products with compulsory RAM variants and Cloudinary images, browse with search/filter/infinite scroll, and manage a personal wishlist.

---

## Live Links

- **GitHub Repository:** [https://github.com/Siyad-S/product_management_app](https://github.com/Siyad-S/product_management_app)
- **Frontend (Vercel):** [https://productmanagementappclient.vercel.app](https://productmanagementappclient.vercel.app)
- **Backend API (Vercel):** [https://server-pearl-eight-74.vercel.app](https://server-pearl-eight-74.vercel.app)
- **Health Check:** [https://server-pearl-eight-74.vercel.app/api/health](https://server-pearl-eight-74.vercel.app/api/health)

---

## Features

- **Authentication (`HttpOnly` Cookie JWT):** Signup, login, session persistence (`/api/auth/me`), and logout (`/api/auth/logout`) using `HttpOnly`, `SameSite` cookies and `bcryptjs` password hashing.
- **Category & Sub-category Tree:** Create, edit (via modals), and soft-delete categories and sub-categories with live counts, custom `variantAttributes` per sub-category (e.g. `RAM (GB)`, `Capacity, Star Rating`, `Size, Color`), and deletion protection for non-empty categories.
- **Products & Dynamic Variants:** Create and edit products with at least one variant matching the selected sub-category's `variantAttributes` (`attributes`, `price`, `qty`, with legacy `ram` support), duplicate-variant prevention, and soft-delete with confirmation modals.
- **Cloudinary Image Upload & Cleanup:** Upload product images (`JPG`, `PNG`, `WEBP`, `GIF`, max 5 MB) via `multer` memory storage to Cloudinary (`product-management-app` folder). Replacing, clearing, or deleting a product automatically cleans up the previous Cloudinary asset.
- **Browse, Search, Multi-Select Filter & Scroll Pagination:** Debounced product search, sticky multi-select sub-category sidebar filter (collapsible on mobile), URL-synced query parameters (`?search=&subCategory=id1,id2`), and infinite scroll pagination (`IntersectionObserver`, 3 items per page).
- **Wishlist:** Optimistic heart toggle on product cards and detail pages, navbar count badge, and a dedicated `/wishlist` view with infinite scroll.
- **Responsive & Animated UI:** Mobile-first layout (down to `<355px`) with Framer Motion page transitions, modal portals, and Sonner toast notifications.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Framer Motion, Lucide React, Sonner |
| **State & Data** | Redux Toolkit, RTK Query (`credentials: 'include'`) |
| **Backend** | Node.js, Express 5, MongoDB, Mongoose |
| **Auth & Security** | `jsonwebtoken` (`HttpOnly` cookie + Bearer fallback), `bcryptjs`, CORS with credentials |
| **Media Upload** | `multer` (memory storage), `cloudinary` v2 |
| **Hosting** | MongoDB Atlas + Vercel (`/server` and `/client` projects) |

---

## Folder Structure

```text
product_management_app/
├── client/                     # Next.js frontend
│   ├── src/
│   │   ├── app/                # App Router pages (/login, /signup, /products, /categories, /wishlist)
│   │   ├── components/         # Navbar, AuthGuard, ProductCard, ProductForm, Providers, ui/
│   │   ├── lib/                # Constants, formatPrice (Rs.), formatVariant
│   │   ├── store/              # Redux store, authSlice, RTK Query api.ts
│   │   └── types/              # Shared TypeScript interfaces
│   └── package.json
├── server/                     # Express backend (MVC + service layer)
│   ├── api/
│   │   └── index.js            # Vercel serverless entry (connectDb + Express app)
│   ├── src/
│   │   ├── config/             # db.js (cached Mongo connection), cloudinary.js
│   │   ├── controllers/        # auth, category, sub_category, product, wishlist
│   │   ├── middlewares/        # auth.js, upload.js, validate.js, errorHandler.js
│   │   ├── models/             # User, Category, SubCategory, Product, Wishlist
│   │   ├── routes/             # Express routers mounted under /api
│   │   ├── services/           # Query, filter & pagination logic
│   │   ├── utils/              # ApiError, asyncHandler
│   │   ├── validators/         # Request payload validators
│   │   ├── app.js              # Express app, CORS, routes, error handler
│   │   └── server.js           # Local server entry point
│   ├── vercel.json             # Vercel serverless routing for Express
│   └── package.json
└── .gitignore
```

---

## Local Setup (After Cloning / Pulling from GitHub)

### Prerequisites

- **Node.js** `v18+` and **npm**
- **MongoDB** (local MongoDB instance or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster)
- **Cloudinary** account ([cloudinary.com](https://cloudinary.com)) for product image uploads

### 1. Clone or pull the latest code

```bash
git clone https://github.com/Siyad-S/product_management_app
cd product_management_app
# Or, if already cloned:
git pull origin main
```

### 2. Backend Settings & Run (`/server`)

Install dependencies:

```bash
cd server
npm install
```

Create `server/.env` from `server/.env.example`:

```bash
# macOS / Linux
cp .env.example .env

# Windows PowerShell
Copy-Item .env.example .env
```

Fill in the values in `server/.env`:

| Variable | Description | Example |
| :--- | :--- | :--- |
| `PORT` | Port for Express API | `7001` |
| `MONGO_URI` | MongoDB connection string | `mongodb+srv://user:pass@cluster.mongodb.net/product_management_app` |
| `JWT_SECRET` | Secret key used to sign JWT cookies | `change_this_to_a_long_random_secret` |
| `CLIENT_URL` | Frontend origin for CORS & cookies (no trailing slash) | `http://localhost:3000` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name | `your_cloud_name` |
| `CLOUDINARY_API_KEY` | Cloudinary API key | `123456789012345` |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | `your_api_secret` |

Start the backend server (Terminal 1):

```bash
npm run dev
```

Verify the API is running by visiting [http://localhost:7001/api/health](http://localhost:7001/api/health) (should return `{"status":"ok"}`).

### 3. Frontend Settings & Run (`/client`)

Open a second terminal, install dependencies, and create `client/.env`:

```bash
cd client
npm install
```

Create `client/.env` from `client/.env.example` (or create it manually):

```bash
# macOS / Linux
cp .env.example .env

# Windows PowerShell
Copy-Item .env.example .env
```

Ensure `client/.env` points to your running backend:

```env
NEXT_PUBLIC_API_URL=http://localhost:7001/api
```

Start the Next.js app (Terminal 2):

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. First-Time Usage & Notes

1. Go to `/signup` to create your account (sets an `HttpOnly` auth cookie and redirects to `/products`).
2. Visit `/categories` to add at least one **Category** and **Sub-category** (with its `variantAttributes`, e.g., `RAM (GB)` or `Capacity, Star Rating`).
3. Click **+ Add product** to create a product with one or more variants and an optional image.
4. **Cookie/CORS note:** Make sure `CLIENT_URL` in `server/.env` matches the exact browser origin (`http://localhost:3000`) with no trailing slash so `HttpOnly` cookies are accepted.

---

## API Endpoints

Base URL: `/api`

### Auth

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/signup` | Public | Register user & set `HttpOnly` JWT cookie |
| `POST` | `/api/auth/login` | Public | Authenticate user & set `HttpOnly` JWT cookie |
| `POST` | `/api/auth/logout` | Public | Clear JWT cookie |
| `GET` | `/api/auth/me` | Protected | Return current authenticated user |

### Categories & Sub-categories

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/categories/list` | Protected | List categories (with sub-category counts) |
| `POST` | `/api/categories/create` | Protected | Create a category |
| `PUT` | `/api/categories/update/:id` | Protected | Update a category |
| `DELETE` | `/api/categories/delete/:id` | Protected | Soft-delete a category |
| `GET` | `/api/subcategories/list?category=` | Protected | List sub-categories (optionally filtered by category) |
| `POST` | `/api/subcategories/create` | Protected | Create a sub-category |
| `PUT` | `/api/subcategories/update/:id` | Protected | Update a sub-category |
| `DELETE` | `/api/subcategories/delete/:id` | Protected | Soft-delete a sub-category |

### Products & Wishlist

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/products/list?search=&subCategory=&page=&limit=` | Protected | List products with search, multi-select `subCategory` (`id1,id2`), and pagination |
| `GET` | `/api/products/:id` | Protected | Get single product with all variants |
| `POST` | `/api/products/create` | Protected | Create product (`multipart/form-data` or JSON) |
| `PUT` | `/api/products/update/:id` | Protected | Update product & replace variants / image |
| `DELETE` | `/api/products/delete/:id` | Protected | Soft-delete product & remove Cloudinary image |
| `GET` | `/api/wishlist/list?page=&limit=` | Protected | List current user's wishlisted products |
| `POST` | `/api/wishlist/:productId` | Protected | Add product to wishlist |
| `DELETE` | `/api/wishlist/:productId` | Protected | Remove product from wishlist |

---

## Deployment on Vercel

Deploy as **two separate Vercel projects** from this single repository:

1. **Backend Project (Root Directory: `server`)**
   - Set `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.
   - Ensure MongoDB Atlas Network Access allows `0.0.0.0/0`.
2. **Frontend Project (Root Directory: `client`)**
   - Set `NEXT_PUBLIC_API_URL=https://server-pearl-eight-74.vercel.app/api`.
3. Update `CLIENT_URL` in the backend Vercel project to `https://productmanagementappclient.vercel.app` (no trailing slash) and redeploy the backend so CORS and cross-site `HttpOnly` cookies work properly.
