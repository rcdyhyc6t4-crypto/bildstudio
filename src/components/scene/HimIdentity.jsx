import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import AssetPicker from "@/components/editor/AssetPicker";
import { Button } from "@/components/ui/button";
import { assetForEditor } from "@/lib/assets";

// His references (kind "him"). Without a set the toggle stays locked (B3, B9).
export default function HimIdentity({ set, onChanged }) {
  const [assets, setAssets] = useState([]);
  const ids = (set?.asset_ids ?? []).join(",");

  useEffect(() => {
    let active = true;
    if (!ids) {
      setAssets([]);
      return undefined;
    }
    Promise.all(ids.split(",").map((id) => base44.entities.ImageAsset.get(id).then(assetForEditor).catch(() => null)))
      .then((list) => { if (active) setAssets(list.filter(Boolean)); });
    return () => { active = false; };
  }, [ids]);

  if (!set) {
    return (
      <div className="rounded-lg border border-dashed p-3 text-[13px] text-muted-foreground">
        <p>Referenzen von dir nötig.</p>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="mt-2"
          onClick={async () => {
            await base44.entities.IdentitySet.create({ name: "Ich", kind: "him", asset_ids: [], is_default: false }).catch(() => {});
            onChanged?.();
          }}
        >
          Referenzen anlegen
        </Button>
      </div>
    );
  }

  const save = async (next) => {
    setAssets(next);
    await base44.entities.IdentitySet.update(set.id, { asset_ids: next.map((asset) => asset.id) }).catch(() => {});
    onChanged?.();
  };

  return (
    <AssetPicker
      label="Deine Referenzen (Gesicht und Körper)"
      max={2}
      value={assets}
      onChange={save}
      hint="Zwei Bilder empfohlen: Portrait mit Gesicht und ein Körperbild. Bart, Stoppeln und Haarlänge stehen im Prompt."
    />
  );
}