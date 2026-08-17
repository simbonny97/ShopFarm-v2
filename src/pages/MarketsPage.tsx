import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { useProducts } from "@/context/ProductsContext";
import { MARKET_EMOJIS, MARKETS } from "@/constants/markets";

export function MarketsPage() {
  const { products } = useProducts();

  const countFor = (marketId: string) =>
    products.filter((product) => product.marketId === marketId).length;

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <header className="max-w-2xl">
        <h1 className="text-2xl font-extrabold tracking-tight text-brand-950 sm:text-3xl">
          Abuja markets
        </h1>
        <p className="mt-2 text-sm leading-6 text-stone-600">
          Browse produce from sellers at any of these markets and have it
          delivered to you.
        </p>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {MARKETS.map((market) => (
          <Link
            key={market.id}
            to={`/marketplace?market=${market.id}`}
            className="group flex items-center gap-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition-colors hover:border-brand-300 hover:bg-brand-50"
          >
            <span
              className="grid size-14 shrink-0 place-items-center rounded-2xl bg-brand-50 text-3xl"
              aria-hidden="true"
            >
              {MARKET_EMOJIS[market.id]}
            </span>
            <div className="flex-1">
              <p className="font-bold text-brand-950">{market.name}</p>
              <p className="text-sm text-stone-500">
                {countFor(market.id)}{" "}
                {countFor(market.id) === 1 ? "product" : "products"}
              </p>
            </div>
            <ArrowRight
              className="size-5 text-stone-300 transition-colors group-hover:text-brand-700"
              aria-hidden="true"
            />
          </Link>
        ))}
      </div>
    </section>
  );
}
