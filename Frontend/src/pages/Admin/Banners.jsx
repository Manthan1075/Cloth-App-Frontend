import React, { useEffect, useState, useCallback, useRef } from "react";
import { Link } from "react-router-dom";

import {
  ImageIcon,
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
  ToggleLeft,
  ToggleRight,
  Save,
  UploadCloud,
  Link2,
  Eye,
  EyeOff,
  ExternalLink,
} from "lucide-react";

import {
  getBanners,
  deleteBanner,
  toggleBannerStatus,
  editBanner,
} from "../../services/HeroSectionService";

/* ============================================
   Delete Confirmation Modal
============================================ */

function DeleteModal({
  isOpen,
  bannerTitle,
  onConfirm,
  onCancel,
  isDeleting,
}) {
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
            Delete Banner
          </h3>
          <p className="text-sm text-neutral-500">
            Are you sure you want to delete
            {bannerTitle ? (
              <>
                {" "}
                <strong className="text-neutral-800">
                  "{bannerTitle}"
                </strong>
              </>
            ) : (
              " this banner"
            )}
            ? This action cannot be undone. The image will also be removed from
            cloud storage.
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
   Edit Banner Modal
============================================ */

function EditModal({
  isOpen,
  banner,
  onSave,
  onCancel,
  isSaving,
}) {
  const [title, setTitle] = useState("");
  const [redirectUrl, setRedirectUrl] = useState("");
  const [newImage, setNewImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [imageError, setImageError] = useState("");
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (banner) {
      setTitle(banner.title || "");
      setRedirectUrl(banner.redirectUrl || "");
      setNewImage(null);
      setImagePreview(null);
      setImageError("");
    }
  }, [banner]);

  useEffect(() => {
    if (!newImage) {
      setImagePreview(null);
      return;
    }
    const url = URL.createObjectURL(newImage);
    setImagePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [newImage]);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    setImageError("");

    if (!file) return;

    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) {
      setImageError("Only JPG, PNG and WEBP images are allowed.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setImageError("Image size must be less than 5 MB.");
      e.target.value = "";
      return;
    }

    setNewImage(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append("title", title.trim());
    formData.append("redirectUrl", redirectUrl.trim());

    if (newImage) {
      formData.append("image", newImage);
    }

    onSave(banner._id, formData);
  };

  if (!isOpen || !banner) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onCancel}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl border border-neutral-200 shadow-2xl p-6 sm:p-8 max-w-2xl w-full space-y-5 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-neutral-900 flex items-center gap-2">
            <Pencil className="w-5 h-5 text-amber-600" />
            Edit Banner
          </h3>
          <button
            type="button"
            onClick={onCancel}
            className="p-1.5 rounded-lg hover:bg-neutral-100 text-neutral-400 hover:text-neutral-700 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Current / New Image */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-700 flex items-center gap-1">
              <ImageIcon className="w-3.5 h-3.5 text-neutral-400" />
              Banner Image
            </label>

            <div className="relative w-full aspect-[21/9] rounded-xl overflow-hidden border border-neutral-200 bg-neutral-100 shadow-xs">
              <img
                src={imagePreview || banner.image}
                alt={banner.title || "Banner"}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.src =
                    "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1920&q=80";
                }}
              />
            </div>

            <div className="flex items-center gap-3">
              <label
                htmlFor="edit-banner-image"
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-neutral-300 text-neutral-700 text-xs font-semibold hover:bg-neutral-50 transition-all cursor-pointer"
              >
                <UploadCloud className="w-3.5 h-3.5" />
                Replace Image
              </label>

              <input
                ref={fileInputRef}
                id="edit-banner-image"
                type="file"
                accept=".jpg,.jpeg,.png,.webp"
                onChange={handleImageChange}
                className="hidden"
              />

              {newImage && (
                <span className="text-[11px] text-emerald-600 font-medium">
                  ✓ New image selected
                </span>
              )}
            </div>

            {imageError && (
              <p className="text-xs text-rose-600 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {imageError}
              </p>
            )}
          </div>

          {/* Title */}
          <div className="space-y-2">
            <label
              htmlFor="edit-banner-title"
              className="block text-xs font-bold uppercase tracking-wider text-neutral-700"
            >
              Banner Title
              <span className="text-neutral-400 font-normal ml-1">
                (Optional)
              </span>
            </label>

            <input
              id="edit-banner-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Summer Sale — Up to 50% Off"
              className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-sm text-neutral-900 placeholder:text-neutral-400 transition-all outline-none"
            />
          </div>

          {/* Redirect URL */}
          <div className="space-y-2">
            <label
              htmlFor="edit-banner-url"
              className="text-xs font-bold uppercase tracking-wider text-neutral-700 flex items-center gap-1"
            >
              <Link2 className="w-3.5 h-3.5 text-neutral-400" />
              Redirect URL
              <span className="text-neutral-400 font-normal ml-1">
                (Optional)
              </span>
            </label>

            <input
              id="edit-banner-url"
              type="text"
              value={redirectUrl}
              onChange={(e) => setRedirectUrl(e.target.value)}
              placeholder="e.g. /category/summer-sale"
              className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-sm font-mono text-neutral-800 placeholder:text-neutral-400 transition-all outline-none bg-neutral-50/50"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 pt-2 border-t border-neutral-100">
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
              disabled={isSaving}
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
   Banners Management Page
