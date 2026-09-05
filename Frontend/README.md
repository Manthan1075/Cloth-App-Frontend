# 👗 CK Fashion — Frontend

A modern, feature-rich e-commerce storefront and admin dashboard for **CK Fashion**, built with **React 19**, **Vite**, **Tailwind CSS v4**, and **Mantine UI**.

---

## ✨ Features

### Customer-Facing

- 🏠 **Home page** with hero banner carousel and featured categories
- 🗂️ **Category browsing** with dynamic product listing
- 🔍 **Product detail** pages with variant selection
- 🛒 **Shopping cart** with quantity management
- ❤️ **Wishlist** support
- 📦 **Order history** for logged-in users
- 🔐 **Authentication** — Sign up, log in (Firebase + server sessions)
- 📱 **Responsive** layout with mobile-first navigation

### Admin Panel

- 📊 **Dashboard** with sales overview and charts (Recharts)
- 🏷️ **Category management** — create / edit categories
- 📦 **Product management** — add products with variants
- 🧾 **Order management** — view and manage orders
- 👥 **User management** (placeholder)
- 🔒 **Protected routes** — admin-only access via `AdminRoute`

---

## 🛠️ Tech Stack

| Layer               | Technology                                   |
| ------------------- | -------------------------------------------- |
| **Framework**       | React 19 + Vite 7                            |
| **Styling**         | Tailwind CSS v4 (`@tailwindcss/vite` plugin) |
| **UI Components**   | Mantine v9 (Core, Carousel, Charts, Hooks)   |
| **State Management**| Redux Toolkit + React Redux                  |
| **Routing**         | React Router DOM v7                          |
| **HTTP Client**     | Axios                                        |
| **Auth Provider**   | Firebase Authentication                      |
| **Forms**           | React Hook Form                              |
| **Charts**          | Recharts                                     |
| **Icons**           | Lucide React                                 |
| **Carousel Engine** | Embla Carousel                               |
| **Notifications**   | React Hot Toast                              |
| **Phone Input**     | react-phone-input-2                          |

---

## 📂 Project Structure

```
Frontend/
├── public/
│   └── images/              # Static assets (logo, banners, etc.)
├── src/
│   ├── app/
│   │   └── store.js         # Redux store configuration
│   ├── components/
│   │   ├── Admin/
│   │   │   ├── AdminLayout.jsx
│   │   │   ├── AdminNavbar.jsx
│   │   │   └── AdminSidebar.jsx
│   │   ├── ui/
│   │   │   ├── Button.jsx
│   │   │   └── Input.jsx
│   │   ├── Banner.jsx
│   │   ├── Category.jsx
│   │   ├── Loader.jsx
│   │   ├── Logo.jsx
│   │   ├── Nav.jsx
│   │   └── ProductCard.jsx
│   ├── feature/             # Redux slices
│   │   ├── cartSlice.js
│   │   ├── categorySlice.js
│   │   ├── userSlice.js
│   │   ├── wishlistSlice.js
│   │   └── PersistLogin.jsx
│   ├── pages/
│   │   ├── Admin/
│   │   │   ├── AddCategory.jsx
│   │   │   ├── AddProduct.jsx
│   │   │   ├── AdminRoute.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Orders.jsx
│   │   │   └── Products.jsx
│   │   ├── Client/
│   │   │   ├── Cart.jsx
│   │   │   ├── Home.jsx
│   │   │   ├── LoginForm.jsx
│   │   │   ├── OrderDetailes.jsx
│   │   │   ├── Product.jsx
│   │   │   ├── SearchResult.jsx
│   │   │   └── SignupForm.jsx
│   │   └── Categories.jsx
│   ├── services/            # Axios API service modules
│   │   ├── CategoryServices.js
│   │   ├── HeroSectionService.js
│   │   ├── OrderServices.js
│   │   ├── ProductServices.js
│   │   ├── ReviewService.js
│   │   ├── TransactionService.js
│   │   ├── UserServices.js
│   │   └── VariantServices.js
│   ├── App.jsx              # Root component with route definitions
│   ├── main.jsx             # App entry point
│   ├── app.css
│   └── index.css
├── .env                     # Environment variables (not committed)
├── index.html               # HTML entry point
├── vite.config.js           # Vite configuration
├── eslint.config.js         # ESLint configuration
├── package.json
└── package-lock.json
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18
- **npm** ≥ 9 (or equivalent pnpm / yarn)
- A running instance of the **CK Fashion Backend** (default: `http://localhost:9200`)

