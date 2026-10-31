import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Loader2,
  MapPin,
  Package,
  ArrowLeft,
  Check,
  Truck,
} from "lucide-react";
import { cancelOrder, getOrderById } from "../../services/OrderServices";
import { toast } from "react-hot-toast";

const money = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;

export default function OrderDetail() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getOrderById(orderId);
      if (!result?.success)
        throw new Error(result?.message || "Could not load this order.");
      setOrder(result.order);
    } catch (error) {
      toast.error(error?.message || "Could not load this order.");
    } finally {
      setLoading(false);
    }
  }, [orderId]);
  useEffect(() => {
    load();
  }, [load]);

  const handleCancel = async () => {
    if (!window.confirm(`Cancel order ${order?.orderNumber}?`)) return;
    setCancelling(true);
    try {
      const result = await cancelOrder(orderId);
      if (!result?.success)
        throw new Error(result?.message || "Unable to cancel order.");
      setOrder((current) => ({
        ...current,
        ...result.order,
        status: "CANCELLED",
      }));
      toast.success("Your order has been cancelled.");
    } catch (error) {
      toast.error(error?.message || "Unable to cancel order.");
    } finally {
      setCancelling(false);
    }
  };

  if (loading)
    return (
      <div className="min-h-[60vh] grid place-items-center">
        <Loader2 className="animate-spin text-amber-600" />
      </div>
    );
  if (!order)
    return (
      <div className="max-w-4xl mx-auto px-5 py-20 text-center">
        Order unavailable.{" "}
        <Link className="text-amber-700" to="/orders">
          Return to orders
        </Link>
      </div>
    );
  const address = order.deliveryAddress || {};
  const items = order.orderItems || [];
  const canCancel = ["PLACED", "CONFIRMED"].includes(order.status);
  const milestones = ["PLACED", "CONFIRMED", "PACKED", "SHIPPED", "DELIVERED"];
  const labels = [
    "Order placed",
    "Confirmed",
    "Packed",
    "On the way",
    "Delivered",
  ];
  const stageIndex = milestones.indexOf(order.status);
  return (
    <main className="min-h-screen bg-[#FAFAF8] py-8 sm:py-12 font-body">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-6">
        <Link
          to="/orders"
          className="inline-flex items-center gap-2 text-sm text-neutral-600 hover:text-amber-700"
        >
          <ArrowLeft size={16} /> All orders
        </Link>
        <section className="rounded-3xl bg-white border border-neutral-200 p-6 sm:p-9 shadow-sm">
          <div className="flex flex-wrap justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[.22em] text-amber-700">
                Order details
              </p>
              <h1 className="mt-2 text-3xl font-semibold">
                #{order.orderNumber}
              </h1>
              <p className="mt-2 text-sm text-neutral-500">
                Placed {new Date(order.createdAt).toLocaleString("en-IN")}
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="rounded-full bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-800">
                {order.status?.replaceAll("_", " ")}
              </span>
              {canCancel && (
                <button
                  disabled={cancelling}
                  onClick={handleCancel}
                  className="rounded-full border border-rose-200 px-4 py-2 text-sm text-rose-700 hover:bg-rose-50 disabled:opacity-60"
                >
                  {cancelling ? "Cancelling…" : "Cancel order"}
                </button>
              )}
            </div>
          </div>
        </section>
        {order.status === "CANCELLED" ? (
          <section className="rounded-3xl bg-rose-50 border border-rose-100 p-6 text-rose-800">
            This order was cancelled.
          </section>
        ) : (
          <section className="rounded-3xl bg-white border border-neutral-200 p-6 sm:p-8">
            <h2 className="font-semibold mb-7 flex items-center gap-2">
              <Truck size={18} className="text-amber-700" />
              Order tracking
            </h2>
            <div className="grid grid-cols-5 gap-2">
              {milestones.map((step, index) => {
                const complete = stageIndex >= index;
                return (
                  <div key={step} className="relative text-center">
                    <div
                      className={`mx-auto w-9 h-9 rounded-full grid place-items-center ${complete ? "bg-amber-700 text-white" : "bg-neutral-100 text-neutral-400"}`}
                    >
                      {complete ? (
                        <Check size={16} />
                      ) : (
                        <span className="text-xs">{index + 1}</span>
                      )}
                    </div>
                    <p className="mt-2 text-[10px] sm:text-xs text-neutral-500">
                      {labels[index]}
                    </p>
                    {index < 4 && (
                      <div
                        className={`absolute top-4 left-[60%] w-[80%] h-0.5 ${stageIndex > index ? "bg-amber-600" : "bg-neutral-200"}`}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}
        <div className="grid lg:grid-cols-[1.5fr_1fr] gap-6">
          <section className="rounded-3xl bg-white border border-neutral-200 overflow-hidden">
            <div className="px-6 py-5 border-b flex items-center gap-2">
              <Package size={18} className="text-amber-700" />
              <h2 className="font-semibold">Items in this order</h2>
            </div>
            {items.map((item) => {
              const variant = item.variant || {};
              const product = item.product || {};
              return (
                <div
                  key={item._id}
                  className="px-6 py-5 border-b last:border-0 flex gap-4"
                >
                  <img
                    className="w-20 h-24 rounded-xl object-cover bg-neutral-100"
                    src={
                      variant.coverImage ||
                      variant.images?.[0] ||
                      product.coverImage ||
                      product.images?.[0] ||
                      "/images/hero_banner_1.jpg"
                    }
                    alt={product.name || "Product"}
                    onError={(event) => {
                      event.currentTarget.src = "/images/hero_banner_1.jpg";
                    }}
                  />
                  <div className="flex-1">
                    <h3 className="font-semibold">
                      {product.name || "Aureve product"}
                    </h3>
                    <p className="mt-1 text-sm text-neutral-500">
                      {[variant.color, variant.size && `Size ${variant.size}`]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                    <p className="mt-2 text-sm text-neutral-500">
                      {money(item.sellingPrice)} × {item.quantity}
                    </p>
                  </div>
                  <strong>{money(item.totalPrice)}</strong>
                </div>
              );
            })}
          </section>
          <div className="space-y-6">
            <section className="rounded-3xl bg-white border border-neutral-200 p-6">
              <h2 className="font-semibold mb-4">Delivery address</h2>
              <div className="flex gap-3 text-sm text-neutral-600">
                <MapPin className="shrink-0 text-amber-700" size={18} />
                <div>
                  <p className="font-medium text-neutral-900">
                    {address.fullName}
                  </p>
                  <p>{address.phone}</p>
                  <p className="mt-1">
                    {[
                      address.address,
                      address.city,
                      address.state,
                      address.pincode,
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                </div>
              </div>
            </section>
            <section className="rounded-3xl bg-white border border-neutral-200 p-6">
              <h2 className="font-semibold mb-4">Payment & total</h2>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-neutral-500">Payment method</span>
                  <span>
                    {order.paymentMethod === "RAZORPAY"
                      ? "Online payment"
                      : "Cash on delivery"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Payment status</span>
                  <span>{order.paymentStatus}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Subtotal</span>
                  <span>{money(order.subTotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Delivery</span>
                  <span>
                    {Number(order.deliveryCharges)
                      ? money(order.deliveryCharges)
                      : "Free"}
                  </span>
                </div>
                <div className="border-t pt-4 flex justify-between text-base font-bold">
                  <span>Total</span>
                  <span>{money(order.totalAmount)}</span>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
