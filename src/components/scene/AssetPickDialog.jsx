import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import SignedImage from "@/components/studio/SignedImage";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

const KIND_LABEL = { environment: "Umfeld", toy: "Spielzeug" };

export default function AssetPickDialog({ title = "Aus Bibliothek", kind, onClose, onPick }) {
  const { data, isPending } = useQuery({
    queryKey: ["assets", "all"],
    queryFn: () => base44.entities.ImageAsset.list({ sort: "-created_date", limit: 100 }),
  });
  const all = data?.items ?? [];
  const marked = kind ? all.filter((asset) => asset.kind === kind) : all;
  // Nothing marked yet: show every picture instead of an empty dialog.
  const fellBack = Boolean(kind) && !marked.length;
  const assets = fellBack ? all : marked;

  return (
    <Dialog open onOpenChange={(value) => !value && onClose()}>
      <DialogContent aria-describedby={undefined} className="max-h-[85dvh] max-w-2xl overflow-y-auto">
        <DialogTitle className="pr-8 text-base font-medium">{title}</DialogTitle>
        {fellBack && (
          <p className="text-[13px] text-muted-foreground">
            Noch nichts als {KIND_LABEL[kind] ?? "dieses"} markiert, hier alle Bilder. In der Bildbibliothek markieren.
          </p>
        )}
        {isPending ? (
          <p className="flex items-center gap-2 py-8 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Bilder werden geladen …</p>
        ) : !assets.length ? (
          <p className="py-8 text-center text-sm text-muted-foreground">Keine Bilder in der Bibliothek.</p>
        ) : (
          <div className="grid grid-cols-3 gap-2 md:grid-cols-4">
            {assets.map((asset) => (
              <button key={asset.id} type="button" onClick={() => onPick(asset)} className="overflow-hidden rounded-lg border transition hover:border-primary">
                <SignedImage image={{ file_uri: asset.thumbnail_url || asset.file_url }} className="aspect-square w-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}