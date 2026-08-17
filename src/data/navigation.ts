import type { UserRole } from "@/types";

export interface NavItem {
  label: string;
  to: string;
}

export const PUBLIC_NAV_ITEMS: NavItem[] = [
  { label: "Home", to: "/" },
  { label: "Marketplace", to: "/marketplace" },
  { label: "Markets", to: "/markets" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];

export const BUYER_NAV_ITEMS: NavItem[] = [
  { label: "Home", to: "/" },
  { label: "Marketplace", to: "/marketplace" },
  { label: "Markets", to: "/markets" },
  { label: "Orders", to: "/orders" },
  { label: "Account", to: "/account" },
];

export const SELLER_NAV_ITEMS: NavItem[] = [
  { label: "Home", to: "/" },
  { label: "Marketplace", to: "/marketplace" },
  { label: "Seller Dashboard", to: "/seller" },
  { label: "My Products", to: "/seller/products" },
  { label: "My Orders", to: "/seller/orders" },
  { label: "Account", to: "/account" },
];

export function getNavItems(role: UserRole | null): NavItem[] {
  if (role === "seller") return SELLER_NAV_ITEMS;
  if (role === "buyer") return BUYER_NAV_ITEMS;
  return PUBLIC_NAV_ITEMS;
}
