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
import {
  GRENZE, NEG_MAX, buildNeg, buildPrompt, camId, fehltListe, formatFuer, leereWahl, pruefe,
} from "@/lib/promptNeu";

const AUFLOESUNGEN = [["1K", "1K (Normal)"], ["2K", "2K (Hoch)"], ["4K", "4K (Sehr hoch)"]];
const ASPEKT = { quer: "4:3", hoch: "9:16", quadrat: "1:1" };

const KARTE = { border: "1px solid #e2e2e6", borderRadius: 10, padding: 10, background: "#fbfbfc" };
const LABEL = { fontSize: 11, letterSpacing: ".04em", textTransform: "uppercase", color: "#8a8a90" };
const HILFE = { fontSize: 11, color: "#8a8a90" };
const GRUPPE = { ...LABEL, marginTop: 8, marginBottom: 4 };

const norm = (v) => String(v ?? "").trim().toLowerCase();
const zeilen = (daten) => (Array.isArray(daten) ? daten : daten?.items ?? []);

const bild = (b) => ({
  ...b,
  file_uri: b.file_uri || b.file_url || b.thumbnail_url || b.thumb_url || b.url || b.signed_url,
});

const holeBilder = async (ids) => {
  const raus = [];
  for (const id of ids) {
    const b = await base44.entities.ImageAsset.get(id).catch(() => null);
    if (b) raus.push(bild(b));
  }
  return raus;
};

