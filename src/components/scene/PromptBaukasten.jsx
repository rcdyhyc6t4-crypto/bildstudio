// src/components/scene/PromptBaukasten.jsx
// Wer spielt sind Icon-Knoepfe. Die Stellung wird ueber zwei Lagen gewaehlt:
// erst wo die Frau ist, dann wo der Mann ist. Daraus folgt die Stellung, und die
// Stellung bringt ihre Handlungen und Orte selbst mit. Jede Aenderung laeuft
// durch nachziehen. Gesicht und Ausdruck sind fuer sie und ihn getrennt.
// Der andere Mann hat seine eigene Bildauswahl, Kleidung wird kombiniert.

import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Images, Loader2, RotateCcw, Search, ShieldCheck, Star, Upload,
  Users, ArrowDownToLine, ArrowUpFromLine, User, UserPlus, X,
} from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import SignedImage from "@/components/studio/SignedImage";
import AssetPickDialog from "@/components/scene/AssetPickDialog";
import { uploadFile } from "@/lib/assets";
import {
  AUSDRUCK, GRENZE, KLEIDUNG, NEG_MAX, ORTE, SPERMA, SPIELARTEN, SQUIRT,
  akteFuerPosition, allein, andere, baueAlles, camId, erLagenFuer, fehltListe, formatFuer,
  gesichtLage, gesichtOptionen, haltungVon, haltungenFuerLagen, kameraText, kamerasFuer,
  kamerasSortiert, nachziehen, positionenFuer, pruefeWahl, refPlan, sieLagenFuer,
  spermaMoeglich, tiefenFuer, toysFuer,
} from "@/lib/promptNeu";

const SPEICHER = "promptbaukasten:wahl";
const VORSCHAU = 24;
const SEITE = 120;

const IKON = { beide: Users, bei_mir: ArrowDownToLine, bei_ihr: ArrowUpFromLine, allein: User, andere: UserPlus };

const KARTE = "rounded-xl border border-slate-200 bg-white shadow-sm";
const KOPF_ZEILE = "flex items-center gap-2 px-3 pt-3";
const NR = "flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-800 text-[11px] font-bold text-white";
const TITEL = "text-[12px] font-semibold text-slate-800";
const HILFE = "px-3 pb-1 text-[11px] leading-snug text-slate-400";
const KOERPER = "flex flex-col gap-2 px-3 pb-3";
const FELD = "w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-[13px] text-slate-800";
const KLEIN = "inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-1 text-[11px] text-slate-600 disabled:opacity-40";
const DETAIL = "mt-1 rounded-lg border border-slate-200 bg-slate-50 p-2 text-[11px] leading-snug text-slate-500";
const KACHEL = "relative h-[95px] w-[76px] shrink-0 overflow-hidden rounded-lg border-2";
const KLEIN_KACHEL = "relative h-[70px] w-[56px] shrink-0 overflow-hidden rounded-lg border-2";
const TAG = "rounded-lg border px-2 py-1.5 text-left text-[12px]";
const TAG_AN = "border-emerald-500 bg-emerald-50 text-slate-800";
const TAG_AUS = "border-slate-200 bg-white text-slate-700";
const IKON_KNOPF = "flex flex-col items-center gap-1 rounded-xl border px-2 py-3 text-[11px]";
const IKON_AN = "border-emerald-500 bg-emerald-50 text-slate-800";
const IKON_AUS = "border-slate-200 bg-white text-slate-600";
const LABEL = "flex flex-col gap-1 text-[11px] text-slate-500";
const CHIP = "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px]";

const zeilen = (d) => (Array.isArray(d) ? d : d?.items ?? []);
const escapeRe = (name) => String(name ?? "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const KLEIDUNG_GRUPPEN = [
  { id: "basis", label: "Basis", ids: ["nackt", "dessous", "bh", "kleid", "hemd", "sport", "schuhe"] },
  { id: "reiz", label: "Reizwaesche", ids: ["korsett", "bodysuit", "straps", "latex", "leder", "harness", "fishnet"] },
  { id: "rollen", label: "Rollen", ids: ["schuluniform", "krankenschwester", "bikini", "bademantel", "stiefel", "mantel", "handschuhe", "brille", "krawatte"] },
  { id: "bdsm", label: "BDSM", ids: ["halsband", "augenbinde", "knebel", "handschellen", "seil"] },
];

const bilderFuerPerson = async (set, grenze) => {
  if (!set?.id) return [];
  const ids = (set.asset_ids ?? []).filter(Boolean);
  const [byIds, byName] = await Promise.all([
    ids.length ? base44.entities.ImageAsset.filter({ id: { $in: ids } }, "-created_date", grenze) : [],
    set.name
      ? base44.entities.ImageAsset
        .filter({ name: { $regex: escapeRe(set.name), $options: "i" } }, "-created_date", grenze)
        .catch(() => [])
      : [],
  ]);
  const map = new Map();
  for (const b of [...zeilen(byIds), ...zeilen(byName)]) if (b?.id) map.set(b.id, b);
  return [...map.values()].sort((a, b) => String(b.created_date ?? "").localeCompare(String(a.created_date ?? "")));
};

