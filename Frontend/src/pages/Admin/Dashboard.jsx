import { createElement, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Boxes,
  CircleDollarSign,
  Clock3,
  FolderTree,
  PackageCheck,
  RefreshCw,
  ShieldAlert,
  ShoppingBag,
  Star,
  Users,
  Wallet,
} from "lucide-react";
import { AreaChart, BarChart, DonutChart, LineChart } from "@mantine/charts";
import { getAdminDashboardOverview } from "../../services/OrderServices";

const money = (value) => `₹${Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
const number = (value) => Number(value || 0).toLocaleString("en-IN");
const dateTime = (value) => value
  ? new Date(value).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" })
  : "—";

const STATUS_LABELS = {
  PLACED: "Placed",
  CONFIRMED: "Confirmed",
  PACKED: "Packed",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  RETURN_REQUESTED: "Return requested",
  RETURN_APPROVED: "Return approved",
  RETURN_REJECTED: "Return declined",
  RETURNED: "Returned",
};

const STATUS_COLORS = {
  PLACED: "#3b82f6",
  CONFIRMED: "#6366f1",
  PACKED: "#8b5cf6",
  SHIPPED: "#f59e0b",
  DELIVERED: "#10b981",
  CANCELLED: "#f43f5e",
  RETURN_REQUESTED: "#f97316",
  RETURN_APPROVED: "#14b8a6",
  RETURN_REJECTED: "#94a3b8",
  RETURNED: "#06b6d4",
};

function buildMonthlySeries(rows = []) {
  const values = new Map(rows.map((row) => [row._id, row]));
  const now = new Date();
  return Array.from({ length: 12 }, (_, index) => {
    const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 11 + index, 1));
    const key = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
    const record = values.get(key) || {};
    return {
      month: date.toLocaleString("en-IN", { month: "short", timeZone: "UTC" }),
      revenue: Number(record.revenue || 0),
      orders: Number(record.orders || 0),
      customers: Number(record.customers || 0),
    };
  });
}

function periodChange(current = 0, previous = 0) {
  if (!previous) return { label: current ? "New activity in the last 30 days" : "No activity in either period", positive: current > 0 };
  const change = ((current - previous) / previous) * 100;
  return {
    label: `${change > 0 ? "+" : ""}${change.toFixed(1)}% vs previous 30 days`,
    positive: change >= 0,
  };
}

function Panel({ eyebrow, title, subtitle, action, children, className = "" }) {
  return (
    <section className={`rounded-3xl border border-neutral-200/80 bg-white p-5 shadow-[0_10px_35px_rgba(30,25,15,.035)] sm:p-6 ${className}`}>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          {eyebrow && <p className="text-[10px] font-bold uppercase tracking-[.2em] text-amber-700">{eyebrow}</p>}
          <h2 className="mt-1 font-display text-xl text-neutral-900 sm:text-2xl">{title}</h2>
          {subtitle && <p className="mt-1 text-xs text-neutral-400">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function MetricCard({ label, value, note, icon, tone = "amber", href }) {
  const tones = {
    amber: "bg-amber-50 text-amber-700",
    blue: "bg-blue-50 text-blue-700",
    violet: "bg-violet-50 text-violet-700",
    green: "bg-emerald-50 text-emerald-700",
    rose: "bg-rose-50 text-rose-700",
  };
  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[.17em] text-neutral-400">{label}</p>
          <p className="mt-3 truncate text-2xl font-semibold tracking-tight text-neutral-950 sm:text-3xl">{value}</p>
        </div>
        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${tones[tone]}`}>{createElement(icon, { size: 18 })}</span>
      </div>
      <p className="mt-2 text-xs text-neutral-500">{note}</p>
    </>
  );
  const classes = "block rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-[0_8px_30px_rgba(30,25,15,.035)] transition hover:-translate-y-0.5 hover:shadow-md";
  return href ? <Link to={href} className={classes}>{content}</Link> : <article className={classes}>{content}</article>;
}

