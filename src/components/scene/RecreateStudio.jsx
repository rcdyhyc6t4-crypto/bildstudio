// src/components/scene/RecreateStudio.jsx
// Vorlage nachstellen: die Vorlage liefert Aufbau, Licht und Raum.
// Getauscht werden nur die Personen und der Raum.
// Nutzt prepareRecreate, runRecreate und checkRecreate aus server-fns.

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, Maximize2, RotateCcw, Trash2 } from "lucide-react";
import AssetPickDialog from "@/components/scene/AssetPickDialog";
import SignedImage from "@/components/studio/SignedImage";
import { uploadAsset } from "@/lib/assets";
import { imageSize } from "@/lib/editorUtils";
import { checkRecreate, prepareRecreate, runRecreate } from "@/lib/server-fns";
import { HEAD_MODES } from "@/lib/sceneCatalog";
import { DEFAULT_EDIT_MODEL, RESOLUTION_TIERS, VENICE_EDIT_MODEL_OPTIONS } from "@/lib/tools";

const alsPaar = (e) =>
  Array.isArray(e) ? { id: e[0], label: String(e[1] ?? e[0]) } : { id: e?.id ?? e?.value ?? "", label: String(e?.label ?? e?.id ?? "") };

const MODELLE = (Array.isArray(VENICE_EDIT_MODEL_OPTIONS) ? VENICE_EDIT_MODEL_OPTIONS : []).map(alsPaar);
const STUFEN = (Array.isArray(RESOLUTION_TIERS) ? RESOLUTION_TIERS : ["1K", "2K", "4K"]).map(alsPaar).filter((s) => s.id);
const START_MODELL = MODELLE.find((m) => /seedream\s*5[.,]?5/i.test(m.label))?.id ?? DEFAULT_EDIT_MODEL;
const START_STUFE = STUFEN.find((s) => /^4K/i.test(s.id))?.id ?? "4K";

const FELD = "w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700";
const KARTE = "rounded-xl border border-slate-200 bg-white p-3 shadow-sm";
const KLEIN = "rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] text-slate-600 disabled:opacity-40";

