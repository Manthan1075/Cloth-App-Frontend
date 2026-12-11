import React, { useState, useRef, useEffect } from "react";
import { useLocation, Link, useNavigate, NavLink } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import {
  Search,
  Bell,
  Plus,
  FolderPlus,
  ShoppingBag,
  ChevronDown,
  User,
  LogOut,
  Store,
  Check,
  Sparkles,
  ShieldAlert
} from "lucide-react";
import { clearUser } from "../../feature/userSlice";
import { logoutUser } from "../../services/UserServices";
import { toast } from "react-hot-toast";

function AdminNavbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user?.user);

  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showQuickActions, setShowQuickActions] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const userDropdownRef = useRef(null);
  const quickActionsRef = useRef(null);
  const notificationsRef = useRef(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userDropdownRef.current && !userDropdownRef.current.contains(e.target)) {
        setShowUserDropdown(false);
      }
      if (quickActionsRef.current && !quickActionsRef.current.contains(e.target)) {
        setShowQuickActions(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Determine current page title from route path
  const getPageTitle = (path) => {
    if (path === "/admin") return "Dashboard Overview";
    if (path.includes("/returns")) return "Return Requests";
    if (path.includes("/categories/new")) return "Add New Category";
    if (path.includes("/categories")) return "Categories Management";
    if (path.includes("/products/new")) return "Add New Product";
    if (path.includes("/products")) return "Products Catalog";
    if (path.includes("/orders")) return "Orders Management";
    if (path.includes("/users")) return "User Management";
    if (path.includes("/create-admin")) return "Create Admin Account";
    return "Admin Dashboard";
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch (error) {
      toast.error(error?.message || "Could not end your server session.");
    }
    localStorage.removeItem("token");
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminUser");
    dispatch(clearUser());
    navigate("/admin/login");
  };

  // Dummy notifications list
  const sampleNotifications = [
    { id: 1, title: "New Order #1042", text: "Customer ordered Silk Kurta Set", time: "5m ago", unread: true },
    { id: 2, title: "Low Stock Warning", text: "Men's Jacket in Medium (2 left)", time: "1h ago", unread: true },
    { id: 3, title: "New Category Created", text: "Added 'Summer Dupattas'", time: "3h ago", unread: false },
  ];

  return (
    <header className="h-16 bg-white/90 backdrop-blur-md border-b border-neutral-200/80 px-6 flex items-center justify-between sticky top-0 z-20 font-body select-none">

      {/* Left: Dynamic Page Title */}
      <div className="flex items-center gap-3">
        <h1 className="text-lg font-bold text-neutral-900 tracking-tight flex items-center gap-2">
          <span>{getPageTitle(location.pathname)}</span>
        </h1>
      </div>

      {/* Center: Search Bar */}
      <div className="hidden md:flex items-center flex-1 max-w-md mx-8">
        <div className="relative w-full">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products, orders, categories..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-neutral-100/80 border border-neutral-200 focus:bg-white focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-xs text-neutral-900 placeholder:text-neutral-400 outline-none transition-all"
          />
        </div>
      </div>

      {/* Right: Actions, Notifications & Profile */}
      <div className="flex items-center gap-3">

        {/* Quick Action Dropdown */}
        <div className="relative" ref={quickActionsRef}>
          <button
            type="button"
            onClick={() => setShowQuickActions(!showQuickActions)}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-neutral-950 text-white text-xs font-semibold hover:bg-amber-600 transition-all shadow-xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create</span>
            <ChevronDown className="w-3 h-3 text-neutral-300" />
          </button>

          {showQuickActions && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl border border-neutral-200 shadow-xl py-2 z-30 animate-fadeIn">
              <NavLink
                to="/admin/categories/new"
                onClick={() => setShowQuickActions(false)}
                className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-neutral-700 hover:bg-neutral-50 hover:text-neutral-900 font-medium"
              >
                <FolderPlus className="w-4 h-4 text-amber-600" />
                <span>Add Category</span>
              </NavLink>
              <NavLink
                to="/admin/products"
                onClick={() => setShowQuickActions(false)}
                className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-neutral-700 hover:bg-neutral-50 hover:text-neutral-900 font-medium"
              >
                <ShoppingBag className="w-4 h-4 text-amber-600" />
                <span>Manage Products</span>
              </NavLink>
            </div>
          )}
        </div>

        {/* View Store Button */}
        <NavLink
          to="/"
          className="p-2.5 rounded-xl border border-neutral-200 text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 transition-colors hidden sm:flex items-center gap-1.5 text-xs font-semibold"
          title="Open Public Website"
        >
          <Store className="w-4 h-4 text-amber-600" />
          <span className="hidden lg:inline">Live Store</span>
        </NavLink>

        {/* Notification Bell Dropdown */}
        <div className="relative" ref={notificationsRef}>
          <button
            type="button"
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2.5 rounded-xl border border-neutral-200 text-neutral-600 hover:bg-neutral-100 transition-colors relative cursor-pointer"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-amber-500 ring-2 ring-white"></span>
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-neutral-200 shadow-2xl p-4 z-30 animate-fadeIn">
              <div className="flex items-center justify-between pb-3 border-b border-neutral-100 mb-3">
                <h4 className="text-xs font-bold text-neutral-900 uppercase tracking-wider">
                  Notifications
                </h4>
                <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                  3 New
                </span>
              </div>

              <div className="space-y-2 max-h-64 overflow-y-auto">
                {sampleNotifications.map((n) => (
                  <div
                    key={n.id}
                    className={`p-2.5 rounded-xl text-xs space-y-1 transition-colors ${n.unread ? "bg-amber-50/60 border border-amber-100" : "bg-neutral-50"
                      }`}
                  >
                    <div className="flex items-center justify-between font-semibold text-neutral-900">
                      <span>{n.title}</span>
                      <span className="text-[10px] font-normal text-neutral-400">{n.time}</span>
                    </div>
                    <p className="text-[11px] text-neutral-600">{n.text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Dropdown */}
        <div className="relative pl-2 border-l border-neutral-200" ref={userDropdownRef}>
          <button
            type="button"
            onClick={() => setShowUserDropdown(!showUserDropdown)}
            className="flex items-center gap-2.5 p-1 rounded-xl hover:bg-neutral-100 transition-colors cursor-pointer"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-600 to-amber-400 text-neutral-950 font-bold text-xs flex items-center justify-center shadow-xs">
              {user?.name ? user.name.charAt(0).toUpperCase() : "A"}
            </div>
            <span className="hidden lg:inline text-xs font-semibold text-neutral-900 max-w-[100px] truncate">
              {user?.name || "Admin"}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-neutral-400" />
          </button>

          {showUserDropdown && (
            <div className="absolute right-0 mt-2 w-52 bg-white rounded-2xl border border-neutral-200 shadow-xl py-2 z-30 animate-fadeIn">
              <div className="px-4 py-2.5 border-b border-neutral-100 mb-1">
                <p className="text-xs font-bold text-neutral-900 truncate">{user?.name || "Administrator"}</p>
                <p className="text-[10px] text-neutral-500 truncate">{user?.email || "admin@clothshop.com"}</p>
              </div>

              <Link
                to="/"
                onClick={() => setShowUserDropdown(false)}
                className="flex items-center gap-2.5 px-4 py-2 text-xs text-neutral-700 hover:bg-neutral-50 hover:text-neutral-900 font-medium"
              >
                <Store className="w-4 h-4 text-neutral-400" />
                <span>Go to Storefront</span>
              </Link>

              <div className="my-1 border-t border-neutral-100" />

              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 font-medium transition-colors text-left cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>

      </div>
    </header>
  );
}

export default AdminNavbar;
