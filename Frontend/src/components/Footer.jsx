import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
    ShoppingBag,
    Mail,
    Phone,
    MapPin,
    ArrowRight,
    Heart,
    Sparkles,
    Send,
    ChevronUp,
} from "lucide-react";

import {
    FaInstagram,
    FaFacebookF,
    FaTwitter,
    FaYoutube,
} from "react-icons/fa";

/* ──────────────── FOOTER DATA ──────────────── */

const QUICK_LINKS = [
    { label: "Home", to: "/" },
    { label: "Categories", to: "/categories" },
    { label: "New Arrivals", to: "/category/new" },
    { label: "Orders", to: "/orders" },
    { label: "Cart", to: "/cart" },
];

const CATEGORIES = [
    { label: "Kurtas & Tunics", to: "/category/kurtas" },
    { label: "Designer Sarees", to: "/category/sarees" },
    { label: "Western Dresses", to: "/category/dresses" },
    { label: "Bridal Lehengas", to: "/category/lehengas" },
    { label: "Dupattas & Shawls", to: "/category/dupattas" },
    { label: "Co-ord Sets", to: "/category/suits" },
];

const CUSTOMER_SERVICE = [
    { label: "Contact Us", to: "/contact" },
    { label: "Shipping Policy", to: "/shipping" },
    { label: "Returns & Exchange", to: "/returns" },
    { label: "Privacy Policy", to: "/privacy" },
    { label: "Terms & Conditions", to: "/terms" },
];

const SOCIAL_LINKS = [
    {
        Icon: FaInstagram,
        href: "https://instagram.com/rathod_manthan_10",
        label: "Instagram",
        hoverColor: "hover:text-pink-400",
    },
    {
        Icon: FaFacebookF,
        href: "#",
        label: "Facebook",
        hoverColor: "hover:text-blue-400",
    },
    {
        Icon: FaTwitter,
        href: "#",
        label: "Twitter",
        hoverColor: "hover:text-sky-400",
    },
    {
        Icon: FaYoutube,
        href: "#",
        label: "YouTube",
        hoverColor: "hover:text-red-400",
    },
];
const PAYMENT_METHODS = ["Visa", "Mastercard", "UPI", "GPay", "Paytm", "COD"];

/* ──────────────── FOOTER COMPONENT ──────────────── */

