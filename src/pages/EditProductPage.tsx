import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { Loader2 } from "lucide-react";
import type { ProductInput } from "@/types";
import type { Product } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { useProducts } from "@/context/ProductsContext";
import { useToast } from "@/context/ToastContext";
import { ProductForm } from "@/components/seller/ProductForm";

export function EditProductPage() {
  const { productId = "" } = useParams();
  const { user } = useAuth();
  const { getProductById, fetchProductById, updateProduct } = useProducts();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    let active = true;

    const cached = getProductById(productId);
    if (cached) {
      setProduct(cached);
      setLoading(false);
      return () => { active = false; };
    }

    setLoading(true);
    fetchProductById(productId).then(
      (p) => {
        if (active) {
          setProduct(p);
          setLoading(false);
        }
      },
      (err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load product.");
          setLoading(false);
        }
      }
    );

    return () => { active = false; };
  }, [productId, user, getProductById, fetchProductById]);

  if (!user) return null;

  if (loading) {
    return (
      <section className="mx-auto flex w-full max-w-2xl flex-col items-center px-4 py-24 text-center">
        <Loader2 className="size-8 animate-spin text-brand-600" aria-hidden="true" />
        <p className="mt-4 text-sm font-semibold text-brand-950">Loading product…</p>
      </section>
    );
  }

  if (error || !product || product.sellerId !== user.uid) {
    return (
      <section className="mx-auto flex w-full max-w-2xl flex-col items-center px-4 py-24 text-center">
        <p className="text-4xl font-extrabold text-brand-700">404</p>
        <h1 className="mt-4 text-2xl font-bold text-brand-950">Product not found</h1>
        <p className="mt-2 text-sm text-stone-600">
          {error ?? "You can only edit products you listed yourself."}
        </p>
        <Link
          to="/seller/products"
          className="mt-8 rounded-xl bg-brand-700 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-800"
        >
          Back to My Products
        </Link>
      </section>
    );
  }

  const handleSubmit = async (input: ProductInput) => {
    await updateProduct(product.id, input);
    showToast(`"${input.name}" was updated.`);
    navigate("/seller/products");
  };

  return (
    <section className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <h1 className="text-2xl font-extrabold tracking-tight text-brand-950 sm:text-3xl">
        Edit Product
      </h1>
      <p className="mt-1 text-sm text-stone-600">Update the details of {product.name}.</p>

      <div className="mt-6 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
        <ProductForm
          initial={product}
          defaultSellerId={user.uid}
          defaultSellerName={user.fullName}
          onSubmit={handleSubmit}
          submitLabel="Save Changes"
          onCancel={() => navigate("/seller/products")}
        />
      </div>
    </section>
  );
}
