import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { PLACES, PRODUCTS, SIZES, viewsOf } from "@/lib/insertOptions";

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
export default function InsertQuestions({ value, onChange, toys = [] }) {
  const custom = toys.find((toy) => `toy:${toy.id}` === value.product) ?? null;
  const views = custom ? viewsOf(custom) : [];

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
                onClick={() => onChange({ ...value, product: entry.id, view: "" })}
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
        {toys.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {toys.map((toy) => (
              <Chip
                key={toy.id}
                active={value.product === `toy:${toy.id}`}
                onClick={() => onChange({ ...value, product: `toy:${toy.id}`, view: "" })}
              >
                {toy.name}
              </Chip>
            ))}
          </div>
        )}
        {custom && (
          <p className="mt-1 text-[11px] text-muted-foreground">
            {[custom.color, custom.material].filter(Boolean).join(" · ")}
            {custom.length_cm ? ` · ${custom.length_cm} cm` : ""}
            {custom.diameter_cm ? ` · ${custom.diameter_cm} cm dick` : ""}
          </p>
        )}
      </div>

      {/* Ein eigenes Toy hat mehrere Bilder: die Ansicht bestimmt die Vorlage. */}
      {views.length > 1 && (
        <div>
          <p className="mb-1.5 text-[13px] text-muted-foreground">Welche Ansicht als Vorlage?</p>
          <div className="flex flex-wrap gap-1.5">
            {views.map((view) => (
              <Chip key={view.id} active={(value.view || views[0].id) === view.id} onClick={() => onChange({ ...value, view: view.id })}>
                {view.label}
              </Chip>
            ))}
          </div>
        </div>
      )}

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