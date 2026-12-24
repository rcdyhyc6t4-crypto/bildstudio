import { Images, Upload } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import SignedImage from "@/components/studio/SignedImage";
import { Button } from "@/components/ui/button";
import { uploadFile } from "@/lib/assets";

function Row({ title, required, asset, recent, onPick, onRecent, onUpload, disabled, hint }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[13px] text-muted-foreground">{title}{required ? " (Pflicht)" : ""}</p>
        <div className="flex gap-1.5">
          <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border px-2.5 text-[13px] hover:border-primary">
            <Upload className="h-3.5 w-3.5" /> Hochladen
            <input type="file" accept="image/*" className="sr-only" disabled={disabled}
              onChange={(event) => { onUpload(event.target.files); event.target.value = ""; }} />
          </label>
          <Button type="button" size="sm" variant="outline" disabled={disabled} onClick={onPick}><Images /> Aus Bibliothek</Button>
        </div>
      </div>
      <div className="flex items-start gap-2">
        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg border bg-secondary/40">
          {asset ? (
            <SignedImage image={{ file_uri: asset.thumbnail_url || asset.file_url }} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center px-1 text-center text-[11px] text-muted-foreground">kein Bild</div>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {recent.filter((entry) => entry && entry.id !== asset?.id).slice(0, 8).map((entry) => (
            <button
              key={entry.id}
              type="button"
              title="Tauschen"
              disabled={disabled}
              onClick={() => onRecent(entry)}
              className="h-12 w-12 overflow-hidden rounded-md border hover:border-primary disabled:opacity-40"
            >
              <SignedImage image={{ file_uri: entry.thumbnail_url || entry.file_url }} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      </div>
      {hint && <p className="text-[12px] text-muted-foreground">{hint}</p>}
    </div>
  );
}

// Zwei getrennte Reihen: "Sie" und "Du", dazu die zuletzt verwendeten Bilder.
export default function ReferenceRows({ her, him, recent, onPick, onRecent, onUpload, onSaveSet, disabled, showHim }) {
  const [busy, setBusy] = useState(false);

  const upload = async (row, files) => {
    const file = [...(files ?? [])].find((entry) => entry.type.startsWith("image/"));
    if (!file) return;
    setBusy(true);
    try {
      const asset = await uploadFile(file);
      onRecent(row, asset);
    } catch {
      toast.error("Der Upload hat nicht geklappt. Bitte nochmal versuchen.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      <Row
        title="Sie"
        required
        asset={her}
        recent={recent}
        disabled={disabled || busy}
        onPick={() => onPick("her")}
        onRecent={(asset) => onRecent("her", asset)}
        onUpload={(files) => upload("her", files)}
        hint={her ? "Zweite Referenz empfohlen." : "Mindestens eine Referenz nötig."}
      />
      {showHim && (
        <Row
          title="Du"
          asset={him}
          recent={recent}
          disabled={disabled || busy}
          onPick={() => onPick("him")}
          onRecent={(asset) => onRecent("him", asset)}
          onUpload={(files) => upload("him", files)}
        />
      )}
      <Button type="button" size="sm" variant="ghost" disabled={disabled || busy || !her} onClick={onSaveSet}>
        Aktuelle Auswahl als Set speichern
      </Button>
    </div>
  );
}