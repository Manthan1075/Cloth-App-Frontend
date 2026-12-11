import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  ImagePlus,
  Loader2,
  PackagePlus,
  Palette,
  Ruler,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { getProductById } from "../../services/ProductServices";
import { createVariant } from "../../services/VariantServices";

const MAX_IMAGES = 5;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const SIZE_OPTIONS = ["XS", "S", "M", "L", "XL", "XXL", "XXXL", "28", "30", "32", "34", "36", "38", "40", "42", "44", "Free Size"];
const inputClass = "w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/15";

export default function AddProductVariant() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const imageInputRef = useRef(null);
  const previewUrlsRef = useRef([]);
  const [product, setProduct] = useState(null);
  const [existingVariants, setExistingVariants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [images, setImages] = useState([]);
  const [form, setForm] = useState({ color: "", size: "", mrp: "", sellingPrice: "", currentStock: "0" });

  useEffect(() => {
    let current = true;
    getProductById(productId)
      .then((response) => {
        if (!current) return;
        if (!response?.product?._id) throw new Error(response?.message || "Product could not be found.");
        setProduct(response.product);
        setExistingVariants(response.variants || []);
      })
      .catch((loadError) => {
        if (current) setError(loadError?.message || "Product details could not be loaded.");
      })
      .finally(() => {
        if (current) setLoading(false);
      });
    return () => { current = false; };
  }, [productId]);

  useEffect(() => () => {
    previewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  const setField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({
      ...current,
      [field]: "",
      ...(field === "color" || field === "size" ? { size: "" } : {}),
    }));
    setError("");
  };

  const addImages = (event) => {
    const files = Array.from(event.target.files || []);
    if (images.length + files.length > MAX_IMAGES) {
      setError(`A variant can have up to ${MAX_IMAGES} images.`);
      event.target.value = "";
      return;
    }
    const invalidType = files.find((file) => !ALLOWED_TYPES.has(file.type));
    if (invalidType) {
      setError("Choose JPG, PNG, or WEBP image files.");
      event.target.value = "";
      return;
    }
    const oversized = files.find((file) => file.size > MAX_IMAGE_SIZE);
    if (oversized) {
      setError("Each image must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }
    const nextImages = files.map((file) => ({ file, url: URL.createObjectURL(file) }));
    previewUrlsRef.current.push(...nextImages.map((item) => item.url));
    setImages((current) => [...current, ...nextImages]);
    setError("");
    event.target.value = "";
  };

  const removeImage = (url) => {
    URL.revokeObjectURL(url);
    previewUrlsRef.current = previewUrlsRef.current.filter((previewUrl) => previewUrl !== url);
    setImages((current) => current.filter((item) => item.url !== url));
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    const color = form.color.trim();
    const size = form.size.trim();
    const mrp = Number(form.mrp);
    const sellingPrice = Number(form.sellingPrice);
    const currentStock = Number(form.currentStock);
    const nextErrors = {};

    if (!color || color.length > 60) nextErrors.color = "Enter a color name up to 60 characters.";
    if (!size || size.length > 60) nextErrors.size = "Enter a size up to 60 characters.";
    if (!Number.isFinite(mrp) || mrp <= 0) nextErrors.mrp = "Enter a valid price greater than zero.";
    if (!Number.isFinite(sellingPrice) || sellingPrice <= 0) nextErrors.sellingPrice = "Enter a valid selling price greater than zero.";
    else if (Number.isFinite(mrp) && sellingPrice > mrp) nextErrors.sellingPrice = "Selling price cannot be greater than MRP.";
    if (!Number.isInteger(currentStock) || currentStock < 0) nextErrors.currentStock = "Stock must be a whole number of zero or more.";

    const duplicate = existingVariants.some((variant) =>
      String(variant.color || "").trim().toLowerCase() === color.toLowerCase()
      && String(variant.size || "").trim().toLowerCase() === size.toLowerCase());
    if (duplicate) nextErrors.size = "This color and size combination already exists for this product.";

    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const payload = new FormData();
    payload.append("product", productId);
    payload.append("color", color);
    payload.append("size", size);
    payload.append("mrp", String(mrp));
    payload.append("sellingPrice", String(sellingPrice));
    payload.append("currentStock", String(currentStock));
    images.forEach(({ file }) => payload.append("images", file));

    setSaving(true);
    try {
      const response = await createVariant(payload);
      if (!response?.success) throw new Error(response?.message || "Variant could not be saved.");
      toast.success("Variant added to the product.");
      navigate(`/admin/product/${productId}/variants`);
    } catch (saveError) {
      const message = saveError?.message || "Variant could not be saved. Check the details and try again.";
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const coverImage = existingVariants.find((variant) => variant.coverImage)?.coverImage
    || existingVariants.find((variant) => variant.images?.length)?.images?.[0];

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-10 font-body">
      <Link to={product ? `/admin/product/${productId}/variants` : "/admin/products"} className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-500 transition hover:text-amber-800">
        <ArrowLeft size={15} /> {product ? "Back to variants" : "Back to products"}
      </Link>

      {loading ? (
        <div className="grid min-h-72 place-items-center rounded-3xl border border-neutral-200 bg-white"><Loader2 className="animate-spin text-amber-600" /></div>
      ) : !product ? (
        <section className="rounded-3xl border border-rose-200 bg-white p-8 text-center">
          <p className="text-sm font-semibold text-rose-700">{error || "Product could not be found."}</p>
          <Link to="/admin/products" className="mt-4 inline-flex rounded-xl bg-neutral-950 px-4 py-2.5 text-xs font-semibold text-white">Return to products</Link>
        </section>
      ) : (
        <>
          <header className="relative isolate overflow-hidden rounded-[28px] bg-gradient-to-br from-neutral-950 via-[#30271e] to-[#60451f] p-6 text-white shadow-xl sm:p-9">
            <div className="absolute -right-12 -top-24 -z-10 h-72 w-72 rounded-full border border-amber-100/10" />
            <p className="text-[10px] font-bold uppercase tracking-[.24em] text-amber-300">Catalog · Product variants</p>
            <h1 className="mt-3 font-display text-3xl font-light sm:text-4xl">Add a variant</h1>
            <p className="mt-2 max-w-xl text-sm text-white/60">Add a color and size combination with its own price, stock, and product photos.</p>
          </header>

          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_290px]">
            <form onSubmit={submit} className="space-y-6 rounded-3xl border border-neutral-200/80 bg-white p-5 shadow-sm sm:p-7">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[.18em] text-neutral-400">Adding variant for</p>
                <h2 className="mt-1 text-lg font-semibold text-neutral-900">{product.name}</h2>
                <p className="mt-1 text-xs text-neutral-500">{product.category?.name || "Product"} · {product.slug}</p>
              </div>

              {error && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}

              <div className="grid gap-5 sm:grid-cols-2">
                <label className="space-y-2">
                  <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-neutral-700"><Palette size={14} className="text-amber-700" /> Color <span className="text-rose-500">*</span></span>
                  <input value={form.color} onChange={(event) => setField("color", event.target.value)} required maxLength={60} aria-invalid={!!fieldErrors.color} className={`${inputClass} ${fieldErrors.color ? "border-rose-400" : ""}`} placeholder="e.g. Wine red" />
                  {fieldErrors.color && <span className="block text-xs text-rose-600">{fieldErrors.color}</span>}
                </label>
                <label className="space-y-2">
                  <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-neutral-700"><Ruler size={14} className="text-amber-700" /> Size <span className="text-rose-500">*</span></span>
                  <select value={form.size} onChange={(event) => setField("size", event.target.value)} required aria-invalid={!!fieldErrors.size} className={`${inputClass} ${fieldErrors.size ? "border-rose-400" : ""}`}>
                    <option value="" disabled>Select a size</option>
                    {SIZE_OPTIONS.map((size) => <option key={size} value={size}>{size}</option>)}
                  </select>
                  {fieldErrors.size && <span className="block text-xs text-rose-600">{fieldErrors.size}</span>}
                </label>
              </div>

              <div className="grid gap-5 sm:grid-cols-3">
                <label className="space-y-2">
                  <span className="block text-xs font-bold uppercase tracking-wider text-neutral-700">MRP (₹) <span className="text-rose-500">*</span></span>
                  <input type="number" min="0.01" step="0.01" value={form.mrp} onChange={(event) => setField("mrp", event.target.value)} required aria-invalid={!!fieldErrors.mrp} className={`${inputClass} ${fieldErrors.mrp ? "border-rose-400" : ""}`} placeholder="2499" />
                  {fieldErrors.mrp && <span className="block text-xs text-rose-600">{fieldErrors.mrp}</span>}
                </label>
                <label className="space-y-2">
                  <span className="block text-xs font-bold uppercase tracking-wider text-neutral-700">Selling price (₹) <span className="text-rose-500">*</span></span>
                  <input type="number" min="0.01" step="0.01" value={form.sellingPrice} onChange={(event) => setField("sellingPrice", event.target.value)} required aria-invalid={!!fieldErrors.sellingPrice} className={`${inputClass} ${fieldErrors.sellingPrice ? "border-rose-400" : ""}`} placeholder="1999" />
                  {fieldErrors.sellingPrice && <span className="block text-xs text-rose-600">{fieldErrors.sellingPrice}</span>}
                </label>
                <label className="space-y-2">
                  <span className="block text-xs font-bold uppercase tracking-wider text-neutral-700">Opening stock <span className="text-rose-500">*</span></span>
                  <input type="number" min="0" step="1" value={form.currentStock} onChange={(event) => setField("currentStock", event.target.value)} required aria-invalid={!!fieldErrors.currentStock} className={`${inputClass} ${fieldErrors.currentStock ? "border-rose-400" : ""}`} />
                  {fieldErrors.currentStock && <span className="block text-xs text-rose-600">{fieldErrors.currentStock}</span>}
                </label>
              </div>

              <section className="space-y-3">
                <div>
                  <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-neutral-700"><ImagePlus size={14} className="text-amber-700" /> Variant photos <span className="font-normal normal-case tracking-normal text-neutral-400">Optional · up to 5</span></h3>
                  <p className="mt-1 text-[11px] text-neutral-400">JPG, PNG, or WEBP · each image up to 5 MB</p>
                </div>
                <input ref={imageInputRef} type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={addImages} />
                <div className="flex flex-wrap gap-3">
                  {images.map(({ url, file }) => (
                    <div key={url} className="relative h-24 w-20 overflow-hidden rounded-xl border border-neutral-200 bg-neutral-100">
                      <img src={url} alt={file.name} className="h-full w-full object-cover" />
                      <button type="button" onClick={() => removeImage(url)} aria-label={`Remove ${file.name}`} className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-neutral-950/80 text-white hover:bg-rose-600"><Trash2 size={12} /></button>
                    </div>
                  ))}
                  {images.length < MAX_IMAGES && (
                    <button type="button" onClick={() => imageInputRef.current?.click()} className="grid h-24 w-20 place-items-center rounded-xl border border-dashed border-neutral-300 bg-neutral-50 text-neutral-500 transition hover:border-amber-400 hover:bg-amber-50 hover:text-amber-800">
                      <span className="text-center"><Upload size={17} className="mx-auto" /><span className="mt-2 block text-[10px] font-semibold">Upload</span></span>
                    </button>
                  )}
                </div>
              </section>

              <div className="flex flex-wrap justify-end gap-3 border-t border-neutral-100 pt-5">
                <Link to={`/admin/product/${productId}/variants`} className="rounded-xl border border-neutral-200 px-5 py-3 text-xs font-semibold text-neutral-600 transition hover:bg-neutral-50">Cancel</Link>
                <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-neutral-950 px-5 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-60">
                  {saving ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />}
                  {saving ? "Saving variant…" : "Save variant"}
                </button>
              </div>
            </form>

            <aside className="space-y-4">
              <section className="overflow-hidden rounded-3xl border border-neutral-200/80 bg-white shadow-sm">
                <div className="aspect-[4/3] bg-neutral-100">
                  {coverImage ? <img src={coverImage} alt={product.name} className="h-full w-full object-cover" onError={(event) => { event.currentTarget.style.display = "none"; }} /> : <div className="grid h-full place-items-center text-amber-700"><PackagePlus size={32} /></div>}
                </div>
                <div className="p-5">
                  <p className="text-[10px] font-bold uppercase tracking-[.18em] text-neutral-400">Existing variants</p>
                  <p className="mt-1 text-2xl font-semibold text-neutral-900">{existingVariants.length}</p>
                  {existingVariants.length ? (
                    <div className="mt-4 max-h-56 space-y-2 overflow-y-auto">
                      {existingVariants.map((variant) => <div key={variant._id} className="flex items-center justify-between gap-3 rounded-xl bg-neutral-50 px-3 py-2 text-xs"><span className="truncate font-medium text-neutral-700">{variant.color} · {variant.size}</span><span className="shrink-0 text-neutral-500">{variant.currentStock} in stock</span></div>)}
                    </div>
                  ) : <p className="mt-2 text-xs leading-5 text-neutral-400">This product has no variants yet. Add the first size and color here.</p>}
                </div>
              </section>
              <Link to={`/admin/product/${productId}/edit`} className="flex items-center justify-between rounded-2xl border border-neutral-200 bg-white p-4 text-xs font-semibold text-neutral-700 transition hover:border-amber-300 hover:text-amber-800"><span>Edit product details</span><ArrowLeft size={15} className="rotate-180" /></Link>
            </aside>
          </div>
        </>
      )}
    </div>
  );
}
