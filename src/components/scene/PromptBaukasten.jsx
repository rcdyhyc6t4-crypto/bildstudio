import { useEffect, useMemo, useState } from "react";
import { ChevronDown, RotateCcw, Wand2 } from "lucide-react";

import {
  ART, AUFNAHME, AUSDRUCK, BLOECKE, CAMS, LOOKS, MENGE, QUELLEN, REFS,
  aktionenFuer, anschnittFuer, blickFuer, buildNegative, buildPrompt, fesselnFuer,
  fluessigFuer, kamerasFuer, kleidungFuer, kurz, leereWahl, nebenFuer, orteFuer,
  positionenFuer, posesFuer, quellenFuer, schaerfeFuer, startTiefe, uebersicht,
  werkzeugeFuer,
} from "@/lib/promptBaukasten";

const SPEICHER = "baukasten_wahl_v21";

function lade() {
  try {
    const roh = localStorage.getItem(SPEICHER);
    if (!roh) return leereWahl();
    return { ...leereWahl(), ...JSON.parse(roh) };
  } catch {
    return leereWahl();
  }
}

export default function PromptBaukasten({ onTake, onClose }) {
  const [wahl, setWahl] = useState(lade);
  const [offen, setOffen] = useState(true);

  useEffect(() => {
    localStorage.setItem(SPEICHER, JSON.stringify(wahl));
  }, [wahl]);

  const aktionen = useMemo(() => aktionenFuer(wahl), [wahl.refs]);
  const werkzeuge = useMemo(() => werkzeugeFuer(wahl), [wahl.art]);
  const orte = useMemo(() => orteFuer(wahl), [wahl.art, wahl.werkzeug]);
  const stellungen = useMemo(
    () => posesFuer(wahl),
    [wahl.art, wahl.werkzeug, wahl.ort]
  );
  const kameras = useMemo(
    () => kamerasFuer(wahl),
    [wahl.art, wahl.werkzeug, wahl.stellung, wahl.quelle, wahl.fesseln, wahl.ort]
  );
  const quellen = useMemo(() => quellenFuer(wahl), [wahl.ort]);
  const positionen = useMemo(() => positionenFuer(wahl), [wahl.stellung, wahl.kamera]);
  const neben = useMemo(() => nebenFuer(wahl), [wahl.stellung, wahl.fesseln]);
  const anschnitte = useMemo(() => anschnittFuer(), []);
  const blicke = useMemo(() => blickFuer(wahl), [wahl.aufnahme]);

  const tiefen = useMemo(() => {
    if (!wahl.art) return [];
    const art = ART[wahl.art];
    const liste = wahl.werkzeug ? art?.[wahl.werkzeug]?.tiefe : art?.tiefe;
    return liste ?? [];
  }, [wahl.art, wahl.werkzeug]);

  function setze(patch) {
    setWahl((alt) => ({ ...alt, ...patch }));
  }

  function waehleArt(id) {
    const neu = leereWahl();
    const probe = { ...neu, refs: wahl.refs, quelle: wahl.quelle, art: id || null };
    const ort = orteFuer(probe)[0] ?? null;
    const probe2 = { ...probe, ort };
    const pose = posesFuer(probe2)[0]?.id ?? null;
    setWahl({ ...probe2, stellung: pose, tiefe: startTiefe({ ...probe2, stellung: pose }) });
  }

  function waehleWerkzeug(id) {
    const probe = { ...wahl, werkzeug: id || null, ort: null, stellung: null, kamera: null, tiefe: null };
    const ort = orteFuer(probe)[0] ?? null;
    const probe2 = { ...probe, ort };
    const pose = posesFuer(probe2)[0]?.id ?? null;
    setWahl({ ...probe2, stellung: pose, tiefe: startTiefe({ ...probe2, stellung: pose }) });
  }

  function waehleOrt(id) {
    const probe = { ...wahl, ort: id || null, stellung: null, kamera: null, tiefe: null, fesseln: null };
    const erste = posesFuer(probe)[0]?.id ?? null;
    setWahl({ ...probe, stellung: erste, tiefe: startTiefe({ ...probe, stellung: erste }) });
  }

  function waehleStellung(id) {
    const probe = { ...wahl, stellung: id || null, kamera: null, neben: null };
    const erlaubt = kamerasFuer(probe);
    setWahl({ ...probe, kamera: erlaubt[0] ?? null, tiefe: startTiefe(probe) });
  }

  function waehleQuelle(v) {
    const probe = { ...wahl, quelle: Number(v), kamera: null };
    const erlaubt = kamerasFuer(probe);
    setWahl({ ...probe, kamera: erlaubt[0] ?? null });
  }

  function waehleAufnahme(v) {
    const heimlich = v && v !== "normal" && v !== "erwischt";
    setWahl((alt) => ({
      ...alt,
      aufnahme: v || null,
      ausdruck: v === "erwischt" ? alt.ausdruck : null,
      blick: v === "erwischt" ? alt.blick ?? "kamera" : heimlich && alt.blick === "kamera" ? null : alt.blick,
    }));
  }

  function waehleRefs(v) {
    const neu = v === "" ? null : Number(v);
    const probe = { ...wahl, refs: neu };
    if (wahl.art && aktionenFuer(probe).includes(wahl.art)) {
      setWahl(probe);
      return;
    }
    const frisch = leereWahl();
    setWahl({ ...frisch, refs: neu, quelle: wahl.quelle });
  }

  function bauen() {
    const p = buildPrompt(wahl);
    const n = buildNegative(wahl);
    if (onTake) onTake({ prompt: p, negative: n });
  }

  function nurNegativ() {
    const n = buildNegative(wahl);
    if (onTake) onTake({ prompt: "", negative: n });
  }

  function zuruecksetzen() {
    setWahl(leereWahl());
    if (onTake) onTake({ prompt: "", negative: "" });
  }

  const zeilen = useMemo(() => uebersicht(wahl), [wahl]);

  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-xl border border-neutral-200 bg-white">
        <button
          type="button"
          onClick={() => setOffen((o) => !o)}
          className="flex w-full items-center justify-between px-4 py-3 text-left"
        >
          <span className="text-sm font-medium text-neutral-900">Baukasten</span>
          <ChevronDown
            size={18}
            className={`text-neutral-500 ${offen ? "rotate-180" : ""}`}
          />
        </button>

        {offen && (
          <div className="flex flex-col gap-3 border-t border-neutral-200 p-4">
            <Feld k="art">
              <Auswahl wert={wahl.art ?? ""} platzhalter="Handlung wählen"
                optionen={aktionen.map((id) => ({ wert: id, text: ART[id]?.label ?? id }))}
                bei={waehleArt} />
            </Feld>

            {werkzeuge && (
              <Feld k="werkzeug">
                <Auswahl wert={wahl.werkzeug ?? ""} platzhalter="Womit"
                  optionen={werkzeuge.map((id) => ({ wert: id, text: ART[wahl.art]?.[id]?.label ?? id }))}
                  bei={waehleWerkzeug} />
              </Feld>
            )}

            <Feld k="ort">
              <Auswahl wert={wahl.ort ?? ""} platzhalter="Ort wählen"
                optionen={orte.map((o) => ({ wert: o, text: o }))}
                bei={waehleOrt} />
            </Feld>

            <Feld k="stellung">
              {stellungen.length > 0 ? (
                <Auswahl wert={wahl.stellung ?? ""} platzhalter="Haltung"
                  optionen={stellungen.map((p) => ({ wert: p.id, text: p.label }))}
                  bei={waehleStellung} />
              ) : (
                <p className="rounded-lg border border-dashed border-neutral-300 px-3 py-2 text-sm text-neutral-500">
                  An dieser Position gibt es für diese Handlung keine Haltung.
                </p>
              )}
            </Feld>

            {tiefen.length > 0 && (
              <Feld k="tiefe">
                <Auswahl wert={wahl.tiefe ?? ""} platzhalter="Wie tief"
                  optionen={tiefen.map((t, i) => ({ wert: String(i), text: t[0] }))}
                  bei={(v) => setze({ tiefe: v === "" ? null : Number(v) })} />
              </Feld>
            )}

            <Feld k="kleidung">
              <Auswahl wert={wahl.kleidung ?? ""} platzhalter="nackt"
                optionen={kleidungFuer().map((k) => ({ wert: k, text: k }))}
                bei={(v) => setze({ kleidung: v || null })} />
            </Feld>

            <Feld k="fesseln">
              <Auswahl wert={wahl.fesseln ?? ""} platzhalter="nichts gefesselt"
                optionen={fesselnFuer(wahl).map((f) => ({ wert: f, text: f }))}
                bei={(v) => setze({ fesseln: v || null, kamera: null })} />
            </Feld>

            <Feld k="fluessig">
              <Auswahl wert={wahl.fluessig ?? ""} platzhalter="nichts"
                optionen={fluessigFuer(wahl).map((f) => ({ wert: f, text: f }))}
                bei={(v) => setze({ fluessig: v || null, menge: v && v !== "kein" ? wahl.menge ?? "wenig" : null })} />
            </Feld>

            {wahl.fluessig && wahl.fluessig !== "kein" && (
              <Feld k="menge">
                <Auswahl wert={wahl.menge ?? "wenig"} platzhalter="wenig"
                  optionen={MENGE.map((m) => ({ wert: m, text: m }))}
                  bei={(v) => setze({ menge: v || null })} />
              </Feld>
            )}

            <Feld k="quelle">
              <Auswahl wert={String(wahl.quelle ?? 0)} platzhalter="du filmst"
                optionen={quellen.map((i) => ({ wert: String(i), text: QUELLEN[i] }))}
                bei={waehleQuelle} />
            </Feld>

            <Feld k="kamera">
              {kameras.length > 0 ? (
                <Auswahl wert={wahl.kamera ?? ""} platzhalter="Kamerawinkel"
                  optionen={kameras.map((id) => ({ wert: id, text: CAMS[id]?.label ?? id }))}
                  bei={(v) => setze({ kamera: v || null, position: null })} />
              ) : (
                <p className="rounded-lg border border-dashed border-neutral-300 px-3 py-2 text-sm text-neutral-500">
                  Für diese Kombination gibt es keinen Winkel. Wechsle die Quelle, die Haltung oder die Fesselung.
                </p>
              )}
            </Feld>

            <Feld k="anschnitt">
              <Auswahl wert={wahl.anschnitt ?? ""} platzhalter="ganzer Körper"
                optionen={anschnitte.map((a) => ({ wert: a.id, text: a.label }))}
                bei={(v) => setze({ anschnitt: v || null })} />
            </Feld>

            <Feld k="aufnahme">
              <Auswahl wert={wahl.aufnahme ?? ""} platzhalter="normal"
                optionen={AUFNAHME.map((a) => ({ wert: a, text: a }))}
                bei={waehleAufnahme} />
            </Feld>

            <Feld k="blick">
              <Auswahl wert={wahl.blick ?? ""} platzhalter="kein fester Blick"
                optionen={blicke.map((b) => ({ wert: b.id, text: b.label }))}
                bei={(v) => setze({ blick: v || null })} />
            </Feld>

            {wahl.aufnahme === "erwischt" && (
              <Feld k="ausdruck">
                <Auswahl wert={wahl.ausdruck ?? ""} platzhalter="Ausdruck"
                  optionen={AUSDRUCK.map((a) => ({ wert: a, text: a }))}
                  bei={(v) => setze({ ausdruck: v || null })} />
              </Feld>
            )}

            {positionen.length > 0 && (
              <Feld k="position">
                <Auswahl wert={wahl.position ?? ""} platzhalter="Position"
                  optionen={positionen.map((p) => ({ wert: p, text: p }))}
                  bei={(v) => setze({ position: v || null })} />
              </Feld>
            )}

            <Feld k="neben">
              <Auswahl wert={wahl.neben ?? ""} platzhalter="Hand frei"
                optionen={neben.map((n) => ({ wert: n, text: n }))}
                bei={(v) => setze({ neben: v || null })} />
            </Feld>

            <Feld k="refs">
              <Auswahl wert={wahl.refs ?? ""} platzhalter="Wer ist im Bild"
                optionen={REFS.map((r, i) => ({ wert: String(i), text: r }))}
                bei={waehleRefs} />
            </Feld>

            <Feld k="look">
              <Auswahl wert={wahl.look ?? ""} platzhalter="Handy, vorhandenes Licht"
                optionen={LOOKS.map((l) => ({ wert: l, text: l }))}
                bei={(v) => setze({ look: v || null })} />
            </Feld>

            <Feld k="focus">
              <Auswahl wert={wahl.focus ?? ""} platzhalter="Kontakt und Gesicht"
                optionen={schaerfeFuer().map((s) => ({ wert: s, text: s }))}
                bei={(v) => setze({ focus: v || null })} />
            </Feld>

            <Feld k="zusatz">
              <input
                value={wahl.zusatz ?? ""}
                onChange={(e) => setze({ zusatz: e.target.value })}
                placeholder="z. B. Schweiß auf der Haut"
                className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900"
              />
            </Feld>

            <p className="text-xs text-neutral-500">
              {kurz(zeilen, 160) || "Noch nichts gewählt."}
            </p>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={bauen}
          className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-3 py-2 text-sm text-white hover:bg-violet-500">
          <Wand2 size={16} /> Prompt bauen
        </button>
        <button type="button" onClick={nurNegativ}
          className="rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-800 hover:bg-neutral-100">
          Nur Negativ
        </button>
        <button type="button" onClick={zuruecksetzen}
          className="inline-flex items-center gap-2 rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-600 hover:bg-neutral-100">
          <RotateCcw size={16} /> Zurücksetzen
        </button>
        {onClose && (
          <button type="button" onClick={onClose}
            className="ml-auto text-sm text-neutral-500 hover:text-neutral-800">
            schließen
          </button>
        )}
      </div>
    </div>
  );
}

function Feld({ k, children }) {
  const block = BLOECKE.find((b) => b.key === k);
  if (!block) return null;
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs font-medium text-neutral-800">
        {block.nr}. {block.label}
      </span>
      {children}
      <span className="text-[11px] leading-snug text-neutral-500">{block.hilfe}</span>
    </div>
  );
}

function Auswahl({ wert, platzhalter, optionen, bei }) {
  return (
    <select
      value={wert}
      onChange={(e) => bei(e.target.value)}
      className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900"
    >
      <option value="">{platzhalter}</option>
      {optionen.map((o) => (
        <option key={o.wert} value={o.wert}>
          {o.text}
        </option>
      ))}
    </select>
  );
}
