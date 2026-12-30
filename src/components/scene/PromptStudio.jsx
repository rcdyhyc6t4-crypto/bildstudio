// src/components/scene/PromptStudio.jsx
import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import SignedImage from "@/components/studio/SignedImage";
import PromptBaukasten from "@/components/scene/PromptBaukasten";
import { assetForEditor, uploadAsset } from "@/lib/assets";
import { imageSize } from "@/lib/editorUtils";
import { editImage, estimateRun } from "@/lib/server-fns";
import { DEFAULT_EDIT_MODEL, VENICE_EDIT_MODEL_OPTIONS } from "@/lib/tools";
import { GRENZE, NEG_MAX, HALTUNGEN, buildNeg, buildPrompt, fehltListe, haltungenFuer, pruefe } from "@/lib/promptNeu";

const START = {
  ort: null, haltung: null, akt: null, tiefe: 1, loch: "v", cam: "ich_koerper",
  quelle: 1, hand: "r", anzahl: 2, toy: null, spielart: "paar",
  ausdruck: null, sperma: null, squirt: null,
  bilder: [], meine: [], sieSet: null, erSet: null,
};

const AUFLOESUNGEN = [["1K", "1K (Normal)"], ["2K", "2K (Hoch)"], ["4K", "4K (Sehr hoch)"]];

const ANATOMIE = [
  "three arms", "three legs", "extra limb", "two heads", "merged legs",
  "six fingers", "missing fingers", "extra penis", "two penises", "duplicate torso",
];

const NAMENSFELDER = ["person", "person_name", "name_person", "identity_name", "set_name"];

const KARTE = { border: "1px solid #e2e2e6", borderRadius: 10, padding: 10, background: "#fbfbfc" };
const LABEL = { fontSize: 11, letterSpacing: ".04em", textTransform: "uppercase", color: "#8a8a90" };
const HILFE = { fontSize: 11, color: "#8a8a90" };
const GRUPPE = { ...LABEL, marginTop: 8, marginBottom: 4 };

const norm = (v) => String(v ?? "").trim().toLowerCase();

const namenVon = (b) =>
  NAMENSFELDER.flatMap((feld) => {
    const wert = b[feld];
    if (Array.isArray(wert)) return wert.map(norm);
    return [norm(wert)];
  }).filter(Boolean);

const passtZu = (b, person) => namenVon(b).includes(person);

const bild = (b) => ({
  ...b,
  file_uri: b.file_uri || b.file_url || b.thumbnail_url || b.thumb_url || b.url || b.signed_url,
});

// list() liefert je nach Fassung eine Liste oder { items }.
const zeilen = (daten) => (Array.isArray(daten) ? daten : daten?.items ?? []);

