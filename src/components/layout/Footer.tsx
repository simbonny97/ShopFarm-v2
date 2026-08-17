import { Link } from "react-router";
import { BRAND, TAGLINES } from "@/branding";
import { getNavItems } from "@/data/navigation";

export function Footer() {
  const footerNav = getNavItems(null);
  return (
    <footer className="mt-auto hidden bg-brand-950 text-brand-100 md:block">
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <p className="text-lg font-bold text-white">{BRAND.name}</p>
            <p className="mt-2 max-w-xs text-sm text-brand-200">
              {BRAND.tagline}
            </p>
          </div>

          <nav aria-label="Footer">
            <p className="text-sm font-semibold uppercase tracking-wider text-brand-400">
              Explore
            </p>
            <ul className="mt-3 space-y-2">
              {footerNav.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-sm text-brand-200 transition-colors hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-brand-400">
              Our promise
            </p>
            <ul className="mt-3 space-y-2">
              {TAGLINES.map((t) => (
                <li key={t.locale}>
                  <span className="text-sm text-brand-200">
                    <span className="mr-2 font-medium text-white">{t.label}</span>
                    {t.tagline}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-brand-900 pt-6 text-center text-xs text-brand-400">
          &copy; {new Date().getFullYear()} {BRAND.name}. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
