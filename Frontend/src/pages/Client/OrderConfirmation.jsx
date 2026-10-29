import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  CheckCircle2,
  Package,
  ArrowRight,
  ShoppingBag,
  Sparkles,
  Truck,
  Home,
  Banknote,
  Zap,
  MapPin,
  Calendar,
  Copy,
  Check,
} from "lucide-react";

const defaultImage = "/images/hero_banner_1.jpg";

/* ─────────────────────────────────────────────────────────
   Order Confirmation Page
───────────────────────────────────────────────────────── */
function OrderConfirmation() {
  const location = useLocation();
  const navigate = useNavigate();
  const { orderNumber, orderId, totalAmount, paymentMethod, items } =
    location.state || {};

  const [copied, setCopied] = useState(false);
  const [show, setShow] = useState(false);

  /* Redirect if accessed directly without state */
  useEffect(() => {
    if (!orderNumber && !orderId) {
      navigate("/orders", { replace: true });
      return;
    }
    /* Animate in after mount */
    const t = setTimeout(() => setShow(true), 80);
    return () => clearTimeout(t);
  }, [orderNumber, orderId, navigate]);

  const copyOrderNumber = async () => {
    try {
      await navigator.clipboard.writeText(orderNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* silent */
    }
  };

  const paymentLabel =
    paymentMethod === "RAZORPAY" ? "Paid Online (Razorpay)" : "Cash on Delivery";

  const PaymentIcon = paymentMethod === "RAZORPAY" ? Zap : Banknote;

  const estimatedDate = (() => {
    const d = new Date();
    d.setDate(d.getDate() + 5);
    return d.toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
    });
  })();

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12 font-body bg-[#FAFAF8]">
      <div
        className={`w-full max-w-xl transition-all duration-700 ease-out ${show ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
          }`}
      >
        {/* ── Success Hero ── */}
        <div className="text-center mb-8">
          {/* Animated rings */}
          <div className="relative w-32 h-32 mx-auto mb-6">
            <span className="absolute inset-0 rounded-full border-4 border-emerald-200 animate-ping opacity-20" />
            <span className="absolute inset-2 rounded-full border-2 border-emerald-300/50 animate-ping animation-delay-150 opacity-30" />
            <div className="relative w-full h-full rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-2xl shadow-emerald-500/25">
              <CheckCircle2 className="w-16 h-16 text-white" strokeWidth={1.5} />
            </div>
          </div>

          <div className="flex items-center justify-center gap-2 text-emerald-600 text-[11px] font-bold uppercase tracking-[0.3em] mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            Order Confirmed
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <h1
            className="text-4xl sm:text-5xl font-light text-neutral-900 mb-3"
            style={{ fontFamily: "Cormorant Garamond, serif" }}
          >
            Thank You!
          </h1>
          <p className="text-sm text-neutral-500 max-w-sm mx-auto leading-relaxed">
            Your order has been placed successfully and is being processed.
            We&apos;ll keep you updated every step of the way.
          </p>
        </div>

        {/* ── Order Info Card ── */}
        <div className="bg-white rounded-2xl border border-neutral-200/80 shadow-lg shadow-neutral-100 overflow-hidden mb-5">

          {/* Order Number */}
          {orderNumber && (
            <div className="px-6 py-4 border-b border-neutral-100 bg-gradient-to-r from-neutral-50 to-transparent">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
                    Order Number
                  </p>
                  <p className="text-lg font-bold text-neutral-900 font-mono tracking-wide">
                    #{orderNumber}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={copyOrderNumber}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-neutral-600 text-[11px] font-semibold transition-all cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-500" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      Copy
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Details grid */}
          <div className="px-6 py-4 grid grid-cols-2 gap-4">
            {totalAmount != null && (
              <div>
                <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
                  Total Paid
                </p>
                <p className="text-xl font-bold text-amber-600">
                  ₹{Number(totalAmount).toLocaleString("en-IN")}
                </p>
              </div>
            )}
            <div>
              <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
                Payment
              </p>
              <div className="flex items-center gap-1.5">
                <PaymentIcon className="w-3.5 h-3.5 text-neutral-500" />
                <p className="text-sm font-semibold text-neutral-700">{paymentLabel}</p>
              </div>
            </div>
            <div>
              <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
                Estimated Delivery
              </p>
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3 h-3 text-neutral-400" />
                <p className="text-xs font-semibold text-neutral-700">{estimatedDate}</p>
              </div>
            </div>
            <div>
              <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
                Order Date
              </p>
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3 h-3 text-neutral-400" />
                <p className="text-xs font-semibold text-neutral-700">
                  {new Date().toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </p>
              </div>
            </div>
          </div>

          {/* Items Preview */}
          {items && items.length > 0 && (
            <div className="border-t border-neutral-100">
              <div className="px-6 py-3 bg-neutral-50/60">
                <p className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider">
                  Items Ordered
                </p>
              </div>
              <div className="divide-y divide-neutral-50">
                {items.slice(0, 3).map((item, idx) => {
                  const image =
                    item.coverImage || item.images?.[0] || item.image || defaultImage;
                  const price = Number(
                    item.sellingPrice ?? item.finalSellingPrice ?? item.price ?? 0
                  );
                  return (
                    <div key={idx} className="flex items-center gap-3 px-6 py-3">
                      <div className="w-11 h-13 rounded-lg overflow-hidden bg-neutral-100 border border-neutral-100 shrink-0">
                        <img
                          src={image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                          onError={(e) => { e.target.src = defaultImage; }}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-neutral-800 truncate">
                          {item.name || "Product"}
                        </p>
                        <p className="text-[10px] text-neutral-400 mt-0.5">
                          {[item.selectedSize && `Size: ${item.selectedSize}`, item.selectedColor].filter(Boolean).join(" · ")}
                          {" "}· Qty: {item.quantity || 1}
                        </p>
                      </div>
                      <p className="text-xs font-bold text-neutral-800 shrink-0">
                        ₹{(price * (item.quantity || 1)).toLocaleString("en-IN")}
                      </p>
                    </div>
                  );
                })}
                {items.length > 3 && (
                  <div className="px-6 py-2 text-[11px] text-neutral-400 italic">
                    +{items.length - 3} more item{items.length - 3 > 1 ? "s" : ""}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Progress Timeline */}
          <div className="px-6 py-5 border-t border-neutral-100 space-y-0">
            <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-4">
              Order Journey
            </p>
            <OrderTimeline />
          </div>
        </div>

        {/* ── Action Buttons ── */}
        <div className="grid grid-cols-2 gap-3">
          <Link
            to="/orders"
            className="h-12 rounded-xl border-2 border-neutral-900 text-neutral-900 font-semibold text-sm flex items-center justify-center gap-2 hover:bg-neutral-900 hover:text-white transition-all duration-200"
          >
            <Package className="w-4 h-4" />
            My Orders
          </Link>
          <Link
            to="/"
            className="h-12 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-white font-semibold text-sm flex items-center justify-center gap-2 hover:from-amber-600 hover:to-amber-700 transition-all duration-200 shadow-lg shadow-amber-500/20"
          >
            <ShoppingBag className="w-4 h-4" />
            Shop More
          </Link>
        </div>

        <p className="text-center text-[11px] text-neutral-400 mt-4">
          Questions?{" "}
          <span className="text-neutral-600 underline cursor-pointer hover:text-amber-600 transition-colors">
            Contact Support
          </span>
        </p>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────
   Order Timeline
───────────────────────────────────────────────────────── */
function OrderTimeline() {
  const steps = [
    { icon: CheckCircle2, label: "Order Placed", desc: "Just now", done: true, color: "emerald" },
    { icon: Package, label: "Being Packed", desc: "Within 24 hrs", done: false, color: "amber" },
    { icon: Truck, label: "Out for Delivery", desc: "2–5 business days", done: false, color: "neutral" },
    { icon: Home, label: "Delivered", desc: "At your doorstep", done: false, color: "neutral" },
  ];

  return (
    <div className="relative">
      {/* Vertical line */}
      <div className="absolute left-[13px] top-3 bottom-3 w-0.5 bg-neutral-100" />
      <div className="space-y-4">
        {steps.map((step, idx) => {
          const Icon = step.icon;
          const colorMap = {
            emerald: "bg-emerald-100 text-emerald-600 border-emerald-200",
            amber: "bg-amber-50 text-amber-500 border-amber-100",
            neutral: "bg-neutral-100 text-neutral-300 border-neutral-200",
          };
          return (
            <div key={idx} className="flex items-start gap-3 relative">
              <div
                className={`w-7 h-7 rounded-full border flex items-center justify-center shrink-0 z-10 ${colorMap[step.color]} ${step.done ? "shadow-sm" : ""}`}
              >
                <Icon className="w-3.5 h-3.5" />
              </div>
              <div className="pt-0.5">
                <p className={`text-xs font-semibold ${step.done ? "text-emerald-700" : "text-neutral-400"}`}>
                  {step.label}
                </p>
                <p className="text-[10px] text-neutral-400">{step.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default OrderConfirmation;