function Slot({ titel, hinweis, asset, onPick, onClear, pflicht }) {
  return (
    <div className="flex items-start gap-2">
      <div className="relative h-[76px] w-[60px] shrink-0 overflow-hidden rounded-lg border-2 border-slate-200 bg-slate-50">
        {asset?.thumbnail_url || asset?.file_url ? (
          <SignedImage image={{ file_uri: asset.thumbnail_url || asset.file_url }} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center px-1 text-center text-[10px] text-slate-400">leer</div>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="text-[11px] text-slate-600">
          {titel}{pflicht ? " *" : ""}
        </div>
        {hinweis ? <div className="text-[10px] leading-snug text-slate-400">{hinweis}</div> : null}
        <div className="flex flex-wrap gap-1">
          <button type="button" className={KLEIN} onClick={onPick}>aus Bibliothek</button>
          {asset ? <button type="button" className={KLEIN} onClick={onClear}>leeren</button> : null}
        </div>
        <div className="truncate text-[10px] text-slate-400">{asset?.name || "ohne Namen"}</div>
      </div>
    </div>
  );
}

export default function RecreateStudio() {
  const qc = useQueryClient();
  const [template, setTemplate] = useState(null);
  const [her, setHer] = useState(null);
  const [him, setHim] = useState(null);
  const [env, setEnv] = useState(null);
  const [toy, setToy] = useState(null);
  const [headMode, setHeadMode] = useState("as_in_template");
  const [extras, setExtras] = useState("");
  const [model, setModel] = useState(START_MODELL);
  const [resolution, setResolution] = useState(START_STUFE);
  const [promptEn, setPromptEn] = useState("");
  const [promptDe, setPromptDe] = useState("");
  const [warnings, setWarnings] = useState([]);
  const [credits, setCredits] = useState(null);
  const [hasMan, setHasMan] = useState(true);
  const [busy, setBusy] = useState(false);
  const [fehler, setFehler] = useState(null);
  const [ergebnis, setErgebnis] = useState(null);
  const [gross, setGross] = useState(false);
  const [picking, setPicking] = useState(null);

  const fehlt = [];
  if (!template) fehlt.push("Vorlage");
  if (!her) fehlt.push("Sie");
  if (!env) fehlt.push("Raum");

  const bauen = async () => {
    if (fehlt.length || busy) return;
    setBusy(true);
    setFehler(null);
    setWarnings([]);
    try {
      const built = await prepareRecreate({
        data: {
          model,
          resolution,
          templateAssetId: template.id,
          herAssetId: her.id,
          himAssetId: him?.id ?? null,
          envAssetId: env.id,
          toyAssetId: toy?.id ?? null,
          headMode,
          extras,
        },
      });
      if (built?.error) {
        setFehler(typeof built.error === "string" ? built.error : JSON.stringify(built.error));
        return;
      }
      setPromptEn(built.prompt_en ?? "");
      setPromptDe(built.prompt_de ?? "");
      setWarnings(built.warnings ?? []);
      setCredits(built.credits_estimate ?? null);
      setHasMan(Boolean(built.has_man));
      setErgebnis(null);
    } catch (e) {
      setFehler(e?.message || "Prompt bauen hat nicht geklappt.");
    } finally {
      setBusy(false);
    }
  };

  const senden = async () => {
    if (!promptEn || busy) return;
    setBusy(true);
    setFehler(null);
    try {
      const antwort = await runRecreate({
        data: {
          model,
          prompt: promptEn,
          negative: "",
          resolution,
          hasMan,
          templateAssetId: template.id,
          herAssetId: her.id,
          himAssetId: him?.id ?? null,
          envAssetId: env.id,
          toyAssetId: toy?.id ?? null,
          headMode,
          extras,
        },
      });
      if (antwort?.error) {
        setFehler(typeof antwort.error === "string" ? antwort.error : JSON.stringify(antwort.error));
        return;
      }
      if (!antwort?.image) {
        setFehler("Die Antwort enthielt kein Bild.");
        return;
      }
      const { width, height } = await imageSize(antwort.image);
      let satz = null;
      try {
        satz = await uploadAsset({
          dataUrl: antwort.image,
          width,
          height,
          kind: "result",
          extra: { prompt: promptEn, model, resolution, template_asset_id: template.id },
        });
        qc.invalidateQueries({ queryKey: ["assets"] });
        qc.invalidateQueries({ queryKey: ["bibliothek-bilder"] });
      } catch {
        setFehler("Das Bild ist da, konnte aber nicht in der Bibliothek gespeichert werden.");
      }
      setErgebnis({ image: antwort.image, width, height, satzId: satz?.id ?? null, credits: antwort.credits_estimate ?? null });
      if (satz?.id) {
        const check = await checkRecreate({
          data: {
            resultAssetId: satz.id,
            templateAssetId: template.id,
            herAssetId: her.id,
            himAssetId: him?.id ?? null,
            headMode,
          },
        }).catch(() => null);
        if (check && !check.error) setErgebnis((c) => (c ? { ...c, verdict: check.verdict, score: check.score } : c));
      }
    } catch (e) {
      setFehler(e?.message || "Lauf fehlgeschlagen.");
    } finally {
      setBusy(false);
    }
  };

  const takeAsset = (asset) => {
    const slot = picking;
    setPicking(null);
    if (!asset) return;
    if (slot === "template") setTemplate(asset);
    if (slot === "her") setHer(asset);
    if (slot === "him") setHim(asset);
    if (slot === "env") setEnv(asset);
    if (slot === "toy") setToy(asset);
  };

  return (
    <div className="flex flex-col gap-2 overflow-y-auto bg-slate-100 p-3 lg:overflow-hidden" style={{ height: "calc(100dvh - 3.5rem)" }}>
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 overflow-y-auto lg:grid-cols-[minmax(340px,420px)_1fr] lg:overflow-hidden">
        <div className="flex min-h-0 flex-col gap-2 overflow-y-auto">
          <div className={KARTE}>
            <div className="mb-2 text-[12px] font-semibold text-slate-800">Vorlage</div>
            <Slot
              titel="Vorlagenbild"
              hinweis="Das Bild, dessen Aufbau, Licht und Raum übernommen werden."
              asset={template}
              pflicht
              onPick={() => setPicking("template")}
              onClear={() => setTemplate(null)}
            />
          </div>
          <div className={KARTE}>
            <div className="mb-2 text-[12px] font-semibold text-slate-800">Personen</div>
            <div className="flex flex-col gap-2">
              <Slot titel="Sie" hinweis="Ersetzt die Frau aus der Vorlage." asset={her} pflicht onPick={() => setPicking("her")} onClear={() => setHer(null)} />
              <Slot titel="Du" hinweis="Optional. Ohne Bild bleibt der Mann aus der Vorlage." asset={him} onPick={() => setPicking("him")} onClear={() => setHim(null)} />
            </div>
          </div>
          <div className={KARTE}>
            <div className="mb-2 text-[12px] font-semibold text-slate-800">Raum und Spielzeug</div>
            <div className="flex flex-col gap-2">
              <Slot titel="Raum" hinweis="Ersetzt den Hintergrund der Vorlage." asset={env} pflicht onPick={() => setPicking("env")} onClear={() => setEnv(null)} />
              <Slot titel="Spielzeug" hinweis="Optional." asset={toy} onPick={() => setPicking("toy")} onClear={() => setToy(null)} />
            </div>
          </div>
          <div className={KARTE}>
            <div className="mb-2 text-[12px] font-semibold text-slate-800">Einstellungen</div>
            <div className="flex flex-col gap-2">
              <label className="flex flex-col gap-1 text-[11px] text-slate-500">
                Kopf
                <select className={FELD} value={headMode} onChange={(e) => setHeadMode(e.target.value)}>
                  {HEAD_MODES.map((m) => (
                    <option key={m.id} value={m.id}>{m.label}</option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1 text-[11px] text-slate-500">
                Modell
                <select className={FELD} value={model} onChange={(e) => setModel(e.target.value)}>
                  {MODELLE.length ? MODELLE.map((m) => <option key={m.id} value={m.id}>{m.label}</option>) : <option value={DEFAULT_EDIT_MODEL}>{DEFAULT_EDIT_MODEL}</option>}
                </select>
              </label>
              <label className="flex flex-col gap-1 text-[11px] text-slate-500">
                Auflösung
                <select className={FELD} value={resolution} onChange={(e) => setResolution(e.target.value)}>
                  {STUFEN.length ? STUFEN.map((s) => <option key={s.id} value={s.id}>{s.label}</option>) : ["1K", "2K", "4K"].map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </label>
              <label className="flex flex-col gap-1 text-[11px] text-slate-500">
                Extras
                <textarea
                  className="min-h-16 w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700"
                  value={extras}
                  onChange={(e) => setExtras(e.target.value)}
                  placeholder="Zusätze, zählen ins Zeichenbudget."
                />
              </label>
            </div>
          </div>
          <button
            type="button"
            onClick={bauen}
            disabled={Boolean(fehlt.length) || busy}
            className="w-full rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-40"
          >
            {busy ? "läuft" : "Prompt bauen"}
          </button>
          {fehlt.length ? (
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-2 py-1 text-[11px] text-amber-700">
              Es fehlt: {fehlt.join(", ")}.
            </div>
          ) : null}
        </div>

        <div className="flex min-h-[60vh] flex-col gap-2 overflow-hidden rounded-xl border border-slate-200 bg-white p-3 shadow-sm lg:min-h-0">
          <div className="flex shrink-0 items-center gap-2 text-[11px] text-slate-400">
            <span>{promptEn ? `${promptEn.length} Zeichen im Prompt` : "noch kein Prompt"}</span>
            {credits != null ? <><span>·</span><span>ca. {String(credits)} Credits</span></> : null}
          </div>
          <button
            type="button"
            onClick={senden}
            disabled={busy || !promptEn}
            className="flex shrink-0 items-center justify-center gap-2 rounded-md bg-emerald-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-40"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {busy ? "läuft" : "Bild erzeugen"}
          </button>
          {fehler ? <p className="shrink-0 rounded border border-rose-200 bg-rose-50 px-2 py-1.5 text-[11px] text-rose-700">{fehler}</p> : null}
          {warnings.length ? (
            <div className="shrink-0 rounded border border-amber-200 bg-amber-50 px-2 py-1.5 text-[11px] text-amber-700">
              {warnings.map((w, i) => <div key={i}>{w}</div>)}
            </div>
          ) : null}
          <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto">
            {ergebnis ? (
              <>
                <button type="button" onClick={() => setGross(true)} className="relative block w-full overflow-hidden rounded-lg border border-slate-200">
                  <img src={ergebnis.image} alt="Ergebnis" className="max-h-[52vh] w-full object-contain" />
                  <span className="absolute right-2 top-2 rounded bg-white/80 p-1 text-slate-700 shadow"><Maximize2 className="h-3.5 w-3.5" /></span>
                </button>
                <div className="flex flex-wrap items-center gap-2">
                  {ergebnis.verdict ? (
                    <span className="rounded-full bg-slate-100 px-2 py-1 text-[11px] text-slate-600">
                      {ergebnis.verdict === "same" ? "Personen gleich" : ergebnis.verdict === "different" ? "Personen anders" : "unsicher"}
                      {typeof ergebnis.score === "number" ? ` · ${ergebnis.score}` : ""}
                    </span>
                  ) : null}
                  <button type="button" onClick={senden} disabled={busy} className="flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] text-slate-600 disabled:opacity-40">
                    <RotateCcw className="h-3 w-3" /> nochmal
                  </button>
                  <button type="button" onClick={() => setErgebnis(null)} className="ml-auto flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-[11px] text-slate-400">
                    <Trash2 className="h-3 w-3" /> verwerfen
                  </button>
                </div>
              </>
            ) : (
              <div className="flex min-h-[30vh] flex-1 items-center justify-center rounded-lg border border-dashed border-slate-200 text-[11px] text-slate-400">
                {busy ? "Bild wird gerechnet…" : "noch kein Bild"}
              </div>
            )}
            {promptEn ? (
              <p className="rounded border border-slate-200 bg-slate-50 px-2 py-1.5 text-[10px] leading-snug text-slate-400">{promptEn}</p>
            ) : null}
            {promptDe ? (
              <p className="rounded border border-slate-200 bg-slate-50 px-2 py-1.5 text-[10px] leading-snug text-slate-400">{promptDe}</p>
            ) : null}
          </div>
        </div>
      </div>

      {gross && ergebnis ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => setGross(false)}>
          <img src={ergebnis.image} alt="Ergebnis groß" className="max-h-[92vh] max-w-full rounded-lg border border-white/40 bg-white object-contain" />
        </div>
      ) : null}

      {picking ? (
        <AssetPickDialog
          title={picking === "template" ? "Vorlage" : picking === "her" ? "Sie" : picking === "him" ? "Du" : picking === "env" ? "Raum" : "Spielzeug"}
          only={["upload", "result"]}
          onClose={() => setPicking(null)}
          onPick={takeAsset}
        />
      ) : null}
    </div>
  );
}
