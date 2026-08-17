import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowRight, Search, Store } from "lucide-react";
import { TAGLINES } from "@/branding";
import { useProducts } from "@/context/ProductsContext";
import { ProductCard } from "@/components/product/ProductCard";
import { MARKET_EMOJIS, MARKETS } from "@/constants/markets";
import { CATEGORY_EMOJIS, PRODUCT_CATEGORIES } from "@/data/marketplace";

export function HomePage() {
  const { products } = useProducts();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  const featured = [...products].sort((a, b) => b.rating - a.rating).slice(0, 4);

  const onSearch = (event: FormEvent) => {
    event.preventDefault();
    navigate(`/marketplace?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
      {/* Hero */}
      <section className="pt-12 text-center sm:pt-20">
        <span className="inline-flex items-center rounded-full bg-brand-700 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-white">
          {TAGLINES[0].tagline}
        </span>
        <h1 className="mx-auto mt-6 max-w-2xl text-4xl font-extrabold tracking-tight text-brand-950 sm:text-5xl">
          Fresh produce, straight from Abuja&apos;s markets.
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-lg leading-8 text-stone-600">
          {TAGLINES.map((t) => (
            <span key={t.locale} className="mx-1 inline-block">
              <span className="font-semibold text-brand-700">{t.label}</span>:{" "}
              {t.tagline}
            </span>
          ))}
        </p>

        <form
          onSubmit={onSearch}
          className="mx-auto mt-8 flex max-w-md items-center gap-2 rounded-2xl border border-stone-200 bg-white p-2 shadow-sm focus-within:border-brand-400 focus-within:ring-2 focus-within:ring-brand-100"
        >
          <Search className="ml-2 size-5 shrink-0 text-stone-400" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tomatoes, rice, chicken…"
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
      </section>

      {/* Categories */}
      <section className="mt-14">
        <div className="flex items-end justify-between">
          <h2 className="text-xl font-extrabold text-brand-950">Shop by category</h2>
          <Link
            to="/marketplace"
            className="flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline"
          >
            Browse all <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {PRODUCT_CATEGORIES.map((category) => (
            <Link
              key={category}
              to={`/marketplace?category=${encodeURIComponent(category)}`}
              className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm transition-colors hover:border-brand-300 hover:bg-brand-50"
            >
              <span className="text-2xl" aria-hidden="true">
                {CATEGORY_EMOJIS[category]}
              </span>
              <span className="text-sm font-semibold text-brand-950">{category}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured products */}
      <section className="mt-14">
        <h2 className="text-xl font-extrabold text-brand-950">Featured produce</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Markets */}
      <section className="mt-14">
        <div className="flex items-end justify-between">
          <h2 className="text-xl font-extrabold text-brand-950">
            Markets we deliver from
          </h2>
          <Link
            to="/markets"
            className="flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline"
          >
            All markets <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {MARKETS.map((market) => (
            <Link
              key={market.id}
              to={`/marketplace?market=${market.id}`}
              className="flex flex-col items-center gap-2 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm transition-colors hover:border-brand-300 hover:bg-brand-50"
            >
              <span className="text-2xl" aria-hidden="true">
                {MARKET_EMOJIS[market.id]}
              </span>
              <span className="text-sm font-semibold text-brand-950">{market.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Seller CTA */}
      <section className="mt-14 rounded-3xl bg-brand-700 p-8 text-center shadow-sm sm:p-12">
        <Store className="mx-auto size-10 text-brand-200" aria-hidden="true" />
        <h2 className="mt-4 text-2xl font-extrabold text-white sm:text-3xl">
          Sell from your farm or market stall
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-brand-100">
          List your produce, manage your orders and grow your business with
          ShopFarm.
        </p>
        <Link
          to="/signup?role=seller"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-brand-800 transition-colors hover:bg-brand-50"
        >
          Become a seller <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
