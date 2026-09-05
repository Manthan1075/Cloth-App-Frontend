import React, { useEffect, useState, useCallback } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";

import {
  Layers,
  ArrowLeft,
  Plus,
  Trash2,
  Pencil,
  Loader2,
  AlertCircle,
  CheckCircle2,
  X,
  Sparkles,
  Palette,
  Ruler,
  IndianRupee,
  Boxes,
  Package,
  ImageIcon,
  ToggleLeft,
  ToggleRight,
  ShoppingBag,
  Tag,
  ExternalLink,
} from "lucide-react";

import { getProductById } from "../../services/ProductServices";
import {
  getVariantsByProduct,
  deleteVariant,
  toggleVariantStatus,
} from "../../services/VariantServices";

/* ============================================
   Delete Confirmation Modal
============================================ */

function DeleteModal({ isOpen, variantLabel, onConfirm, onCancel, isDeleting }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onCancel}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl border border-neutral-200 shadow-2xl p-6 sm:p-8 max-w-md w-full space-y-5">

        <div className="w-14 h-14 mx-auto rounded-full bg-rose-50 text-rose-500 flex items-center justify-center border border-rose-200">
          <Trash2 className="w-6 h-6" />
        </div>

        <div className="text-center space-y-2">
          <h3 className="text-lg font-bold text-neutral-900">
            Delete Variant
          </h3>
          <p className="text-sm text-neutral-500">
            Are you sure you want to delete variant{" "}
            <strong className="text-neutral-800">{variantLabel}</strong>?
            All associated images will be removed. This action cannot be undone.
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
   Image Preview Modal
============================================ */

