import React from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import {
    LayoutDashboard,
    FolderPlus,
    Layers,
    ShoppingBag,
    PackageCheck,
    Users,
    UserPlus,
    ExternalLink,
    LogOut,
    ShieldCheck,
    Sparkles,
    Store,
    ImagePlus,
    ImageIcon
} from "lucide-react";
import { clearUser } from "../../feature/userSlice";
import Logo from "../Logo";

function AdminSidebar() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const user = useSelector((state) => state.user?.user);

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminUser");
        dispatch(clearUser());
        navigate("/admin/login");
    };

    const navSections = [
        {
            title: "MAIN",
            items: [
                {
                    label: "Dashboard",
                    to: "/admin",
                    icon: LayoutDashboard,
                    exact: true,
                },
            ],
        },
        {
            title: "CATALOG",
            items: [
                {
                    label: "Add Category",
                    to: "/admin/categories/new",
                    icon: FolderPlus,
                },
                {
                    label: "Categories",
                    to: "/admin/categories",
                    icon: Layers
                },
                {
                    label: "Products",
                    to: "/admin/products",
                    icon: ShoppingBag,
                },
                {
                    label: "Add Product",
                    to: "/admin/product/add",
                    icon: FolderPlus,
                },
            ],
        },
        {
            title: "BANNERS",
            items: [
                {
                    label: "Add Banner",
                    to: "/admin/banners/add",
                    icon: ImagePlus,
                },
                {
                    label: "Manage Banners",
                    to: "/admin/banners",
                    icon: ImageIcon,
                },
            ],
        },
        {
            title: "SALES & ORDERS",
            items: [
                {
                    label: "Orders",
                    to: "/admin/orders",
                    icon: PackageCheck,
                },
            ],
        },
        {
            title: "USER MANAGEMENT",
            items: [
                {
                    label: "Users & Customers",
                    to: "/admin/users",
                    icon: Users,
                },
                {
                    label: "Create Admin",
                    to: "/admin/create-admin",
                    icon: UserPlus,
                },
            ],
        },
    ];

    return (
        <aside className="w-64 fixed inset-y-0 left-0 z-30 bg-neutral-950 text-white flex flex-col border-r border-neutral-800 shadow-2xl select-none font-body">

            {/* Brand Header */}
            <div className="h-16 sm:h-20 px-6 flex items-center justify-between border-b border-neutral-850/80 bg-neutral-950">
                <Link to="/admin" className="flex items-center gap-2 group">
                    <div className="text-white">
                        <Logo color="white" />
                    </div>
                </Link>
            </div>

            {/* Navigation Menu Links */}
            <div className="flex-1 overflow-y-auto py-6 px-4 space-y-6 scrollbar-thin scrollbar-thumb-neutral-800">
                {navSections.map((section, idx) => (
                    <div key={idx} className="space-y-1.5">
                        <h4 className="px-3 text-[10px] font-bold uppercase tracking-widest text-neutral-500">
                            {section.title}
                        </h4>
                        <div className="space-y-1">
                            {section.items.map((item) => {
                                const IconComponent = item.icon;
                                return (
                                    <NavLink
                                        key={item.to}
                                        to={item.to}
                                        end={item.exact}
                                        className={({ isActive }) =>
                                            `flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 ${isActive
                                                ? "bg-amber-500/15 text-amber-400 border-l-4 border-amber-500 pl-3 shadow-xs"
                                                : "text-neutral-400 hover:text-white hover:bg-neutral-900"
                                            }`
                                        }
                                    >
                                        <IconComponent className="w-4 h-4 shrink-0" />
                                        <span>{item.label}</span>
                                    </NavLink>
                                );
                            })}
                        </div>
                    </div>
                ))}

                {/* View Live Store section link */}
                <div className="pt-4 border-t border-neutral-850/80 space-y-1">
                    <h4 className="px-3 text-[10px] font-bold uppercase tracking-widest text-neutral-500">
                        STORE FRONT
                    </h4>
                    <NavLink
                        to="/"
                        className="flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold text-neutral-400 hover:text-white hover:bg-neutral-900 transition-all duration-200 group"
                    >
                        <div className="flex items-center gap-3">
                            <Store className="w-4 h-4 text-amber-500" />
                            <span>View Public Store</span>
                        </div>
                        <ExternalLink className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 transition-opacity" />
                    </NavLink>
                </div>
            </div>

            {/* Footer Admin User Profile & Logout */}
            <div className="p-4 border-t border-neutral-850/80 bg-neutral-900/50">
                <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-amber-600 to-amber-400 text-neutral-950 font-bold text-xs flex items-center justify-center shrink-0 shadow-sm border border-amber-300/40">
                            {user?.name ? user.name.charAt(0).toUpperCase() : "A"}
                        </div>
                        <div className="min-w-0">
                            <p className="text-xs font-bold text-white truncate">
                                {user?.name || "Admin User"}
                            </p>
                            <p className="text-[10px] text-amber-400/90 font-medium truncate capitalize">
                                {user?.role || "Administrator"}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={handleLogout}
                        title="Logout"
                        className="p-2 rounded-xl text-neutral-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                    >
                        <LogOut className="w-4 h-4" />
                    </button>
                </div>
            </div>

        </aside>
    );
}

export default AdminSidebar;