function Schritt({ nr, titel, hilfe, fertig, gesperrt, children }) {
  return (
    <div className={`${KARTE} ${gesperrt ? "opacity-50" : ""}`}>
      <div className={KOPF_ZEILE}>
        <span className={NR}>{fertig ? "✓" : nr}</span>
        <span className={TITEL}>{titel}</span>
      </div>
      <div className={HILFE}>{hilfe}</div>
      <div className={KOERPER}>{children}</div>
    </div>
  );
}

function Winkel({ cam, aktiv, bei }) {
  const [offen, setOffen] = useState(false);
  return (
    <div className={`rounded-lg border ${aktiv ? "border-emerald-500 bg-emerald-50" : "border-slate-200 bg-white"}`}>
      <div className="flex items-start gap-1">
        <button type="button" onClick={bei} className="flex-1 px-2 py-1.5 text-left text-[12px] text-slate-700">
          {cam.label}
        </button>
        <button
          type="button"
          onClick={() => setOffen((o) => !o)}
          className="px-2 py-1.5 text-[11px] text-slate-400"
          aria-label="Was zeigt dieser Winkel"
        >
          {offen ? "−" : "?"}
        </button>
      </div>
      {offen ? (
        <div className={DETAIL}>
          <div>{cam.text}</div>
          <img
            src={`/cams/${cam.id}.jpg`}
            alt={cam.label}
            className="mt-1 w-full rounded-md border border-slate-200 object-cover"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        </div>
      ) : null}
    </div>
  );
}