function ImagePreviewModal({ isOpen, images, onClose }) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setActiveIndex(0);
  }, [images]);

  if (!isOpen || !images || images.length === 0) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative bg-white rounded-2xl border border-neutral-200 shadow-2xl p-4 max-w-lg w-full space-y-4">

        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-neutral-500">
            Image {activeIndex + 1} of {images.length}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="aspect-square rounded-xl overflow-hidden bg-neutral-100 border border-neutral-200">
          <img
            src={images[activeIndex]}
            alt={`Variant image ${activeIndex + 1}`}
            className="w-full h-full object-contain"
          />
        </div>

        {images.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {images.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`w-14 h-14 rounded-lg overflow-hidden border-2 shrink-0 cursor-pointer transition-all ${
                  idx === activeIndex
                    ? "border-amber-500 shadow-md"
                    : "border-neutral-200 hover:border-amber-300"
                }`}
              >
                <img
                  src={img}
                  alt={`Thumbnail ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

/* ============================================
   Variant Card
============================================ */

function VariantCardItem({
  variant,
  onDelete,
  onToggleStatus,
  onPreviewImages,
  togglingId,
}) {
  const variantId = variant._id || variant.id;
  const discountPercent =
    variant.mrp > 0
      ? Math.round(((variant.mrp - variant.sellingPrice) / variant.mrp) * 100)
      : 0;

  return (
    <div className="bg-white rounded-2xl border border-neutral-200/80 p-5 shadow-xs hover:border-amber-300 transition-all duration-200 group">

      <div className="flex flex-col sm:flex-row sm:items-start gap-4">

        {/* Cover Image */}
        <div
          onClick={() => {
            if (variant.images?.length > 0) onPreviewImages(variant.images);
          }}
          className={`w-full sm:w-24 h-28 sm:h-24 rounded-xl overflow-hidden bg-neutral-100 border border-neutral-200 shrink-0 flex items-center justify-center ${
            variant.images?.length > 0
              ? "cursor-pointer hover:opacity-80 transition-opacity"
              : ""
          }`}
        >
          {variant.coverImage ? (
            <img
              src={variant.coverImage}
              alt={`${variant.color} ${variant.size}`}
              className="w-full h-full object-cover"
            />
          ) : (
            <Package className="w-8 h-8 text-neutral-300" />
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0 space-y-3">

          {/* Header row */}
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="text-sm font-bold text-neutral-900 flex items-center gap-2">
                <Palette className="w-3.5 h-3.5 text-amber-600" />
                {variant.color}
                <span className="text-neutral-300">•</span>
                <Ruler className="w-3.5 h-3.5 text-amber-600" />
                {variant.size}
              </h4>

              <p className="text-[11px] text-neutral-400 mt-0.5 flex items-center gap-1">
                <Tag className="w-3 h-3" />
                SKU: {variant.sku}
              </p>
            </div>

            {/* Status Toggle */}
            <button
              type="button"
              onClick={() => onToggleStatus(variantId)}
              disabled={togglingId === variantId}
              className="cursor-pointer disabled:cursor-not-allowed shrink-0"
              title={variant.isActive ? "Click to deactivate" : "Click to activate"}
            >
              {togglingId === variantId ? (
                <Loader2 className="w-4 h-4 animate-spin text-neutral-400" />
              ) : variant.isActive ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-semibold border border-emerald-200/80">
                  <ToggleRight className="w-3.5 h-3.5" />
                  Active
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-neutral-100 text-neutral-500 text-[11px] font-semibold border border-neutral-200">
                  <ToggleLeft className="w-3.5 h-3.5" />
                  Inactive
                </span>
              )}
            </button>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">

            <div className="space-y-0.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                MRP
              </span>
              <p className="text-sm font-bold text-neutral-500 line-through">
                ₹{Number(variant.mrp).toLocaleString("en-IN")}
              </p>
            </div>

            <div className="space-y-0.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                Selling Price
              </span>
              <p className="text-sm font-bold text-emerald-700">
                ₹{Number(variant.sellingPrice).toLocaleString("en-IN")}
                {discountPercent > 0 && (
                  <span className="ml-1 text-[10px] font-semibold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded-md">
                    -{discountPercent}%
                  </span>
                )}
              </p>
            </div>

            <div className="space-y-0.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                Stock
              </span>
              <p
                className={`text-sm font-bold ${
                  variant.currentStock === 0
                    ? "text-rose-600"
                    : variant.currentStock <= 5
                    ? "text-amber-600"
                    : "text-neutral-900"
                }`}
              >
                {variant.currentStock} pcs
                {variant.currentStock === 0 && (
                  <span className="ml-1 text-[10px] bg-rose-50 text-rose-600 px-1.5 py-0.5 rounded-md font-semibold">
                    Out of Stock
                  </span>
                )}
              </p>
            </div>

            <div className="space-y-0.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                Images
              </span>
              <p className="text-sm font-bold text-neutral-900">
                {variant.images?.length || 0} file(s)
              </p>
            </div>

          </div>

          {/* Image Thumbnails */}
          {variant.images && variant.images.length > 0 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {variant.images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onPreviewImages(variant.images)}
                  className="w-10 h-10 rounded-lg overflow-hidden border border-neutral-200 bg-neutral-100 shrink-0 cursor-pointer hover:border-amber-400 transition-all"
                >
                  <img
                    src={img}
                    alt={`${variant.color} img ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

        </div>

      </div>

      {/* Actions */}
      <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center justify-end gap-2">

        <Link
          to={`/admin/variant/${variantId}/edit`}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-neutral-200 text-neutral-600 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 text-xs font-semibold transition-all"
        >
          <Pencil className="w-3.5 h-3.5" />
          Edit
        </Link>

        <button
          type="button"
          onClick={() =>
            onDelete(variantId, `${variant.color} — ${variant.size}`)
          }
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-neutral-200 text-neutral-600 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 text-xs font-semibold transition-all cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Delete
        </button>

      </div>

    </div>
  );
}

/* ============================================
   Main Variants Component
============================================ */

