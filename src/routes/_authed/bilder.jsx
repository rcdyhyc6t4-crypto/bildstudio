import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import AssetCard from "@/components/assets/AssetCard";
import { Button } from "@/components/ui/button";
import { stashPrompt } from "@/lib/assets";
import { writeEditPrompt } from "@/lib/server-fns";
import { DEFAULT_EDIT_MODEL } from "@/lib/tools";

export const Route = createFileRoute("/_authed/bilder")({
  head: () => ({ meta: [{ title: "Bildbibliothek – Bildstudio" }] }),
  component: LibraryPage,
});

const KINDS = [["all", "Alle Bilder"], ["upload", "Uploads"], ["result", "Ergebnisse"]];

function LibraryPage() {
  const [kind, setKind] = useState("all");
  const [newest, setNewest] = useState(true);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data, isPending } = useQuery({
    queryKey: ["assets", kind, newest],
    queryFn: () => {
      const sort = newest ? "-created_date" : "created_date";
      return kind === "all"
        ? base44.entities.ImageAsset.list({ sort, limit: 100 })
        : base44.entities.ImageAsset.filter({ kind }, { sort, limit: 100 });
    },
  });
  const assets = data?.items ?? [];

  const open = (asset, extra = {}) => navigate({ to: "/bearbeiten", search: { basis: asset.id, ...extra } });

  const promptFrom = async (asset) => {
    setBusy(true);
    try {
      const result = await writeEditPrompt({ data: { targetModel: DEFAULT_EDIT_MODEL, text: "", assetId: asset.id, mode: "prompt" } });
      if (result.error) return toast.error(result.error);
      stashPrompt({ text: result.text, model: DEFAULT_EDIT_MODEL });
      navigate({ to: "/bearbeiten", search: { basis: asset.id } });
    } catch {
      toast.error("Der Prompt konnte nicht abgeleitet werden. Bitte nochmal versuchen.");
    } finally {
      setBusy(false);
    }
  };

  const remove = async (asset) => {
    try {
      await base44.entities.ImageAsset.delete(asset.id);
      queryClient.invalidateQueries({ queryKey: ["assets"] });
    } catch {
      toast.error("Löschen hat nicht geklappt. Bitte nochmal versuchen.");
    }
  };

  const mark = async (asset, kind) => {
    try {
      await base44.entities.ImageAsset.update(asset.id, { kind });
      queryClient.invalidateQueries({ queryKey: ["assets"] });
      toast.success(kind === "environment" ? "Als Umfeld markiert." : "Als Spielzeug markiert.");
    } catch {
      toast.error("Das hat nicht geklappt. Bitte nochmal versuchen.");
    }
  };

  return (
    <div className="px-4 pb-8 md:h-full md:overflow-y-auto md:px-5">
      <div className="flex h-16 items-center gap-3">
        <h1 className="text-xl md:text-2xl">Bildbibliothek</h1>
        {busy && <Loader2 className="h-4 w-4 animate-spin text-primary" />}
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        {KINDS.map(([value, label]) => (
          <Button key={value} size="sm" variant={kind === value ? "secondary" : "outline"} onClick={() => setKind(value)}>{label}</Button>
        ))}
        <Button size="sm" variant="outline" onClick={() => setNewest((value) => !value)}>{newest ? "Neueste zuerst" : "Älteste zuerst"}</Button>
      </div>

      {isPending ? (
        <p className="flex items-center gap-2 py-10 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Bilder werden geladen …</p>
      ) : !assets.length ? (
        <p className="rounded-xl border bg-secondary/40 px-6 py-16 text-center text-sm text-muted-foreground">Hier erscheinen deine Bilder.</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
          {assets.map((asset) => (
            <AssetCard
              key={asset.id}
              asset={asset}
              onBase={() => open(asset)}
              onReference={() => navigate({ to: "/bearbeiten", search: { refs: asset.id } })}
              onEnv={() => mark(asset, "environment")}
              onToy={() => mark(asset, "toy")}
              onPrompt={() => promptFrom(asset)}
              onDelete={() => remove(asset)}
            />
          ))}
        </div>
      )}
    </div>
  );
}