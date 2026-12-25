import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { SCOPES, SUBJECTS, fillOptionsOf } from "@/lib/removeOptions";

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

// Auswahlmenü: was weg soll, womit die Lücke gefüllt wird und wie viel Umfeld sich ändert.
export default function RemoveQuestions({ answers, onChange }) {
  const fills = fillOptionsOf(answers.subject);
  return (
    <div className="space-y-3">
      <div>
        <p className="mb-1.5 text-[13px] text-muted-foreground">1. Was soll weg?</p>
        <div className="flex flex-wrap gap-1.5">
          {SUBJECTS.map((entry) => (
            <Chip
              key={entry.id}
              active={answers.subject === entry.id}
              onClick={() => onChange({ ...answers, subject: entry.id, fill: entry.fills[0] })}
            >
              {entry.label}
            </Chip>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-1.5 text-[13px] text-muted-foreground">2. Womit die Lücke füllen?</p>
        <div className="flex flex-wrap gap-1.5">
          {fills.map((entry) => (
            <Chip key={entry.id} active={answers.fill === entry.id} onClick={() => onChange({ ...answers, fill: entry.id })}>
              {entry.label}
            </Chip>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-1.5 text-[13px] text-muted-foreground">3. Wie viel darf sich ändern?</p>
        <div className="flex flex-wrap gap-1.5">
          {SCOPES.map((entry) => (
            <Chip key={entry.id} active={answers.scope === entry.id} onClick={() => onChange({ ...answers, scope: entry.id })}>
              {entry.label}
            </Chip>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-1.5 text-[13px] text-muted-foreground">Genauer gesagt (optional)</p>
        <Input
          value={answers.detail}
          maxLength={120}
          placeholder="z. B. die Mülltonne links"
          onChange={(event) => onChange({ ...answers, detail: event.target.value })}
          className="h-9"
        />
      </div>
    </div>
  );
}