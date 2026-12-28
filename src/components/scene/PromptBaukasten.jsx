import { useEffect, useMemo, useState } from "react";
import { ChevronDown, ClipboardCopy, RotateCcw, Wand2 } from "lucide-react";

import {
  ART, BLOECKE, CAMS, QUELLEN,
  aktionenFuer, anschnittFuer, aufnahmeFuer, bereinige, bildFuer, buildNegative,
  buildPrompt, compiliere, fesselnFuer, fluessigFuer, gesichtFuer, haendeFuer, kamerasFuer,
  kleidungFuer, leereWahl, lookFuer, orteFuer, posesFuer, tiefeFuer,
  uebersicht, werkzeugeFuer, winkelFuer,
} from "@/lib/promptBaukasten";

const SCHLUESSEL = "baukasten_wahl_v30";

function Feld({ k, hinweis, children }) {
  const block = BLOECKE.find((b) => b.key === k);
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-medium uppercase tracking-wide text-neutral-500">
        {block?.nr}. {block?.label}
      </label>
      {children}
      {hinweis && <p className="text-xs text-neutral-400">{hinweis}</p>}
    </div>
  );
}

function Chips({ optionen, wert, bei, eng }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {optionen.map((o) => {
        const aktiv = String(o.wert) === String(wert ?? "");
        return (
          <button
            key={o.wert}
            type="button"
            onClick={() => bei(o.wert)}
            className={[
              "rounded-full border px-3 text-sm transition",
              eng ? "py-1 text-xs" : "py-1.5",
              aktiv
                ? "border-neutral-900 bg-neutral-900 text-white"
                : "border-neutral-300 bg-white text-neutral-700 hover:border-neutral-500",
            ].join(" ")}
          >
            {o.text}
          </button>
        );
      })}
    </div>
  );
}

function leer() {
  const roh = localStorage.getItem(SCHLUESSEL);
  if (!roh) return leereWahl();
  try {
    return bereinige({ ...leereWahl(), ...JSON.parse(roh) });
  } catch {
    return leereWahl();
  }
}

