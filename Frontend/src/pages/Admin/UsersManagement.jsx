import React, { useEffect, useState, useCallback } from "react";
import {
  Users,
  Search,
  Loader2,
  AlertCircle,
  CheckCircle2,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Filter,
  ArrowUpDown,
  ShieldCheck,
  ShieldBan,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Clock,
  UserCheck,
  UserX,
  Eye,
  ChevronDown,
  Crown,
} from "lucide-react";

import { getAllUsers, toggleBlock } from "../../services/UserServices";

/* ============================================
   Block / Unblock Confirmation Modal
============================================ */

function BlockModal({ isOpen, user, onConfirm, onCancel, isProcessing }) {
  if (!isOpen || !user) return null;

  const isBlocking = user.status === "active";
  const actionLabel = isBlocking ? "Block" : "Unblock";
  const nextStatus = isBlocking ? "blocked" : "active";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onCancel}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl border border-neutral-200 shadow-2xl p-6 sm:p-8 max-w-md w-full space-y-5">
        <div
          className={`w-14 h-14 mx-auto rounded-full flex items-center justify-center border ${
            isBlocking
              ? "bg-rose-50 text-rose-500 border-rose-200"
              : "bg-emerald-50 text-emerald-500 border-emerald-200"
          }`}
        >
          {isBlocking ? (
            <ShieldBan className="w-6 h-6" />
          ) : (
            <ShieldCheck className="w-6 h-6" />
          )}
        </div>

        <div className="text-center space-y-2">
          <h3 className="text-lg font-bold text-neutral-900">
            {actionLabel} User
          </h3>
          <p className="text-sm text-neutral-500">
            Are you sure you want to {actionLabel.toLowerCase()}{" "}
            <strong className="text-neutral-800">
              {user.name || user.phone || "this user"}
            </strong>
            ?
            {isBlocking
              ? " They will no longer be able to log in or place orders."
              : " They will regain access to their account."}
          </p>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={isProcessing}
            className="flex-1 px-5 py-2.5 rounded-xl border border-neutral-300 text-neutral-600 hover:bg-neutral-100 text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={() => onConfirm(user._id, nextStatus)}
            disabled={isProcessing}
            className={`flex-1 px-5 py-2.5 rounded-xl text-white text-xs font-semibold shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60 ${
              isBlocking
                ? "bg-rose-600 hover:bg-rose-700"
                : "bg-emerald-600 hover:bg-emerald-700"
            }`}
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                {isBlocking ? (
                  <ShieldBan className="w-4 h-4" />
                ) : (
                  <ShieldCheck className="w-4 h-4" />
                )}
                {actionLabel}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================
   User Detail Drawer / Modal
============================================ */

