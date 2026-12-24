import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, WandSparkles } from "lucide-react";
import MaskEditor from "@/components/editor/MaskEditor";
import PromptWriter from "@/components/editor/PromptWriter";
import ResultView from "@/components/editor/ResultView";
import OptionSelect from "@/components/studio/OptionSelect";
import SourcePicker from "@/components/studio/SourcePicker";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { headMask, imageSize, loadSource } from "@/lib/editorUtils";
import { editImage, getEditModel } from "@/lib/server-fns";
import { DEFAULT_EDIT_MODEL, VENICE_EDIT_MODEL_OPTIONS } from "@/lib/tools";

const RESOLUTIONS = [["1K", "1K"], ["2K", "2K (Standard)"], ["4K", "4K"]];

const errorText = (error) => {
  if (error.status === 402) return "Dein Venice-Guthaben ist leer. Bitte im Venice-Dashboard aufladen.";
  if (error.status === 429) return "Gerade zu viele Anfragen. Bitte kurz warten und nochmal versuchen.";
  if (error.status === 413) return "Zu viele oder zu große Bilder. Bitte Referenzbilder reduzieren.";
  return error.error;
};

export default function Editor({ initialSource = null }) {
  const [base, setBase] = useState(null);
  const [refs, setRefs] = useState([]);
  const [mask, setMask] = useState(null);
  const [prompt, setPrompt] = useState("");
  const [model, setModel] = useState(DEFAULT_EDIT_MODEL);
  const [aspect, setAspect] = useState("auto");
  const [resolution, setResolution] = useState("2K");
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [loadingSource, setLoadingSource] = useState(Boolean(initialSource));
  const queryClient = useQueryClient();

  const { data: info } = useQuery({ queryKey: ["edit-model", model], queryFn: () => getEditModel({ data: { model } }) });

  const limit = info?.maxInputImages ?? 3;
  const slots = Math.max(0, limit - 1 - (mask ? 1 : 0));
  const limitChars = info?.promptCharacterLimit ?? 1500;
  const aspects = info?.aspectRatios?.length ? info.aspectRatios : ["auto"];

  useEffect(() => {
    if (refs.length <= slots) return;
    setRefs((current) => current.slice(0, slots));
  }, [slots, refs.length]);

  useEffect(() => {
    if (!initialSource?.url) return;
    let active = true;
    loadSource(initialSource.url)
      .then((source) => active && setBase(source))
      .finally(() => active && setLoadingSource(false));
    return () => { active = false; };
  }, [initialSource?.url]);

  const setBaseSources = (update) => setBase((current) => {
    const list = typeof update === "function" ? update(current ? [current] : []) : update;
    return list[0] ?? null;
  });

  const pictureOf = (source) => source.dataUrl ?? source.url;
  const promptImages = [base, ...refs].filter(Boolean).map(pictureOf);

  const send = async (text = prompt) => {
    if (!base || !text.trim() || busy) return;
    setBusy(true);
    setError(null);
    const payload = {
      model,
      prompt: text,
      base: pictureOf(base),
      mask: mask ?? null,
      references: refs.map(pictureOf),
      aspect,
      resolution,
    };
    try {
      let response = await editImage({ data: payload });
      // One single retry after five seconds, only when Venice marks the error as retryable.
      if (response.status === 422 && response.retryable) {
        await new Promise((resolve) => setTimeout(resolve, 5000));
        response = await editImage({ data: payload });
      }
      if (response.error) return setError(response);
      setResult({ image: response.image, imageId: response.imageId });
      queryClient.invalidateQueries({ queryKey: ["images"] });
    } catch {
      setError({ status: 0, error: "Die Bearbeitung hat nicht geklappt. Bitte nochmal versuchen.", retryable: true });
    } finally {
      setBusy(false);
    }
  };

  const asNewBase = async () => {
    if (!result) return;
    // Runs the result through the same 2048 px shrink as a fresh upload.
    setBase(await loadSource(result.image));
    setRefs([]);
    setMask(null);
  };

  const faceRedraw = async () => {
    if (!result || busy) return;
    setBusy(true);
    setError(null);
    try {
      const { width, height } = await imageSize(result.image);
      const response = await editImage({
        data: {
          model: "firered-image-edit",
          prompt: "Übernimm das Gesicht aus dem Referenzbild unverändert, alles andere bleibt gleich.",
          base: result.image,
          mask: headMask(width, height),
          references: [pictureOf(base)],
          aspect: "auto",
          resolution: "2K",
        },
      });
      if (response.error) return setError(response);
      setResult({ image: response.image, imageId: response.imageId });
      queryClient.invalidateQueries({ queryKey: ["images"] });
    } catch {
      setError({ status: 0, error: "Gesicht nachziehen hat nicht geklappt. Bitte nochmal versuchen.", retryable: true });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col md:h-full md:overflow-y-auto lg:overflow-hidden">
      <div className="flex h-16 shrink-0 items-center gap-1 px-4 md:px-5"><h1 className="text-xl md:text-2xl">Bild bearbeiten</h1></div>
      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(340px,2fr)_3fr] lg:divide-x">
        <section className="flex min-h-0 flex-col px-4 md:px-5 lg:overflow-y-auto">
          <div className="flex-1 space-y-4 pb-4">
            {loadingSource ? (
              <p className="flex items-center gap-2 rounded-lg border bg-secondary/40 p-4 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Bild wird geladen …</p>
            ) : (
              <SourcePicker label="Basisbild (Pflicht)" max={1} sources={base ? [base] : []} onChange={setBaseSources} />
            )}

            {base && (
              <>
                <div>
                  <SourcePicker label="Referenzbilder (optional)" max={slots} sources={refs} onChange={setRefs} />
                  {slots === 0 && <p className="mt-1.5 text-[13px] text-muted-foreground">Dieses Modell hat mit Maske keinen Platz für weitere Bilder.</p>}
                </div>

                <MaskEditor base={base} onChange={setMask} />

                <div className="grid grid-cols-2 gap-2 md:gap-3">
                  <OptionSelect label="Modell" value={model} onChange={setModel} options={VENICE_EDIT_MODEL_OPTIONS} />
                  <OptionSelect label="Format" value={aspect} onChange={setAspect} options={aspects.map((ratio) => [ratio, ratio === "auto" ? "Wie Original" : ratio])} />
                </div>
                <div>
                  <OptionSelect label="Auflösung" value={resolution} onChange={setResolution} options={RESOLUTIONS} disabled={!info?.resolutions?.length} />
                  {info && !info.resolutions?.length && <p className="mt-1.5 text-[13px] text-muted-foreground">Dieses Modell bestimmt die Größe selbst.</p>}
                </div>

                <PromptWriter model={model} value={prompt} onChange={setPrompt} images={promptImages} onSend={send} />

                <div>
                  <label htmlFor="edit-prompt" className="mb-1.5 block text-[13px] text-muted-foreground">Was soll geändert werden?</label>
                  <Textarea
                    id="edit-prompt"
                    value={prompt}
                    onChange={(event) => setPrompt(event.target.value)}
                    placeholder={"z. B. Die Jacke rot färben, alles andere bleibt.\nZeilenumbrüche bleiben erhalten."}
                    className="min-h-40 text-base md:text-sm"
                  />
                  <div className="mt-1 flex justify-between gap-2 text-[13px] text-muted-foreground">
                    <span>Der Text geht genau so an Venice.</span>
                    <span className={prompt.length > limitChars ? "text-destructive" : ""}>{prompt.length} / {limitChars}</span>
                  </div>
                  {prompt.length > limitChars && <p className="text-[13px] text-destructive">Der Text ist länger als das Modell erlaubt. Er wird nicht gekürzt, Venice kann ihn aber ablehnen.</p>}
                </div>

                {error && (
                  <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-3 text-sm">
                    <p className="font-medium">{errorText(error)}</p>
                    {error.status ? <p className="mt-1 text-[13px] text-muted-foreground">Status {error.status}</p> : null}
                    {error.creditsRefunded === false && <p className="mt-1 text-[13px]">Hinweis: Dieser Lauf wurde trotz Fehler berechnet.</p>}
                    {error.retryable && (
                      <Button type="button" size="sm" variant="outline" className="mt-2" disabled={busy} onClick={() => send()}>Wiederholen</Button>
                    )}
                  </div>
                )}
              </>
            )}
          </div>

          <div className="sticky bottom-0 border-t bg-background py-3">
            <Button
              type="button"
              className="h-12 w-full gap-2 text-base md:h-11 md:text-[15px]"
              disabled={!base || !prompt.trim() || busy}
              onClick={() => send()}
            >
              {busy ? <Loader2 className="animate-spin" /> : <WandSparkles />}
              {busy ? "Wird bearbeitet …" : !base ? "Erst Bild auswählen" : !prompt.trim() ? "Erst Text eingeben" : "Bearbeiten"}
            </Button>
          </div>
        </section>

        <section className="min-h-0 px-4 pb-8 pt-4 md:px-5 lg:overflow-y-auto lg:pt-6">
          <ResultView result={result} busy={busy} onNewBase={asNewBase} onFace={faceRedraw} />
        </section>
      </div>
    </div>
  );
}