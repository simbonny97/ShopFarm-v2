import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ArrowRight, Loader2, Package, PackageOpen } from "lucide-react";
import type { ProductInput, Product, Order } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { useProducts } from "@/context/ProductsContext";
import { useOrders } from "@/context/OrdersContext";
import { useToast } from "@/context/ToastContext";
import { ProductForm } from "@/components/seller/ProductForm";
import { MyProductsList } from "@/components/seller/MyProductsList";
import { MyOrdersList } from "@/components/seller/MyOrdersList";

export function SellerDashboardPage() {
  const { user } = useAuth();
  const { addProduct, getProductsBySeller } = useProducts();
  const { getSellerOrders } = useOrders();
  const { showToast } = useToast();

  const [myProducts, setMyProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [myOrders, setMyOrders] = useState<Order[]>([]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    setLoadingProducts(true);
    getProductsBySeller(user.uid).then(
      (list) => { if (active) { setMyProducts(list); setLoadingProducts(false); } },
      () => { if (active) setLoadingProducts(false); }
    );
    return () => { active = false; };
  }, [user, getProductsBySeller]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    getSellerOrders(user.uid).then(
      (list) => { if (active) setMyOrders(list); },
      () => { /* silently fail */ }
    );
    return () => { active = false; };
  }, [user, getSellerOrders]);

  if (!user) return null;

  const pendingOrders = myOrders.filter((order: Order) => order.status === "PENDING");

  const stats = [
    { label: "My Products", value: loadingProducts ? "…" : myProducts.length, icon: Package, to: "/seller/products" },
    { label: "My Orders", value: myOrders.length, icon: PackageOpen, to: "/seller/orders" },
    { label: "Pending", value: pendingOrders.length, icon: Package, to: "/seller/orders" },
  ];

  const handleAddProduct = async (input: ProductInput) => {
    const created = await addProduct(input);
    setMyProducts((prev) => [created, ...prev]);
    showToast(`"${input.name}" is now live in the marketplace!`);
  };

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <h1 className="text-2xl font-extrabold tracking-tight text-brand-950 sm:text-3xl">
        Seller Dashboard
      </h1>
      <p className="mt-1 text-sm text-stone-600">
        Welcome back, {user.fullName}.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              to={stat.to}
              className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm transition-colors hover:border-brand-300"
            >
              <Icon className="size-5 text-brand-700" aria-hidden="true" />
              <p className="mt-2 text-2xl font-extrabold text-brand-950">
                {loadingProducts && stat.label === "My Products" ? (
                  <Loader2 className="inline size-5 animate-spin" />
                ) : (
                  stat.value
                )}
              </p>
              <p className="text-xs text-stone-500">{stat.label}</p>
            </Link>
          );
        })}
      </div>

      {/* Section 1 — Add Product */}
      <section className="mt-8 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-brand-950">Add Product</h2>
          <Link
            to="/seller/products"
            className="hidden items-center gap-1 text-sm font-semibold text-brand-700 hover:underline sm:flex"
          >
            Manage products <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-5">
          <ProductForm
            defaultSellerId={user.uid}
            defaultSellerName={user.fullName}
            onSubmit={handleAddProduct}
            submitLabel="Publish Product"
          />
        </div>
      </section>

      {/* Section 2 — My Products */}
      <section className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-brand-950">My Products</h2>
          <Link
            to="/seller/products"
            className="flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline"
          >
            View all <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-4">
          <MyProductsList sellerId={user.uid} />
        </div>
      </section>

      {/* Section 3 — My Orders */}
      <section className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-brand-950">My Orders</h2>
          <Link
            to="/seller/orders"
            className="flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline"
          >
            View all <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-4">
          <MyOrdersList sellerId={user.uid} />
        </div>
      </section>
    </div>
  );
}
