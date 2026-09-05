import React from "react";
import { Link } from "react-router-dom";
import { 
  ShoppingBag, 
  PackageCheck, 
  Users, 
  FolderPlus, 
  TrendingUp, 
  ArrowUpRight, 
  DollarSign, 
  Sparkles 
} from "lucide-react";

function Dashboard() {
  const stats = [
    { title: "Total Sales", value: "₹1,24,500", icon: DollarSign, change: "+12%", isPositive: true },
    { title: "Total Orders", value: "148", icon: PackageCheck, change: "+8%", isPositive: true },
    { title: "Total Products", value: "84", icon: ShoppingBag, change: "+4", isPositive: true },
    { title: "Total Customers", value: "320", icon: Users, change: "+18%", isPositive: true },
  ];

  return (
    <div className="space-y-8 font-body">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-neutral-950 via-neutral-900 to-amber-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 relative overflow-hidden">
        <div className="space-y-2 z-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-semibold uppercase tracking-wider border border-amber-500/30">
            <Sparkles className="w-3.5 h-3.5" /> Overview
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Welcome to ClothShop Admin
          </h1>
          <p className="text-neutral-400 text-xs sm:text-sm max-w-lg">
            Manage your apparel catalog, monitor customer orders, and track store performance.
          </p>
        </div>

        <Link
          to="/admin/categories/new"
          className="z-10 inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-amber-500 text-neutral-950 hover:bg-amber-400 text-xs font-bold shadow-lg transition-all active:scale-98 shrink-0"
        >
          <FolderPlus className="w-4 h-4" />
          <span>Add New Category</span>
        </Link>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((stat, i) => {
          const IconComp = stat.icon;
          return (
            <div
              key={i}
              className="bg-white rounded-2xl border border-neutral-200/80 p-5 shadow-xs hover:border-amber-300 transition-all duration-200 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">
                  {stat.title}
                </span>
                <div className="p-2.5 rounded-xl bg-amber-50 text-amber-700 border border-amber-200/60">
                  <IconComp className="w-4 h-4" />
                </div>
              </div>

              <div className="flex items-baseline justify-between pt-1">
                <span className="text-2xl font-bold text-neutral-900">{stat.value}</span>
                <span className="text-xs font-semibold text-emerald-600 flex items-center gap-0.5">
                  <TrendingUp className="w-3 h-3" />
                  {stat.change}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Dashboard;