============================================ */

function Banners() {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // "all" | "active" | "inactive"

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalBanners, setTotalBanners] = useState(0);
  const ITEMS_PER_PAGE = 8;

  // Feedback
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Delete modal
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    banner: null,
  });
  const [isDeleting, setIsDeleting] = useState(false);

  // Edit modal
  const [editModal, setEditModal] = useState({
    isOpen: false,
    banner: null,
  });
  const [isSaving, setIsSaving] = useState(false);

  // Toggling
  const [togglingId, setTogglingId] = useState(null);

  /*
   * ------------------------------------------
   * Fetch banners
   * ------------------------------------------
   */
  const fetchBannersList = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");

    try {
      const params = {
        page: currentPage,
        limit: ITEMS_PER_PAGE,
      };

      if (statusFilter === "active") params.isActive = "true";
      else if (statusFilter === "inactive") params.isActive = "false";

      const response = await getBanners(params);

      if (response?.success) {
        setBanners(response.banners || []);
        setTotalPages(response.totalPages || 1);
        setTotalBanners(response.totalBanners || 0);
      }
    } catch (error) {
      console.error("Fetch banners error:", error);
      setErrorMsg(
        error?.message || "Failed to load banners."
      );
    } finally {
      setLoading(false);
    }
  }, [currentPage, statusFilter]);

  useEffect(() => {
    fetchBannersList();
  }, [fetchBannersList]);

  /*
   * ------------------------------------------
   * Delete
   * ------------------------------------------
   */
  const handleDeleteConfirm = async () => {
    if (!deleteModal.banner) return;
    setIsDeleting(true);

    try {
      const response = await deleteBanner(deleteModal.banner._id);

      if (response?.success) {
        setSuccessMsg(response.message || "Banner deleted successfully.");
        setDeleteModal({ isOpen: false, banner: null });
        fetchBannersList();
      } else {
        throw new Error(response?.message || "Delete failed.");
      }
    } catch (error) {
      console.error("Delete banner error:", error);
      setErrorMsg(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to delete banner."
      );
    } finally {
      setIsDeleting(false);
    }
  };

  /*
   * ------------------------------------------
   * Toggle status
   * ------------------------------------------
   */
  const handleToggleStatus = async (banner) => {
    setTogglingId(banner._id);

    try {
      const response = await toggleBannerStatus(banner._id);

      if (response?.success) {
        setBanners((prev) =>
          prev.map((b) =>
            b._id === banner._id
              ? { ...b, isActive: !b.isActive }
              : b
          )
        );

        setSuccessMsg(
          `Banner ${!banner.isActive ? "activated" : "deactivated"} successfully.`
        );
      }
    } catch (error) {
      console.error("Toggle banner error:", error);
      setErrorMsg(
        error?.message || "Failed to toggle banner status."
      );
    } finally {
      setTogglingId(null);
    }
  };

  /*
   * ------------------------------------------
   * Edit / Save
   * ------------------------------------------
   */
  const handleEditSave = async (id, formData) => {
    setIsSaving(true);

    try {
      const response = await editBanner(id, formData);

      if (response?.success) {
        setSuccessMsg(response.message || "Banner updated successfully.");
        setEditModal({ isOpen: false, banner: null });
        fetchBannersList();
      } else {
        throw new Error(response?.message || "Update failed.");
      }
    } catch (error) {
      console.error("Edit banner error:", error);
      setErrorMsg(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to update banner."
      );
    } finally {
      setIsSaving(false);
    }
  };

  /*
   * ------------------------------------------
   * Search filter (client-side)
   * ------------------------------------------
   */
  const filteredBanners = banners.filter((banner) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return (
      banner.title?.toLowerCase().includes(query) ||
      banner.redirectUrl?.toLowerCase().includes(query)
    );
  });

  /*
   * ------------------------------------------
   * Pagination helpers
   * ------------------------------------------
   */
  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const getPageNumbers = () => {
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

  /*
   * ------------------------------------------
   * Format date
   * ------------------------------------------
   */
  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="space-y-6 font-body">

      {/* Delete Modal */}
      <DeleteModal
        isOpen={deleteModal.isOpen}
        bannerTitle={deleteModal.banner?.title}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteModal({ isOpen: false, banner: null })}
        isDeleting={isDeleting}
      />

      {/* Edit Modal */}
      <EditModal
        isOpen={editModal.isOpen}
        banner={editModal.banner}
        onSave={handleEditSave}
        onCancel={() => setEditModal({ isOpen: false, banner: null })}
        isSaving={isSaving}
      />

      {/* =========================================
          Header
      ========================================== */}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-200">
        <div className="flex items-center gap-3">

          <div className="p-3 rounded-2xl bg-amber-50 text-amber-700 border border-amber-200/80 shadow-xs">
            <ImageIcon className="w-6 h-6" />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-neutral-900 flex items-center gap-2">
              <span>Banners</span>
              <Sparkles className="w-4 h-4 text-amber-500" />
            </h1>
            <p className="text-xs text-neutral-500 mt-0.5">
              Manage homepage hero carousel banners •{" "}
              <span className="font-semibold text-neutral-700">
                {totalBanners}
              </span>{" "}
              total
            </p>
          </div>
        </div>

        <Link
          to="/admin/banners/add"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-neutral-950 text-white hover:bg-amber-600 text-xs font-semibold shadow-md transition-all self-start sm:self-center"
        >
          <Plus className="w-4 h-4" />
          <span>Add Banner</span>
        </Link>
      </div>

      {/* =========================================
          Feedback Messages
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
          Search & Filter Toolbar
      ========================================== */}

      <div className="bg-white rounded-2xl border border-neutral-200/80 p-4 shadow-xs">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">

          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              type="text"
              placeholder="Search banners by title or URL..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-neutral-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-sm text-neutral-900 placeholder:text-neutral-400 transition-all outline-none"
            />
          </div>

          {/* Status filter */}
          <div className="flex items-center gap-2">
            {["all", "active", "inactive"].map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => {
                  setStatusFilter(filter);
                  setCurrentPage(1);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all capitalize cursor-pointer
                  ${statusFilter === filter
                    ? "bg-neutral-950 text-white shadow-md"
                    : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200 border border-neutral-200"
                  }
                `}
              >
                {filter === "all" ? "All" : filter === "active" ? "Active" : "Inactive"}
              </button>
            ))}
          </div>

        </div>
      </div>

      {/* =========================================
          Banners Grid
      ========================================== */}

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-center space-y-3">
            <Loader2 className="w-8 h-8 animate-spin text-amber-500 mx-auto" />
            <p className="text-sm text-neutral-500 font-medium">
              Loading banners...
            </p>
          </div>
        </div>
      ) : filteredBanners.length === 0 ? (
        <div className="bg-white rounded-2xl border border-neutral-200 p-12 text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-neutral-100 flex items-center justify-center mb-4">
            <ImageIcon className="w-7 h-7 text-neutral-400" />
          </div>
          <h3 className="text-base font-bold text-neutral-800 mb-1">
            No Banners Found
          </h3>
          <p className="text-sm text-neutral-500 mb-5">
            {searchQuery
              ? "Try adjusting your search query."
              : "Get started by adding your first hero banner."}
          </p>
          {!searchQuery && (
            <Link
              to="/admin/banners/add"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-neutral-950 text-white hover:bg-amber-600 text-xs font-semibold shadow-md transition-all"
            >
              <Plus className="w-4 h-4" />
              Add First Banner
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredBanners.map((banner) => (
            <div
              key={banner._id}
              className={`bg-white rounded-2xl border overflow-hidden shadow-xs hover:shadow-md transition-all group
                ${banner.isActive
                  ? "border-neutral-200/80"
                  : "border-neutral-200/80 opacity-75"
                }
              `}
            >

              {/* Banner Image Preview */}
              <div className="relative aspect-[21/9] bg-neutral-100 overflow-hidden">
                <img
                  src={banner.image}
                  alt={banner.title || "Banner"}
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                  onError={(e) => {
                    e.target.src =
                      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1920&q=80";
                  }}
                />

                {/* Gradient overlay for text */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

                {/* Status Badge */}
                <div className="absolute top-3 left-3 z-10">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wide backdrop-blur-md border
                      ${banner.isActive
                        ? "bg-emerald-500/20 text-emerald-100 border-emerald-400/30"
                        : "bg-neutral-800/60 text-neutral-300 border-neutral-600/30"
                      }
                    `}
                  >
                    {banner.isActive ? (
                      <Eye className="w-3 h-3" />
                    ) : (
                      <EyeOff className="w-3 h-3" />
                    )}
                    {banner.isActive ? "Active" : "Hidden"}
                  </span>
                </div>

                {/* Title overlay on image */}
                {banner.title && (
                  <div className="absolute bottom-3 left-3 right-3 z-10">
                    <h3 className="text-white text-sm font-bold leading-snug drop-shadow-md line-clamp-2">
                      {banner.title}
                    </h3>
                  </div>
                )}
              </div>

              {/* Banner Details & Actions */}
              <div className="p-4 space-y-3">

                {/* Meta info */}
                <div className="flex items-center justify-between text-[11px] text-neutral-500">
                  <span>
                    Created: {formatDate(banner.createdAt)}
                  </span>

                  {banner.redirectUrl && (
                    <span className="inline-flex items-center gap-1 text-amber-600 font-medium truncate max-w-[180px]">
                      <ExternalLink className="w-3 h-3 shrink-0" />
                      {banner.redirectUrl}
                    </span>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2 pt-1 border-t border-neutral-100">

                  {/* Toggle Status */}
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(banner)}
                    disabled={togglingId === banner._id}
                    title={banner.isActive ? "Deactivate banner" : "Activate banner"}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all cursor-pointer disabled:opacity-50
                      ${banner.isActive
                        ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"
                        : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200 border border-neutral-200"
                      }
                    `}
                  >
                    {togglingId === banner._id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : banner.isActive ? (
                      <ToggleRight className="w-3.5 h-3.5" />
                    ) : (
                      <ToggleLeft className="w-3.5 h-3.5" />
                    )}
                    {banner.isActive ? "Active" : "Inactive"}
                  </button>

                  <div className="flex-1" />

                  {/* Edit */}
                  <button
                    type="button"
                    onClick={() =>
                      setEditModal({ isOpen: true, banner })
                    }
                    title="Edit banner"
                    className="p-2 rounded-lg border border-neutral-200 text-neutral-500 hover:text-amber-600 hover:bg-amber-50 hover:border-amber-200 transition-all cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>

                  {/* Delete */}
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteModal({ isOpen: true, banner })
                    }
                    title="Delete banner"
                    className="p-2 rounded-lg border border-neutral-200 text-neutral-500 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition-all cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>

                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* =========================================
          Pagination
      ========================================== */}

      {totalPages > 1 && !loading && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white rounded-2xl border border-neutral-200/80 p-4 shadow-xs">

          <p className="text-xs text-neutral-500">
            Page{" "}
            <span className="font-bold text-neutral-800">
              {currentPage}
            </span>{" "}
            of{" "}
            <span className="font-bold text-neutral-800">
              {totalPages}
            </span>{" "}
            •{" "}
            <span className="font-bold text-neutral-800">
              {totalBanners}
            </span>{" "}
            banners
          </p>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => goToPage(1)}
              disabled={currentPage === 1}
              className="p-2 rounded-lg border border-neutral-200 text-neutral-500 hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-all"
            >
              <ChevronsLeft className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="p-2 rounded-lg border border-neutral-200 text-neutral-500 hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-all"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {getPageNumbers().map((page) => (
              <button
                key={page}
                type="button"
                onClick={() => goToPage(page)}
                className={`min-w-[36px] h-9 rounded-lg text-xs font-semibold transition-all cursor-pointer
                  ${page === currentPage
                    ? "bg-neutral-950 text-white shadow-md"
                    : "border border-neutral-200 text-neutral-600 hover:bg-neutral-100"
                  }
                `}
              >
                {page}
              </button>
            ))}

            <button
              type="button"
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="p-2 rounded-lg border border-neutral-200 text-neutral-500 hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-all"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => goToPage(totalPages)}
              disabled={currentPage === totalPages}
              className="p-2 rounded-lg border border-neutral-200 text-neutral-500 hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-all"
            >
              <ChevronsRight className="w-4 h-4" />
            </button>
          </div>

        </div>
      )}

    </div>
  );
}

export default Banners;
