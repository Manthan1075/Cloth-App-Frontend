import React, { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";

import {
  ShoppingBag,
  Plus,
  Search,
  Trash2,
  Pencil,
  Eye,
  Loader2,
  AlertCircle,
  CheckCircle2,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Sparkles,
  Filter,
  ArrowUpDown,
  Package,
  Layers,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";

import {
  getProducts,
  deleteProduct,
  toggleProductStatus,
} from "../../services/ProductServices";

/* ============================================
   Delete Confirmation Modal
============================================ */

function DeleteModal({ isOpen, productName, onConfirm, onCancel, isDeleting }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onCancel}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl border border-neutral-200 shadow-2xl p-6 sm:p-8 max-w-md w-full space-y-5 animate-in fade-in zoom-in-95">

        <div className="w-14 h-14 mx-auto rounded-full bg-rose-50 text-rose-500 flex items-center justify-center border border-rose-200">
          <Trash2 className="w-6 h-6" />
        </div>

        <div className="text-center space-y-2">
          <h3 className="text-lg font-bold text-neutral-900">
            Delete Product
          </h3>
          <p className="text-sm text-neutral-500">
            Are you sure you want to delete{" "}
            <strong className="text-neutral-800">{productName}</strong>?
            This will also remove all its variants and images. This action cannot be undone.
          </p>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            className="flex-1 px-5 py-2.5 rounded-xl border border-neutral-300 text-neutral-600 hover:bg-neutral-100 text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="flex-1 px-5 py-2.5 rounded-xl bg-rose-600 text-white hover:bg-rose-700 text-xs font-semibold shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
          >
            {isDeleting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 className="w-4 h-4" />
                Delete
              </>
            )}
          </button>
        </div>

      </div>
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

        {/* First */}
        <button
          onClick={() => onPageChange(1)}
          disabled={currentPage === 1}
          className="p-2 rounded-lg border border-neutral-200 text-neutral-500 hover:bg-neutral-100 transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
          aria-label="First page"
        >
          <ChevronsLeft className="w-4 h-4" />
        </button>

        {/* Prev */}
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="p-2 rounded-lg border border-neutral-200 text-neutral-500 hover:bg-neutral-100 transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
          aria-label="Previous page"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {/* Page Numbers */}
        {visiblePages[0] > 1 && (
          <span className="px-1 text-neutral-400 text-xs">…</span>
        )}

        {visiblePages.map((page) => (
          <button
            key={page}
            onClick={() => onPageChange(page)}
            className={`w-9 h-9 rounded-lg text-xs font-bold transition-all cursor-pointer ${page === currentPage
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

        {/* Next */}
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="p-2 rounded-lg border border-neutral-200 text-neutral-500 hover:bg-neutral-100 transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
          aria-label="Next page"
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        {/* Last */}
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
   Main Products Component
============================================ */

function Products() {

  /* ── State ─────────────────────────────── */

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  // Delete modal
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    productId: null,
    productName: "",
  });
  const [isDeleting, setIsDeleting] = useState(false);

  // Toggle status
  const [togglingId, setTogglingId] = useState(null);

  // Messages
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  /* ── Fetch Products ────────────────────── */

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");

    try {
      const response = await getProducts({
        search: searchQuery,
        page: currentPage,
        limit: 10,
        sort: sortBy,
      });

      if (response && response.success !== false) {
        setProducts(response.products || []);
        setTotalPages(response.totalPages || 1);
        setTotalProducts(response.totalProducts || 0);
      } else {
        setProducts([]);
        setErrorMsg(response?.message || "Failed to fetch products.");
      }
    } catch (error) {
      console.error("Fetch products error:", error);
      setErrorMsg(
        error?.message || "Something went wrong while loading products."
      );
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [currentPage, searchQuery, sortBy]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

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

  /* ── Page Change Handler ───────────────── */

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /* ── Delete Product ────────────────────── */

  const openDeleteModal = (id, name) => {
    setDeleteModal({
      isOpen: true,
      productId: id,
      productName: name,
    });
  };

  const closeDeleteModal = () => {
    setDeleteModal({
      isOpen: false,
      productId: null,
      productName: "",
    });
  };

  const confirmDelete = async () => {
    if (!deleteModal.productId) return;

    setIsDeleting(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const response = await deleteProduct(deleteModal.productId);

      if (response && response.success !== false) {
        setSuccessMsg(response?.message || "Product deleted successfully.");

        // If last item on page, go back one page
        if (products.length === 1 && currentPage > 1) {
          setCurrentPage((prev) => prev - 1);
        } else {
          fetchProducts();
        }
      } else {
        setErrorMsg(response?.message || "Failed to delete product.");
      }
    } catch (error) {
      console.error("Delete product error:", error);
      setErrorMsg(
        error?.message || "Something went wrong while deleting the product."
      );
    } finally {
      setIsDeleting(false);
      closeDeleteModal();
    }
  };

  /* ── Toggle Product Status ─────────────── */

  const handleToggleStatus = async (id) => {
    setTogglingId(id);
    setErrorMsg("");

    try {
      const response = await toggleProductStatus(id);

      if (response && response.success !== false) {
        setProducts((prev) =>
          prev.map((p) =>
            (p._id || p.id) === id
              ? { ...p, isAvailable: !p.isAvailable }
              : p
          )
        );

        setSuccessMsg(response?.message || "Status updated.");

        setTimeout(() => setSuccessMsg(""), 3000);
      } else {
        setErrorMsg(response?.message || "Failed to update status.");
      }
    } catch (error) {
      console.error("Toggle status error:", error);
      setErrorMsg(error?.message || "Failed to update product status.");
    } finally {
      setTogglingId(null);
    }
  };

  /* ── Helpers ───────────────────────────── */

  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getGenderLabel = (genders) => {
    if (!genders || genders.length === 0) return "—";
    return genders
      .map((g) => (g === "male" ? "Men" : g === "female" ? "Women" : g))
      .join(", ");
  };

  /* ============================================
     Render
  ============================================ */

  return (
    <div className="space-y-6 font-body">

      {/* =========================================
          Header
      ========================================== */}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-200">

        <div className="flex items-center gap-3">

          <div className="p-3 rounded-2xl bg-amber-50 text-amber-700 border border-amber-200/80 shadow-xs">
            <ShoppingBag className="w-6 h-6" />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-neutral-900 flex items-center gap-2">
              <span>Products Catalog</span>
              <Sparkles className="w-4 h-4 text-amber-500" />
            </h1>

            <p className="text-xs sm:text-sm text-neutral-500 mt-0.5">
              {totalProducts} product{totalProducts !== 1 ? "s" : ""} in your store
            </p>
          </div>

        </div>

        <Link
          to="/admin/product/add"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-neutral-950 text-white hover:bg-amber-600 text-xs font-semibold shadow-md transition-all self-start sm:self-center"
        >
          <Plus className="w-4 h-4" />
          <span>Add Product</span>
        </Link>

      </div>

      {/* =========================================
          Messages
      ========================================== */}

      {errorMsg && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-start gap-3 shadow-xs"
        >
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h4 className="font-semibold">Error</h4>
            <p className="text-xs mt-0.5 text-rose-700">{errorMsg}</p>
          </div>
          <button
            type="button"
            onClick={() => setErrorMsg("")}
            className="text-rose-500 hover:text-rose-800 p-1 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {successMsg && (
        <div
          role="status"
          className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-start gap-3 shadow-xs"
        >
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h4 className="font-semibold">Success</h4>
            <p className="text-xs mt-0.5 text-emerald-700">{successMsg}</p>
          </div>
          <button
            type="button"
            onClick={() => setSuccessMsg("")}
            className="text-emerald-500 hover:text-emerald-800 p-1 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* =========================================
          Search & Filters Bar
      ========================================== */}

      <div className="bg-white rounded-2xl border border-neutral-200/80 p-4 shadow-sm">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">

          {/* Search */}
          <form onSubmit={handleSearch} className="flex-1 flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />

              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search products by name..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-neutral-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-sm text-neutral-900 placeholder:text-neutral-400 transition-all outline-none"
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
            </div>

            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-neutral-950 text-white hover:bg-amber-600 text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Search className="w-3.5 h-3.5" />
              Search
            </button>
          </form>

          {/* Sort */}
          <div className="flex items-center gap-2">
            <ArrowUpDown className="w-4 h-4 text-neutral-400 shrink-0" />

            <select
              value={sortBy}
              onChange={handleSortChange}
              className="px-3 py-2.5 rounded-xl border border-neutral-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-xs text-neutral-700 bg-white transition-all outline-none cursor-pointer"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="name-asc">Name A–Z</option>
              <option value="name-desc">Name Z–A</option>
            </select>
          </div>

        </div>

        {/* Active search indicator */}
        {searchQuery && (
          <div className="mt-3 pt-3 border-t border-neutral-100 flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-amber-600" />
            <span className="text-xs text-neutral-500">
              Showing results for{" "}
              <strong className="text-neutral-800">"{searchQuery}"</strong>
            </span>
            <button
              type="button"
              onClick={handleClearSearch}
              className="text-[11px] text-amber-600 hover:text-amber-700 font-semibold cursor-pointer underline"
            >
              Clear
            </button>
          </div>
        )}
      </div>

      {/* =========================================
          Products Table / List
      ========================================== */}

      {loading ? (
        <div className="bg-white rounded-2xl border border-neutral-200/80 p-12 shadow-sm flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
          <p className="text-sm font-semibold text-neutral-500">Loading products...</p>
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white rounded-2xl border border-neutral-200/80 p-12 shadow-sm text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-200">
            <Package className="w-7 h-7" />
          </div>

          <div className="space-y-1">
            <h3 className="text-lg font-bold text-neutral-900">
              {searchQuery ? "No Products Found" : "No Products Yet"}
            </h3>
            <p className="text-xs text-neutral-500 max-w-sm mx-auto">
              {searchQuery
                ? `No products match your search "${searchQuery}". Try a different keyword.`
                : "Start building your catalog by adding your first product."}
            </p>
          </div>

          {!searchQuery && (
            <Link
              to="/admin/product/add"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-neutral-950 text-white hover:bg-amber-600 text-xs font-semibold shadow-md transition-all"
            >
              <Plus className="w-4 h-4" />
              Add Your First Product
            </Link>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-neutral-200/80 shadow-sm overflow-hidden">

          {/* Desktop Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left">

              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50/60">
                  <th className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                    Product
                  </th>
                  <th className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-wider text-neutral-500 hidden md:table-cell">
                    Category
                  </th>
                  <th className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-wider text-neutral-500 hidden lg:table-cell">
                    Gender
                  </th>
                  <th className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-wider text-neutral-500 hidden lg:table-cell">
                    Fabric
                  </th>
                  <th className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                    Status
                  </th>
                  <th className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-wider text-neutral-500 hidden sm:table-cell">
                    Created
                  </th>
                  <th className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-wider text-neutral-500 text-right">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-neutral-100">
                {products.map((product) => {
                  const productId = product._id || product.id;

                  return (
                    <tr
                      key={productId}
                      className="hover:bg-amber-50/30 transition-colors group"
                    >

                      {/* Product Name */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center border border-amber-200/60 shrink-0">
                            <ShoppingBag className="w-4 h-4" />
                          </div>

                          <div className="min-w-0">
                            <p className="text-sm font-bold text-neutral-900 truncate max-w-[200px]">
                              {product.name}
                            </p>
                            <p className="text-[11px] text-neutral-400 truncate max-w-[200px]">
                              /{product.slug}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="px-5 py-4 hidden md:table-cell">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-neutral-100 text-neutral-700 text-xs font-medium">
                          <Layers className="w-3 h-3 text-neutral-400" />
                          {product.category?.name || "—"}
                        </span>
                      </td>

                      {/* Gender */}
                      <td className="px-5 py-4 hidden lg:table-cell">
                        <span className="text-xs text-neutral-600">
                          {getGenderLabel(product.genders)}
                        </span>
                      </td>

                      {/* Fabric */}
                      <td className="px-5 py-4 hidden lg:table-cell">
                        <span className="text-xs text-neutral-600 truncate max-w-[120px] block">
                          {product.fabric || "—"}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(productId)}
                          disabled={togglingId === productId}
                          className="cursor-pointer disabled:cursor-not-allowed"
                          title={product.isAvailable ? "Click to deactivate" : "Click to activate"}
                        >
                          {togglingId === productId ? (
                            <Loader2 className="w-4 h-4 animate-spin text-neutral-400" />
                          ) : product.isAvailable ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-semibold border border-emerald-200/80">
                              <ToggleRight className="w-3.5 h-3.5" />
                              Active
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-neutral-100 text-neutral-500 text-[11px] font-semibold border border-neutral-200">
                              <ToggleLeft className="w-3.5 h-3.5" />
                              Inactive
                            </span>
                          )}
                        </button>
                      </td>

                      {/* Created */}
                      <td className="px-5 py-4 hidden sm:table-cell">
                        <span className="text-xs text-neutral-500">
                          {formatDate(product.createdAt)}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1.5">

                          {/* View Variants */}
                          <Link
                            to={`/admin/product/${productId}/variants`}
                            className="p-2 rounded-lg text-neutral-400 hover:text-amber-700 hover:bg-amber-50 transition-all"
                            title="View Variants"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>

                          <Link
                            to={`/admin/product/${productId}/variants/add`}
                            className="p-2 rounded-lg text-neutral-400 hover:text-emerald-700 hover:bg-emerald-50 transition-all"
                            title="Add Variant"
                          >
                            <Plus className="w-4 h-4" />
                          </Link>

                          {/* Edit */}
                          <Link
                            to={`/admin/product/${productId}/edit`}
                            className="p-2 rounded-lg text-neutral-400 hover:text-blue-600 hover:bg-blue-50 transition-all"
                            title="Edit Product"
                          >
                            <Pencil className="w-4 h-4" />
                          </Link>

                          {/* Delete */}
                          <button
                            type="button"
                            onClick={() => openDeleteModal(productId, product.name)}
                            className="p-2 rounded-lg text-neutral-400 hover:text-rose-600 hover:bg-rose-50 transition-all cursor-pointer"
                            title="Delete Product"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>

                        </div>
                      </td>

                    </tr>
                  );
                })}
              </tbody>

            </table>
          </div>

          {/* Pagination */}
          <div className="px-5 py-4 border-t border-neutral-100">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          </div>

        </div>
      )}

      {/* =========================================
          Delete Modal
      ========================================== */}

      <DeleteModal
        isOpen={deleteModal.isOpen}
        productName={deleteModal.productName}
        onConfirm={confirmDelete}
        onCancel={closeDeleteModal}
        isDeleting={isDeleting}
      />

    </div>
  );
}

export default Products;