function UserDetailModal({ isOpen, user, onClose }) {
  if (!isOpen || !user) return null;

  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const statusColor =
    user.status === "active"
      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
      : "bg-rose-50 text-rose-700 border-rose-200";

  const roleColor =
    user.role === "admin"
      ? "bg-amber-50 text-amber-700 border-amber-200"
      : "bg-sky-50 text-sky-700 border-sky-200";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative bg-white rounded-2xl border border-neutral-200 shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-neutral-100 px-6 py-4 flex items-center justify-between rounded-t-2xl z-10">
          <h3 className="text-sm font-bold text-neutral-900 flex items-center gap-2">
            <Eye className="w-4 h-4 text-amber-500" />
            User Details
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* User Info */}
        <div className="p-6 space-y-6">
          {/* Avatar + Name + Badges */}
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-neutral-100 to-neutral-200 flex items-center justify-center text-neutral-500 text-xl font-bold border border-neutral-200 shrink-0 overflow-hidden">
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                (user.name || user.phone || "U").charAt(0).toUpperCase()
              )}
            </div>
            <div className="space-y-2 min-w-0">
              <h4 className="text-lg font-bold text-neutral-900 truncate">
                {user.name || "Unnamed User"}
              </h4>
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${statusColor}`}
                >
                  {user.status === "active" ? (
                    <UserCheck className="w-3 h-3" />
                  ) : (
                    <UserX className="w-3 h-3" />
                  )}
                  {user.status}
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${roleColor}`}
                >
                  {user.role === "admin" ? (
                    <Crown className="w-3 h-3" />
                  ) : (
                    <Users className="w-3 h-3" />
                  )}
                  {user.role}
                </span>
              </div>
            </div>
          </div>

          {/* Info Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InfoItem
              icon={Phone}
              label="Phone"
              value={user.phone ? `+91 ${user.phone}` : "—"}
            />
            <InfoItem
              icon={Mail}
              label="Email"
              value={user.email || "Not provided"}
            />
            <InfoItem
              icon={Calendar}
              label="Joined"
              value={formatDate(user.createdAt)}
            />
            <InfoItem
              icon={Clock}
              label="Last Login"
              value={formatDate(user.lastLogin)}
            />
          </div>

          {/* Address */}
          {user.address && (user.address.address || user.address.city || user.address.state || user.address.pincode) && (
            <div className="bg-neutral-50 rounded-xl p-4 border border-neutral-100 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-neutral-500 uppercase tracking-wider">
                <MapPin className="w-3.5 h-3.5 text-amber-500" />
                Address
              </div>
              <p className="text-sm text-neutral-700 leading-relaxed">
                {[
                  user.address.address,
                  user.address.city,
                  user.address.state,
                  user.address.pincode,
                ]
                  .filter(Boolean)
                  .join(", ")}
              </p>
            </div>
          )}

          {/* User ID */}
          <div className="pt-3 border-t border-neutral-100">
            <p className="text-[10px] text-neutral-400 font-mono tracking-wide">
              ID: {user._id}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoItem({ icon: Icon, label, value }) {
  return (
    <div className="bg-neutral-50 rounded-xl p-3.5 border border-neutral-100 space-y-1">
      <div className="flex items-center gap-1.5 text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
        <Icon className="w-3 h-3" />
        {label}
      </div>
      <p className="text-sm font-semibold text-neutral-800 truncate">{value}</p>
    </div>
  );
}

/* ============================================
   Pagination Component
============================================ */

function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  const getVisiblePages = () => {
    const pages = [];
    const maxVisible = 5;

    let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    let end = Math.min(totalPages, start + maxVisible - 1);

    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    return pages;
  };

  const visiblePages = getVisiblePages();

  return (
    <div className="flex items-center justify-between pt-4">
      <p className="text-xs text-neutral-500">
        Page <strong className="text-neutral-700">{currentPage}</strong> of{" "}
        <strong className="text-neutral-700">{totalPages}</strong>
      </p>

      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(1)}
          disabled={currentPage === 1}
          className="p-2 rounded-lg border border-neutral-200 text-neutral-500 hover:bg-neutral-100 transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
          aria-label="First page"
        >
          <ChevronsLeft className="w-4 h-4" />
        </button>

        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="p-2 rounded-lg border border-neutral-200 text-neutral-500 hover:bg-neutral-100 transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
          aria-label="Previous page"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {visiblePages[0] > 1 && (
          <span className="px-1 text-neutral-400 text-xs">…</span>
        )}

        {visiblePages.map((page) => (
          <button
            key={page}
            onClick={() => onPageChange(page)}
            className={`w-9 h-9 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              page === currentPage
                ? "bg-neutral-950 text-white shadow-md"
                : "border border-neutral-200 text-neutral-600 hover:bg-amber-50 hover:border-amber-300 hover:text-amber-700"
            }`}
          >
            {page}
          </button>
        ))}

        {visiblePages[visiblePages.length - 1] < totalPages && (
          <span className="px-1 text-neutral-400 text-xs">…</span>
        )}

        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="p-2 rounded-lg border border-neutral-200 text-neutral-500 hover:bg-neutral-100 transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
          aria-label="Next page"
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        <button
          onClick={() => onPageChange(totalPages)}
          disabled={currentPage === totalPages}
          className="p-2 rounded-lg border border-neutral-200 text-neutral-500 hover:bg-neutral-100 transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
          aria-label="Last page"
        >
          <ChevronsRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

