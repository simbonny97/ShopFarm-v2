import { useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router";
import { Loader2, PackageSearch, Search, ShoppingCart } from "lucide-react";
import { useProducts } from "@/context/ProductsContext";
import { useCart } from "@/context/CartContext";
import { ProductCard } from "@/components/product/ProductCard";
import { MARKETS } from "@/constants/markets";
import { PRODUCT_CATEGORIES } from "@/data/marketplace";

export function MarketplacePage() {
  const { products, loading, error } = useProducts();
  const { openCart, itemsCount } = useCart();
  const [searchParams, setSearchParams] = useSearchParams();

  const category = searchParams.get("category") ?? "";
  const marketId = searchParams.get("market") ?? "";
  const urlQuery = searchParams.get("q") ?? "";

  const [query, setQuery] = useState(urlQuery);

  useEffect(() => {
    setQuery(urlQuery);
  }, [urlQuery]);

  const filtered = products.filter((product) => {
    if (category && product.category !== category) return false;
    if (marketId && product.marketId !== marketId) return false;
    const q = query.trim().toLowerCase();
    if (q) {
      const haystack = `${product.name} ${product.description} ${product.marketName}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  const setFilter = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    setSearchParams(next);
  };

  const onSearch = (event: FormEvent) => {
    event.preventDefault();
    setFilter("q", query.trim());
  };

  const chipClass = (active: boolean) =>
    `rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
      active
        ? "border-brand-700 bg-brand-700 text-white"
        : "border-stone-200 bg-white text-stone-600 hover:border-brand-300"
    }`;

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <header className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-brand-950 sm:text-3xl">
            Marketplace
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Fresh produce from sellers across Abuja.
          </p>
        </div>
        <button
          type="button"
          onClick={openCart}
          aria-label={`Open cart, ${itemsCount} items`}
          className="relative grid size-11 place-items-center rounded-xl border border-stone-200 bg-white text-brand-700 shadow-sm transition-colors hover:border-brand-300"
        >
          <ShoppingCart className="size-5" aria-hidden="true" />
          {itemsCount > 0 && (
            <span className="absolute -right-1.5 -top-1.5 grid min-w-5 place-items-center rounded-full bg-brand-700 px-1.5 py-0.5 text-[0.65rem] font-bold text-white">
              {itemsCount}
            </span>
          )}
        </button>
      </header>

      {/* Search */}
      <form
        onSubmit={onSearch}
        className="mt-6 flex items-center gap-2 rounded-2xl border border-stone-200 bg-white p-2 shadow-sm focus-within:border-brand-400 focus-within:ring-2 focus-within:ring-brand-100"
      >
        <Search className="ml-2 size-5 shrink-0 text-stone-400" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search products…"
          aria-label="Search products"
          className="w-full bg-transparent text-sm text-brand-950 placeholder:text-stone-400 focus:outline-none"
        />
        <button
          type="submit"
          className="rounded-xl bg-brand-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-800"
        >
          Search
        </button>
      </form>

      {/* Filters */}
      <div className="mt-4 space-y-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Category filter">
          <button
            type="button"
            onClick={() => setFilter("category", "")}
            className={chipClass(!category)}
          >
            All
          </button>
          {PRODUCT_CATEGORIES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter("category", item)}
              className={chipClass(category === item)}
            >
              {item}
            </button>
          ))}
        </div>

        <label className="block max-w-xs">
          <span className="sr-only">Filter by market</span>
          <select
            value={marketId}
            onChange={(e) => setFilter("market", e.target.value)}
            className="w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm text-brand-950 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-200"
          >
            <option value="">All markets</option>
            {MARKETS.map((market) => (
              <option key={market.id} value={market.id}>
                {market.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Loading */}
      {loading && (
        <div className="mt-16 flex flex-col items-center gap-3 text-center">
          <Loader2 className="size-10 animate-spin text-brand-600" aria-hidden="true" />
          <p className="font-semibold text-brand-950">Loading products…</p>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="mt-16 flex flex-col items-center gap-3 text-center">
          <PackageSearch className="size-12 text-red-300" aria-hidden="true" />
          <p className="font-semibold text-red-700">Something went wrong</p>
          <p className="text-sm text-stone-500">{error}</p>
        </div>
      )}

      {/* Grid */}
      {!loading && !error && (
        <>
          {filtered.length === 0 ? (
            <div className="mt-16 flex flex-col items-center gap-3 text-center">
              <PackageSearch className="size-12 text-stone-300" aria-hidden="true" />
              <p className="font-semibold text-brand-950">
                {products.length === 0
                  ? "No products available yet."
                  : "No products found"}
              </p>
              <p className="text-sm text-stone-500">
                {products.length === 0
                  ? "Check back soon — sellers are adding products daily."
                  : "Try a different search or clear your filters."}
              </p>
              {products.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSearchParams(new URLSearchParams())}
                  className="mt-2 rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-800"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}
