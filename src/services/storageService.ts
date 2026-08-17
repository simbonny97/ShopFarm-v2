import {
  ref,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
} from "firebase/storage";
import { storage } from "@/Lib/firebase";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 5 * 1024 * 1024; // 5 MB

export interface UploadProgress {
  percentage: number;
}

export async function uploadProductImage(
  file: File,
  sellerId: string,
  productId: string,
  onProgress?: (p: UploadProgress) => void
): Promise<string> {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error("Only JPEG, PNG and WEBP images are accepted.");
  }
  if (file.size > MAX_SIZE) {
    throw new Error("Image must be under 5 MB.");
  }

  const path = `products/${sellerId}/${productId}/image`;
  const storageRef = ref(storage, path);

  return new Promise<string>((resolve, reject) => {
    const task = uploadBytesResumable(storageRef, file);
    task.on(
      "state_changed",
      (snapshot) => {
        const pct = Math.round(
          (snapshot.bytesTransferred / snapshot.totalBytes) * 100
        );
        onProgress?.({ percentage: pct });
      },
      (err) => reject(err),
      async () => {
        const url = await getDownloadURL(task.snapshot.ref);
        resolve(url);
      }
    );
  });
}

export async function deleteProductImage(
  sellerId: string,
  productId: string
): Promise<void> {
  const path = `products/${sellerId}/${productId}/image`;
  const storageRef = ref(storage, path);
  try {
    await deleteObject(storageRef);
  } catch {
    // Image may already be deleted — ignore
  }
}
