import { ShoppingBag } from "lucide-react";

function Logo({ color = "text-neutral-900" }) {
    return (
        <div className="flex items-center gap-3 select-none">
            <ShoppingBag size={22} strokeWidth={1.5} />
            <span
                className={`text-3xl font-serif ${color}`}
                style={{ fontFamily: "Cormorant Garamond, serif" }}
            >
                CK
            </span>

            <div className="h-6 w-px bg-neutral-300"></div>

            <span className={`tracking-[0.45em] uppercase text-sm ${color}`}>
                FASHION
            </span>
        </div>
    );
}

export default Logo;