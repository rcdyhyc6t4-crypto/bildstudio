import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Folder, ImagePlus, Loader2, Upload } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import AssetCard from "@/components/assets/AssetCard";
import AssetViewer from "@/components/assets/AssetViewer";
import OptionSelect from "@/components/studio/OptionSelect";
import { Button } from "@/components/ui/button";
import { stashPrompt, uploadFile } from "@/lib/assets";
import { writeEditPrompt } from "@/lib/server-fns";
import { DEFAULT_EDIT_MODEL } from "@/lib/tools";
import { AKTE, HALTUNGEN } from "@/lib/promptNeu";

export const Route = createFileRoute("/_authed/bilder")({
  head: () => ({ meta: [{ title: "Bildbibliothek – Bildstudio" }] }),
  component: LibraryPage,
});

const KINDS = [["all", "Alle Bilder"], ["upload", "Uploads"], ["result", "Ergebnisse"], ["environment", "Umfeld"], ["toy", "Spielzeug"], ["pose", "Posen"]];

const SORTS = [
  ["-created_date", "Neueste zuerst"],
  ["created_date", "Älteste zuerst"],
  ["name", "Name A–Z"],
  ["-name", "Name Z–A"],
];

// Feste Seitengroesse. Es wird immer genau ein Fenster geholt, nie aufaddiert.
const PRO_SEITE = 50;
const FENSTER = PRO_SEITE + 1;
const SPRUNG = 5;

const sortAssets = (list, sort) => {
  const direction = sort.startsWith("-") ? -1 : 1;
  const field = sort.replace(/^-/, "");
  return [...list].sort((a, b) => {
    if (field === "name") {
      const left = String(a.name ?? "");
      const right = String(b.name ?? "");
      if (!left || !right) return left ? -1 : right ? 1 : 0;
      return direction * left.localeCompare(right, "de");
    }
    return direction * String(a.created_date ?? "").localeCompare(String(b.created_date ?? ""));
  });
};

const escapeName = (name) => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const rohListe = (antwort) => (Array.isArray(antwort) ? antwort : antwort?.items ?? []);

const KIND_TOAST = {
  environment: "Als Umfeld markiert.",
  toy: "Als Spielzeug markiert.",
  upload: "Markierung entfernt.",
};

