import { Link, useNavigate } from "react-router";
import { ShoppingCart } from "lucide-react";
import type { Product } from "@/types";
import { formatNaira } from "@/utils/format";
import { ProductImage } from "@/components/ui/ProductImage";
import { Rating } from "@/components/ui/Rating";
import { useCart } from "@/context/CartContext";

export function ProductCard({ product }: { product: Product }) {
  const navigate = useNavigate();
  const { addToCart, buyNow } = useCart();
  const outOfStock = !product.inStock || product.quantity <= 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition-shadow hover:shadow-md">
      <Link
        to={`/product/${product.id}`}
        className="relative block overflow-hidden"
        aria-label={`View ${product.name}`}
      >
        <ProductImage
          src={product.imageUrl}
          alt={product.name}
          className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {product.organic && (
          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-wider text-brand-700">
            Organic
          </span>
        )}
        {outOfStock && (
          <span className="absolute inset-0 grid place-items-center bg-white/70 text-sm font-bold text-stone-600">
            Out of stock
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">
              {product.marketName}
            </p>
            <Link
              to={`/product/${product.id}`}
              className="mt-0.5 block text-sm font-bold text-brand-950 hover:text-brand-700"
            >
              {product.name}
            </Link>
          </div>
          <Rating rating={product.rating} />
        </div>

        <div className="mt-auto pt-4">
          <p className="text-lg font-extrabold text-brand-950">
            {formatNaira(product.price)}
            <span className="ml-1 text-xs font-medium text-stone-500">
              {product.unit}
            </span>
          </p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              disabled={outOfStock}
              onClick={() => {
                buyNow(product);
                navigate("/checkout");
              }}
              className="flex-1 rounded-xl bg-brand-700 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Buy Now
            </button>
            <button
              type="button"
              disabled={outOfStock}
              onClick={() => addToCart(product)}
              aria-label={`Add ${product.name} to cart`}
              className="grid size-9 shrink-0 place-items-center rounded-xl border border-brand-200 text-brand-700 transition-colors hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ShoppingCart className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
