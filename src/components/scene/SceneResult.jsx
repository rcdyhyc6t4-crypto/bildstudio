import { Button } from "@/components/ui/button";
import { downloadImage } from "@/lib/editorUtils";

const BADGES = {
  same: { label: "Gesicht gleich", className: "bg-green-600 text-white" },
  unsure: { label: "Gesicht unsicher", className: "bg-yellow-500 text-black" },
  different: { label: "Gesicht anders", className: "bg-red-600 text-white" },
};

export default function SceneResult({ result, busy, onFace, onFluid, canFluid }) {
  if (!result) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border bg-secondary/40 px-6 py-20 text-center text-sm text-muted-foreground">
        Hier erscheint dein Ergebnis.
      </div>
    );
  }
  const badge = BADGES[result.verdict];
  return (
    <div className="space-y-3">
      <img src={result.image} alt="Ergebnis" className="mx-auto max-h-[70dvh] w-auto max-w-full rounded-xl border object-contain" />
      <div className="flex flex-wrap items-center gap-2">
        {result.verdictHim && BADGES[result.verdictHim] && (
          <span className={`rounded-full px-3 py-1 text-[13px] ${BADGES[result.verdictHim].className}`}>
            Du: {result.verdictHim === "same" ? "gleich" : result.verdictHim === "different" ? "anders" : "unsicher"}
          </span>
        )}
        {badge ? (
          <span className={`rounded-full px-3 py-1 text-[13px] ${badge.className}`}>
            {badge.label}{typeof result.score === "number" ? ` · ${result.score}` : ""}
          </span>
        ) : (
          <span className="rounded-full bg-muted px-3 py-1 text-[13px] text-muted-foreground">Kein Gesichts-Check</span>
        )}
        {result.verdict === "different" && (
          <Button size="sm" variant="outline" disabled={busy} onClick={onFace}>Gesicht nachziehen</Button>
        )}
        {canFluid && (
          <Button size="sm" variant="outline" disabled={busy} onClick={onFluid}>Flüssigkeit nachsetzen</Button>
        )}
        <Button size="sm" variant="outline" onClick={() => downloadImage(result.image)}>Herunterladen</Button>
        {result.credits != null && <span className="text-[13px] text-muted-foreground">≈ {result.credits} Credits</span>}
      </div>
    </div>
  );
}