### Installation

```bash
# 1. Clone the repository
git clone <repository-url>
cd "Cloth Shop/Frontend"

# 2. Install dependencies
npm install

# 3. Create a .env file (see Environment Variables below)
cp .env.example .env   # or create manually

# 4. Start the development server
npm run dev
```

The app will be available at **http://localhost:5173** (Vite default).

---

## ⚙️ Environment Variables

Create a `.env` file in the project root with the following variables:

```env
# Backend API base URL
VITE_SERVER_URL=http://localhost:9200

# Firebase Configuration
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_APP_ID=your_firebase_app_id
```

> **Note:** All client-side environment variables must be prefixed with `VITE_` to be exposed to the app by Vite.

---

## 📜 Available Scripts

| Command             | Description                                |
| ------------------- | ------------------------------------------ |
| `npm run dev`       | Start the Vite development server          |
| `npm run build`     | Create an optimized production build       |
| `npm run preview`   | Preview the production build locally       |
| `npm run lint`      | Run ESLint across the project              |

---

## 🗺️ Routing

### Public Routes (with Navbar)

| Path                    | Page            | Description                 |
| ----------------------- | --------------- | --------------------------- |
| `/`                     | Home            | Landing page with banners   |
| `/categories`           | Categories      | Browse all categories       |
| `/product/:productID`   | Product         | Single product detail view  |
| `/cart`                 | Cart            | Shopping cart                |
| `/orders`               | Order Details   | User's order history        |

### Auth Routes

| Path             | Page       | Description              |
| ---------------- | ---------- | ------------------------ |
| `/login`         | LoginForm  | Customer login           |
| `/signup`        | SignupForm | Customer registration    |
| `/admin/login`   | AdminLogin | Admin login              |

### Admin Routes (Protected)

| Path                    | Page           | Description              |
| ----------------------- | -------------- | ------------------------ |
| `/admin`                | Dashboard      | Admin dashboard home     |
| `/admin/dashboard`      | Dashboard      | Sales overview & charts  |
| `/admin/categories/new` | AddCategory    | Create a new category    |
| `/admin/products`       | Products       | Manage all products      |
| `/admin/product/add`    | AddProduct     | Add a new product        |
| `/admin/orders`         | Orders         | Manage orders            |
| `/admin/users`          | Users          | User management          |

---

## 🧩 State Management

The app uses **Redux Toolkit** with the following slices:

| Slice        | Purpose                                        |
| ------------ | ---------------------------------------------- |
| `user`       | Current authenticated user state               |
| `wishlist`   | User's wishlist items                          |
| `category`   | Category listing and active category state     |
| `cart`       | Shopping cart items and quantities              |

Session persistence is handled by the `PersistLogin` component, which wraps the entire app.

---

## 🌐 API Services

All backend communication is organized into dedicated service modules under `src/services/`:

| Service                | Covers                                   |
| ---------------------- | ---------------------------------------- |
| `UserServices.js`      | Auth, profile, user CRUD                 |
| `CategoryServices.js`  | Category listing, creation, updates      |
| `ProductServices.js`   | Product listing, search, CRUD            |
| `VariantServices.js`   | Product variant management               |
| `OrderServices.js`     | Order placement, history, status updates |
| `TransactionService.js`| Payment / transaction handling           |
| `ReviewService.js`     | Product reviews and ratings              |
| `HeroSectionService.js`| Hero banner / carousel content           |

---

## 🧑‍💻 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'feat: add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is private and not licensed for public distribution.
