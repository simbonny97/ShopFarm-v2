import { NavLink, useLocation } from "react-router";
import {
  Home,
  LayoutDashboard,
  MapPin,
  Package,
  Store,
  User,
  type LucideIcon,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

interface BottomNavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  matchExact?: boolean;
}

export function BottomNav() {
  const { user } = useAuth();
  const location = useLocation();

  const items: BottomNavItem[] = [
    { to: "/", label: "Home", icon: Home, matchExact: true },
    { to: "/marketplace", label: "Marketplace", icon: Store },
    { to: "/markets", label: "Markets", icon: MapPin },
    user?.role === "seller"
      ? { to: "/seller", label: "Dashboard", icon: LayoutDashboard }
      : { to: "/orders", label: "Orders", icon: Package },
    { to: "/account", label: "Account", icon: User },
  ];

  const isActive = (item: BottomNavItem) => {
    if (item.to === "/seller") {
      return (
        location.pathname.startsWith("/seller") &&
        !location.pathname.startsWith("/seller/products") &&
        !location.pathname.startsWith("/seller/orders")
      );
    }
    if (item.matchExact) {
      return location.pathname === item.to;
    }
    return location.pathname.startsWith(item.to);
  };

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-stone-200 bg-white md:hidden"
      aria-label="Bottom navigation"
    >
      <ul className="mx-auto flex h-16 max-w-lg items-stretch justify-around px-2">
        {items.map((item) => {
          const active = isActive(item);
          const Icon = item.icon;
          return (
            <li key={item.to} className="flex flex-1">
              <NavLink
                to={item.to}
                end={item.matchExact}
                aria-current={active ? "page" : undefined}
                className={`flex flex-1 flex-col items-center justify-center gap-0.5 rounded-lg text-[0.65rem] font-semibold transition-colors ${
                  active ? "text-brand-700" : "text-stone-500"
                }`}
              >
                <Icon
                  className={`size-5 ${active ? "fill-brand-50" : ""}`}
                  aria-hidden="true"
                />
                {item.label}
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
