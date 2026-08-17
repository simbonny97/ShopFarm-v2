import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Pencil, PackageX, Plus, Trash2, Loader2 } from "lucide-react";
import { useProducts } from "@/context/ProductsContext";
import { ProductImage } from "@/components/ui/ProductImage";
import { formatNaira } from "@/utils/format";
import type { Product } from "@/types";

export function MyProductsList({ sellerId }: { sellerId: string }) {
  const { deleteProduct, getProductsBySeller } = useProducts();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getProductsBySeller(sellerId).then(
      (list) => { if (active) { setProducts(list); setLoading(false); } },
      (err) => { if (active) { setError(err instanceof Error ? err.message : "Failed to load products."); setLoading(false); } }
    );
    return () => { active = false; };
  }, [sellerId, getProductsBySeller]);

  const handleDelete = async (product: Product) => {
    if (!window.confirm(`Delete "${product.name}" from your products?`)) return;
    try {
      await deleteProduct(product.id);
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
    } catch {
      // error handled by context
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center">
        <Loader2 className="size-8 animate-spin text-brand-600" aria-hidden="true" />
        <p className="text-sm text-stone-500">Loading your products…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
        <p className="text-sm text-red-700">{error}</p>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center">
        <PackageX className="size-10 text-stone-300" aria-hidden="true" />
        <p className="font-semibold text-brand-950">You haven't added any products yet.</p>
        <Link
          to="/seller/products/new"
          className="mt-1 inline-flex items-center gap-1.5 rounded-xl bg-brand-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-800"
        >
          <Plus className="size-4" aria-hidden="true" />
          Add your first product
        </Link>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {products.map((product) => (
        <li
          key={product.id}
          className="flex flex-wrap items-center gap-3 rounded-2xl border border-stone-200 bg-white p-3 shadow-sm"
        >
          <ProductImage
            src={product.imageUrl}
            alt={product.name}
            className="size-16 shrink-0 rounded-xl object-cover"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate font-bold text-brand-950">{product.name}</p>
            <p className="text-xs text-stone-500">
              {product.marketName} · {product.quantity} available
            </p>
            <p className="mt-0.5 text-sm font-extrabold text-brand-950">
              {formatNaira(product.price)}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <Link
              to={`/seller/products/${product.id}/edit`}
              aria-label={`Edit ${product.name}`}
              className="grid size-9 place-items-center rounded-lg border border-brand-200 text-brand-700 transition-colors hover:bg-brand-50"
            >
              <Pencil className="size-4" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => void handleDelete(product)}
              aria-label={`Delete ${product.name}`}
              className="grid size-9 place-items-center rounded-lg border border-red-200 text-red-600 transition-colors hover:bg-red-50"
            >
              <Trash2 className="size-4" aria-hidden="true" />
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
