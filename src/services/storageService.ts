const CLOUDINARY_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const CLOUDINARY_UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
const CLOUDINARY_UPLOAD_URL = CLOUDINARY_CLOUD_NAME
  ? `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`
  : "";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 5 * 1024 * 1024; // 5 MB
const XHR_TIMEOUT_MS = 60_000; // 60 seconds

export interface UploadProgress {
  percentage: number;
}

export function normalizeImageType(file: File): File {
  if (file.type && ACCEPTED_TYPES.includes(file.type)) return file;
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  const mimeMap: Record<string, string> = {
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    webp: "image/webp",
  };
  const normalized = mimeMap[ext] ?? "image/jpeg";
  return new File([file], file.name, { type: normalized, lastModified: file.lastModified });
}

export function validateImageFile(file: File): string | null {
  if (!ACCEPTED_TYPES.includes(file.type)) {
 export const productImageUpload = (file: File, onProgress?: (p: UploadProgress) => void) => {
  return new Promise<string>((resolve, reject) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
    formData.append('folder', 'shopfarm_products'); // removed sellerId

    fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
      method: 'POST',
      body: formData,
    })
    .then(res => res.json())
    .then(data => {
      if (onProgress) onProgress({ percentage: 100 });
      if (data.secure_url) resolve(data.secure_url);
      else reject(new Error(data.error?.message || 'Upload failed'));
    })
    .catch(err => reject(err));
  });
}
    formData.append("file", file);
    formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
    formData.append("folder", `shopfarm/products/${sellerId}/${productId}`);
if (onProgress) onProgress({ percentage: 10 });
    try {
      const res = await fetch(
        CLOUDINARY_UPLOAD_URL, // should be: `https://api.cloudinary.com/v1_1/YOUR_CLOUD_NAME/image/upload`
        {
          method: 'POST',
          mode: 'cors', // ← THIS FIXES ANDROID
          body: formData
        }
      );
if (onProgress) onProgress({ percentage: 100 });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error?.message || 'Upload failed');
      }

      resolve(data.secure_url);

    } catch (error: any) {
      reject(error);
    }
  });
}