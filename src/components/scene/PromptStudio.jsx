// src/components/scene/PromptStudio.jsx
import { useMemo, useState } from "react";
import { editImage, estimateRun } from "@/lib/server-fns";
import PromptBaukasten from "@/components/scene/PromptBaukasten";
import SignedImage from "@/components/studio/SignedImage";
import { leereWahl, refsAusSet, buildPrompt, buildNeg, fehltListe, GRENZE, NEG_MAX } from "@/lib/promptNeu";

const MODELLE = [
  { id: "seedream-v5-5", label: "Seedream 5.5" },
  { id: "seedream-v4-edit", label: "Seedream 4" },
];

const AUFLOESUNG = [
  { id: "1.5K", label: "Normal" },
  { id: "2K", label: "Hoch (2K)" },
];

const FORMATE = [
  { id: "9:16", label: "9:16 Handy" },
  { id: "4:3", label: "4:3 Quer" },
  { id: "3:4", label: "3:4 Hoch" },
  { id: "1:1", label: "1:1 Quadrat" },
];

const KARTE = { border: "1px solid #e2e2e6", borderRadius: 10, padding: 10, background: "#fbfbfc" };
const LABEL = { fontSize: 11, letterSpacing: ".04em", textTransform: "uppercase", color: "#8a8a90" };
const PILLE = (aktiv) => ({
  fontSize: 12, padding: "4px 9px", borderRadius: 999, cursor: "pointer",
  border: aktiv ? "1px solid #2b2b31" : "1px solid #d8d8dd",
  background: aktiv ? "#2b2b31" : "#fff",
  color: aktiv ? "#fff" : "#2b2b31",
});

export default function PromptStudio() {
  const [wahl, setWahl] = useState(leereWahl);
  const [modell, setModell] = useState(MODELLE[0].id);
  const [aufloesung, setAufloesung] = useState("1.5K");
  const [format, setFormat] = useState("9:16");
  const [personen, setPersonen] = useState({ sieSet: null, erSet: null, allein: true });
  const [laeuft, setLaeuft] = useState(false);
  const [kosten, setKosten] = useState(null);
  const [status, setStatus] = useState(null);
  const [ergebnis, setErgebnis] = useState(null);

  const prompt = useMemo(() => buildPrompt(wahl), [wahl]);
  const negativ = useMemo(() => buildNeg(wahl), [wahl]);
  const fehlt = useMemo(() => fehltListe(wahl), [wahl]);
  const refs = useMemo(() => refsAusSet(wahl), [wahl]);

  const bereit = !fehlt.length && prompt.length > 0 && prompt.length <= GRENZE;

  const schaetzen = async () => {
    try {
      const r = await estimateRun({ data: { model: modell, resolution: aufloesung, sources: refs.length } });
      setKosten(r?.cost ?? null);
      setStatus(null);
    } catch (e) {
      setStatus(String(e?.message || e));
    }
  };

  const senden = async () => {
    if (!bereit || laeuft) return;
    setLaeuft(true);
    setStatus("läuft");
    try {
      const r = await editImage({
        data: {
          model: modell,
          prompt,
          negative: negativ,
          resolution: aufloesung,
          ratio: format,
          sourceAssetIds: refs,
        },
      });
      setErgebnis(r?.asset ?? r ?? null);
      setStatus("fertig");
    } catch (e) {
      setStatus(String(e?.message || e));
    } finally {
      setLaeuft(false);
    }
  };

  const bild = ergebnis ? { ...ergebnis, file_uri: ergebnis.file_uri || ergebnis.file_url } : null;

  return (
    <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
      <div style={{ flex: "1 1 0", minWidth: 0, maxHeight: "calc(100vh - 120px)", overflowY: "auto", paddingRight: 4 }}>
        <PromptBaukasten wahl={wahl} setWahl={setWahl} onPersonen={setPersonen} />
      </div>

      <div style={{ flex: "0 0 44%", position: "sticky", top: 12 }}>
        <div style={KARTE}>
          <div style={{ ...LABEL, marginBottom: 4 }}>Modell</div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
            {MODELLE.map((m) => (
              <button key={m.id} type="button" onClick={() => setModell(m.id)} style={PILLE(modell === m.id)}>
                {m.label}
              </button>
            ))}
          </div>

          <div style={{ ...LABEL, marginBottom: 4 }}>Auflösung</div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
            {AUFLOESUNG.map((a) => (
              <button key={a.id} type="button" onClick={() => setAufloesung(a.id)} style={PILLE(aufloesung === a.id)}>
                {a.label}
              </button>
            ))}
          </div>

          <div style={{ ...LABEL, marginBottom: 4 }}>Format</div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
            {FORMATE.map((f) => (
              <button key={f.id} type="button" onClick={() => setFormat(f.id)} style={PILLE(format === f.id)}>
                {f.label}
              </button>
            ))}
          </div>

          <div style={{ ...LABEL, marginBottom: 8 }}>
            Referenzen: {refs.length} · Prompt {prompt.length} / {GRENZE} · Negative {negativ.length} / {NEG_MAX}
          </div>

          <div style={{ display: "flex", gap: 6, marginBottom: 8 }}>
            <button type="button" onClick={schaetzen} style={{ ...PILLE(false), flex: 1 }}>
              schätzen{kosten !== null ? ` (${kosten})` : ""}
            </button>
            <button
              type="button"
              onClick={senden}
              disabled={!bereit || laeuft}
              style={{ ...PILLE(true), flex: 2, opacity: bereit && !laeuft ? 1 : 0.45 }}
            >
              {laeuft ? "läuft …" : "senden"}
            </button>
          </div>

          {fehlt.length ? <div style={{ fontSize: 12, color: "#8a2b2b", marginBottom: 8 }}>Es fehlt noch: {fehlt.join(", ")}</div> : null}
          {status ? <div style={{ fontSize: 11, color: "#8a8a90", marginBottom: 8 }}>{status}</div> : null}
          {personen.allein ? <div style={{ fontSize: 11, color: "#8a8a90", marginBottom: 8 }}>Nur sie im Bild.</div> : null}

          <div style={{ marginTop: 10, borderRadius: 10, overflow: "hidden", background: "#efeff2", aspectRatio: format.replace(":", " / ") }}>
            {bild ? (
              <SignedImage image={bild} className="h-full w-full object-contain" />
            ) : (
              <div style={{ display: "grid", placeItems: "center", height: "100%", fontSize: 12, color: "#8a8a90" }}>
                noch kein Bild
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}