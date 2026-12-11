import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Banknote,
  Check,
  ChevronRight,
  Clock3,
  Copy,
  CreditCard,
  Loader2,
  MapPin,
  Package,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Truck,
  X,
  XCircle,
} from "lucide-react";
import { cancelOrder, getOrderById, requestReturn } from "../../services/OrderServices";
import { toast } from "react-hot-toast";

const ORDER_STEPS = [
  { status: "PLACED", label: "Order placed" },
  { status: "CONFIRMED", label: "Confirmed" },
  { status: "PACKED", label: "Packed" },
  { status: "SHIPPED", label: "On the way" },
  { status: "DELIVERED", label: "Delivered" },
];

const STATUS_LABELS = {
  PLACED: "Order placed",
  CONFIRMED: "Confirmed",
  PACKED: "Being prepared",
  SHIPPED: "On the way",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  RETURN_REQUESTED: "Return requested",
  RETURN_APPROVED: "Return approved",
  RETURN_REJECTED: "Return declined",
  RETURNED: "Return completed",
};

const STATUS_STYLES = {
  PLACED: "bg-amber-50 text-amber-800 ring-amber-200",
  CONFIRMED: "bg-sky-50 text-sky-800 ring-sky-200",
  PACKED: "bg-violet-50 text-violet-800 ring-violet-200",
  SHIPPED: "bg-indigo-50 text-indigo-800 ring-indigo-200",
  DELIVERED: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  CANCELLED: "bg-rose-50 text-rose-800 ring-rose-200",
  RETURN_REQUESTED: "bg-amber-50 text-amber-800 ring-amber-200",
  RETURN_APPROVED: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  RETURN_REJECTED: "bg-rose-50 text-rose-800 ring-rose-200",
  RETURNED: "bg-neutral-100 text-neutral-700 ring-neutral-200",
};

