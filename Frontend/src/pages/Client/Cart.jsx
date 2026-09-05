import React from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import { 
  Trash2, 
  Plus, 
  Minus, 
  ShoppingBag, 
  ArrowRight, 
  Sparkles 
} from "lucide-react";
import { 
  addToCart, 
  decreaseQuantity, 
  removeFromCart, 
  clearCart 
} from "../../feature/cartSlice";

function Cart() {
  const dispatch = useDispatch();
  const { items, totalQuantity, totalAmount } = useSelector((state) => state.cart || { items: [], totalQuantity: 0, totalAmount: 0 });

  const defaultImage = "/images/hero_banner_1.jpg";

  if (!items || items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center font-body">
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-amber-50 flex items-center justify-center text-amber-600 border border-amber-200/60 shadow-inner">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 mb-2">Your Shopping Cart is Empty</h1>
        <p className="text-neutral-500 max-w-md mx-auto mb-8 text-sm sm:text-base">
          Looks like you haven't added any elegant apparel to your cart yet. Explore our handcrafted collection today.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-neutral-950 text-white font-semibold text-sm hover:bg-amber-600 transition-all shadow-md active:scale-98"
        >
          <span>Start Shopping</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 font-body">
      {/* Header */}
      <div className="flex items-center justify-between pb-6 mb-8 border-b border-neutral-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900">Shopping Cart</h1>
          <p className="text-xs sm:text-sm text-neutral-500 mt-1">
            {totalQuantity} {totalQuantity === 1 ? "item" : "items"} in your cart
          </p>
        </div>

        <button
          type="button"
          onClick={() => dispatch(clearCart())}
          className="text-xs sm:text-sm text-rose-600 hover:text-rose-700 font-medium hover:underline flex items-center gap-1 cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
          <span>Clear Cart</span>
        </button>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Cart Items List */}
        <div className="lg:col-span-8 space-y-4">
          {items.map((item, index) => {
            const itemId = item.cartItemId || item._id || item.id || index;
            const title = item.name || item.title || "Apparel Item";
            const price = Number(item.sellingPrice ?? item.finalSellingPrice ?? item.price ?? 0);
            const mrp = Number(item.mrp || 0);
            const image = item.coverImage || item.images?.[0] || item.image || defaultImage;

            return (
              <div
                key={itemId}
                className="bg-white rounded-2xl border border-neutral-200/80 p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4 shadow-xs hover:border-amber-300 transition-all duration-200"
              >
                {/* Image */}
                <div className="relative w-24 h-28 sm:w-28 sm:h-32 shrink-0 rounded-xl overflow-hidden bg-neutral-100 border border-neutral-100">
                  <img
                    src={image}
                    alt={title}
                    className="w-full h-full object-cover object-center"
                    onError={(e) => {
                      e.target.src = defaultImage;
                    }}
                  />
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0 space-y-1">
                  <span className="text-[11px] font-semibold text-amber-700 uppercase tracking-wider bg-amber-50 px-2 py-0.5 rounded">
                    {item.category?.name || item.category || "Clothing"}
                  </span>
                  <h3 className="text-base font-semibold text-neutral-900 truncate">
                    {title}
                  </h3>

                  {/* Size & Color details if present */}
                  <div className="flex items-center gap-3 text-xs text-neutral-500 pt-0.5">
                    {item.selectedSize && (
                      <span>Size: <strong className="text-neutral-800">{item.selectedSize}</strong></span>
                    )}
                    {item.selectedColor && (
                      <span>Color: <strong className="text-neutral-800">{item.selectedColor}</strong></span>
                    )}
                  </div>

                  {/* Price info */}
                  <div className="flex items-baseline gap-2 pt-1">
                    <span className="text-base font-bold text-neutral-950">
                      ₹{price.toLocaleString("en-IN")}
                    </span>
                    {mrp > price && (
                      <span className="text-xs text-neutral-400 line-through">
                        ₹{mrp.toLocaleString("en-IN")}
                      </span>
                    )}
                  </div>
                </div>

                {/* Quantity Controls & Remove */}
                <div className="w-full sm:w-auto flex items-center justify-between sm:justify-end gap-6 pt-3 sm:pt-0 border-t sm:border-t-0 border-neutral-100">
                  {/* Quantity Stepper */}
                  <div className="flex items-center border border-neutral-200 rounded-full bg-neutral-50/80 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => dispatch(decreaseQuantity(item))}
                      className="p-2 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-200/60 transition-colors"
                      aria-label="Decrease Quantity"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-3.5 py-1 text-xs font-bold text-neutral-900 min-w-[28px] text-center">
                      {item.quantity || 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => dispatch(addToCart({ ...item, quantity: 1 }))}
                      className="p-2 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-200/60 transition-colors"
                      aria-label="Increase Quantity"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Item Subtotal */}
                  <div className="text-right min-w-[80px]">
                    <p className="text-xs text-neutral-400">Total</p>
                    <p className="text-sm font-bold text-neutral-950">
                      ₹{(price * (item.quantity || 1)).toLocaleString("en-IN")}
                    </p>
                  </div>

                  {/* Remove Button */}
                  <button
                    type="button"
                    onClick={() => dispatch(removeFromCart(item))}
                    className="p-2 text-neutral-400 hover:text-rose-600 transition-colors"
                    aria-label="Remove Item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Column: Summary Card */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm space-y-6 sticky top-24">
          <h2 className="text-lg font-bold text-neutral-900 border-b border-neutral-100 pb-3 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>Order Summary</span>
          </h2>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between text-neutral-600">
              <span>Subtotal ({totalQuantity} items)</span>
              <span className="font-semibold text-neutral-900">₹{totalAmount.toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between text-neutral-600">
              <span>Estimated Shipping</span>
              <span className="text-emerald-600 font-semibold uppercase text-xs bg-emerald-50 px-2 py-0.5 rounded">Free</span>
            </div>
            <div className="flex justify-between text-neutral-600">
              <span>Taxes</span>
              <span className="text-neutral-500 text-xs">Calculated at checkout</span>
            </div>
          </div>

          <div className="pt-4 border-t border-neutral-200 flex justify-between items-baseline">
            <span className="text-base font-bold text-neutral-900">Total Amount</span>
            <span className="text-xl font-bold text-amber-600">₹{totalAmount.toLocaleString("en-IN")}</span>
          </div>

          <Link
            to="/checkout"
            className="w-full py-3.5 px-4 rounded-xl bg-neutral-950 text-white font-semibold text-sm hover:bg-amber-600 flex items-center justify-center gap-2 shadow-lg transition-all active:scale-98"
          >
            <span>Proceed to Checkout</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Cart;
