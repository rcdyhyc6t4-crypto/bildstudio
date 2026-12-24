import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { OUTFIT_COLORS, OUTFITS } from "@/lib/sceneCatalog";

// Aussehen chips with a small garment preview; clothing reveals the neutral colour row (A8, R61).
export default function OutfitChips({ value, onChange, color, onColor, disabled = {}, showColor }) {
  return (
    <div>
      <p className="mb-1.5 text-[13px] text-muted-foreground">Aussehen</p>
      <div className="flex flex-wrap gap-1.5">
        {OUTFITS.map((entry) => {
          const reason = disabled[entry.id];
          const active = value === entry.id;
          return (
            <button
              key={entry.id}
              type="button"
              aria-disabled={reason ? "true" : undefined}
              tabIndex={reason ? -1 : 0}
              onClick={() => (reason ? toast(reason) : onChange(entry.id))}
              className={cn(
                "flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] transition",
                reason && "cursor-not-allowed opacity-40",
                active && !reason && "border-primary bg-primary text-primary-foreground",
                !active && !reason && "hover:border-primary",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "h-3.5 w-3.5 rounded-sm border",
                  entry.id === "nude" && "border-dashed bg-transparent",
                  entry.id === "keep" && "bg-muted",
                  entry.id !== "nude" && entry.id !== "keep" && "bg-neutral-900",
                )}
              />
              {entry.label}
            </button>
          );
        })}
      </div>
      {showColor && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span className="text-[12px] text-muted-foreground">Farbe</span>
          {OUTFIT_COLORS.map((entry) => (
            <button
              key={entry.id}
              type="button"
              onClick={() => onColor(entry.id)}
              className={cn(
                "rounded-full border px-2.5 py-1 text-[12px]",
                color === entry.id ? "border-primary bg-primary text-primary-foreground" : "hover:border-primary",
              )}
            >
              {entry.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}