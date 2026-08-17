import type { QuantitySize } from "@/types";
import { QUANTITY_SURCHARGES } from "@/utils/deliveryCalculator";
import { formatNaira } from "@/utils/format";

interface QuantitySizeSelectorProps {
  value: QuantitySize;
  onChange: (size: QuantitySize) => void;
}

const SIZE_OPTIONS: { value: QuantitySize; label: string }[] = [
  { value: "small", label: "Small" },
  { value: "medium", label: "Medium" },
  { value: "large", label: "Large" },
];

export function QuantitySizeSelector({
  value,
  onChange,
}: QuantitySizeSelectorProps) {
  return (
    <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Quantity size">
      {SIZE_OPTIONS.map((option) => {
        const selected = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.value)}
            className={`flex flex-col items-center rounded-xl border px-3 py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
              selected
                ? "border-brand-700 bg-brand-700 text-white shadow-sm"
                : "border-stone-200 bg-white text-stone-700 hover:border-brand-300"
            }`}
          >
            <span>{option.label}</span>
            <span
              className={`text-xs ${selected ? "text-brand-100" : "text-stone-500"}`}
            >
              +{formatNaira(QUANTITY_SURCHARGES[option.value])}
            </span>
          </button>
        );
      })}
    </div>
  );
}
