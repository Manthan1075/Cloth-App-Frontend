import React from "react";
import { PackageCheck } from "lucide-react";

function Orders() {
  return (
    <div className="space-y-6 font-body">
      <div className="flex items-center justify-between pb-4 border-b border-neutral-200">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Orders Management</h1>
          <p className="text-xs text-neutral-500 mt-1">Track and manage customer purchases</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-neutral-200 p-8 text-center space-y-3">
        <div className="w-14 h-14 mx-auto rounded-full bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-200">
          <PackageCheck className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-bold text-neutral-900">Orders Overview</h3>
        <p className="text-xs text-neutral-500 max-w-sm mx-auto">
          Manage incoming orders, update status, and handle fulfillments.
        </p>
      </div>
    </div>
  );
}

export default Orders;
