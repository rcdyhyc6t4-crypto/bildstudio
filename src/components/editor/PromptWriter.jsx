import { useState } from "react";
import { Loader2, ScanText, WandSparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { describeEditImage, writeEditPrompt } from "@/lib/server-fns";

// Suggests a prompt only on a click and never sends anything by itself.
export default function PromptWriter({ model, value, onChange, images, onSend }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [suggestion, setSuggestion] = useState(null);
  const [overLimit, setOverLimit] = useState(false);
  const [previous, setPrevious] = useState(null);
  const [error, setError] = useState("");

  const run = async (task) => {
    setBusy(true);
    setError("");
    try {
      const result = task === "describe"
        ? await describeEditImage({ data: { image: images[0] } })
        : await writeEditPrompt({ data: { targetModel: model, text: value, images: images.slice(0, 3) } });
      if (result.error) return setError(result.error);
      setSuggestion(result.text);
      setOverLimit(Boolean(result.overLimit));
    } catch {
      setError("Der Prompt-Schreiber hat nicht geantwortet. Bitte nochmal versuchen.");
    } finally {
      setBusy(false);
    }
  };

  const apply = () => {
    setPrevious(value);
    onChange(suggestion);
  };

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3 rounded-lg border bg-secondary/40 px-3 py-2">
        <div>
          <p className="text-sm font-medium">Prompt-Schreiber</p>
          <p className="text-[13px] text-muted-foreground">Schlägt nur auf Knopfdruck vor, sendet nie selbst.</p>
        </div>
        <Switch checked={open} onCheckedChange={setOpen} aria-label="Prompt-Schreiber" />
      </div>
      {open && (
        <div className="mb-3 space-y-2 rounded-lg border bg-secondary/40 p-3">
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" variant="secondary" disabled={busy} onClick={() => run("write")}>
              {busy ? <Loader2 className="animate-spin" /> : <WandSparkles />} Vorschlag schreiben
            </Button>
            <Button type="button" size="sm" variant="outline" disabled={busy || !images.length} onClick={() => run("describe")}>
              <ScanText /> Aus Bild beschreiben
            </Button>
          </div>
          {error && <p className="text-[13px] text-destructive">{error}</p>}
          {suggestion && (
            <div className="rounded-lg border bg-background p-3">
              <p className="mb-1 text-[13px] font-semibold">Vorschlag</p>
              <p className="whitespace-pre-wrap text-sm">{suggestion}</p>
              {overLimit && <p className="mt-1 text-[13px] text-destructive">Der Vorschlag ist länger als das Modell erlaubt.</p>}
              <div className="mt-2 flex flex-wrap gap-2">
                <Button type="button" size="sm" onClick={apply}>Übernehmen</Button>
                <Button type="button" size="sm" variant="secondary" onClick={() => { apply(); onSend(suggestion); }}>Übernehmen und senden</Button>
                <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => run("write")}>Neu schreiben</Button>
              </div>
            </div>
          )}
          {previous !== null && (
            <button type="button" className="text-[13px] text-primary underline" onClick={() => { onChange(previous); setPrevious(null); }}>
              Originaltext wiederherstellen
            </button>
          )}
        </div>
      )}
    </div>
  );
}