function Variants() {
  const { productId } = useParams();
  const navigate = useNavigate();

  /* ── State ─────────────────────────────── */

  const [product, setProduct] = useState(null);
  const [variants, setVariants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [productLoading, setProductLoading] = useState(true);

  // Delete modal
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    variantId: null,
    variantLabel: "",
  });
  const [isDeleting, setIsDeleting] = useState(false);

  // Toggle status
  const [togglingId, setTogglingId] = useState(null);

  // Image preview modal
  const [imagePreview, setImagePreview] = useState({
    isOpen: false,
    images: [],
  });

  // Messages
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  /* ── Fetch Product Details ─────────────── */

  const fetchProductDetails = useCallback(async () => {
    if (!productId) return;

    setProductLoading(true);

    try {
      const response = await getProductById(productId);

      if (response && response.success !== false) {
        setProduct(response.product || null);
      } else {
        setErrorMsg(response?.message || "Failed to load product details.");
      }
    } catch (error) {
      console.error("Fetch product error:", error);
      setErrorMsg(error?.message || "Failed to load product details.");
    } finally {
      setProductLoading(false);
    }
  }, [productId]);

  /* ── Fetch Variants ────────────────────── */

  const fetchVariants = useCallback(async () => {
    if (!productId) return;

    setLoading(true);

    try {
      const response = await getVariantsByProduct(productId);

      if (response && response.success !== false) {
        setVariants(response.variants || []);
      } else {
        setVariants([]);
        setErrorMsg(response?.message || "Failed to load variants.");
      }
    } catch (error) {
      console.error("Fetch variants error:", error);
      setErrorMsg(error?.message || "Failed to load variants.");
      setVariants([]);
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    fetchProductDetails();
    fetchVariants();
  }, [fetchProductDetails, fetchVariants]);

  /* ── Delete Variant ────────────────────── */

  const openDeleteModal = (id, label) => {
    setDeleteModal({
      isOpen: true,
      variantId: id,
      variantLabel: label,
    });
  };

  const closeDeleteModal = () => {
    setDeleteModal({
      isOpen: false,
      variantId: null,
      variantLabel: "",
    });
  };

  const confirmDelete = async () => {
    if (!deleteModal.variantId) return;

    setIsDeleting(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const response = await deleteVariant(deleteModal.variantId);

      if (response && response.success !== false) {
        setSuccessMsg(response?.message || "Variant deleted successfully.");
        setVariants((prev) =>
          prev.filter(
            (v) =>
              (v._id || v.id) !== deleteModal.variantId
          )
        );
      } else {
        setErrorMsg(response?.message || "Failed to delete variant.");
      }
    } catch (error) {
      console.error("Delete variant error:", error);
      setErrorMsg(error?.message || "Something went wrong while deleting.");
    } finally {
      setIsDeleting(false);
      closeDeleteModal();
    }
  };

  /* ── Toggle Variant Status ─────────────── */

  const handleToggleStatus = async (id) => {
    setTogglingId(id);
    setErrorMsg("");

    try {
      const response = await toggleVariantStatus(id);

      if (response && response.success !== false) {
        setVariants((prev) =>
          prev.map((v) =>
            (v._id || v.id) === id
              ? { ...v, isActive: !v.isActive }
              : v
          )
        );

        setSuccessMsg(response?.message || "Variant status updated.");
        setTimeout(() => setSuccessMsg(""), 3000);
      } else {
        setErrorMsg(response?.message || "Failed to update status.");
      }
    } catch (error) {
      console.error("Toggle variant status error:", error);
      setErrorMsg(error?.message || "Failed to update variant status.");
    } finally {
      setTogglingId(null);
    }
  };

  /* ── Image Preview ─────────────────────── */

  const handlePreviewImages = (images) => {
    setImagePreview({ isOpen: true, images });
  };

  const closeImagePreview = () => {
    setImagePreview({ isOpen: false, images: [] });
  };

  /* ── Helpers ───────────────────────────── */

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
            <Layers className="w-6 h-6" />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-neutral-900 flex items-center gap-2">
              <span>Product Variants</span>
              <Sparkles className="w-4 h-4 text-amber-500" />
            </h1>

            <p className="text-xs sm:text-sm text-neutral-500 mt-0.5">
              Manage size, color, and pricing variants
            </p>
          </div>

        </div>

        <Link
          to="/admin/products"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-neutral-200 bg-white text-neutral-700 text-xs font-semibold hover:bg-neutral-50 transition-all shadow-xs self-start sm:self-center"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Products</span>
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
          Product Info Card
      ========================================== */}

      {productLoading ? (
        <div className="bg-white rounded-2xl border border-neutral-200/80 p-8 shadow-sm flex items-center justify-center gap-3">
          <Loader2 className="w-5 h-5 text-amber-500 animate-spin" />
          <p className="text-sm text-neutral-500">Loading product details...</p>
        </div>
      ) : product ? (
        <div className="bg-white rounded-2xl border border-neutral-200/80 p-5 sm:p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">

            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center border border-amber-200/60 shrink-0">
                <ShoppingBag className="w-5 h-5" />
              </div>

              <div>
                <h2 className="text-base font-bold text-neutral-900">
                  {product.name}
                </h2>
                <div className="flex flex-wrap items-center gap-2 mt-1">
                  <span className="text-[11px] text-neutral-400">
                    /{product.slug}
                  </span>
                  {product.category && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-neutral-100 text-neutral-600 text-[11px] font-medium">
                      <Layers className="w-2.5 h-2.5" />
                      {product.category.name || product.category}
                    </span>
                  )}
                  {product.genders?.length > 0 && (
                    <span className="text-[11px] text-neutral-400">
                      {getGenderLabel(product.genders)}
                    </span>
                  )}
                  {product.fabric && (
                    <span className="text-[11px] text-neutral-400">
                      • {product.fabric}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-center">
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                  product.isAvailable
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200/80"
                    : "bg-neutral-100 text-neutral-500 border-neutral-200"
                }`}
              >
                {product.isAvailable ? (
                  <>
                    <ToggleRight className="w-3.5 h-3.5" />
                    Available
                  </>
                ) : (
                  <>
                    <ToggleLeft className="w-3.5 h-3.5" />
                    Unavailable
                  </>
                )}
              </span>

              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 text-[11px] font-semibold border border-amber-200/80">
                <Boxes className="w-3.5 h-3.5" />
                {variants.length} variant{variants.length !== 1 ? "s" : ""}
              </span>
            </div>

          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-rose-200 p-8 shadow-sm text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-rose-400 mx-auto" />
          <h3 className="text-lg font-bold text-neutral-900">Product Not Found</h3>
          <p className="text-xs text-neutral-500">
            The product you're looking for doesn't exist or was deleted.
          </p>
          <Link
            to="/admin/products"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-neutral-950 text-white hover:bg-amber-600 text-xs font-semibold shadow-md transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Products
          </Link>
        </div>
      )}

      {/* =========================================
          Variants Section Header
      ========================================== */}

      {product && (
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-neutral-700 flex items-center gap-1.5">
            <Palette className="w-4 h-4 text-amber-600" />
            All Variants
          </h3>

          <Link
            to="/admin/product/add"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-neutral-950 text-white hover:bg-amber-600 text-xs font-semibold shadow-md transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Variant
          </Link>
        </div>
      )}

      {/* =========================================
          Variants List
      ========================================== */}

      {loading ? (
        <div className="bg-white rounded-2xl border border-neutral-200/80 p-12 shadow-sm flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
          <p className="text-sm font-semibold text-neutral-500">Loading variants...</p>
        </div>
      ) : variants.length === 0 && product ? (
        <div className="bg-white rounded-2xl border border-neutral-200/80 p-12 shadow-sm text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-200">
            <Palette className="w-7 h-7" />
          </div>

          <div className="space-y-1">
            <h3 className="text-lg font-bold text-neutral-900">
              No Variants Yet
            </h3>
            <p className="text-xs text-neutral-500 max-w-sm mx-auto">
              This product doesn't have any variants. Add color, size, and pricing variants to make it available for customers.
            </p>
          </div>

          <Link
            to="/admin/product/add"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-neutral-950 text-white hover:bg-amber-600 text-xs font-semibold shadow-md transition-all"
          >
            <Plus className="w-4 h-4" />
            Add First Variant
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {variants.map((variant) => (
            <VariantCardItem
              key={variant._id || variant.id}
              variant={variant}
              onDelete={openDeleteModal}
              onToggleStatus={handleToggleStatus}
              onPreviewImages={handlePreviewImages}
              togglingId={togglingId}
            />
          ))}
        </div>
      )}

      {/* =========================================
          Summary Stats Footer
      ========================================== */}

      {!loading && variants.length > 0 && (
        <div className="bg-white rounded-2xl border border-neutral-200/80 p-5 shadow-sm">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">

            <div className="text-center space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                Total Variants
              </p>
              <p className="text-xl font-bold text-neutral-900">
                {variants.length}
              </p>
            </div>

            <div className="text-center space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                Active
              </p>
              <p className="text-xl font-bold text-emerald-600">
                {variants.filter((v) => v.isActive).length}
              </p>
            </div>

            <div className="text-center space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                Total Stock
              </p>
              <p className="text-xl font-bold text-neutral-900">
                {variants.reduce((sum, v) => sum + (v.currentStock || 0), 0)}
              </p>
            </div>

            <div className="text-center space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                Out of Stock
              </p>
              <p className="text-xl font-bold text-rose-600">
                {variants.filter((v) => v.currentStock === 0).length}
              </p>
            </div>

          </div>
        </div>
      )}

      {/* =========================================
          Delete Modal
      ========================================== */}

      <DeleteModal
        isOpen={deleteModal.isOpen}
        variantLabel={deleteModal.variantLabel}
        onConfirm={confirmDelete}
        onCancel={closeDeleteModal}
        isDeleting={isDeleting}
      />

      {/* =========================================
          Image Preview Modal
      ========================================== */}

      <ImagePreviewModal
        isOpen={imagePreview.isOpen}
        images={imagePreview.images}
        onClose={closeImagePreview}
      />

    </div>
  );
}

export default Variants;