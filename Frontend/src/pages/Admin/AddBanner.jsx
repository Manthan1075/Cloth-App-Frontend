import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";

import {
  ImagePlus,
  UploadCloud,
  X,
  ArrowLeft,
  Loader2,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Link2,
  Image as ImageIcon,
} from "lucide-react";

import { addBanner } from "../../services/HeroSectionService";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

function AddBanner() {
  const fileInputRef = useRef(null);

  const [imagePreview, setImagePreview] = useState(null);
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
      title: "",
      redirectUrl: "",
      image: null,
    },
  });

  const image = watch("image");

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
   * Reset form
   * ------------------------------------------
   */
  const handleResetForm = () => {
    reset({
      title: "",
      redirectUrl: "",
      image: null,
    });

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

    if (!data.image) {
      setError("image", {
        type: "manual",
        message: "Banner image is required.",
      });
      return;
    }

    try {
      const formData = new FormData();

      formData.append("image", data.image);

      if (data.title?.trim()) {
        formData.append("title", data.title.trim());
      }

      if (data.redirectUrl?.trim()) {
        formData.append("redirectUrl", data.redirectUrl.trim());
      }

      const response = await addBanner(formData);

      if (!response || response.success === false) {
        throw new Error(
          response?.message || "Failed to create banner."
        );
      }

      setSuccessMsg(
        response?.message || "Banner created successfully!"
      );

      reset({
        title: "",
        redirectUrl: "",
        image: null,
      });

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (error) {
      console.error("Create banner error:", error);

      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Something went wrong while creating the banner.";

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
            <ImagePlus className="w-6 h-6" />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-neutral-900 flex items-center gap-2">
              <span>Add New Banner</span>
              <Sparkles className="w-4 h-4 text-amber-500" />
            </h1>

            <p className="text-xs sm:text-sm text-neutral-500 mt-0.5">
              Upload a hero banner image for the storefront homepage carousel
            </p>
          </div>

        </div>

        <Link
          to="/admin/banners"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-neutral-200 bg-white text-neutral-700 text-xs font-semibold hover:bg-neutral-50 transition-all shadow-xs self-start sm:self-center"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Banners</span>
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
            <h4 className="font-semibold">Creation Error</h4>
            <p className="text-xs mt-0.5 text-rose-700">{errorMsg}</p>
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
            <h4 className="font-semibold">Success</h4>
            <p className="text-xs mt-0.5 text-emerald-700">{successMsg}</p>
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

        {/* =====================================
            Banner Image (Required)
        ====================================== */}

        <div className="space-y-2">

          <label className="text-xs font-bold uppercase tracking-wider text-neutral-700 flex items-center gap-1">
            <ImageIcon className="w-3.5 h-3.5 text-neutral-400" />
            Banner Image
            <span className="text-rose-500 ml-1">*</span>
          </label>

          {imagePreview ? (

            <div className="relative w-full aspect-[21/9] rounded-xl overflow-hidden border border-neutral-200 bg-neutral-100 group shadow-xs">

              <img
                src={imagePreview}
                alt="Selected banner preview"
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
              htmlFor="banner-image-upload"
              className={`flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-2xl cursor-pointer transition-all text-center p-4 group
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
                Click to upload banner image
              </span>

              <span className="text-[11px] text-neutral-400 mt-1">
                JPG, PNG or WEBP • Maximum 5 MB • Recommended 1920×800px
              </span>

              <input
                ref={fileInputRef}
                id="banner-image-upload"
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* =====================================
              Banner Title
          ====================================== */}

          <div className="space-y-2">

            <label
              htmlFor="banner-title"
              className="block text-xs font-bold uppercase tracking-wider text-neutral-700"
            >
              Banner Title
              <span className="text-neutral-400 font-normal ml-1">(Optional)</span>
            </label>

            <input
              id="banner-title"
              type="text"
              placeholder="e.g. Summer Sale — Up to 50% Off"
              aria-invalid={!!errors.title}
              {...register("title", {
                setValueAs: (value) => value?.trimStart(),
                maxLength: {
                  value: 120,
                  message: "Title cannot exceed 120 characters.",
                },
              })}
              className={`w-full px-4 py-2.5 rounded-xl border text-sm text-neutral-900 placeholder:text-neutral-400 transition-all outline-none
                ${errors.title
                  ? "border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
                  : "border-neutral-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
                }
              `}
            />

            {errors.title ? (
              <p className="text-xs text-rose-600 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.title.message}
              </p>
            ) : (
              <p className="text-[11px] text-neutral-400">
                Displayed as overlay text on the banner slide.
              </p>
            )}

          </div>

          {/* =====================================
              Redirect URL
          ====================================== */}

          <div className="space-y-2">

            <label
              htmlFor="banner-redirect-url"
              className="text-xs font-bold uppercase tracking-wider text-neutral-700 flex items-center gap-1"
            >
              <Link2 className="w-3.5 h-3.5 text-neutral-400" />
              Redirect URL
              <span className="text-neutral-400 font-normal ml-1">(Optional)</span>
            </label>

            <input
              id="banner-redirect-url"
              type="text"
              placeholder="e.g. /category/summer-sale or https://example.com"
              aria-invalid={!!errors.redirectUrl}
              {...register("redirectUrl", {
                setValueAs: (value) => value?.trimStart(),
                maxLength: {
                  value: 500,
                  message: "URL cannot exceed 500 characters.",
                },
              })}
              className={`w-full px-4 py-2.5 rounded-xl border text-sm font-mono text-neutral-800 placeholder:text-neutral-400 transition-all outline-none bg-neutral-50/50
                ${errors.redirectUrl
                  ? "border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
                  : "border-neutral-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
                }
              `}
            />

            {errors.redirectUrl ? (
              <p className="text-xs text-rose-600 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.redirectUrl.message}
              </p>
            ) : (
              <p className="text-[11px] text-neutral-400">
                Where the "Shop Now" button takes the user. Can be a relative path or full URL.
              </p>
            )}

          </div>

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
                Uploading Banner...
              </>
            ) : (
              <>
                <ImagePlus className="w-4 h-4" />
                Create Banner
              </>
            )}
          </button>

        </div>

      </form>

    </div>
  );
}

export default AddBanner;
