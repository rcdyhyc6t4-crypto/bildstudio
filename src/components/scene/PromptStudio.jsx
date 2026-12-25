import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ImagePlus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import OptionSelect from "@/components/studio/OptionSelect";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { assetForEditor, uploadAsset } from "@/lib/assets";
import { imageSize } from "@/lib/editorUtils";
import { localFix } from "@/lib/promptRules";
import { editImage } from "@/lib/server-fns";
import { DEFAULT_EDIT_MODEL, RESOLUTION_TIERS, VENICE_EDIT_MODEL_OPTIONS } from "@/lib/tools";

// Gespeicherten Prompt wählen, die Personen zuordnen und daraus ein Bild erstellen.
// Mehr gibt es hier nicht: kein Basisbild, keine Szene, keine Auswahlketten.
export default function PromptStudio() {
  const [search, setSearch] = useState("");
  const [snippet, setSnippet] = useState(null);
  const [prompt, setPrompt] = useState("");
  const [personIds, setPersonIds] = useState([]);
  const [model, setModel] = useState(DEFAULT_EDIT_MODEL);
  const [resolution, setResolution] = useState("2K");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const queryClient = useQueryClient();

  const { data: snippetData } = useQuery({
    queryKey: ["snippets"],
    queryFn: () => base44.entities.PromptSnippet.list({ sort: "-created_date", limit: 300 }),
  });
  const { data: setData } = useQuery({
    queryKey: ["identity-sets"],
    queryFn: () => base44.entities.IdentitySet.list({ limit: 50 }),
  });
  const sets = setData?.items ?? [];

  const term = search.trim().toLowerCase();
  const snippets = (snippetData?.items ?? []).filter((row) => !term || `${row.title} ${row.text}`.toLowerCase().includes(term));

  const take = (row) => {
    setSnippet(row);
    setPrompt(row.text ?? "");
    setResult(null);
    setError(null);
  };

  const togglePerson = (id) => {
    setPersonIds((current) => (current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id]));
  };

  const assetsOf = async (setId) => {
    const set = sets.find((row) => row.id === setId);
    const list = await Promise.all((set?.asset_ids ?? []).filter(Boolean).map((id) => base44.entities.ImageAsset.get(id).catch(() => null)));
    return list.filter(Boolean);
  };

  const run = async () => {
    if (!prompt.trim()) return toast.error("Bitte erst einen Prompt wählen.");
    if (!personIds.length) return toast.error("Bitte wählen, wer im Bild sein soll.");
    setBusy(true);
    setError(null);
    try {
      // Die erste gewählte Person liefert das Basisbild, alle weiteren Bilder reisen als Referenz mit.
      const lists = [];
      for (const id of personIds) lists.push(await assetsOf(id));
      const all = lists.flat();
      if (!all.length) throw new Error("In diesen Referenz-Sets sind keine Bilder mehr.");
      const baseAsset = all.find((asset) => (asset.coverage ?? []).includes("full")) ?? all[0];
      const base = await assetForEditor(baseAsset);
      const references = [];
      for (const asset of all.filter((entry) => entry.id !== baseAsset.id).slice(0, 3)) {
        references.push((await assetForEditor(asset)).dataUrl);
      }
      // Der gespeicherte Prompt wird noch einmal auf die Vorgaben gebracht.
      const ready = localFix(prompt, { limit: 6000 });
      setPrompt(ready.prompt);
      const response = await editImage({
        data: { model, prompt: ready.prompt, base: base.dataUrl, references, aspect: "auto", resolution },
      });
      if (response?.error) throw new Error(response.error);
      const { width, height } = await imageSize(response.image);
      const asset = await uploadAsset({
        dataUrl: response.image, width, height, kind: "result",
        extra: { prompt: ready.prompt, model, resolution, name: snippet?.title ?? "" },
      });
      setResult({ image: response.image, assetId: asset.id });
      queryClient.invalidateQueries({ queryKey: ["assets"] });
      toast.success("Bild erstellt und in der Bibliothek.");
    } catch (thrown) {
      setError(String(thrown?.message ?? thrown));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-0 flex-1 md:overflow-y-auto">
      <div className="mx-auto w-full max-w-3xl space-y-4 px-4 pb-8 md:px-5">
        <div>
          <p className="mb-1.5 text-[13px] text-muted-foreground">Prompt aus der Bibliothek</p>
          <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Prompt suchen" className="h-11 md:h-9" />
          <div className="mt-2 max-h-56 space-y-1 overflow-y-auto rounded-lg border p-1">
            {!snippets.length && <p className="p-3 text-center text-[13px] text-muted-foreground">Keine Prompts gefunden.</p>}
            {snippets.map((row) => (
              <button
                key={row.id}
                type="button"
                onClick={() => take(row)}
                className={`block w-full rounded-md px-2 py-1.5 text-left text-[13px] transition hover:bg-secondary ${snippet?.id === row.id ? "bg-secondary" : ""}`}
              >
                <span className="font-medium">{row.title}</span>
                <span className="line-clamp-1 text-muted-foreground"> {row.text}</span>
              </button>
            ))}
          </div>
        </div>

        {snippet && (
          <>
            <div>
              <p className="mb-1.5 text-[13px] text-muted-foreground">Wer ist im Bild?</p>
              <div className="flex flex-wrap gap-1.5">
                {sets.map((set) => (
                  <Button
                    key={set.id}
                    type="button"
                    size="sm"
                    variant={personIds.includes(set.id) ? "secondary" : "outline"}
                    onClick={() => togglePerson(set.id)}
                  >
                    {set.name}
                  </Button>
                ))}
                {!sets.length && <p className="text-[13px] text-muted-foreground">Noch keine Personen hinterlegt. Unter Referenzen einen Satz anlegen.</p>}
              </div>
            </div>

            <div>
              <p className="mb-1.5 text-[13px] text-muted-foreground">Prompt</p>
              <Textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} rows={6} className="font-mono text-[12px]" />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <OptionSelect label="Modell" value={model} onChange={setModel} options={VENICE_EDIT_MODEL_OPTIONS} />
              <OptionSelect label="Auflösung" value={resolution} onChange={setResolution} options={RESOLUTION_TIERS} />
            </div>

            {error && <p className="rounded-lg border border-destructive/40 bg-destructive/5 p-2 text-[12px]">{error}</p>}

            <Button type="button" className="h-12 w-full gap-2 text-base md:h-11 md:text-[15px]" disabled={busy || !personIds.length} onClick={run}>
              {busy ? <Loader2 className="animate-spin" /> : <ImagePlus />}
              {busy ? "Läuft …" : personIds.length ? "Bild erstellen" : "Bitte Person wählen"}
            </Button>

            {result && <img src={result.image} alt="Ergebnis" className="max-h-[60dvh] w-auto rounded-lg border" />}
          </>
        )}
      </div>
    </div>
  );
}