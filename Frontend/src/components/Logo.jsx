import brand from "../brand";

/**
 * AUREVE — Brand Logo Component
 *
 * Uses the central brand config (src/brand.js).
 * To update the logo or name, edit brand.js only.
 *
 * Props:
 *  - variant: "full" (image + text) | "icon" (image only) | "text" (text only)
 *  - size:    "sm" | "md" | "lg"
 *  - theme:   "dark" | "light"
 */
function Logo({
    variant = "full",
    size = "md",
    theme = "dark",
}) {
    const textColor =
        theme === "light" ? "text-white" : "text-neutral-900";

    const sizeMap = {
        sm: { img: "h-7 w-7", text: "text-xl", tracking: "tracking-[0.35em]", sub: "text-[9px]" },
        md: { img: "h-9 w-9", text: "text-2xl", tracking: "tracking-[0.4em]",  sub: "text-[10px]" },
        lg: { img: "h-12 w-12", text: "text-3xl", tracking: "tracking-[0.45em]", sub: "text-[11px]" },
    };

    const s = sizeMap[size] || sizeMap.md;

    return (
        <div className="flex items-center gap-3 select-none">
            {/* Logo mark */}
            {variant !== "text" && (
                <img
                    src={brand.logoSrc}
                    alt={brand.logoAlt}
                    className={`${s.img} object-contain`}
                    draggable="false"
                />
            )}

            {/* Brand wordmark */}
            {variant !== "icon" && (
                <div className="flex flex-col leading-none">
                    <span
                        className={`${s.text} font-serif font-light ${textColor} tracking-widest`}
                        style={{ fontFamily: "Cormorant Garamond, serif", letterSpacing: "0.2em" }}
                    >
                        {brand.name}
                    </span>
                    <span
                        className={`${s.sub} ${s.tracking} uppercase font-light mt-0.5 ${
                            theme === "light" ? "text-amber-300/80" : "text-amber-600/80"
                        }`}
                        style={{ fontFamily: "Jost, sans-serif" }}
                    >
                        {brand.tagline}
                    </span>
                </div>
            )}
        </div>
    );
}

export default Logo;