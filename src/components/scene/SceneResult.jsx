import { Button } from "@/components/ui/button";
import { downloadImage } from "@/lib/editorUtils";

const BADGES = {
  same: { label: "Gesicht gleich", className: "bg-green-600 text-white" },
  unsure: { label: "Gesicht unsicher", className: "bg-yellow-500 text-black" },
  different: { label: "Gesicht anders", className: "bg-red-600 text-white" },
};

export default function SceneResult({ result, busy, onFace, onFluid, canFluid, onUseAsBase, onFix, locked }) {
  if (!result) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border bg-secondary/40 px-6 py-20 text-center text-sm text-muted-foreground">
        Hier erscheint dein Ergebnis.
      </div>
    );
  }
  const badge = BADGES[result.verdict];
  const failed = result.verdictAnatomy === "fail";
  const failures = (result.findings ?? []).filter((finding) => finding.result === "fail");

  return (
    <div className="space-y-3">
      <img
        src={result.image}
        alt="Ergebnis"
        className={`mx-auto max-h-[70dvh] w-auto max-w-full rounded-xl border object-contain ${failed ? "border-2 border-destructive" : ""}`}
      />
      {failed && (
        <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-3 text-[13px]">
          <p className="font-medium">Anatomieprüfung fehlgeschlagen</p>
          <ul className="mt-1 space-y-0.5">
            {failures.map((finding) => (
              <li key={finding.assertion}>{finding.assertion}: {finding.note || "kein Grund genannt"}</li>
            ))}
          </ul>
          {locked && <p className="mt-1">Harter Fehler: das Bild ist als Referenz gesperrt.</p>}
        </div>
      )}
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
        {result.verdictAnatomy === "ok" && (
          <span className="rounded-full bg-green-600 px-3 py-1 text-[13px] text-white">Anatomie ok</span>
        )}
        {result.verdict === "different" && (
          <Button size="sm" variant="outline" disabled={busy} onClick={onFace}>Gesicht nachziehen</Button>
        )}
        {canFluid && (
          <Button size="sm" variant="outline" disabled={busy} onClick={onFluid}>Flüssigkeit nachsetzen</Button>
        )}
        {onFix && (
          <Button size="sm" variant={failed ? "default" : "outline"} disabled={busy} onClick={onFix}>Stelle nachbessern</Button>
        )}
        {onUseAsBase && (
          <Button size="sm" variant="outline" disabled={busy || locked} onClick={onUseAsBase}>Als Referenz</Button>
        )}
        <Button size="sm" variant="outline" onClick={() => downloadImage(result.image)}>Herunterladen</Button>
        {result.credits != null && <span className="text-[13px] text-muted-foreground">≈ {result.credits} Credits</span>}
      </div>
    </div>
  );
}