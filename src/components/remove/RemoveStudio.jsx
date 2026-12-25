import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Eraser, Loader2 } from "lucide-react";
import { toast } from "sonner";
import MaskEditor from "@/components/editor/MaskEditor";
import RemoveQuestions from "@/components/remove/RemoveQuestions";
import RemoveResult from "@/components/remove/RemoveResult";
import OptionSelect from "@/components/studio/OptionSelect";
import SourcePicker from "@/components/studio/SourcePicker";
import { Button } from "@/components/ui/button";
import { uploadAsset } from "@/lib/assets";
import { imageSize } from "@/lib/editorUtils";
import { buildRemovePrompt, subjectOf } from "@/lib/removeOptions";
import { editImage } from "@/lib/server-fns";
import { DEFAULT_EDIT_MODEL, RESOLUTION_TIERS, VENICE_EDIT_MODEL_OPTIONS } from "@/lib/tools";

const ANSWERS = { subject: "object", fill: "background", scope: "exact", detail: "" };

// Etwas entfernen: Stelle markieren, Fragen beantworten, Bild neu erzeugen.
export default function RemoveStudio() {
  const [sources, setSources] = useState([]);
  const [mask, setMask] = useState(null);
  const [answers, setAnswers] = useState(ANSWERS);
  const [model, setModel] = useState(DEFAULT_EDIT_MODEL);
  const [resolution, setResolution] = useState("2K");
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const queryClient = useQueryClient();
  const source = sources[0] ?? null;

  const start = async () => {
    if (!source) return toast.error("Bitte erst ein Bild wählen.");
    if (!mask) return toast.error("Bitte die Stelle markieren, die weg soll.");
    setBusy(true);
    setError(null);
    try {
      const prompt = buildRemovePrompt(answers);
      const response = await editImage({
        data: { model, prompt, base: source.dataUrl, mask, references: [], aspect: "auto", resolution },
      });
      if (response.error) return setError(response.error);
      const { width, height } = await imageSize(response.image);
      setResult({ image: response.image, width, height, saved: false });
      // Das Ergebnis landet direkt in der Bibliothek, mit Namen.
      const asset = await uploadAsset({
        dataUrl: response.image, width, height, kind: "result",
        extra: { prompt, model, resolution, name: `Entfernt · ${subjectOf(answers.subject).label}` },
      }).catch(() => null);
      if (asset) {
        setResult((current) => (current ? { ...current, saved: true, assetId: asset.id } : current));
        queryClient.invalidateQueries({ queryKey: ["assets"] });
      }
    } catch (thrown) {
      setError(`Der Lauf hat nicht geklappt: ${String(thrown?.message ?? thrown).slice(0, 200)}`);
    } finally {
      setBusy(false);
    }
  };

  const useAsBase = () => {
    if (!result) return;
    setSources([{ key: `remove-${Date.now()}`, url: result.image, dataUrl: result.image, width: result.width, height: result.height }]);
    setMask(null);
    setResult(null);
  };

  return (
    <div className="flex flex-col md:h-full md:overflow-y-auto lg:overflow-hidden">
      <div className="flex h-16 shrink-0 items-center gap-2 px-4 md:px-5">
        <h1 className="text-xl md:text-2xl">Etwas entfernen</h1>
        {busy && <Loader2 className="h-4 w-4 animate-spin text-primary" />}
      </div>
      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(340px,2fr)_3fr] lg:divide-x">
        <section className="space-y-4 px-4 pb-6 md:px-5 lg:overflow-y-auto">
          <SourcePicker label="Dein Bild" max={1} sources={sources} onChange={setSources} />

          {source && (
            <>
              <div>
                <p className="mb-1.5 text-[13px] text-muted-foreground">Stelle markieren</p>
                <MaskEditor
                  base={{ url: source.url, key: source.key ?? "quelle", width: source.width, height: source.height }}
                  onChange={setMask}
                />
              </div>
              <RemoveQuestions answers={answers} onChange={setAnswers} />
              <div className="grid grid-cols-2 gap-2 md:gap-3">
                <OptionSelect label="Modell" value={model} onChange={setModel} options={VENICE_EDIT_MODEL_OPTIONS} />
                <OptionSelect label="Auflösung" value={resolution} onChange={setResolution} options={RESOLUTION_TIERS} />
              </div>
            </>
          )}

          {error && (
            <p className="rounded-xl border border-destructive/40 bg-destructive/5 p-3 text-sm">{error}</p>
          )}

          <Button className="h-12 w-full gap-2 text-base md:h-11 md:text-[15px]" disabled={busy || !source || !mask} onClick={start}>
            {busy ? <Loader2 className="animate-spin" /> : <Eraser />}
            {busy ? "Läuft …" : !source ? "Bitte Bild wählen" : !mask ? "Bitte Stelle markieren" : "Entfernen und neu erzeugen"}
          </Button>
        </section>

        <section className="px-4 pb-8 pt-2 md:px-5 lg:overflow-y-auto lg:pt-6">
          <RemoveResult result={result} busy={busy} onNewBase={useAsBase} />
        </section>
      </div>
    </div>
  );
}