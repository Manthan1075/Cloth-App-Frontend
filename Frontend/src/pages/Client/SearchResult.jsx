import React, { useEffect, useState, useCallback } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { getProducts } from "../../services/ProductServices";
import ProductCard from "../../components/ProductCard";
import {
  Search,
  Loader2,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  X,
  ShoppingBag,
  Sparkles,
} from "lucide-react";

const SORT_OPTIONS = [
  { label: "Newest First", value: "newest" },
  { label: "Price: Low to High", value: "price_asc" },
  { label: "Price: High to Low", value: "price_desc" },
];

function SearchResult() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q") || "";

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState("newest");
  const [showFilters, setShowFilters] = useState(false);

  const LIMIT = 12;

  const fetchResults = useCallback(async () => {
    if (!query.trim()) {
      setProducts([]);
      setTotalCount(0);
      return;
    }
    setLoading(true);
    try {
      const res = await getProducts({ search: query.trim(), page, limit: LIMIT, sort });
      const list = res?.products || (Array.isArray(res) ? res : []);
      setProducts(list);
      setTotalCount(res?.total || res?.count || list.length);
    } catch (err) {
      console.error("Search error:", err);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [query, page, sort]);

  useEffect(() => {
    setPage(1);
  }, [query]);

  useEffect(() => {
    fetchResults();
  }, [fetchResults]);

  const totalPages = Math.ceil(totalCount / LIMIT);

  return (
    <div className="min-h-screen bg-neutral-50 font-body">
      {/* Header */}
      <div className="bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <div className="flex items-center gap-2 text-neutral-500 text-sm mb-1">
                <Search className="w-4 h-4 text-amber-500" />
                <span>Search results for</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-display font-semibold text-neutral-900 tracking-tight">
                "{query}"
              </h1>
              {!loading && (
                <p className="text-sm text-neutral-500 mt-1">
                  {totalCount > 0
                    ? `${totalCount} product${totalCount !== 1 ? "s" : ""} found`
                    : "No products found"}
                </p>
              )}
            </div>

            {/* Sort & Filter Controls */}
            <div className="flex items-center gap-3 flex-wrap">
              <select
                value={sort}
                onChange={(e) => { setSort(e.target.value); setPage(1); }}
                className="px-3 py-2 rounded-lg border border-neutral-200 bg-white text-sm text-neutral-700 focus:outline-none focus:ring-2 focus:ring-amber-400 cursor-pointer"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <Loader2 className="w-10 h-10 text-amber-500 animate-spin" />
            <p className="text-neutral-500 text-sm">Searching for "{query}"...</p>
          </div>
        ) : !query.trim() ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
            <Search className="w-14 h-14 text-neutral-300" />
            <h2 className="text-xl font-semibold text-neutral-700">Start typing to search</h2>
            <p className="text-neutral-400 text-sm max-w-xs">
              Use the search bar above to find kurtas, sarees, lehengas and more.
            </p>
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 gap-5 text-center">
            <div className="w-20 h-20 rounded-full bg-amber-50 flex items-center justify-center">
              <ShoppingBag className="w-9 h-9 text-amber-400" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-neutral-800 mb-1">No results found</h2>
              <p className="text-neutral-500 text-sm max-w-xs">
                We couldn't find any products matching "{query}". Try different keywords or browse our categories.
              </p>
            </div>
            <div className="flex gap-3 flex-wrap justify-center mt-2">
              <Link
                to="/categories"
                className="px-5 py-2.5 rounded-full bg-neutral-950 text-white text-sm font-semibold hover:bg-amber-600 transition-all"
              >
                Browse Categories
              </Link>
              <Link
                to="/category/new"
                className="px-5 py-2.5 rounded-full border border-neutral-200 bg-white text-sm font-medium text-neutral-700 hover:border-amber-400 transition-all flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                New Arrivals
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Product Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-10">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="p-2 rounded-lg border border-neutral-200 bg-white text-neutral-600 hover:border-amber-400 hover:text-amber-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 2)
                  .map((p, idx, arr) => (
                    <React.Fragment key={p}>
                      {idx > 0 && arr[idx - 1] !== p - 1 && (
                        <span className="px-1 text-neutral-400 text-sm">…</span>
                      )}
                      <button
                        onClick={() => setPage(p)}
                        className={`w-9 h-9 rounded-lg text-sm font-medium transition-all ${
                          p === page
                            ? "bg-amber-500 text-white font-bold shadow-sm"
                            : "border border-neutral-200 bg-white text-neutral-700 hover:border-amber-400 hover:text-amber-600"
                        }`}
                      >
                        {p}
                      </button>
                    </React.Fragment>
                  ))}

                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="p-2 rounded-lg border border-neutral-200 bg-white text-neutral-600 hover:border-amber-400 hover:text-amber-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default SearchResult;

