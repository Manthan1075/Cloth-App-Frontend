import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Heart, ArrowRight } from "lucide-react";
import ProductCard from "../../components/ProductCard";
import { clearWishlist } from "../../feature/wishlistSlice";

export default function Wishlist() {
  const items = useSelector((state) => state.wishlist?.items || []);
  const dispatch = useDispatch();
  return (
    <main className="min-h-screen bg-[#FAFAF8] font-body">
      <section className="bg-[#24211d] text-white"><div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16"><p className="flex items-center gap-2 text-xs uppercase tracking-[.28em] text-rose-200"><Heart size={15}/> Saved for you</p><h1 className="mt-3 font-display text-4xl font-light sm:text-6xl">Your wishlist</h1><p className="mt-3 text-sm text-neutral-300">Keep the pieces you love close at hand.</p></div></section>
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {items.length ? <><div className="mb-6 flex items-center justify-between"><p className="text-sm text-neutral-500">{items.length} saved {items.length === 1 ? "piece" : "pieces"}</p><button onClick={() => dispatch(clearWishlist())} className="text-xs font-semibold text-neutral-500 underline underline-offset-4 hover:text-rose-600">Clear wishlist</button></div><div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">{items.map((product) => <ProductCard key={product._id || product.id} product={product}/>)}</div></> : <div className="rounded-3xl border border-neutral-200 bg-white px-6 py-16 text-center"><Heart className="mx-auto h-10 w-10 text-rose-300"/><h2 className="mt-4 text-xl font-semibold text-neutral-900">Your wishlist is waiting</h2><p className="mt-2 text-sm text-neutral-500">Tap the heart on any piece to save it here.</p><Link to="/new-arrivals" className="mt-6 inline-flex items-center gap-2 rounded-full bg-neutral-900 px-6 py-3 text-sm font-semibold text-white hover:bg-amber-600">Explore new arrivals <ArrowRight size={15}/></Link></div>}
      </section>
    </main>
  );
}
