import { useState, useEffect, useMemo } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import {
  ChevronLeft,
  Heart,
  ShoppingBag,
  Zap,
  Star,
  Truck,
  RefreshCw,
  ShieldCheck,
  Package,
  ChevronRight,
  Minus,
  Plus,
  Loader2,
  AlertCircle,
  Check,
  Sparkles,
} from "lucide-react";
import { getProductById } from "../../services/ProductServices";
import { getVariantsByProduct } from "../../services/VariantServices";
import { addToCart } from "../../feature/cartSlice";
import { toast } from "react-hot-toast";
import ShareProduct from "../../components/ui/ShareProduct";

const defaultImage = "/images/hero_banner_1.jpg";

/* ============================================
   Image Gallery Component
============================================ */

function ImageGallery({ images }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const displayImages = images?.length > 0 ? images : [defaultImage];

  return (
    <div className="flex flex-col-reverse sm:flex-row gap-3 sm:gap-4">
      {/* Thumbnails */}
      <div className="flex sm:flex-col gap-2 overflow-x-auto sm:overflow-y-auto sm:max-h-[520px] pb-1 sm:pb-0 sm:pr-1 scrollbar-thin scrollbar-thumb-neutral-300">
        {displayImages.map((img, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setActiveIndex(idx)}
            className={`w-16 h-20 sm:w-[72px] sm:h-[88px] rounded-xl overflow-hidden border-2 shrink-0 transition-all duration-200 cursor-pointer ${
              idx === activeIndex
                ? "border-neutral-900 shadow-md ring-1 ring-neutral-900/10"
                : "border-transparent hover:border-neutral-300 opacity-60 hover:opacity-100"
            }`}
          >
            <img
              src={img}
              alt={`View ${idx + 1}`}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.src = defaultImage;
              }}
            />
          </button>
        ))}
      </div>

      {/* Main Image */}
      <div className="relative flex-1 aspect-[3/4] sm:aspect-auto sm:h-[520px] rounded-2xl overflow-hidden bg-neutral-100 border border-neutral-200/60 group">
        <img
          src={displayImages[activeIndex]}
          alt="Product"
          className="w-full h-full object-contain object-center transition-transform duration-700 group-hover:scale-105"
          onError={(e) => {
            e.target.src = defaultImage;
          }}
        />

        {/* Navigation Arrows */}
        {displayImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={() =>
                setActiveIndex((p) =>
                  p > 0 ? p - 1 : displayImages.length - 1,
                )
              }
              className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 border border-neutral-200 shadow-lg text-neutral-700 hover:bg-white transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() =>
                setActiveIndex((p) =>
                  p < displayImages.length - 1 ? p + 1 : 0,
                )
              }
              className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 border border-neutral-200 shadow-lg text-neutral-700 hover:bg-white transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}

        {/* Image Counter */}
        <div className="absolute bottom-4 right-4 bg-black/60 backdrop-blur-sm text-white text-[10px] font-semibold px-2.5 py-1 rounded-full">
          {activeIndex + 1} / {displayImages.length}
        </div>
      </div>
    </div>
  );
}

/* ============================================
   Main Product Detail Page
============================================ */

