import { Link } from "react-router";

export function NotFoundPage() {
  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col items-center px-4 py-24 text-center sm:px-6">
      <p className="text-6xl font-extrabold text-brand-700">404</p>
      <h1 className="mt-4 text-2xl font-bold text-brand-950">
        Page not found
      </h1>
      <p className="mt-2 text-stone-600">
        The page you are looking for does not exist.
      </p>
      <Link
        to="/"
        className="mt-8 rounded-xl bg-brand-700 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-800"
      >
        Back to home
      </Link>
    </section>
  );
}
