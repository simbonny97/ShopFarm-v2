import { BRAND, TAGLINES } from "@/branding";

export function AboutPage() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="max-w-3xl">
        <h1 className="text-3xl font-extrabold tracking-tight text-brand-950 sm:text-4xl">
          About {BRAND.name}
        </h1>
        <p className="mt-4 text-lg leading-8 text-stone-600">
          {BRAND.name} is a marketplace built to shorten the distance between
          farmers and the families who eat what they grow. We believe fresh food
          should be the default, not the exception.
        </p>
        <p className="mt-4 text-lg leading-8 text-stone-600">
          This page is under construction. Soon you will find our story, our
          farmers, and our commitments to sustainability.
        </p>
      </div>

      <div className="mt-12 rounded-2xl border border-brand-100 bg-white p-8 shadow-sm">
        <h2 className="text-sm font-semibold uppercase tracking-widest text-brand-600">
          One promise, four languages
        </h2>
        <ul className="mt-4 space-y-3">
          {TAGLINES.map((t) => (
            <li key={t.locale} className="flex flex-col gap-1 sm:flex-row sm:gap-3">
              <span className="w-24 shrink-0 text-sm font-semibold text-brand-900">
                {t.label}
              </span>
              <span className="text-sm text-stone-600">{t.tagline}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
