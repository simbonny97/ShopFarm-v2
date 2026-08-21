import { Outlet } from "react-router";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { BottomNav } from "@/components/layout/BottomNav";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { useToast } from "@/context/ToastContext";

export function Layout() {
  const { message } = useToast();

  return (
    <div className="flex min-h-dvh flex-col bg-page">
      <a
        href="#main-content"
        className="sr-only z-[70] rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white focus:not-sr-only focus:absolute focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      {message && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-x-0 top-0 z-[60] bg-brand-700 px-4 py-2.5 text-center text-xs font-bold text-white shadow-md"
        >
          {message}
        </div>
      )}
      <Header />
      <main id="main-content" className="flex-1 pb-16 md:pb-0">
        <Outlet />
      </main>
      <Footer />
      <BottomNav />
      <CartDrawer />
    </div>
  );
}
