import { useAuth } from "@/context/AuthContext";
import { MyOrdersList } from "@/components/seller/MyOrdersList";

export function SellerOrdersPage() {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <h1 className="text-2xl font-extrabold tracking-tight text-brand-950 sm:text-3xl">
        My Orders
      </h1>
      <p className="mt-1 text-sm text-stone-600">
        Orders for the products you are selling.
      </p>

      <div className="mt-6">
        <MyOrdersList sellerId={user.uid} />
      </div>
    </section>
  );
}