const money = (value) => `₹${Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
};

const paymentMethodLabel = (method) => ({
  COD: "Cash on delivery",
  RAZORPAY: "Online payment",
  UPI: "UPI",
  CARD: "Card",
  NETBANKING: "Net banking",
}[method] || method || "Not specified");

const paymentStatusLabel = (order) => {
  if (order.paymentStatus === "PAID") return "Paid";
  if (order.paymentStatus === "REFUNDED") return "Refunded";
  if (order.paymentStatus === "FAILED") return "Payment failed";
  if (order.status === "CANCELLED") return "No payment taken";
  return order.paymentMethod === "COD" ? "Due on delivery" : "Payment pending";
};

const getProgressIndex = (status) => {
  if (["RETURN_REQUESTED", "RETURN_APPROVED", "RETURN_REJECTED", "RETURNED"].includes(status)) return 4;
  return ORDER_STEPS.findIndex((step) => step.status === status);
};

export default function OrderDetail() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [savingAction, setSavingAction] = useState(false);
  const [actionDialog, setActionDialog] = useState(null);
  const [actionReason, setActionReason] = useState("");
  const [actionError, setActionError] = useState("");
  const [copied, setCopied] = useState(false);

  const load = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    setLoadError("");
    try {
      const result = await getOrderById(orderId);
      if (!result?.success || !result.order) {
        throw new Error(result?.message || "Could not load this order.");
      }
      setOrder(result.order);
    } catch (error) {
      const message = error?.message || "Could not load this order.";
      setLoadError(message);
      if (silent) toast.error(message);
    } finally {
      if (!silent) setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    load();
  }, [load]);

  const items = order?.orderItems || [];
  const address = order?.deliveryAddress || {};
  const status = order?.status || "PLACED";
  const progressIndex = getProgressIndex(status);
  const quantityCount = useMemo(
    () => items.reduce((count, item) => count + Number(item.quantity || 0), 0),
    [items],
  );
  const canCancel = ["PLACED", "CONFIRMED"].includes(status);
  const isDelivered = status === "DELIVERED";
  const isCancelled = status === "CANCELLED";
  const isReturnStatus = ["RETURN_REQUESTED", "RETURN_APPROVED", "RETURN_REJECTED", "RETURNED"].includes(status);
  const paymentIsPaid = ["PAID", "REFUNDED"].includes(order?.paymentStatus);

  const handleRefresh = async () => {
    setRefreshing(true);
    await load({ silent: true });
    setRefreshing(false);
  };

  const handleCopyOrderNumber = async () => {
    try {
      await navigator.clipboard.writeText(String(order.orderNumber));
      setCopied(true);
      toast.success("Order number copied.");
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error("Could not copy the order number.");
    }
  };

  const openAction = (type) => {
    setActionReason("");
    setActionError("");
    setActionDialog(type);
  };

  const handleOrderAction = async (event) => {
    event.preventDefault();
    const reason = actionReason.trim();
    if (actionDialog === "return" && !reason) {
      setActionError("Add a short reason so our team can review your return request.");
      return;
    }

    setSavingAction(true);
    setActionError("");
    try {
      const result = actionDialog === "cancel"
        ? await cancelOrder(orderId, { reason })
        : await requestReturn(orderId, { reason });
      if (!result?.success) {
        throw new Error(result?.message || "We could not update this order.");
      }

      const updatedStatus = result.order?.status || (actionDialog === "cancel" ? "CANCELLED" : "RETURN_REQUESTED");
      setLoadError("");
      setOrder((current) => ({
        ...current,
        status: updatedStatus,
        ...(actionDialog === "cancel" ? { cancellationReason: reason } : { returnReason: reason }),
      }));
      toast.success(actionDialog === "cancel" ? "Your order has been cancelled." : "Your return request has been sent.");
      setActionDialog(null);
      setActionReason("");
    } catch (error) {
      setActionError(error?.message || "We could not update this order. Please try again.");
    } finally {
      setSavingAction(false);
    }
  };

  if (loading) {
    return (
      <main className="grid min-h-[65vh] place-items-center bg-[#faf9f6] px-4">
        <div className="flex flex-col items-center gap-4 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-full bg-white shadow-sm ring-1 ring-neutral-200">
            <Loader2 className="h-6 w-6 animate-spin text-amber-700" />
          </span>
          <div>
            <p className="font-medium text-neutral-800">Loading your order</p>
            <p className="mt-1 text-sm text-neutral-500">Just a moment while we fetch the details.</p>
          </div>
        </div>
      </main>
    );
  }

  if (!order) {
    return (
      <main className="min-h-[65vh] bg-[#faf9f6] px-4 py-16">
        <section className="mx-auto max-w-lg rounded-3xl border border-neutral-200 bg-white p-8 text-center shadow-sm sm:p-10">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-rose-50 text-rose-600">
            <Package className="h-6 w-6" />
          </span>
          <h1 className="mt-5 font-display text-2xl font-semibold text-neutral-900">We couldn’t find this order</h1>
          <p className="mt-2 text-sm leading-6 text-neutral-500">{loadError || "The order may have been removed, or the link may be incorrect."}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button onClick={() => load()} className="rounded-full bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-700">
              Try again
            </button>
            <Link to="/orders" className="rounded-full border border-neutral-200 px-5 py-2.5 text-sm font-semibold text-neutral-700 transition hover:border-amber-400">
              All orders
            </Link>
          </div>
        </section>
      </main>
    );
  }

  const statusLabel = STATUS_LABELS[status] || status.replaceAll("_", " ");
  const paymentLabel = paymentStatusLabel(order);
  const paymentIcon = order.paymentMethod === "COD" ? Banknote : CreditCard;
  const PaymentIcon = paymentIcon;
  const statusStyle = STATUS_STYLES[status] || "bg-neutral-100 text-neutral-700 ring-neutral-200";
  const formattedAddress = [
    address.address,
    [address.city, address.state].filter(Boolean).join(", "),
    address.pincode,
  ].filter(Boolean);

  return (
    <main className="min-h-screen bg-[#faf9f6] pb-16 font-body text-neutral-900">
      <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 sm:pt-9 lg:px-8">
        <div className="mb-5 flex items-center justify-between gap-3">
          <Link to="/orders" className="inline-flex items-center gap-2 text-sm font-medium text-neutral-600 transition hover:text-amber-800">
            <ArrowLeft className="h-4 w-4" /> All orders
          </Link>
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-3.5 py-2 text-xs font-semibold text-neutral-600 shadow-sm transition hover:border-amber-300 hover:text-amber-800 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>

        <header className={`relative overflow-hidden rounded-[28px] border px-6 py-7 shadow-sm sm:px-9 sm:py-9 ${isDelivered ? "border-emerald-200 bg-gradient-to-br from-[#f0f8ef] via-white to-[#e4f1e2] text-neutral-900" : isCancelled ? "border-rose-200 bg-gradient-to-br from-[#fff5f3] via-white to-[#f9e8e5] text-neutral-900" : "border-[#29251f] bg-[#29251f] text-white"}`}>
          <div className={`pointer-events-none absolute -right-12 -top-28 h-72 w-72 rounded-full border ${isDelivered ? "border-emerald-800/10" : isCancelled ? "border-rose-800/10" : "border-white/10"}`} />
          <div className={`pointer-events-none absolute -right-2 -top-16 h-52 w-52 rounded-full border ${isDelivered ? "border-emerald-800/10" : isCancelled ? "border-rose-800/10" : "border-amber-200/10"}`} />
          <div className="relative flex flex-col justify-between gap-7 sm:flex-row sm:items-end">
            <div>
              <p className={`text-[10px] font-semibold uppercase tracking-[0.28em] ${isDelivered ? "text-emerald-800" : isCancelled ? "text-rose-700" : "text-amber-300"}`}>
                {isDelivered ? "AUREVE · DELIVERED" : isCancelled ? "AUREVE · ORDER UPDATE" : "AUREVE · ORDER DETAILS"}
              </p>
              <h1 className="mt-3 font-display text-2xl font-medium tracking-tight sm:text-4xl">
                {isDelivered ? "Delivered, with care." : isCancelled ? "This order was cancelled." : "Your order, thoughtfully handled."}
              </h1>
              {(isDelivered || isCancelled) && (
                <p className={`mt-2 max-w-xl text-sm leading-6 ${isDelivered ? "text-emerald-950/70" : "text-rose-950/70"}`}>
                  {isDelivered ? "Your pieces have reached you. We hope they feel just right." : "This order is closed. You can review the details and payment summary below."}
                </p>
              )}
              <div className={`mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm ${isDelivered || isCancelled ? "text-neutral-600" : "text-neutral-300"}`}>
                <span className="inline-flex items-center gap-2">
                  <span className={isDelivered || isCancelled ? "text-neutral-500" : "text-neutral-400"}>Order</span>
                  <strong className={`font-semibold ${isDelivered || isCancelled ? "text-neutral-900" : "text-white"}`}>#{order.orderNumber}</strong>
                </span>
                <button
                  type="button"
                  onClick={handleCopyOrderNumber}
                  className={`inline-flex items-center gap-1.5 text-xs transition ${isDelivered ? "text-emerald-800 hover:text-emerald-950" : isCancelled ? "text-rose-800 hover:text-rose-950" : "text-amber-200 hover:text-white"}`}
                  aria-label="Copy order number"
                >
                  <Copy className="h-3.5 w-3.5" /> {copied ? "Copied" : "Copy"}
                </button>
                <span className={`hidden h-1 w-1 rounded-full sm:inline-block ${isDelivered || isCancelled ? "bg-neutral-300" : "bg-neutral-500"}`} />
                <span className={`inline-flex items-center gap-1.5 text-xs ${isDelivered || isCancelled ? "text-neutral-600" : "text-neutral-300"}`}>
                  <Clock3 className="h-3.5 w-3.5" /> Placed {formatDate(order.createdAt)}
                </span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-bold ring-1 ring-inset ${statusStyle}`}>
                <span className="h-1.5 w-1.5 rounded-full bg-current" /> {statusLabel}
              </span>
              <span className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold ring-1 ring-inset ${isDelivered || isCancelled ? "bg-white/75 text-neutral-700 ring-neutral-200" : paymentIsPaid ? "bg-emerald-50/10 text-emerald-100 ring-emerald-200/20" : "bg-white/10 text-neutral-100 ring-white/15"}`}>
                <PaymentIcon className="h-3.5 w-3.5" /> {paymentLabel}
              </span>
            </div>
          </div>
        </header>

        {loadError && order && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <span>{loadError}</span>
            <button onClick={handleRefresh} className="font-semibold underline underline-offset-2">Retry</button>
          </div>
        )}

        {isCancelled ? (
          <section className="relative mt-6 overflow-hidden rounded-[28px] border border-rose-200 bg-white shadow-sm">
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-rose-300 via-rose-600 to-orange-300" />
            <div className="grid gap-6 p-5 sm:p-8 lg:grid-cols-[1fr_auto] lg:items-center">
              <div className="flex items-start gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-rose-50 text-rose-700 ring-1 ring-rose-100">
                  <XCircle className="h-6 w-6" />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-rose-700">Order closed</p>
                  <h2 className="mt-1 font-display text-2xl font-semibold text-neutral-900">Your order was cancelled</h2>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-neutral-600">
                    This order is no longer being prepared. Review the cancellation and payment details below.
                  </p>
                  <p className="mt-4 text-xs text-neutral-400">Placed {formatDate(order.createdAt)} <span className="px-1">·</span> {quantityCount} {quantityCount === 1 ? "piece" : "pieces"}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 lg:flex-col">
                <Link to="/orders" className="inline-flex items-center justify-center gap-2 rounded-full border border-neutral-200 px-4 py-2.5 text-xs font-semibold text-neutral-700 transition hover:border-neutral-300 hover:bg-neutral-50">
                  <ArrowLeft className="h-3.5 w-3.5" /> All orders
                </Link>
                <Link to="/categories" className="inline-flex items-center justify-center gap-2 rounded-full bg-neutral-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-amber-700">
                  <ShoppingBag className="h-3.5 w-3.5" /> Browse collection
                </Link>
              </div>
            </div>
            <div className="grid gap-3 border-t border-neutral-100 bg-[#fffafa] px-5 py-4 sm:grid-cols-2 sm:px-8">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-neutral-400">Cancellation</p>
                <p className="mt-1 text-sm font-medium text-neutral-800">{order.cancellationReason || "No cancellation reason was provided."}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-neutral-400">Payment</p>
                <p className="mt-1 text-sm font-medium text-neutral-800">{paymentMethodLabel(order.paymentMethod)} · {paymentLabel}</p>
                {order.paymentStatus === "PAID" && order.paymentMethod !== "COD" && (
                  <p className="mt-1 text-xs leading-5 text-amber-800">Cancellation does not issue an automatic refund. Contact AUREVE support for refund help.</p>
                )}
              </div>
            </div>
          </section>
        ) : isDelivered ? (
          <section className="relative mt-6 overflow-hidden rounded-[28px] border border-emerald-200 bg-gradient-to-br from-white via-[#f8fcf6] to-[#edf7e9] shadow-sm">
            <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border border-emerald-800/10" />
            <div className="pointer-events-none absolute -right-2 -top-10 h-44 w-44 rounded-full border border-emerald-800/10" />
            <div className="relative grid gap-7 p-6 sm:p-9 lg:grid-cols-[1fr_auto] lg:items-center">
              <div className="flex items-start gap-4 sm:gap-5">
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-[20px] bg-emerald-700 text-white shadow-lg shadow-emerald-900/10 sm:h-16 sm:w-16">
                  <Check className="h-7 w-7 sm:h-8 sm:w-8" strokeWidth={2.5} />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-emerald-800">Delivered successfully</p>
                  <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-neutral-950 sm:text-3xl">A little AUREVE joy, delivered.</h2>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-neutral-600">Your order is complete. We hope every piece feels just right and becomes a favorite.</p>
                  <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-neutral-500">
                    <span><strong className="font-semibold text-neutral-800">{quantityCount}</strong> {quantityCount === 1 ? "piece" : "pieces"}</span>
                    <span>Order total <strong className="font-semibold text-neutral-800">{money(order.totalAmount)}</strong></span>
                    <span>Placed {formatDate(order.createdAt)}</span>
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row lg:flex-col">
                <button type="button" onClick={() => openAction("return")} className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-800 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-900">
                  <RotateCcw className="h-4 w-4" /> Request a return
                </button>
                <Link to="/categories" className="inline-flex items-center justify-center gap-2 rounded-full border border-emerald-200 bg-white/80 px-5 py-3 text-sm font-semibold text-emerald-900 transition hover:bg-white">
                  <ShoppingBag className="h-4 w-4" /> Shop the collection
                </Link>
              </div>
            </div>
            <div className="relative flex flex-wrap items-center justify-between gap-2 border-t border-emerald-900/10 bg-white/55 px-6 py-3.5 text-xs text-emerald-950/70 sm:px-9">
              <span className="inline-flex items-center gap-2"><Check className="h-3.5 w-3.5" /> Order journey complete</span>
              <span>Need to return something? Start a request and tell us why.</span>
            </div>
          </section>
        ) : (
          <section className="mt-6 rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-800">Order journey</p>
                <h2 className="mt-1 font-display text-xl font-semibold">Track your order</h2>
              </div>
              <span className="rounded-full bg-neutral-50 px-3 py-1.5 text-xs font-medium text-neutral-500 ring-1 ring-neutral-200">
                {quantityCount} {quantityCount === 1 ? "piece" : "pieces"}
              </span>
            </div>

            <div className="relative mt-7 grid grid-cols-5 gap-1">
              {ORDER_STEPS.map((step, index) => {
                const complete = progressIndex >= index;
                const current = progressIndex === index;
                return (
                  <div key={step.status} className="relative flex min-w-0 flex-col items-center text-center">
                    {index < ORDER_STEPS.length - 1 && (
                      <span className={`absolute left-1/2 top-4 z-0 h-0.5 w-full ${progressIndex > index ? "bg-amber-600" : "bg-neutral-200"}`} />
                    )}
                    <span className={`relative z-10 grid h-8 w-8 place-items-center rounded-full ring-4 ring-white ${complete ? "bg-amber-700 text-white" : "bg-neutral-100 text-neutral-400"}`}>
                      {complete ? <Check className="h-4 w-4" /> : <span className="text-xs font-semibold">{index + 1}</span>}
                    </span>
                    <span className={`mt-2 max-w-[72px] text-[10px] leading-4 sm:max-w-none sm:text-xs ${current ? "font-bold text-amber-900" : complete ? "font-medium text-neutral-700" : "text-neutral-400"}`}>
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>

            {isReturnStatus ? (
              <div className={`mt-6 flex gap-3 rounded-2xl border p-4 ${status === "RETURN_REJECTED" ? "border-rose-100 bg-rose-50 text-rose-900" : "border-amber-100 bg-amber-50 text-amber-950"}`}>
                <RotateCcw className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="text-sm font-semibold">{statusLabel}</p>
                  <p className="mt-1 text-xs leading-5 opacity-80">
                    {status === "RETURN_REQUESTED" && "Your return request is with our team for review."}
                    {status === "RETURN_APPROVED" && "Your return request was approved. Refund processing is handled separately."}
                    {status === "RETURN_REJECTED" && (order.returnDecisionReason || "Your return request was declined. Contact support if you need help.")}
                    {status === "RETURNED" && "The return has been completed."}
                  </p>
                  {order.returnReason && status !== "RETURN_REJECTED" && (
                    <p className="mt-2 text-xs opacity-80">Your note: {order.returnReason}</p>
                  )}
                </div>
              </div>
            ) : (
              <div className="mt-6 flex items-start gap-3 rounded-2xl bg-[#faf9f6] p-4">
                <Truck className="mt-0.5 h-4 w-4 shrink-0 text-amber-800" />
                <div>
                  <p className="text-sm font-semibold text-neutral-800">{statusLabel}</p>
                  <p className="mt-1 text-xs leading-5 text-neutral-500">
                    We’ll keep this page updated as your order moves through each step.
                  </p>
                </div>
              </div>
            )}
          </section>
        )}

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(300px,0.85fr)]">
          <section className="overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-sm">
            <div className="flex items-center justify-between gap-3 border-b border-neutral-100 px-5 py-5 sm:px-7">
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-amber-50 text-amber-800">
                  <ShoppingBag className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="font-semibold">Your pieces</h2>
                  <p className="mt-0.5 text-xs text-neutral-500">{items.length} {items.length === 1 ? "item" : "items"} · {quantityCount} total</p>
                </div>
              </div>
              <Link to="/categories" className="hidden items-center gap-1 text-xs font-semibold text-amber-800 hover:text-amber-950 sm:inline-flex">
                Continue shopping <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {items.length ? items.map((item, index) => {
              const variant = item.variant || {};
              const product = item.product || {};
              const image = variant.coverImage || variant.images?.[0] || product.coverImage || product.images?.[0] || "/images/hero_banner_1.jpg";
              const unitPrice = item.sellingPrice ?? variant.sellingPrice ?? 0;
              const lineTotal = item.totalPrice ?? unitPrice * Number(item.quantity || 0);
              return (
                <article key={item._id || `${product._id || "item"}-${index}`} className="flex gap-4 border-b border-neutral-100 px-5 py-5 last:border-0 sm:gap-5 sm:px-7">
                  <Link to={product._id ? `/product/${product._id}` : "/categories"} className="h-24 w-[76px] shrink-0 overflow-hidden rounded-xl bg-neutral-100 sm:h-28 sm:w-[88px]">
                    <img
                      src={image}
                      alt={product.name || "AUREVE product"}
                      className="h-full w-full object-cover transition duration-300 hover:scale-105"
                      onError={(event) => { event.currentTarget.src = "/images/hero_banner_1.jpg"; }}
                    />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div className="min-w-0">
                      <Link to={product._id ? `/product/${product._id}` : "/categories"} className="line-clamp-2 font-semibold text-neutral-900 transition hover:text-amber-800">
                        {product.name || "AUREVE product"}
                      </Link>
                      <p className="mt-1 text-xs text-neutral-500">
                        {[variant.color, variant.size && `Size ${variant.size}`].filter(Boolean).join(" · ") || "Selected variant"}
                      </p>
                      <p className="mt-2 text-xs text-neutral-500">{money(unitPrice)} each <span className="px-1 text-neutral-300">·</span> Qty {item.quantity}</p>
                    </div>
                    <strong className="shrink-0 text-sm font-bold text-neutral-900">{money(lineTotal)}</strong>
                  </div>
                </article>
              );
            }) : (
              <p className="px-7 py-8 text-sm text-neutral-500">No item details are available for this order.</p>
            )}
          </section>

          <aside className="space-y-6">
            <section className="rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-start gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-800">
                  <MapPin className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="font-semibold">Delivery address</h2>
                  <p className="mt-0.5 text-xs text-neutral-500">Shipping destination</p>
                </div>
              </div>
              <div className="mt-4 border-t border-neutral-100 pt-4 text-sm leading-6 text-neutral-600">
                {address.fullName && <p className="font-semibold text-neutral-900">{address.fullName}</p>}
                {address.phone && <p>{address.phone}</p>}
                {formattedAddress.length ? formattedAddress.map((line, index) => <p key={`${line}-${index}`}>{line}</p>) : <p>Address unavailable</p>}
              </div>
            </section>

            <section className="rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-start gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-800">
                  <PaymentIcon className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="font-semibold">Payment summary</h2>
                  <p className="mt-0.5 text-xs text-neutral-500">{paymentMethodLabel(order.paymentMethod)}</p>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-neutral-100 pt-4 text-sm">
                <span className="text-neutral-500">Payment status</span>
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${paymentIsPaid ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-800"}`}>
                  {paymentLabel}
                </span>
              </div>
              {order.razorpayPaymentId && (
                <div className="mt-3 flex justify-between gap-3 text-xs">
                  <span className="shrink-0 text-neutral-500">Payment reference</span>
                  <span className="break-all text-right font-medium text-neutral-700">{order.razorpayPaymentId}</span>
                </div>
              )}
              <div className="mt-4 space-y-3 border-t border-neutral-100 pt-4 text-sm">
                <div className="flex justify-between gap-4 text-neutral-600"><span>Subtotal</span><span>{money(order.subTotal)}</span></div>
                <div className="flex justify-between gap-4 text-neutral-600"><span>Delivery</span><span>{Number(order.deliveryCharges) > 0 ? money(order.deliveryCharges) : "Free"}</span></div>
                <div className="flex justify-between gap-4 border-t border-neutral-100 pt-4 text-base font-bold text-neutral-950"><span>Order total</span><span>{money(order.totalAmount)}</span></div>
              </div>
              <p className="mt-4 flex items-start gap-2 text-[11px] leading-5 text-neutral-400">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" /> Your payment details are securely associated with this order.
              </p>
            </section>
          </aside>
        </div>

        {canCancel && (
          <section className="mt-6 flex flex-col justify-between gap-4 rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:p-6">
            <div>
              <h2 className="font-semibold">Need to make a change?</h2>
              <p className="mt-1 max-w-xl text-sm leading-6 text-neutral-500">You can cancel before your order moves into preparation.</p>
            </div>
            <button type="button" onClick={() => openAction("cancel")} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-rose-200 px-5 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-50">
              <XCircle className="h-4 w-4" /> Cancel order
            </button>
          </section>
        )}

        <div className="mt-7 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center text-xs text-neutral-400">
          <span>Need help with this order?</span>
          <span className="font-medium text-neutral-600">Keep order number {order.orderNumber} handy when contacting AUREVE support.</span>
        </div>
      </div>

      {actionDialog && (
        <div className="fixed inset-0 z-[100] grid place-items-center overflow-y-auto bg-neutral-950/50 px-4 py-8 backdrop-blur-[2px]" onMouseDown={(event) => { if (event.target === event.currentTarget && !savingAction) setActionDialog(null); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="order-action-title" className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-800">Order #{order.orderNumber}</p>
                <h2 id="order-action-title" className="mt-2 font-display text-2xl font-semibold text-neutral-900">
                  {actionDialog === "cancel" ? "Cancel this order?" : "Request a return"}
                </h2>
              </div>
              <button type="button" onClick={() => setActionDialog(null)} disabled={savingAction} className="rounded-full p-2 text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-700 disabled:opacity-40" aria-label="Close dialog">
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-3 text-sm leading-6 text-neutral-500">
              {actionDialog === "cancel"
                ? "We’ll stop preparing this order. You can share a reason if you’d like."
                : "Tell us why you’d like to return this order. Our team will review your request."}
            </p>
            {actionDialog === "cancel" && order.paymentStatus === "PAID" && order.paymentMethod !== "COD" && (
              <p className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900">
                Your online payment is not refunded automatically when an order is cancelled. Contact AUREVE support for help with the refund.
              </p>
            )}
            <form onSubmit={handleOrderAction} className="mt-5">
              <label htmlFor="order-action-reason" className="text-xs font-semibold text-neutral-700">
                {actionDialog === "cancel" ? "Reason (optional)" : "Reason for return"}
              </label>
              <textarea
                id="order-action-reason"
                value={actionReason}
                onChange={(event) => { setActionReason(event.target.value); setActionError(""); }}
                maxLength={500}
                rows={4}
                placeholder={actionDialog === "cancel" ? "Tell us why you’re cancelling…" : "Describe what went wrong…"}
                className="mt-2 w-full resize-none rounded-2xl border border-neutral-200 px-4 py-3 text-sm text-neutral-800 outline-none transition placeholder:text-neutral-400 focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
              />
              <div className="mt-1 flex items-center justify-between text-[11px] text-neutral-400">
                {actionError ? <span className="text-rose-600">{actionError}</span> : <span>Up to 500 characters</span>}
                <span>{actionReason.length}/500</span>
              </div>
              <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button type="button" onClick={() => setActionDialog(null)} disabled={savingAction} className="rounded-full border border-neutral-200 px-5 py-2.5 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-50 disabled:opacity-50">
                  Keep order
                </button>
                <button type="submit" disabled={savingAction} className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white transition disabled:cursor-wait disabled:opacity-60 ${actionDialog === "cancel" ? "bg-rose-700 hover:bg-rose-800" : "bg-neutral-900 hover:bg-amber-700"}`}>
                  {savingAction && <Loader2 className="h-4 w-4 animate-spin" />}
                  {actionDialog === "cancel" ? "Confirm cancellation" : "Send return request"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
