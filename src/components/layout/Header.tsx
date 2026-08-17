import { useLocation, useNavigate, Link, NavLink } from "react-router";
import { ArrowLeft, ShoppingCart } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { getNavItems } from "@/data/navigation";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { initialsOf } from "@/utils/format";

function resolveTitle(pathname: string): string {
  if (pathname === "/") return "Home";
  if (pathname === "/marketplace") return "Marketplace";
  if (pathname === "/markets") return "Markets";
  if (pathname.startsWith("/product/")) return "Product Details";
  if (pathname === "/checkout") return "Checkout";
  if (pathname === "/orders") return "Orders";
  if (pathname === "/account") return "Account";
  if (pathname === "/login") return "Log in";
  if (pathname === "/signup") return "Create account";
  if (pathname === "/seller") return "Seller Dashboard";
  if (pathname === "/seller/products") return "My Products";
  if (pathname === "/seller/products/new") return "Add Product";
  if (pathname.match(/^\/seller\/products\/.+\/edit$/)) return "Edit Product";
  if (pathname === "/seller/orders") return "My Orders";
  if (pathname === "/about") return "About";
  if (pathname === "/contact") return "Contact";
  return "ShopFarm";
}

function hasBackButton(pathname: string): boolean {
  return (
    pathname.startsWith("/product/") ||
    pathname === "/checkout" ||
    pathname === "/seller/products" ||
    pathname === "/seller/products/new" ||
    pathname.match(/^\/seller\/products\/.+\/edit$/) !== null ||
    pathname === "/seller/orders"
  );
}

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
    isActive
      ? "text-brand-800"
      : "text-stone-600 hover:bg-brand-50 hover:text-brand-800"
  }`;

export function Header() {
  const { user } = useAuth();
  const { itemsCount, openCart } = useCart();
  const location = useLocation();
  const navigate = useNavigate();
  const title = resolveTitle(location.pathname);
  const showBack = hasBackButton(location.pathname);
  const navItems = getNavItems(user?.role ?? null);
  const accountTo = user?.role === "seller" ? "/seller" : "/account";

  const goBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/");
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
        {/* Mobile: back button or logo */}
        <div className="flex min-w-0 items-center md:flex-1">
          {showBack ? (
            <button
              type="button"
              onClick={goBack}
              aria-label="Go back"
              className="grid size-9 shrink-0 -ml-2 place-items-center rounded-lg text-stone-600 transition-colors hover:bg-stone-100 md:hidden"
            >
              <ArrowLeft className="size-5" aria-hidden="true" />
            </button>
          ) : (
            <div className="-ml-2 md:ml-0">
              <Logo />
            </div>
          )}
          {/* Mobile centered title */}
          {showBack && (
            <h1 className="flex-1 truncate text-center text-base font-bold text-brand-950 md:hidden">
              {title}
            </h1>
          )}
        </div>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={navLinkClass}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={openCart}
            aria-label={`Open cart, ${itemsCount} items`}
            className="relative grid size-10 place-items-center rounded-lg text-stone-700 transition-colors hover:bg-stone-100"
          >
            <ShoppingCart className="size-5" aria-hidden="true" />
            {itemsCount > 0 && (
              <span className="absolute right-0.5 top-0.5 grid min-w-4.5 place-items-center rounded-full bg-brand-700 px-1 text-[0.65rem] font-bold text-white">
                {itemsCount}
              </span>
            )}
          </button>

          {user ? (
            <Link
              to={accountTo}
              aria-label={`Account for ${user.fullName}`}
              className="grid size-10 place-items-center rounded-full bg-brand-700 text-sm font-bold text-white transition-colors hover:bg-brand-800"
            >
              {initialsOf(user.fullName)}
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="hidden rounded-lg px-3 py-2 text-sm font-medium text-stone-600 transition-colors hover:text-brand-800 md:block"
              >
                Log in
              </Link>
              <Link
                to="/signup"
                className="hidden rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-800 md:block"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
