import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import SignedImage from "@/components/studio/SignedImage";
import { Button } from "@/components/ui/button";

// Gespeicherte Referenz-Sets: ansehen, als Standard setzen, löschen.
export default function ReferenceSetList() {
  const queryClient = useQueryClient();
  const { data, isPending } = useQuery({
    queryKey: ["identity-sets"],
    queryFn: () => base44.entities.IdentitySet.list({ sort: "-created_date", limit: 20 }),
  });
  const { data: assetData } = useQuery({
    queryKey: ["assets", "all"],
    queryFn: () => base44.entities.ImageAsset.list({ sort: "-created_date", limit: 100 }),
  });
  const byId = new Map((assetData?.items ?? []).map((asset) => [asset.id, asset]));
  const sets = data?.items ?? [];
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["identity-sets"] });

  const makeDefault = async (set) => {
    const kind = set.kind ?? "her";
    try {
      await Promise.all(sets
        .filter((row) => row.id !== set.id && (row.kind ?? "her") === kind && row.is_default)
        .map((row) => base44.entities.IdentitySet.update(row.id, { is_default: false })));
      await base44.entities.IdentitySet.update(set.id, { is_default: true });
      refresh();
      toast.success(`„${set.name}" ist jetzt der Standard.`);
    } catch {
      toast.error("Das hat nicht geklappt. Bitte nochmal versuchen.");
    }
  };

  const remove = async (set) => {
    try {
      await base44.entities.IdentitySet.delete(set.id);
      refresh();
    } catch {
      toast.error("Löschen hat nicht geklappt. Bitte nochmal versuchen.");
    }
  };

  if (isPending) {
    return <p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Referenzen werden geladen …</p>;
  }
  if (!sets.length) return null;

  return (
    <div className="mt-6 space-y-2">
      <p className="text-[13px] text-muted-foreground">Gespeicherte Referenzen</p>
      <div className="grid gap-2 md:grid-cols-2">
        {sets.map((set) => {
          const assets = (set.asset_ids ?? []).map((id) => byId.get(id)).filter(Boolean);
          return (
            <div key={set.id} className="rounded-xl border p-3">
              <div className="flex flex-wrap items-center gap-2">
                <p className="truncate text-[14px] font-medium">{set.name}</p>
                <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
                  {(set.kind ?? "her") === "him" ? "Du" : "Sie"}
                </span>
                {set.is_default && <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] text-primary">Standard</span>}
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {assets.slice(0, 6).map((asset) => (
                  <div key={asset.id} className="h-14 w-14 overflow-hidden rounded-md border">
                    <SignedImage image={{ file_uri: asset.thumbnail_url || asset.file_url }} className="h-full w-full object-cover" />
                  </div>
                ))}
                {!assets.length && <p className="text-[12px] text-muted-foreground">Die Bilder dazu fehlen.</p>}
              </div>
              <div className="mt-2 flex gap-1.5">
                <Button size="sm" variant="outline" disabled={set.is_default} onClick={() => makeDefault(set)}><Star /> Als Standard</Button>
                <Button size="sm" variant="ghost" onClick={() => remove(set)}><Trash2 /> Löschen</Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}