export default function Loader({
    text = "Loading your collection...",
    fullScreen = true,
}) {
    return (
        <div
            className={`${fullScreen ? "fixed inset-0" : "w-full h-full"
                } flex flex-col items-center justify-center z-50 
      bg-white/80 backdrop-blur-md`}
        >
            {/* Spinner */}
            <div className="relative w-20 h-20 mb-6">
                {/* Soft Glow */}
                <div className="absolute inset-0 rounded-full bg-gray-200 opacity-20 blur-2xl animate-pulse"></div>

                {/* Outer Ring */}
                <div className="absolute inset-0 rounded-full border-[3px] border-gray-200"></div>

                {/* Gradient Spinner */}
                <div className="absolute inset-0 rounded-full border-[3px] border-transparent border-t-gray-900 border-r-gray-900 animate-spin"></div>
            </div>

            {/* Text */}
            <p className="text-gray-600 text-sm tracking-wide font-medium">
                {text}
            </p>

            {/* Subtle shimmer line */}
            <div className="mt-3 w-24 h-[2px] bg-gradient-to-r from-transparent via-gray-300 to-transparent animate-pulse"></div>
        </div>
    );
}