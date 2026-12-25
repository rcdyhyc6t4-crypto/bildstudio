import { useState } from "react";
import { Crosshair, Hand, RotateCcw } from "lucide-react";
import SignedImage from "@/components/studio/SignedImage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// Auf dem Bild des ganzen Toys markieren: wo es eingeführt oder aufgelegt wird
// und wo die Hand es hält. Die Werte sind Prozent der Bildfläche.
const MARKERS = [
  { id: "insert", label: "Einführung", icon: Crosshair, color: "bg-primary" },
  { id: "grip", label: "Hand", icon: Hand, color: "bg-amber-500" },
];

export default function ToyZoneEditor({ image, value, onChange }) {
  const [mode, setMode] = useState("insert");
  const active = MARKERS.find((entry) => entry.id === mode) ?? MARKERS[0];

  const place = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    const y = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
    onChange(mode === "insert"
      ? { ...value, insert_x: Number(x.toFixed(3)), insert_y: Number(y.toFixed(3)) }
      : { ...value, grip_x: Number(x.toFixed(3)), grip_y: Number(y.toFixed(3)) });
  };

  const clear = () => onChange(mode === "insert"
    ? { ...value, insert_x: null, insert_y: null }
    : { ...value, grip_x: null, grip_y: null });

  const marks = MARKERS.filter((entry) => value[`${entry.id}_x`] != null && value[`${entry.id}_y`] != null);

  return (
    <div className="space-y-2 rounded-xl border bg-secondary/30 p-2.5">
      <p className="text-[13px] text-muted-foreground">Markierungen auf dem Bild</p>
      <div className="flex flex-wrap items-center gap-1.5">
        {MARKERS.map((entry) => (
          <Button
            key={entry.id}
            type="button"
            size="sm"
            variant={mode === entry.id ? "secondary" : "outline"}
            onClick={() => setMode(entry.id)}
          >
            <entry.icon /> {entry.label}
          </Button>
        ))}
        <Button type="button" size="sm" variant="ghost" onClick={clear}><RotateCcw /> Löschen</Button>
      </div>

      <button type="button" onClick={place} className="relative block w-full cursor-crosshair overflow-hidden rounded-lg border">
        <SignedImage image={{ file_uri: image.thumbnail_url || image.file_url }} className="max-h-72 w-full object-contain" />
        {marks.map((entry) => (
          <span
            key={entry.id}
            style={{ left: `${value[`${entry.id}_x`] * 100}%`, top: `${value[`${entry.id}_y`] * 100}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2"
          >
            <span className={`block h-3 w-3 rounded-full border-2 border-white ${entry.color} shadow`} />
            <span className="mt-0.5 block whitespace-nowrap rounded bg-black/70 px-1 text-[10px] text-white">{entry.label}</span>
          </span>
        ))}
      </button>
      <p className="text-[11px] text-muted-foreground">Antippen setzt die Markierung: „{active.label}".</p>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <p className="mb-1 text-[12px] text-muted-foreground">Wird es eingeführt oder aufgelegt?</p>
          <div className="flex gap-1.5">
            {[["insert", "Eingeführt"], ["place", "Aufgelegt"]].map(([id, label]) => (
              <Button
                key={id}
                type="button"
                size="sm"
                variant={value.usage === id ? "secondary" : "outline"}
                onClick={() => onChange({ ...value, usage: id })}
              >
                {label}
              </Button>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-1 text-[12px] text-muted-foreground">Einführbare Länge in cm</p>
          <Input
            type="number"
            min="0"
            step="0.1"
            value={value.insertable_cm ?? ""}
            onChange={(event) => onChange({ ...value, insertable_cm: event.target.value })}
            className="h-9"
            disabled={value.usage === "place"}
          />
        </div>
      </div>
    </div>
  );
}