
import { useEffect, useId, useState } from "react";
import {
    Check,
    Copy,
    Link as LinkIcon,
    MessageCircle,
    MessageSquare,
    Send,
    Share2,
    X,
} from "lucide-react";

function FacebookIcon({ size = 21 }) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
        >
            <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.84c0-2.52 1.49-3.91 3.77-3.91 1.09 0 2.24.2 2.24.2v2.48h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.44 2.91h-2.34V22c4.78-.76 8.44-4.92 8.44-9.94Z" />
        </svg>
    );
}

const ShareProduct = ({
    product,
    productUrl,
    storeName = "AUREVE",
    triggerClassName,
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [copied, setCopied] = useState(false);
    const titleId = useId();

    // Use the supplied URL or generate a product URL from its ID/slug.
    const getProductUrl = () => {
        if (productUrl) return productUrl;

        if (typeof window === "undefined") return "";

        const identifier = product?.slug || product?._id;

        if (!identifier) return window.location.href;

        return `${window.location.origin}/product/${encodeURIComponent(
            identifier
        )}`;
    };

    const url = getProductUrl();
    const productName = product?.name || "this product";
    const message = `Discover ${productName} at ${storeName}!`;

    // Close on Escape and lock background scrolling while open.
    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (event) => {
            if (event.key === "Escape") setIsOpen(false);
        };

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        window.addEventListener("keydown", handleKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen]);

    const openShareWindow = (shareUrl) => {
        window.open(
            shareUrl,
            "_blank",
            "noopener,noreferrer,width=650,height=600"
        );
    };

    const shareOnWhatsApp = () => {
        const text = `${message}\n${url}`;
        openShareWindow(
            `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`
        );
    };

    const shareBySMS = () => {
        const text = `${message} ${url}`;
        window.location.href = `sms:?body=${encodeURIComponent(text)}`;
    };

    const shareOnTelegram = () => {
        openShareWindow(
            `https://t.me/share/url?url=${encodeURIComponent(
                url
            )}&text=${encodeURIComponent(message)}`
        );
    };

    const shareOnFacebook = () => {
        openShareWindow(
            `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
                url
            )}`
        );
    };

    const copyLink = async () => {
        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(url);
            } else {
                // Fallback for older browsers and insecure local environments.
                const textarea = document.createElement("textarea");
                textarea.value = url;
                textarea.style.position = "fixed";
                textarea.style.opacity = "0";
                document.body.appendChild(textarea);
                textarea.select();

                const successful = document.execCommand("copy");
                textarea.remove();

                if (!successful) throw new Error("Copy failed");
            }

            setCopied(true);
            window.setTimeout(() => setCopied(false), 2200);
        } catch (error) {
            console.error("Unable to copy product link:", error);
            window.prompt("Copy your product link:", url);
        }
    };

    const shareOptions = [
        {
            name: "WhatsApp",
            description: "Send to friends",
            icon: MessageCircle,
            color: "bg-[#25D366]",
            onClick: shareOnWhatsApp,
        },
        {
            name: "SMS",
            description: "Send a message",
            icon: MessageSquare,
            color: "bg-[#4778E8]",
            onClick: shareBySMS,
        },
        {
            name: "Telegram",
            description: "Share in a chat",
            icon: Send,
            color: "bg-[#229ED9]",
            onClick: shareOnTelegram,
        },
        {
            name: "Facebook",
            description: "Share with friends",
            icon: FacebookIcon,
            color: "bg-[#1877F2]",
            onClick: shareOnFacebook,
        },
    ];

    return (
        <>
            {/* Share button: place this anywhere on the product page */}
            <button
                type="button"
                onClick={() => setIsOpen(true)}
                aria-haspopup="dialog"
                aria-expanded={isOpen}
                aria-label={`Share ${productName}`}
                className={
                    triggerClassName ||
                    `inline-flex items-center justify-center gap-2 rounded-full
          border border-neutral-300 bg-white px-4 py-2.5
          text-sm font-medium text-neutral-900 transition
          hover:border-neutral-900 hover:bg-neutral-50
          focus-visible:outline-none focus-visible:ring-2
          focus-visible:ring-neutral-900 focus-visible:ring-offset-2`
                }
            >
                <Share2 size={17} strokeWidth={1.7} className="pointer-events-none" />
                <span>Share</span>
            </button>

            {/* Modal */}
            {isOpen && (
                <div
                    className="fixed inset-0 z-[1000] flex items-center justify-center
            overflow-y-auto bg-black/50 p-4 backdrop-blur-[3px]"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            setIsOpen(false);
                        }
                    }}
                >
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby={titleId}
                        className="relative my-auto w-full max-w-[440px] overflow-hidden
              rounded-2xl border border-neutral-200 bg-white shadow-2xl
              animate-in fade-in zoom-in-95 duration-200"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between border-b
              border-neutral-100 px-5 py-4 sm:px-6">
                            <div>
                                <p className="mb-1 text-[10px] font-semibold uppercase
                  tracking-[0.28em] text-neutral-500">
                                    {storeName}
                                </p>

                                <h2
                                    id={titleId}
                                    className="text-xl font-medium tracking-tight
                    text-neutral-950 sm:text-2xl"
                                >
                                    Share this product
                                </h2>
                            </div>

                            <button
                                type="button"
                                onClick={() => setIsOpen(false)}
                                aria-label="Close share popup"
                                className="rounded-full p-2 text-neutral-500
                  transition hover:bg-neutral-100 hover:text-neutral-950
                  focus-visible:outline-none focus-visible:ring-2
                  focus-visible:ring-neutral-900"
                            >
                                <X size={20} strokeWidth={1.6} />
                            </button>
                        </div>

                        {/* Product preview */}
                        <div className="px-5 pt-5 sm:px-6">
                            <div className="flex items-center gap-4 rounded-xl
                bg-neutral-50 p-3">
                                {product?.image ? (
                                    <img
                                        src={product.image}
                                        alt={productName}
                                        className="h-[92px] w-[76px] shrink-0 rounded-lg
                      border border-neutral-200 object-cover"
                                    />
                                ) : (
                                    <div className="flex h-[92px] w-[76px] shrink-0
                    items-center justify-center rounded-lg
                    border border-neutral-200 bg-white">
                                        <LinkIcon
                                            size={25}
                                            strokeWidth={1.3}
                                            className="text-neutral-400"
                                        />
                                    </div>
                                )}

                                <div className="min-w-0 flex-1">
                                    <p className="mb-1 text-[10px] font-medium uppercase
                    tracking-[0.2em] text-neutral-500">
                                        Product
                                    </p>

                                    <h3 className="line-clamp-2 text-sm font-medium
                    text-neutral-950 sm:text-base">
                                        {productName}
                                    </h3>

                                    {product?.price != null && (
                                        <p className="mt-1.5 text-sm font-semibold
                      text-neutral-900">
                                            ₹{Number(product.price).toLocaleString("en-IN")}
                                        </p>
                                    )}

                                    <p className="mt-1 text-xs text-neutral-500">
                                        A little something worth sharing.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Sharing options */}
                        <div className="px-5 pt-6 sm:px-6">
                            <p className="mb-3 text-xs font-medium uppercase
                tracking-[0.16em] text-neutral-500">
                                Share via
                            </p>

                            <div className="grid grid-cols-4 gap-2 sm:gap-3">
                                {shareOptions.map((option) => {
                                    const Icon = option.icon;

                                    return (
                                        <button
                                            key={option.name}
                                            type="button"
                                            onClick={option.onClick}
                                            aria-label={`Share via ${option.name}`}
                                            className="group flex min-w-0 flex-col items-center
                        gap-2 rounded-xl px-1 py-3 transition
                        hover:bg-neutral-50
                        focus-visible:outline-none focus-visible:ring-2
                        focus-visible:ring-neutral-900"
                                        >
                                            <span
                                                className={`flex h-12 w-12 items-center
                          justify-center rounded-full text-white
                          shadow-sm transition group-hover:scale-105
                          ${option.color}`}
                                            >
                                                <Icon size={21} strokeWidth={1.8} />
                                            </span>

                                            <span className="text-xs font-medium
                        text-neutral-800">
                                                {option.name}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Copy link */}
                        <div className="px-5 pb-6 pt-5 sm:px-6">
                            <p className="mb-2 text-xs font-medium uppercase
                tracking-[0.16em] text-neutral-500">
                                Product link
                            </p>

                            <div className="flex items-center gap-2 rounded-xl
                border border-neutral-200 bg-white p-2 pl-3
                transition focus-within:border-neutral-400">
                                <LinkIcon
                                    size={17}
                                    className="shrink-0 text-neutral-400"
                                />

                                <span
                                    title={url}
                                    className="min-w-0 flex-1 truncate text-xs
                    text-neutral-600 sm:text-sm"
                                >
                                    {url}
                                </span>

                                <button
                                    type="button"
                                    onClick={copyLink}
                                    className="inline-flex shrink-0 items-center
                    justify-center gap-1.5 rounded-lg bg-neutral-950
                    px-3 py-2.5 text-xs font-medium text-white
                    transition hover:bg-neutral-800
                    focus-visible:outline-none focus-visible:ring-2
                    focus-visible:ring-neutral-900 focus-visible:ring-offset-2"
                                >
                                    {copied ? (
                                        <>
                                            <Check size={15} />
                                            Copied
                                        </>
                                    ) : (
                                        <>
                                            <Copy size={15} />
                                            Copy
                                        </>
                                    )}
                                </button>
                            </div>

                            <p className="mt-3 text-center text-[11px]
                leading-relaxed text-neutral-400">
                                Good things are even better when shared.
                            </p>
                        </div>
                    </section>
                </div>
            )}
        </>
    );
};

export default ShareProduct;
