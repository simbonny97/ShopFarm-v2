import { createBrowserRouter, RouterProvider } from "react-router";
import { Layout } from "@/components/layout/Layout";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { HomePage } from "@/pages/HomePage";
import { MarketplacePage } from "@/pages/MarketplacePage";
import { MarketsPage } from "@/pages/MarketsPage";
import { ProductDetailsPage } from "@/pages/ProductDetailsPage";
import { CheckoutPage } from "@/pages/CheckoutPage";
import { OrdersPage } from "@/pages/OrdersPage";
import { AccountPage } from "@/pages/AccountPage";
import { LoginPage } from "@/pages/LoginPage";
import { RegisterPage } from "@/pages/RegisterPage";
import { SellerDashboardPage } from "@/pages/SellerDashboardPage";
import { SellerProductsPage } from "@/pages/SellerProductsPage";
import { AddProductPage } from "@/pages/AddProductPage";
import { EditProductPage } from "@/pages/EditProductPage";
import { SellerOrdersPage } from "@/pages/SellerOrdersPage";
import { AboutPage } from "@/pages/AboutPage";
import { ContactPage } from "@/pages/ContactPage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { ToastProvider } from "@/context/ToastContext";
import { AuthProvider } from "@/context/AuthContext";
import { ProductsProvider } from "@/context/ProductsContext";
import { OrdersProvider } from "@/context/OrdersContext";
import { CartProvider } from "@/context/CartContext";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "marketplace", element: <MarketplacePage /> },
      { path: "markets", element: <MarketsPage /> },
      { path: "product/:productId", element: <ProductDetailsPage /> },
      { path: "checkout", element: <CheckoutPage /> },
      {
        path: "orders",
        element: (
          <ProtectedRoute role="buyer">
            <OrdersPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "account",
        element: (
          <ProtectedRoute>
            <AccountPage />
          </ProtectedRoute>
        ),
      },
      { path: "login", element: <LoginPage /> },
      { path: "signup", element: <RegisterPage /> },
      {
        path: "seller",
        element: (
          <ProtectedRoute role="seller">
            <SellerDashboardPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "seller/products",
        element: (
          <ProtectedRoute role="seller">
            <SellerProductsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "seller/products/new",
        element: (
          <ProtectedRoute role="seller">
            <AddProductPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "seller/products/:productId/edit",
        element: (
          <ProtectedRoute role="seller">
            <EditProductPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "seller/orders",
        element: (
          <ProtectedRoute role="seller">
            <SellerOrdersPage />
          </ProtectedRoute>
        ),
      },
      { path: "about", element: <AboutPage /> },
      { path: "contact", element: <ContactPage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);

export function App() {
  return (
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
  );
}
