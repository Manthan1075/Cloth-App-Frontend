import { useState, useEffect, useCallback } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  Package,
  ChevronRight,
  Loader2,
  ShoppingBag,
  ArrowRight,
  Clock,
  Truck,
  CheckCircle2,
  XCircle,
  RotateCcw,
  AlertCircle,
  MapPin,
  Calendar,
  Filter,
  ChevronDown,
  PackageCheck,
  X,
  ChevronsLeft,
  ChevronsRight,
  ChevronLeft,
} from "lucide-react";
import { getCustomerOrders, cancelOrder } from "../../services/OrderServices";
import { toast } from "react-hot-toast";

const defaultImage = "/images/hero_banner_1.jpg";

/* ── Status Configuration ── */
const STATUS_CONFIG = {
  PLACED: {
    label: "Placed",
    color: "bg-red-50 text-blue-700 border-blue-200",
    icon: Clock,
  },
  CONFIRMED: {
    label: "Confirmed",
    color: "bg-sky-50 text-sky-700 border-sky-200",
    icon: CheckCircle2,
  },
  PACKED: {
    label: "Packed",
    color: "bg-violet-50 text-violet-700 border-violet-200",
    icon: Package,
  },
  SHIPPED: {
    label: "Shipped",
    color: "bg-amber-50 text-amber-700 border-amber-200",
    icon: Truck,
  },
  DELIVERED: {
    label: "Delivered",
    color: "bg-emerald-50 text-emerald-700 border-emerald-200",
    icon: PackageCheck,
  },
  RETURN_REQUESTED: {
    label: "Return Requested",
    color: "bg-orange-50 text-orange-700 border-orange-200",
    icon: RotateCcw,
  },
  RETURN_APPROVED: {
    label: "Return Approved",
    color: "bg-teal-50 text-teal-700 border-teal-200",
    icon: CheckCircle2,
  },
  RETURN_REJECTED: {
    label: "Return Rejected",
    color: "bg-rose-50 text-rose-700 border-rose-200",
    icon: XCircle,
  },
  RETURNED: {
    label: "Returned",
    color: "bg-neutral-100 text-neutral-700 border-neutral-300",
    icon: RotateCcw,
  },
  CANCELLED: {
    label: "Cancelled",
    color: "bg-rose-50 text-rose-700 border-rose-200",
    icon: XCircle,
  },
};

/* ============================================
   Cancel Order Modal
============================================ */

