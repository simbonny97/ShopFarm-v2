import { Loader2 } from "lucide-react";

export function LoadingFallback() {
  return (
    <div className="grid min-h-[50vh] place-items-center">
      <Loader2
        className="size-8 animate-spin text-brand-600"
        aria-hidden="true"
      />
      <span className="sr-only">Loading…</span>
    </div>
  );
}
