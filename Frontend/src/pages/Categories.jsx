import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { fetchCategoryTree } from "../feature/categorySlice";
import { getProducts } from "../services/ProductServices";
import ProductCard from "../components/ProductCard";
import Loader from "../components/Loader";

import {
  Search,
  ChevronRight,
  ChevronDown,
  Layers,
  ArrowUpRight,
  Sparkles,
  X,
  ShoppingBag,
  Grid3X3,
  SlidersHorizontal,
} from "lucide-react";

/* =========================================================
   FALLBACK DATA
========================================================= */

const FALLBACK_TREE = [
  {
    _id: "f1",
    name: "Women's Wear",
    slug: "womens-wear",
    image:
      "https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=1000&q=85",
    children: [
      {
        _id: "f1-1",
        name: "Kurtas & Tunics",
        slug: "kurtas",
        image:
          "https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=700&q=85",
        children: [],
      },
      {
        _id: "f1-2",
        name: "Designer Sarees",
        slug: "sarees",
        image:
          "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=700&q=85",
        children: [],
      },
      {
        _id: "f1-3",
        name: "Bridal Lehengas",
        slug: "lehengas",
        image:
          "https://images.unsplash.com/photo-1563178406-4cdc2923acbc?auto=format&fit=crop&w=700&q=85",
        children: [],
      },
      {
        _id: "f1-4",
        name: "Dupattas & Shawls",
        slug: "dupattas",
        image:
          "https://images.unsplash.com/photo-1609357605129-26f69add5d6e?auto=format&fit=crop&w=700&q=85",
        children: [],
      },
    ],
  },

  {
    _id: "f2",
    name: "Men's Wear",
    slug: "mens-wear",
    image:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1000&q=85",
    children: [
      {
        _id: "f2-1",
        name: "Formal Shirts",
        slug: "formal-shirts",
        image:
          "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=700&q=85",
        children: [],
      },
      {
        _id: "f2-2",
        name: "Casual Outerwear",
        slug: "outerwear",
        image:
          "https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=700&q=85",
        children: [],
      },
    ],
  },

  {
    _id: "f3",
    name: "Western Dresses",
    slug: "dresses",
    image:
      "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=1000&q=85",
    children: [],
  },

  {
    _id: "f4",
    name: "Co-ord Suits & Sets",
    slug: "suits",
    image:
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1000&q=85",
    children: [],
  },

  {
    _id: "f5",
    name: "Accessories",
    slug: "accessories",
    image:
      "https://images.unsplash.com/photo-1611923134239-b9be5816e2a0?auto=format&fit=crop&w=1000&q=85",
    children: [
      {
        _id: "f5-1",
        name: "Jewelry",
        slug: "jewelry",
        image:
          "https://images.unsplash.com/photo-1515562141589-67f0d569b6fc?auto=format&fit=crop&w=700&q=85",
        children: [],
      },
      {
        _id: "f5-2",
        name: "Bags & Clutches",
        slug: "bags",
        image:
          "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=700&q=85",
        children: [],
      },
    ],
  },
];

/* =========================================================
   HELPERS
========================================================= */

function flattenTree(nodes) {
  let result = [];

  for (const node of nodes) {
    result.push(node);

    if (node.children && node.children.length > 0) {
      result = result.concat(flattenTree(node.children));
    }
  }

  return result;
}

function filterTree(nodes, query) {
  const q = query.toLowerCase();

  return nodes.reduce((acc, node) => {
    const nameMatch = node.name?.toLowerCase().includes(q);
    const slugMatch = node.slug?.toLowerCase().includes(q);

    const filteredChildren = node.children
      ? filterTree(node.children, query)
      : [];

    if (nameMatch || slugMatch || filteredChildren.length > 0) {
      acc.push({
        ...node,
        children:
          filteredChildren.length > 0
            ? filteredChildren
            : node.children || [],
        _highlighted: nameMatch || slugMatch,
      });
    }

    return acc;
  }, []);
}

