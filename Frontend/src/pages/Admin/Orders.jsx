import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock3,
  Eye,
  Loader2,
  MapPin,
  PackageCheck,
  RefreshCw,
  Search,
  Truck,
  X,
  XCircle,
} from "lucide-react";
import {
  approveReturn,
  getOrders,
  getOrderSummary,
  rejectReturn,
  updateOrderStatus,
} from "../../services/OrderServices";
import { toast } from "react-hot-toast";

const statusStyles = {
  PLACED: "bg-blue-50 text-blue-700 ring-blue-600/15",
  CONFIRMED: "bg-indigo-50 text-indigo-700 ring-indigo-600/15",
  PACKED: "bg-violet-50 text-violet-700 ring-violet-600/15",
  SHIPPED: "bg-amber-50 text-amber-800 ring-amber-600/15",
  DELIVERED: "bg-emerald-50 text-emerald-700 ring-emerald-600/15",
  CANCELLED: "bg-rose-50 text-rose-700 ring-rose-600/15",
  RETURN_REQUESTED: "bg-orange-50 text-orange-800 ring-orange-600/15",
  RETURN_REJECTED: "bg-neutral-100 text-neutral-600 ring-neutral-500/15",
  RETURNED: "bg-teal-50 text-teal-700 ring-teal-600/15",
};