function LibraryPage() {
  const [kind, setKind] = useState("all");
  const [person, setPerson] = useState("");
  const [sort, setSort] = useState("-created_date");
  const [nurRef, setNurRef] = useState(false);
  const [poseSlot, setPoseSlot] = useState("");
  const [seite, setSeite] = useState(1);
  const [sprung, setSprung] = useState(1);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [viewing, setViewing] = useState(null);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const oben = useRef(null);

  useEffect(() => {
    setSeite(1);
  }, [kind, person, sort, nurRef, poseSlot]);

  useEffect(() => {
    setSprung(seite);
    oben.current?.scrollTo({ top: 0, behavior: "smooth" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [seite]);

  const start = (seite - 1) * PRO_SEITE;

  // Ein Fenster holen. Kennt die SDK-Version kein skip, wird das ganze Fenster
  // geholt und vorn abgeschnitten. Dann stimmt die Seite weiterhin.
  const holen = async (query) => {
    const ruf = query
      ? (limit, skip) => base44.entities.ImageAsset.filter(query, sort, limit, skip)
      : (limit, skip) => base44.entities.ImageAsset.list(sort, limit, skip);
    try {
      return rohListe(await ruf(FENSTER, start));
    } catch {
      const roh = rohListe(await ruf(start + FENSTER, 0));
      return roh.slice(start);
    }
  };

  const { data: setsData } = useQuery({
    queryKey: ["identity-sets"],
    queryFn: () => base44.entities.IdentitySet.list({ limit: 50 }),
  });

  // Der Ordner einer Person: alles, was ihr zugeordnet ist. Die Referenzliste
  // darin ist etwas anderes und lädt bei der Erstellung mit.
  const persons = useMemo(() => {
    const map = new Map();
    for (const set of setsData?.items ?? []) {
      const name = String(set.name ?? "").trim();
      if (!name) continue;
      const key = name.toLowerCase();
      const entry = map.get(key) ?? { name, kind: set.kind ?? "her", ids: [], refIds: [], setIds: [] };
      entry.ids.push(...(set.asset_ids ?? []).filter(Boolean));
      entry.refIds.push(...(set.ref_ids ?? []).filter(Boolean));
      entry.setIds.push(set.id);
      map.set(key, entry);
    }
    return [...map.values()];
  }, [setsData]);
  const chosen = persons.find((entry) => entry.name === person) ?? null;

  const personOf = (asset) => {
    const imSet = persons.find((entry) => entry.ids.includes(asset.id));
    if (imSet) return imSet;
    const name = String(asset.name ?? "").toLowerCase();
    if (!name) return null;
    return persons.find((entry) => name.includes(entry.name.toLowerCase())) ?? null;
  };

  const { data, isPending } = useQuery({
    queryKey: ["assets", kind, sort, person, nurRef, seite, poseSlot],
    queryFn: async () => {
      const basis = kind === "all" ? {} : { kind };
      const mitRef = nurRef ? { ...basis, ref: true } : basis;
      const poseFilter = kind === "pose" && poseSlot
        ? (() => {
            const [art, id] = poseSlot.split(":");
            return { [art === "akt" ? "pose_akt" : "pose_haltung"]: id };
          })()
        : {};
      const mitPose = { ...mitRef, ...poseFilter };
      const query = Object.keys(mitPose).length ? mitPose : null;

      if (person === "__none__") {
        const roh = await holen(query);
        const taken = new Set((setsData?.items ?? []).flatMap((set) => set.asset_ids ?? []));
        const offen = roh.filter((asset) => !taken.has(asset.id));
        return { items: offen.slice(0, PRO_SEITE), mehr: roh.length >= FENSTER };
      }

      if (!chosen) {
        const roh = await holen(query);
        return { items: roh.slice(0, PRO_SEITE), mehr: roh.length >= FENSTER };
      }

      const [idsRoh, nameRoh] = await Promise.all([
        chosen.ids.length ? holen({ ...mitPose, id: { $in: chosen.ids } }) : [],
        holen({ ...mitPose, name: { $regex: escapeName(chosen.name), $options: "i" } }),
      ]);
      const merged = new Map();
      for (const asset of [...idsRoh, ...nameRoh]) merged.set(asset.id, asset);
      const sortiert = sortAssets([...merged.values()], sort);
      return {
        items: sortiert.slice(0, PRO_SEITE),
        mehr: idsRoh.length >= FENSTER || nameRoh.length >= FENSTER || sortiert.length > PRO_SEITE,
      };
    },
  });

  // Gesamtzahl nur, wenn das SDK sie kennt. Sonst bleibt es bei "Seite N" ohne Sprünge.
  const { data: gesamt } = useQuery({
    queryKey: ["assets-gesamt", kind, person, nurRef, poseSlot],
    queryFn: async () => {
      const api = base44.entities.ImageAsset;
      if (typeof api.count !== "function") return null;
      const poseFilter = kind === "pose" && poseSlot
        ? (() => {
            const [art, id] = poseSlot.split(":");
            return { [art === "akt" ? "pose_akt" : "pose_haltung"]: id };
          })()
        : {};
      const query = { ...(kind === "all" ? (nurRef ? { ref: true } : {}) : (nurRef ? { kind, ref: true } : { kind })), ...poseFilter };
      try {
        const roh = await api.count(query);
        const zahl = typeof roh === "number" ? roh : roh?.count ?? null;
        return typeof zahl === "number" ? zahl : null;
      } catch {
        return null;
      }
    },
  });

  const assets = data?.items ?? [];
  const mehrDa = Boolean(data?.mehr);
  const seitenGesamt = typeof gesamt === "number" ? Math.max(1, Math.ceil(gesamt / PRO_SEITE)) : null;

  // Leere Seite nach dem Löschen: eine Seite zurück.
  useEffect(() => {
    if (isPending || !data || seite <= 1) return;
    if (data.items.length) return;
    setSeite((s) => Math.max(1, s - 1));
  }, [data, isPending, seite]);

  // Sprünge nur mit bekannter Gesamtzahl, sonst führen sie ins Leere.
  const sprungSeiten = useMemo(() => {
    if (!seitenGesamt) return [];
    const von = Math.max(1, Math.min(seite - 2, seitenGesamt - (SPRUNG - 1)));
    const liste = [];
    for (let n = von; n <= Math.min(seitenGesamt, von + SPRUNG - 1); n += 1) liste.push(n);
    return liste;
  }, [seite, seitenGesamt]);

  const gehZu = (ziel) => {
    const zahl = Math.max(1, Number(ziel) || 1);
    setSeite(seitenGesamt ? Math.min(zahl, seitenGesamt) : zahl);
  };

  const open = (asset, extra = {}) => navigate({ to: "/bearbeiten", search: { basis: asset.id, ...extra } });

  const setRef = async (asset, next) => {
    if (!asset) return;
    const zugehoerig = personOf(asset);
    try {
      await base44.entities.ImageAsset.update(asset.id, { ref: next });
      if (zugehoerig) {
        for (const setId of zugehoerig.setIds) {
          const set = (setsData?.items ?? []).find((eintrag) => eintrag.id === setId);
          if (!set) continue;
          const refs = new Set(set.ref_ids ?? []);
          const ordner = new Set(set.asset_ids ?? []);
          if (next) {
            refs.add(asset.id);
            ordner.add(asset.id);
          } else {
            refs.delete(asset.id);
          }
          await base44.entities.IdentitySet.update(setId, { ref_ids: [...refs], asset_ids: [...ordner] });
        }
      }
      setViewing((current) => (current && current.id === asset.id ? { ...current, ref: next } : current));
      queryClient.invalidateQueries({ queryKey: ["identity-sets"] });
      queryClient.invalidateQueries({ queryKey: ["assets"] });
      queryClient.invalidateQueries({ queryKey: ["set-bilder"] });
      toast.success(
        next
          ? zugehoerig
            ? `Referenzfoto für ${zugehoerig.name}. Geht bei jeder Erstellung mit.`
            : "Als Referenzfoto markiert."
          : "Nur noch im Ordner, kein Referenzfoto mehr."
      );
    } catch {
      toast.error("Die Markierung hat nicht geklappt. Bitte nochmal versuchen.");
    }
  };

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
      queryClient.invalidateQueries({ queryKey: ["assets-gesamt"] });
      queryClient.invalidateQueries({ queryKey: ["set-bilder"] });
    } catch {
      toast.error("Löschen hat nicht geklappt. Bitte nochmal versuchen.");
    }
  };

  const rename = async (asset, name) => {
    const next = String(name ?? "").trim();
    try {
      await base44.entities.ImageAsset.update(asset.id, { name: next });
      setViewing((current) => (current ? { ...current, name: next } : current));
      queryClient.invalidateQueries({ queryKey: ["assets"] });
      queryClient.invalidateQueries({ queryKey: ["set-bilder"] });
      toast.success("Name gespeichert.");
    } catch {
      toast.error("Der Name konnte nicht gespeichert werden. Bitte nochmal versuchen.");
    }
  };

  const mark = async (asset, kind) => {
    try {
      await base44.entities.ImageAsset.update(asset.id, { kind });
      queryClient.invalidateQueries({ queryKey: ["assets"] });
      toast.success(KIND_TOAST[kind] ?? "Markierung gesetzt.");
    } catch {
      toast.error("Das hat nicht geklappt. Bitte nochmal versuchen.");
    }
  };

  const setPoseZuordnung = async (asset, wert) => {
    const [art, id] = String(wert ?? "").split(":");
    const patch = art === "akt"
      ? { pose_akt: id, pose_haltung: null }
      : art === "haltung"
        ? { pose_haltung: id, pose_akt: null }
        : { pose_akt: null, pose_haltung: null };
    try {
      await base44.entities.ImageAsset.update(asset.id, patch);
      queryClient.invalidateQueries({ queryKey: ["assets"] });
      queryClient.invalidateQueries({ queryKey: ["posen"] });
      toast.success("Pose zugeordnet.");
    } catch {
      toast.error("Die Zuordnung hat nicht geklappt.");
    }
  };

  const addFiles = async (fileList) => {
    const files = [...fileList].filter((file) => file.type.startsWith("image/"));
    if (!files.length) return;
    setUploading(true);
    try {
      for (const file of files) {
        const satz = await uploadFile(file, kind === "pose" ? "pose" : "upload");
        if (kind === "pose" && poseSlot) {
          const [art, id] = poseSlot.split(":");
          await base44.entities.ImageAsset.update(satz.id, art === "akt" ? { pose_akt: id } : { pose_haltung: id }).catch(() => null);
        }
      }
      queryClient.invalidateQueries({ queryKey: ["assets"] });
      queryClient.invalidateQueries({ queryKey: ["assets-gesamt"] });
      toast.success(files.length === 1 ? "Bild hochgeladen." : `${files.length} Bilder hochgeladen.`);
    } catch {
      toast.error("Der Upload hat nicht geklappt. Bitte nochmal versuchen.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div ref={oben} className="px-4 pb-8 md:h-full md:overflow-y-auto md:px-5">
      <div className="flex h-16 items-center gap-3">
        <h1 className="text-xl md:text-2xl">Bildbibliothek</h1>
        {busy && <Loader2 className="h-4 w-4 animate-spin text-primary" />}
        <label className="ml-auto inline-flex h-9 cursor-pointer items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90">
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          {uploading ? "Wird geladen …" : "Hochladen"}
          <input
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            disabled={uploading}
            onChange={(event) => { addFiles(event.target.files); event.target.value = ""; }}
          />
        </label>
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-2">
        {KINDS.map(([value, label]) => (
          <Button key={value} size="sm" variant={kind === value ? "secondary" : "outline"} onClick={() => setKind(value)}>{label}</Button>
        ))}
        <Button size="sm" variant={nurRef ? "secondary" : "outline"} onClick={() => setNurRef((v) => !v)}>
          Nur Referenzfotos
        </Button>
        <div className="ml-auto w-44">
          <OptionSelect label="Reihenfolge" value={sort} onChange={setSort} options={SORTS} />
        </div>
      </div>

      {kind === "pose" && (
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="text-[13px] text-muted-foreground">Pose für</span>
          <select
            value={poseSlot}
            onChange={(e) => setPoseSlot(e.target.value)}
            className="h-9 rounded-md border px-2 text-[13px]"
          >
            <option value="">Alle Posen</option>
            <optgroup label="Handlungen">
              {AKTE.map((a) => <option key={a.id} value={`akt:${a.id}`}>{a.label}</option>)}
            </optgroup>
            <optgroup label="Stellungen">
              {HALTUNGEN.map((h) => <option key={h.id} value={`haltung:${h.id}`}>{h.label}</option>)}
            </optgroup>
          </select>
        </div>
      )}

      {persons.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-[13px] text-muted-foreground"><Folder className="h-3.5 w-3.5" /> Ordner</span>
          <Button size="sm" variant={person ? "outline" : "secondary"} onClick={() => setPerson("")}>Alle</Button>
          <Button size="sm" variant={person === "__none__" ? "secondary" : "outline"} onClick={() => setPerson(person === "__none__" ? "" : "__none__")}>Ohne Person</Button>
          {persons.map((entry) => (
            <Button
              key={entry.name}
              size="sm"
              variant={person === entry.name ? "secondary" : "outline"}
              onClick={() => setPerson(person === entry.name ? "" : entry.name)}
              title={`${entry.ids.length} Bilder im Ordner, ${entry.refIds.length} davon Referenzfotos`}
            >
              <Folder />
              {entry.name}
              {entry.ids.length ? ` · ${entry.ids.length}` : ""}
              {entry.refIds.length ? ` · ${entry.refIds.length} Ref` : ""}
            </Button>
          ))}
        </div>
      )}

      {isPending ? (
        <p className="flex items-center gap-2 py-10 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Bilder werden geladen …</p>
      ) : !assets.length ? (
        <p className="rounded-xl border bg-secondary/40 px-6 py-16 text-center text-sm text-muted-foreground">
          {nurRef
            ? "Hier ist noch kein Bild als Referenzfoto markiert."
            : person === "__none__"
              ? "Alle Bilder sind bereits einer Person zugeordnet."
              : person ? `Der Ordner ${person} ist leer.` : "Hier erscheinen deine Bilder."}
        </p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
            {assets.map((asset) => {
              const zugehoerig = personOf(asset);
              return (
                <div key={asset.id} className="flex flex-col gap-1">
                  <AssetCard
                    asset={asset}
                    onOpen={() => setViewing(asset)}
                    onBase={() => open(asset)}
                    onReference={() => navigate({ to: "/bearbeiten", search: { refs: asset.id } })}
                    onEnv={() => mark(asset, asset.kind === "environment" ? "upload" : "environment")}
                    onToy={() => mark(asset, asset.kind === "toy" ? "upload" : "toy")}
                    onPrompt={() => promptFrom(asset)}
                    onDelete={() => remove(asset)}
                  />
                  <button
                    type="button"
                    onClick={() => setRef(asset, !asset.ref)}
                    className={`flex items-center justify-center gap-1 rounded-md border px-2 py-1 text-[11px] ${
                      asset.ref
                        ? "border-emerald-600 bg-emerald-600 text-white"
                        : "border-neutral-300 text-neutral-600"
                    }`}
                  >
                    <ImagePlus className="h-3 w-3" />
                    {asset.ref ? "Referenzfoto" : "normales Foto"}
                  </button>
                  {asset.kind === "pose" && (
                    <select
                      value={asset.pose_akt ? `akt:${asset.pose_akt}` : asset.pose_haltung ? `haltung:${asset.pose_haltung}` : ""}
                      onChange={(e) => setPoseZuordnung(asset, e.target.value)}
                      className="h-8 rounded-md border px-2 text-[11px]"
                    >
                      <option value="">nicht zugeordnet</option>
                      <optgroup label="Handlungen">
                        {AKTE.map((a) => <option key={a.id} value={`akt:${a.id}`}>{a.label}</option>)}
                      </optgroup>
                      <optgroup label="Stellungen">
                        {HALTUNGEN.map((h) => <option key={h.id} value={`haltung:${h.id}`}>{h.label}</option>)}
                      </optgroup>
                    </select>
                  )}
                  {zugehoerig && (
                    <span className="inline-flex items-center gap-1 truncate px-0.5 text-[10px] text-muted-foreground">
                      <Folder className="h-2.5 w-2.5" /> {zugehoerig.name}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2 border-t pt-4">
            <span className="text-[13px] text-muted-foreground">
              Seite {seite}{seitenGesamt ? ` von ${seitenGesamt}` : ""} · {PRO_SEITE} pro Seite · {assets.length} auf dieser Seite
            </span>
            <div className="ml-auto flex flex-wrap items-center gap-1">
              <Button size="sm" variant="outline" disabled={seite <= 1} onClick={() => setSeite((s) => Math.max(1, s - 1))}>
                <ChevronLeft /> Zurück
              </Button>
              {sprungSeiten.map((n) => (
                <Button key={n} size="sm" variant={n === seite ? "secondary" : "outline"} onClick={() => gehZu(n)}>
                  {n}
                </Button>
              ))}
              <Button size="sm" variant="outline" disabled={!mehrDa} onClick={() => setSeite((s) => s + 1)}>
                Weiter <ChevronRight />
              </Button>
              <span className="mx-1 inline-flex items-center gap-1 text-[12px] text-muted-foreground">
                zu Seite
                <input
                  value={sprung}
                  onChange={(e) => setSprung(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") gehZu(sprung);
                  }}
                  onBlur={() => gehZu(sprung)}
                  inputMode="numeric"
                  className="h-8 w-14 rounded-md border px-2 text-center text-[12px]"
                />
              </span>
            </div>
          </div>
        </>
      )}

      <AssetViewer
        key={viewing?.id ?? "leer"}
        asset={viewing}
        sets={setsData?.items ?? []}
        onPersonChanged={() => {
          queryClient.invalidateQueries({ queryKey: ["identity-sets"] });
          queryClient.invalidateQueries({ queryKey: ["assets"] });
        }}
        onClose={() => setViewing(null)}
        onRename={(name) => rename(viewing, name)}
        onBase={() => open(viewing)}
        onReference={() => navigate({ to: "/bearbeiten", search: { refs: viewing.id } })}
        onRef={(asset, next) => setRef(asset, next)}
        onEnv={() => mark(viewing, viewing.kind === "environment" ? "upload" : "environment")}
        onToy={() => mark(viewing, viewing.kind === "toy" ? "upload" : "toy")}
        onPrompt={() => promptFrom(viewing)}
        onDelete={() => remove(viewing)}
      />
    </div>
  );
}