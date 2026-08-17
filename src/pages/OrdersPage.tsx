import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { PackageOpen, RotateCcw, ChevronDown, ChevronUp } from "lucide-react";
import type { Order, OrderStatus } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { useOrders } from "@/context/OrdersContext";
import { useCart } from "@/context/CartContext";
import { useProducts } from "@/context/ProductsContext";
import { getMarketName } from "@/constants/markets";
import { formatDate, formatNaira } from "@/utils/format";

const STATUS_STYLES: Record<OrderStatus, string> = {
  PENDING: "bg-sun-100 text-sun-600",
  CONFIRMED: "bg-brand-100 text-brand-800",
  PROCESSING: "bg-blue-100 text-blue-700",
  READY: "bg-emerald-100 text-emerald-700",
  DELIVERED: "bg-sun-500 text-white",
  CANCELLED: "bg-red-100 text-red-700",
};

export function OrdersPage() {
  const { user } = useAuth();
  const { getBuyerOrders } = useOrders();
  const { products } = useProducts();
  const { addToCart, clearCart } = useCart();
  const navigate = useNavigate();

  const [myOrders, setMyOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const orders = await getBuyerOrders(user.uid);
        if (!cancelled) setMyOrders(orders);
      } catch (err) {
        if (!cancelled)
          setError(
            err instanceof Error ? err.message : "Failed to load orders."
          );
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user, getBuyerOrders]);

  const repeatOrder = (order: Order) => {
    clearCart();
    for (const item of order.items) {
      const product = products.find((candidate) => candidate.id === item.productId);
      if (product) addToCart(product, item.productPrice);
    }
    navigate("/checkout");
  };

  const toggleExpand = (orderId: string) => {
    setExpandedId((prev) => (prev === orderId ? null : orderId));
  };

  if (loading) {
    return (
      <section className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <h1 className="text-2xl font-extrabold tracking-tight text-brand-950 sm:text-3xl">
          Your Orders
        </h1>
        <div className="mt-16 flex justify-center">
          <div className="size-8 animate-spin rounded-full border-4 border-brand-200 border-t-brand-700" />
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <h1 className="text-2xl font-extrabold tracking-tight text-brand-950 sm:text-3xl">
        Your Orders
      </h1>

      {error && (
        <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      {myOrders.length === 0 ? (
        <div className="mt-16 flex flex-col items-center gap-3 text-center">
          <PackageOpen className="size-12 text-stone-300" aria-hidden="true" />
          <p className="font-semibold text-brand-950">No orders yet</p>
          <p className="text-sm text-stone-500">
            When you place an order it will show up here.
          </p>
          <Link
            to="/marketplace"
            className="mt-2 rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-800"
          >
            Browse marketplace
          </Link>
        </div>
      ) : (
        <ul className="mt-6 space-y-4">
          {myOrders.map((order) => {
            const orderTotal = order.items.reduce((sum, item) => sum + item.total, 0);
            const isExpanded = expandedId === order.id;

            return (
              <li
                key={order.id}
                className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-brand-950">{order.orderNumber}</p>
                    <p className="text-xs text-stone-500">
                      {formatDate(order.createdAt)} · Deliver to{" "}
                      {getMarketName(order.destinationMarketId)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${STATUS_STYLES[order.status]}`}
                    >
                      {order.status}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleExpand(order.id)}
                      className="grid size-7 place-items-center rounded-lg text-stone-500 transition-colors hover:bg-stone-100"
                      aria-label={isExpanded ? "Collapse details" : "Expand details"}
                    >
                      {isExpanded ? (
                        <ChevronUp className="size-4" />
                      ) : (
                        <ChevronDown className="size-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Order items — always visible */}
                <ul className="mt-4 divide-y divide-stone-100 border-t border-stone-100">
                  {order.items.map((item) => (
                    <li key={item.productId} className="py-3 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-brand-950">
                          {item.productName}
                          <span className="ml-1 text-stone-500">
                            · {item.quantitySize} · ×{" "}
                            {formatNaira(item.productPrice)}
                          </span>
                        </span>
                        <span className="font-semibold text-brand-950">
                          {formatNaira(item.total)}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-stone-500">
                        Delivery fee {formatNaira(item.deliveryFee)}
                      </p>
                    </li>
                  ))}
                </ul>

                {/* Expanded details */}
                {isExpanded && (
                  <div className="mt-3 rounded-xl bg-stone-50 px-4 py-3 text-sm">
                    <dl className="grid grid-cols-2 gap-3">
                      <div>
                        <dt className="text-xs text-stone-500">Seller</dt>
                        <dd className="font-semibold text-brand-950">{order.sellerName}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-stone-500">Delivery location</dt>
                        <dd className="text-brand-950">
                          {getMarketName(order.destinationMarketId)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-stone-500">Order date</dt>
                        <dd className="text-brand-950">{formatDate(order.createdAt)}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-stone-500">Status</dt>
                        <dd className="font-semibold text-brand-950">{order.status}</dd>
                      </div>
                    </dl>
                  </div>
                )}

                <div className="mt-3 flex items-center justify-between border-t border-stone-100 pt-3">
                  <p className="text-sm font-bold text-brand-950">
                    Total: {formatNaira(orderTotal)}
                  </p>
                  <button
                    type="button"
                    onClick={() => repeatOrder(order)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-brand-200 px-3 py-2 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-50"
                  >
                    <RotateCcw className="size-4" aria-hidden="true" />
                    Repeat order
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
