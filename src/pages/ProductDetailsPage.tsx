import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { ArrowRight, Leaf, Loader2, MapPin, Phone, ShoppingCart, Store } from "lucide-react";
import { useProducts } from "@/context/ProductsContext";
import { useCart } from "@/context/CartContext";
import { ProductImage } from "@/components/ui/ProductImage";
import { Rating } from "@/components/ui/Rating";
import { initialsOf, formatNaira } from "@/utils/format";
import type { Product } from "@/types";

export function ProductDetailsPage() {
  const { productId = "" } = useParams();
  const navigate = useNavigate();
  const { products, fetchProductById, getOtherSellers } = useProducts();
  const { addToCart, buyNow } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [otherSellers, setOtherSellers] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);

    const cached = products.find((p) => p.id === productId);
    if (cached) {
      setProduct(cached);
      setLoading(false);
      getOtherSellers(cached.name, cached.sellerId).then(
        (others) => { if (active) setOtherSellers(others); },
        () => { /* ignore — other sellers are non-critical */ }
      );
      return () => { active = false; };
    }

    fetchProductById(productId).then(
      (p) => {
        if (!active) return;
        setProduct(p);
        setLoading(false);
        if (p) {
          getOtherSellers(p.name, p.sellerId).then(
            (others) => { if (active) setOtherSellers(others); },
            () => { /* ignore */ }
          );
        }
      },
      (err) => { if (active) { setError(err instanceof Error ? err.message : "Failed to load product."); setLoading(false); } }
    );

    return () => { active = false; };
  }, [productId, products, fetchProductById, getOtherSellers]);

  if (loading) {
    return (
      <section className="mx-auto flex w-full max-w-6xl flex-col items-center px-4 py-24 text-center">
        <Loader2 className="size-10 animate-spin text-brand-600" aria-hidden="true" />
        <p className="mt-4 text-sm font-semibold text-brand-950">Loading product…</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="mx-auto flex w-full max-w-6xl flex-col items-center px-4 py-24 text-center">
        <p className="text-4xl font-extrabold text-red-600">!</p>
        <h1 className="mt-4 text-2xl font-bold text-brand-950">Error loading product</h1>
        <p className="mt-2 text-sm text-stone-600">{error}</p>
        <Link
          to="/marketplace"
          className="mt-8 rounded-xl bg-brand-700 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-800"
        >
          Back to marketplace
        </Link>
      </section>
    );
  }

  if (!product) {
    return (
      <section className="mx-auto flex w-full max-w-6xl flex-col items-center px-4 py-24 text-center">
        <p className="text-4xl font-extrabold text-brand-700">404</p>
        <h1 className="mt-4 text-2xl font-bold text-brand-950">Product not found</h1>
        <Link
          to="/marketplace"
          className="mt-8 rounded-xl bg-brand-700 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-800"
        >
          Back to marketplace
        </Link>
      </section>
    );
  }

  const outOfStock = !product.inStock || product.quantity <= 0;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
        <ProductImage
          src={product.imageUrl}
          alt={product.name}
          className="aspect-[4/3] w-full object-cover"
        />
        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-brand-100 px-3 py-1 text-xs font-bold uppercase tracking-wide text-brand-800">
              {product.category}
            </span>
            {product.organic && (
              <span className="inline-flex items-center gap-1 rounded-full bg-sun-100 px-3 py-1 text-xs font-bold uppercase tracking-wide text-sun-600">
                <Leaf className="size-3" aria-hidden="true" />
                Organic
              </span>
            )}
          </div>

          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-brand-950 sm:text-3xl">
            {product.name}
          </h1>
          <p className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-brand-700">
            <MapPin className="size-4" aria-hidden="true" />
            {product.marketName} Market
          </p>
          <div className="mt-2">
            <Rating rating={product.rating} reviewsCount={product.reviewsCount} />
          </div>

          <p className="mt-4 leading-7 text-stone-600">{product.description}</p>

          <div className="mt-5 flex items-end justify-between rounded-2xl bg-brand-50 p-4">
            <div>
              <p className="text-2xl font-extrabold text-brand-950">
                {formatNaira(product.price)}
                <span className="ml-2 text-sm font-medium text-stone-500">
                  {product.unit}
                </span>
              </p>
              <p className="mt-1 text-sm text-stone-600">
                {product.quantity} available
              </p>
            </div>
          </div>

          <div className="mt-5 flex gap-2">
            <button
              type="button"
              disabled={outOfStock}
              onClick={() => {
                buyNow(product);
                navigate("/checkout");
              }}
              className="flex-1 rounded-xl bg-brand-700 px-4 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Buy Now
            </button>
            <button
              type="button"
              disabled={outOfStock}
              onClick={() => addToCart(product)}
              className="inline-flex items-center gap-2 rounded-xl border border-brand-200 px-4 py-3 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ShoppingCart className="size-4" aria-hidden="true" />
              Add to Cart
            </button>
          </div>
        </div>
      </div>

      {/* Seller card */}
      <div className="mt-4 flex items-center gap-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-brand-700 text-sm font-bold text-white">
          {initialsOf(product.sellerName)}
        </span>
        <div className="flex-1">
          <p className="text-sm font-bold text-brand-950">{product.sellerName}</p>
          <p className="text-xs text-stone-500">Selling at {product.marketName}</p>
        </div>
        <Store className="size-5 text-brand-600" aria-hidden="true" />
      </div>

      {/* Other sellers */}
      <section className="mt-8">
        <h2 className="text-lg font-extrabold text-brand-950">
          Other sellers offering {product.name}
        </h2>
        {otherSellers.length === 0 ? (
          <p className="mt-3 text-sm text-stone-500">
            No other sellers listing this product right now.
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {otherSellers.map((candidate) => (
              <li
                key={candidate.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-full bg-brand-50 text-sm font-bold text-brand-800">
                    {initialsOf(candidate.sellerName)}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-brand-950">
                      {candidate.sellerName}
                    </p>
                    <p className="text-xs text-stone-500">
                      {candidate.marketName} Market ·{" "}
                      <span className="inline-flex items-center gap-1">
                        <Phone className="size-3" aria-hidden="true" />
                        Delivery available
                      </span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <p className="font-extrabold text-brand-950">
                    {formatNaira(candidate.price)}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      buyNow(candidate, candidate.price);
                      navigate("/checkout");
                    }}
                    className="inline-flex items-center gap-1 rounded-xl bg-brand-700 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-800"
                  >
                    Buy <ArrowRight className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
