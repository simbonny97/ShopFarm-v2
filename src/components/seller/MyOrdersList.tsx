import { useEffect, useState, useCallback } from "react";
import { PackageOpen } from "lucide-react";
import type { Order, OrderStatus } from "@/types";
import { useOrders } from "@/context/OrdersContext";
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

const VALID_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PROCESSING", "CANCELLED"],
  PROCESSING: ["READY"],
  READY: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

export function MyOrdersList({ sellerId }: { sellerId: string }) {
  const { getSellerOrders, updateOrderStatus } = useOrders();
  const [mine, setMine] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const orders = await getSellerOrders(sellerId);
        if (!cancelled) setMine(orders);
      } catch {
        // silently fail — show empty state
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [sellerId, getSellerOrders]);

  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(null), 5000);
    return () => clearTimeout(timer);
  }, [feedback]);

  const handleStatusChange = useCallback(async (orderId: string, newStatus: OrderStatus) => {
    setUpdatingId(orderId);
    setFeedback(null);
    try {
      await updateOrderStatus(orderId, newStatus);
      setMine((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
      );
      setFeedback({ type: "success", message: `Status updated to ${newStatus}.` });
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof Error ? err.message : "Failed to update status.",
      });
    } finally {
      setUpdatingId(null);
    }
  }, [updateOrderStatus]);

  if (loading) {
    return (
      <div className="flex justify-center py-10">
        <div className="size-8 animate-spin rounded-full border-4 border-brand-200 border-t-brand-700" />
      </div>
    );
  }

  if (mine.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center">
        <PackageOpen className="size-10 text-stone-300" aria-hidden="true" />
        <p className="font-semibold text-brand-950">No orders yet</p>
        <p className="text-sm text-stone-500">
          Orders for your products will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {feedback && (
        <div
          className={`rounded-xl px-4 py-3 text-sm font-semibold ${
            feedback.type === "success"
              ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {feedback.message}
        </div>
      )}

      {mine.map((order: Order) => {
        const orderTotal = order.items.reduce((sum, item) => sum + item.total, 0);
        const allowedNext = VALID_TRANSITIONS[order.status] ?? [];
        const isUpdating = updatingId === order.id;

        return (
          <article
            key={order.id}
            className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-bold text-brand-950">{order.orderNumber}</p>
                <p className="text-xs text-stone-500">{formatDate(order.createdAt)}</p>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${STATUS_STYLES[order.status]}`}
                >
                  {order.status}
                </span>
                {allowedNext.length > 0 && (
                  <label className="flex items-center gap-1">
                    <span className="sr-only">Update status</span>
                    <select
                      value=""
                      disabled={isUpdating}
                      onChange={(e) => {
                        const val = e.target.value as OrderStatus;
                        if (val) void handleStatusChange(order.id, val);
                      }}
                      className="rounded-lg border border-stone-300 bg-white px-2 py-1 text-xs font-semibold text-brand-950 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-200 disabled:opacity-50"
                    >
                      <option value="">Update…</option>
                      {allowedNext.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                {isUpdating && (
                  <div className="size-4 animate-spin rounded-full border-2 border-brand-200 border-t-brand-700" />
                )}
              </div>
            </div>

            <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-stone-500">Buyer</dt>
                <dd className="font-semibold text-brand-950">{order.buyerName}</dd>
                <dd className="text-xs text-stone-500">{order.buyerPhone}</dd>
              </div>
              <div>
                <dt className="text-xs text-stone-500">Delivery address</dt>
                <dd className="text-xs leading-5 text-stone-700">{order.buyerAddress}</dd>
              </div>
              {order.items.map((item, idx) => (
                <div key={`${order.id}-item-${idx}`}>
                  <dt className="text-xs text-stone-500">
                    Product{order.items.length > 1 ? ` ${idx + 1}` : ""}
                  </dt>
                  <dd className="font-semibold text-brand-950">
                    {item.productName}
                    <span className="ml-1 text-xs font-medium text-stone-500">
                      · {item.quantitySize}
                    </span>
                  </dd>
                  <dd className="text-xs text-stone-700">
                    Price {formatNaira(item.productPrice)} · Delivery{" "}
                    {formatNaira(item.deliveryFee)}
                  </dd>
                </div>
              ))}
              <div>
                <dt className="text-xs text-stone-500">Market</dt>
                <dd className="text-xs text-stone-700">
                  {getMarketName(order.sourceMarketId)} → {getMarketName(order.destinationMarketId)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-stone-500">Total amount</dt>
                <dd className="text-base font-extrabold text-brand-950">
                  {formatNaira(orderTotal)}
                </dd>
              </div>
            </dl>
          </article>
        );
      })}
    </div>
  );
}
