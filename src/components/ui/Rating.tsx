import { Star } from "lucide-react";

interface RatingProps {
  rating: number;
  reviewsCount?: number;
}

export function Rating({ rating, reviewsCount }: RatingProps) {
  return (
    <span
      className="inline-flex items-center gap-1 text-xs text-stone-500"
      aria-label={`Rated ${rating} out of 5`}
    >
      <Star className="size-3.5 fill-sun-500 text-sun-500" aria-hidden="true" />
      <span className="font-semibold text-stone-700">{rating.toFixed(1)}</span>
      {reviewsCount !== undefined && <span>({reviewsCount})</span>}
    </span>
  );
}
