// src/components/scene/AssetPickDialog.jsx
// Bibliotheksauswahl fuer die Szenen-Seite. Laedt selbst, sucht nach Namen.
// only = erlaubte Arten, kind = feste Art.

import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Search, X } from "lucide-react";
import { base44 } from "@/api/base44Client";
import SignedImage from "@/components/studio/SignedImage";

const GRENZE = 120;

const NAMEN = { upload: "Upload", result: "Ergebnis", environment: "Umfeld", toy: "Spielzeug", template: "Vorlage" };

export default function AssetPickDialog({ title = "Aus Bibliothek", only, kind, onClose, onPick }) {
  const [suche, setSuche] = useState("");
  const [grenze, setGrenze] = useState(GRENZE);

  const { data, isPending } = useQuery({
    queryKey: ["bibliothek-bilder", kind ?? "all", grenze],
    queryFn: async () => {
      const roh = kind
        ? await base44.entities.ImageAsset.filter({ kind }, "-created_date", grenze)
        : await base44.entities.ImageAsset.list("-created_date", grenze);
      return Array.isArray(roh) ? roh : roh?.items ?? [];
    },
  });

  const liste = useMemo(() => {
    const roh = (data ?? []).filter((a) => a?.id && (!only || only.includes(a.kind ?? "upload")));
    const wort = suche.trim().toLowerCase();
    return wort ? roh.filter((a) => String(a.name ?? "").toLowerCase().includes(wort)) : roh;
  }, [data, only, suche]);

  useEffect(() => {
    const beiTaste = (event) => {
      if (event.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", beiTaste);
    return () => window.removeEventListener("keydown", beiTaste);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <div
        className="flex max-h-[86vh] w-[min(880px,94vw)] flex-col overflow-hidden rounded-xl border bg-background shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center gap-2 border-b px-4 py-3">
          <strong className="text-[15px]">{title}</strong>
          <span className="text-[12px] text-muted-foreground">{liste.length} Bilder</span>
          <button type="button" onClick={onClose} className="ml-auto rounded-md p-1 text-muted-foreground hover:bg-secondary">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-2 border-b px-4 py-2">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            value={suche}
            onChange={(event) => setSuche(event.target.value)}
            placeholder="Name suchen"
            className="h-9 w-full rounded-md border bg-background px-2 text-sm outline-none focus:border-primary"
          />
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          {isPending ? (
            <p className="flex items-center gap-2 py-8 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" /> Bilder werden geladen …
            </p>
          ) : liste.length ? (
            <div className="grid grid-cols-3 gap-2 md:grid-cols-4">
              {liste.map((asset) => (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => {
                    onPick?.(asset);
                    onClose?.();
                  }}
                  title={asset.name || NAMEN[asset.kind] || "Bild"}
                  className="overflow-hidden rounded-lg border text-left hover:border-primary"
                >
                  <SignedImage image={{ file_uri: asset.thumbnail_url || asset.file_url }} className="aspect-square w-full object-cover" />
                  <span className="block truncate px-1.5 py-1 text-[11px] text-muted-foreground">
                    {asset.name || NAMEN[asset.kind] || "Bild"}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <p className="py-8 text-center text-sm text-muted-foreground">
              {suche.trim() ? "Kein Treffer." : "Keine Bilder in dieser Ansicht."}
            </p>
          )}
        </div>

        {liste.length >= grenze ? (
          <div className="border-t px-4 py-2">
            <button
              type="button"
              onClick={() => setGrenze((g) => g + GRENZE)}
              className="rounded-md border px-3 py-1.5 text-[13px] hover:border-primary"
            >
              {GRENZE} weitere laden
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}