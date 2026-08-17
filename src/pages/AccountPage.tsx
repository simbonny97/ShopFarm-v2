import { Link, useNavigate } from "react-router";
import {
  ChevronRight,
  LayoutDashboard,
  LogOut,
  MapPin,
  Package,
  PackagePlus,
  ShoppingBag,
  Store,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { initialsOf, titleCase } from "@/utils/format";

export function AccountPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const onLogout = async () => {
    await logout();
    navigate("/");
  };

  const menuItems = [
    ...(user.role === "buyer"
      ? [
          { to: "/orders", label: "My Orders", icon: Package },
          { to: "/marketplace", label: "Marketplace", icon: ShoppingBag },
        ]
      : [
          { to: "/seller", label: "Seller Dashboard", icon: LayoutDashboard },
          { to: "/seller/products", label: "My Products", icon: Package },
          { to: "/seller/products/new", label: "Add Product", icon: PackagePlus },
          { to: "/seller/orders", label: "My Orders", icon: ShoppingBag },
        ]),
    { to: "/markets", label: "Markets", icon: MapPin },
    ...(user.role === "buyer"
      ? [{ to: "/signup?role=seller", label: "Become a Seller", icon: Store }]
      : []),
  ];

  return (
    <section className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <h1 className="text-2xl font-extrabold tracking-tight text-brand-950 sm:text-3xl">
        Account
      </h1>

      <div className="mt-6 flex items-center gap-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        <span className="grid size-14 shrink-0 place-items-center rounded-full bg-brand-700 text-lg font-bold text-white">
          {initialsOf(user.fullName)}
        </span>
        <div className="min-w-0">
          <p className="truncate font-bold text-brand-950">{user.fullName}</p>
          <p className="truncate text-sm text-stone-500">{user.email}</p>
          {user.phone && <p className="text-xs text-stone-500">{user.phone}</p>}
        </div>
        <span className="ml-auto shrink-0 rounded-full bg-brand-100 px-3 py-1 text-xs font-bold uppercase tracking-wide text-brand-800">
          {titleCase(user.role)}
        </span>
      </div>

      <nav className="mt-4 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm" aria-label="Account menu">
        <ul className="divide-y divide-stone-100">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.label}>
                <Link
                  to={item.to}
                  className="flex items-center gap-3 px-5 py-4 text-sm font-semibold text-brand-950 transition-colors hover:bg-brand-50"
                >
                  <Icon className="size-5 text-brand-700" aria-hidden="true" />
                  {item.label}
                  <ChevronRight className="ml-auto size-4 text-stone-300" aria-hidden="true" />
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <button
        type="button"
        onClick={onLogout}
        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-3 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50"
      >
        <LogOut className="size-4" aria-hidden="true" />
        Log out
      </button>
    </section>
  );
}
