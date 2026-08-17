import { useEffect } from "react";
import { useNavigate } from "react-router";
import { Minus, Plus, ShoppingBag, Trash2, X, AlertTriangle } from "lucide-react";
import { formatNaira } from "@/utils/format";
import { ProductImage } from "@/components/ui/ProductImage";
import { useCart } from "@/context/CartContext";
import { useProducts } from "@/context/ProductsContext";

export function CartDrawer() {
  const navigate = useNavigate();
  const { products } = useProducts();
  const {
    cart,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeFromCart,
    itemsCount,
    subtotal,
  } = useCart();

  useEffect(() => {
    if (!isCartOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeCart();
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [isCartOpen, closeCart]);

  if (!isCartOpen) return null;

  const getAvailability = (productId: string) => {
    const current = products.find((p) => p.id === productId);
    if (!current) return { available: false, label: "Product no longer exists" };
    if (current.quantity <= 0 || !current.inStock)
      return { available: false, label: "Out of stock" };
    return { available: true, label: "" };
  };

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Shopping cart">
      <button
        type="button"
        onClick={closeCart}
        aria-label="Close cart"
        className="absolute inset-0 h-full w-full bg-stone-900/50"
      />

      <aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-surface shadow-2xl">
        <header className="flex items-center justify-between border-b border-stone-200 bg-white px-4 py-3">
          <h2 className="flex items-center gap-2 text-base font-bold text-brand-950">
            <ShoppingBag className="size-5 text-brand-700" aria-hidden="true" />
            Your Cart
            {itemsCount > 0 && (
              <span className="rounded-full bg-brand-100 px-2 py-0.5 text-xs font-bold text-brand-800">
                {itemsCount}
              </span>
            )}
          </h2>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close cart"
            className="grid size-9 place-items-center rounded-lg text-stone-500 transition-colors hover:bg-stone-100"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </header>

        {cart.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
            <ShoppingBag className="size-12 text-stone-300" aria-hidden="true" />
            <p className="font-semibold text-brand-950">Your cart is empty</p>
            <p className="text-sm text-stone-500">
              Browse the marketplace to add fresh produce.
            </p>
            <button
              type="button"
              onClick={() => {
                closeCart();
                navigate("/marketplace");
              }}
              className="mt-2 rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-800"
            >
              Browse marketplace
            </button>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-stone-100 overflow-y-auto px-4">
              {cart.map((item) => {
                const availability = getAvailability(item.product.id);
                return (
                  <li key={item.product.id} className="flex gap-3 py-4">
                    <ProductImage
                      src={item.product.imageUrl}
                      alt={item.product.name}
                      className="size-20 shrink-0 rounded-xl object-cover"
                    />
                    <div className="flex flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-bold text-brand-950">
                            {item.product.name}
                          </p>
                          <p className="text-xs text-stone-500">
                            {item.sellerName}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.product.id)}
                          aria-label={`Remove ${item.product.name} from cart`}
                          className="grid size-7 place-items-center rounded-lg text-stone-400 transition-colors hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="size-4" aria-hidden="true" />
                        </button>
                      </div>

                      {!availability.available && (
                        <div className="mt-1 flex items-center gap-1 rounded-lg bg-sun-50 px-2 py-1 text-xs text-sun-600">
                          <AlertTriangle className="size-3" aria-hidden="true" />
                          {availability.label}
                        </div>
                      )}

                      <div className="mt-auto flex items-center justify-between pt-2">
                        <div className="inline-flex items-center rounded-lg border border-stone-200">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.product.id, -1)}
                            aria-label="Decrease quantity"
                            className="grid size-8 place-items-center text-stone-600 hover:text-brand-700"
                          >
                            <Minus className="size-3.5" aria-hidden="true" />
                          </button>
                          <span className="min-w-8 text-center text-sm font-bold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.product.id, 1)}
                            aria-label="Increase quantity"
                            className="grid size-8 place-items-center text-stone-600 hover:text-brand-700"
                          >
                            <Plus className="size-3.5" aria-hidden="true" />
                          </button>
                        </div>
                        <p className="text-sm font-extrabold text-brand-950">
                          {formatNaira(item.selectedPrice * item.quantity)}
                        </p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <footer className="border-t border-stone-200 bg-white px-4 py-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-stone-600">Subtotal</span>
                <span className="text-lg font-extrabold text-brand-950">
                  {formatNaira(subtotal)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  closeCart();
                  navigate("/checkout");
                }}
                className="mt-3 w-full rounded-xl bg-brand-700 px-4 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-800"
              >
                Proceed to Checkout
              </button>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
