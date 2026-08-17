import { Link } from "react-router";
import { Plus } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { MyProductsList } from "@/components/seller/MyProductsList";

export function SellerProductsPage() {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-brand-950 sm:text-3xl">
            My Products
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Products you are selling on ShopFarm.
          </p>
        </div>
        <Link
          to="/seller/products/new"
          className="inline-flex items-center gap-1.5 rounded-xl bg-brand-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-800"
        >
          <Plus className="size-4" aria-hidden="true" />
          Add Product
        </Link>
      </div>

      <div className="mt-6">
        <MyProductsList sellerId={user.uid} />
      </div>
    </section>
  );
}