function CancelModal({
  isOpen,
  orderNumber,
  onConfirm,
  onCancel,
  isCancelling,
}) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onCancel}
      />
      <div className="relative bg-white rounded-2xl border border-neutral-200 shadow-2xl p-6 sm:p-8 max-w-md w-full space-y-5">
        <div className="w-14 h-14 mx-auto rounded-full bg-rose-50 text-rose-500 flex items-center justify-center border border-rose-200">
          <XCircle className="w-6 h-6" />
        </div>
        <div className="text-center space-y-2">
          <h3 className="text-lg font-bold text-neutral-900">Cancel Order</h3>
          <p className="text-sm text-neutral-500">
            Are you sure you want to cancel order{" "}
            <strong className="text-neutral-800">#{orderNumber}</strong>? This
            action cannot be undone.
          </p>
        </div>
        <div className="flex items-center gap-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={isCancelling}
            className="flex-1 px-5 py-2.5 rounded-xl border border-neutral-300 text-neutral-600 hover:bg-neutral-100 text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
          >
            Keep Order
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isCancelling}
            className="flex-1 px-5 py-2.5 rounded-xl bg-rose-600 text-white hover:bg-rose-700 text-xs font-semibold shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
          >
            {isCancelling ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Cancelling...
              </>
            ) : (
              <>
                <XCircle className="w-4 h-4" />
                Cancel Order
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================
   Main Orders Page
============================================ */

function OrderDetailes() {
  const user = useSelector((state) => state.user?.user);
  const userId = user?._id || user?.id;

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Cancel modal
  const [cancelModal, setCancelModal] = useState({
    isOpen: false,
    orderId: null,
    orderNumber: "",
  });
  const [isCancelling, setIsCancelling] = useState(false);

  // Expanded order (for detail view)
  const [expandedOrder, setExpandedOrder] = useState(null);

  /* ── Fetch Orders ── */
  const fetchOrders = useCallback(async () => {
    if (!userId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await getCustomerOrders(userId, {
        status: statusFilter,
        page: currentPage,
        limit: 8,
        sort: "newest",
      });

      if (response && response.success !== false) {
        setOrders(response.orders || []);
        setTotalPages(response.totalPages || 1);
      } else {
        setOrders([]);
        setError(response?.message || "Failed to fetch orders.");
      }
    } catch (err) {
      console.error("Fetch orders error:", err);
      setError(err?.message || "Something went wrong while loading orders.");
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [userId, statusFilter, currentPage]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  /* ── Cancel Order ── */
  const handleCancelOrder = async () => {
    if (!cancelModal.orderId) return;
    setIsCancelling(true);

    try {
      const response = await cancelOrder(cancelModal.orderId);

      if (response && response.success !== false) {
        toast.success("Order cancelled successfully.");
        setOrders((prev) =>
          prev.map((o) =>
            o._id === cancelModal.orderId ? { ...o, status: "CANCELLED" } : o,
          ),
        );
        setCancelModal({ isOpen: false, orderId: null, orderNumber: "" });
      } else {
        toast.error(response?.message || "Failed to cancel order.");
      }
    } catch (err) {
      toast.error(err?.message || "Something went wrong.");
    } finally {
      setIsCancelling(false);
    }
  };

  /* ── Helpers ── */
  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const canCancel = (status) => {
    return ["PLACED", "CONFIRMED"].includes(status);
  };

  /* ── Not Logged In ── */
  if (!userId) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center font-body space-y-4">
        <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-400">
          <Package className="w-10 h-10" />
        </div>
        <h1 className="text-2xl font-bold text-neutral-900">
          Please log in to view your orders
        </h1>
        <p className="text-sm text-neutral-500">
          Sign in to track your orders and manage returns.
        </p>
        <Link
          to="/login"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-neutral-950 text-white font-semibold text-sm hover:bg-amber-600 transition-all shadow-md"
        >
          Sign In
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 font-body">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 flex items-center gap-2.5">
            <Package className="w-6 h-6 text-amber-500" />
            My Orders
          </h1>
          <p className="text-xs text-neutral-500 mt-1">
            Track, manage, and review your purchases
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
            showFilters || statusFilter
              ? "bg-amber-50 border-amber-300 text-amber-700"
              : "border-neutral-200 text-neutral-600 hover:bg-neutral-50"
          }`}
        >
          <Filter className="w-4 h-4" />
          Filter
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform ${showFilters ? "rotate-180" : ""}`}
          />
        </button>
      </div>

      {/* Filter Bar */}
      {showFilters && (
        <div className="mb-6 p-4 bg-white rounded-2xl border border-neutral-200 shadow-xs">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
              Status:
            </span>
            {[
              "",
              "PLACED",
              "CONFIRMED",
              "SHIPPED",
              "DELIVERED",
              "CANCELLED",
            ].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => {
                  setStatusFilter(status);
                  setCurrentPage(1);
                }}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                  statusFilter === status
                    ? "bg-neutral-900 text-white shadow-sm"
                    : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                }`}
              >
                {status || "All"}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="mb-6 flex items-center gap-3 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span className="text-sm font-medium">{error}</span>
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-white rounded-2xl border border-neutral-200 p-5 animate-pulse"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="h-4 w-32 bg-neutral-200 rounded" />
                <div className="h-6 w-20 bg-neutral-200 rounded-full" />
              </div>
              <div className="flex items-center gap-4">
                <div className="w-16 h-20 bg-neutral-200 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-48 bg-neutral-200 rounded" />
                  <div className="h-3 w-24 bg-neutral-200 rounded" />
                </div>
                <div className="h-5 w-20 bg-neutral-200 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : orders.length === 0 ? (
        /* Empty State */
        <div className="py-16 text-center space-y-4">
          <div className="w-20 h-20 mx-auto rounded-full bg-amber-50 flex items-center justify-center text-amber-600 border border-amber-200/60">
            <ShoppingBag className="w-10 h-10" />
          </div>
          <h2 className="text-xl font-bold text-neutral-900">No orders yet</h2>
          <p className="text-sm text-neutral-500 max-w-sm mx-auto">
            {statusFilter
              ? "No orders match this filter. Try a different status."
              : "You haven't placed any orders yet. Start shopping to see your orders here!"}
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-neutral-950 text-white font-semibold text-sm hover:bg-amber-600 transition-all shadow-md"
          >
            Start Shopping
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        /* Orders List */
        <div className="space-y-4">
          {orders.map((order) => {
            const statusConfig =
              STATUS_CONFIG[order.status] || STATUS_CONFIG.PLACED;
            const StatusIcon = statusConfig.icon;
            const isExpanded = expandedOrder === order._id;
            const items = order.orderItems || [];

            return (
              <div
                key={order._id}
                className="bg-white rounded-2xl border border-neutral-200/80 overflow-hidden shadow-xs hover:border-amber-300/50 transition-all"
              >
                {/* Order Header */}
                <div
                  className="px-5 py-4 flex items-center justify-between cursor-pointer hover:bg-neutral-50/50 transition-colors"
                  onClick={() =>
                    setExpandedOrder(isExpanded ? null : order._id)
                  }
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-2 rounded-xl bg-neutral-100 text-neutral-600 shrink-0">
                      <Package className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-neutral-900">
                        Order #{order.orderNumber}
                      </p>
                      <p className="text-[11px] text-neutral-400 flex items-center gap-1.5 mt-0.5">
                        <Calendar className="w-3 h-3" />
                        {formatDate(order.createdAt)}
                        <span>·</span>
                        {items.length} {items.length === 1 ? "item" : "items"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${statusConfig.color}`}
                    >
                      <StatusIcon className="w-3 h-3" />
                      {statusConfig.label}
                    </span>
                    <span className="text-sm font-bold text-neutral-900">
                      ₹{Number(order.totalAmount || 0).toLocaleString("en-IN")}
                    </span>
                    <Link
                      to={`/orders/${order._id}`}
                      onClick={(event) => event.stopPropagation()}
                      aria-label={`View all details for order ${order.orderNumber}`}
                      className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 transition-colors"
                    >
                      Full details <ArrowRight className="w-3 h-3" />
                    </Link>
                    <ChevronDown
                      className={`w-4 h-4 text-neutral-400 transition-transform ${
                        isExpanded ? "rotate-180" : ""
                      }`}
                    />
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="border-t border-neutral-100">
                    {/* Items */}
                    <div className="divide-y divide-neutral-50">
                      {items.map((item, idx) => {
                        const itemData = item.product || item;
                        const variantData = item.variant || {};
                        const title = itemData?.name || "Product";
                        const image =
                          variantData?.coverImage ||
                          variantData?.images?.[0] ||
                          itemData?.coverImage ||
                          itemData?.images?.[0] ||
                          defaultImage;

                        return (
                          <div
                            key={item._id || idx}
                            className="flex items-center gap-4 px-5 py-3"
                          >
                            <div className="w-14 h-16 rounded-lg overflow-hidden bg-neutral-100 border border-neutral-100 shrink-0">
                              <img
                                src={image}
                                alt={title}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  e.target.src = defaultImage;
                                }}
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-semibold text-neutral-800 truncate">
                                {title}
                              </p>
                              <div className="flex items-center gap-2 text-[10px] text-neutral-400 mt-0.5">
                                {variantData?.size && (
                                  <span>Size: {variantData.size}</span>
                                )}
                                {variantData?.color && (
                                  <span>Color: {variantData.color}</span>
                                )}
                                <span>Qty: {item.quantity || 1}</span>
                              </div>
                            </div>
                            <p className="text-sm font-bold text-neutral-900 shrink-0">
                              ₹
                              {Number(
                                item.totalPrice || item.sellingPrice || 0,
                              ).toLocaleString("en-IN")}
                            </p>
                          </div>
                        );
                      })}
                    </div>

                    {/* Address & Actions */}
                    <div className="px-5 py-4 bg-neutral-50/50 border-t border-neutral-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                      {/* Address */}
                      {order.deliveryAddress && (
                        <div className="flex items-start gap-2 text-xs text-neutral-500">
                          <MapPin className="w-3.5 h-3.5 mt-0.5 text-neutral-400 shrink-0" />
                          <span>
                            {[
                              order.deliveryAddress.address,
                              order.deliveryAddress.city,
                              order.deliveryAddress.state,
                              order.deliveryAddress.pincode,
                            ]
                              .filter(Boolean)
                              .join(", ")}
                          </span>
                        </div>
                      )}

                      {/* Actions */}
                      <div className="flex items-center gap-2 shrink-0">
                        {canCancel(order.status) && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setCancelModal({
                                isOpen: true,
                                orderId: order._id,
                                orderNumber: order.orderNumber,
                              });
                            }}
                            className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-600 text-[11px] font-semibold hover:bg-rose-50 transition-all cursor-pointer flex items-center gap-1"
                          >
                            <XCircle className="w-3 h-3" />
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-4">
              <p className="text-xs text-neutral-500">
                Page <strong>{currentPage}</strong> of{" "}
                <strong>{totalPages}</strong>
              </p>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setCurrentPage(1)}
                  disabled={currentPage === 1}
                  className="p-2 rounded-lg border border-neutral-200 text-neutral-500 hover:bg-neutral-100 transition-all cursor-pointer disabled:opacity-30"
                >
                  <ChevronsLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="p-2 rounded-lg border border-neutral-200 text-neutral-500 hover:bg-neutral-100 transition-all cursor-pointer disabled:opacity-30"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={currentPage === totalPages}
                  className="p-2 rounded-lg border border-neutral-200 text-neutral-500 hover:bg-neutral-100 transition-all cursor-pointer disabled:opacity-30"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setCurrentPage(totalPages)}
                  disabled={currentPage === totalPages}
                  className="p-2 rounded-lg border border-neutral-200 text-neutral-500 hover:bg-neutral-100 transition-all cursor-pointer disabled:opacity-30"
                >
                  <ChevronsRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Cancel Modal */}
      <CancelModal
        isOpen={cancelModal.isOpen}
        orderNumber={cancelModal.orderNumber}
        onConfirm={handleCancelOrder}
        onCancel={() =>
          setCancelModal({ isOpen: false, orderId: null, orderNumber: "" })
        }
        isCancelling={isCancelling}
      />
    </div>
  );
}

export default OrderDetailes;
