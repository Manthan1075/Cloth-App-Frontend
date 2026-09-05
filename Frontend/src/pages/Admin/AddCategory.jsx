import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";

import {
  FolderPlus,
  UploadCloud,
  X,
  ArrowLeft,
  Loader2,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Link2,
  RefreshCw,
  Image as ImageIcon,
} from "lucide-react";

import { fetchCategories } from "../../feature/categorySlice";
import { addCategory } from "../../services/CategoryServices";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const generateSlug = (text = "") => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
};

function AddCategory() {
  const dispatch = useDispatch();

  const fileInputRef = useRef(null);

  const { categories = [], loading: categoriesLoading } = useSelector(
    (state) => state.category || {}
  );

  /*
   * UI-only state.
   *
   * Form values are handled by React Hook Form.
   */
  const [imagePreview, setImagePreview] = useState(null);
  const [isSlugUserModified, setIsSlugUserModified] = useState(false);

  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    setError,
    clearErrors,
    formState: {
      errors,
      isSubmitting,
      isDirty,
    },
  } = useForm({
    mode: "onBlur",

    defaultValues: {
      name: "",
      slug: "",
      parentCategory: "",
      image: null,
    },
  });

  const name = watch("name");
  const slug = watch("slug");
  const image = watch("image");

  /*
   * ------------------------------------------
   * Fetch categories
   * ------------------------------------------
   */

  useEffect(() => {
    if (!categoriesLoading && categories.length === 0) {
      dispatch(fetchCategories());
    }
  }, [dispatch, categories.length, categoriesLoading]);

  /*
   * ------------------------------------------
   * Automatically generate slug from name
   * ------------------------------------------
   */

  useEffect(() => {
    if (!isSlugUserModified) {
      setValue("slug", generateSlug(name), {
        shouldValidate: true,
        shouldDirty: Boolean(name),
      });
    }
  }, [name, isSlugUserModified, setValue]);

  /*
   * ------------------------------------------
   * Image preview
   * ------------------------------------------
   */

  useEffect(() => {
    if (!(image instanceof File)) {
      setImagePreview(null);
      return;
    }

    const previewUrl = URL.createObjectURL(image);

    setImagePreview(previewUrl);

    return () => {
      URL.revokeObjectURL(previewUrl);
    };
  }, [image]);

  /*
   * ------------------------------------------
   * Image validation
   * ------------------------------------------
   */

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    clearErrors("image");

    if (!file) {
      setValue("image", null);
      return;
    }

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setError("image", {
        type: "manual",
        message: "Only JPG, PNG and WEBP images are allowed.",
      });

      event.target.value = "";
      setValue("image", null);

      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setError("image", {
        type: "manual",
        message: "Image size must be less than 5 MB.",
      });

      event.target.value = "";
      setValue("image", null);

      return;
    }

    setValue("image", file, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  /*
   * ------------------------------------------
   * Remove image
   * ------------------------------------------
   */

  const handleRemoveImage = () => {
    setValue("image", null, {
      shouldDirty: true,
      shouldValidate: true,
    });

    clearErrors("image");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  /*
   * ------------------------------------------
   * Manual slug change
   * ------------------------------------------
   */

  const handleSlugChange = (event) => {
    const formattedSlug = generateSlug(event.target.value);

    setIsSlugUserModified(true);

    setValue("slug", formattedSlug, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  /*
   * ------------------------------------------
   * Resync slug with category name
   * ------------------------------------------
   */

  const handleSyncSlug = () => {
    setIsSlugUserModified(false);

    setValue("slug", generateSlug(name), {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  /*
   * ------------------------------------------
   * Reset form
   * ------------------------------------------
   */

  const handleResetForm = () => {
    reset({
      name: "",
      slug: "",
      parentCategory: "",
      image: null,
    });

    setIsSlugUserModified(false);

    setErrorMsg("");
    setSuccessMsg("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  /*
   * ------------------------------------------
   * Submit
   * ------------------------------------------
   */

  const onSubmit = async (data) => {
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const formData = new FormData();

      formData.append("name", data.name.trim());

      if (data.slug?.trim()) {
        formData.append("slug", data.slug.trim());
      }

      if (data.parentCategory) {
        formData.append(
          "parentCategory",
          data.parentCategory
        );
      }

      if (data.image instanceof File) {
        formData.append("image", data.image);
      }

      const response = await addCategory(formData);

      if (!response || response.success === false) {
        throw new Error(
          response?.message ||
          "Failed to create category."
        );
      }

      setSuccessMsg(
        response?.message ||
        "Category created successfully!"
      );

      /*
       * Reset form after successful creation
       */
      reset({
        name: "",
        slug: "",
        parentCategory: "",
        image: null,
      });

      setIsSlugUserModified(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      /*
       * Refresh Redux category data
       */
      dispatch(fetchCategories());
    } catch (error) {
      console.error(
        "Create category error:",
        error
      );

      /*
       * Axios-style API error handling
       */
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Something went wrong while creating the category.";

      setErrorMsg(message);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 font-body">

      {/* =========================================
          Header
      ========================================== */}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-neutral-200">

        <div className="flex items-center gap-3">

          <div className="p-3 rounded-2xl bg-amber-50 text-amber-700 border border-amber-200/80 shadow-xs">
            <FolderPlus className="w-6 h-6" />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-neutral-900 flex items-center gap-2">
              <span>Add New Category</span>

              <Sparkles className="w-4 h-4 text-amber-500" />
            </h1>

            <p className="text-xs sm:text-sm text-neutral-500 mt-0.5">
              Create and manage product categories for your
              e-commerce store
            </p>
          </div>

        </div>

        <Link
          to="/admin/categories"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-neutral-200 bg-white text-neutral-700 text-xs font-semibold hover:bg-neutral-50 transition-all shadow-xs self-start sm:self-center"
        >
          <ArrowLeft className="w-4 h-4" />

          <span>Back to Categories</span>
        </Link>

      </div>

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
              Creation Error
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
          Form
      ========================================== */}

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="bg-white rounded-2xl border border-neutral-200/80 p-6 sm:p-8 shadow-sm space-y-6"
      >

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* =====================================
              Category Name
          ====================================== */}

          <div className="space-y-2">

            <label
              htmlFor="category-name"
              className="block text-xs font-bold uppercase tracking-wider text-neutral-700"
            >
              Category Name

              <span className="text-rose-500 ml-1">
                *
              </span>
            </label>

            <input
              id="category-name"
              type="text"
              placeholder="e.g. Kurta Sets, Ethnic Wear, Sarees"
              aria-invalid={!!errors.name}
              {...register("name", {
                required:
                  "Category name is required.",

                setValueAs: (value) =>
                  value?.trimStart(),

                minLength: {
                  value: 2,
                  message:
                    "Category name must contain at least 2 characters.",
                },

                maxLength: {
                  value: 80,
                  message:
                    "Category name cannot exceed 80 characters.",
                },

                validate: (value) => {
                  if (!value.trim()) {
                    return "Category name is required.";
                  }

                  return true;
                },
              })}
              className={`w-full px-4 py-2.5 rounded-xl border text-sm text-neutral-900 placeholder:text-neutral-400 transition-all outline-none
                ${errors.name
                  ? "border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
                  : "border-neutral-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
                }
              `}
            />

            {errors.name && (
              <p className="text-xs text-rose-600 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />

                {errors.name.message}
              </p>
            )}

          </div>

          {/* =====================================
              Slug
          ====================================== */}

          <div className="space-y-2">

            <div className="flex items-center justify-between">

              <label
                htmlFor="category-slug"
                className="text-xs font-bold uppercase tracking-wider text-neutral-700 flex items-center gap-1"
              >
                <Link2 className="w-3.5 h-3.5 text-neutral-400" />

                URL Slug
              </label>

              {isSlugUserModified && (
                <button
                  type="button"
                  onClick={handleSyncSlug}
                  className="text-[11px] text-amber-600 hover:text-amber-700 font-medium flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />

                  Sync with Name
                </button>
              )}

            </div>

            <input
              id="category-slug"
              type="text"
              value={slug || ""}
              placeholder="e.g. kurta-sets"
              aria-invalid={!!errors.slug}
              {...register("slug", {
                maxLength: {
                  value: 100,
                  message:
                    "Slug cannot exceed 100 characters.",
                },

                pattern: {
                  value: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
                  message:
                    "Slug can only contain lowercase letters, numbers and hyphens.",
                },
              })}
              onChange={handleSlugChange}
              className={`w-full px-4 py-2.5 rounded-xl border text-sm font-mono text-neutral-800 placeholder:text-neutral-400 transition-all outline-none bg-neutral-50/50
                ${errors.slug
                  ? "border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
                  : "border-neutral-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
                }
              `}
            />

            {errors.slug ? (
              <p className="text-xs text-rose-600 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />

                {errors.slug.message}
              </p>
            ) : (
              <p className="text-[11px] text-neutral-400">
                Automatically generated from the category
                name. You can customize it.
              </p>
            )}

          </div>

        </div>

        {/* =========================================
            Parent Category
        ========================================== */}

        <div className="space-y-2">

          <label
            htmlFor="parent-category"
            className="block text-xs font-bold uppercase tracking-wider text-neutral-700"
          >
            Parent Category

            <span className="text-neutral-400 font-normal ml-1">
              (Optional)
            </span>
          </label>

          <select
            id="parent-category"
            disabled={categoriesLoading}
            {...register("parentCategory")}
            className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-sm text-neutral-900 bg-white transition-all outline-none cursor-pointer disabled:bg-neutral-100 disabled:cursor-not-allowed"
          >

            <option value="">
              {categoriesLoading
                ? "Loading categories..."
                : "None (Top-level Root Category)"}
            </option>

            {Array.isArray(categories) &&
              categories.map((category) => {

                const categoryId =
                  category._id || category.id;

                return (
                  <option
                    key={categoryId}
                    value={categoryId}
                  >
                    {category.name}

                    {category.slug
                      ? ` (/${category.slug})`
                      : ""}
                  </option>
                );
              })}

          </select>

          <p className="text-[11px] text-neutral-400">
            Select a parent when creating a sub-category.
            Example: Men's Wear → Shirts.
          </p>

        </div>

        {/* =========================================
            Image
        ========================================== */}

        <div className="space-y-2">

          <label className="text-xs font-bold uppercase tracking-wider text-neutral-700 flex items-center gap-1">

            <ImageIcon className="w-3.5 h-3.5 text-neutral-400" />

            Category Banner / Icon Image

          </label>

          {imagePreview ? (

            <div className="relative w-full max-w-sm aspect-[16/9] rounded-xl overflow-hidden border border-neutral-200 bg-neutral-100 group shadow-xs">

              <img
                src={imagePreview}
                alt="Selected category preview"
                className="w-full h-full object-cover"
              />

              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">

                <button
                  type="button"
                  onClick={handleRemoveImage}
                  disabled={isSubmitting}
                  className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-medium flex items-center gap-1 shadow-md hover:bg-rose-700 transition-all cursor-pointer disabled:opacity-50"
                >
                  <X className="w-4 h-4" />

                  Remove Image
                </button>

              </div>

            </div>

          ) : (

            <label
              htmlFor="image-upload"
              className={`flex flex-col items-center justify-center w-full h-40 border-2 border-dashed rounded-2xl cursor-pointer transition-all text-center p-4 group
                ${errors.image
                  ? "border-rose-300 bg-rose-50/50"
                  : "border-neutral-300 bg-neutral-50 hover:bg-amber-50/50 hover:border-amber-400"
                }
              `}
            >

              <div className="p-3 rounded-full bg-white text-amber-600 shadow-xs border border-neutral-200 group-hover:scale-110 transition-transform mb-2">

                <UploadCloud className="w-6 h-6" />

              </div>

              <span className="text-xs font-semibold text-neutral-700">
                Click to upload category image
              </span>

              <span className="text-[11px] text-neutral-400 mt-1">
                JPG, PNG or WEBP • Maximum 5 MB
              </span>

              <input
                ref={fileInputRef}
                id="image-upload"
                type="file"
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                disabled={isSubmitting}
                className="hidden"
              />

            </label>

          )}

          {errors.image && (
            <p className="text-xs text-rose-600 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" />

              {errors.image.message}
            </p>
          )}

        </div>

        {/* =========================================
            Actions
        ========================================== */}

        <div className="pt-4 border-t border-neutral-100 flex flex-col sm:flex-row items-center justify-end gap-3">

          <button
            type="button"
            onClick={handleResetForm}
            disabled={isSubmitting || !isDirty}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-neutral-300 text-neutral-600 hover:bg-neutral-100 text-xs font-semibold transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Reset
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto min-w-[165px] px-6 py-2.5 rounded-xl bg-neutral-950 text-white hover:bg-amber-600 text-xs font-semibold shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >

            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />

                Creating Category...
              </>
            ) : (
              <>
                <FolderPlus className="w-4 h-4" />

                Create Category
              </>
            )}

          </button>

        </div>

      </form>

    </div>
  );
}

export default AddCategory;