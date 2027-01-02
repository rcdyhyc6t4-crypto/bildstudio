// src/components/scene/PromptStudio.jsx
// Rechts die Ausgabe, links der Baukasten.
// Kontaktakte erhalten zusaetzlich eine reale Posenvorlage.
// Fremde Maenner koennen ohne Upload von Seedream gestaltet werden.

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Maximize2, RotateCcw, Trash2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import PromptBaukasten from "@/components/scene/PromptBaukasten";
import { assetForEditor, uploadAsset } from "@/lib/assets";
import { imageSize } from "@/lib/editorUtils";
import { editImage, estimateRun, getBalance } from "@/lib/server-fns";
import { DEFAULT_EDIT_MODEL, RESOLUTION_TIERS, VENICE_EDIT_MODEL_OPTIONS } from "@/lib/tools";
import { kontaktNegativ, kontaktPrompt, kontaktReferenzen } from "@/lib/kontaktPrompt";
import {
  CAMS, GRENZE, NEG_MAX, baueAlles, camId, formatFuer, kameraText, leereWahl, pruefeWahl, refPlan,
} from "@/lib/promptNeu";

const alsPaar = (e) =>
  Array.isArray(e) ? { id: e[0], label: String(e[1] ?? e[0]) } : { id: e?.id ?? e?.value ?? "", label: String(e?.label ?? e?.id ?? "") };

const MODELLE = (Array.isArray(VENICE_EDIT_MODEL_OPTIONS) ? VENICE_EDIT_MODEL_OPTIONS : []).map(alsPaar);
const STUFEN = (Array.isArray(RESOLUTION_TIERS) ? RESOLUTION_TIERS : ["1K", "2K", "4K"]).map(alsPaar).filter((s) => s.id);
const START_MODELL = MODELLE.find((m) => /seedream\s*5[.,]?5/i.test(m.label))?.id ?? DEFAULT_EDIT_MODEL;
const START_STUFE = STUFEN.find((s) => /^4K/i.test(s.id))?.id ?? "4K";
const ASPEKT = { hoch: "9:16", quer: "4:3", weit: "16:9", quadrat: "1:1" };

