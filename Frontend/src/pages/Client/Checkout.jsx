import { useState, useMemo } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  ChevronLeft,
  MapPin,
  ShieldCheck,
  Truck,
  CreditCard,
  Loader2,
  Sparkles,
  Package,
  ArrowRight,
  AlertCircle,
  Check,
  ShoppingBag,
  Banknote,
  Zap,
  Lock,
  Star,
  Phone,
  User,
  Home as HomeIcon,
  Building2,
} from "lucide-react";
import { createOrder } from "../../services/OrderServices";
import { loadRazorpayScript, verifyRazorpayPayment } from "../../services/RazorpayService";
import { clearCart } from "../../feature/cartSlice";
import { toast } from "react-hot-toast";

const defaultImage = "/images/hero_banner_1.jpg";

const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand",
  "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
  "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab",
  "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
  "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Delhi", "Jammu and Kashmir", "Ladakh", "Puducherry",
  "Chandigarh", "Dadra and Nagar Haveli", "Daman and Diu",
  "Lakshadweep", "Andaman and Nicobar Islands",
];

/* ─────────────────────────────────────────────────────────
   Payment Methods Configuration
   Secure online checkout
───────────────────────────────────────────────────────── */
const PAYMENT_METHODS = [
  {
    id: "COD",
    label: "Cash on Delivery",
    subtitle: "Pay when your order arrives",
    icon: Banknote,
    available: true,
    badge: null,
    color: "emerald",
  },
  {
    id: "RAZORPAY",
    label: "Pay Online",
    subtitle: "UPI, Cards, Net Banking via Razorpay",
    icon: Zap,
    available: true,
    badge: null,
    color: "amber",
  },
];

