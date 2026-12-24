import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import OptionSelect from "@/components/studio/OptionSelect";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { splitPrompts } from "@/lib/splitPrompts";
import { DEFAULT_EDIT_MODEL, VENICE_EDIT_MODEL_OPTIONS } from "@/lib/tools";

export default function SnippetImportDialog({ onClose }) {
  const [raw, setRaw] = useState("");
  const [model, setModel] = useState(DEFAULT_EDIT_MODEL);
  const [tags, setTags] = useState("");
  const [busy, setBusy] = useState(false);
  const queryClient = useQueryClient();
  const items = useMemo(() => splitPrompts(raw), [raw]);

  const readFile = async (file) => {
    if (file) setRaw(await file.text());
  };

  const save = async () => {
    if (!items.length) return;
    setBusy(true);
    try {
      const tagList = tags.split(",").map((tag) => tag.trim()).filter(Boolean);
      await base44.entities.PromptSnippet.bulkCreate(items.map((item) => ({
        title: item.title,
        text: item.text,
        target_model: model,
        tags: tagList,
        is_favorite: false,
        usage_count: 0,
      })));
      queryClient.invalidateQueries({ queryKey: ["snippets"] });
      toast.success(items.length === 1 ? "Prompt gespeichert." : `${items.length} Prompts gespeichert.`);
      onClose();
    } catch {
      toast.error("Import hat nicht geklappt. Bitte nochmal versuchen.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open onOpenChange={(value) => !value && onClose()}>
      <DialogContent aria-describedby={undefined} className="max-h-[90dvh] max-w-2xl overflow-y-auto">
        <DialogTitle className="pr-8 text-base font-medium">Mehrere Prompts importieren</DialogTitle>
        <div className="space-y-3">
          <p className="text-[13px] text-muted-foreground">Prompts mit 1., 2., 3. nummerieren. Jede Nummer wird ein eigener Eintrag.</p>
          <label className="flex h-11 cursor-pointer items-center justify-center rounded-lg border border-dashed text-[13px] text-muted-foreground hover:border-primary">
            Textdatei wählen (.txt, .md)
            <input
              type="file"
              accept=".txt,.md,text/plain,text/markdown"
              className="sr-only"
              onChange={(event) => { readFile(event.target.files?.[0]); event.target.value = ""; }}
            />
          </label>
          <Textarea
            value={raw}
            onChange={(event) => setRaw(event.target.value)}
            className="min-h-40 text-base md:text-sm"
            placeholder={"1. Erster Prompt ...\n2. Zweiter Prompt ...\n3. Dritter Prompt ..."}
          />
          <div className="grid gap-2 md:grid-cols-2">
            <OptionSelect label="Modell" value={model} onChange={setModel} options={VENICE_EDIT_MODEL_OPTIONS} />
            <div>
              <label htmlFor="import-tags" className="mb-1.5 block text-[13px] text-muted-foreground">Tags (mit Komma getrennt)</label>
              <Input id="import-tags" value={tags} onChange={(event) => setTags(event.target.value)} placeholder="portrait, outdoor" className="h-11 md:h-9" />
            </div>
          </div>
          {items.length > 0 && (
            <div className="rounded-lg border bg-secondary/40 p-3">
              <p className="mb-2 text-[13px] font-semibold">{items.length === 1 ? "1 Prompt erkannt" : `${items.length} Prompts erkannt`}</p>
              <ol className="space-y-1 text-[13px] text-muted-foreground">
                {items.map((item, index) => <li key={index} className="truncate">{index + 1}. {item.title}</li>)}
              </ol>
            </div>
          )}
          <Button className="h-11 w-full" disabled={busy || !items.length} onClick={save}>
            {busy ? <Loader2 className="animate-spin" /> : null}
            {items.length > 1 ? `Alle ${items.length} speichern` : "Speichern"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}