export default function PromptStudio() {
  const queryClient = useQueryClient();
  const [wahl, setWahl] = useState(leereWahl);
  const [bilder, setBilder] = useState([]);
  const [model, setModel] = useState(DEFAULT_EDIT_MODEL);
  const [resolution, setResolution] = useState("2K");
  const [prompt, setPrompt] = useState("");
  const [negative, setNegative] = useState("");
  const [meldung, setMeldung] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [gross, setGross] = useState(false);
  const [cost, setCost] = useState(null);

  useEffect(() => { setPrompt(buildPrompt(wahl)); }, [wahl]);
  useEffect(() => { setNegative(buildNeg(wahl)); }, [wahl]);

  const { data: setData } = useQuery({
    queryKey: ["identity-sets"],
    queryFn: () => base44.entities.IdentitySet.list({ limit: 50 }),
  });
  const sets = useMemo(() => zeilen(setData), [setData]);
  const benannt = useMemo(() => sets.filter((s) => norm(s.name)), [sets]);

  const { data: bildData, isLoading } = useQuery({
    queryKey: ["image-assets", 1000],
    queryFn: () => base44.entities.ImageAsset.list({ limit: 1000 }),
    staleTime: 300_000,
  });
  const alle = useMemo(() => zeilen(bildData).map(bild).filter((b) => b.file_uri), [bildData]);

  const ihreIds = useMemo(() => wahl?.sieSet?.ref_ids ?? [], [wahl?.sieSet]);
  const { data: ihreDaten } = useQuery({
    queryKey: ["set-bilder", wahl?.sieSet?.id, ihreIds.join(",")],
    enabled: Boolean(wahl?.sieSet?.id) && ihreIds.length > 0,
    queryFn: () => holeBilder(ihreIds),
  });

  const ichSet = useMemo(
    () => benannt.find((s) => norm(s.name) === norm(wahl?.erSet?.name)) ?? null,
    [benannt, wahl?.erSet]
  );
  const meineIds = useMemo(() => ichSet?.ref_ids ?? [], [ichSet]);
  const { data: meineDaten } = useQuery({
    queryKey: ["set-bilder", ichSet?.id, meineIds.join(",")],
    enabled: Boolean(ichSet?.id) && meineIds.length > 0,
    queryFn: () => holeBilder(meineIds),
  });

  const ihreBilder = useMemo(() => (ihreDaten ?? []).filter((b) => b.file_uri), [ihreDaten]);
  const seineBilder = useMemo(() => (meineDaten ?? []).filter((b) => b.file_uri), [meineDaten]);

  const aspect = ASPEKT[formatFuer(camId(wahl))] || "9:16";
  const fehlt = fehltListe(wahl);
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

  const run = async () => {
    if (fehlt.length) return toast.error(`Es fehlt noch: ${fehlt.join(", ")}.`);
    if (!bilder.length) return toast.error("Bitte mindestens ein Bild als Basis antippen.");
    if (!prompt.trim()) return toast.error("Der Prompt ist leer.");
    if (prompt.length > GRENZE) return toast.error(`Der Prompt hat ${prompt.length} Zeichen, erlaubt sind ${GRENZE}.`);
    if (negative.length > NEG_MAX) return toast.error(`Die Negative haben ${negative.length} Zeichen, erlaubt sind ${NEG_MAX}.`);
    setBusy(true);
    setError(null);
    setResult(null);
    setMeldung(null);
    try {
      const [erstes, ...rest] = bilder;
      const base = await assetForEditor(erstes);
      const references = [];
      for (const b of rest.slice(0, 3)) references.push((await assetForEditor(b)).dataUrl);
      const res = await editImage({
        data: { model, prompt: prompt.trim(), base: base.dataUrl, references, aspect, resolution, negative },
      });
      if (res.error) return setError(res);
      const { width, height } = await imageSize(res.image);
      const asset = await uploadAsset({
        dataUrl: res.image, width, height, kind: "result",
        extra: { prompt, negative, model, resolution, scene_id: "" },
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

  const zuordnen = async (set) => {
    if (!result?.assetId || !set) return;
    const ids = [...new Set([...(set.ref_ids ?? []), result.assetId])];
    await base44.entities.IdentitySet.update(set.id, { ref_ids: ids });
    queryClient.invalidateQueries({ queryKey: ["identity-sets"] });
    queryClient.invalidateQueries({ queryKey: ["set-bilder"] });
    toast.success(`Zu ${set.name} zugeordnet.`);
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
        <div key={b.id} style={{ position: "relative", width: 62 }}>
          <button
            type="button"
            onClick={() => umschalten(b)}
            style={{
              padding: 0, width: 62, height: 62, borderRadius: 8, overflow: "hidden", cursor: "pointer",
              border: stelle === 0 ? "2px solid #8a2b2b" : stelle > 0 ? "2px solid #2b2b31" : "1px solid #d8d8dd",
              background: "#fff",
            }}
          >
            <SignedImage image={b} className="h-full w-full object-cover" />
          </button>
          {stelle >= 0 ? (
            <span style={{ position: "absolute", top: -5, left: -5, width: 16, height: 16, borderRadius: 8, background: "#2b2b31", color: "#fff", fontSize: 9, lineHeight: "16px", textAlign: "center" }}>
              {stelle + 1}
            </span>
          ) : null}
        </div>
      );
    });

  return (
    <div
      style={{
        display: "grid",
        gap: 14,
        gridTemplateColumns: "minmax(320px, 1fr) minmax(340px, 1.1fr)",
        alignItems: "stretch",
        height: "100%",
        minHeight: "calc(100vh - 130px)",
        minWidth: 0,
      }}
    >
      <div style={{ minHeight: 0, overflowY: "auto", paddingRight: 6, paddingBottom: 28 }}>
        <PromptBaukasten wahl={wahl} setWahl={setWahl} onPersonen={() => {}} />
      </div>

      <div style={{ display: "grid", gap: 10, alignContent: "start", minHeight: 0, overflowY: "auto", paddingRight: 6, paddingBottom: 28 }}>
        {/* Ergebnis klein, Klick öffnet groß. */}
        <div style={{ ...KARTE, height: 190, display: "grid", placeItems: "center", background: "#f4f4f6", overflow: "hidden", padding: 6 }}>
          {busy ? (
            <span style={HILFE}>Läuft …</span>
          ) : result?.image ? (
            <button
              type="button"
              onClick={() => setGross(true)}
              style={{ padding: 0, border: 0, background: "none", cursor: "zoom-in", width: "100%", height: "100%", display: "grid", placeItems: "center" }}
            >
              <img src={result.image} alt="Ergebnis" style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain", borderRadius: 6 }} />
            </button>
          ) : (
            <span style={HILFE}>Noch kein Ergebnis. Klick später ins Bild für die große Ansicht.</span>
          )}
        </div>

        {result?.image ? (
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <Button type="button" size="sm" variant="outline" onClick={() => setGross(true)}>Groß ansehen</Button>
            <Button type="button" size="sm" variant="outline" onClick={alsBasis}>Als Basisbild</Button>
            <Button type="button" size="sm" variant="outline" onClick={herunterladen}>Herunterladen</Button>
            {wahl?.sieSet ? <Button type="button" size="sm" variant="outline" onClick={() => zuordnen(wahl.sieSet)}>Zu {wahl.sieSet.name}</Button> : null}
            {ichSet ? <Button type="button" size="sm" variant="outline" onClick={() => zuordnen(ichSet)}>Zu {ichSet.name}</Button> : null}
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
            <div style={{ ...LABEL, marginLeft: "auto" }}>{bilder.length} / 4</div>
          </div>
          <div style={HILFE}>Erstes Bild ist die Basis, die nächsten drei sind Referenzen. Antippen schaltet um.</div>

          <div style={GRUPPE}>{wahl?.sieSet ? `Sie · ${wahl.sieSet.name} · ${ihreIds.length}` : "Sie"}</div>
          {ihreBilder.length ? (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>{kacheln(ihreBilder)}</div>
          ) : (
            <div style={HILFE}>{wahl?.sieSet ? "Keine Bilder zugeordnet." : "Erst eine Frau wählen."}</div>
          )}

          <div style={GRUPPE}>{ichSet ? `Du · ${ichSet.name} · ${meineIds.length}` : "Du"}</div>
          {seineBilder.length ? (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>{kacheln(seineBilder)}</div>
          ) : (
            <div style={HILFE}>{ichSet ? "Keine Bilder zugeordnet." : "Kein Mann hinterlegt."}</div>
          )}

          {isLoading ? <div style={{ ...HILFE, marginTop: 6 }}>{alle.length} Bilder geladen …</div> : null}
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <label style={{ flex: 1, minWidth: 150 }}>
            <div style={LABEL}>Modell</div>
            <select value={model} onChange={(e) => setModel(e.target.value)} style={{ width: "100%", fontSize: 12, padding: "5px 7px", borderRadius: 8, border: "1px solid #d8d8dd", background: "#fff" }}>
              {VENICE_EDIT_MODEL_OPTIONS.map(([id, label]) => (
                <option key={id} value={id}>{label}</option>
              ))}
            </select>
          </label>
          <label style={{ width: 125 }}>
            <div style={LABEL}>Auflösung</div>
            <select value={resolution} onChange={(e) => setResolution(e.target.value)} style={{ width: "100%", fontSize: 12, padding: "5px 7px", borderRadius: 8, border: "1px solid #d8d8dd", background: "#fff" }}>
              {AUFLOESUNGEN.map(([id, label]) => (
                <option key={id} value={id}>{label}</option>
              ))}
            </select>
          </label>
          <div style={{ width: 70 }}>
            <div style={LABEL}>Format</div>
            <div style={{ fontSize: 12, padding: "6px 0" }}>{aspect}</div>
          </div>
        </div>

        <div style={KARTE}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
            <div style={LABEL}>Prompt</div>
            <div style={{ ...LABEL, marginLeft: "auto", color: prompt.length > GRENZE ? "#8a2b2b" : "#8a8a90" }}>{prompt.length} / {GRENZE}</div>
            <Button type="button" size="sm" variant="outline" onClick={() => setMeldung(pruefe(wahl, prompt, negative))}>prüfen</Button>
          </div>
          <Textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} rows={7} className="mt-1 font-mono text-[12px]" />
          <div style={{ ...LABEL, marginTop: 8 }}>Negative</div>
          <Textarea value={negative} onChange={(e) => setNegative(e.target.value)} rows={3} className="mt-1 font-mono text-[12px]" />
          <div style={{ ...HILFE, textAlign: "right", color: negative.length > NEG_MAX ? "#8a2b2b" : "#8a8a90" }}>{negative.length} / {NEG_MAX}</div>
          {meldung ? (
            <div style={{ fontSize: 11, marginTop: 6, color: "#8a2b2b" }}>
              {meldung.ergaenzt.length ? `Ergänzt: ${meldung.ergaenzt.join(", ")}` : "Nichts ergänzt."}
              {meldung.hinweis ? ` ${meldung.hinweis}` : ""}
            </div>
          ) : null}
          {fehlt.length ? <div style={{ fontSize: 11, marginTop: 6, color: "#8a2b2b" }}>Es fehlt noch: {fehlt.join(", ")}</div> : null}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Button type="button" onClick={run} disabled={busy || fehlt.length > 0}>{busy ? "Läuft …" : "Senden"}</Button>
          <span style={HILFE}>{cost ? `ca. ${cost.credits ?? "?"} Credits für ${plan} Bild(er)` : `${plan} Bild(er)`}</span>
        </div>
      </div>

      {gross && result?.image ? (
        <div
          onClick={() => setGross(false)}
          style={{ position: "fixed", inset: 0, background: "rgba(15,15,18,.92)", display: "grid", placeItems: "center", padding: 20, zIndex: 60, cursor: "zoom-out" }}
        >
          <img src={result.image} alt="Ergebnis groß" style={{ maxWidth: "96vw", maxHeight: "92vh", objectFit: "contain", borderRadius: 8 }} />
        </div>
      ) : null}
    </div>
  );
}