/* ─────────────────────────────────────────────────────────
   Main Checkout Component
───────────────────────────────────────────────────────── */
function Checkout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const user = useSelector((state) => state.user?.user);
  const cartState = useSelector(
    (state) => state.cart || { items: [], totalQuantity: 0, totalAmount: 0 }
  );

  /* ── Buy-Now direct flow: items passed via navigate state ── */
  const buyNowItems = location.state?.buyNowItems || null;

  const checkoutItems = useMemo(() => {
    if (buyNowItems && buyNowItems.length > 0) return buyNowItems;
    return cartState.items || [];
  }, [buyNowItems, cartState.items]);

  const isBuyNow = !!buyNowItems;

  const subtotal = useMemo(
    () =>
      checkoutItems.reduce((sum, item) => {
        const price = Number(
          item.sellingPrice ?? item.finalSellingPrice ?? item.price ?? 0
        );
        return sum + price * (item.quantity || 1);
      }, 0),
    [checkoutItems]
  );

  const totalQuantity = useMemo(
    () => checkoutItems.reduce((sum, item) => sum + (item.quantity || 1), 0),
    [checkoutItems]
  );

  const deliveryCharges = subtotal >= 499 ? 0 : 49;
  const grandTotal = subtotal + deliveryCharges;

  /* ── Address Form State ── */
  const [address, setAddress] = useState({
    fullName: user?.name || "",
    phone: user?.phone || "",
    address: user?.address?.address || "",
    city: user?.address?.city || "",
    state: user?.address?.state || "",
    pincode: user?.address?.pincode || "",
  });

  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [placing, setPlacing] = useState(false);
  const [errors, setErrors] = useState({});

  /* ── Validation ── */
  const validate = () => {
    const e = {};
    if (!address.fullName.trim()) e.fullName = "Full name is required.";
    if (!address.phone.trim() || !/^[6-9]\d{9}$/.test(address.phone))
      e.phone = "Enter a valid 10-digit mobile number.";
    if (!address.address.trim()) e.address = "Address is required.";
    if (!address.city.trim()) e.city = "City is required.";
    if (!address.state) e.state = "Select your state.";
    if (!address.pincode.trim() || !/^\d{6}$/.test(address.pincode))
      e.pincode = "Enter a valid 6-digit pincode.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleChange = (field, value) => {
    setAddress((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  /* ── Place Order ── */
  const handlePlaceOrder = async () => {
    if (!validate()) {
      toast.error("Please fill in all required fields correctly.");
      return;
    }

    const userId = user?._id || user?.id;
    if (!userId) {
      toast.error("Please log in to place an order.");
      navigate("/login");
      return;
    }

    if (checkoutItems.length === 0) {
      toast.error("No items to order.");
      return;
    }

    setPlacing(true);

    try {
      /* ── Build items array the way backend expects ── */
      const items = checkoutItems.map((item) => {
        const variantId = item.variantId || item.selectedVariant?._id ||
          item.variant?._id || (typeof item.variant === "string" ? item.variant : null);
        return { variantId, quantity: Number(item.quantity) || 1 };
      });
      const missingVariant = checkoutItems.findIndex((item, index) => !items[index].variantId);
      if (missingVariant !== -1) {
        const productName = checkoutItems[missingVariant]?.name || "One item";
        throw new Error(`${productName} needs a size and color selected. Remove it from your cart, open its product page, choose a variant, and add it again.`);
      }

      const orderData = {
        deliveryAddress: {
          fullName: address.fullName,
          phone: address.phone,
          address: address.address,
          city: address.city,
          state: address.state,
          pincode: address.pincode,
        },
        items,
        paymentMethod,
      };

      if (paymentMethod === "RAZORPAY") {
        const scriptLoaded = await loadRazorpayScript();
        if (!scriptLoaded) {
          throw new Error("Payment window could not be loaded. Please check your connection and try again.");
        }
      }

      const response = await createOrder(orderData);

      if (response?.success !== false) {
        if (paymentMethod === "RAZORPAY") {
          const checkout = response.razorpay;
          if (!checkout?.keyId || !checkout?.orderId || !response.order?._id) {
            throw new Error("The online payment could not be started. Please try again.");
          }
          await new Promise((resolve) => {
            let completed = false;
            let verificationPending = false;
            const finish = () => {
              if (completed) return;
              completed = true;
              resolve();
            };
            const paymentWindow = new window.Razorpay({
              key: checkout.keyId,
              amount: checkout.amount,
              currency: checkout.currency,
              name: "Auréve",
              description: `Order ${response.order.orderNumber}`,
              order_id: checkout.orderId,
              prefill: {
                name: address.fullName,
                email: user?.email || "",
                contact: address.phone,
              },
              notes: { orderNumber: response.order.orderNumber },
              theme: { color: "#b88746" },
              handler: async (paymentResult) => {
                verificationPending = true;
                try {
                  const verification = await verifyRazorpayPayment(
                    paymentResult.razorpay_order_id,
                    paymentResult.razorpay_payment_id,
                    paymentResult.razorpay_signature
                  );
                  if (!verification?.success) {
                    throw new Error(verification?.message || "Payment verification failed.");
                  }
                  if (!isBuyNow) dispatch(clearCart());
                  toast.success("Payment received. Your order is confirmed.");
                  navigate("/order-confirmation", {
                    replace: true,
                    state: {
                      orderNumber: response.order.orderNumber,
                      orderId: response.order._id,
                      totalAmount: response.order.totalAmount,
                      paymentMethod,
                      items: checkoutItems,
                    },
                  });
                } catch (error) {
                  toast.error(error?.message || "We couldn't verify your payment. Please contact support before paying again.");
                } finally {
                  verificationPending = false;
                  finish();
                }
              },
              modal: {
                ondismiss: () => {
                  if (!verificationPending) {
                    toast("Payment window closed. Your order is still awaiting payment.");
                    finish();
                  }
                },
                escape: true,
                confirm_close: true,
              },
            });
            paymentWindow.on("payment.failed", (event) => {
              toast.error(event?.error?.description || "Payment failed. Your order is still awaiting payment.");
            });
            paymentWindow.open();
          });
          return;
        }

        /* Clear cart only if this was a cart order (not Buy Now) */
        if (!isBuyNow) {
          dispatch(clearCart());
        }
        toast.success("🎉 Order placed successfully!");
        navigate("/order-confirmation", {
          replace: true,
          state: {
            orderNumber: response.order?.orderNumber || response.orderNumber,
            orderId: response.order?._id || response.orderId,
            totalAmount: response.order?.totalAmount ?? grandTotal,
            paymentMethod,
            items: checkoutItems,
          },
        });
      } else {
        toast.error(response?.message || "Failed to place order.");
      }
    } catch (error) {
      console.error("Place order error:", error);
      toast.error(
        error?.message || "Something went wrong while placing your order."
      );
    } finally {
      setPlacing(false);
    }
  };

  /* ── Empty State ── */
  if (!checkoutItems || checkoutItems.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center font-body">
        <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-amber-50 to-amber-100 flex items-center justify-center text-amber-600 border border-amber-200/60 shadow-xl shadow-amber-100">
          <ShoppingBag className="w-12 h-12" />
        </div>
        <h1 className="text-3xl font-bold text-neutral-900 mb-3">
          Your cart is empty
        </h1>
        <p className="text-neutral-500 max-w-md mx-auto mb-8 leading-relaxed">
          Add some items to your cart before proceeding to checkout.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-neutral-950 text-white font-semibold text-sm hover:bg-amber-600 transition-all shadow-xl shadow-neutral-900/20"
        >
          Start Shopping
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAF8] font-body">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">

        {/* ── Header ── */}
        <div className="flex items-center gap-4 mb-8">
          <Link
            to={isBuyNow ? -1 : "/cart"}
            className="p-2.5 rounded-xl border border-neutral-200 text-neutral-500 hover:bg-white hover:border-neutral-300 hover:shadow-sm transition-all"
          >
            <ChevronLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900">
              {isBuyNow ? "Buy Now" : "Checkout"}
            </h1>
            <p className="text-xs text-neutral-500 mt-0.5">
              {totalQuantity} {totalQuantity === 1 ? "item" : "items"} · Secure & encrypted
            </p>
          </div>
          <div className="ml-auto flex items-center gap-1.5 text-[11px] text-emerald-600 font-semibold bg-emerald-50 border border-emerald-200/60 px-3 py-1.5 rounded-full">
            <Lock className="w-3 h-3" />
            SSL Secured
          </div>
        </div>

        {/* ── Progress Steps ── */}
        <div className="flex items-center gap-2 mb-10 max-w-sm">
          <StepBadge number="1" label="Cart" done />
          <div className="flex-1 h-0.5 bg-emerald-400 rounded-full" />
          <StepBadge number="2" label="Details" active />
          <div className="flex-1 h-0.5 bg-neutral-200 rounded-full" />
          <StepBadge number="3" label="Confirm" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* ════════════════════════════════════
              LEFT: Delivery + Payment
          ════════════════════════════════════ */}
          <div className="lg:col-span-7 space-y-5">

            {/* Delivery Address Card */}
            <div className="bg-white rounded-2xl border border-neutral-200/80 shadow-sm overflow-hidden">
              <div className="flex items-center gap-3 px-5 sm:px-7 py-4 border-b border-neutral-100 bg-gradient-to-r from-amber-50/60 to-transparent">
                <div className="p-2 rounded-xl bg-amber-100 text-amber-700 border border-amber-200/60">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-neutral-900">Delivery Address</h2>
                  <p className="text-[11px] text-neutral-500">Where should we deliver?</p>
                </div>
              </div>

              <div className="p-5 sm:p-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputField
                  label="Full Name"
                  value={address.fullName}
                  onChange={(v) => handleChange("fullName", v)}
                  error={errors.fullName}
                  placeholder="John Doe"
                  icon={User}
                />
                <InputField
                  label="Phone Number"
                  value={address.phone}
                  onChange={(v) =>
                    handleChange("phone", v.replace(/\D/g, "").slice(0, 10))
                  }
                  error={errors.phone}
                  placeholder="10-digit mobile number"
                  type="tel"
                  inputMode="numeric"
                  icon={Phone}
                />
                <div className="sm:col-span-2">
                  <InputField
                    label="Address"
                    value={address.address}
                    onChange={(v) => handleChange("address", v)}
                    error={errors.address}
                    placeholder="House no., Building, Street, Area"
                    icon={HomeIcon}
                  />
                </div>
                <InputField
                  label="City"
                  value={address.city}
                  onChange={(v) => handleChange("city", v)}
                  error={errors.city}
                  placeholder="Enter city"
                  icon={Building2}
                />
                <SelectField
                  label="State"
                  value={address.state}
                  onChange={(v) => handleChange("state", v)}
                  error={errors.state}
                  options={INDIAN_STATES}
                  placeholder="Select state"
                />
                <InputField
                  label="Pincode"
                  value={address.pincode}
                  onChange={(v) =>
                    handleChange("pincode", v.replace(/\D/g, "").slice(0, 6))
                  }
                  error={errors.pincode}
                  placeholder="6-digit pincode"
                  type="tel"
                  inputMode="numeric"
                />
              </div>
            </div>

            {/* Payment Method Card */}
            <div className="bg-white rounded-2xl border border-neutral-200/80 shadow-sm overflow-hidden">
              <div className="flex items-center gap-3 px-5 sm:px-7 py-4 border-b border-neutral-100 bg-gradient-to-r from-violet-50/60 to-transparent">
                <div className="p-2 rounded-xl bg-violet-100 text-violet-700 border border-violet-200/60">
                  <CreditCard className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-neutral-900">Payment Method</h2>
                  <p className="text-[11px] text-neutral-500">How would you like to pay?</p>
                </div>
              </div>

              <div className="p-5 sm:p-7 space-y-3">
                {PAYMENT_METHODS.map((method) => {
                  const Icon = method.icon;
                  const isSelected = paymentMethod === method.id;
                  const colorMap = {
                    emerald: {
                      selected: "border-emerald-400 bg-emerald-50/70 shadow-sm shadow-emerald-100",
                      dot: "border-emerald-500 bg-emerald-500",
                      icon: "bg-emerald-100 text-emerald-700",
                      text: "text-emerald-800",
                      sub: "text-emerald-600",
                    },
                    amber: {
                      selected: "border-amber-400 bg-amber-50/70 shadow-sm shadow-amber-100",
                      dot: "border-amber-500 bg-amber-500",
                      icon: "bg-amber-100 text-amber-700",
                      text: "text-amber-800",
                      sub: "text-amber-600",
                    },
                  };
                  const c = colorMap[method.color];

                  return (
                    <button
                      key={method.id}
                      type="button"
                      disabled={!method.available}
                      onClick={() => method.available && setPaymentMethod(method.id)}
                      className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-all duration-200 ${
                        !method.available
                          ? "opacity-50 cursor-not-allowed border-neutral-200 bg-neutral-50"
                          : isSelected
                          ? c.selected
                          : "border-neutral-200 bg-white hover:border-neutral-300 hover:bg-neutral-50/50 cursor-pointer"
                      }`}
                    >
                      {/* Radio */}
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                          isSelected && method.available
                            ? c.dot
                            : "border-neutral-300"
                        }`}
                      >
                        {isSelected && method.available && (
                          <div className="w-2 h-2 rounded-full bg-white" />
                        )}
                      </div>

                      {/* Icon */}
                      <div className={`p-2 rounded-xl ${method.available ? c.icon : "bg-neutral-100 text-neutral-400"}`}>
                        <Icon className="w-4 h-4" />
                      </div>

                      {/* Labels */}
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-bold ${method.available ? (isSelected ? c.text : "text-neutral-800") : "text-neutral-400"}`}>
                          {method.label}
                        </p>
                        <p className={`text-[11px] ${method.available ? (isSelected ? c.sub : "text-neutral-400") : "text-neutral-300"}`}>
                          {method.subtitle}
                        </p>
                      </div>

                      {/* Badge */}
                      {method.badge && (
                        <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-neutral-200 text-neutral-500 uppercase tracking-wider shrink-0">
                          {method.badge}
                        </span>
                      )}
                    </button>
                  );
                })}

                {/* Razorpay logos preview (future-ready) */}
                <div className="pt-3 flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] text-neutral-400 font-medium uppercase tracking-wider">
                    Accepted:
                  </span>
                  {["UPI", "Visa", "Mastercard", "RuPay", "NetBanking"].map((p) => (
                    <span
                      key={p}
                      className="text-[9px] font-semibold px-2 py-0.5 rounded bg-neutral-100 text-neutral-500 border border-neutral-200"
                    >
                      {p}
                    </span>
                  ))}
                  <span className="text-[9px] text-neutral-400 italic">Secure test checkout via Razorpay</span>
                </div>
              </div>
            </div>

            {/* Trust + Security */}
            <div className="flex items-center gap-5 text-[11px] text-neutral-400 px-1">
              {[
                { icon: ShieldCheck, label: "256-bit SSL", color: "text-emerald-500" },
                { icon: Truck, label: "Fast Delivery", color: "text-amber-500" },
                { icon: Package, label: "Easy Returns", color: "text-violet-500" },
                { icon: Star, label: "Premium Quality", color: "text-blue-500" },
              ].map(({ icon: Icon, label, color }) => (
                <span key={label} className="flex items-center gap-1.5">
                  <Icon className={`w-3.5 h-3.5 ${color}`} />
                  {label}
                </span>
              ))}
            </div>
          </div>

          {/* ════════════════════════════════════
              RIGHT: Order Summary + CTA
          ════════════════════════════════════ */}
          <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-24">

            {/* Items Summary */}
            <div className="bg-white rounded-2xl border border-neutral-200/80 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-neutral-100 flex items-center gap-2 bg-gradient-to-r from-neutral-50 to-transparent">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <h2 className="text-sm font-bold text-neutral-900">
                  Order Summary
                </h2>
                <span className="ml-auto text-[11px] text-neutral-400 font-medium">
                  {totalQuantity} item{totalQuantity !== 1 ? "s" : ""}
                </span>
              </div>

              {/* Items List */}
              <div className="max-h-[280px] overflow-y-auto divide-y divide-neutral-50/80">
                {checkoutItems.map((item, idx) => {
                  const itemId = item.cartItemId || item._id || item.id || idx;
                  const title = item.name || item.title || "Item";
                  const price = Number(
                    item.sellingPrice ?? item.finalSellingPrice ?? item.price ?? 0
                  );
                  const image =
                    item.coverImage || item.images?.[0] || item.image || defaultImage;

                  return (
                    <div key={itemId} className="flex items-center gap-3 px-4 py-3">
                      <div className="relative w-14 h-16 rounded-xl overflow-hidden bg-neutral-100 border border-neutral-100 shrink-0">
                        <img
                          src={image}
                          alt={title}
                          className="w-full h-full object-cover"
                          onError={(e) => { e.target.src = defaultImage; }}
                        />
                        {/* Quantity badge */}
                        {(item.quantity || 1) > 1 && (
                          <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-neutral-900 text-white text-[9px] font-bold flex items-center justify-center border-2 border-white">
                            {item.quantity}
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-neutral-800 truncate leading-tight">
                          {title}
                        </p>
                        <div className="flex items-center gap-2 text-[10px] text-neutral-400 mt-0.5">
                          {item.selectedSize && <span>Size: <b className="text-neutral-600">{item.selectedSize}</b></span>}
                          {item.selectedColor && <span>· {item.selectedColor}</span>}
                        </div>
                        <p className="text-[10px] text-neutral-400 mt-0.5">
                          Qty: {item.quantity || 1}
                        </p>
                      </div>
                      <p className="text-sm font-bold text-neutral-900 shrink-0">
                        ₹{(price * (item.quantity || 1)).toLocaleString("en-IN")}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Price Breakdown */}
              <div className="px-4 py-4 border-t border-neutral-100 bg-neutral-50/50 space-y-2.5">
                <div className="flex justify-between text-sm text-neutral-500">
                  <span>Subtotal</span>
                  <span className="font-semibold text-neutral-800">
                    ₹{subtotal.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex justify-between text-sm text-neutral-500">
                  <span>Delivery</span>
                  {deliveryCharges === 0 ? (
                    <span className="text-emerald-600 font-bold text-[11px] bg-emerald-50 border border-emerald-200/60 px-2 py-0.5 rounded-full uppercase tracking-wide">
                      FREE
                    </span>
                  ) : (
                    <span className="font-semibold text-neutral-800">₹{deliveryCharges}</span>
                  )}
                </div>
                {deliveryCharges > 0 && (
                  <p className="text-[10px] text-amber-600 bg-amber-50 border border-amber-200/60 px-3 py-1.5 rounded-lg">
                    ✨ Add ₹{(499 - subtotal).toLocaleString("en-IN")} more for FREE delivery
                  </p>
                )}

                <div className="pt-2 mt-1 border-t border-neutral-200 flex justify-between items-center">
                  <span className="text-base font-bold text-neutral-900">Grand Total</span>
                  <div className="text-right">
                    <span className="text-2xl font-bold text-amber-600">
                      ₹{grandTotal.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Place Order CTA */}
            <button
              type="button"
              id="place-order-btn"
              onClick={handlePlaceOrder}
              disabled={placing}
              className="w-full h-14 rounded-2xl relative overflow-hidden group bg-gradient-to-r from-neutral-900 via-neutral-800 to-neutral-900 text-white font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2.5 shadow-xl shadow-black/20 hover:shadow-2xl hover:shadow-black/30 transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer active:scale-[0.98]"
            >
              {/* Shimmer effect */}
              <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
              {placing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Placing Order...
                </>
              ) : (
                <>
                  <ShieldCheck className="w-5 h-5" />
                  Place Order · ₹{grandTotal.toLocaleString("en-IN")}
                </>
              )}
            </button>

            <p className="text-center text-[11px] text-neutral-400 leading-relaxed px-2">
              By placing your order, you agree to our{" "}
              <span className="text-neutral-600 underline cursor-pointer hover:text-amber-600 transition-colors">
                Terms of Service
              </span>{" "}
              and{" "}
              <span className="text-neutral-600 underline cursor-pointer hover:text-amber-600 transition-colors">
                Privacy Policy
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────
   Reusable Input Field
───────────────────────────────────────────────────────── */
function InputField({ label, value, onChange, error, placeholder, type = "text", inputMode, icon: Icon }) {
  return (
    <div className="space-y-1.5">
      <label className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider block">
        {label}
      </label>
      <div className="relative">
        {Icon && (
          <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-neutral-400 pointer-events-none" />
        )}
        <input
          type={type}
          inputMode={inputMode}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`w-full ${Icon ? "pl-9" : "pl-4"} pr-4 py-3 rounded-xl border text-sm font-medium text-neutral-800 placeholder:text-neutral-400 outline-none transition-all ${
            error
              ? "border-rose-300 bg-rose-50/30 focus:ring-2 focus:ring-rose-100 focus:border-rose-400"
              : "border-neutral-200 bg-white focus:border-amber-400 focus:ring-2 focus:ring-amber-100/60 hover:border-neutral-300"
          }`}
        />
      </div>
      {error && (
        <p className="text-[11px] text-rose-500 flex items-center gap-1">
          <AlertCircle className="w-3 h-3 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────
   Reusable Select Field
───────────────────────────────────────────────────────── */
function SelectField({ label, value, onChange, error, options, placeholder }) {
  return (
    <div className="space-y-1.5">
      <label className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider block">
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full px-4 py-3 rounded-xl border text-sm font-medium outline-none transition-all cursor-pointer bg-white appearance-none ${
          error
            ? "border-rose-300 bg-rose-50/30 focus:ring-2 focus:ring-rose-100 focus:border-rose-400"
            : "border-neutral-200 focus:border-amber-400 focus:ring-2 focus:ring-amber-100/60 hover:border-neutral-300"
        } ${!value ? "text-neutral-400" : "text-neutral-800"}`}
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
      {error && (
        <p className="text-[11px] text-rose-500 flex items-center gap-1">
          <AlertCircle className="w-3 h-3 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────
   Step Badge
───────────────────────────────────────────────────────── */
function StepBadge({ number, label, done, active }) {
  return (
    <div className="flex items-center gap-1.5">
      <div
        className={`w-7 h-7 rounded-full text-[10px] font-bold flex items-center justify-center transition-all shadow-sm ${
          done
            ? "bg-emerald-500 text-white shadow-emerald-200"
            : active
            ? "bg-neutral-900 text-white shadow-neutral-200"
            : "bg-neutral-200 text-neutral-400"
        }`}
      >
        {done ? <Check className="w-3.5 h-3.5" /> : number}
      </div>
      <span
        className={`text-[11px] font-semibold hidden sm:inline ${
          done ? "text-emerald-600" : active ? "text-neutral-900" : "text-neutral-400"
        }`}
      >
        {label}
      </span>
    </div>
  );
}

export default Checkout;