function getCategoryUrl(category) {
  return `/category/${category.slug ||
    category.name?.toLowerCase().replace(/\s+/g, "-")
    }`;
}

/* =========================================================
   IMAGE FALLBACK
========================================================= */

function CategoryImage({
  src,
  alt,
  className = "",
  fallbackIcon = true,
}) {
  const [error, setError] = useState(false);

  if (!src || error) {
    return (
      <div
        className={`flex items-center justify-center bg-neutral-100 ${className}`}
      >
        {fallbackIcon && (
          <Layers className="w-8 h-8 text-neutral-300" />
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={`object-cover ${className}`}
      onError={() => setError(true)}
    />
  );
}

/* =========================================================
   SUBCATEGORY CARD
========================================================= */

function ChildCategoryItem({ category, index = 0 }) {
  const categoryUrl = getCategoryUrl(category);

  return (
    <Link
      to={categoryUrl}
      className="
        group relative flex items-center gap-4
        p-3 sm:p-3.5
        rounded-2xl
        bg-white
        border border-neutral-200/80
        hover:border-amber-300
        hover:shadow-lg hover:shadow-neutral-900/[0.04]
        transition-all duration-300
        overflow-hidden
      "
      style={{
        animationDelay: `${index * 50}ms`,
      }}
    >
      {/* Image */}

      <div
        className="
          relative
          w-14 h-14
          sm:w-16 sm:h-16
          rounded-xl
          overflow-hidden
          shrink-0
          bg-neutral-100
        "
      >
        <CategoryImage
          src={category.image}
          alt={category.name}
          className="
            w-full h-full
            transition-transform duration-500
            group-hover:scale-110
          "
        />

        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors" />
      </div>

      {/* Content */}

      <div className="flex-1 min-w-0">
        <p
          className="
            text-sm
            font-semibold
            text-neutral-800
            group-hover:text-amber-700
            transition-colors
            truncate
          "
        >
          {category.name}
        </p>

        <p className="text-xs text-neutral-400 mt-1">
          Explore collection
        </p>
      </div>

      {/* Arrow */}

      <div
        className="
          w-8 h-8
          rounded-full
          bg-neutral-50
          border border-neutral-200
          flex items-center justify-center
          text-neutral-400
          group-hover:bg-amber-500
          group-hover:border-amber-500
          group-hover:text-white
          transition-all duration-300
          shrink-0
        "
      >
        <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </div>
    </Link>
  );
}

/* =========================================================
   FEATURED CATEGORY CARD
========================================================= */

function CategoryCard({ node, index, forceOpen = false }) {
  const [isOpen, setIsOpen] = useState(
    forceOpen || !!node._highlighted
  );

  const hasChildren =
    node.children && node.children.length > 0;

  const categoryUrl = getCategoryUrl(node);

  useEffect(() => {
    if (forceOpen) {
      setIsOpen(true);
    }
  }, [forceOpen]);

  return (
    <article
      className="
        group
        relative
        bg-white
        border border-neutral-200/80
        rounded-[28px]
        overflow-hidden
        shadow-sm
        hover:shadow-2xl
        hover:shadow-neutral-900/[0.07]
        transition-all duration-500
      "
    >
      {/* =================================================
          MAIN CARD
      ================================================= */}

      <div className="grid grid-cols-1 md:grid-cols-[minmax(260px,0.9fr)_1.1fr]">

        {/* IMAGE */}

        <Link
          to={categoryUrl}
          className="
            relative
            h-64
            md:h-[310px]
            overflow-hidden
            bg-neutral-100
          "
        >
          <CategoryImage
            src={node.image}
            alt={node.name}
            className="
              w-full h-full
              transition-transform
              duration-1000
              ease-out
              group-hover:scale-105
            "
          />

          {/* Gradient */}

          <div
            className="
              absolute inset-0
              bg-gradient-to-t
              from-neutral-950/60
              via-neutral-950/5
              to-transparent
            "
          />

          {/* Number */}

          <div
            className="
              absolute
              top-5 left-5
              w-9 h-9
              rounded-full
              bg-white/90
              backdrop-blur-md
              flex items-center justify-center
              text-xs
              font-bold
              text-neutral-900
              shadow-lg
            "
          >
            {String(index + 1).padStart(2, "0")}
          </div>

          {/* Image label */}

          <div className="absolute bottom-5 left-5 right-5">
            <span
              className="
                inline-flex
                items-center gap-2
                px-3 py-1.5
                rounded-full
                bg-white/15
                backdrop-blur-md
                border border-white/20
                text-white
                text-[10px]
                font-semibold
                uppercase
                tracking-[0.18em]
              "
            >
              <Sparkles className="w-3 h-3" />
              Collection
            </span>
          </div>
        </Link>

        {/* CONTENT */}

        <div className="p-6 sm:p-8 flex flex-col justify-center">

          {/* Small label */}

          <div className="flex items-center gap-2 mb-4">
            <span className="w-7 h-px bg-amber-500" />

            <span
              className="
                text-[10px]
                font-bold
                uppercase
                tracking-[0.2em]
                text-amber-600
              "
            >
              Featured Collection
            </span>
          </div>

          {/* Title */}

          <Link to={categoryUrl}>
            <h2
              className="
                text-3xl
                sm:text-4xl
                font-medium
                tracking-tight
                text-neutral-900
                hover:text-amber-700
                transition-colors
              "
              style={{
                fontFamily: "Cormorant Garamond, serif",
              }}
            >
              {node.name}
            </h2>
          </Link>

          {/* Description */}

          <p className="text-sm text-neutral-500 leading-relaxed mt-3 max-w-md">
            Discover carefully curated styles designed
            to bring timeless elegance and contemporary
            fashion together.
          </p>

          {/* Meta */}

          <div className="flex flex-wrap items-center gap-2 mt-5">

            <span
              className="
                inline-flex items-center gap-1.5
                px-3 py-1.5
                rounded-full
                bg-neutral-100
                text-neutral-600
                text-xs
                font-medium
              "
            >
              <Grid3X3 className="w-3 h-3" />

              {hasChildren
                ? `${node.children.length} styles`
                : "Collection"}
            </span>

            {hasChildren && (
              <span
                className="
                  px-3 py-1.5
                  rounded-full
                  bg-amber-50
                  text-amber-700
                  text-xs
                  font-semibold
                "
              >
                Curated
              </span>
            )}
          </div>

          {/* ACTIONS */}

          <div className="flex flex-wrap items-center gap-3 mt-7">

            <Link
              to={categoryUrl}
              className="
                group/shop
                inline-flex
                items-center
                gap-2
                px-5
                py-3
                rounded-full
                bg-neutral-950
                text-white
                text-xs
                font-semibold
                hover:bg-amber-600
                shadow-lg
                shadow-neutral-950/10
                hover:shadow-amber-500/20
                transition-all duration-300
              "
            >
              <ShoppingBag className="w-3.5 h-3.5" />

              Shop Collection

              <ArrowUpRight
                className="
                  w-3.5 h-3.5
                  transition-transform
                  group-hover/shop:translate-x-0.5
                  group-hover/shop:-translate-y-0.5
                "
              />
            </Link>

            {hasChildren && (
              <button
                type="button"
                onClick={() => setIsOpen((prev) => !prev)}
                className={`
                  inline-flex
                  items-center
                  gap-2
                  px-4
                  py-3
                  rounded-full
                  border
                  text-xs
                  font-semibold
                  transition-all duration-300
                  cursor-pointer
                  ${isOpen
                    ? "bg-amber-50 text-amber-700 border-amber-200"
                    : "bg-white text-neutral-600 border-neutral-200 hover:border-neutral-300 hover:bg-neutral-50"
                  }
                `}
              >
                {isOpen ? (
                  <ChevronDown className="w-3.5 h-3.5" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5" />
                )}

                {isOpen ? "Hide Styles" : "View Styles"}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* =================================================
          SUBCATEGORY PANEL
      ================================================= */}

      {hasChildren && (
        <div
          className={`
            grid transition-all duration-500 ease-in-out
            ${isOpen
              ? "grid-rows-[1fr] opacity-100"
              : "grid-rows-[0fr] opacity-0"
            }
          `}
        >
          <div className="overflow-hidden">

            <div
              className="
                border-t
                border-neutral-100
                bg-neutral-50/70
                px-5 sm:px-8
                py-6
              "
            >

              {/* Header */}

              <div className="flex items-center gap-3 mb-5">

                <div
                  className="
                    w-8 h-8
                    rounded-xl
                    bg-amber-100
                    flex items-center justify-center
                  "
                >
                  <Layers className="w-4 h-4 text-amber-600" />
                </div>

                <div>
                  <p className="text-xs font-bold text-neutral-800">
                    Explore styles
                  </p>

                  <p className="text-[11px] text-neutral-400">
                    {node.children.length} categories available
                  </p>
                </div>

                <div className="ml-auto h-px flex-1 bg-neutral-200 max-w-[120px]" />
              </div>

              {/* Children */}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

                {node.children.map((child, childIndex) => (
                  <div key={child._id}>

                    <ChildCategoryItem
                      category={child}
                      index={childIndex}
                    />

                    {/* Grandchildren */}

                    {child.children &&
                      child.children.length > 0 && (
                        <div
                          className="
                            ml-5
                            mt-2
                            pl-4
                            border-l
                            border-amber-200
                            space-y-2
                          "
                        >
                          {child.children.map(
                            (grandchild, grandIndex) => (
                              <ChildCategoryItem
                                key={grandchild._id}
                                category={grandchild}
                                index={grandIndex}
                              />
                            )
                          )}
                        </div>
                      )}
                  </div>
                ))}

              </div>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}

/* =========================================================
   MAIN CATEGORIES PAGE
========================================================= */

function Categories() {
  const dispatch = useDispatch();
  const { slug } = useParams();

  const { categoryTree, loading } = useSelector(
    (state) => state.category
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(false);

  /* =======================================================
     FETCH
  ======================================================= */

  useEffect(() => {
    dispatch(fetchCategoryTree());
  }, [dispatch]);

  /* =======================================================
     FETCH PRODUCTS WHEN SLUG IS PRESENT
  ======================================================= */

  // Find the matching category from the tree for the current slug
  const matchedCategory = useMemo(() => {
    if (!slug) return null;
    function findInTree(nodes) {
      for (const node of nodes) {
        if (node.slug === slug) return node;
        if (node.children && node.children.length > 0) {
          const found = findInTree(node.children);
          if (found) return found;
        }
      }
      return null;
    }
    const tree = categoryTree && categoryTree.length > 0 ? categoryTree : FALLBACK_TREE;
    return findInTree(tree);
  }, [slug, categoryTree]);

  useEffect(() => {
    if (!matchedCategory?._id || matchedCategory._id.startsWith('f')) return;
    const fetchCategoryProducts = async () => {
      setLoadingProducts(true);
      try {
        const res = await getProducts({ category: matchedCategory._id, limit: 20 });
        if (res?.products) {
          setProducts(res.products);
        } else if (Array.isArray(res)) {
          setProducts(res);
        }
      } catch (error) {
        console.error("Error fetching category products:", error);
      } finally {
        setLoadingProducts(false);
      }
    };
    fetchCategoryProducts();
  }, [matchedCategory]);

  /* =======================================================
     DATA
  ======================================================= */

  const treeData = useMemo(() => {
    const tree = (categoryTree && categoryTree.length > 0)
      ? categoryTree
      : FALLBACK_TREE;

    // If slug is present, filter to only the matching category
    if (slug) {
      function findInTree(nodes) {
        for (const node of nodes) {
          if (node.slug === slug) return [node];
          if (node.children && node.children.length > 0) {
            const found = findInTree(node.children);
            if (found) return found;
          }
        }
        return null;
      }
      return findInTree(tree) || [];
    }

    return tree;
  }, [categoryTree, slug]);

  /* =======================================================
     SEARCH
  ======================================================= */

  const filteredTree = useMemo(() => {
    if (!searchQuery.trim()) {
      return treeData;
    }

    return filterTree(treeData, searchQuery.trim());
  }, [treeData, searchQuery]);

  /* =======================================================
     STATS
  ======================================================= */

  const allFlat = useMemo(
    () => flattenTree(treeData),
    [treeData]
  );

  const totalCategories = allFlat.length;
  const parentCount = treeData.length;
  const subCount = totalCategories - parentCount;

  /* =======================================================
     LOADING
  ======================================================= */

  if (loading) {
    return <Loader text="Loading collections..." />;
  }

  /* =======================================================
     UI
  ======================================================= */

  return (
    <main className="min-h-screen bg-[#fafaf9] text-neutral-900">

      {/* ===================================================
          HERO
      =================================================== */}

      <section className="relative overflow-hidden bg-neutral-950">

        {/* Decorative circles */}

        <div
          className="
            absolute
            -top-40
            -right-40
            w-[500px]
            h-[500px]
            rounded-full
            bg-amber-500/10
            blur-3xl
            pointer-events-none
          "
        />

        <div
          className="
            absolute
            -bottom-40
            -left-40
            w-[450px]
            h-[450px]
            rounded-full
            bg-amber-400/5
            blur-3xl
            pointer-events-none
          "
        />

        {/* Subtle grid */}

        <div
          className="
            absolute inset-0
            opacity-[0.025]
            pointer-events-none
          "
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.7) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.7) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />

        <div
          className="
            relative
            max-w-7xl
            mx-auto
            px-5 sm:px-8 lg:px-12
            py-16 sm:py-20 lg:py-24
          "
        >

          <div className="max-w-3xl mx-auto text-center">

            {/* Badge */}

            <div
              className="
                inline-flex
                items-center
                gap-2
                px-3.5 py-2
                rounded-full
                bg-white/[0.07]
                border border-white/10
                backdrop-blur-sm
                text-amber-400
                text-[10px]
                sm:text-xs
                font-bold
                uppercase
                tracking-[0.22em]
              "
            >
              <Sparkles className="w-3.5 h-3.5" />

              Curated Collections
            </div>

            {/* Heading */}

            <h1
              className="
                mt-6
                text-5xl
                sm:text-6xl
                lg:text-7xl
                font-medium
                text-white
                tracking-tight
                leading-[0.95]
              "
              style={{
                fontFamily: "Cormorant Garamond, serif",
              }}
            >
              Find Your
              <span className="block text-amber-400 italic">
                Signature Style
              </span>
            </h1>

            {/* Description */}

            <p
              className="
                mt-6
                mx-auto
                max-w-xl
                text-sm
                sm:text-base
                leading-relaxed
                text-neutral-400
              "
            >
              Explore our thoughtfully curated collections,
              from timeless Indian elegance to contemporary
              everyday fashion.
            </p>

            {/* Stats */}

            <div className="mt-9 flex flex-wrap justify-center gap-3">

              <div
                className="
                  flex items-center gap-2
                  px-4 py-2
                  rounded-full
                  bg-white/[0.06]
                  border border-white/10
                  text-white
                  text-xs
                "
              >
                <span className="font-bold text-amber-400">
                  {parentCount}
                </span>

                Collections
              </div>

              <div
                className="
                  flex items-center gap-2
                  px-4 py-2
                  rounded-full
                  bg-white/[0.06]
                  border border-white/10
                  text-white
                  text-xs
                "
              >
                <span className="font-bold text-amber-400">
                  {subCount}
                </span>

                Styles
              </div>

              <div
                className="
                  flex items-center gap-2
                  px-4 py-2
                  rounded-full
                  bg-amber-500/10
                  border border-amber-400/20
                  text-amber-300
                  text-xs
                  font-semibold
                "
              >
                {totalCategories} Total
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* ===================================================
          SEARCH / TOOLBAR
      =================================================== */}

      <section
        className="
          sticky
          top-0
          z-40
          bg-white/90
          backdrop-blur-xl
          border-b
          border-neutral-200/70
        "
      >
        <div
          className="
            max-w-5xl
            mx-auto
            px-5 sm:px-8
            py-3.5
          "
        >

          <div className="flex items-center gap-3">

            {/* Search */}

            <div className="relative flex-1">

              <Search
                className="
                  absolute
                  left-4
                  top-1/2
                  -translate-y-1/2
                  w-4
                  h-4
                  text-neutral-400
                  pointer-events-none
                "
              />

              <input
                type="text"
                value={searchQuery}
                onChange={(e) =>
                  setSearchQuery(e.target.value)
                }
                placeholder="Search collections or styles..."
                className="
                  w-full
                  h-11
                  pl-11
                  pr-11
                  rounded-full
                  bg-neutral-100
                  border
                  border-transparent
                  text-sm
                  text-neutral-900
                  placeholder:text-neutral-400
                  outline-none
                  focus:bg-white
                  focus:border-amber-300
                  focus:ring-4
                  focus:ring-amber-500/10
                  transition-all duration-300
                "
              />

              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="
                    absolute
                    right-2.5
                    top-1/2
                    -translate-y-1/2
                    w-7
                    h-7
                    rounded-full
                    bg-neutral-200
                    text-neutral-500
                    hover:bg-neutral-300
                    hover:text-neutral-800
                    flex items-center justify-center
                    transition-colors
                    cursor-pointer
                  "
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Filter decoration */}

            <div
              className="
                hidden sm:flex
                items-center justify-center
                w-11 h-11
                rounded-full
                bg-neutral-100
                border border-neutral-200
                text-neutral-500
              "
              title="Browse categories"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </div>

          </div>
        </div>
      </section>

      {/* ===================================================
          CONTENT
      =================================================== */}

      <section
        className="
          max-w-5xl
          mx-auto
          px-5 sm:px-8
          py-10 sm:py-14
        "
      >

        {/* Result heading */}

        {filteredTree.length > 0 && (
          <div className="flex items-end justify-between gap-4 mb-7">

            <div>

              <p
                className="
                  text-[10px]
                  font-bold
                  uppercase
                  tracking-[0.2em]
                  text-amber-600
                  mb-1.5
                "
              >
                Collections
              </p>

              <h2
                className="
                  text-2xl
                  sm:text-3xl
                  font-medium
                  text-neutral-900
                "
                style={{
                  fontFamily: "Cormorant Garamond, serif",
                }}
              >
                Explore our categories
              </h2>

            </div>

            {searchQuery && (
              <p className="text-xs text-neutral-400 pb-1">
                {filteredTree.length} result
                {filteredTree.length !== 1 ? "s" : ""}
              </p>
            )}

          </div>
        )}

        {/* =================================================
            NO RESULTS
        ================================================= */}

        {filteredTree.length === 0 && (
          <div className="py-24 text-center">

            <div
              className="
                mx-auto
                w-20 h-20
                rounded-[24px]
                bg-white
                border border-neutral-200
                shadow-sm
                flex items-center justify-center
              "
            >
              <Search className="w-7 h-7 text-neutral-300" />
            </div>

            <h3
              className="
                mt-6
                text-2xl
                font-medium
                text-neutral-800
              "
              style={{
                fontFamily: "Cormorant Garamond, serif",
              }}
            >
              Nothing matched your search
            </h3>

            <p className="mt-2 text-sm text-neutral-400 max-w-sm mx-auto">
              We couldn't find a collection matching{" "}
              <span className="font-medium text-neutral-600">
                "{searchQuery}"
              </span>
              .
            </p>

            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="
                mt-6
                inline-flex
                items-center
                gap-2
                px-5 py-2.5
                rounded-full
                bg-neutral-950
                text-white
                text-xs
                font-semibold
                hover:bg-amber-600
                transition-colors
                cursor-pointer
              "
            >
              Clear Search
            </button>

          </div>
        )}

        {/* =================================================
            CATEGORY LIST
        ================================================= */}

        {filteredTree.length > 0 && (
          <div className="space-y-6">

            {filteredTree.map((node, index) => (
              <CategoryCard
                key={node._id}
                node={node}
                index={index}
                forceOpen={!!searchQuery}
              />
            ))}

          </div>
        )}

      </section>

      {/* ===================================================
          PRODUCTS FOR SINGLE CATEGORY
      =================================================== */}

      {slug && treeData.length > 0 && (
        <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-10 sm:pb-14">
          <div className="flex items-end justify-between gap-4 mb-7">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-600 mb-1.5">
                Products
              </p>
              <h2
                className="text-2xl sm:text-3xl font-medium text-neutral-900"
                style={{ fontFamily: "Cormorant Garamond, serif" }}
              >
                {treeData[0]?.name} Collection
              </h2>
            </div>
          </div>

          {loadingProducts ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="bg-white rounded-2xl border border-neutral-200/80 overflow-hidden">
                  <div className="w-full aspect-[3/4] bg-neutral-200 animate-pulse" />
                  <div className="p-4 space-y-3">
                    <div className="h-3 w-20 bg-neutral-200 rounded animate-pulse" />
                    <div className="h-5 w-full bg-neutral-200 rounded animate-pulse" />
                    <div className="h-5 w-24 bg-neutral-200 rounded animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <p className="text-neutral-500 text-lg">No products in this category yet.</p>
            </div>
          )}
        </section>
      )}

      {/* ===================================================
          BOTTOM CTA
      =================================================== */}

      {!searchQuery && filteredTree.length > 0 && (
        <section className="px-5 sm:px-8 pb-16">

          <div
            className="
              max-w-5xl
              mx-auto
              relative
              overflow-hidden
              rounded-[28px]
              bg-neutral-950
              px-6
              py-10
              sm:px-10
              sm:py-12
              text-center
            "
          >

            <div
              className="
                absolute
                -top-20
                -right-20
                w-60
                h-60
                rounded-full
                bg-amber-500/10
                blur-3xl
              "
            />

            <div
              className="
                absolute
                -bottom-20
                -left-20
                w-60
                h-60
                rounded-full
                bg-amber-500/5
                blur-3xl
              "
            />

            <div className="relative">

              <p
                className="
                  text-[10px]
                  uppercase
                  tracking-[0.22em]
                  font-bold
                  text-amber-400
                "
              >
                Your Style Awaits
              </p>

              <h2
                className="
                  mt-3
                  text-3xl
                  sm:text-4xl
                  text-white
                  font-medium
                "
                style={{
                  fontFamily: "Cormorant Garamond, serif",
                }}
              >
                Dress beautifully. Feel confidently.
              </h2>

              <p className="mt-3 text-sm text-neutral-400 max-w-md mx-auto">
                Discover pieces that make every occasion
                a little more special.
              </p>

              <Link
                to="/"
                className="
                  mt-6
                  inline-flex
                  items-center
                  gap-2
                  px-6
                  py-3
                  rounded-full
                  bg-white
                  text-neutral-950
                  text-xs
                  font-bold
                  hover:bg-amber-400
                  transition-colors
                "
              >
                Start Shopping

                <ArrowUpRight className="w-4 h-4" />
              </Link>

            </div>
          </div>

        </section>
      )}

    </main>
  );
}

export default Categories;