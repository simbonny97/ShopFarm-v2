import { useEffect, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { ShoppingBasket, Store } from "lucide-react";
import type { UserRole } from "@/types";
import { BRAND } from "@/branding";
import { useAuth } from "@/context/AuthContext";

type Mode = "login" | "signup";

interface AuthScreenProps {
  mode: Mode;
}

const ROLE_OPTIONS: { value: UserRole; label: string; description: string }[] = [
  {
    value: "buyer",
    label: "Buyer",
    description: "I want to shop fresh produce",
  },
  {
    value: "seller",
    label: "Seller",
    description: "I want to sell from my farm",
  },
];

export function AuthScreen({ mode }: AuthScreenProps) {
  const { user, loading, login, signup } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isLogin = mode === "login";

  const params = new URLSearchParams(location.search);
  const initialRole: UserRole =
    params.get("role") === "seller" ? "seller" : "buyer";

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>(initialRole);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      navigate(user.role === "seller" ? "/seller" : "/", { replace: true });
    }
  }, [user, navigate]);

  if (loading || user) {
    return (
      <div className="grid min-h-[60vh] place-items-center">
        <span
          role="status"
          aria-label="Loading"
          className="size-8 animate-spin rounded-full border-4 border-brand-100 border-t-brand-700"
        />
      </div>
    );
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const authed = isLogin
        ? await login({ email, password })
        : await signup({ fullName, email, password, phone, role });
      navigate(authed.role === "seller" ? "/seller" : "/", { replace: true });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const fieldClass =
    "w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm text-brand-950 placeholder:text-stone-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-200";

  return (
    <section className="mx-auto w-full max-w-md px-4 py-12 sm:py-16">
      <div className="text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand-700 text-white shadow-sm">
          <Store className="size-7" aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-brand-950">
          {isLogin ? "Welcome back" : `Create your ${BRAND.name} account`}
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          {isLogin
            ? "Log in to browse and order fresh produce."
            : "Farm to table — join as a buyer or a seller."}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-8 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm"
        noValidate
      >
        {!isLogin && (
          <div className="mb-4">
            <label
              htmlFor="fullName"
              className="mb-1.5 block text-sm font-semibold text-brand-950"
            >
              Full Name
            </label>
            <input
              id="fullName"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Ada Eze"
              autoComplete="name"
              required
              className={fieldClass}
            />
          </div>
        )}

        <div className="mb-4">
          <label
            htmlFor="email"
            className="mb-1.5 block text-sm font-semibold text-brand-950"
          >
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            required
            className={fieldClass}
          />
        </div>

        {!isLogin && (
          <div className="mb-4">
            <label
              htmlFor="phone"
              className="mb-1.5 block text-sm font-semibold text-brand-950"
            >
              Phone Number
            </label>
            <input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+234 800 000 0000"
              autoComplete="tel"
              required
              className={fieldClass}
            />
          </div>
        )}

        <div className="mb-4">
          <label
            htmlFor="password"
            className="mb-1.5 block text-sm font-semibold text-brand-950"
          >
            Password
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={isLogin ? "Your password" : "At least 6 characters"}
            autoComplete={isLogin ? "current-password" : "new-password"}
            required
            minLength={6}
            className={fieldClass}
          />
        </div>

        {!isLogin && (
          <fieldset className="mb-4">
            <legend className="mb-1.5 block text-sm font-semibold text-brand-950">
              I want to join as a
            </legend>
            <div className="grid grid-cols-2 gap-2">
              {ROLE_OPTIONS.map((option) => {
                const selected = role === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setRole(option.value)}
                    aria-pressed={selected}
                    className={`flex flex-col items-center gap-1 rounded-xl border px-3 py-3 text-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
                      selected
                        ? "border-brand-700 bg-brand-700 text-white"
                        : "border-stone-200 bg-white text-stone-700 hover:border-brand-300"
                    }`}
                  >
                    {option.value === "buyer" ? (
                      <ShoppingBasket
                        className={`size-5 ${selected ? "text-brand-100" : "text-brand-600"}`}
                        aria-hidden="true"
                      />
                    ) : (
                      <Store
                        className={`size-5 ${selected ? "text-brand-100" : "text-brand-600"}`}
                        aria-hidden="true"
                      />
                    )}
                    <span className="text-sm font-bold">{option.label}</span>
                    <span
                      className={`text-[0.65rem] leading-tight ${
                        selected ? "text-brand-100" : "text-stone-500"
                      }`}
                    >
                      {option.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}

        {error && (
          <p
            role="alert"
            className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-brand-700 px-4 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting
            ? "Please wait…"
            : isLogin
              ? "Log in"
              : "Create account"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-stone-600">
        {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
        <Link
          to={isLogin ? "/signup" : "/login"}
          className="font-semibold text-brand-700 hover:underline"
        >
          {isLogin ? "Sign up" : "Log in"}
        </Link>
      </p>
    </section>
  );
}
