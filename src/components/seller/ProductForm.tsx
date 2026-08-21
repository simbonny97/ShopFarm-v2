import { useState, useRef, useEffect, type FormEvent, type ChangeEvent } from "react";
import { ImageIcon, Upload, X } from "lucide-react";
import type { Product, ProductInput } from "@/types";
import { MARKETS } from "@/constants/markets";
import { PRODUCT_CATEGORIES } from "@/data/marketplace";
import { ProductImage } from "@/components/ui/ProductImage";
import {
  uploadProductImage,
  normalizeImageType,
  validateImageFile,
  type UploadProgress,
  type UploadHandle,
} from "@/services/storageService";

interface ProductFormProps {
  initial?: Product;
  defaultSellerId: string;
  defaultSellerName: string;
  onSubmit: (input: ProductInput) => Promise<void>;
  submitLabel?: string;
  onCancel?: () => void;
}

export function ProductForm({
  initial,
  defaultSellerId,
  defaultSellerName,
  onSubmit,
  submitLabel = "Save Product",
  onCancel,
}: ProductFormProps) {
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [price, setPrice] = useState(initial ? String(initial.price) : "");
  const [quantity, setQuantity] = useState(
    initial ? String(initial.quantity) : ""
  );
  const [marketId, setMarketId] = useState(initial?.marketId ?? "");
  const [category, setCategory] = useState(
    initial?.category ?? PRODUCT_CATEGORIES[0]
  );
  const [unit, setUnit] = useState(initial?.unit ?? "per basket");
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? "");
  const [organic, setOrganic] = useState(initial?.organic ?? true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<UploadProgress | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadHandleRef = useRef<UploadHandle | null>(null);
  const previewRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
      if (uploadHandleRef.current) uploadHandleRef.current.cancel();
    };
  }, []);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.files?.[0];
    if (!raw) return;

    const file = normalizeImageType(raw);
    const validationError = validateImageFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    const preview = URL.createObjectURL(file);
    previewRef.current = preview;
    setImageFile(file);
    setImagePreview(preview);
  };

  const clearImage = () => {
    setImageFile(null);
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = null;
    setImagePreview(null);
    setImageUrl("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const priceNum = Number(price);
    const quantityNum = Number(quantity);

    if (!name.trim() || !description.trim() || !marketId) {
      setError("Please fill in the product name, description and market.");
      return;
    }
    if (name.trim().length < 3) {
      setError("Product name must be at least 3 characters.");
      return;
    }
    if (!Number.isFinite(priceNum) || priceNum <= 0) {
      setError("Please enter a valid price in NGN.");
      return;
    }
    if (!Number.isFinite(quantityNum) || quantityNum < 0) {
      setError("Please enter a valid quantity (0 or greater).");
      return;
    }
    const validMarketIds = MARKETS.map((m) => m.id);
    if (!validMarketIds.includes(marketId)) {
      setError("Please select a valid market location.");
      return;
    }
    if (!initial && !imageFile && !imageUrl) {
      setError("Please upload a product image.");
      return;
    }

    const market = MARKETS.find((c) => c.id === marketId);
    setError(null);
    setSubmitting(true);
    const productId = initial?.id ?? `prod-${Date.now()}`;

    try {
      let finalImageUrl = imageUrl;

      if (imageFile) {
        setUploading(true);
        setUploadProgress({ percentage: 0 });
        const handle = uploadProductImage(
          imageFile,
          defaultSellerId,
          productId,
          setUploadProgress
        );
        uploadHandleRef.current = handle;
        finalImageUrl = await handle.promise;
        setUploading(false);
      }

      await onSubmit({
        name: name.trim(),
        description: description.trim(),
        price: priceNum,
        quantity: quantityNum,
        marketId,
        marketName: market?.name ?? marketId,
        imageUrl: finalImageUrl,
        category,
        unit: unit.trim() || "per basket",
        organic,
        sellerId: initial?.sellerId ?? defaultSellerId,
        sellerName: initial?.sellerName ?? defaultSellerName,
      });
    } catch (err) {
      console.error("[ProductForm] handleSubmit error:", err);
      const msg = err instanceof Error ? err.message : String(err);
      setError(`Upload failed: ${msg}`);
      setUploading(false);
    } finally {
      setSubmitting(false);
    }
  };

  const fieldClass =
    "w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm text-brand-950 placeholder:text-stone-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-200";

  const showImage = imagePreview || imageUrl;

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div>
        <label htmlFor="productName" className="mb-1.5 block text-sm font-semibold text-brand-950">
          Product Name <span className="text-red-500">*</span>
        </label>
        <input
          id="productName"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Fresh Tomatoes"
          required
          className={fieldClass}
        />
      </div>

      <div>
        <label htmlFor="productDescription" className="mb-1.5 block text-sm font-semibold text-brand-950">
          Description <span className="text-red-500">*</span>
        </label>
        <textarea
          id="productDescription"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe your produce…"
          rows={3}
          required
          className={fieldClass}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="productPrice" className="mb-1.5 block text-sm font-semibold text-brand-950">
            Price (NGN) <span className="text-red-500">*</span>
          </label>
          <input
            id="productPrice"
            type="number"
            min="1"
            step="any"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="5000"
            inputMode="numeric"
            required
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="productQuantity" className="mb-1.5 block text-sm font-semibold text-brand-950">
            Available Quantity <span className="text-red-500">*</span>
          </label>
          <input
            id="productQuantity"
            type="number"
            min="1"
            step="1"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder="40"
            inputMode="numeric"
            required
            className={fieldClass}
          />
        </div>
      </div>

      <div>
        <label htmlFor="productMarket" className="mb-1.5 block text-sm font-semibold text-brand-950">
          Market Location <span className="text-red-500">*</span>
        </label>
        <select
          id="productMarket"
          value={marketId}
          onChange={(e) => setMarketId(e.target.value)}
          required
          className={fieldClass}
        >
          <option value="">Select market</option>
          {MARKETS.map((market) => (
            <option key={market.id} value={market.id}>
              {market.name}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="productCategory" className="mb-1.5 block text-sm font-semibold text-brand-950">
            Category
          </label>
          <select
            id="productCategory"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={fieldClass}
          >
            {PRODUCT_CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="productUnit" className="mb-1.5 block text-sm font-semibold text-brand-950">
            Unit
          </label>
          <input
            id="productUnit"
            type="text"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            placeholder="per basket"
            className={fieldClass}
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-semibold text-brand-950">
          Product Image <span className="text-red-500">*</span>
        </label>
        <div className="flex items-center gap-3">
          {showImage ? (
            <div className="relative">
              <ProductImage
                src={showImage}
                alt="Product preview"
                className="size-20 rounded-xl object-cover"
              />
              <button
                type="button"
                onClick={clearImage}
                className="absolute -right-2 -top-2 grid size-6 place-items-center rounded-full bg-red-500 text-white shadow-sm hover:bg-red-600"
                aria-label="Remove image"
              >
                <X className="size-3" />
              </button>
            </div>
          ) : (
            <label
              htmlFor="productImage"
              className="flex size-20 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-stone-300 bg-stone-50 text-stone-400 transition-colors hover:border-brand-400 hover:bg-brand-50"
            >
              <ImageIcon className="size-5" />
              <span className="mt-1 text-[0.6rem] font-medium">Upload</span>
            </label>
          )}
          <input
            ref={fileInputRef}
            id="productImage"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />
          {!showImage && (
            <p className="text-xs text-stone-500">
              JPEG, PNG or WEBP. Max 5 MB.
            </p>
          )}
        </div>

        {uploading && uploadProgress && (
          <div className="mt-2">
            <div className="flex items-center gap-2 text-xs text-brand-700">
              <Upload className="size-3.5 animate-pulse" />
              Uploading… {uploadProgress.percentage}%
            </div>
            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-stone-200">
              <div
                className="h-full rounded-full bg-brand-600 transition-all"
                style={{ width: `${uploadProgress.percentage}%` }}
              />
            </div>
          </div>
        )}
      </div>

      <label className="flex items-center gap-2 text-sm font-medium text-brand-950">
        <input
          type="checkbox"
          checked={organic}
          onChange={(e) => setOrganic(e.target.checked)}
          className="size-4 rounded border-stone-300 accent-brand-700"
        />
        Organic / naturally grown
      </label>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={submitting || uploading}
          className="flex-1 rounded-xl bg-brand-700 px-4 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {uploading
            ? `Uploading… ${uploadProgress?.percentage ?? 0}%`
            : submitting
            ? "Saving…"
            : submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-stone-300 px-4 py-3 text-sm font-semibold text-stone-600 transition-colors hover:bg-stone-50"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