function StatusPill({ status }) {
  const tone = {
    PLACED: "bg-blue-50 text-blue-700",
    CONFIRMED: "bg-indigo-50 text-indigo-700",
    PACKED: "bg-violet-50 text-violet-700",
    SHIPPED: "bg-amber-50 text-amber-800",
    DELIVERED: "bg-emerald-50 text-emerald-700",
    CANCELLED: "bg-rose-50 text-rose-700",
    RETURN_REQUESTED: "bg-orange-50 text-orange-800",
    RETURNED: "bg-teal-50 text-teal-700",
    RETURN_REJECTED: "bg-neutral-100 text-neutral-600",
    RETURN_APPROVED: "bg-cyan-50 text-cyan-700",
  };
  return <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider ${tone[status] || "bg-neutral-100 text-neutral-600"}`}>{STATUS_LABELS[status] || status}</span>;
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let current = true;
    getAdminDashboardOverview()
      .then((result) => {
        if (!current) return;
        if (!result?.success || !result?.metrics || !Array.isArray(result.salesTrend)) {
          throw new Error(result?.message || "Dashboard data returned an unexpected response.");
        }
        setData(result);
      })
      .catch((loadError) => {
        if (current) setError(loadError?.message || "Dashboard data could not be loaded.");
      })
      .finally(() => {
        if (current) setLoading(false);
      });
    return () => { current = false; };
  }, [reloadKey]);

  const salesSeries = useMemo(() => buildMonthlySeries(data?.salesTrend), [data?.salesTrend]);
  const customerSeries = useMemo(() => buildMonthlySeries(data?.customerTrend), [data?.customerTrend]);
  const metrics = data?.metrics || {};
  const statusRows = (data?.orderStatuses || []).filter((row) => row.count > 0);
  const statusDonut = statusRows.map((row) => ({
    name: STATUS_LABELS[row.status] || row.status,
    value: row.count,
    color: STATUS_COLORS[row.status] || "#a3a3a3",
  }));
  const totalStatusOrders = statusRows.reduce((total, row) => total + row.count, 0);
  const revenueChange = periodChange(metrics.last30DaysRevenue, metrics.previous30DaysRevenue);
  const customerChange = periodChange(metrics.newCustomersLast30Days, metrics.previousNewCustomers);
  const salesHaveData = salesSeries.some((row) => row.revenue > 0 || row.orders > 0);
  const customersHaveData = customerSeries.some((row) => row.customers > 0);

  const refresh = () => {
    setLoading(true);
    setError("");
    setReloadKey((key) => key + 1);
  };

  return (
    <div className="space-y-6 pb-10 font-body sm:space-y-7">
      <header className="relative isolate overflow-hidden rounded-[28px] bg-gradient-to-br from-[#211d19] via-[#30271e] to-[#644522] p-6 text-white shadow-xl sm:p-9">
        <div className="absolute -right-16 -top-28 -z-10 h-80 w-80 rounded-full border border-amber-100/10" />
        <div className="absolute -bottom-36 left-1/3 -z-10 h-72 w-72 rounded-full bg-amber-500/10 blur-3xl" />
        <div className="relative flex flex-wrap items-end justify-between gap-5">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-100/20 bg-white/5 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.23em] text-amber-200">
              <Activity size={13} /> AUREVE · Business intelligence
            </span>
            <h1 className="mt-4 font-display text-3xl font-light tracking-tight sm:text-5xl">Store overview</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-white/65">A current view of sales, orders, customers, inventory, and your catalog.</p>
            {data?.generatedAt && <p className="mt-3 text-[11px] text-white/45">Updated {dateTime(data.generatedAt)}</p>}
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={refresh} disabled={loading} className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/10 disabled:opacity-50">
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Refresh
            </button>
            <Link to="/admin/orders" className="inline-flex items-center gap-2 rounded-full bg-amber-300 px-5 py-2.5 text-xs font-bold text-neutral-950 transition hover:bg-amber-200">
              Manage orders <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </header>

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          <span>{data ? `Some dashboard data may be out of date. ${error}` : error}</span>
          {!data && <button type="button" onClick={refresh} className="rounded-full border border-rose-300 px-4 py-2 text-xs font-bold hover:bg-rose-100">Try again</button>}
        </div>
      )}

      {loading && !data ? (
        <div className="grid min-h-72 place-items-center rounded-3xl border border-neutral-200 bg-white">
          <div className="text-center"><RefreshCw className="mx-auto animate-spin text-amber-600" /><p className="mt-3 text-sm text-neutral-500">Gathering store insights…</p></div>
        </div>
      ) : !data ? (
        <div className="rounded-3xl border border-neutral-200 bg-white p-10 text-center text-sm text-neutral-500">Dashboard insights are unavailable. Refresh to try again.</div>
      ) : (
        <>
          <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard label="Tracked sales" value={money(metrics.totalRevenue)} note="Order value · shipped and delivered · lifetime" icon={Wallet} tone="amber" />
            <MetricCard label="Total orders" value={number(metrics.totalOrders)} note={`${number(metrics.last30DaysOrders)} placed in the last 30 days · ${periodChange(metrics.last30DaysOrders, metrics.previous30DaysOrders).label}`} icon={PackageCheck} tone="blue" href="/admin/orders" />
            <MetricCard label="Customers" value={number(metrics.totalCustomers)} note={`${number(metrics.newCustomersLast30Days)} joined in the last 30 days`} icon={Users} tone="green" href="/admin/users" />
            <MetricCard label="Products" value={number(metrics.totalProducts)} note={`${number(metrics.availableProducts)} currently available`} icon={ShoppingBag} tone="violet" href="/admin/products" />
          </section>

          <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
            <div className="rounded-2xl border border-neutral-200/80 bg-white p-4"><div className="flex items-center gap-2 text-xs text-neutral-500"><CircleDollarSign size={15} className="text-amber-600" /> Sales · 30 days</div><p className="mt-2 text-lg font-semibold text-neutral-900">{money(metrics.last30DaysRevenue)}</p><p className={`mt-1 text-[11px] font-semibold ${revenueChange.positive ? "text-emerald-600" : "text-rose-600"}`}>{revenueChange.label}</p></div>
            <div className="rounded-2xl border border-neutral-200/80 bg-white p-4"><div className="flex items-center gap-2 text-xs text-neutral-500"><Clock3 size={15} className="text-blue-600" /> Needs fulfilment</div><p className="mt-2 text-lg font-semibold text-neutral-900">{number(metrics.pendingOrders)}</p><p className="mt-1 text-[11px] text-neutral-400">Placed, confirmed, or packed</p></div>
            <Link to="/admin/returns" className="rounded-2xl border border-orange-200 bg-orange-50/70 p-4 transition hover:bg-orange-50"><div className="flex items-center gap-2 text-xs text-orange-800"><RefreshCw size={15} /> Return requests</div><p className="mt-2 text-lg font-semibold text-neutral-900">{number(metrics.returnRequests)}</p><p className="mt-1 text-[11px] text-orange-700/70">Waiting for review</p></Link>
            <div className="rounded-2xl border border-neutral-200/80 bg-white p-4"><div className="flex items-center gap-2 text-xs text-neutral-500"><Boxes size={15} className="text-violet-600" /> Active inventory</div><p className="mt-2 text-lg font-semibold text-neutral-900">{number(metrics.unitsInStock)} units</p><p className="mt-1 text-[11px] text-neutral-400">Across {number(metrics.totalVariants)} variants</p></div>
            <div className="rounded-2xl border border-neutral-200/80 bg-white p-4"><div className="flex items-center gap-2 text-xs text-neutral-500"><Wallet size={15} className="text-emerald-600" /> Average order value</div><p className="mt-2 text-lg font-semibold text-neutral-900">{money(metrics.averageOrderValue)}</p><p className="mt-1 text-[11px] text-neutral-400">Shipped and delivered orders</p></div>
            <div className="rounded-2xl border border-neutral-200/80 bg-white p-4"><div className="flex items-center gap-2 text-xs text-neutral-500"><Star size={15} className="text-amber-500" /> Customer reviews</div><p className="mt-2 text-lg font-semibold text-neutral-900">{metrics.totalReviews ? Number(metrics.averageRating || 0).toFixed(1) : "—"} <span className="text-sm font-normal text-neutral-400">/ 5</span></p><p className="mt-1 text-[11px] text-neutral-400">{number(metrics.totalReviews)} ratings submitted</p></div>
          </section>

          <section className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
            <Panel eyebrow="Sales performance" title="Revenue over time" subtitle="By order date · shipped and delivered orders · last 12 months" className="min-w-0">
              {salesHaveData ? (
                <AreaChart
                  h={300}
                  data={salesSeries}
                  dataKey="month"
                  series={[{ name: "revenue", label: "Revenue", color: "amber.6" }]}
                  curveType="monotone"
                  withLegend={false}
                  withDots={false}
                  fillOpacity={0.18}
                  gridAxis="y"
                  tickLine="none"
                  valueFormatter={(value) => money(value)}
                  yAxisProps={{ tickFormatter: (value) => value >= 1000 ? `₹${Math.round(value / 1000)}k` : `₹${value}`, width: 62 }}
                  tooltipProps={{ contentStyle: { borderRadius: 12, border: "1px solid #e7e5e4" } }}
                />
              ) : <div className="grid h-[300px] place-items-center text-center text-sm text-neutral-400">Revenue history will appear once orders are shipped or delivered.</div>}
            </Panel>

            <Panel eyebrow="Order health" title="Order status mix" subtitle="All orders recorded in AUREVE">
              {totalStatusOrders ? (
                <div className="grid items-center gap-4 sm:grid-cols-[180px_1fr] 2xl:grid-cols-1 2xl:justify-items-center">
                  <DonutChart data={statusDonut} size={180} thickness={23} withTooltip chartLabel={number(totalStatusOrders)} valueFormatter={(value) => `${number(value)} orders`} />
                  <div className="w-full space-y-2">
                    {statusRows.map((row) => (
                      <div key={row.status} className="flex items-center justify-between gap-3 text-xs">
                        <span className="flex min-w-0 items-center gap-2 text-neutral-600"><span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: STATUS_COLORS[row.status] || "#a3a3a3" }} /><span className="truncate">{STATUS_LABELS[row.status] || row.status}</span></span>
                        <strong className="text-neutral-900">{number(row.count)}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              ) : <div className="grid h-[240px] place-items-center text-sm text-neutral-400">Order status analytics will appear after the first order.</div>}
            </Panel>
          </section>

          <section className="grid gap-5 xl:grid-cols-2">
            <Panel eyebrow="What customers buy" title="Top selling products" subtitle="Ranked by units sold · shipped and delivered orders" action={<Link to="/admin/products" className="text-xs font-semibold text-amber-800 hover:text-amber-900">Products <ArrowRight size={13} className="ml-1 inline" /></Link>}>
              {data.topProducts?.length ? (
                <>
                  <BarChart
                    h={250}
                    data={data.topProducts.map((item) => ({ ...item, name: item.name?.length > 24 ? `${item.name.slice(0, 22)}…` : item.name }))}
                    dataKey="name"
                    series={[{ name: "units", label: "Units sold", color: "amber.6" }]}
                    orientation="vertical"
                    gridAxis="x"
                    tickLine="none"
                    withLegend={false}
                    valueFormatter={(value) => `${number(value)} units`}
                    yAxisProps={{ width: 128 }}
                  />
                  <div className="mt-3 divide-y divide-neutral-100">
                    {data.topProducts.map((product, index) => (
                      <div key={product.productId || product.name} className="flex items-center gap-3 py-2.5 first:pt-1 last:pb-0">
                        <span className="w-5 text-xs font-bold text-neutral-300">{String(index + 1).padStart(2, "0")}</span>
                        <img src={product.image || "/images/hero_banner_1.jpg"} alt="" onError={(event) => { event.currentTarget.src = "/images/hero_banner_1.jpg"; }} className="h-11 w-9 rounded-md bg-neutral-100 object-cover" />
                        <div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold text-neutral-800">{product.name}</p><p className="mt-0.5 truncate text-[10px] text-neutral-400">{product.category} · {number(product.units)} sold</p></div>
                        <span className="shrink-0 text-xs font-semibold text-neutral-800">{money(product.revenue)}</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : <div className="grid h-[280px] place-items-center text-sm text-neutral-400">Product rankings will appear after fulfilled sales.</div>}
            </Panel>

            <Panel eyebrow="Catalog composition" title="Products by category" subtitle={`${number(metrics.totalCategories)} categories · ${number(metrics.activeCategories)} active`} action={<Link to="/admin/categories" className="text-xs font-semibold text-amber-800 hover:text-amber-900">Categories <ArrowRight size={13} className="ml-1 inline" /></Link>}>
              {data.categoryDistribution?.length ? (
                <div className="grid items-center gap-3 sm:grid-cols-[200px_1fr]">
                  <DonutChart
                    data={data.categoryDistribution.map((item, index) => ({ name: item.name, value: item.products, color: ["#b8874b", "#475569", "#0f766e", "#7c3aed", "#db2777", "#0284c7", "#65a30d", "#ea580c"][index % 8] }))}
                    size={195}
                    thickness={24}
                    withTooltip
                    chartLabel={number(metrics.totalProducts)}
                    valueFormatter={(value) => `${number(value)} products`}
                  />
                  <div className="space-y-2.5">
                    {data.categoryDistribution.map((item, index) => (
                      <div key={item.name} className="flex items-center justify-between gap-3 text-xs">
                        <span className="flex min-w-0 items-center gap-2 text-neutral-600"><span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: ["#b8874b", "#475569", "#0f766e", "#7c3aed", "#db2777", "#0284c7", "#65a30d", "#ea580c"][index % 8] }} /><span className="truncate">{item.name}</span></span>
                        <span className="shrink-0 font-semibold text-neutral-900">{number(item.products)} <span className="font-normal text-neutral-400">· {number(item.available)} available</span></span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : <div className="grid h-[240px] place-items-center text-sm text-neutral-400">Add products to categories to see catalog distribution.</div>}
            </Panel>
          </section>

          <section className="grid gap-5 xl:grid-cols-2">
            <Panel eyebrow="Customer growth" title="New customers" subtitle={`New registrations by month · ${customerChange.label}`} action={<Link to="/admin/users" className="text-xs font-semibold text-amber-800 hover:text-amber-900">Customers <ArrowRight size={13} className="ml-1 inline" /></Link>}>
              {customersHaveData ? (
                <LineChart
                  h={260}
                  data={customerSeries}
                  dataKey="month"
                  series={[{ name: "customers", label: "New customers", color: "teal.6" }]}
                  curveType="monotone"
                  withLegend={false}
                  withDots
                  gridAxis="y"
                  tickLine="none"
                  valueFormatter={(value) => `${number(value)} customers`}
                  yAxisProps={{ allowDecimals: false, width: 42 }}
                />
              ) : <div className="grid h-[260px] place-items-center text-sm text-neutral-400">Customer registrations will appear as people join.</div>}
            </Panel>

            <Panel eyebrow="Inventory watch" title="Stock needing attention" subtitle={`${number(metrics.lowStockVariants)} low stock · ${number(metrics.outOfStockVariants)} out of stock`} action={<Link to="/admin/products" className="text-xs font-semibold text-amber-800 hover:text-amber-900">Manage stock <ArrowRight size={13} className="ml-1 inline" /></Link>}>
              {data.lowStockVariants?.length ? (
                <div className="divide-y divide-neutral-100">
                  {data.lowStockVariants.map((variant) => (
                    <div key={variant._id} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-neutral-800">{variant.product?.name || "Product removed"}</p>
                        <p className="mt-1 text-xs text-neutral-400">{variant.color} · Size {variant.size} · SKU {variant.sku}</p>
                      </div>
                      <span className={`shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-bold ${variant.currentStock === 0 ? "bg-rose-50 text-rose-700" : "bg-amber-50 text-amber-800"}`}>
                        {variant.currentStock === 0 ? "Out of stock" : `${number(variant.currentStock)} left`}
                      </span>
                    </div>
                  ))}
                </div>
              ) : <div className="grid min-h-40 place-items-center text-center text-sm text-neutral-400"><span><ShieldAlert className="mx-auto mb-2 text-emerald-500" size={20} />{metrics.totalVariants ? "No urgent stock alerts. Active variants have more than five units." : "Add product variants to start tracking inventory."}</span></div>}
            </Panel>
          </section>

          <Panel eyebrow="Latest activity" title="Recent orders" subtitle="Most recently placed orders" action={<Link to="/admin/orders" className="text-xs font-semibold text-amber-800 hover:text-amber-900">All orders <ArrowRight size={13} className="ml-1 inline" /></Link>}>
            {data.recentOrders?.length ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-left">
                  <thead><tr className="border-b border-neutral-100 text-[10px] uppercase tracking-[.16em] text-neutral-400"><th className="pb-3 pr-4 font-semibold">Order</th><th className="pb-3 pr-4 font-semibold">Customer</th><th className="pb-3 pr-4 font-semibold">Items</th><th className="pb-3 pr-4 font-semibold">Status</th><th className="pb-3 pr-4 font-semibold">Payment</th><th className="pb-3 text-right font-semibold">Total</th></tr></thead>
                  <tbody>
                    {data.recentOrders.map((order) => (
                      <tr key={order._id} className="border-b border-neutral-50 last:border-0">
                        <td className="py-3.5 pr-4"><Link to={`/admin/orders`} className="text-sm font-semibold text-neutral-900 hover:text-amber-800">{order.orderNumber || `#${String(order._id).slice(-7)}`}</Link><p className="mt-1 text-[10px] text-neutral-400">{dateTime(order.createdAt)}</p></td>
                        <td className="py-3.5 pr-4"><p className="max-w-40 truncate text-sm font-medium text-neutral-700">{order.customer?.name || "Customer"}</p><p className="max-w-40 truncate text-[10px] text-neutral-400">{order.customer?.email || "—"}</p></td>
                        <td className="py-3.5 pr-4 text-sm text-neutral-600">{number(order.itemCount)}</td>
                        <td className="py-3.5 pr-4"><StatusPill status={order.status} /></td>
                        <td className="py-3.5 pr-4"><span className={`text-xs font-semibold ${order.paymentStatus === "PAID" ? "text-emerald-700" : order.paymentStatus === "REFUNDED" ? "text-violet-700" : "text-neutral-500"}`}>{String(order.paymentStatus || "PENDING").toLowerCase()}</span></td>
                        <td className="py-3.5 text-right text-sm font-semibold text-neutral-900">{money(order.totalAmount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <div className="grid h-36 place-items-center text-sm text-neutral-400">No orders have been placed yet.</div>}
          </Panel>

          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Link to="/admin/categories" className="flex items-center justify-between rounded-2xl border border-neutral-200 bg-white p-4 transition hover:border-amber-300"><span className="flex items-center gap-3 text-sm font-semibold text-neutral-700"><FolderTree size={18} className="text-amber-700" /> Categories</span><span className="text-sm font-bold text-neutral-950">{number(metrics.totalCategories)} <ArrowRight size={14} className="ml-1 inline text-neutral-400" /></span></Link>
            <Link to="/admin/products" className="flex items-center justify-between rounded-2xl border border-neutral-200 bg-white p-4 transition hover:border-amber-300"><span className="flex items-center gap-3 text-sm font-semibold text-neutral-700"><Boxes size={18} className="text-amber-700" /> Potential stock value</span><span className="text-sm font-bold text-neutral-950">{money(metrics.stockValue)} <ArrowRight size={14} className="ml-1 inline text-neutral-400" /></span></Link>
            <Link to="/admin/orders" className="flex items-center justify-between rounded-2xl border border-neutral-200 bg-white p-4 transition hover:border-amber-300"><span className="flex items-center gap-3 text-sm font-semibold text-neutral-700"><ArrowUpRight size={18} className="text-amber-700" /> Delivered orders</span><span className="text-sm font-bold text-neutral-950">{number(metrics.deliveredOrders)} <ArrowRight size={14} className="ml-1 inline text-neutral-400" /></span></Link>
            <Link to="/admin/products" className="flex items-center justify-between rounded-2xl border border-neutral-200 bg-white p-4 transition hover:border-amber-300"><span className="flex items-center gap-3 text-sm font-semibold text-neutral-700"><Boxes size={18} className="text-amber-700" /> Inventory variants</span><span className="text-sm font-bold text-neutral-950">{number(metrics.totalVariants)} <ArrowRight size={14} className="ml-1 inline text-neutral-400" /></span></Link>
          </section>
        </>
      )}
    </div>
  );
}