function Footer() {
    const [email, setEmail] = useState("");
    const [subscribed, setSubscribed] = useState(false);

    const handleSubscribe = (e) => {
        e.preventDefault();
        if (email.trim()) {
            setSubscribed(true);
            setEmail("");
            setTimeout(() => setSubscribed(false), 4000);
        }
    };

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    return (
        <footer className="relative mt-5 bg-neutral-950 text-neutral-300 font-body select-none overflow-hidden">

            {/* ── Decorative Background Accents ── */}
            <div className="absolute top-0 left-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
            <div className="absolute bottom-0 right-0 w-80 h-80 bg-amber-400/5 rounded-full blur-3xl translate-x-1/3 translate-y-1/3 pointer-events-none" />

            {/* ══════════════ NEWSLETTER SECTION ══════════════ */}


            {/* ══════════════ MAIN FOOTER GRID ══════════════ */}
            <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-12 sm:py-16">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">

                    {/* ── Column 1: Brand Identity ── */}
                    <div className="lg:col-span-4 space-y-6">
                        {/* Logo */}
                        <Link to="/" className="inline-flex items-center gap-3 group">
                            <ShoppingBag className="w-6 h-6 text-white group-hover:text-amber-400 transition-colors" strokeWidth={1.5} />
                            <span
                                className="text-3xl text-white group-hover:text-amber-400 transition-colors"
                                style={{ fontFamily: "Cormorant Garamond, serif" }}
                            >
                                CK
                            </span>
                            <div className="h-6 w-px bg-neutral-700 group-hover:bg-amber-500/40 transition-colors" />
                            <span className="tracking-[0.45em] uppercase text-sm text-white group-hover:text-amber-400 transition-colors">
                                FASHION
                            </span>
                        </Link>

                        <p className="text-sm text-neutral-400 leading-relaxed max-w-xs">
                            Discover timeless elegance and modern luxury. Curated collections
                            of premium fashion for every occasion — from traditional Indian
                            wear to contemporary western styles.
                        </p>

                        {/* Contact Info */}
                        <div className="space-y-3">
                            <a
                                href="tel:+919876543210"
                                className="flex items-center gap-3 text-sm text-neutral-400 hover:text-amber-400 transition-colors group"
                            >
                                <Phone className="w-4 h-4 text-amber-500/70 group-hover:text-amber-400 shrink-0 transition-colors" />
                                <span>+91 98765 43210</span>
                            </a>
                            <a
                                href="mailto:hello@ckfashion.in"
                                className="flex items-center gap-3 text-sm text-neutral-400 hover:text-amber-400 transition-colors group"
                            >
                                <Mail className="w-4 h-4 text-amber-500/70 group-hover:text-amber-400 shrink-0 transition-colors" />
                                <span>hello@ckfashion.in</span>
                            </a>
                            <div className="flex items-start gap-3 text-sm text-neutral-400">
                                <MapPin className="w-4 h-4 text-amber-500/70 shrink-0 mt-0.5" />
                                <span>Fashion Street, Surat,<br />Gujarat, India — 395001</span>
                            </div>
                        </div>

                        {/* Social Media Links */}
                        <div className="flex items-center gap-3 pt-1">
                            {SOCIAL_LINKS.map(({ Icon, href, label, hoverColor }) => (
                                <a
                                    key={label}
                                    href={href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={label}
                                    className={`p-2.5 rounded-full bg-neutral-900 border border-neutral-800 text-neutral-400 ${hoverColor} hover:border-neutral-600 hover:bg-neutral-800 transition-all duration-300 hover:scale-110 hover:-translate-y-0.5`}
                                >
                                    <Icon className="w-4 h-4" />
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* ── Column 2: Quick Links ── */}
                    <div className="lg:col-span-2">
                        <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-white mb-5 flex items-center gap-2">
                            <span className="w-5 h-px bg-amber-500" />
                            Quick Links
                        </h4>
                        <ul className="space-y-3">
                            {QUICK_LINKS.map((link) => (
                                <li key={link.label}>
                                    <Link
                                        to={link.to}
                                        className="group flex items-center gap-2 text-sm text-neutral-400 hover:text-amber-400 transition-colors"
                                    >
                                        <ArrowRight className="w-3 h-3 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 text-amber-500" />
                                        <span>{link.label}</span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* ── Column 3: Categories ── */}
                    <div className="lg:col-span-3">
                        <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-white mb-5 flex items-center gap-2">
                            <span className="w-5 h-px bg-amber-500" />
                            Top Categories
                        </h4>
                        <ul className="space-y-3">
                            {CATEGORIES.map((link) => (
                                <li key={link.label}>
                                    <Link
                                        to={link.to}
                                        className="group flex items-center gap-2 text-sm text-neutral-400 hover:text-amber-400 transition-colors"
                                    >
                                        <ArrowRight className="w-3 h-3 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 text-amber-500" />
                                        <span>{link.label}</span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* ── Column 4: Customer Service ── */}
                    <div className="lg:col-span-3">
                        <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-white mb-5 flex items-center gap-2">
                            <span className="w-5 h-px bg-amber-500" />
                            Customer Service
                        </h4>
                        <ul className="space-y-3">
                            {CUSTOMER_SERVICE.map((link) => (
                                <li key={link.label}>
                                    <Link
                                        to={link.to}
                                        className="group flex items-center gap-2 text-sm text-neutral-400 hover:text-amber-400 transition-colors"
                                    >
                                        <ArrowRight className="w-3 h-3 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 text-amber-500" />
                                        <span>{link.label}</span>
                                    </Link>
                                </li>
                            ))}
                        </ul>


                    </div>

                </div>
            </div>

            {/* ══════════════ BOTTOM BAR ══════════════ */}
            <div className="border-t border-neutral-800/80">
                <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-5 flex flex-col sm:flex-row items-center justify-between gap-4">

                    {/* Copyright */}
                    <p className="text-xs text-neutral-500 text-center sm:text-left">
                        © {new Date().getFullYear()}{" "}
                        <span className="text-neutral-300 font-medium">CK Fashion</span>. All rights reserved. Crafted with{" "}
                        <Heart className="w-3 h-3 inline-block text-amber-500 fill-amber-500 -mt-0.5" /> in India.
                    </p>

                    {/* Back to Top */}
                    <button
                        type="button"
                        onClick={scrollToTop}
                        className="group flex items-center gap-2 text-xs text-neutral-500 hover:text-amber-400 transition-colors cursor-pointer"
                    >
                        <span>Back to top</span>
                        <ChevronUp className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform" />
                    </button>
                </div>
            </div>

        </footer>
    );
}

export default Footer;