/* ============================================
   Main Users Management Component
============================================ */

function UsersManagement() {
  /* ── State ─────────────────────────────── */

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);

  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [statusFilter, setStatusFilter] = useState("");
  const [roleFilter, setRoleFilter] = useState("");

  // Block modal
  const [blockModal, setBlockModal] = useState({
    isOpen: false,
    user: null,
  });
  const [isProcessing, setIsProcessing] = useState(false);

  // Detail modal
  const [detailModal, setDetailModal] = useState({
    isOpen: false,
    user: null,
  });

  // Messages
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Filters visibility toggle (mobile)
  const [showFilters, setShowFilters] = useState(false);

  /* ── Fetch Users ────────────────────────── */

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");

    try {
      const response = await getAllUsers({
        search: searchQuery,
        status: statusFilter,
        role: roleFilter,
        sort: sortBy,
        page: currentPage,
        limit: 10,
      });

      if (response && response.success !== false) {
        setUsers(response.users || []);
        setTotalPages(response.totalPages || 1);
        setTotalUsers(response.totalUsers || 0);
      } else {
        setUsers([]);
        setErrorMsg(response?.message || "Failed to fetch users.");
      }
    } catch (error) {
      console.error("Fetch users error:", error);
      setErrorMsg(
        error?.message || "Something went wrong while loading users."
      );
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [currentPage, searchQuery, sortBy, statusFilter, roleFilter]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  /* ── Auto-dismiss success message ──────── */

  useEffect(() => {
    if (successMsg) {
      const t = setTimeout(() => setSuccessMsg(""), 4000);
      return () => clearTimeout(t);
    }
  }, [successMsg]);

  /* ── Search Handler ────────────────────── */

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    setSearchQuery(searchInput.trim());
  };

  const handleClearSearch = () => {
    setSearchInput("");
    setSearchQuery("");
    setCurrentPage(1);
  };

  /* ── Sort Handler ──────────────────────── */

  const handleSortChange = (e) => {
    setSortBy(e.target.value);
    setCurrentPage(1);
  };

  /* ── Filter Handlers ───────────────────── */

  const handleStatusFilterChange = (e) => {
    setStatusFilter(e.target.value);
    setCurrentPage(1);
  };

  const handleRoleFilterChange = (e) => {
    setRoleFilter(e.target.value);
    setCurrentPage(1);
  };

  const clearAllFilters = () => {
    setSearchInput("");
    setSearchQuery("");
    setStatusFilter("");
    setRoleFilter("");
    setSortBy("newest");
    setCurrentPage(1);
  };

  const hasActiveFilters = searchQuery || statusFilter || roleFilter || sortBy !== "newest";

  /* ── Page Change Handler ───────────────── */

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /* ── Block / Unblock Handler ───────────── */

  const handleToggleBlock = async (userId, newStatus) => {
    setIsProcessing(true);
    setErrorMsg("");

    try {
      const response = await toggleBlock(userId, newStatus);

      if (response && response.success !== false) {
        setSuccessMsg(
          response.message ||
            `User ${newStatus === "blocked" ? "blocked" : "unblocked"} successfully.`
        );
        // Update user in local state
        setUsers((prev) =>
          prev.map((u) =>
            u._id === userId ? { ...u, status: newStatus } : u
          )
        );
        setBlockModal({ isOpen: false, user: null });
      } else {
        setErrorMsg(response?.message || "Failed to update user status.");
      }
    } catch (error) {
      console.error("Toggle block error:", error);
      setErrorMsg(
        error?.message || "Something went wrong. Please try again."
      );
    } finally {
      setIsProcessing(false);
    }
  };

  /* ── Helpers ───────────────────────────── */

  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatTime = (dateStr) => {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  /* ── Stat Cards Data ───────────────────── */

  const activeUsers = users.filter((u) => u.status === "active").length;
  const blockedUsers = users.filter((u) => u.status === "blocked").length;
  const adminUsers = users.filter((u) => u.role === "admin").length;

  /* ── Render ────────────────────────────── */

  return (
    <div className="space-y-6 font-body">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 flex items-center gap-2.5">
            <Users className="w-6 h-6 text-amber-500" />
            User Management
          </h1>
          <p className="text-xs text-neutral-500 mt-1">
            Manage registered customers and administrators · {totalUsers} total
            users
          </p>
        </div>
      </div>

      {/* ── Stat Cards ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          label="Total Users"
          value={totalUsers}
          icon={Users}
          color="amber"
        />
        <StatCard
          label="Active"
          value={activeUsers}
          icon={UserCheck}
          color="emerald"
        />
        <StatCard
          label="Blocked"
          value={blockedUsers}
          icon={UserX}
          color="rose"
        />
        <StatCard
          label="Admins"
          value={adminUsers}
          icon={Crown}
          color="violet"
        />
      </div>

      {/* ── Search & Filter Bar ── */}
      <div className="bg-white rounded-2xl border border-neutral-200/80 p-4 space-y-4">
        {/* Top Row: Search + Filter toggle */}
        <div className="flex items-center gap-3">
          <form onSubmit={handleSearch} className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by name, phone, or email..."
              className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-neutral-200 bg-neutral-50 text-sm text-neutral-800 placeholder:text-neutral-400 outline-none focus:border-amber-400 focus:bg-white focus:ring-2 focus:ring-amber-100 transition-all"
            />
            {searchInput && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </form>

          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
              showFilters || hasActiveFilters
                ? "bg-amber-50 border-amber-300 text-amber-700"
                : "border-neutral-200 text-neutral-600 hover:bg-neutral-50"
            }`}
          >
            <Filter className="w-4 h-4" />
            <span className="hidden sm:inline">Filters</span>
            {hasActiveFilters && (
              <span className="w-2 h-2 rounded-full bg-amber-500" />
            )}
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${
                showFilters ? "rotate-180" : ""
              }`}
            />
          </button>
        </div>

        {/* Expandable Filters */}
        {showFilters && (
          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-neutral-100">
            {/* Status Filter */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
                Status
              </label>
              <select
                value={statusFilter}
                onChange={handleStatusFilterChange}
                className="block px-3 py-2 rounded-lg border border-neutral-200 bg-white text-xs font-medium text-neutral-700 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100 cursor-pointer"
              >
                <option value="">All Status</option>
                <option value="active">Active</option>
                <option value="blocked">Blocked</option>
              </select>
            </div>

            {/* Role Filter */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
                Role
              </label>
              <select
                value={roleFilter}
                onChange={handleRoleFilterChange}
                className="block px-3 py-2 rounded-lg border border-neutral-200 bg-white text-xs font-medium text-neutral-700 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100 cursor-pointer"
              >
                <option value="">All Roles</option>
                <option value="customer">Customer</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            {/* Sort */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
                Sort By
              </label>
              <select
                value={sortBy}
                onChange={handleSortChange}
                className="block px-3 py-2 rounded-lg border border-neutral-200 bg-white text-xs font-medium text-neutral-700 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100 cursor-pointer"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="name-asc">Name A → Z</option>
                <option value="name-desc">Name Z → A</option>
              </select>
            </div>

            {/* Clear All */}
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="ml-auto text-xs font-semibold text-amber-600 hover:text-amber-800 underline underline-offset-2 cursor-pointer mt-4"
              >
                Clear all filters
              </button>
            )}
          </div>
        )}
      </div>

      {/* ── Success Message ── */}
      {successMsg && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span className="text-sm font-medium flex-1">{successMsg}</span>
          <button
            onClick={() => setSuccessMsg("")}
            className="p-1 rounded-lg hover:bg-emerald-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ── Error Message ── */}
      {errorMsg && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span className="text-sm font-medium flex-1">{errorMsg}</span>
          <button
            onClick={() => setErrorMsg("")}
            className="p-1 rounded-lg hover:bg-rose-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ── Main Content ── */}
      <div className="bg-white rounded-2xl border border-neutral-200/80 overflow-hidden shadow-xs">
        {loading ? (
          /* Loading Skeleton */
          <div className="p-8">
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="flex items-center gap-4 p-4 rounded-xl bg-neutral-50 animate-pulse"
                >
                  <div className="w-11 h-11 rounded-xl bg-neutral-200" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-40 bg-neutral-200 rounded" />
                    <div className="h-3 w-28 bg-neutral-200 rounded" />
                  </div>
                  <div className="h-6 w-16 bg-neutral-200 rounded-full" />
                  <div className="h-8 w-20 bg-neutral-200 rounded-lg" />
                </div>
              ))}
            </div>
          </div>
        ) : users.length === 0 ? (
          /* Empty State */
          <div className="p-12 text-center space-y-3">
            <div className="w-16 h-16 mx-auto rounded-full bg-neutral-100 text-neutral-400 flex items-center justify-center">
              <Users className="w-7 h-7" />
            </div>
            <h3 className="text-sm font-bold text-neutral-700">
              No users found
            </h3>
            <p className="text-xs text-neutral-500 max-w-sm mx-auto">
              {searchQuery || statusFilter || roleFilter
                ? "No users match your current search or filter criteria. Try adjusting your filters."
                : "There are no registered users yet."}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="mt-2 text-xs font-semibold text-amber-600 hover:text-amber-800 underline underline-offset-2 cursor-pointer"
              >
                Clear all filters
              </button>
            )}
          </div>
        ) : (
          <>
            {/* ── Desktop Table ── */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-neutral-100 bg-neutral-50/70">
                    <th className="text-left px-5 py-3.5 text-[10px] font-bold text-neutral-500 uppercase tracking-wider">
                      User
                    </th>
                    <th className="text-left px-5 py-3.5 text-[10px] font-bold text-neutral-500 uppercase tracking-wider">
                      Contact
                    </th>
                    <th className="text-left px-5 py-3.5 text-[10px] font-bold text-neutral-500 uppercase tracking-wider">
                      Role
                    </th>
                    <th className="text-left px-5 py-3.5 text-[10px] font-bold text-neutral-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="text-left px-5 py-3.5 text-[10px] font-bold text-neutral-500 uppercase tracking-wider">
                      Joined
                    </th>
                    <th className="text-left px-5 py-3.5 text-[10px] font-bold text-neutral-500 uppercase tracking-wider">
                      Last Login
                    </th>
                    <th className="text-right px-5 py-3.5 text-[10px] font-bold text-neutral-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {users.map((user) => (
                    <tr
                      key={user._id}
                      className="hover:bg-amber-50/30 transition-colors group"
                    >
                      {/* User */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-neutral-100 to-neutral-200 flex items-center justify-center text-neutral-500 text-sm font-bold border border-neutral-200 shrink-0 overflow-hidden">
                            {user.avatar ? (
                              <img
                                src={user.avatar}
                                alt={user.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              (user.name || user.phone || "U")
                                .charAt(0)
                                .toUpperCase()
                            )}
                          </div>
                          <span className="text-sm font-semibold text-neutral-800 truncate max-w-[160px]">
                            {user.name || "Unnamed User"}
                          </span>
                        </div>
                      </td>

                      {/* Contact */}
                      <td className="px-5 py-4">
                        <div className="space-y-0.5">
                          <p className="text-xs font-medium text-neutral-700 flex items-center gap-1.5">
                            <Phone className="w-3 h-3 text-neutral-400" />
                            +91 {user.phone}
                          </p>
                          {user.email && (
                            <p className="text-[11px] text-neutral-500 flex items-center gap-1.5 truncate max-w-[200px]">
                              <Mail className="w-3 h-3 text-neutral-400" />
                              {user.email}
                            </p>
                          )}
                        </div>
                      </td>

                      {/* Role */}
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                            user.role === "admin"
                              ? "bg-amber-50 text-amber-700 border-amber-200"
                              : "bg-sky-50 text-sky-700 border-sky-200"
                          }`}
                        >
                          {user.role === "admin" ? (
                            <Crown className="w-3 h-3" />
                          ) : (
                            <Users className="w-3 h-3" />
                          )}
                          {user.role}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                            user.status === "active"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-rose-50 text-rose-700 border-rose-200"
                          }`}
                        >
                          {user.status === "active" ? (
                            <UserCheck className="w-3 h-3" />
                          ) : (
                            <UserX className="w-3 h-3" />
                          )}
                          {user.status}
                        </span>
                      </td>

                      {/* Joined */}
                      <td className="px-5 py-4">
                        <div>
                          <p className="text-xs font-medium text-neutral-700">
                            {formatDate(user.createdAt)}
                          </p>
                          <p className="text-[10px] text-neutral-400">
                            {formatTime(user.createdAt)}
                          </p>
                        </div>
                      </td>

                      {/* Last Login */}
                      <td className="px-5 py-4">
                        {user.lastLogin ? (
                          <div>
                            <p className="text-xs font-medium text-neutral-700">
                              {formatDate(user.lastLogin)}
                            </p>
                            <p className="text-[10px] text-neutral-400">
                              {formatTime(user.lastLogin)}
                            </p>
                          </div>
                        ) : (
                          <span className="text-[11px] text-neutral-400 italic">
                            Never
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          {/* View Detail */}
                          <button
                            type="button"
                            onClick={() =>
                              setDetailModal({ isOpen: true, user })
                            }
                            className="p-2 rounded-lg border border-neutral-200 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-700 transition-all cursor-pointer"
                            title="View details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          {/* Block / Unblock (not for admins) */}
                          {user.role !== "admin" && (
                            <button
                              type="button"
                              onClick={() =>
                                setBlockModal({ isOpen: true, user })
                              }
                              className={`px-3 py-2 rounded-lg text-[11px] font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                                user.status === "active"
                                  ? "border border-rose-200 text-rose-600 hover:bg-rose-50"
                                  : "border border-emerald-200 text-emerald-600 hover:bg-emerald-50"
                              }`}
                              title={
                                user.status === "active"
                                  ? "Block user"
                                  : "Unblock user"
                              }
                            >
                              {user.status === "active" ? (
                                <>
                                  <ShieldBan className="w-3.5 h-3.5" />
                                  Block
                                </>
                              ) : (
                                <>
                                  <ShieldCheck className="w-3.5 h-3.5" />
                                  Unblock
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* ── Mobile / Tablet Cards ── */}
            <div className="lg:hidden divide-y divide-neutral-100">
              {users.map((user) => (
                <div
                  key={user._id}
                  className="p-4 hover:bg-amber-50/30 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    {/* Avatar */}
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-neutral-100 to-neutral-200 flex items-center justify-center text-neutral-500 text-base font-bold border border-neutral-200 shrink-0 overflow-hidden">
                      {user.avatar ? (
                        <img
                          src={user.avatar}
                          alt={user.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        (user.name || user.phone || "U")
                          .charAt(0)
                          .toUpperCase()
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="text-sm font-bold text-neutral-800 truncate">
                            {user.name || "Unnamed User"}
                          </h4>
                          <p className="text-xs text-neutral-500 flex items-center gap-1 mt-0.5">
                            <Phone className="w-3 h-3" />
                            +91 {user.phone}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 flex-wrap shrink-0">
                          <span
                            className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider border ${
                              user.status === "active"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-rose-50 text-rose-700 border-rose-200"
                            }`}
                          >
                            {user.status}
                          </span>
                          <span
                            className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider border ${
                              user.role === "admin"
                                ? "bg-amber-50 text-amber-700 border-amber-200"
                                : "bg-sky-50 text-sky-700 border-sky-200"
                            }`}
                          >
                            {user.role}
                          </span>
                        </div>
                      </div>

                      {/* Meta + Actions */}
                      <div className="flex items-center justify-between gap-2 pt-1">
                        <p className="text-[10px] text-neutral-400">
                          Joined {formatDate(user.createdAt)}
                        </p>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setDetailModal({ isOpen: true, user })
                            }
                            className="p-1.5 rounded-lg border border-neutral-200 text-neutral-500 hover:bg-neutral-100 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          {user.role !== "admin" && (
                            <button
                              type="button"
                              onClick={() =>
                                setBlockModal({ isOpen: true, user })
                              }
                              className={`px-2.5 py-1.5 rounded-lg text-[10px] font-semibold flex items-center gap-1 transition-all cursor-pointer ${
                                user.status === "active"
                                  ? "border border-rose-200 text-rose-600 hover:bg-rose-50"
                                  : "border border-emerald-200 text-emerald-600 hover:bg-emerald-50"
                              }`}
                            >
                              {user.status === "active" ? (
                                <>
                                  <ShieldBan className="w-3 h-3" />
                                  Block
                                </>
                              ) : (
                                <>
                                  <ShieldCheck className="w-3 h-3" />
                                  Unblock
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* ── Pagination ── */}
            <div className="px-5 py-4 border-t border-neutral-100">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            </div>
          </>
        )}
      </div>

      {/* ── Modals ── */}
      <BlockModal
        isOpen={blockModal.isOpen}
        user={blockModal.user}
        onConfirm={handleToggleBlock}
        onCancel={() => setBlockModal({ isOpen: false, user: null })}
        isProcessing={isProcessing}
      />

      <UserDetailModal
        isOpen={detailModal.isOpen}
        user={detailModal.user}
        onClose={() => setDetailModal({ isOpen: false, user: null })}
      />
    </div>
  );
}

/* ============================================
   Stat Card Component
============================================ */

function StatCard({ label, value, icon: Icon, color }) {
  const colorMap = {
    amber: {
      bg: "bg-amber-50",
      text: "text-amber-700",
      border: "border-amber-200/60",
      icon: "bg-amber-100 text-amber-600 border-amber-200",
    },
    emerald: {
      bg: "bg-emerald-50",
      text: "text-emerald-700",
      border: "border-emerald-200/60",
      icon: "bg-emerald-100 text-emerald-600 border-emerald-200",
    },
    rose: {
      bg: "bg-rose-50",
      text: "text-rose-700",
      border: "border-rose-200/60",
      icon: "bg-rose-100 text-rose-600 border-rose-200",
    },
    violet: {
      bg: "bg-violet-50",
      text: "text-violet-700",
      border: "border-violet-200/60",
      icon: "bg-violet-100 text-violet-600 border-violet-200",
    },
  };

  const c = colorMap[color] || colorMap.amber;

  return (
    <div
      className={`rounded-2xl border p-4 sm:p-5 space-y-2 ${c.border} bg-white hover:${c.bg} transition-colors`}
    >
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider">
          {label}
        </span>
        <div
          className={`p-2 rounded-xl border ${c.icon}`}
        >
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <span className="text-2xl font-bold text-neutral-900 block">
        {value}
      </span>
    </div>
  );
}

export default UsersManagement;