function BildWahl({ titel, hinweis, set, gewaehlt, basis, mehrere, lade, onWaehlen, onUpload, onReset }) {
  const qc = useQueryClient();
  const [offen, setOffen] = useState(false);
  const [suche, setSuche] = useState("");
  const [grenze, setGrenze] = useState(VORSCHAU);

  const { data: liste, isPending } = useQuery({
    queryKey: ["set-bilder", set?.id, grenze],
    enabled: Boolean(set?.id),
    queryFn: () => bilderFuerPerson(set, grenze),
  });

  const alle = liste ?? [];
  const wort = suche.trim().toLowerCase();
  const treffer = wort ? alle.filter((b) => String(b.name ?? "").toLowerCase().includes(wort)) : alle;

  const aktuell =
    (gewaehlt.length ? alle.find((b) => b.id === gewaehlt[0]) : null) ??
    (basis ? alle.find((b) => b.id === basis) : null) ??
    (gewaehlt.length ? { id: gewaehlt[0], name: "gewaehltes Bild" } : null) ??
    (!gewaehlt.length ? alle[0] ?? null : null);
  const automatisch = !gewaehlt.length;
  const istRef = Boolean(aktuell?.ref);

  const alsReferenz = async () => {
    const id = aktuell?.id;
    if (!id || !set?.id || istRef) return;
    const refs = [...new Set([...(set.ref_ids ?? []), id])];
    const ordner = [...new Set([...(set.asset_ids ?? []), id])];
    try {
      await base44.entities.ImageAsset.update(id, { ref: true });
      await base44.entities.IdentitySet.update(set.id, { ref_ids: refs, asset_ids: ordner });
      qc.invalidateQueries({ queryKey: ["set-bilder", set.id] });
      qc.invalidateQueries({ queryKey: ["identitySets"] });
      toast.success("Als Referenzfoto markiert.");
    } catch {
      toast.error("Die Markierung hat nicht geklappt.");
    }
  };

  return (
    <div className="flex flex-col gap-1">
      <div className="text-[11px] text-slate-500">{titel}</div>
      <div className="flex items-start gap-2">
        <div className={`${KACHEL} ${aktuell ? "border-slate-200" : "border-dashed border-slate-300"}`}>
          {aktuell?.file_url || aktuell?.thumbnail_url ? (
            <SignedImage image={{ file_uri: aktuell.thumbnail_url || aktuell.file_url }} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-slate-50 px-1 text-center text-[10px] text-slate-400">
              kein Bild
            </div>
          )}
          {aktuell && automatisch ? (
            <span className="absolute inset-x-0 bottom-0 bg-slate-800/80 py-0.5 text-center text-[9px] text-white">automatisch</span>
          ) : null}
          {aktuell && istRef ? (
            <span className="absolute left-0 top-0 bg-emerald-600 px-1 text-[9px] text-white">Ref</span>
          ) : null}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="truncate text-[11px] text-slate-600">{aktuell?.name || "ohne Namen"}</div>
          <div className="flex flex-wrap gap-1">
            <button type="button" className={KLEIN} onClick={() => setOffen((o) => !o)}>
              <Images className="h-3 w-3" /> aus Bibliothek
            </button>
            <label className={`${KLEIN} cursor-pointer ${lade ? "opacity-40" : ""}`}>
              {lade ? <Loader2 className="h-3 w-3 animate-spin" /> : <Upload className="h-3 w-3" />} hochladen
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                disabled={lade}
                onChange={(e) => {
                  onUpload(e.target.files);
                  e.target.value = "";
                }}
              />
            </label>
            <button type="button" className={KLEIN} onClick={alsReferenz} disabled={!aktuell || istRef}>
              <Star className="h-3 w-3" /> Referenz
            </button>
            <button type="button" className={KLEIN} onClick={onReset} disabled={automatisch}>
              <RotateCcw className="h-3 w-3" /> automatisch
            </button>
          </div>
          {hinweis ? <div className="text-[10px] leading-snug text-slate-400">{hinweis}</div> : null}
        </div>
      </div>

      {offen ? (
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-2">
          <div className="mb-1 flex items-center gap-1">
            <Search className="h-3 w-3 text-slate-400" />
            <input
              value={suche}
              onChange={(e) => setSuche(e.target.value)}
              placeholder="Name suchen"
              className="h-7 w-full rounded-md border border-slate-300 bg-white px-2 text-[12px]"
            />
          </div>
          {isPending ? (
            <div className="flex items-center gap-1 py-2 text-[11px] text-slate-400">
              <Loader2 className="h-3 w-3 animate-spin" /> Bilder werden geladen
            </div>
          ) : treffer.length ? (
            <>
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {treffer.map((b) => {
                  const an = gewaehlt.includes(b.id);
                  const platz = mehrere ? gewaehlt.indexOf(b.id) + 1 : 0;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => onWaehlen(b.id)}
                      title={b.name || "ohne Namen"}
                      className={`${KLEIN_KACHEL} ${an ? "border-emerald-500" : "border-slate-200"} bg-white`}
                    >
                      <SignedImage image={{ file_uri: b.thumbnail_url || b.file_url }} className="h-full w-full object-cover" />
                      {b.ref ? <span className="absolute left-0 top-0 bg-emerald-600 px-1 text-[9px] text-white">Ref</span> : null}
                      {an ? (
                        <span className="absolute inset-x-0 bottom-0 bg-emerald-600 py-0.5 text-center text-[9px] text-white">
                          {mehrere ? `Bild ${platz}` : "gewählt"}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
              {alle.length >= grenze ? (
                <button type="button" className={`${KLEIN} mt-1`} onClick={() => setGrenze((g) => g + SEITE)}>
                  weitere laden
                </button>
              ) : null}
            </>
          ) : (
            <div className="py-2 text-[11px] text-amber-600">
              {alle.length ? "Kein Treffer." : "Im Ordner dieser Person liegt noch kein Bild. Lade eins hoch."}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}

function AndererMannWahl({ bild, lade, onPick, onUpload, onClear }) {
  return (
    <div className="flex items-start gap-2">
      <div className="relative h-[76px] w-[60px] shrink-0 overflow-hidden rounded-lg border-2 border-slate-200 bg-slate-50">
        {bild?.thumbnail_url || bild?.file_url ? (
          <SignedImage image={{ file_uri: bild.thumbnail_url || bild.file_url }} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center px-1 text-center text-[10px] text-slate-400">kein Bild</div>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="truncate text-[11px] text-slate-600">{bild?.name || "ohne Namen"}</div>
        <div className="flex flex-wrap gap-1">
          <button type="button" className={KLEIN} onClick={onPick}>
            <Images className="h-3 w-3" /> aus Bibliothek
          </button>
          <label className={`${KLEIN} cursor-pointer ${lade ? "opacity-40" : ""}`}>
            {lade ? <Loader2 className="h-3 w-3 animate-spin" /> : <Upload className="h-3 w-3" />} hochladen
            <input type="file" accept="image/*" className="sr-only" disabled={lade} onChange={(e) => { onUpload(e.target.files); e.target.value = ""; }} />
          </label>
          {bild ? (
            <button type="button" className={KLEIN} onClick={onClear}>
              <X className="h-3 w-3" /> leeren
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function PosenWahl({ akt, haltung, gewaehlt, lade, onWaehlen, onUpload, onLeeren }) {
  const { data: posen } = useQuery({
    queryKey: ["posen", akt, haltung],
    enabled: Boolean(akt),
    queryFn: () => base44.entities.ImageAsset.filter({ kind: "pose" }, "-created_date", 200),
  });
  const liste = zeilen(posen).filter((b) => b.pose_akt === akt || (haltung && b.pose_haltung === haltung));

  return (
    <div className="flex flex-col gap-1 rounded-lg border border-slate-200 bg-slate-50 p-2">
      <div className="flex items-center justify-between">
        <span className="text-[11px] text-slate-500">Posenvorlage</span>
        {gewaehlt ? (
          <button type="button" className={KLEIN} onClick={onLeeren}>
            <X className="h-3 w-3" /> leeren
          </button>
        ) : null}
      </div>

      {liste.length ? (
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {liste.map((b) => {
            const an = b.id === gewaehlt;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => onWaehlen(b.id)}
                title={b.name || "Pose"}
                className={`${KLEIN_KACHEL} ${an ? "border-emerald-500" : "border-slate-200"} bg-white`}
              >
                <SignedImage image={{ file_uri: b.thumbnail_url || b.file_url }} className="h-full w-full object-cover" />
                {an ? (
                  <span className="absolute inset-x-0 bottom-0 bg-emerald-600 py-0.5 text-center text-[9px] text-white">gewählt</span>
                ) : null}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="text-[11px] text-slate-400">Noch keine Pose für diese Handlung.</div>
      )}

      <label className={`${KLEIN} cursor-pointer ${lade ? "opacity-40" : ""}`}>
        {lade ? <Loader2 className="h-3 w-3 animate-spin" /> : <Upload className="h-3 w-3" />} Pose hochladen
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          disabled={lade}
          onChange={(e) => { onUpload(e.target.files); e.target.value = ""; }}
        />
      </label>

      <div className="text-[10px] leading-snug text-slate-400">
        Liefert nur Handlung, Körpergeometrie und Kamera. Personen, Gesicht, Raum und Stil kommen nicht aus diesem Bild.
      </div>
    </div>
  );
}

export default function PromptBaukasten({ wahl, setWahl, onBuild }) {
  const qc = useQueryClient();
  const abgeleitet = useMemo(() => nachziehen(wahl), [wahl]);
  const plan = useMemo(() => refPlan(abgeleitet), [abgeleitet]);

  const [lade, setLade] = useState(null);
  const [zurueck, setZurueck] = useState(false);
  const [pruef, setPruef] = useState(null);
  const [picking, setPicking] = useState(null);
  const [andereBild, setAndereBild] = useState(null);

  const { data: setDaten } = useQuery({
    queryKey: ["identitySets"],
    queryFn: () => base44.entities.IdentitySet.list(),
  });

  const sets = zeilen(setDaten).filter((s) => s?.name);
  const frauen = sets.filter((s) => s.kind !== "him");
  const maenner = sets.filter((s) => s.kind === "him");

  const setze = (teil) => setWahl((w) => nachziehen({ ...w, ...teil }));

  const alleinWahl = allein(abgeleitet);
  const andereWahl = andere(abgeleitet);
  const position = haltungVon(abgeleitet.haltung);
  const akteDerPosition = useMemo(
    () => akteFuerPosition(abgeleitet.haltung, abgeleitet.spielart),
    [abgeleitet.haltung, abgeleitet.spielart],
  );
  const akt = abgeleitet.akt ? akteDerPosition.find((a) => a.id === abgeleitet.akt) ?? null : null;
  const mitMann = !alleinWahl;
  const mehrere = abgeleitet.akt === "gurt";

  useEffect(() => {
    try {
      sessionStorage.setItem(SPEICHER, JSON.stringify(wahl));
    } catch {
      // Speicher gesperrt, der Zustand bleibt.
    }
  }, [wahl]);

  useEffect(() => {
    if (zurueck || !sets.length) return;
    setZurueck(true);
    let roh = null;
    try {
      roh = sessionStorage.getItem(SPEICHER);
    } catch {
      return;
    }
    if (!roh) return;
    try {
      const alt = JSON.parse(roh);
      setWahl((w) =>
        nachziehen({
          ...w,
          ...alt,
          sieSet: sets.find((s) => s.id === alt?.sieSet?.id) ?? null,
          erSet: sets.find((s) => s.id === alt?.erSet?.id) ?? null,
          bilder: Array.isArray(alt?.bilder) ? alt.bilder : [],
          meine: Array.isArray(alt?.meine) ? alt.meine : [],
        }),
      );
    } catch {
      // Kaputter Eintrag.
    }
  }, [sets.length, zurueck, setWahl]);

  // Das Bild des anderen Mannes aus der Wahl laden, nie aus dem eigenen Satz.
  useEffect(() => {
    const id = (abgeleitet.andereMann ?? [])[0];
    if (!id) {
      setAndereBild(null);
      return;
    }
    if (andereBild?.id === id) return;
    base44.entities.ImageAsset.get(id).then(setAndereBild).catch(() => setAndereBild(null));
  }, [abgeleitet.andereMann]);

  const waehleSpielart = (id) =>
    setWahl((w) => {
      const bleibt = w.ort && positionenFuer(w.ort, id).length ? w.ort : null;
      return nachziehen({
        ...w,
        spielart: id,
        ort: bleibt,
        haltung: null,
        akt: null,
        cam: null,
        ...(id === "allein" ? { erSet: null, meine: [], sperma: null } : {}),
      });
    });

  const waehlePosition = (id) => setWahl((w) => nachziehen({ ...w, haltung: id, akt: null, cam: null }));
  const waehleAkt = (id) => setWahl((w) => nachziehen({ ...w, akt: id, toy: null }));

  const waehleSie = (id) => {
    const treffer = haltungenFuerLagen(abgeleitet.ort, abgeleitet.spielart, id, null);
    if (!treffer.length) return;
    const mitEr = position?.er ? treffer.find((x) => x.er === position.er) : null;
    waehlePosition((mitEr ?? treffer[0]).id);
  };

  const waehleEr = (id) => {
    const treffer = haltungenFuerLagen(abgeleitet.ort, abgeleitet.spielart, position?.sie, id);
    if (treffer.length) waehlePosition(treffer[0].id);
  };

  const hochladen = async (dateien, ziel) => {
    const set = ziel === "sie" ? abgeleitet.sieSet : abgeleitet.erSet;
    const datei = [...(dateien ?? [])].find((f) => f.type.startsWith("image/"));
    if (!datei) return;
    if (ziel !== "andere" && ziel !== "pose" && !set?.id) return;
    setLade(ziel);
    try {
      const satz = await uploadFile(datei, ziel === "pose" ? "pose" : "upload");
      if (ziel === "pose") {
        await base44.entities.ImageAsset.update(satz.id, {
          pose_akt: abgeleitet.akt,
          name: `Pose ${abgeleitet.akt}`,
        }).catch(() => null);
        setze({ poseBild: { ...(abgeleitet.poseBild ?? {}), [abgeleitet.akt]: satz.id } });
        qc.invalidateQueries({ queryKey: ["posen", abgeleitet.akt] });
      } else if (ziel === "andere") {
        setze({ andereMann: [satz.id] });
      } else if (ziel === "sie") {
        const ordner = [...new Set([...(set.asset_ids ?? []), satz.id])];
        await base44.entities.ImageAsset.update(satz.id, { name: `${set.name} · Upload` }).catch(() => null);
        await base44.entities.IdentitySet.update(set.id, { asset_ids: ordner }).catch(() => null);
        setze({ sieSet: { ...set, asset_ids: ordner }, bilder: mehrere ? [...(abgeleitet.bilder ?? []), satz.id] : [satz.id] });
      } else {
        const ordner = [...new Set([...(set.asset_ids ?? []), satz.id])];
        await base44.entities.ImageAsset.update(satz.id, { name: `${set.name} · Upload` }).catch(() => null);
        await base44.entities.IdentitySet.update(set.id, { asset_ids: ordner }).catch(() => null);
        setze({ erSet: { ...set, asset_ids: ordner }, meine: [satz.id] });
      }
      qc.invalidateQueries({ queryKey: ["assets"] });
    } catch {
      toast.error("Das Bild konnte nicht hochgeladen werden. Bitte nochmal versuchen.");
    } finally {
      setLade(null);
    }
  };

  const orte = useMemo(
    () => ORTE.filter((o) => positionenFuer(o.id, abgeleitet.spielart).length),
    [abgeleitet.spielart],
  );

  const sieLagen = useMemo(
    () => sieLagenFuer(abgeleitet.ort, abgeleitet.spielart),
    [abgeleitet.ort, abgeleitet.spielart],
  );
  const erLagen = useMemo(
    () => erLagenFuer(abgeleitet.ort, abgeleitet.spielart, position?.sie),
    [abgeleitet.ort, abgeleitet.spielart, position?.sie],
  );
  const passende = useMemo(
    () => haltungenFuerLagen(abgeleitet.ort, abgeleitet.spielart, position?.sie, position?.er),
    [abgeleitet.ort, abgeleitet.spielart, position?.sie, position?.er],
  );

  const tiefen = akt?.tiefe ? tiefenFuer(abgeleitet.akt, abgeleitet.toy) : [];
  const toys = akt?.werkzeug === "toy" ? toysFuer(akt.loch, abgeleitet.akt) : [];

  const cams = kamerasSortiert(
    kamerasFuer(abgeleitet.akt, abgeleitet.ort, abgeleitet.haltung, abgeleitet.kopf, abgeleitet.quelle, alleinWahl),
    abgeleitet.haltung,
  ).map((c) => ({ ...c, text: kameraText({ ...abgeleitet, cam: c.id }) }));

  const gesichtSieOpt = useMemo(() => gesichtOptionen(abgeleitet, "sie"), [abgeleitet]);
  const gesichtErOpt = useMemo(() => gesichtOptionen(abgeleitet, "er"), [abgeleitet]);

  const fehlt = useMemo(() => {
    const liste = fehltListe(abgeleitet);
    if (mehrere && (abgeleitet.bilder ?? []).length < 2) liste.push("zweites Bild");
    return liste;
  }, [abgeleitet, mehrere]);

  const fehler = useMemo(() => pruefeWahl(abgeleitet), [abgeleitet]);
  const laenge = useMemo(() => (fehlt.length || fehler.length ? 0 : baueAlles(abgeleitet).prompt.length), [abgeleitet, fehlt.length, fehler.length]);
  const negLaenge = useMemo(() => (fehlt.length || fehler.length ? 0 : baueAlles(abgeleitet).negative.length), [abgeleitet, fehlt.length, fehler.length]);

  const schritte = [
    Boolean(abgeleitet.spielart),
    Boolean(abgeleitet.sieSet),
    ...(mitMann ? [Boolean(abgeleitet.erSet)] : []),
    Boolean(abgeleitet.ort),
    Boolean(abgeleitet.haltung),
    Boolean(abgeleitet.akt),
    Boolean(abgeleitet.cam),
  ];
  const fertig = schritte.filter(Boolean).length;

  const bauen = () => {
    if (fehlt.length || fehler.length) return;
    const r = baueAlles(abgeleitet);
    if (r.fehler.length || !r.prompt) {
      setPruef(r.fehler.length ? r.fehler : ["Der Prompt blieb leer."]);
      return;
    }
    const art = formatFuer(camId(abgeleitet));
    onBuild({
      prompt: r.prompt,
      negativ: r.negative,
      base: plan.base,
      refs: plan.refs,
      format: art === "weit" ? "16:9" : art === "quer" ? "4:3" : "9:16",
      ergaenzt: r.ergaenzt,
      hinweis: r.hinweis,
    });
  };

  const durchpruefen = async () => {
    try {
      const { kurzLauf } = await import("@/lib/promptTest.js");
      const liste = kurzLauf();
      setPruef(liste.length ? liste : ["Alles grün."]);
    } catch {
      setPruef(["Die Testdatei fehlt."]);
    }
  };

  const kleidungToggle = (id) =>
    setWahl((w) => {
      const liste = Array.isArray(w.kleidung) ? [...w.kleidung] : [];
      const i = liste.indexOf(id);
      if (i >= 0) liste.splice(i, 1);
      else liste.push(id);
      return nachziehen({ ...w, kleidung: liste });
    });

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 border-b border-slate-200 px-3 py-2">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200">
          <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${(fertig / schritte.length) * 100}%` }} />
        </div>
        <span className="text-[11px] text-slate-500">{fertig}/{schritte.length}</span>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-2">
        <Schritt nr={1} titel="Wer spielt" hilfe="Fünf Möglichkeiten. Sie alleine lässt den Mann weg, der Gurt hat zwei Frauen, mit anderen sind fremde Männer dabei." fertig={Boolean(abgeleitet.spielart)}>
          <div className="grid grid-cols-2 gap-2">
            {SPIELARTEN.map((s) => {
              const Icon = IKON[s.id] ?? User;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => waehleSpielart(s.id)}
                  className={`${IKON_KNOPF} ${abgeleitet.spielart === s.id ? IKON_AN : IKON_AUS}`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="text-center leading-tight">{s.label}</span>
                </button>
              );
            })}
          </div>
        </Schritt>

        <Schritt
          nr={2}
          titel="Sie"
          hilfe={mehrere ? "Zwei Frauen: Bild 1 ist die Basis, Bild 2 die zweite Frau." : "Ihr Bild wird die Basis. Ohne sie geht nichts."}
          fertig={Boolean(abgeleitet.sieSet)}
        >
          <select
            className={FELD}
            value={abgeleitet.sieSet?.id ?? ""}
            onChange={(e) => setze({ sieSet: frauen.find((s) => s.id === e.target.value) ?? null, bilder: [] })}
          >
            <option value="">Person wählen</option>
            {frauen.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          {abgeleitet.sieSet ? (
            <BildWahl
              titel={mehrere ? `Bilder in Reihenfolge · ${(abgeleitet.bilder ?? []).length}/2` : "Basisbild"}
              hinweis={abgeleitet.bilder?.length ? "Eigenes Bild gewählt." : "Ohne eigene Wahl läuft das erste Bild der Person."}
              set={abgeleitet.sieSet}
              gewaehlt={abgeleitet.bilder ?? []}
              basis={plan.base}
              mehrere={mehrere}
              lade={lade === "sie"}
              onWaehlen={(id) =>
                setze({
                  bilder: mehrere
                    ? (abgeleitet.bilder ?? []).includes(id)
                      ? (abgeleitet.bilder ?? []).filter((x) => x !== id)
                      : [...(abgeleitet.bilder ?? []), id]
                    : [id],
                })
              }
              onUpload={(dateien) => hochladen(dateien, "sie")}
              onReset={() => setze({ bilder: [] })}
            />
          ) : null}
        </Schritt>

        {mitMann ? (
          <Schritt
            nr={3}
            titel={andereWahl ? "Anderer Mann" : "Du"}
            hilfe={andereWahl
              ? "Ein Bild des anderen Mannes aus der Bibliothek oder hochgeladen. Nicht dein eigener Satz."
              : "Geht als Referenz mit, nie als Basis. Ohne dieses Bild rechnet das Modell einen fremden Mann."}
            fertig={andereWahl ? Boolean((abgeleitet.andereMann ?? []).length) : Boolean(abgeleitet.erSet)}
          >
            {andereWahl ? (
              <AndererMannWahl
                bild={andereBild}
                lade={lade === "andere"}
                onPick={() => setPicking("andere")}
                onUpload={(dateien) => hochladen(dateien, "andere")}
                onClear={() => setze({ andereMann: [] })}
              />
            ) : (
              <>
                <select
                  className={FELD}
                  value={abgeleitet.erSet?.id ?? ""}
                  onChange={(e) => setze({ erSet: maenner.find((s) => s.id === e.target.value) ?? null, meine: [] })}
                >
                  <option value="">Kein Mann</option>
                  {maenner.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
                {abgeleitet.erSet ? (
                  <BildWahl
                    titel="Referenzbild"
                    hinweis={abgeleitet.meine?.length ? "Eigenes Bild gewählt." : "Ohne eigene Wahl läuft das erste Bild der Person."}
                    set={abgeleitet.erSet}
                    gewaehlt={abgeleitet.meine ?? []}
                    basis={plan.er[0] ?? null}
                    mehrere={false}
                    lade={lade === "er"}
                    onWaehlen={(id) => setze({ meine: [id] })}
                    onUpload={(dateien) => hochladen(dateien, "er")}
                    onReset={() => setze({ meine: [] })}
                  />
                ) : null}
              </>
            )}
          </Schritt>
        ) : null}

        <Schritt nr={4} titel="Ort" hilfe="Bestimmt, welche Stellungen dort überhaupt möglich sind." fertig={Boolean(abgeleitet.ort)}>
          <select
            className={FELD}
            value={abgeleitet.ort ?? ""}
            onChange={(e) => setze({ ort: e.target.value || null, haltung: null, akt: null, cam: null })}
          >
            <option value="">Ort wählen</option>
            {orte.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        </Schritt>

        <Schritt
          nr={5}
          titel="Stellung"
          hilfe={abgeleitet.ort ? "Erst wo sie ist, dann wo er ist. Daraus folgt die Stellung." : "Erst den Ort wählen."}
          fertig={Boolean(abgeleitet.haltung)}
          gesperrt={!abgeleitet.ort}
        >
          {abgeleitet.ort ? (
            <>
              <label className={LABEL}>
                Frau
                <select className={FELD} value={position?.sie ?? ""} onChange={(e) => waehleSie(e.target.value)}>
                  <option value="">wo ist sie?</option>
                  {sieLagen.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </label>
              {!alleinWahl ? (
                <label className={LABEL}>
                  Mann
                  <select className={FELD} value={position?.er ?? ""} onChange={(e) => waehleEr(e.target.value)}>
                    <option value="">wo ist er?</option>
                    {erLagen.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.label}
                      </option>
                    ))}
                  </select>
                </label>
              ) : null}
              <div className="flex flex-col gap-1">
                {passende.length ? (
                  passende.map((h) => (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => waehlePosition(h.id)}
                      className={`${TAG} ${abgeleitet.haltung === h.id ? TAG_AN : TAG_AUS}`}
                    >
                      {h.label}
                    </button>
                  ))
                ) : (
                  <div className="text-[11px] text-amber-600">Keine Stellung für diese Lagen.</div>
                )}
              </div>
            </>
          ) : (
            <div className="text-[11px] text-amber-600">Erst den Ort wählen.</div>
          )}
        </Schritt>

        <Schritt
          nr={6}
          titel="Handlung"
          hilfe={abgeleitet.haltung ? "Nur Handlungen, die in dieser Stellung anatomisch gehen." : "Erst eine Stellung wählen."}
          fertig={Boolean(abgeleitet.akt)}
          gesperrt={!abgeleitet.haltung}
        >
          <div className="flex flex-col gap-1">
            {akteDerPosition.length ? (
              akteDerPosition.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => waehleAkt(a.id)}
                  className={`${TAG} ${abgeleitet.akt === a.id ? TAG_AN : TAG_AUS}`}
                >
                  {a.label}
                </button>
              ))
            ) : (
              <div className="text-[11px] text-amber-600">Keine Handlung für diese Stellung.</div>
            )}
          </div>
          {abgeleitet.akt ? (
            <PosenWahl
              akt={abgeleitet.akt}
              haltung={abgeleitet.haltung}
              gewaehlt={abgeleitet.poseBild?.[abgeleitet.akt] ?? null}
              lade={lade === "pose"}
              onWaehlen={(id) => setze({ poseBild: { ...(abgeleitet.poseBild ?? {}), [abgeleitet.akt]: id } })}
              onUpload={(dateien) => hochladen(dateien, "pose")}
              onLeeren={() => {
                const rest = { ...(abgeleitet.poseBild ?? {}) };
                delete rest[abgeleitet.akt];
                setze({ poseBild: rest });
              }}
            />
          ) : null}
        </Schritt>

        {tiefen.length ? (
          <Schritt nr={7} titel={toys.length ? "Tiefe und Toy" : "Tiefe"} hilfe="Drei Stufen. Der Satz steht wörtlich im Prompt." fertig>
            {tiefen.map((t, i) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setze({ tiefe: i })}
                className={`${TAG} ${(abgeleitet.tiefe ?? 0) === i ? TAG_AN : TAG_AUS}`}
              >
                {t.label}
              </button>
            ))}
            {toys.length ? (
              <select className={FELD} value={abgeleitet.toy ?? ""} onChange={(e) => setze({ toy: e.target.value || null })}>
                <option value="">Toy wählen</option>
                {toys.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            ) : null}
          </Schritt>
        ) : null}

        <Schritt nr={8} titel="Kleidung, Gesicht und Flüssigkeit" hilfe="Mehrere Dinge kombinieren. Ohne Wahl ist sie nackt." fertig>
          <div className="flex flex-col gap-1">
            {KLEIDUNG_GRUPPEN.map((g) => (
              <div key={g.id}>
                <div className="text-[10px] uppercase tracking-wide text-slate-400">{g.label}</div>
                <div className="flex flex-wrap gap-1">
                  {g.ids.map((id) => {
                    const k = KLEIDUNG.find((x) => x.id === id);
                    if (!k) return null;
                    const an = (abgeleitet.kleidung ?? []).includes(id);
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => kleidungToggle(id)}
                        className={`${CHIP} ${an ? "border-emerald-500 bg-emerald-50 text-slate-800" : "border-slate-200 bg-white text-slate-600"}`}
                      >
                        {an ? "✓" : "+"} {k.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <label className={LABEL}>
            Ihr Gesicht
            <select className={FELD} value={abgeleitet.gesichtSie ?? "verdeckt"} onChange={(e) => setze({ gesichtSie: e.target.value })}>
              {gesichtSieOpt.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.label}
                </option>
              ))}
            </select>
          </label>
          <label className={LABEL}>
            Ihr Ausdruck
            <select
              className={FELD}
              value={abgeleitet.ausdruck ?? ""}
              onChange={(e) => setze({ ausdruck: e.target.value || null })}
              disabled={abgeleitet.gesichtSie !== "sichtbar"}
            >
              <option value="">frei</option>
              {AUSDRUCK.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.label}
                </option>
              ))}
            </select>
          </label>

          {!alleinWahl ? (
            <>
              <label className={LABEL}>
                Sein Gesicht
                <select className={FELD} value={abgeleitet.gesichtEr ?? "verdeckt"} onChange={(e) => setze({ gesichtEr: e.target.value })}>
                  {gesichtErOpt.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className={LABEL}>
                Sein Ausdruck
                <select
                  className={FELD}
                  value={abgeleitet.ausdruckEr ?? ""}
                  onChange={(e) => setze({ ausdruckEr: e.target.value || null })}
                  disabled={abgeleitet.gesichtEr !== "sichtbar"}
                >
                  <option value="">frei</option>
                  {AUSDRUCK.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.label}
                    </option>
                  ))}
                </select>
              </label>
            </>
          ) : null}

          <label className={LABEL}>
            Körper
            <select className={FELD} value={abgeleitet.koerper ?? "ausschnitt"} onChange={(e) => setze({ koerper: e.target.value })}>
              <option value="ausschnitt">Ausschnitt</option>
              <option value="ganz">ganzer Körper</option>
            </select>
          </label>

          <div className="flex gap-1">
            <select className={FELD} value={abgeleitet.squirt ?? ""} onChange={(e) => setze({ squirt: e.target.value || null })}>
              <option value="">kein Squirt</option>
              {SQUIRT.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
            {!alleinWahl ? (
              <select
                className={FELD}
                value={abgeleitet.sperma ?? ""}
                onChange={(e) => setze({ sperma: e.target.value || null })}
                disabled={!spermaMoeglich(abgeleitet)}
              >
                <option value="">kein Sperma</option>
                {SPERMA.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            ) : null}
          </div>
        </Schritt>

        <Schritt
          nr={9}
          titel="Standpunkt"
          hilfe="Nur Winkel, die bei dieser Stellung etwas zeigen. Fragezeichen klärt, was im Bild liegt."
          fertig={Boolean(abgeleitet.cam)}
          gesperrt={!abgeleitet.akt}
        >
          <div className="flex flex-col gap-1">
            {cams.length ? (
              cams.map((c) => (
                <Winkel key={c.id} cam={c} aktiv={abgeleitet.cam === c.id} bei={() => setze({ cam: c.id })} />
              ))
            ) : (
              <div className="text-[11px] text-amber-600">Kein Winkel für diese Kombination.</div>
            )}
          </div>
          <div className="text-[11px] text-slate-400">
            {gesichtLage(abgeleitet)} · Format {formatFuer(camId(abgeleitet)) === "weit" ? "16:9" : formatFuer(camId(abgeleitet)) === "quer" ? "4:3" : "9:16"}
          </div>
        </Schritt>
      </div>

      <div className="border-t border-slate-200 p-2">
        {fehlt.length ? (
          <div className="mb-1 rounded-lg border border-amber-200 bg-amber-50 px-2 py-1 text-[11px] text-amber-700">
            Es fehlt: {fehlt.join(", ")}.
          </div>
        ) : null}
        {fehler.length ? (
          <div className="mb-1 rounded-lg border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] text-rose-700">
            {fehler.join(" ")}
          </div>
        ) : null}
        {pruef ? (
          <div className="mb-1 max-h-24 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[10px] leading-snug text-slate-500">
            {pruef.map((p, i) => (
              <div key={i}>{p}</div>
            ))}
          </div>
        ) : null}
        <button
          type="button"
          onClick={bauen}
          disabled={Boolean(fehlt.length) || Boolean(fehler.length)}
          className="w-full rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-40"
        >
          Prompt bauen
        </button>
        <div className="mt-1 flex items-center justify-center gap-2 text-[10px] text-slate-400">
          <span>
            {laenge}/{GRENZE} Zeichen · Negative {negLaenge}/{NEG_MAX}
          </span>
          {import.meta.env.DEV ? (
            <button type="button" onClick={durchpruefen} className="inline-flex items-center gap-1 text-slate-400 underline">
              <ShieldCheck className="h-3 w-3" /> prüfen
            </button>
          ) : null}
        </div>
      </div>

      {picking ? (
        <AssetPickDialog
          title="Anderer Mann"
          only={["upload", "result"]}
          onClose={() => setPicking(null)}
          onPick={(asset) => {
            setze({ andereMann: [asset.id] });
            setPicking(null);
          }}
        />
      ) : null}
    </div>
  );
}