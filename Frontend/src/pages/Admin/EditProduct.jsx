import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Layers,
  Loader2,
  PackagePlus,
  Save,
  Shirt,
  ShoppingBag,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { getProductById, updateProduct } from "../../services/ProductServices";
import { getCategories } from "../../services/CategoryServices";

const GENDER_OPTIONS = [
  { value: "male", label: "Men" },
  { value: "female", label: "Women" },
];

const inputClass = "w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/15";

export default function EditProduct() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ name: "", category: "", genders: [], fabric: "", description: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let current = true;
    setLoading(true);
    setError("");
    Promise.all([
      getProductById(productId),
      getCategories({ page: 1, limit: 100, isActive: true, sort: "name-asc" }),
    ])
      .then(([productResponse, categoryResponse]) => {
        if (!current) return;
        const currentProduct = productResponse?.product;
        if (!currentProduct?._id) throw new Error(productResponse?.message || "Product could not be found.");

        const activeCategories = categoryResponse?.categories || [];
        const currentCategory = currentProduct.category;
        const categoryId = currentCategory?._id || currentCategory || "";
        const categoryList = [...activeCategories];
        if (currentCategory && !categoryList.some((item) => String(item._id) === String(categoryId))) {
          categoryList.push(typeof currentCategory === "object"
            ? currentCategory
            : { _id: currentCategory, name: "Current category", isActive: false });
        }

        setProduct(currentProduct);
        setCategories(categoryList);
        setForm({
          name: currentProduct.name || "",
          category: String(categoryId),
          genders: Array.isArray(currentProduct.genders) ? currentProduct.genders : [],
          fabric: currentProduct.fabric || "",
          description: currentProduct.description || "",
        });
      })
      .catch((loadError) => {
        if (current) setError(loadError?.message || "Product details could not be loaded.");
      })
      .finally(() => {
        if (current) setLoading(false);
      });
    return () => { current = false; };
  }, [productId]);

  const setField = (field, value) => setForm((current) => ({ ...current, [field]: value }));
  const toggleGender = (gender) => {
    setForm((current) => ({
      ...current,
      genders: current.genders.includes(gender)
        ? current.genders.filter((value) => value !== gender)
        : [...current.genders, gender],
    }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    const payload = {
      name: form.name.trim(),
      category: form.category,
      genders: form.genders,
      fabric: form.fabric.trim(),
      description: form.description.trim(),
    };
    if (!payload.name || payload.name.length > 120) {
      setError("Enter a product name between 1 and 120 characters.");
      return;
    }
    if (!payload.category) {
      setError("Choose a category before saving the product.");
      return;
    }
    if (payload.fabric.length > 200 || payload.description.length > 2000) {
      setError("Fabric must be 200 characters or fewer and description must be 2,000 characters or fewer.");
      return;
    }

    setSaving(true);
    try {
      const response = await updateProduct(productId, payload);
      if (!response?.success) throw new Error(response?.message || "Product changes were not saved.");
      setProduct((current) => ({
        ...current,
        ...(response.product || payload),
        variants: current?.variants || [],
      }));
      toast.success("Product details updated.");
    } catch (saveError) {
      const message = saveError?.message || "Product could not be updated.";
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const coverImage = product?.variants?.find((variant) => variant.coverImage)?.coverImage
    || product?.variants?.find((variant) => variant.images?.length)?.images?.[0];

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-10 font-body">
      <Link to="/admin/products" className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-500 transition hover:text-amber-800">
        <ArrowLeft size={15} /> Back to products
      </Link>

      {loading ? (
        <div className="grid min-h-72 place-items-center rounded-3xl border border-neutral-200 bg-white"><Loader2 className="animate-spin text-amber-600" /></div>
      ) : error && !product ? (
        <section className="rounded-3xl border border-rose-200 bg-white p-8 text-center">
          <p className="text-sm font-semibold text-rose-700">{error}</p>
          <button type="button" onClick={() => navigate("/admin/products")} className="mt-4 rounded-xl bg-neutral-950 px-4 py-2.5 text-xs font-semibold text-white">Return to products</button>
        </section>
      ) : product && (
        <>
          <header className="relative isolate overflow-hidden rounded-[28px] bg-gradient-to-br from-neutral-950 via-[#30271e] to-[#60451f] p-6 text-white shadow-xl sm:p-9">
            <div className="absolute -right-14 -top-24 -z-10 h-72 w-72 rounded-full border border-amber-100/10" />
            <div className="relative flex flex-wrap items-end justify-between gap-5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[.24em] text-amber-300">Catalog · Edit product</p>
                <h1 className="mt-3 font-display text-3xl font-light sm:text-4xl">Update product details</h1>
                <p className="mt-2 max-w-xl text-sm text-white/60">Changes save directly to the product record. Size, color, price, stock, and imagery are managed on its variants.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link to={`/admin/product/${productId}/variants`} className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/10">
                  Manage variants <ArrowRight size={14} />
                </Link>
                <Link to={`/admin/product/${productId}/variants/add`} className="inline-flex items-center gap-2 rounded-full bg-amber-300 px-4 py-2.5 text-xs font-bold text-neutral-950 transition hover:bg-amber-200">
                  <PackagePlus size={15} /> Add variant
                </Link>
              </div>
            </div>
          </header>

          {error && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}

          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_290px]">
            <form onSubmit={submit} className="space-y-6 rounded-3xl border border-neutral-200/80 bg-white p-5 shadow-sm sm:p-7">
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="space-y-2">
                  <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-neutral-700"><ShoppingBag size={14} className="text-amber-700" /> Product name <span className="text-rose-500">*</span></span>
                  <input value={form.name} onChange={(event) => setField("name", event.target.value)} required maxLength={120} className={inputClass} placeholder="e.g. Handwoven silk kurta" />
                  <span className="block text-[10px] text-neutral-400">{form.name.length}/120 characters · product URL updates from this name</span>
                </label>

                <label className="space-y-2">
                  <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-neutral-700"><Layers size={14} className="text-amber-700" /> Category <span className="text-rose-500">*</span></span>
                  <select value={form.category} onChange={(event) => setField("category", event.target.value)} required className={inputClass}>
                    <option value="" disabled>Select a category</option>
                    {categories.map((category) => <option key={category._id} value={category._id}>{category.name}{category.isActive === false ? " · inactive" : ""}</option>)}
                  </select>
                </label>
              </div>

              <fieldset className="space-y-2">
                <legend className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-neutral-700"><Shirt size={14} className="text-amber-700" /> Target customer</legend>
                <div className="flex flex-wrap gap-2">
                  {GENDER_OPTIONS.map((option) => {
                    const selected = form.genders.includes(option.value);
                    return (
                      <button key={option.value} type="button" aria-pressed={selected} onClick={() => toggleGender(option.value)} className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm transition ${selected ? "border-amber-400 bg-amber-50 font-semibold text-amber-900" : "border-neutral-200 text-neutral-600 hover:border-amber-300 hover:bg-amber-50/50"}`}>
                        <span className={`grid h-4 w-4 place-items-center rounded border ${selected ? "border-amber-600 bg-amber-600 text-white" : "border-neutral-300 bg-white"}`}>{selected && <Check size={11} />}</span>
                        {option.label}
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] text-neutral-400">Leave both unselected if the product is for everyone.</p>
              </fieldset>

              <label className="block space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-700">Fabric / material</span>
                <input value={form.fabric} onChange={(event) => setField("fabric", event.target.value)} maxLength={200} className={inputClass} placeholder="e.g. Cotton, silk blend, rayon" />
                <span className="block text-[10px] text-neutral-400">Optional · up to 200 characters</span>
              </label>

              <label className="block space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-700">Product description</span>
                <textarea value={form.description} onChange={(event) => setField("description", event.target.value)} maxLength={2000} rows={6} className={`${inputClass} resize-y`} placeholder="Describe the fabric, fit, occasion, and care details…" />
                <span className="block text-right text-[10px] text-neutral-400">{form.description.length}/2,000 characters</span>
              </label>

              <div className="flex flex-wrap justify-end gap-3 border-t border-neutral-100 pt-5">
                <Link to="/admin/products" className="rounded-xl border border-neutral-200 px-5 py-3 text-xs font-semibold text-neutral-600 transition hover:bg-neutral-50">Cancel</Link>
                <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-neutral-950 px-5 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-60">
                  {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                  {saving ? "Saving changes…" : "Save changes"}
                </button>
              </div>
            </form>

            <aside className="space-y-4">
              <section className="overflow-hidden rounded-3xl border border-neutral-200/80 bg-white shadow-sm">
                <div className="aspect-[4/3] bg-neutral-100">
                  {coverImage ? <img src={coverImage} alt={product.name} className="h-full w-full object-cover" onError={(event) => { event.currentTarget.style.display = "none"; }} /> : <div className="grid h-full place-items-center text-amber-700"><ShoppingBag size={32} /></div>}
                </div>
                <div className="p-5">
                  <p className="text-[10px] font-bold uppercase tracking-[.18em] text-neutral-400">Current listing</p>
                  <h2 className="mt-2 line-clamp-2 text-base font-semibold text-neutral-900">{form.name || product.name}</h2>
                  <p className="mt-1 text-xs text-neutral-500">/{product.slug}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${product.isAvailable ? "bg-emerald-50 text-emerald-700" : "bg-neutral-100 text-neutral-500"}`}>{product.isAvailable ? "Active" : "Inactive"}</span>
                    <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-800">{product.variants?.length || 0} variants</span>
                  </div>
                  <p className="mt-4 text-[11px] leading-5 text-neutral-400">Product photos and price are attached to variants. Add or edit a variant to change those details.</p>
                </div>
              </section>
              <Link to={`/admin/product/${productId}/variants/add`} className="flex items-center justify-between rounded-2xl border border-amber-200 bg-amber-50 p-4 transition hover:bg-amber-100">
                <span><span className="block text-xs font-bold text-amber-950">Add a size or color</span><span className="mt-1 block text-[10px] text-amber-800/70">Create a new product variant</span></span>
                <PackagePlus size={18} className="text-amber-800" />
              </Link>
            </aside>
          </div>
        </>
      )}
    </div>
  );
}
