import { Routes, Route, Link } from "react-router-dom";
import Nav from "./components/Nav";
import PersistLogin from "./feature/PersistLogin";

// Client Pages
import Home from "./pages/Client/Home";
import Categories from "./pages/Categories";
import Product from "./pages/Client/Product";
import Cart from "./pages/Client/Cart";
import OrderDetailes from "./pages/Client/OrderDetailes";
import LoginForm from "./pages/Client/LoginForm";
import SignupForm from "./pages/Client/SignupForm";

// Admin Pages & Layout
import AddCategory from "./pages/Admin/AddCategory";
import AdminLogin from "./pages/Admin/Login";
import AdminRoute from "./pages/Admin/AdminRoute";
import AdminLayout from "./components/Admin/AdminLayout";
import AdminDashboard from "./pages/Admin/Dashboard";
import AdminProducts from "./pages/Admin/Products";
import AdminOrders from "./pages/Admin/Orders";
import AddProduct from "./pages/Admin/AddProduct";
import AdminVariants from "./pages/Admin/Variants";
import AdminCategories from "./pages/Admin/Categories";
import AddBanner from "./pages/Admin/AddBanner";
import AdminBanners from "./pages/Admin/Banners";

function AdminUsersPlaceholder() {
  return (
    <div className="space-y-6 font-body">
      <div className="pb-4 border-b border-neutral-200">
        <h1 className="text-2xl font-bold text-neutral-900">User Management</h1>
        <p className="text-xs text-neutral-500 mt-1">Manage registered customers and store administrators</p>
      </div>
      <div className="bg-white rounded-2xl border border-neutral-200 p-8 text-center">
        <p className="text-sm font-semibold text-neutral-700">User &amp; Customer details list will be displayed here.</p>
      </div>
    </div>
  );
}

function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 text-center font-body bg-neutral-50">
      <h1 className="text-6xl font-extrabold text-neutral-900 mb-2">404</h1>
      <p className="text-lg text-neutral-600 mb-6">Oops! Page not found.</p>
      <Link
        to="/"
        className="px-6 py-2.5 rounded-full bg-neutral-950 text-white font-semibold text-xs hover:bg-amber-600 transition-all shadow-md"
      >
        Go Home
      </Link>
    </div>
  );
}

function App() {
  return (
    <PersistLogin>
      <Routes>
        {/* ================= PUBLIC / USER ROUTES ================= */}
        <Route element={<Nav />}>
          <Route path="/" element={<Home />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/category/:slug" element={<Categories />} />
          <Route path="/product/:productID" element={<Product />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/orders" element={<OrderDetailes />} />
        </Route>

        {/* ================= ADMIN ROUTES ================= */}
        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="dashboard" element={<AdminDashboard />} />

            <Route path="categories/new" element={<AddCategory />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="product/add" element={<AddProduct />} />
            <Route path="product/:productId/variants" element={<AdminVariants />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="banners" element={<AdminBanners />} />
            <Route path="banners/add" element={<AddBanner />} />
            <Route path="users" element={<AdminUsersPlaceholder />} />
          </Route>
        </Route>

        {/* ================= AUTH ROUTES ================= */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/login" element={<LoginForm />} />
        <Route path="/signup" element={<SignupForm />} />

        {/* ================= NOT FOUND ================= */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </PersistLogin>
  );
}

export default App;
