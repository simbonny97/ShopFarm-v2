import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { MapPin, ShoppingBasket } from "lucide-react";
import type { NewOrder, OrderItem, QuantitySize } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useOrders } from "@/context/OrdersContext";
import { useToast } from "@/context/ToastContext";
import { useProducts } from "@/context/ProductsContext";
import { ProductImage } from "@/components/ui/ProductImage";
import { QuantitySizeSelector } from "@/components/ui/QuantitySizeSelector";
import { MARKETS } from "@/constants/markets";
import { calculateDeliveryFee } from "@/utils/deliveryCalculator";
import { formatNaira } from "@/utils/format";

export function CheckoutPage() {
  const { user } = useAuth();
  const { cart, subtotal, clearCart } = useCart();
  const { createOrders } = useOrders();
  const { showToast } = useToast();
  const { fetchProductById } = useProducts();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.fullName ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [address, setAddress] = useState("");
  const [deliveryMarketId, setDeliveryMarketId] = useState("");
  const [sizes, setSizes] = useState<Record<string, QuantitySize>>({});
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (cart.length === 0) {
    return (
      <section className="mx-auto flex w-full max-w-6xl flex-col items-center px-4 py-24 text-center">
        <ShoppingBasket className="size-12 text-stone-300" aria-hidden="true" />
        <h1 className="mt-4 text-2xl font-bold text-brand-950">Your cart is empty</h1>
        <p className="mt-2 text-sm text-stone-600">
          Add fresh produce from the marketplace to start checkout.
        </p>
        <Link
          to="/marketplace"
          className="mt-8 rounded-xl bg-brand-700 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-800"
        >
          Browse marketplace
        </Link>
      </section>
    );
  }

  const feeFor = (productId: string, marketId: string) => {
    const size = sizes[productId] ?? "medium";
    return calculateDeliveryFee(marketId, deliveryMarketId || marketId, size);
  };

  const itemTotal = (productId: string, marketId: string, unitPrice: number, quantity: number) => {
    const fee = feeFor(productId, marketId);
    return unitPrice * quantity + fee.totalDeliveryFee;
  };

  const grandTotal = cart.reduce(
    (sum, item) => sum + itemTotal(item.product.id, item.product.marketId, item.selectedPrice, item.quantity),
    0
  );

  const onPlaceOrder = async (event: FormEvent) => {
    event.preventDefault();
    if (!user) {
      navigate("/login", { state: { from: "/checkout" } });
      return;
    }
    if (!deliveryMarketId) {
      setError("Please select a delivery location.");
      return;
    }
    if (!fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }
    if (fullName.trim().length < 2) {
      setError("Full name must be at least 2 characters.");
      return;
    }
    const phoneDigits = phone.replace(/\D/g, "");
    if (!phone.trim()) {
      setError("Please enter your phone number.");
      return;
    }
    if (phoneDigits.length < 10 || phoneDigits.length > 14) {
      setError("Please enter a valid Nigerian phone number (10-13 digits).");
      return;
    }
    if (!address.trim()) {
      setError("Please enter your delivery address.");
      return;
    }
    if (address.trim().length < 10) {
      setError("Delivery address must be at least 10 characters.");
      return;
    }
    const validMarketIds = MARKETS.map((m) => m.id);
    if (!validMarketIds.includes(deliveryMarketId)) {
      setError("Invalid delivery location selected.");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const groups = new Map<string, NewOrder>();
      for (const item of cart) {
        const size = sizes[item.product.id] ?? "medium";

        // Re-fetch product from Firestore to verify price and availability
        const freshProduct = await fetchProductById(item.product.id);
        if (!freshProduct) {
          setError(`"${item.product.name}" is no longer available.`);
          setSubmitting(false);
          return;
        }
        if (freshProduct.quantity <= 0 || !freshProduct.inStock) {
          setError(`"${freshProduct.name}" is currently out of stock.`);
          setSubmitting(false);
          return;
        }

        const fee = calculateDeliveryFee(freshProduct.marketId, deliveryMarketId, size);
        const orderItem: OrderItem = {
          productId: freshProduct.id,
          productName: freshProduct.name,
          quantitySize: size,
          productPrice: freshProduct.price,
          deliveryFee: fee.totalDeliveryFee,
          total: freshProduct.price * item.quantity + fee.totalDeliveryFee,
        };
        const existing = groups.get(freshProduct.sellerId);
        if (existing) {
          existing.items.push(orderItem);
          existing.sourceMarketId = freshProduct.marketId;
        } else {
          groups.set(freshProduct.sellerId, {
            buyerId: user.uid,
            buyerName: fullName.trim(),
            buyerPhone: phone.trim(),
            buyerAddress: address.trim(),
            sellerId: freshProduct.sellerId,
            sellerName: freshProduct.sellerName,
            sourceMarketId: freshProduct.marketId,
            destinationMarketId: deliveryMarketId,
            items: [orderItem],
          });
        }
      }
      const created = await createOrders([...groups.values()]);
      const numbers = created.map((order) => order.orderNumber).join(", ");
      clearCart();
      showToast(`Order ${numbers} placed successfully!`);
      navigate("/orders");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not place your order. Please try again.";
      if (message.includes("Insufficient inventory") || message.includes("currently unavailable")) {
        setError("This product is currently unavailable. Please refresh and try again.");
      } else {
        setError(message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const fieldClass =
    "w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm text-brand-950 placeholder:text-stone-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-200";

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <h1 className="text-2xl font-extrabold tracking-tight text-brand-950 sm:text-3xl">
        Checkout
      </h1>
      <p className="mt-1 text-sm text-stone-600">
        {cart.length} item{cart.length > 1 ? "s" : ""} · Subtotal{" "}
        {formatNaira(subtotal)}
      </p>

      {!user && (
        <p className="mt-4 rounded-xl border border-sun-300 bg-sun-50 px-4 py-3 text-sm text-sun-600">
          You are checking out as a guest.{" "}
          <Link to="/login" className="font-semibold underline">
            Log in
          </Link>{" "}
          to track your order on your account.
        </p>
      )}

      <form onSubmit={onPlaceOrder} className="mt-6 space-y-6">
        {/* Delivery details */}
        <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-brand-950">Delivery details</h2>
          <div className="mt-4 space-y-4">
            <div>
              <label htmlFor="fullName" className="mb-1.5 block text-sm font-semibold text-brand-950">
                Buyer Full Name
              </label>
              <input
                id="fullName"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
                autoComplete="name"
                required
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor="phone" className="mb-1.5 block text-sm font-semibold text-brand-950">
                Phone Number
              </label>
              <input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+234 800 000 0000"
                autoComplete="tel"
                required
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor="address" className="mb-1.5 block text-sm font-semibold text-brand-950">
                Delivery Address
              </label>
              <textarea
                id="address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House number, street, area, Abuja"
                rows={2}
                required
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor="deliveryMarket" className="mb-1.5 block text-sm font-semibold text-brand-950">
                Delivery Location
              </label>
              <div className="relative">
                <MapPin
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-stone-400"
                  aria-hidden="true"
                />
                <select
                  id="deliveryMarket"
                  value={deliveryMarketId}
                  onChange={(e) => setDeliveryMarketId(e.target.value)}
                  className={`${fieldClass} pl-9`}
                  required
                >
                  <option value="">Select nearest market</option>
                  {MARKETS.map((market) => (
                    <option key={market.id} value={market.id}>
                      {market.name}
                    </option>
                  ))}
                </select>
              </div>
              <p className="mt-1 text-xs text-stone-500">
                Delivery fees are calculated from each seller&apos;s market to this location.
              </p>
            </div>
          </div>
        </section>

        {/* Items */}
        <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-brand-950">Your items</h2>
          <ul className="mt-4 divide-y divide-stone-100">
            {cart.map((item) => {
              const fee = feeFor(item.product.id, item.product.marketId);
              return (
                <li key={item.product.id} className="py-4">
                  <div className="flex gap-3">
                    <ProductImage
                      src={item.product.imageUrl}
                      alt={item.product.name}
                      className="size-16 shrink-0 rounded-xl object-cover"
                    />
                    <div className="flex-1">
                      <p className="text-sm font-bold text-brand-950">{item.product.name}</p>
                      <p className="text-xs text-stone-500">{item.sellerName}</p>
                      <p className="mt-1 text-sm font-extrabold text-brand-950">
                        {formatNaira(item.selectedPrice)}
                        <span className="ml-1 text-xs font-medium text-stone-500">
                          × {item.quantity}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-3">
                    <p className="mb-1.5 text-xs font-semibold text-brand-950">Quantity Size</p>
                    <QuantitySizeSelector
                      value={sizes[item.product.id] ?? "medium"}
                      onChange={(size) =>
                        setSizes((prev) => ({ ...prev, [item.product.id]: size }))
                      }
                    />
                  </div>

                  <div className="mt-3 rounded-xl bg-brand-50 px-3 py-2 text-xs text-stone-600">
                    <p>Base delivery fee: {formatNaira(fee.baseFee)}</p>
                    <p>Quantity surcharge: {formatNaira(fee.quantitySurcharge)}</p>
                    <p className="font-semibold text-brand-800">
                      Item total: {formatNaira(itemTotal(item.product.id, item.product.marketId, item.selectedPrice, item.quantity))}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Summary */}
        <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-brand-950">Summary</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between text-stone-600">
              <dt>Products</dt>
              <dd className="font-semibold text-brand-950">{formatNaira(subtotal)}</dd>
            </div>
            <div className="flex justify-between text-stone-600">
              <dt>Delivery fees</dt>
              <dd className="font-semibold text-brand-950">
                {formatNaira(grandTotal - subtotal)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-stone-100 pt-2 text-base">
              <dt className="font-bold text-brand-950">Total Amount</dt>
              <dd className="font-extrabold text-brand-950">{formatNaira(grandTotal)}</dd>
            </div>
          </dl>
        </section>

        {error && (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-brand-700 px-4 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Placing order…" : "Place Order"}
        </button>
      </form>
    </div>
  );
}