const nextStatuses = {
  PLACED: ["CONFIRMED", "PACKED", "SHIPPED", "DELIVERED", "CANCELLED"],
  CONFIRMED: ["PACKED", "SHIPPED", "DELIVERED", "CANCELLED"],
  PACKED: ["SHIPPED", "DELIVERED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
};

const statuses = ["PLACED", "CONFIRMED", "PACKED", "SHIPPED", "DELIVERED", "CANCELLED", "RETURN_REQUESTED", "RETURN_REJECTED", "RETURNED"];
const money = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;
const stamp = (value) => value
  ? new Date(value).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
  : "—";

function StatusBadge({ status }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[.12em] ring-1 ring-inset ${statusStyles[status] || statusStyles.PLACED}`}>
      {String(status || "PLACED").replaceAll("_", " ")}
    </span>
  );
}

function Metric({ label, value, note, icon: Icon, accent = "amber" }) {
  const tones = {
    amber: "bg-amber-50 text-amber-700",
    blue: "bg-blue-50 text-blue-700",
    violet: "bg-violet-50 text-violet-700",
    green: "bg-emerald-50 text-emerald-700",
  };
  return (
    <div className="rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-[0_8px_30px_rgba(30,25,15,.035)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[.19em] text-neutral-400">{label}</p>
          <p className="mt-3 text-2xl font-semibold tracking-tight text-neutral-900">{value ?? "—"}</p>
          <p className="mt-1 text-xs text-neutral-400">{note}</p>
        </div>
        <span className={`grid h-10 w-10 place-items-center rounded-xl ${tones[accent]}`}><Icon size={18} /></span>
      </div>
    </div>
  );
}

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [summary, setSummary] = useState({});
  const [filter, setFilter] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [selected, setSelected] = useState(null);
  const [loadError, setLoadError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const list = await getOrders({ page, limit: 10, status: filter, search });
      if (list?.success === false) throw new Error(list.message || "Could not load orders.");
      setOrders(list?.orders || []);
      setPages(list?.totalPages || 1);
    } catch (error) {
      const message = error?.message || "Could not load orders from the database.";
      setOrders([]);
      setPages(1);
      setLoadError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }

    try {
      const stats = await getOrderSummary();
      setSummary(stats?.summary || {});
    } catch (error) {
      // Keep the order table usable when the optional summary endpoint is unavailable.
      console.error("Could not load order summary:", error?.message || error);
    }
  }, [page, filter, search]);

  useEffect(() => { load(); }, [load]);

  const changeStatus = async (order, status) => {
    if (status === order.status) return;
    setBusy(order._id);
    try {
      const result = await updateOrderStatus(order._id, status);
      if (!result?.success) throw new Error(result?.message || "Could not update status.");
      const updatedStatus = result.order?.status || status;
      setOrders((rows) => rows.map((row) => row._id === order._id ? { ...row, status: updatedStatus, isStockDeducted: result.order?.isStockDeducted ?? row.isStockDeducted } : row));
      setSelected((row) => row?._id === order._id ? { ...row, status: updatedStatus, isStockDeducted: result.order?.isStockDeducted ?? row.isStockDeducted } : row);
      toast.success("Order status updated.");
      await load();
    } catch (error) {
      toast.error(error?.message || "Could not update status.");
    } finally {
      setBusy("");
    }
  };

  const reviewReturn = async (order, action) => {
    setBusy(order._id);
    try {
      const result = action === "approve"
        ? await approveReturn(order._id)
        : await rejectReturn(order._id);
      if (!result?.success) throw new Error(result?.message || "Could not update the return.");
      const updatedOrder = result.order || { ...order, status: action === "approve" ? "RETURNED" : "RETURN_REJECTED" };
      setOrders((rows) => rows.map((row) => row._id === order._id ? { ...row, ...updatedOrder } : row));
      setSelected((row) => row?._id === order._id ? { ...row, ...updatedOrder } : row);
      toast.success(action === "approve" ? "Return approved and stock restocked." : "Return request rejected.");
      load();
    } catch (error) {
      toast.error(error?.message || "Could not review the return.");
    } finally {
      setBusy("");
    }
  };

  const selectFilter = (value) => { setFilter(value); setPage(1); };
  const setSearchQuery = (value) => { setSearch(value); setPage(1); };

  return (
    <div className="space-y-7 pb-10 font-body">
      <header className="relative isolate overflow-hidden rounded-[28px] bg-neutral-950 px-6 py-8 text-white shadow-xl sm:px-9 sm:py-10">
        <div className="absolute -right-8 -top-28 -z-10 h-80 w-80 rounded-full bg-amber-500/20 blur-3xl" />
        <div className="absolute -bottom-40 left-1/3 -z-10 h-72 w-72 rounded-full bg-orange-800/20 blur-3xl" />
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[.28em] text-amber-300">Aureve · Order atelier</p>
            <h1 className="mt-3 font-display text-4xl font-medium tracking-tight sm:text-5xl">Orders</h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-white/60">A clear view of every purchase, from checkout through delivery and returns.</p>
          </div>
          <button onClick={load} disabled={loading} className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/10 disabled:opacity-50">
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Refresh records
          </button>
        </div>
      </header>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="All orders" value={summary.totalOrders} note="Orders recorded" icon={PackageCheck} accent="amber" />
        <Metric label="Awaiting review" value={summary.placedOrders} note="Newly placed orders" icon={Clock3} accent="blue" />
        <Metric label="On the way" value={summary.shippedOrders} note="Currently shipped" icon={Truck} accent="violet" />
        <Metric label="Revenue tracked" value={money(summary.totalRevenue)} note="Shipped and delivered" icon={CheckCircle2} accent="green" />
      </section>

      <section className="overflow-hidden rounded-[26px] border border-neutral-200/80 bg-white shadow-[0_12px_40px_rgba(30,25,15,.045)]">
        <div className="border-b border-neutral-100 p-4 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input value={search} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search order number, customer, email or phone" className="w-full rounded-xl border border-neutral-200 bg-neutral-50/70 py-3 pl-10 pr-4 text-sm outline-none transition placeholder:text-neutral-400 focus:border-amber-400 focus:bg-white focus:ring-4 focus:ring-amber-500/10" />
            </div>
            <select value={filter} onChange={(event) => selectFilter(event.target.value)} className="rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm text-neutral-700 outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-500/10">
              <option value="">Every status</option>
              {statuses.map((status) => <option key={status} value={status}>{status.replaceAll("_", " ")}</option>)}
            </select>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {["", "PLACED", "SHIPPED", "RETURN_REQUESTED"].map((status) => (
              <button key={status || "all"} onClick={() => selectFilter(status)} className={`rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.12em] transition ${filter === status ? "bg-neutral-950 text-white" : "bg-neutral-100 text-neutral-500 hover:bg-neutral-200"}`}>
                {status ? status.replaceAll("_", " ") : "All orders"}
              </button>
            ))}
          </div>
        </div>

        {loadError && <div className="m-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"><span>{loadError}</span><button onClick={load} className="rounded-full bg-rose-700 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-800">Retry</button></div>}

        {loading ? (
          <div className="grid min-h-64 place-items-center"><Loader2 className="animate-spin text-amber-600" /></div>
        ) : orders.length === 0 ? (
          <div className="px-6 py-20 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-amber-50 text-amber-700"><PackageCheck size={24} /></span>
            <h2 className="mt-4 text-base font-semibold text-neutral-800">{loadError ? "Orders are unavailable" : "No matching orders"}</h2>
            <p className="mt-1 text-sm text-neutral-400">{loadError ? "Check the database connection and try again." : "Try another search or status filter."}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead className="bg-[#faf9f6] text-[9px] font-bold uppercase tracking-[.17em] text-neutral-400"><tr>{["Order / date", "Customer", "Items", "Total", "Payment", "Fulfilment", ""].map((label) => <th key={label} className="px-5 py-4">{label}</th>)}</tr></thead>
              <tbody className="divide-y divide-neutral-100">
                {orders.map((order) => (
                  <tr key={order._id} className="group transition hover:bg-[#fdfbf7]">
                    <td className="px-5 py-4"><p className="text-sm font-semibold text-neutral-900">#{order.orderNumber}</p><p className="mt-1 text-[11px] text-neutral-400">{stamp(order.createdAt)}</p></td>
                    <td className="px-5 py-4"><p className="text-sm font-medium text-neutral-800">{order.customer?.name || order.deliveryAddress?.fullName || "Customer"}</p><p className="mt-1 text-[11px] text-neutral-400">{order.customer?.email || order.customer?.phone || order.deliveryAddress?.phone}</p></td>
                    <td className="px-5 py-4"><span className="text-sm text-neutral-700">{order.orderItems?.length || 0}</span><span className="ml-1 text-xs text-neutral-400">items</span></td>
                    <td className="px-5 py-4 text-sm font-semibold text-neutral-900">{money(order.totalAmount)}</td>
                    <td className="px-5 py-4"><p className="text-xs font-semibold text-neutral-700">{String(order.paymentMethod || "—").replaceAll("_", " ")}</p><p className={`mt-1 text-[10px] font-bold uppercase tracking-wider ${order.paymentStatus === "PAID" ? "text-emerald-600" : "text-neutral-400"}`}>{order.paymentStatus || "Pending"}</p></td>
                    <td className="px-5 py-4"><div className="flex flex-col items-start gap-2"><StatusBadge status={order.status} /><select aria-label={`Update status for order ${order.orderNumber}`} disabled={busy === order._id || !(nextStatuses[order.status]?.length)} value={order.status} onChange={(event) => changeStatus(order, event.target.value)} className="max-w-40 rounded-lg border border-neutral-200 bg-white px-2 py-1.5 text-[10px] text-neutral-600 disabled:bg-neutral-50 disabled:text-neutral-400">{[order.status, ...(nextStatuses[order.status] || [])].map((status) => <option key={status} value={status}>{status.replaceAll("_", " ")}</option>)}</select></div></td>
                    <td className="px-5 py-4 text-right"><button onClick={() => setSelected(order)} className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 px-3 py-2 text-xs font-semibold text-neutral-600 transition hover:border-amber-300 hover:bg-amber-50 hover:text-amber-800"><Eye size={14} /> View</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <footer className="flex items-center justify-between border-t border-neutral-100 bg-[#fdfcf9] px-5 py-3.5 text-xs text-neutral-400">
          <span>Page <strong className="text-neutral-700">{page}</strong> of <strong className="text-neutral-700">{pages}</strong></span>
          <div className="flex gap-2"><button aria-label="Previous page" disabled={page <= 1 || loading} onClick={() => setPage((current) => current - 1)} className="grid h-9 w-9 place-items-center rounded-lg border border-neutral-200 bg-white text-neutral-600 transition hover:border-amber-300 disabled:opacity-35"><ArrowLeft size={15} /></button><button aria-label="Next page" disabled={page >= pages || loading} onClick={() => setPage((current) => current + 1)} className="grid h-9 w-9 place-items-center rounded-lg border border-neutral-200 bg-white text-neutral-600 transition hover:border-amber-300 disabled:opacity-35"><ArrowRight size={15} /></button></div>
        </footer>
      </section>

      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end bg-neutral-950/45 backdrop-blur-[2px]" onClick={() => setSelected(null)}>
          <aside className="h-full w-full max-w-xl overflow-y-auto bg-[#faf9f6] p-5 shadow-2xl sm:p-7" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-start justify-between border-b border-neutral-200 pb-5">
              <div><p className="text-[10px] font-bold uppercase tracking-[.2em] text-amber-700">Order dossier</p><h2 className="mt-1 font-display text-3xl text-neutral-950">#{selected.orderNumber}</h2><p className="mt-1 text-xs text-neutral-400">Placed {stamp(selected.createdAt)}</p></div>
              <button aria-label="Close order details" onClick={() => setSelected(null)} className="grid h-9 w-9 place-items-center rounded-full border border-neutral-200 bg-white text-neutral-500 hover:text-neutral-900"><X size={17} /></button>
            </div>

            <div className="mt-5 rounded-2xl border border-neutral-200/70 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3"><h3 className="text-sm font-semibold text-neutral-900">Customer & delivery</h3><StatusBadge status={selected.status} /></div>
              <p className="mt-4 text-sm font-semibold text-neutral-800">{selected.customer?.name || selected.deliveryAddress?.fullName || "Customer"}</p>
              <p className="mt-1 text-xs text-neutral-400">{[selected.customer?.email, selected.customer?.phone || selected.deliveryAddress?.phone].filter(Boolean).join(" · ") || "Contact details unavailable"}</p>
              <p className="mt-4 flex gap-2 text-xs leading-5 text-neutral-500"><MapPin className="mt-0.5 shrink-0 text-amber-700" size={15} />{[selected.deliveryAddress?.address, selected.deliveryAddress?.city, selected.deliveryAddress?.state, selected.deliveryAddress?.pincode].filter(Boolean).join(", ") || "Delivery address unavailable"}</p>
            </div>

            <div className="mt-4 rounded-2xl border border-neutral-200/70 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between"><h3 className="text-sm font-semibold text-neutral-900">Items ordered</h3><span className="text-[10px] uppercase tracking-wider text-neutral-400">{selected.orderItems?.length || 0} items</span></div>
              <div className="mt-3 divide-y divide-neutral-100">{(selected.orderItems || []).map((item) => <div key={item._id} className="flex items-center gap-3 py-3"><img className="h-16 w-14 rounded-lg bg-neutral-100 object-cover" src={item.variant?.coverImage || item.variant?.images?.[0] || item.product?.coverImage || item.product?.images?.[0] || "/images/hero_banner_1.jpg"} alt={item.product?.name || "Product"} onError={(event) => { event.currentTarget.src = "/images/hero_banner_1.jpg"; }} /><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-neutral-800">{item.product?.name || "Product"}</p><p className="mt-1 text-[11px] text-neutral-400">{[item.variant?.color, item.variant?.size && `Size ${item.variant.size}`, `Qty ${item.quantity}`].filter(Boolean).join(" · ")}</p></div><span className="text-sm font-semibold text-neutral-800">{money(item.totalPrice)}</span></div>)}</div>
              <div className="mt-3 space-y-2 border-t border-neutral-100 pt-4 text-xs text-neutral-500"><p className="flex justify-between"><span>Subtotal</span><span>{money(selected.subTotal)}</span></p><p className="flex justify-between"><span>Delivery</span><span>{money(selected.deliveryCharges)}</span></p><p className="flex justify-between border-t border-neutral-100 pt-3 text-sm font-bold text-neutral-900"><span>Order total</span><span>{money(selected.totalAmount)}</span></p><p className="pt-1">Payment: <span className="font-medium text-neutral-700">{selected.paymentMethod} · {selected.paymentStatus}</span></p></div>
            </div>

            <div className="mt-4 rounded-2xl border border-neutral-200/70 bg-white p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-neutral-900">Fulfilment controls</h3>
              <p className="mt-1 text-xs leading-5 text-neutral-400">Each status change records fulfillment in order and updates stock where required.</p>
              <select value={selected.status} disabled={busy === selected._id || !(nextStatuses[selected.status]?.length)} onChange={(event) => changeStatus(selected, event.target.value)} className="mt-4 w-full rounded-xl border border-neutral-200 bg-white p-3 text-sm text-neutral-700 disabled:bg-neutral-50">{[selected.status, ...(nextStatuses[selected.status] || [])].map((status) => <option key={status} value={status}>{status.replaceAll("_", " ")}</option>)}</select>
              {selected.status === "RETURN_REQUESTED" && <div className="mt-4 grid grid-cols-2 gap-2"><button disabled={busy === selected._id} onClick={() => reviewReturn(selected, "approve")} className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-3 py-3 text-xs font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-50"><Check size={15} /> Approve & restock</button><button disabled={busy === selected._id} onClick={() => reviewReturn(selected, "reject")} className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-3 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"><XCircle size={15} /> Reject return</button></div>}
              {busy === selected._id && <p className="mt-3 flex items-center gap-2 text-xs text-neutral-400"><Loader2 size={13} className="animate-spin" /> Saving order changes…</p>}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
