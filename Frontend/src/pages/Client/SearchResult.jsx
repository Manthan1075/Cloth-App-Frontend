import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getProductFilterOptions, getProducts } from "../../services/ProductServices";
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

const EMPTY_FILTERS = {
  category: [],
  material: [],
  color: [],
  minPrice: "",
  maxPrice: "",
};

const formatPrice = (price) => `₹${Number(price || 0).toLocaleString("en-IN")}`;

function SearchResult() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q") || "";

  const [products, setProducts] = useState([]);
  const [filterOptions, setFilterOptions] = useState({
    categories: [],
    materials: [],
    colors: [],
    priceRange: { min: 0, max: 0 },
  });
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [priceDraft, setPriceDraft] = useState({ minPrice: "", maxPrice: "" });
  const [priceError, setPriceError] = useState("");
  const [loading, setLoading] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState("newest");
  const [showFilters, setShowFilters] = useState(true);
  const latestRequest = useRef(0);

  const LIMIT = 12;
  const activeFilterCount = filters.category.length
    + filters.material.length
    + filters.color.length
    + Number(Boolean(filters.minPrice || filters.maxPrice));

  const fetchResults = useCallback(async () => {
    const requestId = latestRequest.current + 1;
    latestRequest.current = requestId;
    if (!query.trim()) {
      setProducts([]);
      setTotalCount(0);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const res = await getProducts({
        search: query.trim(),
        category: filters.category.join(","),
        material: filters.material.join(","),
        color: filters.color.join(","),
        minPrice: filters.minPrice,
        maxPrice: filters.maxPrice,
        page,
        limit: LIMIT,
        sort,
      });
      const list = res?.products || (Array.isArray(res) ? res : []);
      if (requestId === latestRequest.current) {
        setProducts(list);
        setTotalCount(Number(res?.totalProducts) || 0);
      }
    } catch (err) {
      if (requestId === latestRequest.current) {
        console.error("Search error:", err);
        setProducts([]);
        setTotalCount(0);
      }
    } finally {
      if (requestId === latestRequest.current) setLoading(false);
    }
  }, [query, page, sort, filters]);

  useEffect(() => {
    setPage(1);
  }, [query]);

  useEffect(() => {
    fetchResults();
  }, [fetchResults]);

  useEffect(() => {
    let current = true;
    if (!query.trim()) {
      setFilterOptions({
        categories: [],
        materials: [],
        colors: [],
        priceRange: { min: 0, max: 0 },
      });
      return () => { current = false; };
    }

    getProductFilterOptions({ search: query.trim() })
      .then((response) => {
        if (current && response?.filters) setFilterOptions(response.filters);
      })
      .catch((error) => console.error("Filter options error:", error));

    return () => { current = false; };
  }, [query]);

  const totalPages = Math.ceil(totalCount / LIMIT);

  const updateFilters = (updater) => {
    setPage(1);
    setFilters(updater);
  };

  const toggleOption = (key, value) => {
    updateFilters((current) => {
      const selected = current[key].includes(value)
        ? current[key].filter((item) => item !== value)
        : [...current[key], value];
      return { ...current, [key]: selected };
    });
  };

  const clearFilters = () => {
    setPage(1);
    setFilters(EMPTY_FILTERS);
    setPriceDraft({ minPrice: "", maxPrice: "" });
    setPriceError("");
  };

  const applyPrice = () => {
    const minPrice = priceDraft.minPrice === "" ? null : Number(priceDraft.minPrice);
    const maxPrice = priceDraft.maxPrice === "" ? null : Number(priceDraft.maxPrice);
    if (
      (minPrice !== null && (!Number.isFinite(minPrice) || minPrice < 0))
      || (maxPrice !== null && (!Number.isFinite(maxPrice) || maxPrice < 0))
      || (minPrice !== null && maxPrice !== null && minPrice > maxPrice)
    ) {
      setPriceError("Enter a valid price range.");
      return;
    }
    setPriceError("");
    updateFilters((current) => ({
      ...current,
      minPrice: priceDraft.minPrice,
      maxPrice: priceDraft.maxPrice,
    }));
  };

  const renderOptionGroup = (title, key, options, getValue, getLabel) => (
    <fieldset className="border-b border-neutral-100 py-4 last:border-0">
      <legend className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-neutral-800">{title}</legend>
      {options.length ? (
        <div className="max-h-48 space-y-2 overflow-y-auto pr-1">
          {options.map((option) => {
            const value = getValue(option);
            const selected = filters[key].includes(value);
            return (
              <label key={value} className="flex cursor-pointer items-center gap-2.5 text-sm text-neutral-600 hover:text-neutral-950">
                <input
                  type="checkbox"
                  checked={selected}
                  onChange={() => toggleOption(key, value)}
                  className="h-4 w-4 rounded border-neutral-300 accent-amber-600"
                />
                <span className="min-w-0 flex-1 truncate">{getLabel(option)}</span>
                {typeof option === "object" && Number.isFinite(option.count) && (
                  <span className="text-xs text-neutral-400">{option.count}</span>
                )}
              </label>
            );
          })}
        </div>
      ) : (
        <p className="text-xs text-neutral-400">No options for this search.</p>
      )}
    </fieldset>
  );

  return (
    <div className="min-h-screen bg-neutral-50 font-body">
      <div className="border-b border-neutral-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="mb-1 flex items-center gap-2 text-sm text-neutral-500">
                <Search className="h-4 w-4 text-amber-500" />
                <span>Search results for</span>
              </div>
              <h1 className="font-display text-2xl font-semibold tracking-tight text-neutral-900 sm:text-3xl">
                “{query}”
              </h1>
              {!loading && (
                <p className="mt-1 text-sm text-neutral-500">
                  {totalCount > 0 ? `${totalCount} product${totalCount !== 1 ? "s" : ""} found` : "No products found"}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={sort}
                onChange={(event) => { setSort(event.target.value); setPage(1); }}
                className="cursor-pointer rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-700 focus:outline-none focus:ring-2 focus:ring-amber-400"
                aria-label="Sort search results"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setShowFilters((visible) => !visible)}
                aria-expanded={showFilters}
                className="inline-flex items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm font-medium text-neutral-700 transition hover:border-amber-400 hover:text-amber-700"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filters
                {activeFilterCount > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-600 px-1 text-[11px] font-bold text-white">
                    {activeFilterCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {!query.trim() ? (
          <div className="flex flex-col items-center justify-center gap-4 py-24 text-center">
            <Search className="h-14 w-14 text-neutral-300" />
            <h2 className="text-xl font-semibold text-neutral-700">Start typing to search</h2>
            <p className="max-w-xs text-sm text-neutral-400">Search for kurtas, sarees, fabrics, colors and more.</p>
          </div>
        ) : loading ? (
          <div className="flex flex-col items-center justify-center gap-4 py-24">
            <Loader2 className="h-10 w-10 animate-spin text-amber-500" />
            <p className="text-sm text-neutral-500">Searching for “{query}”...</p>
          </div>
        ) : (
          <div className={showFilters ? "grid gap-8 lg:grid-cols-[250px_minmax(0,1fr)]" : "block"}>
            {showFilters && (
              <aside className="h-fit rounded-2xl border border-neutral-200 bg-white p-5 lg:sticky lg:top-24">
                <div className="mb-1 flex items-center justify-between">
                  <h2 className="font-display text-lg font-semibold text-neutral-900">Refine results</h2>
                  {activeFilterCount > 0 && (
                    <button type="button" onClick={clearFilters} className="inline-flex items-center gap-1 text-xs font-medium text-neutral-500 hover:text-amber-700">
                      <X className="h-3.5 w-3.5" /> Clear all
                    </button>
                  )}
                </div>

                <fieldset className="border-b border-neutral-100 py-4">
                  <legend className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-neutral-800">Price</legend>
                  <p className="mb-3 text-xs text-neutral-400">
                    {filterOptions.priceRange.max > 0
                      ? `${formatPrice(filterOptions.priceRange.min)} – ${formatPrice(filterOptions.priceRange.max)}`
                      : "Prices currently unavailable"}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="text-[11px] text-neutral-500">
                      Min
                      <input
                        type="number"
                        min="0"
                        value={priceDraft.minPrice}
                        onChange={(event) => { setPriceError(""); setPriceDraft((current) => ({ ...current, minPrice: event.target.value })); }}
                        placeholder="₹0"
                        className="mt-1 w-full rounded-lg border border-neutral-200 px-2.5 py-2 text-sm text-neutral-800 outline-none focus:border-amber-400"
                      />
                    </label>
                    <label className="text-[11px] text-neutral-500">
                      Max
                      <input
                        type="number"
                        min="0"
                        value={priceDraft.maxPrice}
                        onChange={(event) => { setPriceError(""); setPriceDraft((current) => ({ ...current, maxPrice: event.target.value })); }}
                        placeholder="No max"
                        className="mt-1 w-full rounded-lg border border-neutral-200 px-2.5 py-2 text-sm text-neutral-800 outline-none focus:border-amber-400"
                      />
                    </label>
                  </div>
                  <button type="button" onClick={applyPrice} className="mt-3 w-full rounded-lg bg-neutral-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-amber-700">
                    Apply price
                  </button>
                  {priceError && <p className="mt-2 text-xs text-red-600">{priceError}</p>}
                </fieldset>

                {renderOptionGroup("Category", "category", filterOptions.categories || [], (option) => String(option._id), (option) => option.name)}
                {renderOptionGroup("Material", "material", filterOptions.materials || [], (option) => option, (option) => option)}
                {renderOptionGroup("Color", "color", filterOptions.colors || [], (option) => option, (option) => option)}
              </aside>
            )}

            <section className="min-w-0">
              {products.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-5 py-24 text-center">
                  <div className="flex h-20 w-20 items-center justify-center rounded-full bg-amber-50">
                    <ShoppingBag className="h-9 w-9 text-amber-400" />
                  </div>
                  <div>
                    <h2 className="mb-1 text-xl font-semibold text-neutral-800">No results found</h2>
                    <p className="max-w-sm text-sm text-neutral-500">Try changing your keywords or clearing one or more filters.</p>
                  </div>
                  {activeFilterCount > 0 && (
                    <button type="button" onClick={clearFilters} className="rounded-full bg-neutral-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-600">
                      Clear filters
                    </button>
                  )}
                  <div className="mt-1 flex flex-wrap justify-center gap-3">
                    <Link to="/categories" className="rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-sm font-medium text-neutral-700 transition hover:border-amber-400">
                      Browse Categories
                    </Link>
                    <Link to="/new-arrivals" className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-sm font-medium text-neutral-700 transition hover:border-amber-400">
                      <Sparkles className="h-3.5 w-3.5 text-amber-500" /> New Arrivals
                    </Link>
                  </div>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 xl:grid-cols-4">
                    {products.map((product) => <ProductCard key={product._id} product={product} />)}
                  </div>

                  {totalPages > 1 && (
                    <div className="mt-10 flex items-center justify-center gap-2">
                      <button
                        onClick={() => setPage((current) => Math.max(1, current - 1))}
                        disabled={page === 1}
                        className="rounded-lg border border-neutral-200 bg-white p-2 text-neutral-600 transition hover:border-amber-400 hover:text-amber-600 disabled:cursor-not-allowed disabled:opacity-40"
                        aria-label="Previous page"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      {Array.from({ length: totalPages }, (_, index) => index + 1)
                        .filter((number) => number === 1 || number === totalPages || Math.abs(number - page) <= 2)
                        .map((number, index, pages) => (
                          <React.Fragment key={number}>
                            {index > 0 && pages[index - 1] !== number - 1 && <span className="px-1 text-sm text-neutral-400">…</span>}
                            <button
                              onClick={() => setPage(number)}
                              className={`h-9 w-9 rounded-lg text-sm font-medium transition ${number === page ? "bg-amber-500 font-bold text-white shadow-sm" : "border border-neutral-200 bg-white text-neutral-700 hover:border-amber-400 hover:text-amber-600"}`}
                            >
                              {number}
                            </button>
                          </React.Fragment>
                        ))}
                      <button
                        onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                        disabled={page === totalPages}
                        className="rounded-lg border border-neutral-200 bg-white p-2 text-neutral-600 transition hover:border-amber-400 hover:text-amber-600 disabled:cursor-not-allowed disabled:opacity-40"
                        aria-label="Next page"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}

export default SearchResult;
