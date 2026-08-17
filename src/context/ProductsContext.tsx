/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Product, ProductInput } from "@/types";
import {
  createProduct as createRequest,
  deleteProduct as deleteRequest,
  getProduct as getRequest,
  getProducts as getAllRequest,
  getProductsBySeller as getSellerRequest,
  getOtherSellers as getOtherSellersRequest,
  updateProduct as updateRequest,
} from "@/services/productService";

interface ProductsContextValue {
  products: Product[];
  loading: boolean;
  error: string | null;
  getProductById: (id: string) => Product | undefined;
  fetchProductById: (id: string) => Promise<Product | null>;
  getProductsBySeller: (sellerId: string) => Promise<Product[]>;
  getOtherSellers: (productName: string, currentSellerId: string) => Promise<Product[]>;
  addProduct: (input: ProductInput) => Promise<Product>;
  updateProduct: (id: string, patch: Partial<ProductInput>) => Promise<Product | null>;
  deleteProduct: (id: string) => Promise<void>;
  refreshProducts: () => Promise<void>;
}

const ProductsContext = createContext<ProductsContextValue | null>(null);

export function ProductsProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const list = await getAllRequest();
      setProducts(list);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load products."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchAll();
  }, [fetchAll]);

  const getProductById = useCallback(
    (id: string) => products.find((p) => p.id === id),
    [products]
  );

  const fetchProductById = useCallback(async (id: string) => {
    return getRequest(id);
  }, []);

  const getProductsBySeller = useCallback(async (sellerId: string) => {
    return getSellerRequest(sellerId);
  }, []);

  const getOtherSellers = useCallback(async (productName: string, currentSellerId: string) => {
    return getOtherSellersRequest(productName, currentSellerId);
  }, []);

  const addProduct = useCallback(
    async (input: ProductInput) => {
      const created = await createRequest(input);
      setProducts((prev) => [created, ...prev]);
      return created;
    },
    []
  );

  const updateProduct = useCallback(
    async (id: string, patch: Partial<ProductInput>) => {
      const updated = await updateRequest(id, patch);
      if (updated) {
        setProducts((prev) =>
          prev.map((p) => (p.id === id ? updated : p))
        );
      }
      return updated;
    },
    []
  );

  const deleteProduct = useCallback(async (id: string) => {
    await deleteRequest(id);
    setProducts((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const value = useMemo(
    () => ({
      products,
      loading,
      error,
      getProductById,
      fetchProductById,
      getProductsBySeller,
      getOtherSellers,
      addProduct,
      updateProduct,
      deleteProduct,
      refreshProducts: fetchAll,
    }),
    [
      products,
      loading,
      error,
      getProductById,
      fetchProductById,
      getProductsBySeller,
      getOtherSellers,
      addProduct,
      updateProduct,
      deleteProduct,
      fetchAll,
    ]
  );

  return (
    <ProductsContext.Provider value={value}>
      {children}
    </ProductsContext.Provider>
  );
}

export function useProducts(): ProductsContextValue {
  const context = useContext(ProductsContext);
  if (!context) {
    throw new Error("useProducts must be used within a ProductsProvider");
  }
  return context;
}
