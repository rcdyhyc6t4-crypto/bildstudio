import { Button } from "@/components/ui/button";
import { downloadImage } from "@/lib/editorUtils";

const BADGES = {
  same: { label: "Gesicht gleich", className: "bg-green-600 text-white" },
  unsure: { label: "Gesicht unsicher", className: "bg-yellow-500 text-black" },
  different: { label: "Gesicht anders", className: "bg-red-600 text-white" },
};

export default function SceneResult({ result, busy, onFace }) {
  if (!result) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border bg-secondary/40 px-6 py-20 text-center text-sm text-muted-foreground">
        Hier erscheint dein Ergebnis.
      </div>
    );
  }
  const badge = BADGES[result.verdict ?? "unsure"];
  return (
    <div className="space-y-3">
      <img src={result.image} alt="Ergebnis" className="mx-auto max-h-[70dvh] w-auto max-w-full rounded-xl border object-contain" />
      <div className="flex flex-wrap items-center gap-2">
        <span className={`rounded-full px-3 py-1 text-[13px] ${badge.className}`}>
          {badge.label}{typeof result.score === "number" ? ` · ${result.score}` : ""}
        </span>
        {result.verdict === "different" && (
          <Button size="sm" variant="outline" disabled={busy} onClick={onFace}>Gesicht nachziehen</Button>
        )}
        <Button size="sm" variant="outline" onClick={() => downloadImage(result.image)}>Herunterladen</Button>
      </div>
    </div>
  );
}