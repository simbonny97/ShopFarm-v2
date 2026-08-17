import { useNavigate } from "react-router";
import type { ProductInput } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { useProducts } from "@/context/ProductsContext";
import { useToast } from "@/context/ToastContext";
import { ProductForm } from "@/components/seller/ProductForm";

export function AddProductPage() {
  const { user } = useAuth();
  const { addProduct } = useProducts();
  const { showToast } = useToast();
  const navigate = useNavigate();

  if (!user) return null;

  const handleSubmit = async (input: ProductInput) => {
    await addProduct(input);
    showToast(`"${input.name}" is now live in the marketplace!`);
    navigate("/seller/products");
  };

  return (
    <section className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <h1 className="text-2xl font-extrabold tracking-tight text-brand-950 sm:text-3xl">
        Add Product
      </h1>
      <p className="mt-1 text-sm text-stone-600">
        List a new product for sale in the marketplace.
      </p>

      <div className="mt-6 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
        <ProductForm
          defaultSellerId={user.uid}
          defaultSellerName={user.fullName}
          onSubmit={handleSubmit}
          submitLabel="Publish Product"
          onCancel={() => navigate("/seller/products")}
        />
      </div>
    </section>
  );
}
