import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ImagePlus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import OptionSelect from "@/components/studio/OptionSelect";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { assetForEditor, uploadAsset } from "@/lib/assets";
import { imageSize } from "@/lib/editorUtils";
import { localFix } from "@/lib/promptRules";
import { editImage } from "@/lib/server-fns";
import { DEFAULT_EDIT_MODEL, RESOLUTION_TIERS, VENICE_EDIT_MODEL_OPTIONS } from "@/lib/tools";

// Gespeicherten Prompt wählen, Person zuordnen und daraus ein Bild erstellen.
export default function PromptRunDialog({ onClose, baseAsset, onUseAsBase }) {
  const [search, setSearch] = useState("");
  const [snippet, setSnippet] = useState(null);
  const [prompt, setPrompt] = useState("");
  const [person, setPerson] = useState("");
  const [personAssets, setPersonAssets] = useState([]);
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
  const sets = (setData?.items ?? []).filter((set) => (set.kind ?? "her") !== "him");

  const term = search.trim().toLowerCase();
  const snippets = (snippetData?.items ?? []).filter((row) => !term || `${row.title} ${row.text}`.toLowerCase().includes(term));

  const take = (row) => {
    setSnippet(row);
    setPrompt(row.text ?? "");
    setResult(null);
    setError(null);
  };

  // Die Person liefert Basisbild und Referenzen.
  const choosePerson = async (id) => {
    setPerson(id);
    if (!id) return setPersonAssets([]);
    const set = sets.find((row) => row.id === id);
    const list = (await Promise.all((set?.asset_ids ?? []).filter(Boolean).map((assetId) => base44.entities.ImageAsset.get(assetId).catch(() => null))))
      .filter(Boolean);
    if (!list.length) toast.error("In diesem Referenz-Set sind keine Bilder mehr.");
    setPersonAssets(list);
  };

  const run = async () => {
    if (!prompt.trim()) return toast.error("Bitte erst einen Prompt wählen.");
    setBusy(true);
    setError(null);
    try {
      // Basisbild: die gewählte Person, sonst das Bild der Seite.
      const baseAsset2 = personAssets.find((asset) => (asset.coverage ?? []).includes("full")) ?? personAssets[0] ?? baseAsset;
      if (!baseAsset2) throw new Error("Bitte eine Person oder ein Basisbild wählen.");
      // Das Basisbild der Seite liegt schon fertig vorbereitet vor.
      const base = baseAsset2.dataUrl && !baseAsset2.file_url
        ? { dataUrl: baseAsset2.dataUrl }
        : await assetForEditor(baseAsset2);
      const references = [];
      for (const asset of personAssets.filter((entry) => entry.id !== baseAsset2.id).slice(0, 3)) {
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
    <Dialog open onOpenChange={(value) => !value && onClose()}>
      <DialogContent aria-describedby={undefined} className="max-h-[92dvh] max-w-3xl overflow-y-auto">
        <DialogTitle className="pr-8 text-base font-medium">Aus Prompt erstellen</DialogTitle>

        <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Prompt suchen" />
        <div className="max-h-52 space-y-1 overflow-y-auto rounded-lg border p-1">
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

        {snippet && (
          <>
            <Textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} rows={6} className="font-mono text-[12px]" />

            <div>
              <p className="mb-1.5 text-[13px] text-muted-foreground">Wer ist im Prompt?</p>
              <div className="flex flex-wrap gap-1.5">
                {sets.map((set) => (
                  <Button
                    key={set.id}
                    type="button"
                    size="sm"
                    variant={person === set.id ? "secondary" : "outline"}
                    onClick={() => choosePerson(person === set.id ? "" : set.id)}
                  >
                    {set.name}
                  </Button>
                ))}
                {baseAsset && (
                  <Button type="button" size="sm" variant={!person ? "secondary" : "outline"} onClick={() => choosePerson("")}>
                    Aktuelles Basisbild
                  </Button>
                )}
              </div>
              {personAssets.length > 0 && (
                <p className="mt-1 text-[12px] text-muted-foreground">{personAssets.length} Bilder dieser Person reisen als Referenz mit.</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <OptionSelect label="Modell" value={model} onChange={setModel} options={VENICE_EDIT_MODEL_OPTIONS} />
              <OptionSelect label="Auflösung" value={resolution} onChange={setResolution} options={RESOLUTION_TIERS} />
            </div>

            {error && <p className="rounded-lg border border-destructive/40 bg-destructive/5 p-2 text-[12px]">{error}</p>}

            <div className="flex flex-wrap gap-2">
              <Button type="button" disabled={busy} onClick={run}>
                {busy ? <Loader2 className="animate-spin" /> : <ImagePlus />} Bild erstellen
              </Button>
              {result && (
                <Button type="button" variant="outline" onClick={() => { onUseAsBase?.(result.assetId); onClose(); }}>
                  Als Basis verwenden
                </Button>
              )}
            </div>

            {result && <img src={result.image} alt="Ergebnis" className="max-h-[50dvh] w-auto rounded-lg border" />}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}