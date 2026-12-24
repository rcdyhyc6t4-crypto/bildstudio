import { Library } from "lucide-react";
import AssetPicker from "@/components/editor/AssetPicker";
import { Button } from "@/components/ui/button";

export default function AssetSlot({ label, value, onChange, onPick, hint }) {
  return (
    <div>
      <AssetPicker label={label} max={1} value={value} onChange={onChange} hint={hint} />
      <Button type="button" size="sm" variant="ghost" className="mt-1" onClick={onPick}><Library /> Aus Bibliothek</Button>
    </div>
  );
}