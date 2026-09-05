import React, { useEffect, useRef, useState, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";

import {
  PackagePlus,
  UploadCloud,
  X,
  ArrowLeft,
  ArrowRight,
  Loader2,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  ShoppingBag,
  Palette,
  Ruler,
  IndianRupee,
  Boxes,
  Plus,
  Trash2,
  Image as ImageIcon,
  Tag,
  Shirt,
  FileText,
  Layers,
  ChevronDown,
} from "lucide-react";

import { fetchCategories } from "../../feature/categorySlice";
import { createProduct } from "../../services/ProductServices";
import { createVariant } from "../../services/VariantServices";

/* ============================================
   Constants
============================================ */

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB
const MAX_IMAGES_PER_VARIANT = 5;

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const GENDER_OPTIONS = [
  { value: "male", label: "Men" },
  { value: "female", label: "Women" },
];

const SIZE_OPTIONS = [
  "XS", "S", "M", "L", "XL", "XXL", "XXXL",
  "28", "30", "32", "34", "36", "38", "40", "42", "44",
  "Free Size",
];

/* ============================================
   Helpers
============================================ */

const generateSlug = (text = "") =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");

/* ============================================
   Step Indicator
============================================ */

function StepIndicator({ currentStep, steps }) {
  return (
    <div className="flex items-center gap-2 mb-8">
      {steps.map((step, index) => {
        const isActive = index === currentStep;
        const isCompleted = index < currentStep;

        return (
          <React.Fragment key={step.label}>
            <div className="flex items-center gap-2">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                  isActive
                    ? "bg-amber-500 text-white shadow-md shadow-amber-500/30 scale-110"
                    : isCompleted
                    ? "bg-emerald-500 text-white"
                    : "bg-neutral-200 text-neutral-500"
                }`}
              >
                {isCompleted ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  index + 1
                )}
              </div>

              <span
                className={`text-xs font-semibold hidden sm:block transition-colors ${
                  isActive
                    ? "text-amber-700"
                    : isCompleted
                    ? "text-emerald-600"
                    : "text-neutral-400"
                }`}
              >
                {step.label}
              </span>
            </div>

            {index < steps.length - 1 && (
              <div
                className={`flex-1 h-0.5 rounded-full transition-colors ${
                  isCompleted ? "bg-emerald-400" : "bg-neutral-200"
                }`}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

/* ============================================
   Variant Card
============================================ */

function VariantCard({ variant, index, onRemove, isRemoving }) {
  return (
    <div className="bg-white rounded-2xl border border-neutral-200/80 p-4 sm:p-5 shadow-xs hover:border-amber-300 transition-all duration-200 group">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center text-xs font-bold border border-amber-200/60">
            {index + 1}
          </div>

          <div>
            <h4 className="text-sm font-bold text-neutral-900">
              {variant.color} — {variant.size}
            </h4>
            <p className="text-[11px] text-neutral-400">
              SKU will be auto-generated
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onRemove(index)}
          disabled={isRemoving}
          className="p-1.5 rounded-lg text-neutral-400 hover:text-rose-600 hover:bg-rose-50 transition-all cursor-pointer opacity-0 group-hover:opacity-100 disabled:opacity-50"
          aria-label={`Remove variant ${index + 1}`}
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="space-y-0.5">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
            MRP
          </span>
          <p className="text-sm font-bold text-neutral-900">
            ₹{Number(variant.mrp).toLocaleString("en-IN")}
          </p>
        </div>

        <div className="space-y-0.5">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
            Selling Price
          </span>
          <p className="text-sm font-bold text-emerald-700">
            ₹{Number(variant.sellingPrice).toLocaleString("en-IN")}
          </p>
        </div>

        <div className="space-y-0.5">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
            Stock
          </span>
          <p className="text-sm font-bold text-neutral-900">
            {variant.currentStock} pcs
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

      {/* Thumbnail Previews */}
      {variant.imagePreviews && variant.imagePreviews.length > 0 && (
        <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
          {variant.imagePreviews.map((preview, pIdx) => (
            <div
              key={pIdx}
              className="w-12 h-12 rounded-lg overflow-hidden border border-neutral-200 bg-neutral-100 shrink-0"
            >
              <img
                src={preview}
                alt={`Variant ${index + 1} preview ${pIdx + 1}`}
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ============================================
   Main Component
============================================ */

function AddProduct() {
  const dispatch = useDispatch();

  const { categories = [], loading: categoriesLoading } = useSelector(
    (state) => state.category || {}
  );

  /* ── State ────────────────────────────── */

  const [currentStep, setCurrentStep] = useState(0);
  const [createdProduct, setCreatedProduct] = useState(null);

  // Variants
  const [variants, setVariants] = useState([]);
  const [isAddingVariant, setIsAddingVariant] = useState(false);

  // Variant form images
  const [variantImages, setVariantImages] = useState([]);
  const [variantImagePreviews, setVariantImagePreviews] = useState([]);
  const variantFileInputRef = useRef(null);

  // API messages
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Submit state for variant batch
  const [isSubmittingVariants, setIsSubmittingVariants] = useState(false);

  const STEPS = [
    { label: "Product Details" },
    { label: "Add Variants" },
    { label: "Complete" },
  ];

  /* ── Product Form (Step 1) ────────────── */

  const {
    register: registerProduct,
    handleSubmit: handleSubmitProduct,
    watch: watchProduct,
    setValue: setValueProduct,
    reset: resetProduct,
    formState: {
      errors: productErrors,
      isSubmitting: isSubmittingProduct,
    },
  } = useForm({
    mode: "onBlur",
    defaultValues: {
      name: "",
      category: "",
      genders: [],
      fabric: "",
      description: "",
    },
  });

  /* ── Variant Form (Step 2) ─────────────── */

  const {
    register: registerVariant,
    handleSubmit: handleSubmitVariant,
    reset: resetVariant,
    setError: setVariantError,
    clearErrors: clearVariantErrors,
    formState: {
      errors: variantErrors,
      isSubmitting: isSubmittingVariantForm,
    },
  } = useForm({
    mode: "onBlur",
    defaultValues: {
      color: "",
      size: "",
      mrp: "",
      sellingPrice: "",
      currentStock: "0",
    },
  });

  /* ── Fetch Categories ───────────────────── */

  useEffect(() => {
    if (!categoriesLoading && categories.length === 0) {
      dispatch(fetchCategories());
    }
  }, [dispatch, categories.length, categoriesLoading]);

  /* ── Cleanup image previews on unmount ──── */

  useEffect(() => {
    return () => {
      variantImagePreviews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  /* ── Variant Image Handlers ─────────────── */

  const handleVariantImageChange = (e) => {
    const files = Array.from(e.target.files || []);
    clearVariantErrors("images");

    if (files.length + variantImages.length > MAX_IMAGES_PER_VARIANT) {
      setVariantError("images", {
        type: "manual",
        message: `Maximum ${MAX_IMAGES_PER_VARIANT} images allowed per variant.`,
      });
      e.target.value = "";
      return;
    }

    for (const file of files) {
      if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        setVariantError("images", {
          type: "manual",
          message: "Only JPG, PNG and WEBP images are allowed.",
        });
        e.target.value = "";
        return;
      }

      if (file.size > MAX_IMAGE_SIZE) {
        setVariantError("images", {
          type: "manual",
          message: "Each image must be less than 5 MB.",
        });
        e.target.value = "";
        return;
      }
    }

    const newPreviews = files.map((file) => URL.createObjectURL(file));

    setVariantImages((prev) => [...prev, ...files]);
    setVariantImagePreviews((prev) => [...prev, ...newPreviews]);

    if (e.target) e.target.value = "";
  };

  const handleRemoveVariantImage = (imageIndex) => {
    URL.revokeObjectURL(variantImagePreviews[imageIndex]);

    setVariantImages((prev) => prev.filter((_, i) => i !== imageIndex));
    setVariantImagePreviews((prev) => prev.filter((_, i) => i !== imageIndex));
  };

  const resetVariantImageState = () => {
    variantImagePreviews.forEach((url) => URL.revokeObjectURL(url));
    setVariantImages([]);
    setVariantImagePreviews([]);
    if (variantFileInputRef.current) {
      variantFileInputRef.current.value = "";
    }
  };

  /* ── Step 1: Create Product ─────────────── */

  const onSubmitProduct = async (data) => {
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const productData = {
        name: data.name.trim(),
        category: data.category,
        genders: data.genders || [],
        fabric: data.fabric?.trim() || "",
        description: data.description?.trim() || "",
      };

      const response = await createProduct(productData);

      if (!response || response.success === false) {
        throw new Error(
          response?.message || "Failed to create product."
        );
      }

      setCreatedProduct(response.product);
      setSuccessMsg(
        response?.message || "Product created successfully!"
      );
      setCurrentStep(1);
    } catch (error) {
      console.error("Create product error:", error);

      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Something went wrong while creating the product.";

      setErrorMsg(message);
    }
  };

  /* ── Step 2: Add Variant to Local List ──── */

  const onAddVariantToList = (data) => {
    clearVariantErrors();

    if (Number(data.sellingPrice) > Number(data.mrp)) {
      setVariantError("sellingPrice", {
        type: "manual",
        message: "Selling price cannot be greater than MRP.",
      });
      return;
    }

    const newVariant = {
      color: data.color.trim(),
      size: data.size.trim(),
      mrp: Number(data.mrp),
      sellingPrice: Number(data.sellingPrice),
      currentStock: Number(data.currentStock) || 0,
      images: [...variantImages],
      imagePreviews: [...variantImagePreviews],
    };

    setVariants((prev) => [...prev, newVariant]);

    // Reset variant form
    resetVariant({
      color: "",
      size: "",
      mrp: "",
      sellingPrice: "",
      currentStock: "0",
    });

    // Don't revoke previews since variant card shows them
    setVariantImages([]);
    setVariantImagePreviews([]);
    if (variantFileInputRef.current) {
      variantFileInputRef.current.value = "";
    }

    setIsAddingVariant(false);
  };

  const handleRemoveVariant = (index) => {
    const removedVariant = variants[index];

    // Cleanup previews
    if (removedVariant.imagePreviews) {
      removedVariant.imagePreviews.forEach((url) =>
        URL.revokeObjectURL(url)
      );
    }

    setVariants((prev) => prev.filter((_, i) => i !== index));
  };

  /* ── Step 2: Submit All Variants ─────────── */

  const handleSubmitAllVariants = async () => {
    if (!createdProduct?._id) return;

    setErrorMsg("");
    setSuccessMsg("");
    setIsSubmittingVariants(true);

    try {
      const results = [];

      for (const variant of variants) {
        const formData = new FormData();
        formData.append("product", createdProduct._id);
        formData.append("color", variant.color);
        formData.append("size", variant.size);
        formData.append("mrp", variant.mrp);
        formData.append("sellingPrice", variant.sellingPrice);
        formData.append("currentStock", variant.currentStock);

        if (variant.images?.length) {
          variant.images.forEach((img) =>
            formData.append("images", img)
          );
        }

        const response = await createVariant(formData);
        results.push(response);
      }

      const failedCount = results.filter(
        (r) => !r || r.success === false
      ).length;

      if (failedCount > 0) {
        setErrorMsg(
          `${failedCount} variant(s) failed to save. Please check and try again.`
        );
      } else {
        setSuccessMsg(
          `Product and ${variants.length} variant(s) created successfully!`
        );
        setCurrentStep(2);
      }
    } catch (error) {
      console.error("Submit variants error:", error);

      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Something went wrong while creating variants.";

      setErrorMsg(message);
    } finally {
      setIsSubmittingVariants(false);
    }
  };

  /* ── Skip Variants ──────────────────────── */

  const handleSkipVariants = () => {
    setSuccessMsg("Product created successfully! You can add variants later.");
    setCurrentStep(2);
  };

  /* ── Reset Everything ───────────────────── */

  const handleStartOver = () => {
    // Cleanup all variant previews
    variants.forEach((v) => {
      if (v.imagePreviews) {
        v.imagePreviews.forEach((url) => URL.revokeObjectURL(url));
      }
    });

    resetProduct({
      name: "",
      category: "",
      genders: [],
      fabric: "",
      description: "",
    });

    setVariants([]);
    resetVariantImageState();
    resetVariant();

    setCreatedProduct(null);
    setCurrentStep(0);
    setErrorMsg("");
    setSuccessMsg("");
    setIsAddingVariant(false);
  };

  /* ============================================
     Render
  ============================================ */

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 font-body">

      {/* =========================================
          Header
      ========================================== */}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-neutral-200">

        <div className="flex items-center gap-3">

          <div className="p-3 rounded-2xl bg-amber-50 text-amber-700 border border-amber-200/80 shadow-xs">
            <PackagePlus className="w-6 h-6" />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-neutral-900 flex items-center gap-2">
              <span>Add New Product</span>

              <Sparkles className="w-4 h-4 text-amber-500" />
            </h1>

            <p className="text-xs sm:text-sm text-neutral-500 mt-0.5">
              Create a product and configure its variants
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
          Step Indicator
      ========================================== */}

      <StepIndicator currentStep={currentStep} steps={STEPS} />

      {/* =========================================
          API Error
      ========================================== */}

      {errorMsg && (
        <div
          role="alert"
          className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-start gap-3 shadow-xs"
        >

          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />

          <div className="flex-1">

            <h4 className="font-semibold">
              Error
            </h4>

            <p className="text-xs mt-0.5 text-rose-700">
              {errorMsg}
            </p>

          </div>

          <button
            type="button"
            onClick={() => setErrorMsg("")}
            className="text-rose-500 hover:text-rose-800 p-1 cursor-pointer"
            aria-label="Close error message"
          >
            <X className="w-4 h-4" />
          </button>

        </div>
      )}

      {/* =========================================
          Success
      ========================================== */}

      {successMsg && (
        <div
          role="status"
          className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-start gap-3 shadow-xs"
        >

          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />

          <div className="flex-1">

            <h4 className="font-semibold">
              Success
            </h4>

            <p className="text-xs mt-0.5 text-emerald-700">
              {successMsg}
            </p>

          </div>

          <button
            type="button"
            onClick={() => setSuccessMsg("")}
            className="text-emerald-500 hover:text-emerald-800 p-1 cursor-pointer"
            aria-label="Close success message"
          >
            <X className="w-4 h-4" />
          </button>

        </div>
      )}

      {/* =========================================
          STEP 0 — Product Details
      ========================================== */}

      {currentStep === 0 && (
        <form
          onSubmit={handleSubmitProduct(onSubmitProduct)}
          noValidate
          className="bg-white rounded-2xl border border-neutral-200/80 p-6 sm:p-8 shadow-sm space-y-6"
        >
          {/* Section title */}
          <div className="flex items-center gap-2 pb-4 border-b border-neutral-100">
            <ShoppingBag className="w-5 h-5 text-amber-600" />
            <h2 className="text-lg font-bold text-neutral-900">
              Product Information
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            {/* =====================================
                Product Name
            ====================================== */}

            <div className="space-y-2">

              <label
                htmlFor="product-name"
                className="block text-xs font-bold uppercase tracking-wider text-neutral-700"
              >
                <span className="flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5 text-neutral-400" />
                  Product Name
                </span>

                <span className="text-rose-500 ml-1">
                  *
                </span>
              </label>

              <input
                id="product-name"
                type="text"
                placeholder="e.g. Premium Cotton Kurta Set"
                aria-invalid={!!productErrors.name}
                {...registerProduct("name", {
                  required: "Product name is required.",

                  setValueAs: (value) =>
                    value?.trimStart(),

                  minLength: {
                    value: 2,
                    message:
                      "Product name must contain at least 2 characters.",
                  },

                  maxLength: {
                    value: 120,
                    message:
                      "Product name cannot exceed 120 characters.",
                  },

                  validate: (value) => {
                    if (!value.trim()) {
                      return "Product name is required.";
                    }
                    return true;
                  },
                })}
                className={`w-full px-4 py-2.5 rounded-xl border text-sm text-neutral-900 placeholder:text-neutral-400 transition-all outline-none
                  ${productErrors.name
                    ? "border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
                    : "border-neutral-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
                  }
                `}
              />

              {productErrors.name && (
                <p className="text-xs text-rose-600 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {productErrors.name.message}
                </p>
              )}

            </div>

            {/* =====================================
                Category
            ====================================== */}

            <div className="space-y-2">

              <label
                htmlFor="product-category"
                className="block text-xs font-bold uppercase tracking-wider text-neutral-700"
              >
                <span className="flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5 text-neutral-400" />
                  Category
                </span>

                <span className="text-rose-500 ml-1">
                  *
                </span>
              </label>

              <div className="relative">
                <select
                  id="product-category"
                  disabled={categoriesLoading}
                  aria-invalid={!!productErrors.category}
                  {...registerProduct("category", {
                    required: "Please select a category.",
                  })}
                  className={`w-full px-4 py-2.5 rounded-xl border text-sm text-neutral-900 bg-white transition-all outline-none cursor-pointer appearance-none disabled:bg-neutral-100 disabled:cursor-not-allowed
                    ${productErrors.category
                      ? "border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
                      : "border-neutral-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
                    }
                  `}
                >
                  <option value="">
                    {categoriesLoading
                      ? "Loading categories..."
                      : "Select a category"}
                  </option>

                  {Array.isArray(categories) &&
                    categories.map((cat) => {
                      const catId = cat._id || cat.id;
                      return (
                        <option key={catId} value={catId}>
                          {cat.name}
                        </option>
                      );
                    })}
                </select>

                <ChevronDown className="w-4 h-4 text-neutral-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              {productErrors.category && (
                <p className="text-xs text-rose-600 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {productErrors.category.message}
                </p>
              )}

            </div>

          </div>

          {/* =========================================
              Gender Selection
          ========================================== */}

          <div className="space-y-2">

            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700">
              <span className="flex items-center gap-1">
                <Shirt className="w-3.5 h-3.5 text-neutral-400" />
                Target Gender
              </span>

              <span className="text-neutral-400 font-normal ml-1">
                (Select applicable)
              </span>
            </label>

            <div className="flex flex-wrap gap-3">
              {GENDER_OPTIONS.map((opt) => (
                <label
                  key={opt.value}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-neutral-300 bg-white text-sm text-neutral-700 cursor-pointer hover:bg-amber-50 hover:border-amber-400 transition-all has-[:checked]:bg-amber-50 has-[:checked]:border-amber-500 has-[:checked]:text-amber-800 has-[:checked]:font-semibold"
                >
                  <input
                    type="checkbox"
                    value={opt.value}
                    {...registerProduct("genders")}
                    className="accent-amber-600 w-3.5 h-3.5 cursor-pointer"
                  />

                  {opt.label}
                </label>
              ))}
            </div>

          </div>

          {/* =========================================
              Fabric
          ========================================== */}

          <div className="space-y-2">

            <label
              htmlFor="product-fabric"
              className="block text-xs font-bold uppercase tracking-wider text-neutral-700"
            >
              <span className="flex items-center gap-1">
                <Layers className="w-3.5 h-3.5 text-neutral-400" />
                Fabric / Material
              </span>

              <span className="text-neutral-400 font-normal ml-1">
                (Optional)
              </span>
            </label>

            <input
              id="product-fabric"
              type="text"
              placeholder="e.g. 100% Cotton, Silk Blend, Rayon"
              {...registerProduct("fabric", {
                maxLength: {
                  value: 200,
                  message: "Fabric info cannot exceed 200 characters.",
                },
              })}
              className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-sm text-neutral-900 placeholder:text-neutral-400 transition-all outline-none"
            />

            {productErrors.fabric && (
              <p className="text-xs text-rose-600 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {productErrors.fabric.message}
              </p>
            )}

          </div>

          {/* =========================================
              Description
          ========================================== */}

          <div className="space-y-2">

            <label
              htmlFor="product-description"
              className="block text-xs font-bold uppercase tracking-wider text-neutral-700"
            >
              <span className="flex items-center gap-1">
                <FileText className="w-3.5 h-3.5 text-neutral-400" />
                Description
              </span>

              <span className="text-neutral-400 font-normal ml-1">
                (Optional)
              </span>
            </label>

            <textarea
              id="product-description"
              rows={4}
              placeholder="Add a detailed description of the product..."
              {...registerProduct("description", {
                maxLength: {
                  value: 2000,
                  message: "Description cannot exceed 2000 characters.",
                },
              })}
              className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-sm text-neutral-900 placeholder:text-neutral-400 transition-all outline-none resize-none"
            />

            {productErrors.description && (
              <p className="text-xs text-rose-600 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {productErrors.description.message}
              </p>
            )}

          </div>

          {/* =========================================
              Actions
          ========================================== */}

          <div className="pt-4 border-t border-neutral-100 flex flex-col sm:flex-row items-center justify-end gap-3">

            <button
              type="submit"
              disabled={isSubmittingProduct}
              className="w-full sm:w-auto min-w-[200px] px-6 py-2.5 rounded-xl bg-neutral-950 text-white hover:bg-amber-600 text-xs font-semibold shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >

              {isSubmittingProduct ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Creating Product...
                </>
              ) : (
                <>
                  Create & Add Variants
                  <ArrowRight className="w-4 h-4" />
                </>
              )}

            </button>

          </div>

        </form>
      )}

      {/* =========================================
          STEP 1 — Add Variants
      ========================================== */}

      {currentStep === 1 && (
        <div className="space-y-6">

          {/* Created Product Summary */}
          {createdProduct && (
            <div className="bg-white rounded-2xl border border-neutral-200/80 p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200/60">
                  <CheckCircle2 className="w-5 h-5" />
                </div>

                <div>
                  <h3 className="text-sm font-bold text-neutral-900">
                    {createdProduct.name}
                  </h3>
                  <p className="text-[11px] text-neutral-400">
                    Product created • Now add size/color variants below
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Variants List */}
          {variants.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-neutral-700 flex items-center gap-1.5">
                  <Boxes className="w-4 h-4 text-amber-600" />
                  Added Variants ({variants.length})
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {variants.map((variant, index) => (
                  <VariantCard
                    key={index}
                    variant={variant}
                    index={index}
                    onRemove={handleRemoveVariant}
                    isRemoving={isSubmittingVariants}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Add Variant Form */}
          {isAddingVariant ? (
            <form
              onSubmit={handleSubmitVariant(onAddVariantToList)}
              noValidate
              className="bg-white rounded-2xl border border-amber-200 p-6 sm:p-8 shadow-sm space-y-6"
            >
              <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
                <div className="flex items-center gap-2">
                  <Palette className="w-5 h-5 text-amber-600" />
                  <h2 className="text-lg font-bold text-neutral-900">
                    New Variant
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setIsAddingVariant(false);
                    resetVariant();
                    resetVariantImageState();
                  }}
                  className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 transition-all cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">

                {/* Color */}
                <div className="space-y-2">
                  <label
                    htmlFor="variant-color"
                    className="block text-xs font-bold uppercase tracking-wider text-neutral-700"
                  >
                    <span className="flex items-center gap-1">
                      <Palette className="w-3.5 h-3.5 text-neutral-400" />
                      Color
                    </span>
                    <span className="text-rose-500 ml-1">*</span>
                  </label>

                  <input
                    id="variant-color"
                    type="text"
                    placeholder="e.g. Navy Blue, Maroon, Off-White"
                    aria-invalid={!!variantErrors.color}
                    {...registerVariant("color", {
                      required: "Color is required.",
                      minLength: {
                        value: 2,
                        message: "Color must be at least 2 characters.",
                      },
                    })}
                    className={`w-full px-4 py-2.5 rounded-xl border text-sm text-neutral-900 placeholder:text-neutral-400 transition-all outline-none
                      ${variantErrors.color
                        ? "border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
                        : "border-neutral-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
                      }
                    `}
                  />

                  {variantErrors.color && (
                    <p className="text-xs text-rose-600 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {variantErrors.color.message}
                    </p>
                  )}
                </div>

                {/* Size */}
                <div className="space-y-2">
                  <label
                    htmlFor="variant-size"
                    className="block text-xs font-bold uppercase tracking-wider text-neutral-700"
                  >
                    <span className="flex items-center gap-1">
                      <Ruler className="w-3.5 h-3.5 text-neutral-400" />
                      Size
                    </span>
                    <span className="text-rose-500 ml-1">*</span>
                  </label>

                  <div className="relative">
                    <select
                      id="variant-size"
                      aria-invalid={!!variantErrors.size}
                      {...registerVariant("size", {
                        required: "Please select a size.",
                      })}
                      className={`w-full px-4 py-2.5 rounded-xl border text-sm text-neutral-900 bg-white transition-all outline-none cursor-pointer appearance-none
                        ${variantErrors.size
                          ? "border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
                          : "border-neutral-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
                        }
                      `}
                    >
                      <option value="">Select size</option>
                      {SIZE_OPTIONS.map((size) => (
                        <option key={size} value={size}>
                          {size}
                        </option>
                      ))}
                    </select>

                    <ChevronDown className="w-4 h-4 text-neutral-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>

                  {variantErrors.size && (
                    <p className="text-xs text-rose-600 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {variantErrors.size.message}
                    </p>
                  )}
                </div>

              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">

                {/* MRP */}
                <div className="space-y-2">
                  <label
                    htmlFor="variant-mrp"
                    className="block text-xs font-bold uppercase tracking-wider text-neutral-700"
                  >
                    <span className="flex items-center gap-1">
                      <IndianRupee className="w-3.5 h-3.5 text-neutral-400" />
                      MRP
                    </span>
                    <span className="text-rose-500 ml-1">*</span>
                  </label>

                  <input
                    id="variant-mrp"
                    type="number"
                    min="0"
                    step="1"
                    placeholder="₹ 0"
                    aria-invalid={!!variantErrors.mrp}
                    {...registerVariant("mrp", {
                      required: "MRP is required.",
                      min: {
                        value: 1,
                        message: "MRP must be at least ₹1.",
                      },
                    })}
                    className={`w-full px-4 py-2.5 rounded-xl border text-sm text-neutral-900 placeholder:text-neutral-400 transition-all outline-none
                      ${variantErrors.mrp
                        ? "border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
                        : "border-neutral-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
                      }
                    `}
                  />

                  {variantErrors.mrp && (
                    <p className="text-xs text-rose-600 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {variantErrors.mrp.message}
                    </p>
                  )}
                </div>

                {/* Selling Price */}
                <div className="space-y-2">
                  <label
                    htmlFor="variant-selling-price"
                    className="block text-xs font-bold uppercase tracking-wider text-neutral-700"
                  >
                    <span className="flex items-center gap-1">
                      <IndianRupee className="w-3.5 h-3.5 text-neutral-400" />
                      Selling Price
                    </span>
                    <span className="text-rose-500 ml-1">*</span>
                  </label>

                  <input
                    id="variant-selling-price"
                    type="number"
                    min="0"
                    step="1"
                    placeholder="₹ 0"
                    aria-invalid={!!variantErrors.sellingPrice}
                    {...registerVariant("sellingPrice", {
                      required: "Selling price is required.",
                      min: {
                        value: 1,
                        message: "Selling price must be at least ₹1.",
                      },
                    })}
                    className={`w-full px-4 py-2.5 rounded-xl border text-sm text-neutral-900 placeholder:text-neutral-400 transition-all outline-none
                      ${variantErrors.sellingPrice
                        ? "border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
                        : "border-neutral-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
                      }
                    `}
                  />

                  {variantErrors.sellingPrice && (
                    <p className="text-xs text-rose-600 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {variantErrors.sellingPrice.message}
                    </p>
                  )}
                </div>

                {/* Stock */}
                <div className="space-y-2">
                  <label
                    htmlFor="variant-stock"
                    className="block text-xs font-bold uppercase tracking-wider text-neutral-700"
                  >
                    <span className="flex items-center gap-1">
                      <Boxes className="w-3.5 h-3.5 text-neutral-400" />
                      Stock Quantity
                    </span>
                  </label>

                  <input
                    id="variant-stock"
                    type="number"
                    min="0"
                    step="1"
                    placeholder="0"
                    {...registerVariant("currentStock", {
                      min: {
                        value: 0,
                        message: "Stock cannot be negative.",
                      },
                    })}
                    className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-sm text-neutral-900 placeholder:text-neutral-400 transition-all outline-none"
                  />

                  {variantErrors.currentStock && (
                    <p className="text-xs text-rose-600 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {variantErrors.currentStock.message}
                    </p>
                  )}
                </div>

              </div>

              {/* =========================================
                  Variant Images
              ========================================== */}

              <div className="space-y-2">

                <label className="text-xs font-bold uppercase tracking-wider text-neutral-700 flex items-center gap-1">
                  <ImageIcon className="w-3.5 h-3.5 text-neutral-400" />
                  Variant Images

                  <span className="text-neutral-400 font-normal ml-1">
                    (Up to {MAX_IMAGES_PER_VARIANT} images)
                  </span>
                </label>

                {/* Image Previews */}
                {variantImagePreviews.length > 0 && (
                  <div className="flex flex-wrap gap-3 mb-3">
                    {variantImagePreviews.map((preview, pIdx) => (
                      <div
                        key={pIdx}
                        className="relative w-20 h-20 rounded-xl overflow-hidden border border-neutral-200 bg-neutral-100 group shadow-xs"
                      >
                        <img
                          src={preview}
                          alt={`Preview ${pIdx + 1}`}
                          className="w-full h-full object-cover"
                        />

                        <button
                          type="button"
                          onClick={() => handleRemoveVariantImage(pIdx)}
                          className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity cursor-pointer"
                          aria-label={`Remove image ${pIdx + 1}`}
                        >
                          <X className="w-5 h-5 text-white" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Upload Zone */}
                {variantImages.length < MAX_IMAGES_PER_VARIANT && (
                  <label
                    htmlFor="variant-image-upload"
                    className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-2xl cursor-pointer transition-all text-center p-4 group
                      ${variantErrors.images
                        ? "border-rose-300 bg-rose-50/50"
                        : "border-neutral-300 bg-neutral-50 hover:bg-amber-50/50 hover:border-amber-400"
                      }
                    `}
                  >
                    <div className="p-2.5 rounded-full bg-white text-amber-600 shadow-xs border border-neutral-200 group-hover:scale-110 transition-transform mb-1.5">
                      <UploadCloud className="w-5 h-5" />
                    </div>

                    <span className="text-xs font-semibold text-neutral-700">
                      Click to upload variant images
                    </span>

                    <span className="text-[11px] text-neutral-400 mt-0.5">
                      JPG, PNG or WEBP • Maximum 5 MB each
                    </span>

                    <input
                      ref={variantFileInputRef}
                      id="variant-image-upload"
                      type="file"
                      multiple
                      accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                      onChange={handleVariantImageChange}
                      className="hidden"
                    />
                  </label>
                )}

                {variantErrors.images && (
                  <p className="text-xs text-rose-600 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {variantErrors.images.message}
                  </p>
                )}

              </div>

              {/* Variant Form Actions */}
              <div className="pt-4 border-t border-neutral-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddingVariant(false);
                    resetVariant();
                    resetVariantImageState();
                  }}
                  className="px-5 py-2.5 rounded-xl border border-neutral-300 text-neutral-600 hover:bg-neutral-100 text-xs font-semibold transition-all cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-amber-500 text-white hover:bg-amber-600 text-xs font-bold shadow-md flex items-center gap-2 transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Add Variant
                </button>
              </div>

            </form>
          ) : (
            /* Add Variant Button */
            <button
              type="button"
              onClick={() => setIsAddingVariant(true)}
              className="w-full py-4 rounded-2xl border-2 border-dashed border-neutral-300 bg-white hover:border-amber-400 hover:bg-amber-50/50 text-neutral-600 hover:text-amber-700 text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Plus className="w-5 h-5" />
              Add a Variant
            </button>
          )}

          {/* =========================================
              Step 2 Actions
          ========================================== */}

          <div className="pt-4 border-t border-neutral-200 flex flex-col sm:flex-row items-center justify-between gap-3">

            <button
              type="button"
              onClick={handleSkipVariants}
              disabled={isSubmittingVariants}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-neutral-300 text-neutral-600 hover:bg-neutral-100 text-xs font-semibold transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Skip for Now
            </button>

            <button
              type="button"
              onClick={handleSubmitAllVariants}
              disabled={variants.length === 0 || isSubmittingVariants}
              className="w-full sm:w-auto min-w-[200px] px-6 py-2.5 rounded-xl bg-neutral-950 text-white hover:bg-amber-600 text-xs font-semibold shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >

              {isSubmittingVariants ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Saving Variants...
                </>
              ) : (
                <>
                  Save All Variants ({variants.length})
                  <ArrowRight className="w-4 h-4" />
                </>
              )}

            </button>

          </div>

        </div>
      )}

      {/* =========================================
          STEP 2 — Complete / Summary
      ========================================== */}

      {currentStep === 2 && (
        <div className="bg-white rounded-2xl border border-neutral-200/80 p-8 sm:p-12 shadow-sm text-center space-y-6">

          <div className="w-20 h-20 mx-auto rounded-full bg-emerald-50 text-emerald-500 flex items-center justify-center border border-emerald-200 shadow-xs">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-neutral-900">
              Product Created Successfully!
            </h2>

            <p className="text-sm text-neutral-500 max-w-md mx-auto">
              {createdProduct?.name && (
                <>
                  <strong className="text-neutral-700">{createdProduct.name}</strong>
                  {" "}has been added to your catalog
                  {variants.length > 0 && (
                    <> with <strong className="text-amber-600">{variants.length} variant(s)</strong></>
                  )}.
                </>
              )}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">

            <button
              type="button"
              onClick={handleStartOver}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-neutral-950 text-white hover:bg-amber-600 text-xs font-semibold shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Another Product
            </button>

            <Link
              to="/admin/products"
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl border border-neutral-300 text-neutral-700 hover:bg-neutral-100 text-xs font-semibold flex items-center justify-center gap-2 transition-all"
            >
              <ShoppingBag className="w-4 h-4" />
              View All Products
            </Link>

          </div>

        </div>
      )}

    </div>
  );
}

export default AddProduct;