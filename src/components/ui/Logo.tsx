import { Link } from "react-router";
import { BRAND } from "@/branding";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link
      to="/"
      className={`group inline-flex items-center gap-2 ${className}`}
      aria-label={`${BRAND.name} home`}
    >
      <span className="grid size-9 place-items-center rounded-xl bg-brand-700 text-white shadow-sm transition-colors group-hover:bg-brand-800">
        <svg
          viewBox="0 0 24 24"
          className="size-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 4c3.5 3 5.5 5.6 5.5 8.4A5.5 5.5 0 0 1 12 18a5.5 5.5 0 0 1-5.5-5.6C6.5 9.6 8.5 7 12 4Z" />
          <path d="M12 18v3" />
          <path d="M7 22h10" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-lg font-bold tracking-tight text-brand-900">
          {BRAND.name}
        </span>
        <span className="hidden text-[0.6rem] font-medium uppercase tracking-widest text-brand-600 sm:block">
          {BRAND.tagline}
        </span>
      </span>
    </Link>
  );
}
