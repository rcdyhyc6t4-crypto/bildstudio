import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { PLACES, PRODUCTS, SIZES } from "@/lib/insertOptions";

const Chip = ({ active, children, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={cn(
      "rounded-full border px-2.5 py-1 text-[12px] transition",
      active ? "border-primary bg-primary text-primary-foreground" : "hover:border-primary",
    )}
  >
    {children}
  </button>
);

// Welches Objekt, wo es liegt und wie groß es ist.
export default function InsertQuestions({ value, onChange }) {
  return (
    <div className="space-y-3">
      <div>
        <p className="mb-1.5 text-[13px] text-muted-foreground">1. Was soll dazu?</p>
        <div className="flex flex-wrap gap-1.5">
          {PRODUCTS.map((entry) => {
            const active = value.product === entry.id;
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => onChange({ ...value, product: entry.id })}
                className={cn(
                  "flex w-16 flex-col items-center gap-1 rounded-lg border-2 p-1 text-[11px] transition",
                  active ? "border-primary" : "border-transparent hover:border-primary/40",
                )}
              >
                <img src={entry.img} alt="" className="h-12 w-full rounded object-cover" />
                {entry.label}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <p className="mb-1.5 text-[13px] text-muted-foreground">2. Wo liegt es?</p>
        <div className="flex flex-wrap gap-1.5">
          {PLACES.map((entry) => (
            <Chip key={entry.id} active={value.place === entry.id} onClick={() => onChange({ ...value, place: entry.id })}>
              {entry.label}
            </Chip>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-1.5 text-[13px] text-muted-foreground">3. Wie groß?</p>
        <div className="flex flex-wrap gap-1.5">
          {SIZES.map((entry) => (
            <Chip key={entry.id} active={value.size === entry.id} onClick={() => onChange({ ...value, size: entry.id })}>
              {entry.label}
            </Chip>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-1.5 text-[13px] text-muted-foreground">Genaue Stelle (optional)</p>
        <Input
          value={value.detail}
          maxLength={120}
          placeholder="z. B. auf dem Nachttisch links"
          onChange={(event) => onChange({ ...value, detail: event.target.value })}
          className="h-9"
        />
      </div>
    </div>
  );
}