import React from 'react';

function Button({
    children,
    type = 'button',
    onClick,
    disabled = false,
    loading = false,
    fullWidth = false,
    variant = 'primary',
}) {
    const variants = {
        primary:
            'bg-zinc-900 text-white hover:bg-zinc-800',
        secondary:
            'bg-white text-zinc-900 border border-zinc-300 hover:bg-zinc-100',
        outline:
            'bg-transparent text-zinc-900 border border-zinc-900 hover:bg-zinc-900 hover:text-white',
        danger:
            'bg-red-500 text-white hover:bg-red-600',
    };

    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled || loading}
            className={`
        ${variants[variant]}
        ${fullWidth ? 'w-full' : ''}
        px-6 py-3
        rounded-lg
        font-medium
        transition-all
        duration-300
        disabled:opacity-50
        disabled:cursor-not-allowed
        hover:-translate-y-0.5
        flex items-center justify-center gap-2
      `}
        >
            {loading && (
                <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
            )}

            {children}
        </button>
    );
}

export default Button;