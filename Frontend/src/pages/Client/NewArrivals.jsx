import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Loader2, Sparkles } from "lucide-react";
import ProductCard from "../../components/ProductCard";
import { getProducts } from "../../services/ProductServices";

const PAGE_SIZE = 12;

export default function NewArrivals() {
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadArrivals = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await getProducts({ page, limit: PAGE_SIZE, sort: "newest", isAvailable: true });
      setProducts(response?.products || []);
      setTotalPages(response?.totalPages || 1);
    } catch (requestError) {
      setError(requestError?.message || "We couldn't load the latest collection.");
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { loadArrivals(); }, [loadArrivals]);

  return (
    <main className="min-h-screen bg-[#FAFAF8] font-body">
      <section className="relative overflow-hidden bg-[#24211d] text-white">
        <div className="absolute -right-16 -top-24 h-80 w-80 rounded-full bg-amber-500/10 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
          <p className="mb-4 flex items-center gap-2 text-xs uppercase tracking-[.3em] text-amber-300"><Sparkles size={15}/> Just arrived</p>
          <h1 className="max-w-2xl font-display text-5xl font-light leading-tight sm:text-7xl">New pieces, <span className="text-amber-300">new stories.</span></h1>
          <p className="mt-5 max-w-lg text-sm leading-7 text-neutral-300 sm:text-base">Discover the latest additions to Aureve, thoughtfully selected for the moments you want to make unforgettable.</p>
          <Link to="/categories" className="mt-8 inline-flex items-center gap-2 rounded-full bg-amber-500 px-6 py-3 text-sm font-semibold text-neutral-950 transition hover:bg-amber-400">Explore all collections <ArrowRight size={16}/></Link>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 sm:py-14">
        <div className="mb-7 flex items-end justify-between gap-4"><div><p className="text-xs uppercase tracking-[.22em] text-amber-700">The latest edit</p><h2 className="mt-2 font-display text-3xl text-neutral-900 sm:text-4xl">New arrivals</h2></div><p className="hidden text-sm text-neutral-500 sm:block">Fresh from the Aureve collection</p></div>
        {loading ? <div className="grid min-h-64 place-items-center"><Loader2 className="h-8 w-8 animate-spin text-amber-600"/></div> : error ? <div className="py-16 text-center"><p className="text-neutral-600">{error}</p><button onClick={loadArrivals} className="mt-4 rounded-full bg-neutral-900 px-5 py-2 text-sm text-white">Try again</button></div> : products.length === 0 ? <div className="rounded-3xl border border-neutral-200 bg-white py-20 text-center"><Sparkles className="mx-auto h-8 w-8 text-amber-500"/><h3 className="mt-4 text-lg font-semibold">New pieces are on their way</h3><p className="mt-2 text-sm text-neutral-500">Please check back soon for the latest arrivals.</p></div> : <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">{products.map((product) => <ProductCard key={product._id} product={product}/>)}</div>}
        {!loading && totalPages > 1 && <div className="mt-10 flex items-center justify-center gap-4"><button disabled={page===1} onClick={()=>setPage((value)=>Math.max(1,value-1))} className="rounded-full border border-neutral-300 px-5 py-2 text-sm disabled:opacity-40">Previous</button><span className="text-sm text-neutral-500">Page {page} of {totalPages}</span><button disabled={page===totalPages} onClick={()=>setPage((value)=>Math.min(totalPages,value+1))} className="rounded-full border border-neutral-300 px-5 py-2 text-sm disabled:opacity-40">Next</button></div>}
      </section>
    </main>
  );
}
