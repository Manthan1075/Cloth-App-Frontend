import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Boxes,
  FolderTree,
  Loader2,
  PackageCheck,
  ShoppingBag,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { getOrderSummary, getMonthlySales } from "../../services/OrderServices";
import { getProducts } from "../../services/ProductServices";
import { getCategories } from "../../services/CategoryServices";
import { getAllUsers } from "../../services/UserServices";

const months = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const money = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;

export default function Dashboard() {
  const [data, setData] = useState({
    summary: {},
    sales: [],
    products: 0,
    categories: 0,
    users: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;

    Promise.all([
      getOrderSummary(),
      getMonthlySales(),
      getProducts({ page: 1, limit: 1 }),
      getCategories({ page: 1, limit: 1 }),
      getAllUsers({ page: 1, limit: 1, role: "customer" }),
    ])
      .then(([orders, monthly, products, categories, users]) => {
        if (!active) return;
        if (
          !orders?.summary ||
          typeof orders.summary.totalRevenue !== "number" ||
          typeof orders.summary.totalOrders !== "number" ||
          typeof orders.summary.placedOrders !== "number" ||
          !Array.isArray(monthly?.sales) ||
          typeof products?.totalProducts !== "number" ||
          typeof categories?.totalCategories !== "number" ||
          typeof users?.totalUsers !== "number"
        ) {
          throw new Error("Dashboard data returned an unexpected response.");
        }

        setData({
          summary: orders.summary,
          sales: months.map((month, i) => {
            const row = monthly.sales.find(
              (entry) => entry._id?.month === i + 1,
            );
            return {
              month,
              revenue: row?.sales || 0,
              orders: row?.orders || 0,
            };
          }),
          products: products.totalProducts,
          categories: categories.totalCategories,
          users: users.totalUsers,
        });
      })
      .catch((e) => {
        if (active)
          setError(e?.message || "Dashboard data could not be loaded.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reload]);

  const s = data.summary;
  const cards = [
    {
      title: "Total earnings",
      value: money(s.totalRevenue),
      note: "Shipped & delivered orders",
      icon: <Wallet size={18} />,
    },
    {
      title: "Total orders",
      value: s.totalOrders ?? 0,
      note: `${s.placedOrders || 0} awaiting fulfilment`,
      icon: <PackageCheck size={18} />,
    },
    {
      title: "Products",
      value: data.products,
      note: "In your catalog",
      icon: <ShoppingBag size={18} />,
    },
    {
      title: "Customers",
      value: data.users,
      note: "Registered accounts",
      icon: <Users size={18} />,
    },
  ];

  return (
    <div className="space-y-7 font-body">
      <header className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#211d19] via-[#30271e] to-[#5b4025] p-7 text-white shadow-xl sm:p-10">
        <div className="absolute -right-14 -top-28 h-80 w-80 rounded-full border border-amber-200/10" />
        <div className="relative flex flex-wrap items-end justify-between gap-6">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-200/20 bg-white/5 px-3 py-1.5 text-[10px] uppercase tracking-[.24em] text-amber-200">
              <Sparkles size={13} /> Aureve overview
            </span>
            <h1 className="mt-5 font-display text-4xl font-light sm:text-5xl">
              Store overview
            </h1>
            <p className="mt-3 max-w-lg text-sm leading-6 text-white/65">
              Live insight into your orders, earnings, customers, and
              collection.
            </p>
          </div>
          <Link
            to="/admin/orders"
            className="inline-flex items-center gap-2 rounded-full bg-amber-300 px-5 py-3 text-sm font-semibold text-neutral-950 hover:bg-amber-200"
          >
            View orders <ArrowUpRight size={16} />
          </Link>
        </div>
      </header>

      {error ? (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setError("");
              setReload((attempt) => attempt + 1);
            }}
            className="rounded-full border border-rose-300 px-4 py-2 font-semibold hover:bg-rose-100"
          >
            Try again
          </button>
        </div>
      ) : loading ? (
        <div className="grid min-h-48 place-items-center">
          <Loader2 className="animate-spin text-amber-600" />
        </div>
      ) : (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map(({ title, value, note, icon }, i) => (
              <article
                key={title}
                className="rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium uppercase tracking-[.16em] text-neutral-500">
                    {title}
                  </p>
                  <span
                    className={`grid h-10 w-10 place-items-center rounded-xl ${
                      [
                        "bg-amber-50 text-amber-700",
                        "bg-violet-50 text-violet-700",
                        "bg-blue-50 text-blue-700",
                        "bg-emerald-50 text-emerald-700",
                      ][i]
                    }`}
                  >
                    {icon}
                  </span>
                </div>
                <p className="mt-5 text-3xl font-semibold tracking-tight text-neutral-900">
                  {value}
                </p>
                <p className="mt-1 text-xs text-neutral-500">{note}</p>
              </article>
            ))}
          </section>

          <section className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
            <article className="rounded-3xl border border-neutral-200/80 bg-white p-5 sm:p-7">
              <div className="mb-6 flex items-end justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-[.22em] text-amber-700">
                    Store performance
                  </p>
                  <h2 className="mt-1 font-display text-2xl">
                    Monthly earnings
                  </h2>
                </div>
                <span className="text-xs text-neutral-400">
                  {new Date().getFullYear()} · delivered orders
                </span>
              </div>
              <div className="h-[280px]">
                {data.sales.some((x) => x.revenue > 0) ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data.sales}>
                      <defs>
                        <linearGradient
                          id="aureveRevenue"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#b8874b"
                            stopOpacity={0.28}
                          />
                          <stop
                            offset="100%"
                            stopColor="#b8874b"
                            stopOpacity={0.02}
                          />
                        </linearGradient>
                      </defs>
                      <CartesianGrid stroke="#eeeae4" vertical={false} />
                      <XAxis
                        dataKey="month"
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(v) =>
                          v >= 1000 ? `₹${Math.round(v / 1000)}k` : `₹${v}`
                        }
                      />
                      <Tooltip formatter={(v) => [money(v), "Earnings"]} />
                      <Area
                        type="monotone"
                        dataKey="revenue"
                        stroke="#a7793d"
                        strokeWidth={3}
                        fill="url(#aureveRevenue)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="grid h-full place-items-center text-sm text-neutral-400">
                    Monthly earnings will appear as orders are delivered.
                  </div>
                )}
              </div>
            </article>

            <article className="rounded-3xl border border-neutral-200/80 bg-white p-5 sm:p-7">
              <p className="text-[10px] uppercase tracking-[.22em] text-amber-700">
                Your catalog
              </p>
              <h2 className="mt-1 font-display text-2xl">Store at a glance</h2>
              <div className="mt-6 space-y-3">
                {[
                  {
                    name: "Products",
                    value: data.products,
                    icon: <Boxes size={17} className="text-amber-700" />,
                  },
                  {
                    name: "Categories",
                    value: data.categories,
                    icon: <FolderTree size={17} className="text-amber-700" />,
                  },
                  {
                    name: "Customers",
                    value: data.users,
                    icon: <Users size={17} className="text-amber-700" />,
                  },
                ].map(({ name, value, icon }) => (
                  <div
                    key={name}
                    className="flex items-center justify-between rounded-2xl bg-neutral-50 p-4"
                  >
                    <span className="flex items-center gap-3 text-sm text-neutral-600">
                      {icon}
                      {name}
                    </span>
                    <strong>{value}</strong>
                  </div>
                ))}
              </div>
              <Link
                to="/admin/products"
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-amber-800"
              >
                Manage catalog <ArrowUpRight size={15} />
              </Link>
            </article>
          </section>
        </>
      )}
    </div>
  );
}
