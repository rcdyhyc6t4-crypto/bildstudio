import { Check } from "lucide-react";
import SignedImage from "@/components/studio/SignedImage";

// Jedes Bild, das mitgehen könnte. Was abgewählt ist, wird weder verwendet noch gesendet.
export default function PromptImages({ items = [], excluded = [], onToggle }) {
  if (!items.length) return null;
  const active = items.filter((item) => !excluded.includes(item.key)).length;
  return (
    <div>
      <p className="mb-1.5 text-[13px] text-muted-foreground">Bilder für diesen Lauf · {active} von {items.length}</p>
      <div className="flex flex-wrap gap-1.5">
        {items.map((item) => {
          const on = !excluded.includes(item.key);
          return (
            <button
              key={item.key}
              type="button"
              title={item.label}
              onClick={() => onToggle(item.key)}
              className={`relative h-16 w-16 overflow-hidden rounded-lg border-2 transition ${on ? "border-primary" : "border-transparent opacity-40"}`}
            >
              {item.image ? (
                <SignedImage image={item.image} className="h-full w-full object-cover" />
              ) : (
                <img src={item.src} alt="" className="h-full w-full object-cover" />
              )}
              {on && (
                <span className="absolute right-0.5 top-0.5 rounded-full bg-primary p-0.5 text-primary-foreground">
                  <Check className="h-3 w-3" />
                </span>
              )}
              <span className="absolute inset-x-0 bottom-0 truncate bg-black/55 px-1 text-[10px] text-white">{item.label}</span>
            </button>
          );
        })}
      </div>
      <p className="mt-1 text-[11px] text-muted-foreground">Jedes weitere Bild kostet zusätzlich.</p>
    </div>
  );
}