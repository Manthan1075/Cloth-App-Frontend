import React, { useState, useEffect, useRef } from "react";
import {
  Search,
  ShoppingCart,
  Package,
  Home,
  X,
  User,
  Layers,
  TrendingUp,
  ArrowRight,
  Sparkles,
  LayoutDashboard,
  Heart,
  LogOut,
  ChevronRight,
  Settings,
  ShoppingBag,
} from "lucide-react";
import Logo from "./Logo";
import Footer from "./Footer";
import { NavLink, Outlet, Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { Avatar } from "@mantine/core";
import { clearUser } from "../feature/userSlice";
import { clearCart } from "../feature/cartSlice";
import ProfileCompletionPrompt from "./ProfileCompletionPrompt";
import { logoutUser } from "../services/UserServices";
import { getProducts } from "../services/ProductServices";
import { toast } from "react-hot-toast";

const TRENDING_SEARCHES = [
  "Kurta Sets",
  "Silk Sarees",
  "Summer Dresses",
  "MEN'S POLO T-SHIRT",
  "Lehenga",
];

function Nav() {
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchProducts, setSearchProducts] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchFailed, setSearchFailed] = useState(false);
  const [selectedSearchProduct, setSelectedSearchProduct] = useState(-1);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileRef = useRef(null);
  const searchRequestRef = useRef(0);
  const user = useSelector((state) => state.user?.user);
  const cartTotal = useSelector((state) => state.cart?.totalQuantity || 0);
  const wishlistTotal = useSelector(
    (state) => state.wishlist?.items?.length || 0,
  );
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    const query = searchQuery.trim();
    const requestId = searchRequestRef.current + 1;
    searchRequestRef.current = requestId;
    setSelectedSearchProduct(-1);

    if (!showSearch || query.length < 2) {
      setSearchProducts([]);
      setSearchLoading(false);
      setSearchFailed(false);
      return undefined;
    }

    setSearchProducts([]);
    setSearchLoading(true);
    setSearchFailed(false);
    const timeoutId = window.setTimeout(async () => {
      try {
        const response = await getProducts({ search: query, page: 1, limit: 12, sort: "newest" });
        if (requestId !== searchRequestRef.current) return;
        const products = response?.products || [];
        const normalizedQuery = query.toLocaleLowerCase();
        const rankedProducts = products
          .map((product, index) => {
            const name = String(product.name || "").toLocaleLowerCase();
            const category = String(product.category?.name || "").toLocaleLowerCase();
            const fabric = String(product.fabric || "").toLocaleLowerCase();
            const description = String(product.description || "").toLocaleLowerCase();
            const score = name === normalizedQuery ? 5
              : name.startsWith(normalizedQuery) ? 4
                : name.includes(normalizedQuery) ? 3
                  : category.includes(normalizedQuery) ? 2
                    : fabric.includes(normalizedQuery) ? 1
                      : description.includes(normalizedQuery) ? 0
                        : -1;
            return { product, index, score };
          })
          .sort((a, b) => b.score - a.score || a.index - b.index)
          .slice(0, 6)
          .map(({ product }) => product);
        setSearchProducts(rankedProducts);
      } catch (error) {
        if (requestId === searchRequestRef.current) {
          console.error("Search suggestions error:", error);
          setSearchProducts([]);
          setSearchFailed(true);
        }
      } finally {
        if (requestId === searchRequestRef.current) setSearchLoading(false);
      }
    }, 250);

    return () => window.clearTimeout(timeoutId);
  }, [searchQuery, showSearch]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        if (showSearch) setShowSearch(false);
        if (showProfileMenu) setShowProfileMenu(false);
      }
    };
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowProfileMenu(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showSearch, showProfileMenu]);

  // Handle Search Submission
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (selectedSearchProduct >= 0 && searchProducts[selectedSearchProduct]?._id) {
      navigate(`/product/${searchProducts[selectedSearchProduct]._id}`);
      setShowSearch(false);
      return;
    }
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setShowSearch(false);
    }
  };

  const handleSearchAll = () => {
    const query = searchQuery.trim();
    if (!query) return;
    navigate(`/search?q=${encodeURIComponent(query)}`);
    setShowSearch(false);
  };

  const handleSearchKeyDown = (e) => {
    if (e.key === "ArrowDown" && searchProducts.length) {
      e.preventDefault();
      setSelectedSearchProduct((current) => (current + 1) % searchProducts.length);
    } else if (e.key === "ArrowUp" && searchProducts.length) {
      e.preventDefault();
      setSelectedSearchProduct((current) => (current <= 0 ? searchProducts.length - 1 : current - 1));
    }
  };

  const openProductSuggestion = (product) => {
    if (!product?._id) return;
    navigate(`/product/${product._id}`);
    setShowSearch(false);
  };

  const handleTagClick = (tag) => {
    setSearchQuery(tag);
    navigate(`/search?q=${encodeURIComponent(tag)}`);
    setShowSearch(false);
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch (error) {
      toast.error(error?.message || "Could not end your server session.");
    }
    dispatch(clearUser());
    dispatch(clearCart());
    localStorage.removeItem("token");
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminUser");
    localStorage.removeItem("cartItems");
    setShowProfileMenu(false);
    navigate("/login");
  };

  return (
    <>
      {/* Main Top Header Navbar */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-neutral-200/80 transition-all duration-300 font-body select-none">
        <div className="max-w-7xl mx-auto h-16 sm:h-20 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          {/* Left: Brand Logo */}
          <Link to="/" className="hover:opacity-90 transition-opacity">
            <Logo />
          </Link>

          {/* Center: Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-neutral-600">
            <NavLink
              to="/"
              className={({ isActive }) =>
                `transition-colors hover:text-neutral-950 py-1 ${
                  isActive
                    ? "text-neutral-950 font-semibold border-b-2 border-amber-500"
                    : ""
                }`
              }
            >
              Home
            </NavLink>

            <NavLink
              to="/categories"
              className={({ isActive }) =>
                `transition-colors hover:text-neutral-950 py-1 ${
                  isActive
                    ? "text-neutral-950 font-semibold border-b-2 border-amber-500"
                    : ""
                }`
              }
            >
              Categories
            </NavLink>

            <NavLink
              to="/orders"
              className={({ isActive }) =>
                `transition-colors hover:text-neutral-950 py-1 ${
                  isActive
                    ? "text-neutral-950 font-semibold border-b-2 border-amber-500"
                    : ""
                }`
              }
            >
              Orders
            </NavLink>

            <NavLink
              to="/new-arrivals"
              className={({ isActive }) =>
                `transition-colors hover:text-neutral-950 py-1 flex items-center gap-1 text-amber-700 font-medium ${
                  isActive ? "font-semibold border-b-2 border-amber-500" : ""
                }`
              }
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
              <span>New Arrivals</span>
            </NavLink>
          </nav>

          {/* Right: Actions (Search, Cart, User Profile) */}
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Desktop Inline Search Trigger Pill */}
            <button
              type="button"
              onClick={() => setShowSearch(true)}
              className="hidden sm:flex items-center gap-2.5 px-4 py-2 rounded-full bg-neutral-100 hover:bg-neutral-200/80 border border-neutral-200 text-neutral-500 text-xs font-medium transition-all duration-200 w-44 lg:w-56 cursor-pointer"
            >
              <Search className="w-4 h-4 text-neutral-400" />
              <span className="truncate">Search kurtas, sarees...</span>
            </button>

            {/* Mobile Search Icon Button */}
            <button
              type="button"
              onClick={() => setShowSearch(true)}
              aria-label="Open Search"
              className="sm:hidden p-2.5 rounded-full text-neutral-700 hover:bg-neutral-100 transition-colors"
            >
              <Search className="w-5 h-5" />
            </button>

            {user?.role !== "admin" && (
              <NavLink
                to="/wishlist"
                aria-label="Wishlist"
                className={({ isActive }) =>
                  `relative p-2.5 rounded-full transition-colors ${isActive ? "bg-rose-50 text-rose-600" : "text-neutral-700 hover:bg-neutral-100 hover:text-rose-600"}`
                }
              >
                <Heart className="w-5 h-5" />
                {wishlistTotal > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white">
                    {wishlistTotal > 99 ? "99+" : wishlistTotal}
                  </span>
                )}
              </NavLink>
            )}

            {/* Cart Icon Link */}
            <NavLink
              to="/cart"
              className={({ isActive }) =>
                `relative p-2.5 rounded-full transition-colors ${
                  isActive
                    ? "bg-neutral-100 text-neutral-950"
                    : "text-neutral-700 hover:bg-neutral-100"
                }`
              }
              hidden={user?.role === "admin"}
              aria-label="Shopping Cart"
            >
              <ShoppingCart className="w-5 h-5" />
              {/* Active Cart Counter Badge */}
              {cartTotal > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-amber-500 text-neutral-950 text-[10px] font-bold flex items-center justify-center ring-2 ring-white">
                  {cartTotal > 99 ? "99+" : cartTotal}
                </span>
              )}
            </NavLink>

            {/* User Profile / Login Avatar */}
            {user ? (
              <div className="relative" ref={profileRef}>
                <button
                  type="button"
                  onClick={() => setShowProfileMenu((v) => !v)}
                  className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-full hover:bg-neutral-100 transition-colors"
                >
                  <Avatar
                    src={user.avatar}
                    alt={user.name || "User Profile"}
                    radius="xl"
                    size="sm"
                    color="amber"
                  >
                    {user.name ? user.name.charAt(0).toUpperCase() : "U"}
                  </Avatar>
                  <span className="hidden lg:inline text-xs font-medium text-neutral-800 max-w-[100px] truncate">
                    {user.name || "My Account"}
                  </span>
                </button>

                {/* Profile Dropdown */}
                {showProfileMenu && (
                  <div className="absolute right-0 top-full mt-3 w-72 bg-white rounded-2xl shadow-2xl border border-neutral-200/80 z-50 overflow-hidden animate-fadeIn">
                    {/* User Info Header */}
                    <div className="bg-gradient-to-r from-neutral-950 to-amber-900 px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-full ring-2 ring-amber-400/60 overflow-hidden bg-amber-800 flex items-center justify-center shrink-0">
                          {user.avatar ? (
                            <img
                              src={user.avatar}
                              alt={user.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="text-white text-base font-bold">
                              {user.name
                                ? user.name.charAt(0).toUpperCase()
                                : "U"}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-white font-semibold text-sm truncate">
                            {user.name || "My Account"}
                          </p>
                          <p className="text-neutral-400 text-xs truncate">
                            {user.email || user.phone || ""}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Quick Stats */}
                    <div className="grid grid-cols-3 divide-x divide-neutral-100 border-b border-neutral-100">
                      {[
                        { label: "Cart", value: cartTotal, icon: ShoppingCart },
                        {
                          label: "Wishlist",
                          value: wishlistTotal,
                          icon: Heart,
                        },
                      ]
                        .slice(0, 2)
                        .map((s) => (
                          <div
                            key={s.label}
                            className="flex flex-col items-center py-3 col-span-1 gap-0.5"
                          >
                            <s.icon className="w-4 h-4 text-amber-500 mb-0.5" />
                            <span className="text-base font-bold text-neutral-900">
                              {s.value}
                            </span>
                            <span className="text-[10px] text-neutral-400">
                              {s.label}
                            </span>
                          </div>
                        ))}
                      <div className="flex flex-col items-center py-3 col-span-1 gap-0.5">
                        <Package className="w-4 h-4 text-amber-500 mb-0.5" />
                        <span className="text-base font-bold text-neutral-900">
                          •••
                        </span>
                        <span className="text-[10px] text-neutral-400">
                          Orders
                        </span>
                      </div>
                    </div>

                    {/* Menu Items */}
                    <div className="py-1">
                      {[
                        {
                          label: "My Profile",
                          icon: User,
                          to: "/profile",
                          desc: "View & edit your profile",
                        },
                        {
                          label: "My Orders",
                          icon: Package,
                          to: "/orders",
                          desc: "Track your orders",
                        },
                        {
                          label: "Wishlist",
                          icon: Heart,
                          to: "/wishlist",
                          desc: "Your saved items",
                        },
                        {
                          label: "Cart",
                          icon: ShoppingBag,
                          to: "/cart",
                          desc: "Review your cart",
                        },
                        {
                          label: "New Arrivals",
                          icon: Sparkles,
                          to: "/new-arrivals",
                          desc: "Latest collections",
                        },
                      ].map((item) => (
                        <Link
                          key={item.label}
                          to={item.to}
                          onClick={() => setShowProfileMenu(false)}
                          className="flex items-center gap-3 px-4 py-2.5 hover:bg-amber-50 transition-colors group"
                        >
                          <div className="w-8 h-8 rounded-lg bg-neutral-100 group-hover:bg-amber-100 transition-colors flex items-center justify-center shrink-0">
                            <item.icon className="w-4 h-4 text-neutral-600 group-hover:text-amber-600 transition-colors" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-neutral-900 group-hover:text-amber-700 transition-colors">
                              {item.label}
                            </p>
                            <p className="text-[11px] text-neutral-400">
                              {item.desc}
                            </p>
                          </div>
                          <ChevronRight className="w-3.5 h-3.5 text-neutral-300 group-hover:text-amber-400 transition-colors shrink-0" />
                        </Link>
                      ))}
                    </div>

                    {/* Divider + Logout */}
                    <div className="border-t border-neutral-100 px-4 py-3">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 text-red-600 hover:text-red-700 text-sm font-medium group"
                      >
                        <div className="w-8 h-8 rounded-lg bg-red-50 group-hover:bg-red-100 transition-colors flex items-center justify-center shrink-0">
                          <LogOut className="w-4 h-4 text-red-500" />
                        </div>
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-neutral-950 text-white text-xs font-semibold hover:bg-neutral-800 transition-all shadow-xs"
              >
                <User className="w-3.5 h-3.5 text-neutral-300" />
                <span>Sign In</span>
              </Link>
            )}

            {user?.role === "admin" && (
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  `group flex items-center gap-2 px-4 py-2 rounded-lg
    text-sm font-semibold transition-all duration-200
    ${
      isActive
        ? "bg-orange-600 text-white shadow-md shadow-orange-600/30"
        : "bg-orange-500 text-white hover:bg-orange-600 hover:shadow-md hover:shadow-orange-600/25"
    }`
                }
              >
                <LayoutDashboard className="w-4 h-4 transition-transform duration-200 group-hover:scale-110" />

                <span>Dashboard</span>
              </NavLink>
            )}
          </div>
        </div>
      </header>

      {/* Modern Overlay Search Modal (Zero Layout Shift) */}
      {showSearch && (
        <div className="fixed inset-0 z-50 flex flex-col bg-neutral-950/70 backdrop-blur-md animate-fadeIn">
          {/* Search Container Box */}
          <div className="max-h-[90vh] w-full overflow-y-auto border-b border-neutral-200 bg-white px-4 py-6 shadow-2xl sm:px-8">
            <div className="max-w-4xl mx-auto">
              {/* Search Form Header */}
              <form
                onSubmit={handleSearchSubmit}
                className="relative flex items-center gap-3"
              >
                <Search className="w-6 h-6 text-amber-600 shrink-0" />

                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={handleSearchKeyDown}
                  placeholder="Search dresses, kurtas, sarees, lehengas, menswear..."
                  role="combobox"
                  aria-autocomplete="list"
                  aria-expanded={searchQuery.trim().length >= 2}
                  aria-label="Search products"
                  aria-controls="nav-search-suggestions"
                  aria-activedescendant={selectedSearchProduct >= 0 ? `nav-search-product-${selectedSearchProduct}` : undefined}
                  className="w-full text-lg sm:text-2xl font-light text-neutral-900 placeholder:text-neutral-400 bg-transparent outline-none py-2"
                />

                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="p-1 rounded-full text-neutral-400 hover:text-neutral-800 hover:bg-neutral-100 text-xs font-semibold uppercase"
                  >
                    Clear
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setShowSearch(false)}
                  className="p-2 rounded-full text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition-colors ml-2"
                  aria-label="Close Search"
                >
                  <X className="w-6 h-6" />
                </button>
              </form>

              {searchQuery.trim().length >= 2 ? (
                <div id="nav-search-suggestions" className="mt-4 border-t border-neutral-100 pt-4">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                      {searchLoading ? "Finding products" : searchProducts.length ? "Matching products" : "Search products"}
                    </p>
                    {searchLoading && (
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-amber-500 border-t-transparent" aria-label="Loading suggestions" />
                    )}
                  </div>

                  {searchProducts.length > 0 && (
                    <div role="listbox" className="max-h-[48vh] space-y-1 overflow-y-auto pr-1">
                      {searchProducts.map((product, index) => {
                        const image = product.coverImage || product.images?.[0] || product.variants?.[0]?.coverImage || product.variants?.[0]?.images?.[0] || "/images/hero_banner_1.jpg";
                        const category = product.category?.name || "AUREVE collection";
                        const price = Number(product.sellingPrice);
                        return (
                          <button
                            id={`nav-search-product-${index}`}
                            key={product._id}
                            type="button"
                            role="option"
                            aria-selected={selectedSearchProduct === index}
                            onMouseEnter={() => setSelectedSearchProduct(index)}
                            onClick={() => openProductSuggestion(product)}
                            className={`flex w-full items-center gap-3 rounded-xl p-2 text-left transition-colors ${selectedSearchProduct === index ? "bg-amber-50" : "hover:bg-neutral-50"}`}
                          >
                            <img
                              src={image}
                              alt=""
                              loading="lazy"
                              onError={(event) => { event.currentTarget.src = "/images/hero_banner_1.jpg"; }}
                              className="h-16 w-12 shrink-0 rounded-lg bg-neutral-100 object-cover"
                            />
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-medium text-neutral-900">{product.name || "AUREVE product"}</span>
                              <span className="mt-1 block truncate text-xs text-neutral-500">
                                {category}{product.fabric ? ` · ${product.fabric}` : ""}
                              </span>
                            </span>
                            <span className="shrink-0 text-sm font-semibold text-neutral-900">
                              {Number.isFinite(price) && price > 0 ? `₹${price.toLocaleString("en-IN")}` : "View item"}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {!searchLoading && searchProducts.length === 0 && (
                    <p className="rounded-xl bg-neutral-50 px-4 py-3 text-sm text-neutral-500">
                      {searchFailed ? "Product suggestions are temporarily unavailable. Try the full search instead." : "No matching products yet. Try a product name, category, fabric, or color."}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={handleSearchAll}
                    className="mt-3 flex w-full items-center justify-between rounded-xl border border-neutral-200 px-4 py-3 text-sm font-semibold text-neutral-800 transition hover:border-amber-300 hover:bg-amber-50"
                  >
                    <span>View all results for “{searchQuery.trim()}”</span>
                    <ArrowRight className="h-4 w-4 text-amber-600" />
                  </button>
                </div>
              ) : (
                <div className="mt-6 border-t border-neutral-100 pt-4">
                  <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-neutral-400">
                    <TrendingUp className="h-3.5 w-3.5 text-amber-500" />
                    <span>Trending searches</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {TRENDING_SEARCHES.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => handleTagClick(tag)}
                        className="flex cursor-pointer items-center gap-1.5 rounded-full bg-neutral-100 px-3.5 py-1.5 text-xs font-medium text-neutral-700 transition-all hover:bg-amber-100 hover:text-amber-900"
                      >
                        <span>{tag}</span>
                        <ArrowRight className="h-3 w-3 text-neutral-400" />
                      </button>
                    ))}
                  </div>
                  {searchQuery.trim().length === 1 && (
                    <p className="mt-3 text-xs text-neutral-400">Type one more character to see matching products.</p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Clickable Backdrop to close */}
          <div className="flex-1 w-full" onClick={() => setShowSearch(false)} />
        </div>
      )}

      {/* Main Outlet Container */}
      <main className="pb-20 md:pb-0 min-h-screen">
        <Outlet />
      </main>

      <ProfileCompletionPrompt />

      {/* Site Footer (hidden on mobile – mobile uses bottom tab bar) */}
      <div className="hidden md:block">
        <Footer />
      </div>

      {/* Bottom Mobile Navigation Bar */}
      <div className="md:hidden fixed bottom-0 left-0 w-full bg-white/95 backdrop-blur-lg border-t border-neutral-200/80 z-40 flex justify-around items-center py-2 shadow-lg">
        <NavLink
          to="/"
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 text-[11px] font-medium transition-all duration-200 ${
              isActive
                ? "text-neutral-950 font-bold scale-105"
                : "text-neutral-400 hover:text-neutral-600"
            }`
          }
        >
          <Home className="w-5 h-5" />
          <span>Home</span>
        </NavLink>

        <NavLink
          to="/categories"
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 text-[11px] font-medium transition-all duration-200 ${
              isActive
                ? "text-neutral-950 font-bold scale-105"
                : "text-neutral-400 hover:text-neutral-600"
            }`
          }
        >
          <Layers className="w-5 h-5" />
          <span>Categories</span>
        </NavLink>

        <NavLink
          to="/orders"
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 text-[11px] font-medium transition-all duration-200 ${
              isActive
                ? "text-neutral-950 font-bold scale-105"
                : "text-neutral-400 hover:text-neutral-600"
            }`
          }
        >
          <Package className="w-5 h-5" />
          <span>Orders</span>
        </NavLink>

        <NavLink
          to="/cart"
          className={({ isActive }) =>
            `relative flex flex-col items-center gap-1 text-[11px] font-medium transition-all duration-200 ${
              isActive
                ? "text-neutral-950 font-bold scale-105"
                : "text-neutral-400 hover:text-neutral-600"
            }`
          }
        >
          <div className="relative">
            <ShoppingCart className="w-5 h-5" />
            {cartTotal > 0 && (
              <span className="absolute -top-1.5 -right-2 min-w-4 h-4 px-1 rounded-full bg-amber-500 text-neutral-950 text-[9px] font-bold flex items-center justify-center ring-2 ring-white">
                {cartTotal > 99 ? "99+" : cartTotal}
              </span>
            )}
          </div>
          <span>Cart</span>
        </NavLink>

        {user?.role === "admin" && (
          <NavLink
            to="/admin"
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 text-[11px] font-medium transition-all duration-200 ${
                isActive
                  ? "text-neutral-950 font-bold scale-105"
                  : "text-neutral-400 hover:text-neutral-600"
              }`
            }
          >
            <LayoutDashboard className="w-5 h-5" />
            <span>Dashboard</span>
          </NavLink>
        )}

        <NavLink
          to={user ? "/profile" : "/login"}
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 text-[11px] font-medium transition-all duration-200 ${
              isActive
                ? "text-neutral-950 font-bold scale-105"
                : "text-neutral-400 hover:text-neutral-600"
            }`
          }
        >
          <User className="w-5 h-5" />
          <span>{user ? "Account" : "Login"}</span>
        </NavLink>
      </div>
    </>
  );
}

export default Nav;
