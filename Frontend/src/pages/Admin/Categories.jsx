import React, { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";

import {
  Layers,
  Plus,
  Search,
  Trash2,
  Pencil,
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
  ToggleLeft,
  ToggleRight,
  FolderTree,
  ImageIcon,
  Save,
  UploadCloud,
} from "lucide-react";

import {
  getCategories,
  deleteCategory,
  toggleCategoryStatus,
  editCategory,
} from "../../services/CategoryServices";

/* ============================================
   Delete Confirmation Modal
============================================ */

function DeleteModal({
  isOpen,
  categoryName,
  hasChildren,
  childCount,
  onConfirm,
  onCancel,
  isDeleting,
}) {
  const [deleteOption, setDeleteOption] = useState("keep");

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
            Delete Category
          </h3>
          <p className="text-sm text-neutral-500">
            Are you sure you want to delete{" "}
            <strong className="text-neutral-800">{categoryName}</strong>?
            This action cannot be undone.
          </p>
        </div>

        {/* Child handling options */}
        {hasChildren && (
          <div className="space-y-2.5 p-4 rounded-xl bg-amber-50 border border-amber-200">
            <p className="text-xs font-semibold text-amber-800 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5" />
              This category has {childCount} subcategor{childCount > 1 ? "ies" : "y"}
            </p>

            <label className="flex items-start gap-2.5 cursor-pointer group">
              <input
                type="radio"
                name="deleteOption"
                value="keep"
                checked={deleteOption === "keep"}
                onChange={() => setDeleteOption("keep")}
                className="mt-0.5 accent-amber-600"
              />
              <div>
                <p className="text-xs font-semibold text-neutral-800 group-hover:text-amber-800 transition-colors">
                  Keep subcategories
                </p>
                <p className="text-[11px] text-neutral-500">
                  Remove parent link — subcategories become root-level
                </p>
              </div>
            </label>

            <label className="flex items-start gap-2.5 cursor-pointer group">
              <input
                type="radio"
                name="deleteOption"
                value="deleteAll"
                checked={deleteOption === "deleteAll"}
                onChange={() => setDeleteOption("deleteAll")}
                className="mt-0.5 accent-rose-600"
              />
              <div>
                <p className="text-xs font-semibold text-neutral-800 group-hover:text-rose-700 transition-colors">
                  Delete everything
                </p>
                <p className="text-[11px] text-neutral-500">
                  Remove this category and all its subcategories recursively
                </p>
              </div>
            </label>
          </div>
        )}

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
            onClick={() => onConfirm(deleteOption)}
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
   Edit Category Modal
============================================ */

function EditModal({
  isOpen,
  category,
  allCategories,
  onSave,
  onCancel,
  isSaving,
}) {
  const [editName, setEditName] = useState("");
  const [editParent, setEditParent] = useState("");
  const [editImage, setEditImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => {
    if (category) {
      setEditName(category.name || "");
      setEditParent(
        category.parentCategory?._id || category.parentCategory || ""
      );
      setPreviewUrl(category.image || "");
      setEditImage(null);
    }
  }, [category]);

  if (!isOpen || !category) return null;

  const categoryId = category._id || category.id;

  // Filter out current category from parent options to prevent self-referencing
  const parentOptions = allCategories.filter((c) => {
    const cId = c._id || c.id;
    return cId !== categoryId;
  });

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setEditImage(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("name", editName.trim());

    if (editParent) {
      formData.append("parentCategory", editParent);
    } else {
      formData.append("parentCategory", "");
    }

    if (editImage) {
      formData.append("image", editImage);
    }

    onSave(categoryId, formData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onCancel}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl border border-neutral-200 shadow-2xl p-6 sm:p-8 max-w-lg w-full space-y-5 animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center border border-amber-200/80">
              <Pencil className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-neutral-900">
                Edit Category
              </h3>
              <p className="text-[11px] text-neutral-500">
                Update category details
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="p-2 rounded-xl text-neutral-400 hover:text-neutral-800 hover:bg-neutral-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Category Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-700">
              Category Name
            </label>
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              required
              className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-sm text-neutral-900 placeholder:text-neutral-400 transition-all outline-none"
              placeholder="Category name"
            />
          </div>

          {/* Parent Category */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-700">
              Parent Category
            </label>
            <select
              value={editParent}
              onChange={(e) => setEditParent(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-sm text-neutral-700 bg-white transition-all outline-none cursor-pointer"
            >
              <option value="">None (Root Category)</option>
              {parentOptions.map((cat) => (
                <option key={cat._id || cat.id} value={cat._id || cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Image Upload */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-700">
              Category Image
            </label>
            <div className="flex items-center gap-4">
              {previewUrl && (
                <div className="w-16 h-16 rounded-xl border border-neutral-200 overflow-hidden bg-neutral-50 shrink-0">
                  <img
                    src={previewUrl}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <label className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 border-dashed border-neutral-300 hover:border-amber-400 text-neutral-500 hover:text-amber-700 cursor-pointer transition-all group">
                <UploadCloud className="w-4 h-4 group-hover:scale-110 transition-transform" />
                <span className="text-xs font-semibold">
                  {editImage ? editImage.name : "Change Image"}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onCancel}
              disabled={isSaving}
              className="flex-1 px-5 py-2.5 rounded-xl border border-neutral-300 text-neutral-600 hover:bg-neutral-100 text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving || !editName.trim()}
              className="flex-1 px-5 py-2.5 rounded-xl bg-neutral-950 text-white hover:bg-amber-600 text-xs font-semibold shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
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
   Main Categories Component
============================================ */

function Categories() {
  /* ── State ─────────────────────────────── */

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCategories, setTotalCategories] = useState(0);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [statusFilter, setStatusFilter] = useState("");

  // Delete modal
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    categoryId: null,
    categoryName: "",
    hasChildren: false,
    childCount: 0,
  });
  const [isDeleting, setIsDeleting] = useState(false);

  // Edit modal
  const [editModal, setEditModal] = useState({
    isOpen: false,
    category: null,
  });
  const [isSaving, setIsSaving] = useState(false);

  // Toggle status
  const [togglingId, setTogglingId] = useState(null);

  // Messages
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // All categories for edit modal parent dropdown (no pagination)
  const [allCategoriesFlat, setAllCategoriesFlat] = useState([]);

  /* ── Fetch Categories ────────────────────── */

  const fetchCategoriesData = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");

    try {
      const response = await getCategories({
        search: searchQuery,
        page: currentPage,
        limit: 10,
        sort: sortBy,
        isActive: statusFilter || undefined,
      });

      if (response && response.success !== false) {
        setCategories(response.categories || []);
        setTotalPages(response.totalPages || 1);
        setTotalCategories(response.totalCategories || 0);
      } else {
        setCategories([]);
        setErrorMsg(response?.message || "Failed to fetch categories.");
      }
    } catch (error) {
      console.error("Fetch categories error:", error);
      setErrorMsg(
        error?.message || "Something went wrong while loading categories."
      );
      setCategories([]);
    } finally {
      setLoading(false);
    }
  }, [currentPage, searchQuery, sortBy, statusFilter]);

  // Fetch all categories (no pagination) for the edit parent dropdown
  const fetchAllCategoriesFlat = useCallback(async () => {
    try {
      const response = await getCategories({ limit: 500 });
      if (response && response.success !== false) {
        setAllCategoriesFlat(response.categories || []);
      }
    } catch {
      // Silent fail — dropdown will just be empty
    }
  }, []);

  useEffect(() => {
    fetchCategoriesData();
  }, [fetchCategoriesData]);

  useEffect(() => {
    fetchAllCategoriesFlat();
  }, [fetchAllCategoriesFlat]);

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

  /* ── Status Filter Handler ─────────────── */

  const handleStatusFilterChange = (e) => {
    setStatusFilter(e.target.value);
    setCurrentPage(1);
  };

  /* ── Page Change Handler ───────────────── */

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /* ── Delete Category ────────────────────── */

  const openDeleteModal = (category) => {
    const id = category._id || category.id;

    // We'll need to check children count — for now use a quick heuristic
    // The backend will tell us if it has children when we try to delete
    setDeleteModal({
      isOpen: true,
      categoryId: id,
      categoryName: category.name,
      hasChildren: false,
      childCount: 0,
    });
  };

  const closeDeleteModal = () => {
    setDeleteModal({
      isOpen: false,
      categoryId: null,
      categoryName: "",
      hasChildren: false,
      childCount: 0,
    });
  };

  const confirmDelete = async (deleteOption = "keep") => {
    if (!deleteModal.categoryId) return;

    setIsDeleting(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const options = {};
      if (deleteOption === "deleteAll") {
        options.isDeleteChild = true;
      } else {
        options.isMakeChildParentNull = true;
      }

      const response = await deleteCategory(deleteModal.categoryId, options);

      if (response && response.success !== false) {
        setSuccessMsg(response?.message || "Category deleted successfully.");

        // If last item on page, go back one page
        if (categories.length === 1 && currentPage > 1) {
          setCurrentPage((prev) => prev - 1);
        } else {
          fetchCategoriesData();
        }

        // Refresh the flat list too
        fetchAllCategoriesFlat();

        setTimeout(() => setSuccessMsg(""), 4000);
      } else {
        // Check if server says it has children
        if (response?.childCount > 0) {
          setDeleteModal((prev) => ({
            ...prev,
            hasChildren: true,
            childCount: response.childCount,
          }));
          setIsDeleting(false);
          return;
        }

        setErrorMsg(response?.message || "Failed to delete category.");
      }
    } catch (error) {
      console.error("Delete category error:", error);

      // Handle child category error from backend
      if (error?.childCount > 0) {
        setDeleteModal((prev) => ({
          ...prev,
          hasChildren: true,
          childCount: error.childCount,
        }));
        setIsDeleting(false);
        return;
      }

      setErrorMsg(
        error?.message || "Something went wrong while deleting the category."
      );
    } finally {
      setIsDeleting(false);
      closeDeleteModal();
    }
  };

  /* ── Edit Category ──────────────────────── */

  const openEditModal = (category) => {
    setEditModal({ isOpen: true, category });
  };

  const closeEditModal = () => {
    setEditModal({ isOpen: false, category: null });
  };

  const handleEditSave = async (id, formData) => {
    setIsSaving(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const response = await editCategory(id, formData);

      if (response && response.success !== false) {
        setSuccessMsg(response?.message || "Category updated successfully.");
        fetchCategoriesData();
        fetchAllCategoriesFlat();
        closeEditModal();
        setTimeout(() => setSuccessMsg(""), 4000);
      } else {
        setErrorMsg(response?.message || "Failed to update category.");
      }
    } catch (error) {
      console.error("Edit category error:", error);
      setErrorMsg(
        error?.message || "Something went wrong while updating the category."
      );
    } finally {
      setIsSaving(false);
    }
  };

  /* ── Toggle Category Status ─────────────── */

  const handleToggleStatus = async (id) => {
    setTogglingId(id);
    setErrorMsg("");

    try {
      const response = await toggleCategoryStatus(id);

      if (response && response.success !== false) {
        setCategories((prev) =>
          prev.map((c) =>
            (c._id || c.id) === id ? { ...c, isActive: !c.isActive } : c
          )
        );

        setSuccessMsg(response?.message || "Status updated.");

        setTimeout(() => setSuccessMsg(""), 3000);
      } else {
        setErrorMsg(response?.message || "Failed to update status.");
      }
    } catch (error) {
      console.error("Toggle status error:", error);
      setErrorMsg(error?.message || "Failed to update category status.");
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
            <Layers className="w-6 h-6" />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-neutral-900 flex items-center gap-2">
              <span>Categories</span>
              <Sparkles className="w-4 h-4 text-amber-500" />
            </h1>

            <p className="text-xs sm:text-sm text-neutral-500 mt-0.5">
              {totalCategories} categor{totalCategories !== 1 ? "ies" : "y"} in
              your store
            </p>
          </div>
        </div>

        <Link
          to="/admin/categories/new"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-neutral-950 text-white hover:bg-amber-600 text-xs font-semibold shadow-md transition-all self-start sm:self-center"
        >
          <Plus className="w-4 h-4" />
          <span>Add Category</span>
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
          <form
            onSubmit={handleSearch}
            className="flex-1 flex items-center gap-2"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />

              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search categories by name..."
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

          {/* Status Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-neutral-400 shrink-0" />
            <select
              value={statusFilter}
              onChange={handleStatusFilterChange}
              className="px-3 py-2.5 rounded-xl border border-neutral-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-xs text-neutral-700 bg-white transition-all outline-none cursor-pointer"
            >
              <option value="">All Status</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>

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
          Categories Table / List
      ========================================== */}

      {loading ? (
        <div className="bg-white rounded-2xl border border-neutral-200/80 p-12 shadow-sm flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
          <p className="text-sm font-semibold text-neutral-500">
            Loading categories...
          </p>
        </div>
      ) : categories.length === 0 ? (
        <div className="bg-white rounded-2xl border border-neutral-200/80 p-12 shadow-sm text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-200">
            <Layers className="w-7 h-7" />
          </div>

          <div className="space-y-1">
            <h3 className="text-lg font-bold text-neutral-900">
              {searchQuery ? "No Categories Found" : "No Categories Yet"}
            </h3>
            <p className="text-xs text-neutral-500 max-w-sm mx-auto">
              {searchQuery
                ? `No categories match your search "${searchQuery}". Try a different keyword.`
                : "Start organizing your store by adding your first category."}
            </p>
          </div>

          {!searchQuery && (
            <Link
              to="/admin/categories/new"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-neutral-950 text-white hover:bg-amber-600 text-xs font-semibold shadow-md transition-all"
            >
              <Plus className="w-4 h-4" />
              Add Your First Category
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
                    Category
                  </th>
                  <th className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-wider text-neutral-500 hidden md:table-cell">
                    Parent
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
                {categories.map((category) => {
                  const categoryId = category._id || category.id;

                  return (
                    <tr
                      key={categoryId}
                      className="hover:bg-amber-50/30 transition-colors group"
                    >
                      {/* Category Name + Image + Slug */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {/* Category Image / Fallback Icon */}
                          {category.image ? (
                            <div className="w-10 h-10 rounded-xl border border-neutral-200/60 overflow-hidden bg-neutral-50 shrink-0">
                              <img
                                src={category.image}
                                alt={category.name}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  e.target.style.display = "none";
                                  e.target.parentElement.innerHTML =
                                    '<div class="w-full h-full flex items-center justify-center bg-amber-50 text-amber-700"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"></rect><circle cx="9" cy="9" r="2"></circle><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"></path></svg></div>';
                                }}
                              />
                            </div>
                          ) : (
                            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center border border-amber-200/60 shrink-0">
                              <Layers className="w-4 h-4" />
                            </div>
                          )}

                          <div className="min-w-0">
                            <p className="text-sm font-bold text-neutral-900 truncate max-w-[200px]">
                              {category.name}
                            </p>
                            <p className="text-[11px] text-neutral-400 truncate max-w-[200px]">
                              /{category.slug}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Parent Category */}
                      <td className="px-5 py-4 hidden md:table-cell">
                        {category.parentCategory ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-neutral-100 text-neutral-700 text-xs font-medium">
                            <FolderTree className="w-3 h-3 text-neutral-400" />
                            {category.parentCategory?.name || "—"}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 text-xs font-medium border border-amber-200/60">
                            Root
                          </span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(categoryId)}
                          disabled={togglingId === categoryId}
                          className="cursor-pointer disabled:cursor-not-allowed"
                          title={
                            category.isActive
                              ? "Click to deactivate"
                              : "Click to activate"
                          }
                        >
                          {togglingId === categoryId ? (
                            <Loader2 className="w-4 h-4 animate-spin text-neutral-400" />
                          ) : category.isActive ? (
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
                          {formatDate(category.createdAt)}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Edit */}
                          <button
                            type="button"
                            onClick={() => openEditModal(category)}
                            className="p-2 rounded-lg text-neutral-400 hover:text-blue-600 hover:bg-blue-50 transition-all cursor-pointer"
                            title="Edit Category"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>

                          {/* Delete */}
                          <button
                            type="button"
                            onClick={() => openDeleteModal(category)}
                            className="p-2 rounded-lg text-neutral-400 hover:text-rose-600 hover:bg-rose-50 transition-all cursor-pointer"
                            title="Delete Category"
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
        categoryName={deleteModal.categoryName}
        hasChildren={deleteModal.hasChildren}
        childCount={deleteModal.childCount}
        onConfirm={confirmDelete}
        onCancel={closeDeleteModal}
        isDeleting={isDeleting}
      />

      {/* =========================================
          Edit Modal
      ========================================== */}

      <EditModal
        isOpen={editModal.isOpen}
        category={editModal.category}
        allCategories={allCategoriesFlat}
        onSave={handleEditSave}
        onCancel={closeEditModal}
        isSaving={isSaving}
      />
    </div>
  );
}

export default Categories;