export default function PromptStudio() {
  const qc = useQueryClient();
  const [wahl, setWahl] = useState(leereWahl);
  const [prompt, setPrompt] = useState("");
  const [negativ, setNegativ] = useState("");
  const [baseId, setBaseId] = useState(null);
  const [refIds, setRefIds] = useState([]);
  const [format, setFormat] = useState("9:16");
  const [model, setModel] = useState(START_MODELL);
  const [resolution, setResolution] = useState(START_STUFE);
  const [mitNegativ, setMitNegativ] = useState(true);
  const [busy, setBusy] = useState(false);
  const [fehler, setFehler] = useState(null);
  const [hinweis, setHinweis] = useState(null);
  const [speicherFehler, setSpeicherFehler] = useState(null);
  const [ergebnis, setErgebnis] = useState(null);
  const [gross, setGross] = useState(false);
  const [zuPerson, setZuPerson] = useState("");
  const [gespeichert, setGespeichert] = useState(null);
  const [camOffen, setCamOffen] = useState(false);

  const { data: setDaten } = useQuery({
    queryKey: ["identity-sets"],
    queryFn: async () => {
      const d = await base44.entities.IdentitySet.list();
      return Array.isArray(d) ? d : d?.items ?? [];
    },
  });

  const sets = (setDaten ?? []).filter((s) => s?.name);

  const { data: guthaben } = useQuery({
    queryKey: ["guthaben"],
    queryFn: async () => {
      const r = await getBalance();
      if (!r?.available) return null;
      if (typeof r.credits === "number") return r.credits;
      return typeof r.usd === "number" ? Math.round(r.usd * 100) : null;
    },
    refetchInterval: 60000,
    retry: false,
  });

  const seite = ASPEKT[formatFuer(camId(wahl))] || format;
  const kontaktBildAnzahl = kontaktReferenzen(wahl).length;
  const bildAnzahl = (baseId ? 1 : 0) + refIds.length + kontaktBildAnzahl;

  const { data: kosten } = useQuery({
    queryKey: ["kosten", model, resolution, bildAnzahl],
    enabled: Boolean(model) && bildAnzahl > 0,
    queryFn: () => estimateRun({ data: { model, resolution, images: Math.max(1, bildAnzahl) } }),
  });

  const preis = kosten?.credits ?? kosten?.credits_estimate ?? kosten?.estimate ?? kosten?.usd ?? null;
  const knapp = typeof preis === "number" && typeof guthaben === "number" && preis > guthaben;
  const cam = CAMS.find((c) => c.id === camId(wahl));
  const camText = kameraText(wahl);

  const bauen = ({ prompt: p, negativ: n, base, refs, format: f, ergaenzt, hinweis: h }) => {
    setPrompt(kontaktPrompt(wahl, p ?? ""));
    setNegativ(kontaktNegativ(wahl, n ?? ""));
    setBaseId(base ?? null);
    setRefIds(Array.isArray(refs) ? refs.filter((id) => id && id !== base) : []);
    setFormat(f === "16:9" ? "16:9" : f === "4:3" ? "4:3" : "9:16");
    setFehler(null);
    setHinweis(
      [h, Array.isArray(ergaenzt) && ergaenzt.length ? `Ergänzt: ${ergaenzt.join(", ")}` : ""].filter(Boolean).join(" · ") || null,
    );
    setSpeicherFehler(null);
    setErgebnis(null);
    setGespeichert(null);
    setZuPerson("");
  };

  const laden = async (id) => {
    const satz = await base44.entities.ImageAsset.get(id).catch(() => null);
    if (!satz) return null;
    const bild = await assetForEditor(satz).catch(() => null);
    return bild?.dataUrl || null;
  };

  const senden = async () => {
    if (!prompt || busy) return;
    if (!baseId) return setFehler("Ohne ihr Basisbild geht es nicht.");
    const harte = pruefeWahl(wahl);
    if (harte.length) return setFehler(harte.join(" "));

    setBusy(true);
    setFehler(null);
    setHinweis(null);
    setSpeicherFehler(null);
    setErgebnis(null);
    setGespeichert(null);
    setZuPerson("");

    try {
      // Nur fuer den Promptbau eine Platzhalter-Referenz einsetzen, falls bei
      // "Sie mit anderen" noch die alte Upload-Pflicht aktiv ist. Die Platzhalter
      // wird weder geladen noch gesendet; der Text wird anschliessend bereinigt.
      const freiAndere = wahl.spielart === "andere" && !(wahl.andereMann ?? []).length;
      const bauWahl = freiAndere ? { ...wahl, andereMann: ["seedream-freie-maenner"] } : wahl;
      const lauf = baueAlles(bauWahl);
      if (lauf.fehler?.length) throw new Error(lauf.fehler.join(" "));

      const text = kontaktPrompt(wahl, lauf.prompt || prompt);
      const neg = kontaktNegativ(wahl, lauf.negative || negativ);
      if (!text) throw new Error("Der Prompt blieb leer.");
      if (lauf.hinweis) setHinweis(lauf.hinweis);

      const basis = await laden(baseId);
      if (!basis) throw new Error("Das Basisbild ließ sich nicht laden.");

      const planJetzt = refPlan(wahl);
      const refListe = [...new Set([...(planJetzt.refs ?? []), ...refIds])].filter((x) => x && x !== baseId);
      const refDaten = [];
      const verloren = [];

      for (const id of refListe.slice(0, 11)) {
        const d = await laden(id);
        if (d) refDaten.push(d);
        else verloren.push(id);
      }

      if (verloren.length) {
        setHinweis(`Referenzbild konnte nicht geladen werden: ${verloren.length}.`);
      }

      // Die reale Posenvorlage folgt erst nach der persoenlichen Referenz und
      // wird dadurch zu @Image3. Sie zaehlt nicht als zweite Identitaet.
      for (const x of kontaktReferenzen(wahl)) {
        if (/^https?:\/\//i.test(String(x))) {
          refDaten.push(x);
        } else {
          const d = await laden(x);
          if (d) refDaten.push(d);
        }
      }

      if (!refDaten.length && wahl.spielart !== "allein" && wahl.spielart !== "andere") {
        setFehler("Ohne Referenzbild wird ein fremder Mann gerechnet. Bitte das Referenzbild prüfen.");
        setBusy(false);
        return;
      }

      const antwort = await editImage({
        data: {
          model,
          prompt: text,
          negative: mitNegativ ? neg : "",
          base: basis,
          references: refDaten,
          aspect: seite,
          resolution,
        },
      });

      if (antwort?.error) return setFehler(typeof antwort.error === "string" ? antwort.error : JSON.stringify(antwort.error));
      if (!antwort?.image) return setFehler("Die Antwort enthielt kein Bild.");

      qc.invalidateQueries({ queryKey: ["guthaben"] });
      const { width, height } = await imageSize(antwort.image);
      let satz = null;

      try {
        satz = await uploadAsset({
          dataUrl: antwort.image,
          width,
          height,
          kind: "result",
          extra: { prompt: text, negative: neg, model, resolution },
        });
        setGespeichert(satz);
        qc.invalidateQueries({ queryKey: ["assets"] });
        qc.invalidateQueries({ queryKey: ["bibliothek-bilder"] });
      } catch {
        setSpeicherFehler("Das Bild ist da, konnte aber nicht in der Bibliothek gespeichert werden.");
      }

      setErgebnis({ image: antwort.image, width, height, satzId: satz?.id ?? null });
    } catch (e) {
      setFehler(e?.message || "Lauf fehlgeschlagen.");
    } finally {
      setBusy(false);
    }
  };

  const speichern = async () => {
    if (!ergebnis || gespeichert) return gespeichert;
    try {
      const satz = await uploadAsset({
        dataUrl: ergebnis.image,
        width: ergebnis.width,
        height: ergebnis.height,
        kind: "result",
        extra: { prompt, negative: negativ, model, resolution },
      });
      setGespeichert(satz);
      setSpeicherFehler(null);
      qc.invalidateQueries({ queryKey: ["assets"] });
      qc.invalidateQueries({ queryKey: ["bibliothek-bilder"] });
      return satz;
    } catch (e) {
      setSpeicherFehler(e?.message || "Speichern fehlgeschlagen.");
      return null;
    }
  };

  const merken = async () => {
    if (!zuPerson) return;
    const satz = gespeichert ?? (await speichern());
    if (!satz?.id) return;
    const set = sets.find((s) => s.id === zuPerson);
    if (!set) return;
    const alt = new Set(set.ref_ids ?? []);
    alt.add(satz.id);
    await base44.entities.IdentitySet.update(set.id, { ref_ids: [...alt] }).catch(() => null);
    qc.invalidateQueries({ queryKey: ["identity-sets"] });
    qc.invalidateQueries({ queryKey: ["set-bilder", set.id] });
    setFehler(null);
  };

  return (
    <div className="flex flex-col gap-2 overflow-y-auto bg-slate-100 p-3 lg:overflow-hidden" style={{ height: "calc(100dvh - 3.5rem)" }}>
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 overflow-y-auto lg:grid-cols-[minmax(340px,420px)_1fr] lg:overflow-hidden">
        <div className="h-[75vh] min-h-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm lg:h-auto">
          <PromptBaukasten wahl={wahl} setWahl={setWahl} onBuild={bauen} />
        </div>

        <div className="flex min-h-[60vh] flex-col gap-2 overflow-hidden rounded-xl border border-slate-200 bg-white p-3 shadow-sm lg:min-h-0">
          <div className="flex shrink-0 flex-wrap items-end gap-2">
            <label className="flex flex-col gap-1 text-[11px] text-slate-500">
              Modell
              <select value={model} onChange={(e) => setModel(e.target.value)} className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700">
                {MODELLE.length ? MODELLE.map((m) => <option key={m.id} value={m.id}>{m.label}</option>) : <option value={DEFAULT_EDIT_MODEL}>{DEFAULT_EDIT_MODEL}</option>}
              </select>
            </label>

            <label className="flex flex-col gap-1 text-[11px] text-slate-500">
              Auflösung
              <select value={resolution} onChange={(e) => setResolution(e.target.value)} className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700">
                {STUFEN.length ? STUFEN.map((s) => <option key={s.id} value={s.id}>{s.label}</option>) : ["1K", "2K", "4K"].map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>

            <label className="flex items-center gap-1.5 pb-1 text-[11px] text-slate-500">
              <input type="checkbox" checked={mitNegativ} onChange={(e) => setMitNegativ(e.target.checked)} className="h-3.5 w-3.5 accent-emerald-600" />
              Negative mitgeben
            </label>

            <div className="ml-auto flex items-center gap-2 pb-1 text-[11px] text-slate-400">
              <span className={baseId ? "text-slate-500" : "text-amber-600"}>{baseId ? "1 Basis" : "keine Basis"}</span>
              <span>·</span>
              <span className={refIds.length ? "text-slate-500" : "text-amber-600"}>{refIds.length} Referenzen</span>
              <span>·</span>
              <span>{seite}</span>
              {preis != null ? <><span>·</span><span className={knapp ? "text-rose-600" : "text-slate-600"}>ca. {String(preis)} Credits</span></> : null}
              {typeof guthaben === "number" ? (
                <>
                  <span>·</span>
                  <span className={knapp ? "font-semibold text-rose-600" : "text-slate-600"}>{guthaben} Credits verfügbar</span>
                </>
              ) : null}
            </div>
          </div>

          <button type="button" onClick={senden} disabled={busy || !prompt || !baseId} className="flex shrink-0 items-center justify-center gap-2 rounded-md bg-emerald-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-40">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {busy ? "läuft" : "Bild erzeugen"}
          </button>

          {fehler ? <p className="shrink-0 rounded border border-rose-200 bg-rose-50 px-2 py-1.5 text-[11px] text-rose-700">{fehler}</p> : null}
          {hinweis ? <p className="shrink-0 rounded border border-amber-200 bg-amber-50 px-2 py-1.5 text-[11px] text-amber-700">{hinweis}</p> : null}
          {speicherFehler ? <p className="shrink-0 rounded border border-rose-200 bg-rose-50 px-2 py-1.5 text-[11px] text-rose-700">{speicherFehler}</p> : null}

          <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto">
            {cam ? (
              <div className="shrink-0 rounded-lg border border-slate-200 bg-slate-50 p-2">
                <div className="flex items-start gap-1">
                  <div className="flex-1 text-[11px] text-slate-600">{cam.gruppe} – {cam.label}</div>
                  <button type="button" onClick={() => setCamOffen((o) => !o)} className="px-1 text-[11px] text-slate-400">
                    {camOffen ? "−" : "?"}
                  </button>
                </div>
                {camOffen ? (
                  <div className="mt-1 text-[11px] leading-snug text-slate-500">
                    <div>{camText}</div>
                    <img
                      src={`/cams/${cam.id}.jpg`}
                      alt={cam.label}
                      className="mt-1 w-full rounded-md border border-slate-200 object-cover"
                      onError={(e) => { e.currentTarget.style.display = "none"; }}
                    />
                  </div>
                ) : null}
              </div>
            ) : null}

            {ergebnis ? (
              <>
                <button type="button" onClick={() => setGross(true)} className="relative block w-full overflow-hidden rounded-lg border border-slate-200">
                  <img src={ergebnis.image} alt="Ergebnis" className="max-h-[52vh] w-full object-contain" />
                  <span className="absolute right-2 top-2 rounded bg-white/80 p-1 text-slate-700 shadow"><Maximize2 className="h-3.5 w-3.5" /></span>
                </button>

                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" onClick={speichern} disabled={Boolean(gespeichert)} className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] text-slate-600 disabled:opacity-40">
                    {gespeichert ? "gespeichert" : "in die Bibliothek"}
                  </button>

                  <select value={zuPerson} onChange={(e) => setZuPerson(e.target.value)} className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] text-slate-600">
                    <option value="">Person wählen…</option>
                    {sets.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>

                  <button type="button" onClick={merken} disabled={!zuPerson} className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] text-slate-600 disabled:opacity-40">
                    als Referenz zuordnen
                  </button>

                  <button type="button" onClick={senden} disabled={busy} className="flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] text-slate-600 disabled:opacity-40">
                    <RotateCcw className="h-3.5 w-3.5" /> nochmal
                  </button>

                  <button type="button" onClick={() => setErgebnis(null)} className="ml-auto flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-[11px] text-slate-400">
                    <Trash2 className="h-3.5 w-3.5" /> verwerfen
                  </button>
                </div>

                {gespeichert ? <p className="text-[11px] text-emerald-700">In der Bibliothek abgelegt.</p> : null}
              </>
            ) : (
              <div className="flex min-h-[30vh] flex-1 items-center justify-center rounded-lg border border-dashed border-slate-200 text-[11px] text-slate-400">
                {busy ? "Bild wird gerechnet…" : "noch kein Bild"}
              </div>
            )}

            {prompt ? (
              <p className="rounded border border-slate-200 bg-slate-50 px-2 py-1.5 text-[10px] leading-snug text-slate-400">
                {prompt.length}/{GRENZE} Zeichen im Prompt
                {mitNegativ && negativ ? ` · ${negativ.length}/${NEG_MAX} Zeichen im Negativ` : ""}
              </p>
            ) : null}
          </div>
        </div>
      </div>

      {gross && ergebnis ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => setGross(false)}>
          <img src={ergebnis.image} alt="Ergebnis groß" className="max-h-[92vh] max-w-full rounded-lg border border-white/40 bg-white object-contain" />
        </div>
      ) : null}
    </div>
  );
}

export { PromptStudio };