export default function PromptBaukasten({ onTake }) {
  const [wahl, setWahl] = useState(leer);
  const [offen, setOffen] = useState(true);
  const [kopiert, setKopiert] = useState(false);

  useEffect(() => {
    localStorage.setItem(SCHLUESSEL, JSON.stringify(wahl));
  }, [wahl]);

  const setze = (teil) => setWahl((alt) => bereinige({ ...alt, ...teil }));

  const werkzeuge = werkzeugeFuer(wahl) ?? [];
  const posen = posesFuer(wahl);
  const orte = orteFuer(wahl);
  const haende = haendeFuer(wahl);
  const fesseln = fesselnFuer(wahl);
  const quellen = [0, 1, 2].filter((q) => q !== 2 || !["Dusche"].includes(wahl.ort));
  const kameras = kamerasFuer(wahl);
  const tiefen = tiefeFuer(wahl).filter((t) => !t.gesperrt || t.index === wahl.tiefe);
  const bilder = bildFuer(wahl);
  const schnitte = anschnittFuer(wahl);
  const gesichter = gesichtFuer(wahl);
  const aufnahmen = aufnahmeFuer(wahl);
  const kleidung = kleidungFuer();
  const fluessig = fluessigFuer(wahl);
  const lichter = lookFuer(wahl);
  const winkel = winkelFuer();

  const prompt = useMemo(() => buildPrompt(wahl), [wahl]);
  const negativ = useMemo(() => buildNegative(wahl), [wahl]);
  const zeilen = useMemo(() => compiliere(wahl), [wahl]);
  const fertig = Boolean(wahl.art && wahl.stellung && wahl.kamera);

  async function kopiereZeilen() {
    try {
      await navigator.clipboard.writeText(zeilen);
      setKopiert(true);
      setTimeout(() => setKopiert(false), 1500);
    } catch {
      setKopiert(false);
    }
  }

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-neutral-200 p-4">
      <button
        type="button"
        onClick={() => setOffen((o) => !o)}
        className="flex items-center justify-between text-left"
      >
        <span className="text-sm font-semibold">Baukasten</span>
        <ChevronDown className={`h-4 w-4 transition ${offen ? "rotate-180" : ""}`} />
      </button>

      {offen && (
        <div className="flex flex-col gap-4">
          <Feld k="art">
            <Chips wert={wahl.art} optionen={aktionenFuer().map((id) => ({ wert: id, text: ART[id].label }))}
              bei={(v) => setze({ art: v, werkzeug: null, ort: null, stellung: null, tiefe: null, kamera: null, bild: null, anschnitt: null, fesseln: null, gesicht: null })} />
          </Feld>

          {werkzeuge.length > 0 && (
            <Feld k="werkzeug">
              <Chips eng wert={wahl.werkzeug} optionen={werkzeuge.map((w) => ({ wert: w, text: ART[wahl.art]?.[w]?.label ?? w }))}
                bei={(v) => setze({ werkzeug: v, stellung: null, tiefe: null })} />
            </Feld>
          )}

          {tiefen.length > 0 && (
            <Feld k="tiefe">
              <Chips eng wert={wahl.tiefe} optionen={tiefen.map((t) => ({ wert: t.index, text: t.label }))}
                bei={(v) => setze({ tiefe: v })} />
            </Feld>
          )}

          {orte.length > 0 && (
            <Feld k="ort">
              <Chips eng wert={wahl.ort} optionen={orte.map((o) => ({ wert: o, text: o }))}
                bei={(v) => setze({ ort: v, stellung: null, fesseln: null })} />
            </Feld>
          )}

          {posen.length > 0 && (
            <Feld k="stellung">
              <Chips wert={wahl.stellung} optionen={posen.map((p) => ({ wert: p.id, text: p.label }))}
                bei={(v) => setze({ stellung: v, tiefe: null })} />
            </Feld>
          )}

          {bilder.length > 0 && (
            <Feld k="bild">
              <Chips eng wert={wahl.bild} optionen={bilder.map((b) => ({ wert: b.id, text: b.label }))}
                bei={(v) => setze({ bild: v, gesicht: null, aufnahme: null, fluessigkeit: null })} />
            </Feld>
          )}

          {schnitte.length > 1 && (
            <Feld k="anschnitt" hinweis="Leer heißt: so, wie das Bild es vorgibt.">
              <Chips eng wert={wahl.anschnitt ?? ""}
                optionen={[{ wert: "", text: "wie das Bild" }].concat(schnitte.map((a) => ({ wert: a.id, text: a.label })))}
                bei={(v) => setze({ anschnitt: v || null, fluessigkeit: null })} />
            </Feld>
          )}

          {haende.length > 0 && (
            <Feld k="haende">
              <Chips eng wert={wahl.haende} optionen={haende.map((h) => ({ wert: h, text: h }))}
                bei={(v) => setze({ haende: v, kamera: null })} />
            </Feld>
          )}

          {fesseln.length > 1 && (
            <Feld k="fesseln">
              <Chips eng wert={wahl.fesseln ?? "keine"} optionen={fesseln.map((f) => ({ wert: f, text: f }))}
                bei={(v) => setze({ fesseln: v === "keine" ? null : v, haende: null, kamera: null })} />
            </Feld>
          )}

          {quellen.length > 1 && (
            <Feld k="quelle">
              <Chips eng wert={wahl.quelle} optionen={quellen.map((q) => ({ wert: q, text: QUELLEN[q] }))}
                bei={(v) => setze({ quelle: v, kamera: null })} />
            </Feld>
          )}

          <Feld k="kamera" hinweis={kameras.length ? undefined : "Für diese Kombination gibt es keinen Winkel."}>
            {kameras.length > 0 && (
              <Chips eng wert={wahl.kamera} optionen={kameras.map((id) => ({ wert: id, text: CAMS[id]?.label ?? id }))}
                bei={(v) => setze({ kamera: v, bild: null, anschnitt: null, gesicht: null })} />
            )}
          </Feld>

          {winkel.length > 1 && (
            <Feld k="winkel">
              <Chips eng wert={wahl.winkel ?? "passend"} optionen={winkel.map((w) => ({ wert: w.id, text: w.label }))}
                bei={(v) => setze({ winkel: v, kamera: null })} />
            </Feld>
          )}

          {aufnahmen.length > 1 && (
            <Feld k="aufnahme">
              <Chips eng wert={wahl.aufnahme} optionen={aufnahmen.map((a) => ({ wert: a, text: a }))}
                bei={(v) => setze({ aufnahme: v, gesicht: null })} />
            </Feld>
          )}

          {gesichter.length > 0 && (
            <Feld k="gesicht">
              <Chips eng wert={wahl.gesicht ?? ""}
                optionen={[{ wert: "", text: "kein Ausdruck" }].concat(gesichter.map((g) => ({ wert: g.id, text: g.label })))}
                bei={(v) => setze({ gesicht: v || null })} />
            </Feld>
          )}

          {kleidung.length > 0 && (
            <Feld k="kleidung">
              <Chips eng wert={wahl.kleidung} optionen={kleidung.map((k) => ({ wert: k, text: k }))}
                bei={(v) => setze({ kleidung: v })} />
            </Feld>
          )}

          {fluessig.length > 1 && (
            <Feld k="fluessigkeit">
              <Chips eng wert={wahl.fluessigkeit ?? "kein"} optionen={fluessig.map((f) => ({ wert: f, text: f }))}
                bei={(v) => setze({ fluessigkeit: v === "kein" ? null : v, licht: null })} />
            </Feld>
          )}

          {lichter.length > 0 && (
            <Feld k="licht">
              <Chips eng wert={wahl.licht} optionen={lichter.map((l) => ({ wert: l, text: l }))}
                bei={(v) => setze({ licht: v })} />
            </Feld>
          )}

          <Feld k="zusatz">
            <input
              value={wahl.zusatz ?? ""}
              onChange={(e) => setze({ zusatz: e.target.value })}
              placeholder="Freitext"
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            />
          </Feld>

          <div className="rounded-lg bg-neutral-50 p-3 text-xs text-neutral-600">
            {uebersicht(wahl) || "Noch nichts gewählt."}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={!fertig}
              onClick={() => onTake?.({ prompt, negative: negativ, art: wahl.art, depth: wahl.tiefe })}
              className="rounded-lg bg-neutral-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-40"
            >
              <Wand2 className="mr-1 inline h-4 w-4" />
              Beides übernehmen
            </button>
            <button
              type="button"
              disabled={!fertig}
              onClick={kopiereZeilen}
              className="rounded-lg border border-neutral-300 px-3 py-2 text-sm disabled:opacity-40"
            >
              <ClipboardCopy className="mr-1 inline h-4 w-4" />
              {kopiert ? "Kopiert" : "POS und NEG kopieren"}
            </button>
            <button
              type="button"
              onClick={() => setWahl(leereWahl())}
              className="rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            >
              <RotateCcw className="mr-1 inline h-4 w-4" />
              Zurücksetzen
            </button>
          </div>

          <div className="flex justify-between text-xs text-neutral-400">
            <span>POS {prompt.length}/1000</span>
            <span>NEG {negativ.length}/600</span>
          </div>
        </div>
      )}
    </div>
  );
}