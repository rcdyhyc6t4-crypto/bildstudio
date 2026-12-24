import { cn } from "@/lib/utils";

export default function ChoiceChips({ label, value, onChange, options, empty = "Keine Option für diese Szene" }) {
  return (
    <div>
      <p className="mb-1.5 text-[13px] text-muted-foreground">{label}</p>
      {!options.length ? (
        <p className="text-[13px] text-muted-foreground">{empty}</p>
      ) : (
        <div className="flex flex-wrap gap-1.5">
          {options.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => onChange(option.id)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-[13px] transition",
                value === option.id ? "border-primary bg-primary text-primary-foreground" : "hover:border-primary",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}