import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import SignedImage from "@/components/studio/SignedImage";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

export default function AssetPickDialog({ title = "Aus Bibliothek", kind, onClose, onPick }) {
  const { data, isPending } = useQuery({
    queryKey: ["assets", kind ?? "all"],
    queryFn: () => (kind
      ? base44.entities.ImageAsset.filter({ kind }, { sort: "-created_date", limit: 60 })
      : base44.entities.ImageAsset.list({ sort: "-created_date", limit: 60 })),
  });
  const assets = data?.items ?? [];

  return (
    <Dialog open onOpenChange={(value) => !value && onClose()}>
      <DialogContent aria-describedby={undefined} className="max-h-[85dvh] max-w-2xl overflow-y-auto">
        <DialogTitle className="pr-8 text-base font-medium">{title}</DialogTitle>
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