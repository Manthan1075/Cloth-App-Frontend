import React from 'react';

function Input({
    label,
    type = 'text',
    placeholder,
    value,
    onChange,
    required = false,
    error,
}) {
    return (
        <div className="w-full flex flex-col gap-2">
            {label && (
                <label className="text-sm font-medium text-gray-700">
                    {label}
                    {required && (
                        <span className="text-red-500 ml-1">*</span>
                    )}
                </label>
            )}

            <input
                type={type}
                placeholder={placeholder}
                value={value}
                onChange={onChange}
                className={`
          w-full px-4 py-3
          rounded-xl
          border
          bg-white
          text-gray-800
          placeholder:text-gray-400
          outline-none
          transition-all duration-300
          focus:border-blue-500
          focus:ring-4
          focus:ring-blue-100
          shadow-sm
          hover:border-gray-400
          ${error ? 'border-red-500' : 'border-gray-300'}
        `}
            />

            {error && (
                <p className="text-sm text-red-500">
                    {error}
                </p>
            )}
        </div>
    );
}

export default Input;