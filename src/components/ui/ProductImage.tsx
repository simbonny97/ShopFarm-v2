import { useState } from "react";

export const DEFAULT_PRODUCE_IMAGE = "/images/produce-default.svg";

interface ProductImageProps {
  src?: string;
  alt: string;
  className?: string;
}

export function ProductImage({ src, alt, className = "" }: ProductImageProps) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  if (!src || failed) {
    return (
      <img
        src={DEFAULT_PRODUCE_IMAGE}
        alt={alt}
        loading="lazy"
        decoding="async"
        className={className}
        width={400}
        height={300}
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      width={400}
      height={300}
      className={`${className} ${!loaded ? "bg-stone-100" : ""}`}
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
    />
  );
}
