import { cn } from "@/lib/utils";
import { toast } from "sonner";

// Chips stay visible when a rule forbids them: greyed out, not focusable, reason on click.
export default function GatedChips({ label, value, onChange, options, disabled = {}, hint }) {
  return (
    <div>
      <p className="mb-1.5 text-[13px] text-muted-foreground">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {options.map((option) => {
          const reason = disabled[option.id];
          const active = value === option.id;
          return (
            <button
              key={option.id}
              type="button"
              aria-disabled={reason ? "true" : undefined}
              tabIndex={reason ? -1 : 0}
              onClick={() => (reason ? toast(reason) : onChange(option.id))}
              className={cn(
                "rounded-full border px-3 py-1.5 text-[13px] transition",
                reason && "cursor-not-allowed opacity-40",
                active && !reason && "border-primary bg-primary text-primary-foreground",
                !active && !reason && "hover:border-primary",
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
      {hint && <p className="mt-1 text-[12px] text-muted-foreground">{hint}</p>}
    </div>
  );
}