import { useState } from "react";

export const DEFAULT_PRODUCE_IMAGE = "/images/produce-default.svg";

interface ProductImageProps {
  src?: string;
  alt: string;
  className?: string;
}

export function ProductImage({ src, alt, className = "" }: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <img
        src={DEFAULT_PRODUCE_IMAGE}
        alt={alt}
        loading="lazy"
        className={className}
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      className={className}
      onError={() => setFailed(true)}
    />
  );
}
