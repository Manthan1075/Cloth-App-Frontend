import React from "react";
import { ShoppingBag, Plus } from "lucide-react";
import { Link } from "react-router-dom";

function Products() {
  return (
    <div className="space-y-6 font-body">
      <div className="flex items-center justify-between pb-4 border-b border-neutral-200">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Products Catalog</h1>
          <p className="text-xs text-neutral-500 mt-1">Manage your clothing items and inventory</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-neutral-200 p-8 text-center space-y-3">
        <div className="w-14 h-14 mx-auto rounded-full bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-200">
          <ShoppingBag className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-bold text-neutral-900">Products Management</h3>
        <p className="text-xs text-neutral-500 max-w-sm mx-auto">
          Here you can view, add, edit, and delete products in your store.
        </p>
      </div>
    </div>
  );
}

export default Products;