export default function PromptStudio() {
  const queryClient = useQueryClient();
  const [wahl, setWahl] = useState(START);
  const [bilder, setBilder] = useState([]);
  const [ichName, setIchName] = useState("");
  const [model, setModel] = useState(DEFAULT_EDIT_MODEL);
  const [resolution, setResolution] = useState("2K");
  const [prompt, setPrompt] = useState("");
  const [negative, setNegative] = useState("");
  const [meldung, setMeldung] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [cost, setCost] = useState(null);

  useEffect(() => { setPrompt(wahl ? buildPrompt(wahl) : ""); }, [wahl]);
  useEffect(() => { setNegative(wahl ? buildNeg(wahl) : ""); }, [wahl]);

  const { data: bildData, isLoading } = useQuery({
    queryKey: ["image-assets", 80],
    queryFn: () => base44.entities.ImageAsset.list({ limit: 80 }),
    staleTime: 120_000,
  });

  const alle = useMemo(() => zeilen(bildData).map(bild).filter((b) => b.file_uri), [bildData]);

  // Alle Personennamen, die in der Bibliothek vergeben sind.
  const namenBild = useMemo(() => {
    const sammlung = new Set();
    for (const b of alle) {
      for (const feld of NAMENSFELDER) {
        const wert = b[feld];
        const liste = Array.isArray(wert) ? wert : [wert];
        for (const n of liste) {
          const sauber = String(n ?? "").trim();
          if (sauber) sammlung.add(sauber);
        }
      }
    }
    return [...sammlung].sort((a, b) => a.localeCompare(b, "de"));
  }, [alle]);

  // Er schlägt sich selbst vor, sobald etwas passt.
  useEffect(() => {
    if (ichName) return;
    const kandidat =
      wahl?.erSet?.name || namenBild.find((n) => norm(n) !== norm(wahl?.sieSet?.name));
    if (kandidat) setIchName(kandidat);
  }, [wahl?.erSet, wahl?.sieSet, namenBild, ichName]);

  // Nur zugeordnete Bilder, markierte zuerst.
  const bilderVon = (person) => {
    if (!person) return [];
    const zu = alle.filter((b) => passtZu(b, norm(person)));
    const markiert = zu.filter((b) => b.ref === true);
    return markiert.length ? markiert : zu;
  };

  const ihreBilder = useMemo(() => bilderVon(wahl?.sieSet?.name), [alle, wahl?.sieSet]);
  const seineBilder = useMemo(() => bilderVon(ichName), [alle, ichName]);

  const seineGewaehlt = useMemo(
    () => bilder.some((b) => seineBilder.some((s) => s.id === b.id)),
    [bilder, seineBilder]
  );
  const ohneIhn = wahl?.spielart === "paar" && !seineGewaehlt;

  const stellung = HALTUNGEN.find((h) => h.id === wahl?.haltung) ?? null;
  const stellungSatz = (stellung?.en || stellung?.text || stellung?.text_en || stellung?.satz || "").trim();
  const stellungFehlt = Boolean(wahl?.haltung) && Boolean(stellungSatz) && !prompt.toLowerCase().includes(stellungSatz.toLowerCase());
  const stellungNoetig = Boolean(wahl?.akt) && haltungenFuer(wahl?.ort, wahl?.akt).length > 0 && !wahl?.haltung;

  const plan = bilder.length;

  useEffect(() => {
    if (!plan) { setCost(null); return undefined; }
    let active = true;
    estimateRun({ data: { model, resolution, images: plan } })
      .then((r) => { if (active) setCost(r?.error ? null : r); })
      .catch(() => { if (active) setCost(null); });
    return () => { active = false; };
  }, [model, resolution, plan]);

  const umschalten = (b) =>
    setBilder((cur) => {
      if (cur.some((x) => x.id === b.id)) return cur.filter((x) => x.id !== b.id);
      if (cur.length >= 4) { toast.error("Höchstens vier Bilder: eins als Basis, drei als Referenz."); return cur; }
      return [...cur, b];
    });

  const bauePrompt = () => {
    const rein = prompt.trim();
    if (!stellungSatz || rein.toLowerCase().includes(stellungSatz.toLowerCase())) return rein.slice(0, GRENZE);
    const teile = rein.split(/(?<=[.!?])\s+/);
    teile.splice(1, 0, stellungSatz);
    return teile.join(" ").slice(0, GRENZE);
  };

  const baueNegativ = () => {
    const da = negative.toLowerCase();
    const fehlend = ANATOMIE.filter((n) => !da.includes(n));
    return [negative.trim(), ...fehlend].filter(Boolean).join(", ").slice(0, NEG_MAX);
  };

  const run = async () => {
    if (!wahl?.sieSet) return toast.error("Bitte erst eine Frau wählen.");
    if (!bilder.length) return toast.error("Bitte mindestens ein Bild als Basis antippen.");
    if (!prompt.trim()) return toast.error("Der Prompt ist leer.");
    if (stellungNoetig) return toast.error("Bitte eine Stellung wählen.");
    if (prompt.length > GRENZE) return toast.error(`Der Prompt hat ${prompt.length} Zeichen, erlaubt sind ${GRENZE}.`);
    if (negative.length > NEG_MAX) return toast.error(`Die Negative haben ${negative.length} Zeichen, erlaubt sind ${NEG_MAX}.`);
    setBusy(true);
    setError(null);
    setResult(null);
    setMeldung(null);
    try {
      const promptFinal = bauePrompt();
      const negFinal = baueNegativ();
      const [erstes, ...rest] = bilder;
      const base = await assetForEditor(erstes);
      const references = [];
      for (const b of rest.slice(0, 3)) references.push((await assetForEditor(b)).dataUrl);
      const res = await editImage({
        data: { model, prompt: promptFinal, base: base.dataUrl, references, aspect: "auto", resolution, negative: negFinal },
      });
      if (res.error) return setError(res);
      const { width, height } = await imageSize(res.image);
      const asset = await uploadAsset({
        dataUrl: res.image, width, height, kind: "result",
        extra: { prompt: promptFinal, negative: negFinal, model, resolution },
      });
      setResult({ image: res.image, assetId: asset.id });
      queryClient.invalidateQueries({ queryKey: ["image-assets"] });
    } catch {
      setError({ status: 0, error: "Der Lauf hat nicht geklappt. Bitte nochmal." });
    } finally {
      setBusy(false);
    }
  };

  const alsBasis = async () => {
    if (!result?.assetId) return;
    const frisch = await base44.entities.ImageAsset.get(result.assetId).catch(() => null);
    if (!frisch) return toast.error("Das Bild ist noch nicht gespeichert.");
    setBilder([bild(frisch)]);
    toast.success("Als Basisbild übernommen.");
  };

  const herunterladen = () => {
    if (!result?.image) return;
    const a = document.createElement("a");
    a.href = result.image;
    a.download = "ergebnis.png";
    a.click();
  };

  const kacheln = (liste) =>
    liste.map((b) => {
      const stelle = bilder.findIndex((x) => x.id === b.id);
      return (
        <div key={b.id} style={{ position: "relative", width: 66 }}>
          <button
            type="button"
            onClick={() => umschalten(b)}
            style={{
              padding: 0, width: 66, height: 66, borderRadius: 8, overflow: "hidden", cursor: "pointer",
              border: stelle === 0 ? "2px solid #8a2b2b" : stelle > 0 ? "2px solid #2b2b31" : "1px solid #d8d8dd",
              background: "#fff",
            }}
          >
            <SignedImage image={b} className="h-full w-full object-cover" />
          </button>
          {stelle >= 0 ? (
            <span style={{ position: "absolute", top: -6, left: -6, width: 18, height: 18, borderRadius: 9, background: "#2b2b31", color: "#fff", fontSize: 10, lineHeight: "18px", textAlign: "center" }}>
              {stelle + 1}
            </span>
          ) : null}
        </div>
      );
    });

  const fehlt = wahl ? fehltListe(wahl) : [];

  return (
    <div
      style={{
        display: "grid",
        gap: 14,
        gridTemplateColumns: "minmax(320px, 1fr) minmax(360px, 1.2fr)",
        alignItems: "stretch",
        height: "100%",
        minHeight: "calc(100vh - 130px)",
        minWidth: 0,
      }}
    >
      <div style={{ minHeight: 0, overflowY: "auto", paddingRight: 6, paddingBottom: 28 }}>
        <PromptBaukasten wahl={wahl} setWahl={setWahl} onPersonen={() => {}} />
      </div>

      <div style={{ display: "grid", gap: 12, alignContent: "start", minHeight: 0, overflowY: "auto", paddingRight: 6, paddingBottom: 28 }}>
        <div style={{ ...KARTE, height: "46vh", minHeight: 240, display: "grid", placeItems: "center", background: "#f4f4f6", overflow: "hidden", padding: 6 }}>
          {busy ? (
            <span style={HILFE}>Läuft …</span>
          ) : result?.image ? (
            <a href={result.image} target="_blank" rel="noreferrer" style={{ display: "grid", placeItems: "center", width: "100%", height: "100%" }}>
              <img src={result.image} alt="Ergebnis" style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain", borderRadius: 6 }} />
            </a>
          ) : (
            <span style={HILFE}>Noch kein Ergebnis.</span>
          )}
        </div>

        {result?.image ? (
          <div style={{ display: "flex", gap: 6 }}>
            <Button type="button" size="sm" variant="outline" onClick={alsBasis}>Als Basisbild</Button>
            <Button type="button" size="sm" variant="outline" onClick={herunterladen}>Herunterladen</Button>
          </div>
        ) : null}

        {error ? (
          <div style={{ ...KARTE, borderColor: "#e0b4b4", color: "#8a2b2b", fontSize: 12 }}>
            {error.error}
            {error.status ? ` (${error.status})` : ""}
          </div>
        ) : null}

        <div style={KARTE}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
            <div style={LABEL}>Bilder</div>
            <div style={{ ...LABEL, marginLeft: "auto" }}>{bilder.length} / 4 gewählt</div>
          </div>
          <div style={HILFE}>
            Erstes angetipptes Bild ist die Basis, die nächsten drei sind Referenzen. Nochmal antippen nimmt es raus.
          </div>

          <div style={GRUPPE}>{wahl?.sieSet ? `Sie · ${wahl.sieSet.name}` : "Sie"}</div>
          {ihreBilder.length ? (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>{kacheln(ihreBilder)}</div>
          ) : (
            <div style={HILFE}>{wahl?.sieSet ? "Keine zugeordneten Bilder." : "Erst eine Frau wählen."}</div>
          )}

          <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
            <div style={GRUPPE}>Du</div>
            <select
              value={ichName}
              onChange={(e) => setIchName(e.target.value)}
              style={{ marginLeft: "auto", fontSize: 11, padding: "3px 5px", borderRadius: 6, border: "1px solid #d8d8dd", background: "#fff" }}
            >
              <option value="">— wählen —</option>
              {namenBild.map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>
          {seineBilder.length ? (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>{kacheln(seineBilder)}</div>
          ) : (
            <div style={HILFE}>{ichName ? "Zu diesem Namen ist kein Bild zugeordnet." : "Namen wählen."}</div>
          )}
          {ohneIhn ? (
            <div style={{ ...HILFE, color: "#8a2b2b", marginTop: 6 }}>
              Bei „ihr beide" fehlt noch ein Bild von dir.
            </div>
          ) : null}

          {isLoading ? <div style={{ ...HILFE, marginTop: 6 }}>Bilder werden geladen …</div> : null}
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <label style={{ flex: 1, minWidth: 160 }}>
            <div style={LABEL}>Modell</div>
            <select value={model} onChange={(e) => setModel(e.target.value)} style={{ width: "100%", fontSize: 12, padding: "5px 7px", borderRadius: 8, border: "1px solid #d8d8dd", background: "#fff" }}>
              {VENICE_EDIT_MODEL_OPTIONS.map(([id, label]) => (
                <option key={id} value={id}>{label}</option>
              ))}
            </select>
          </label>
          <label style={{ width: 130 }}>
            <div style={LABEL}>Auflösung</div>
            <select value={resolution} onChange={(e) => setResolution(e.target.value)} style={{ width: "100%", fontSize: 12, padding: "5px 7px", borderRadius: 8, border: "1px solid #d8d8dd", background: "#fff" }}>
              {AUFLOESUNGEN.map(([id, label]) => (
                <option key={id} value={id}>{label}</option>
              ))}
            </select>
          </label>
        </div>

        <div style={KARTE}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
            <div style={LABEL}>Prompt</div>
            <div style={{ ...LABEL, marginLeft: "auto", color: prompt.length > GRENZE ? "#8a2b2b" : "#8a8a90" }}>
              {prompt.length} / {GRENZE}
            </div>
            <Button type="button" size="sm" variant="outline" onClick={() => setMeldung(pruefe(wahl, prompt, negative))}>prüfen</Button>
          </div>
          <Textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} rows={7} className="mt-1 font-mono text-[12px]" />
          {stellungFehlt ? (
            <div style={{ ...HILFE, color: "#8a2b2b", marginTop: 4 }}>Die Stellung fehlt im Text und wird beim Senden eingesetzt.</div>
          ) : null}
          {stellungNoetig ? (
            <div style={{ ...HILFE, color: "#8a2b2b", marginTop: 4 }}>Ohne Stellung wird nicht gesendet.</div>
          ) : null}
          <div style={{ ...LABEL, marginTop: 8 }}>Negative</div>
          <Textarea value={negative} onChange={(e) => setNegative(e.target.value)} rows={3} className="mt-1 font-mono text-[12px]" />
          <div style={{ ...HILFE, textAlign: "right", color: negative.length > NEG_MAX ? "#8a2b2b" : "#8a8a90" }}>
            {negative.length} / {NEG_MAX}
          </div>
          <div style={{ ...HILFE, marginTop: 4 }}>
            Gliedmaßen-Negative werden beim Senden automatisch ergänzt, falls sie fehlen.
          </div>
          {meldung ? (
            <div style={{ fontSize: 11, marginTop: 6, color: "#8a2b2b" }}>
              {meldung.ergaenzt.length ? `Ergänzt: ${meldung.ergaenzt.join(", ")}` : "Nichts ergänzt."}
              {meldung.hinweis ? ` ${meldung.hinweis}` : ""}
            </div>
          ) : null}
          {fehlt.length ? <div style={{ fontSize: 11, marginTop: 6, color: "#8a2b2b" }}>Es fehlt noch: {fehlt.join(", ")}</div> : null}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Button type="button" onClick={run} disabled={busy}>
            {busy ? "Läuft …" : "Senden"}
          </Button>
          <span style={HILFE}>
            {cost ? `ca. ${cost.credits ?? "?"} Credits für ${plan} Bild(er)` : `${plan} Bild(er)`}
          </span>
        </div>
      </div>
    </div>
  );
}