import { Suspense, lazy } from "react";
import { createBrowserRouter, RouterProvider } from "react-router";
import { Layout } from "@/components/layout/Layout";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { LoadingFallback } from "@/components/ui/LoadingFallback";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import { ToastProvider } from "@/context/ToastContext";
import { AuthProvider } from "@/context/AuthContext";
import { ProductsProvider } from "@/context/ProductsContext";
import { OrdersProvider } from "@/context/OrdersContext";
import { CartProvider } from "@/context/CartContext";

const HomePage = lazy(() =>
  import("@/pages/HomePage").then((m) => ({ default: m.HomePage }))
);
const MarketplacePage = lazy(() =>
  import("@/pages/MarketplacePage").then((m) => ({ default: m.MarketplacePage }))
);
const MarketsPage = lazy(() =>
  import("@/pages/MarketsPage").then((m) => ({ default: m.MarketsPage }))
);
const ProductDetailsPage = lazy(() =>
  import("@/pages/ProductDetailsPage").then((m) => ({
    default: m.ProductDetailsPage,
  }))
);
const CheckoutPage = lazy(() =>
  import("@/pages/CheckoutPage").then((m) => ({ default: m.CheckoutPage }))
);
const OrdersPage = lazy(() =>
  import("@/pages/OrdersPage").then((m) => ({ default: m.OrdersPage }))
);
const AccountPage = lazy(() =>
  import("@/pages/AccountPage").then((m) => ({ default: m.AccountPage }))
);
const LoginPage = lazy(() =>
  import("@/pages/LoginPage").then((m) => ({ default: m.LoginPage }))
);
const RegisterPage = lazy(() =>
  import("@/pages/RegisterPage").then((m) => ({ default: m.RegisterPage }))
);
const SellerDashboardPage = lazy(() =>
  import("@/pages/SellerDashboardPage").then((m) => ({
    default: m.SellerDashboardPage,
  }))
);
const SellerProductsPage = lazy(() =>
  import("@/pages/SellerProductsPage").then((m) => ({
    default: m.SellerProductsPage,
  }))
);
const AddProductPage = lazy(() =>
  import("@/pages/AddProductPage").then((m) => ({ default: m.AddProductPage }))
);
const EditProductPage = lazy(() =>
  import("@/pages/EditProductPage").then((m) => ({
    default: m.EditProductPage,
  }))
);
const SellerOrdersPage = lazy(() =>
  import("@/pages/SellerOrdersPage").then((m) => ({
    default: m.SellerOrdersPage,
  }))
);
const AboutPage = lazy(() =>
  import("@/pages/AboutPage").then((m) => ({ default: m.AboutPage }))
);
const ContactPage = lazy(() =>
  import("@/pages/ContactPage").then((m) => ({ default: m.ContactPage }))
);
const NotFoundPage = lazy(() =>
  import("@/pages/NotFoundPage").then((m) => ({ default: m.NotFoundPage }))
);

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      {
        index: true,
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <HomePage />
          </Suspense>
        ),
      },
      {
        path: "marketplace",
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <MarketplacePage />
          </Suspense>
        ),
      },
      {
        path: "markets",
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <MarketsPage />
          </Suspense>
        ),
      },
      {
        path: "product/:productId",
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <ProductDetailsPage />
          </Suspense>
        ),
      },
      {
        path: "checkout",
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <CheckoutPage />
          </Suspense>
        ),
      },
      {
        path: "orders",
        element: (
          <ProtectedRoute role="buyer">
            <Suspense fallback={<LoadingFallback />}>
              <OrdersPage />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: "account",
        element: (
          <ProtectedRoute>
            <Suspense fallback={<LoadingFallback />}>
              <AccountPage />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: "login",
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <LoginPage />
          </Suspense>
        ),
      },
      {
        path: "signup",
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <RegisterPage />
          </Suspense>
        ),
      },
      {
        path: "seller",
        element: (
          <ProtectedRoute role="seller">
            <Suspense fallback={<LoadingFallback />}>
              <SellerDashboardPage />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: "seller/products",
        element: (
          <ProtectedRoute role="seller">
            <Suspense fallback={<LoadingFallback />}>
              <SellerProductsPage />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: "seller/products/new",
        element: (
          <ProtectedRoute role="seller">
            <Suspense fallback={<LoadingFallback />}>
              <AddProductPage />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: "seller/products/:productId/edit",
        element: (
          <ProtectedRoute role="seller">
            <Suspense fallback={<LoadingFallback />}>
              <EditProductPage />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: "seller/orders",
        element: (
          <ProtectedRoute role="seller">
            <Suspense fallback={<LoadingFallback />}>
              <SellerOrdersPage />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: "about",
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <AboutPage />
          </Suspense>
        ),
      },
      {
        path: "contact",
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <ContactPage />
          </Suspense>
        ),
      },
      {
        path: "*",
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <NotFoundPage />
          </Suspense>
        ),
      },
    ],
  },
]);

export function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <AuthProvider>
          <ProductsProvider>
            <OrdersProvider>
              <CartProvider>
                <RouterProvider router={router} />
              </CartProvider>
            </OrdersProvider>
          </ProductsProvider>
        </AuthProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}
