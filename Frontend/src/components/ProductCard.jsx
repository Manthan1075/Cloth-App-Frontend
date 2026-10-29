import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Heart, ShoppingBag, Star, Sparkles, Check } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { addToCart } from "../feature/cartSlice";
import { toggleWishlist } from "../feature/wishlistSlice";
import { toast } from "react-hot-toast";

function ProductCard({
  // Accept full product object or individual props
  product,
  image,
  name,
  price,
  sellingPrice,
  mrp,
  fabric,
  category,
  genders,
  isAvailable = true,
  productID,
  variants = [],
  rating = 4.5,
  reviewCount,
  badge = "",
  onAddToCart,
  onWishlistToggle,
  isWishlisted: initialWishlisted = false,
}) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const wishlistItems = useSelector((state) => state.wishlist?.items || []);

  // Extract data from product object if passed, otherwise use standalone props
  const id = product?._id || productID || product?.slug || "#";
  const title = product?.name || name || "Luxury Apparel";

  // Handle variant images or single cover image
  const defaultImage = "/images/hero_banner_1.jpg";
  const primaryImage =
    product?.coverImage || product?.images?.[0] || image || defaultImage;
  const secondaryImage =
    product?.images?.[1] || product?.variants?.[0]?.images?.[1] || null;

  // Pricing calculations
  const finalSellingPrice =
    product?.sellingPrice ?? sellingPrice ?? product?.price ?? price ?? 999;
  const finalMrp =
    product?.mrp ??
    mrp ??
    (finalSellingPrice > 0 ? Math.round(finalSellingPrice * 1.3) : null);

  // Calculate discount percentage
  const discountPercent =
    finalMrp && finalMrp > finalSellingPrice
      ? Math.round(((finalMrp - finalSellingPrice) / finalMrp) * 100)
      : 0;

  const inStock =
    product?.isAvailable !== undefined ? product.isAvailable : isAvailable;
  const fabricType = product?.fabric || fabric || "";
  const categoryName = product?.category?.name || category || "";

  // Check if wishlisted from Redux store
  const isInWishlist = wishlistItems.some(
    (item) => (item._id || item.id) === id,
  );

  // Local interactive states
  const [isWishlisted, setIsWishlisted] = useState(
    initialWishlisted || isInWishlist,
  );
  const [isHovered, setIsHovered] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const newState = !isWishlisted;
    setIsWishlisted(newState);
    const productPayload = product || {
      _id: id,
      name: title,
      sellingPrice: finalSellingPrice,
    };
    dispatch(toggleWishlist(productPayload));
    if (onWishlistToggle) onWishlistToggle(productPayload);
    toast(newState ? "Added to wishlist ❤️" : "Removed from wishlist", {
      duration: 1800,
      style: { fontSize: "13px" },
    });
  };

  const handleCartClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!inStock) return;
    const cartPayload = product
      ? { ...product, quantity: 1 }
      : {
          _id: id,
          name: title,
          sellingPrice: finalSellingPrice,
          mrp: finalMrp,
          quantity: 1,
        };
    if (!cartPayload.variantId && !cartPayload.selectedVariant?._id && !cartPayload.variant?._id) {
      toast("Choose a size and color before adding this item.");
      navigate(`/product/${id}`);
      return;
    }
    dispatch(addToCart(cartPayload));
    if (onAddToCart) onAddToCart(cartPayload);
    setAddedToCart(true);
    toast.success(`"${title}" added to cart!`, {
      duration: 2000,
      style: { fontSize: "13px" },
    });
    setTimeout(() => setAddedToCart(false), 2000);
  };

  return (
    <div
      className="group relative bg-white rounded-2xl border border-neutral-200/80 overflow-hidden shadow-xs hover:shadow-xl hover:border-amber-400/40 transition-all duration-500 flex flex-col h-full font-body select-none"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link to={`/product/${id}`} className="block flex-1 flex flex-col">
        {/* Image Container with 3:4 Aspect Ratio */}
        <div className="relative w-full aspect-[3/4] bg-neutral-100 overflow-hidden">
          {/* Main Product Image with Smooth Transition */}
          <img
            src={isHovered && secondaryImage ? secondaryImage : primaryImage}
            alt={title}
            className="w-full h-full object-cover object-center transform group-hover:scale-108 transition-transform duration-700 ease-out"
            onError={(e) => {
              e.target.src = defaultImage;
            }}
          />

          {/* Scrim Overlay on Hover */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

          {/* Badges Overlay */}
          <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5 items-start">
            {/* Out of Stock Badge */}
            {!inStock ? (
              <span className="px-2.5 py-1 rounded-md bg-neutral-900/90 text-white text-[10px] font-semibold uppercase tracking-wider backdrop-blur-xs">
                Out of Stock
              </span>
            ) : discountPercent > 0 ? (
              <span className="px-2.5 py-1 rounded-md bg-amber-500 text-white text-[10px] font-bold uppercase tracking-wider shadow-sm">
                {discountPercent}% OFF
              </span>
            ) : null}

            {/* Bestseller / Custom Badge */}
            {badge && (
              <span className="px-2.5 py-1 rounded-md bg-neutral-900 text-amber-300 text-[10px] font-semibold uppercase tracking-wider flex items-center gap-1 border border-amber-400/30">
                <Sparkles className="w-3 h-3 text-amber-400" />
                {badge}
              </span>
            )}
          </div>

          {/* Wishlist Floating Button */}
          <button
            type="button"
            onClick={handleWishlist}
            aria-label="Add to Wishlist"
            className={`absolute top-3 right-3 z-20 p-2.5 rounded-full backdrop-blur-md transition-all duration-300 shadow-md ${
              isWishlisted
                ? "bg-rose-50 text-rose-500 border border-rose-200 scale-110"
                : "bg-white/80 text-neutral-600 hover:bg-white hover:text-rose-500 border border-white/40 hover:scale-110"
            }`}
          >
            <Heart
              className={`w-4 h-4 transition-colors ${
                isWishlisted ? "fill-rose-500 text-rose-500" : ""
              }`}
            />
          </button>

          {/* Quick View Floating Overlay Button */}
          <div className="absolute bottom-3 inset-x-3 z-20 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0 flex gap-2">
            <button
              type="button"
              onClick={handleCartClick}
              disabled={!inStock}
              className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition-all duration-300 ${
                inStock
                  ? addedToCart
                    ? "bg-emerald-500 text-white scale-[0.98]"
                    : "bg-neutral-950 text-white hover:bg-amber-500 hover:text-neutral-950 active:scale-98"
                  : "bg-neutral-300 text-neutral-500 cursor-not-allowed"
              }`}
            >
              {addedToCart ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Added!</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" />
                  <span>{inStock ? "Add to Cart" : "Sold Out"}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Content Container */}
        <div className="p-4 flex-1 flex flex-col justify-between space-y-2 bg-white">
          <div>
            {/* Category & Fabric Tag */}
            <div className="flex items-center justify-between text-[11px] text-neutral-400 font-medium tracking-wider uppercase mb-1">
              <span>{categoryName || "Apparel"}</span>
              {fabricType && (
                <span className="text-amber-700 bg-amber-50 px-2 py-0.5 rounded text-[10px]">
                  {fabricType}
                </span>
              )}
            </div>

            {/* Product Title */}
            <h3 className="text-sm sm:text-base font-medium text-neutral-900 group-hover:text-amber-700 transition-colors line-clamp-1 leading-snug">
              {title}
            </h3>
          </div>

          {/* Rating & Price */}
          <div className="pt-1 flex items-end justify-between">
            {/* Price section */}
            <div className="flex items-baseline gap-2">
              <span className="text-base sm:text-lg font-bold text-neutral-950">
                ₹{finalSellingPrice.toLocaleString("en-IN")}
              </span>
              {finalMrp && finalMrp > finalSellingPrice && (
                <span className="text-xs text-neutral-400 line-through">
                  ₹{finalMrp.toLocaleString("en-IN")}
                </span>
              )}
            </div>

            {/* Rating */}
            <div className="flex items-center gap-1 bg-amber-50 px-2 py-1 rounded-md text-xs font-semibold text-amber-900 border border-amber-200/60">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              <span>{rating}</span>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}

export default ProductCard;