function Product() {
  const { productID } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [variants, setVariants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);

  /* ── Fetch Product & Variants ── */
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError("");
      try {
        const [productRes, variantRes] = await Promise.all([
          getProductById(productID),
          getVariantsByProduct(productID),
        ]);

        if (productRes?.product) {
          setProduct(productRes.product);
        } else if (productRes && !productRes.product) {
          setProduct(productRes);
        } else {
          setError("Product not found.");
        }

        const variantList = variantRes?.variants || variantRes || [];
        const activeVariants = Array.isArray(variantList)
          ? variantList.filter((v) => v.isActive !== false)
          : [];
        setVariants(activeVariants);

        // Auto-select first color
        if (activeVariants.length > 0) {
          setSelectedColor(activeVariants[0].color);
        }
      } catch (err) {
        console.error("Error fetching product:", err);
        setError(err?.message || "Failed to load product details.");
      } finally {
        setLoading(false);
      }
    };

    if (productID) fetchData();
  }, [productID]);

  /* ── Derived Data ── */

  // Unique colors
  const colors = useMemo(() => {
    const colorSet = new Map();
    variants.forEach((v) => {
      if (!colorSet.has(v.color)) {
        colorSet.set(v.color, v.coverImage || v.images?.[0] || null);
      }
    });
    return Array.from(colorSet, ([color, image]) => ({ color, image }));
  }, [variants]);

  // Sizes available for selected color
  const sizesForColor = useMemo(() => {
    if (!selectedColor) return [];
    return variants
      .filter((v) => v.color === selectedColor)
      .map((v) => ({
        size: v.size,
        inStock: v.currentStock > 0,
        variantId: v._id,
      }));
  }, [variants, selectedColor]);

  // Auto-select first available size when color changes
  useEffect(() => {
    if (sizesForColor.length > 0) {
      const inStockSize = sizesForColor.find((s) => s.inStock);
      setSelectedSize(inStockSize ? inStockSize.size : sizesForColor[0].size);
    } else {
      setSelectedSize(null);
    }
  }, [sizesForColor]);

  // Selected variant
  const selectedVariant = useMemo(() => {
    return variants.find(
      (v) => v.color === selectedColor && v.size === selectedSize,
    );
  }, [variants, selectedColor, selectedSize]);

  // Images for selected color
  const galleryImages = useMemo(() => {
    if (!selectedColor) return product?.images || [];
    const colorVariants = variants.filter((v) => v.color === selectedColor);
    const imgs = [];
    colorVariants.forEach((v) => {
      if (v.coverImage) imgs.push(v.coverImage);
      if (v.images?.length) imgs.push(...v.images);
    });
    return imgs.length > 0 ? [...new Set(imgs)] : product?.images || [];
  }, [variants, selectedColor, product]);

  // Pricing
  const sellingPrice = selectedVariant?.sellingPrice || 0;
  const mrp = selectedVariant?.mrp || 0;
  const discountPercent =
    mrp > sellingPrice ? Math.round(((mrp - sellingPrice) / mrp) * 100) : 0;
  const inStock = selectedVariant ? selectedVariant.currentStock > 0 : false;

  /* ── Handlers ── */

  const handleAddToCart = () => {
    if (!selectedVariant) {
      toast.error("Please select a size and color.");
      return;
    }
    if (!inStock) {
      toast.error("This variant is currently out of stock.");
      return;
    }

    dispatch(
      addToCart({
        _id: product._id || product.id || productID,
        productID: product._id || product.id || productID,
        name: product.name,
        variantId: selectedVariant._id,
        selectedColor,
        selectedSize,
        sellingPrice: selectedVariant.sellingPrice,
        mrp: selectedVariant.mrp,
        coverImage:
          selectedVariant.coverImage || galleryImages[0] || defaultImage,
        category: product.category,
        fabric: product.fabric,
        quantity,
      }),
    );

    toast.success("Added to cart!");
  };

  const handleBuyNow = () => {
    if (!selectedVariant) {
      toast.error("Please select a size and color.");
      return;
    }
    if (!inStock) {
      toast.error("This variant is currently out of stock.");
      return;
    }

    // Add to cart first, then navigate to checkout
    dispatch(
      addToCart({
        _id: product._id || product.id || productID,
        productID: product._id || product.id || productID,
        name: product.name,
        variantId: selectedVariant._id,
        selectedColor,
        selectedSize,
        sellingPrice: selectedVariant.sellingPrice,
        mrp: selectedVariant.mrp,
        coverImage:
          selectedVariant.coverImage || galleryImages[0] || defaultImage,
        category: product.category,
        fabric: product.fabric,
        quantity,
      }),
    );

    navigate("/checkout");
  };

  /* ── Loading State ── */
  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-body">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Image Skeleton */}
          <div className="flex gap-4">
            <div className="hidden sm:flex flex-col gap-2">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="w-[72px] h-[88px] rounded-xl bg-neutral-200 animate-pulse"
                />
              ))}
            </div>
            <div className="flex-1 aspect-[3/4] rounded-2xl bg-neutral-200 animate-pulse" />
          </div>

          {/* Details Skeleton */}
          <div className="space-y-6">
            <div className="h-5 w-24 bg-neutral-200 rounded animate-pulse" />
            <div className="h-8 w-3/4 bg-neutral-200 rounded animate-pulse" />
            <div className="h-4 w-1/2 bg-neutral-200 rounded animate-pulse" />
            <div className="h-10 w-48 bg-neutral-200 rounded animate-pulse" />
            <div className="flex gap-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="w-10 h-10 rounded-full bg-neutral-200 animate-pulse"
                />
              ))}
            </div>
            <div className="flex gap-2">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="w-14 h-10 rounded-lg bg-neutral-200 animate-pulse"
                />
              ))}
            </div>
            <div className="flex gap-3">
              <div className="flex-1 h-14 bg-neutral-200 rounded-xl animate-pulse" />
              <div className="flex-1 h-14 bg-neutral-200 rounded-xl animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ── Error State ── */
  if (error || !product) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center font-body space-y-4">
        <div className="w-16 h-16 mx-auto rounded-full bg-rose-50 text-rose-500 flex items-center justify-center border border-rose-200">
          <AlertCircle className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-bold text-neutral-900">
          Product Not Found
        </h2>
        <p className="text-sm text-neutral-500">
          {error ||
            "The product you're looking for doesn't exist or has been removed."}
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-neutral-950 text-white font-semibold text-sm hover:bg-amber-600 transition-all shadow-md"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="font-body">
      {/* ── Breadcrumb ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-2">
        <nav className="flex items-center gap-1.5 text-xs text-neutral-400">
          <Link to="/" className="hover:text-neutral-700 transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3 h-3" />
          <Link
            to="/categories"
            className="hover:text-neutral-700 transition-colors"
          >
            {product.category?.name || "Shop"}
          </Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-neutral-700 font-medium truncate max-w-[200px]">
            {product.name}
          </span>
        </nav>
      </div>

      {/* ── Main Product Section ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-14">
          {/* Left Column: Image Gallery */}
          <ImageGallery images={galleryImages} />

          {/* Right Column: Product Info */}
          <div className="space-y-6">
            {/* Category & Gender */}
            <div className="flex items-center gap-2 flex-wrap">
              {product.category?.name && (
                <span className="text-[11px] font-semibold text-amber-700 uppercase tracking-wider bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200/60">
                  {product.category.name}
                </span>
              )}
              {product.genders?.length > 0 && (
                <span className="text-[11px] font-medium text-neutral-500 uppercase tracking-wider bg-neutral-100 px-2.5 py-1 rounded-md">
                  {product.genders.join(" / ")}
                </span>
              )}
              {product.fabric && (
                <span className="text-[11px] font-medium text-violet-600 bg-violet-50 px-2.5 py-1 rounded-md border border-violet-200/60">
                  {product.fabric}
                </span>
              )}
            </div>

            {/* Product Name */}
            <h1 className="font-display text-2xl sm:text-3xl lg:text-[34px] text-neutral-900 leading-tight font-medium">
              {product.name}
            </h1>

            {/* Rating (placeholder) */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200/60">
                <Star className="w-3.5 h-3.5 fill-emerald-500 text-emerald-500" />
                <span className="text-xs font-bold text-emerald-700">4.5</span>
              </div>
              <span className="text-xs text-neutral-400">|</span>
              <span className="text-xs text-neutral-500">Trusted Quality</span>
            </div>

            {/* Price Block */}
            {selectedVariant && (
              <div className="bg-neutral-50 rounded-2xl p-4 border border-neutral-100 space-y-1">
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-bold text-neutral-950">
                    ₹{sellingPrice.toLocaleString("en-IN")}
                  </span>
                  {mrp > sellingPrice && (
                    <>
                      <span className="text-lg text-neutral-400 line-through">
                        ₹{mrp.toLocaleString("en-IN")}
                      </span>
                      <span className="text-sm font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                        {discountPercent}% OFF
                      </span>
                    </>
                  )}
                </div>
                <p className="text-[11px] text-neutral-400">
                  Inclusive of all taxes
                </p>
              </div>
            )}

            {/* Color Selector */}
            {colors.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-neutral-700 uppercase tracking-wider">
                    Color
                  </span>
                  {selectedColor && (
                    <span className="text-xs text-neutral-500 capitalize">
                      — {selectedColor}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  {colors.map(({ color, image }) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      title={color}
                      className={`relative w-11 h-11 rounded-xl overflow-hidden border-2 transition-all duration-200 cursor-pointer ${
                        selectedColor === color
                          ? "border-neutral-900 ring-2 ring-neutral-900/10 shadow-md scale-110"
                          : "border-neutral-200 hover:border-neutral-400 opacity-70 hover:opacity-100"
                      }`}
                    >
                      {image ? (
                        <img
                          src={image}
                          alt={color}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.style.display = "none";
                          }}
                        />
                      ) : (
                        <div className="w-full h-full bg-neutral-200 flex items-center justify-center">
                          <span className="text-[8px] font-bold text-neutral-500 uppercase">
                            {color.substring(0, 3)}
                          </span>
                        </div>
                      )}
                      {selectedColor === color && (
                        <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                          <Check className="w-4 h-4 text-white drop-shadow-md" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Size Selector */}
            {sizesForColor.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-neutral-700 uppercase tracking-wider">
                    Size
                  </span>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  {sizesForColor.map(({ size, inStock: sizeInStock }) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => sizeInStock && setSelectedSize(size)}
                      disabled={!sizeInStock}
                      className={`relative min-w-[48px] h-11 px-4 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer ${
                        selectedSize === size
                          ? "bg-neutral-900 text-white shadow-md border-2 border-neutral-900"
                          : sizeInStock
                            ? "bg-white text-neutral-700 border-2 border-neutral-200 hover:border-neutral-900"
                            : "bg-neutral-50 text-neutral-300 border-2 border-neutral-100 cursor-not-allowed line-through"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
                {selectedSize && !inStock && (
                  <p className="text-xs text-rose-500 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    This size is currently out of stock.
                  </p>
                )}
              </div>
            )}

            {/* Quantity */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-neutral-700 uppercase tracking-wider">
                Quantity
              </span>
              <div className="flex items-center gap-1 border border-neutral-200 rounded-xl w-fit bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2.5 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50 rounded-l-xl transition-colors cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-5 py-2 text-sm font-bold text-neutral-900 min-w-[40px] text-center">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  className="p-2.5 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50 rounded-r-xl transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!inStock || !selectedVariant}
                className="flex-1 h-14 rounded-2xl border-2 border-neutral-900 text-neutral-900 font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2.5 hover:bg-neutral-900 hover:text-white transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-xs active:scale-[0.98]"
              >
                <ShoppingBag className="w-5 h-5" />
                Add to Cart
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                disabled={!inStock || !selectedVariant}
                className="flex-1 h-14 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 text-white font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2.5 hover:from-amber-600 hover:to-amber-700 transition-all duration-300 shadow-lg shadow-amber-500/25 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer active:scale-[0.98]"
              >
                <Zap className="w-5 h-5" />
                Buy Now
              </button>
            </div>

            {/* Wishlist & Share */}
            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setIsWishlisted(!isWishlisted)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                  isWishlisted
                    ? "bg-rose-50 text-rose-600 border-rose-200"
                    : "bg-white text-neutral-600 border-neutral-200 hover:border-rose-300 hover:text-rose-500"
                }`}
              >
                <Heart
                  className={`w-4 h-4 ${
                    isWishlisted ? "fill-rose-500 text-rose-500" : ""
                  }`}
                />
                {isWishlisted ? "Wishlisted" : "Add to Wishlist"}
              </button>

              <ShareProduct
                product={{
                  ...product,
                  image: galleryImages[0] || product.images?.[0],
                  price: sellingPrice || product.price,
                }}
                productUrl={window.location.href}
                triggerClassName="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-neutral-600 border border-neutral-200 text-xs font-semibold hover:border-neutral-400 transition-all cursor-pointer"
              />
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-neutral-100">
              <TrustBadge
                icon={Truck}
                title="Free Delivery"
                subtitle="On orders above ₹499"
              />
              <TrustBadge
                icon={RefreshCw}
                title="Easy Returns"
                subtitle="7 day return policy"
              />
              <TrustBadge
                icon={ShieldCheck}
                title="Authentic"
                subtitle="100% genuine products"
              />
            </div>

            {/* Description */}
            {product.description && (
              <div className="pt-4 border-t border-neutral-100 space-y-3">
                <h3 className="text-sm font-bold text-neutral-800 uppercase tracking-wider flex items-center gap-2">
                  <Package className="w-4 h-4 text-amber-500" />
                  Product Details
                </h3>
                <p className="text-sm text-neutral-600 leading-relaxed whitespace-pre-line">
                  {product.description}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Mobile Sticky Bottom Bar ── */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-lg border-t border-neutral-200 px-4 py-3 z-30 flex items-center gap-3 shadow-2xl">
        {selectedVariant && (
          <div className="min-w-fit">
            <p className="text-lg font-bold text-neutral-950">
              ₹{sellingPrice.toLocaleString("en-IN")}
            </p>
            {mrp > sellingPrice && (
              <p className="text-[10px] text-emerald-600 font-semibold">
                {discountPercent}% OFF
              </p>
            )}
          </div>
        )}
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={!inStock || !selectedVariant}
          className="flex-1 h-12 rounded-xl border-2 border-neutral-900 text-neutral-900 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 disabled:opacity-40 cursor-pointer"
        >
          <ShoppingBag className="w-4 h-4" />
          Cart
        </button>
        <button
          type="button"
          onClick={handleBuyNow}
          disabled={!inStock || !selectedVariant}
          className="flex-1 h-12 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md disabled:opacity-40 cursor-pointer"
        >
          <Zap className="w-4 h-4" />
          Buy Now
        </button>
      </div>
    </div>
  );
}

/* ── Trust Badge Component ── */
function TrustBadge({ icon: Icon, title, subtitle }) {
  return (
    <div className="text-center space-y-1.5 p-3 rounded-xl bg-neutral-50 border border-neutral-100">
      <Icon className="w-5 h-5 mx-auto text-amber-600" />
      <p className="text-[11px] font-bold text-neutral-700">{title}</p>
      <p className="text-[9px] text-neutral-400 leading-tight">{subtitle}</p>
    </div>
  );
}

export default Product;
