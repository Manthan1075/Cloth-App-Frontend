import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock3,
  Loader2,
  Mail,
  MapPin,
  PackageCheck,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldAlert,
  X,
  XCircle,
} from "lucide-react";
import { approveReturn, getOrders, rejectReturn } from "../../services/OrderServices";
import { toast } from "react-hot-toast";

const PAGE_SIZE = 8;
const money = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;
const stamp = (value) => value
  ? new Date(value).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
  : "—";

export default function AdminReturns() {
  const [orders, setOrders] = useState([]);
  const [totalRequests, setTotalRequests] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [busy, setBusy] = useState("");
  const [decision, setDecision] = useState(null);
  const [decisionReason, setDecisionReason] = useState("");
  const [decisionError, setDecisionError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const result = await getOrders({
        status: "RETURN_REQUESTED",
        search,
        page,
        limit: PAGE_SIZE,
        sort: "newest",
      });
      if (result?.success === false) throw new Error(result.message || "Could not load return requests.");
      setOrders(result?.orders || []);
      setTotalRequests(Number(result?.totalOrders) || 0);
      setPages(Number(result?.totalPages) || 1);
    } catch (error) {
      const message = error?.message || "Could not load return requests.";
      setLoadError(message);
      setOrders([]);
      setTotalRequests(0);
      setPages(1);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => { load(); }, [load]);

  const updateSearch = (value) => {
    setPage(1);
    setSearch(value);
  };

  const openDecision = (order, action) => {
    setDecision({ order, action });
    setDecisionReason("");
    setDecisionError("");
  };

  const submitDecision = async (event) => {
    event.preventDefault();
    if (!decision) return;
    const reason = decisionReason.trim();
    if (decision.action === "reject" && !reason) {
      setDecisionError("Add a reason so the customer understands the decision.");
      return;
    }

    setBusy(decision.order._id);
    setDecisionError("");
    try {
      const result = decision.action === "approve"
        ? await approveReturn(decision.order._id, { reason })
        : await rejectReturn(decision.order._id, { reason });
      if (!result?.success) throw new Error(result?.message || "Could not update this return request.");

      toast.success(decision.action === "approve"
        ? "Return approved and stock restocked."
        : "Return request declined and customer notified.");
      setDecision(null);
      setDecisionReason("");
      await load();
    } catch (error) {
      setDecisionError(error?.message || "Could not update this return request.");
    } finally {
      setBusy("");
    }
  };

  return (
    <div className="space-y-6 pb-10 font-body">
      <header className="relative isolate overflow-hidden rounded-[28px] bg-neutral-950 px-6 py-8 text-white shadow-xl sm:px-9 sm:py-10">
        <div className="absolute -right-8 -top-28 -z-10 h-80 w-80 rounded-full bg-rose-500/20 blur-3xl" />
        <div className="absolute -bottom-40 left-1/3 -z-10 h-72 w-72 rounded-full bg-amber-700/20 blur-3xl" />
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[.28em] text-rose-200">AUREVE · AFTERCARE</p>
            <h1 className="mt-3 font-display text-4xl font-medium tracking-tight sm:text-5xl">Return requests</h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-white/60">Review customer return requests, check the order details, then approve and restock or send a reasoned decision.</p>
          </div>
          <button onClick={load} disabled={loading} className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/10 disabled:opacity-50">
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Refresh queue
          </button>
        </div>
      </header>

      <section className="grid gap-3 sm:grid-cols-2">
        <div className="flex items-center gap-4 rounded-2xl border border-rose-100 bg-white p-5 shadow-[0_8px_30px_rgba(30,25,15,.035)]">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-rose-50 text-rose-700"><RotateCcw size={19} /></span>
          <div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-neutral-400">Waiting for review</p><p className="mt-1 text-2xl font-semibold text-neutral-900">{totalRequests}</p></div>
        </div>
        <div className="flex items-center gap-4 rounded-2xl border border-neutral-200 bg-white p-5 shadow-[0_8px_30px_rgba(30,25,15,.035)]">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-amber-50 text-amber-700"><PackageCheck size={19} /></span>
          <div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-neutral-400">Current page</p><p className="mt-1 text-sm font-semibold text-neutral-900">{orders.length} {orders.length === 1 ? "request" : "requests"} shown</p></div>
        </div>
      </section>

      <section className="overflow-hidden rounded-[26px] border border-neutral-200/80 bg-white shadow-[0_12px_40px_rgba(30,25,15,.045)]">
        <div className="flex flex-col gap-3 border-b border-neutral-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <h2 className="font-display text-xl font-semibold text-neutral-950">Needs your decision</h2>
            <p className="mt-1 text-xs text-neutral-400">Only orders with a pending return request appear here.</p>
          </div>
          <div className="relative w-full sm:max-w-sm">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              value={search}
              onChange={(event) => updateSearch(event.target.value)}
              placeholder="Search order, customer, email or phone"
              className="w-full rounded-xl border border-neutral-200 bg-neutral-50/70 py-3 pl-10 pr-4 text-sm outline-none transition placeholder:text-neutral-400 focus:border-amber-400 focus:bg-white focus:ring-4 focus:ring-amber-500/10"
            />
          </div>
        </div>

        {loadError && (
          <div className="m-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
            <span>{loadError}</span>
            <button onClick={load} className="rounded-full bg-rose-700 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-800">Retry</button>
          </div>
        )}

        {loading ? (
          <div className="grid min-h-64 place-items-center"><Loader2 className="animate-spin text-amber-600" /></div>
        ) : orders.length === 0 ? (
          <div className="px-6 py-20 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-emerald-50 text-emerald-700"><Check size={24} /></span>
            <h2 className="mt-4 text-base font-semibold text-neutral-800">{loadError ? "Return queue unavailable" : search ? "No matching requests" : "You’re all caught up"}</h2>
            <p className="mx-auto mt-1 max-w-sm text-sm text-neutral-400">{loadError ? "Check the database connection and try again." : search ? "Try another search to find a pending return." : "There are no return requests waiting for review."}</p>
          </div>
        ) : (
          <div className="divide-y divide-neutral-100">
            {orders.map((order) => (
              <article key={order._id} className="p-4 sm:p-6 lg:p-7">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-xl font-semibold text-neutral-950">#{order.orderNumber}</h3>
                      <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[.14em] text-amber-800 ring-1 ring-inset ring-amber-200">Awaiting review</span>
                    </div>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-neutral-400"><Clock3 size={13} /> Order placed {stamp(order.createdAt)}</p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-[10px] font-bold uppercase tracking-[.16em] text-neutral-400">Order total</p>
                    <p className="mt-1 text-xl font-semibold text-neutral-950">{money(order.totalAmount)}</p>
                    <p className="mt-1 text-[10px] font-medium text-neutral-500">{order.paymentMethod || "—"} · {order.paymentStatus || "PENDING"}</p>
                  </div>
                </div>

                <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(260px,.8fr)]">
                  <div className="rounded-2xl border border-neutral-200/80 bg-[#fdfcf9] p-4 sm:p-5">
                    <div className="flex items-start gap-3">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-neutral-600 ring-1 ring-neutral-200"><RotateCcw size={16} /></span>
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-[.16em] text-neutral-400">Customer’s reason</p>
                        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-neutral-700">{order.returnReason || "No reason was provided."}</p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-neutral-200/80 bg-white p-4 sm:p-5">
                    <p className="text-[10px] font-bold uppercase tracking-[.16em] text-neutral-400">Customer & delivery</p>
                    <p className="mt-2 text-sm font-semibold text-neutral-900">{order.customer?.name || order.deliveryAddress?.fullName || "Customer"}</p>
                    <p className="mt-1 flex items-center gap-2 break-all text-xs text-neutral-500"><Mail size={13} className="shrink-0 text-neutral-400" />{order.customer?.email || "Email unavailable"}</p>
                    <p className="mt-1 text-xs text-neutral-500">{order.customer?.phone || order.deliveryAddress?.phone || "Phone unavailable"}</p>
                    <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-neutral-500"><MapPin size={13} className="mt-0.5 shrink-0 text-amber-700" />{[order.deliveryAddress?.address, order.deliveryAddress?.city, order.deliveryAddress?.state, order.deliveryAddress?.pincode].filter(Boolean).join(", ") || "Address unavailable"}</p>
                  </div>
                </div>

                <div className="mt-4 rounded-2xl border border-neutral-200/80 bg-white px-4 sm:px-5">
                  <div className="flex items-center justify-between gap-3 border-b border-neutral-100 py-3">
                    <p className="text-xs font-semibold text-neutral-800">Items in return</p>
                    <p className="text-[10px] text-neutral-400">{order.orderItems?.length || 0} {order.orderItems?.length === 1 ? "item" : "items"}</p>
                  </div>
                  <div className="divide-y divide-neutral-100">
                    {(order.orderItems || []).map((item, index) => {
                      const image = item.variant?.coverImage || item.variant?.images?.[0] || item.product?.coverImage || item.product?.images?.[0] || "/images/hero_banner_1.jpg";
                      return (
                        <div key={item._id || `${order._id}-${index}`} className="flex items-center gap-3 py-3">
                          <img src={image} alt={item.product?.name || "Product"} className="h-14 w-12 shrink-0 rounded-lg bg-neutral-100 object-cover" onError={(event) => { event.currentTarget.src = "/images/hero_banner_1.jpg"; }} />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-neutral-800">{item.product?.name || "Product"}</p>
                            <p className="mt-1 text-[11px] text-neutral-400">{[item.variant?.color, item.variant?.size && `Size ${item.variant.size}`, `Qty ${item.quantity}`].filter(Boolean).join(" · ")}</p>
                          </div>
                          <span className="text-xs font-semibold text-neutral-700">{money(item.totalPrice)}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {order.paymentStatus === "PAID" && order.paymentMethod !== "COD" && (
                  <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-100 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900">
                    <ShieldAlert size={15} className="mt-0.5 shrink-0" /> Approving a return restocks the items. It does not automatically refund the online payment.
                  </div>
                )}

                <div className="mt-5 flex flex-col-reverse justify-between gap-3 sm:flex-row sm:items-center">
                  <p className="text-[11px] text-neutral-400">Approvals restock the order’s items. Rejections notify the customer with your reason.</p>
                  <div className="flex flex-col-reverse gap-2 sm:flex-row">
                    <button type="button" disabled={busy === order._id} onClick={() => openDecision(order, "reject")} className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 disabled:opacity-50">
                      <XCircle size={15} /> Decline request
                    </button>
                    <button type="button" disabled={busy === order._id} onClick={() => openDecision(order, "approve")} className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-50">
                      {busy === order._id ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />} Approve & restock
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        <footer className="flex items-center justify-between border-t border-neutral-100 bg-[#fdfcf9] px-5 py-3.5 text-xs text-neutral-400">
          <span>Page <strong className="text-neutral-700">{page}</strong> of <strong className="text-neutral-700">{pages}</strong></span>
          <div className="flex gap-2">
            <button aria-label="Previous page" disabled={page <= 1 || loading} onClick={() => setPage((current) => current - 1)} className="grid h-9 w-9 place-items-center rounded-lg border border-neutral-200 bg-white text-neutral-600 transition hover:border-amber-300 disabled:opacity-35"><ArrowLeft size={15} /></button>
            <button aria-label="Next page" disabled={page >= pages || loading} onClick={() => setPage((current) => current + 1)} className="grid h-9 w-9 place-items-center rounded-lg border border-neutral-200 bg-white text-neutral-600 transition hover:border-amber-300 disabled:opacity-35"><ArrowRight size={15} /></button>
          </div>
        </footer>
      </section>

      {decision && (
        <div className="fixed inset-0 z-[100] grid place-items-center overflow-y-auto bg-neutral-950/50 px-4 py-8 backdrop-blur-[2px]" onMouseDown={(event) => { if (event.target === event.currentTarget && busy !== decision.order._id) setDecision(null); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="return-decision-title" className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[.2em] text-amber-800">Return · #{decision.order.orderNumber}</p>
                <h2 id="return-decision-title" className="mt-2 font-display text-2xl font-semibold text-neutral-900">{decision.action === "approve" ? "Approve this return?" : "Decline this return?"}</h2>
              </div>
              <button type="button" onClick={() => setDecision(null)} disabled={busy === decision.order._id} className="rounded-full p-2 text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-700 disabled:opacity-40" aria-label="Close decision dialog"><X className="h-4 w-4" /></button>
            </div>
            <p className="mt-3 text-sm leading-6 text-neutral-500">
              {decision.action === "approve"
                ? "Approving restores this order’s items to inventory. Add an optional note for the customer."
                : "The customer will be notified that this request was declined. Add a reason for the decision."}
            </p>
            {decision.action === "approve" && decision.order.paymentStatus === "PAID" && decision.order.paymentMethod !== "COD" && (
              <p className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900">The online payment is not refunded automatically by approving a return.</p>
            )}
            <form onSubmit={submitDecision} className="mt-5">
              <label htmlFor="return-decision-reason" className="text-xs font-semibold text-neutral-700">{decision.action === "approve" ? "Note (optional)" : "Reason for declining"}</label>
              <textarea
                id="return-decision-reason"
                value={decisionReason}
                onChange={(event) => { setDecisionReason(event.target.value); setDecisionError(""); }}
                maxLength={500}
                rows={4}
                placeholder={decision.action === "approve" ? "Add a note for the customer…" : "Explain why this return cannot be approved…"}
                className="mt-2 w-full resize-none rounded-2xl border border-neutral-200 px-4 py-3 text-sm text-neutral-800 outline-none transition placeholder:text-neutral-400 focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
              />
              <div className="mt-1 flex items-center justify-between text-[11px] text-neutral-400">
                {decisionError ? <span className="text-rose-600">{decisionError}</span> : <span>Up to 500 characters</span>}
                <span>{decisionReason.length}/500</span>
              </div>
              <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button type="button" onClick={() => setDecision(null)} disabled={busy === decision.order._id} className="rounded-full border border-neutral-200 px-5 py-2.5 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-50 disabled:opacity-50">Go back</button>
                <button type="submit" disabled={busy === decision.order._id} className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white transition disabled:cursor-wait disabled:opacity-60 ${decision.action === "approve" ? "bg-emerald-700 hover:bg-emerald-800" : "bg-rose-700 hover:bg-rose-800"}`}>
                  {busy === decision.order._id && <Loader2 className="h-4 w-4 animate-spin" />}
                  {decision.action === "approve" ? "Approve & restock" : "Send decline"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
