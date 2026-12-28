// src/components/scene/PromptBaukasten.jsx
import { useEffect, useMemo, useState } from "react";
import { ChevronDown, ClipboardCopy, RotateCcw, Wand2 } from "lucide-react";

import {
  ART, BLOECKE, QUELLEN,
  aktionenFuer, anschnittFuer, aufnahmeFuer, bereinige, bildFuer, buildNegative,
  buildPrompt, fesselnFuer, fluessigFuer, gesichtFuer, haendeFuer, kamerasFuer,
  quellenFuer,
  kleidungFuer, leereWahl, lookFuer, orteFuer, posesFuer, tiefeFuer,
  uebersicht, werkzeugeFuer, winkelFuer,
} from "@/lib/promptBaukasten";

const SPEICHER = "baukasten_wahl_v36";

const KAMERA_TEXT = {
  pov: {
    kurz: "aus der Hand, nach vorn",
    so: "Du hältst vor deinem Gesicht und siehst gerade auf sie zu. Ihr Gesicht groß, dein Körper nur unten am Rand, dein Kopf bleibt draußen.",
  },
  pov_bauch: {
    kurz: "aus der Hand, von oben herab",
    so: "Du hältst über ihr und siehst von oben auf sie herab. Ihr Gesicht oben im Bild, nach oben gekippt, Blick zu dir. Was gerade passiert, direkt darunter. Dein Körper dunkel am unteren Rand.",
  },
  macro: {
    kurz: "ganz nah, nur die Stelle",
    so: "Nur die Stelle und eine Handbreit Haut drumherum. Keine Gesichter, keine Körper.",
  },
  cam_third: {
    kurz: "jemand filmt, von der Seite",
    so: "Von der Seite auf Augenhöhe, leicht schief, wie schnell mitgefilmt. Beide im Bild, nichts gestellt.",
  },
  fern: {
    kurz: "Handy steht, frontal versetzt",
    so: "Handy steht irgendwo angelehnt, niemand hält es. Ganze Szene, beide vollständig im Bild.",
  },
};

const KAMERA_FUENF = {
  pov: "pov",
  pov_arm: "pov",
  pov_nah: "pov",
  pov_bauch: "pov_bauch",
  pov_ruecken: "pov_bauch",
  pov_senkrecht: "pov_bauch",
  pov_zwischen: "pov_bauch",
  pov_ueber: "pov_bauch",
  pov_tief: "pov_bauch",
  pov_low: "pov_bauch",
  pov_knie: "pov_bauch",
  pov_seitlich: "pov_bauch",
  pov_hinten: "pov_bauch",
  pov_zurueck: "pov_bauch",
  macro: "macro",
  cam_third: "cam_third",
  cam_third_tief: "cam_third",
  cam_third_hoch: "cam_third",
  cam_rueck: "cam_third",
  vorn: "cam_third",
  seitlich: "cam_third",
  vorn_tief: "cam_third",
  vorn_hoch: "cam_third",
  rueck: "cam_third",
  fern: "fern",
  fern_seitlich: "fern",
};

const MOTIV = {
  oral: "schaft",
  hand: "schaft",
  brueste: "schaft",
  schenkel: "schaft",
  lecken: "zunge",
  anal_ihr: "zunge",
  fingern: "finger",
  dildo: "toy",
  solo: "toy",
};

const GRAU = "#a3a3a3";
const DUNKEL = "#525252";
const TINTE = "#171717";
const BLASS = "#e0e0e0";

// Schaubild Kamera: Rahmen ist das Foto, heller Balken die Person, dunkler
// Balken du, kleines Rechteck das Handy, gestrichelter Pfeil die Blickrichtung.
function KameraBild({ id, motiv }) {
  const rahmen = (
    <rect x="4" y="4" width="92" height="132" rx="3" fill="#f5f5f5" stroke="#d4d4d4" />
  );

  if (id === "pov") {
    return (
      <svg viewBox="0 0 100 140" className="h-24 w-full">
        {rahmen}
        <ellipse cx="50" cy="58" rx="16" ry="19" fill={GRAU} />
        <rect x="26" y="78" width="48" height="42" rx="14" fill={GRAU} />
        <rect x="4" y="122" width="92" height="14" fill={DUNKEL} />
        <rect x="44" y="112" width="12" height="20" rx="2" fill={TINTE} />
        <line x1="50" y1="110" x2="50" y2="46" stroke={TINTE} strokeWidth="1.5" strokeDasharray="4 3" />
        <path d="M50 40 l4 8 h-8 z" fill={TINTE} />
      </svg>
    );
  }

  if (id === "pov_bauch") {
    let zusatz = null;
    if (motiv === "schaft") {
      zusatz = (
        <>
          <line x1="4" y1="74" x2="44" y2="66" stroke={DUNKEL} strokeWidth="4" />
          <circle cx="43" cy="66" r="5" fill="none" stroke={DUNKEL} strokeWidth="2" />
        </>
      );
    } else if (motiv === "zunge") {
      zusatz = (
        <>
          <circle cx="50" cy="78" r="7" fill={DUNKEL} />
          <line x1="50" y1="72" x2="50" y2="66" stroke={GRAU} strokeWidth="3" />
        </>
      );
    } else if (motiv === "finger") {
      zusatz = (
        <>
          <line x1="42" y1="88" x2="49" y2="68" stroke={DUNKEL} strokeWidth="3" />
          <line x1="47" y1="88" x2="51" y2="68" stroke={DUNKEL} strokeWidth="3" />
        </>
      );
    } else if (motiv === "toy") {
      zusatz = (
        <>
          <line x1="50" y1="96" x2="50" y2="72" stroke={DUNKEL} strokeWidth="5" />
          <circle cx="50" cy="70" r="4" fill={DUNKEL} />
        </>
      );
    }

    return (
      <svg viewBox="0 0 100 140" className="h-24 w-full">
        {rahmen}
        <rect x="44" y="0" width="12" height="12" rx="2" fill={TINTE} />
        <line x1="50" y1="14" x2="50" y2="44" stroke={TINTE} strokeWidth="1.5" strokeDasharray="4 3" />
        <path d="M50 50 l4 -8 h-8 z" fill={TINTE} />
        <ellipse cx="50" cy="26" rx="15" ry="17" fill={GRAU} transform="rotate(-14 50 26)" />
        <rect x="33" y="44" width="34" height="46" rx="12" fill={GRAU} />
        <rect x="30" y="118" width="40" height="18" rx="9" fill={DUNKEL} />
        <circle cx="50" cy="66" r="5" fill={DUNKEL} />
        {zusatz}
      </svg>
    );
  }

  if (id === "macro") {
    return (
      <svg viewBox="0 0 100 140" className="h-24 w-full">
        {rahmen}
        <rect x="44" y="0" width="12" height="12" rx="2" fill={TINTE} />
        <circle cx="50" cy="74" r="32" fill="#e8e8e8" stroke={GRAU} />
        <circle cx="50" cy="74" r="13" fill="none" stroke={DUNKEL} strokeWidth="2" />
        <line x1="18" y1="58" x2="40" y2="68" stroke={DUNKEL} strokeWidth="4" />
        <line x1="82" y1="90" x2="60" y2="80" stroke={DUNKEL} strokeWidth="4" />
      </svg>
    );
  }

  if (id === "cam_third") {
    return (
      <svg viewBox="0 0 100 140" className="h-24 w-full">
        {rahmen}
        <rect x="1" y="56" width="9" height="17" rx="2" fill={TINTE} />
        <line x1="12" y1="64" x2="28" y2="64" stroke={TINTE} strokeWidth="1.5" strokeDasharray="4 3" />
        <path d="M33 64 l-8 4 v-8 z" fill={TINTE} />
        <ellipse cx="44" cy="54" rx="14" ry="17" fill={GRAU} />
        <rect x="30" y="72" width="28" height="48" rx="12" fill={GRAU} />
        <ellipse cx="70" cy="52" rx="13" ry="16" fill={DUNKEL} />
        <rect x="57" y="70" width="26" height="48" rx="12" fill={DUNKEL} />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 100 140" className="h-24 w-full">
      {rahmen}
      <rect x="4" y="52" width="9" height="15" rx="2" fill={TINTE} />
      <line x1="6" y1="67" x2="12" y2="82" stroke={TINTE} strokeWidth="1.5" />
      <line x1="11" y1="67" x2="6" y2="82" stroke={TINTE} strokeWidth="1.5" />
      <line x1="14" y1="59" x2="40" y2="32" stroke={TINTE} strokeWidth="1" strokeDasharray="4 3" />
      <line x1="14" y1="61" x2="40" y2="106" stroke={TINTE} strokeWidth="1" strokeDasharray="4 3" />
      <line x1="4" y1="122" x2="92" y2="122" stroke="#d4d4d4" />
      <ellipse cx="56" cy="64" rx="8" ry="10" fill={GRAU} />
      <rect x="49" y="76" width="14" height="34" rx="7" fill={GRAU} />
      <ellipse cx="74" cy="62" rx="7" ry="9" fill={DUNKEL} />
      <rect x="67" y="73" width="13" height="34" rx="6" fill={DUNKEL} />
    </svg>
  );
}

// Schaubild Ausschnitt: blasse Figur, gestrichelter Rahmen zeigt, was drin
// bleibt. Alles außerhalb bleibt blass.
function SchnittBild({ id }) {
  const rahmen = {
    auto: { x: 6, y: 6, w: 88, h: 128 },
    ganz: { x: 8, y: 6, w: 84, h: 128 },
    oberkoerper: { x: 8, y: 8, w: 84, h: 74 },
    gesicht: { x: 22, y: 8, w: 56, h: 50 },
    kontakt: { x: 24, y: 52, w: 52, h: 40 },
  }[id] ?? { x: 6, y: 6, w: 88, h: 128 };

  const clip = `schnitt-${id}`;

  const figur = (farbe, kontaktFarbe) => (
    <>
      <ellipse cx="50" cy="34" rx="15" ry="18" fill={farbe} />
      <rect x="32" y="54" width="36" height="40" rx="12" fill={farbe} />
      <rect x="36" y="94" width="12" height="38" rx="6" fill={farbe} />
      <rect x="52" y="94" width="12" height="38" rx="6" fill={farbe} />
      <circle cx="50" cy="72" r="6" fill={kontaktFarbe} />
    </>
  );

  return (
    <svg viewBox="0 0 100 140" className="h-20 w-full">
      <defs>
        <clipPath id={clip}>
          <rect x={rahmen.x} y={rahmen.y} width={rahmen.w} height={rahmen.h} />
        </clipPath>
      </defs>
      <rect x="4" y="4" width="92" height="132" rx="3" fill="#f7f7f7" stroke="#e5e5e5" />
      {figur(BLASS, BLASS)}
      <g clipPath={`url(#${clip})`}>{figur(GRAU, DUNKEL)}</g>
      <rect
        x={rahmen.x}
        y={rahmen.y}
        width={rahmen.w}
        height={rahmen.h}
        fill="none"
        stroke={TINTE}
        strokeWidth="2"
        strokeDasharray={id === "auto" ? "5 4" : undefined}
      />
    </svg>
  );
}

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
              "rounded-full border px-3 transition",
              eng ? "py-1 text-xs" : "py-1.5 text-sm",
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
  let roh = null;
  try {
    roh = localStorage.getItem(SPEICHER);
  } catch {
    return leereWahl();
  }
  if (!roh) return leereWahl();
  try {
    return bereinige({ ...leereWahl(), ...JSON.parse(roh) });
  } catch {
    return leereWahl();
  }
}

// Felder stehen von oben nach unten in Abhängigkeitsrichtung. Jede Änderung
// räumt nur auf, was unter ihr liegt, nie etwas darüber.
export default function PromptBaukasten({ onTake, onClose }) {
  const [wahl, setWahl] = useState(leer);
  const [offen, setOffen] = useState(true);
  const [kopiert, setKopiert] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(SPEICHER, JSON.stringify(wahl));
    } catch {
      /* Speicher voll oder gesperrt */
    }
  }, [wahl]);

  const setze = (teil) => setWahl((alt) => ({ ...alt, ...teil }));

  const aktionen = useMemo(() => aktionenFuer(), []);
  const werkzeuge = useMemo(() => werkzeugeFuer(wahl), [wahl.art]);
  const posen = useMemo(() => posesFuer(wahl), [wahl.art, wahl.werkzeug]);
  const orte = useMemo(() => orteFuer(wahl), [wahl.art]);
  const fesseln = useMemo(() => fesselnFuer(wahl), [wahl.stellung]);
  const haende = useMemo(() => haendeFuer(wahl), [wahl.stellung, wahl.fesseln]);
  const quellen = useMemo(() => quellenFuer(wahl), [wahl.art, wahl.ort]);
  const winkel = useMemo(() => winkelFuer(), []);
  const kameras = useMemo(
    () => [...new Set(kamerasFuer(wahl).map((a) => KAMERA_FUENF[a] ?? a))],
    [wahl.art, wahl.werkzeug, wahl.stellung, wahl.quelle, wahl.fesseln]
  );
  const tiefen = useMemo(() => {
    const roh = tiefeFuer(wahl);
    const offenT = roh.filter((t) => !t.gesperrt);
    const akt = roh.find((t) => t.index === wahl.tiefe);
    return akt && akt.gesperrt ? [akt, ...offenT] : offenT;
  }, [wahl.art, wahl.werkzeug, wahl.kamera, wahl.tiefe]);
  const bilder = useMemo(() => bildFuer(wahl), [wahl.art, wahl.stellung, wahl.kamera]);
  const schnitte = useMemo(() => anschnittFuer(wahl), [wahl.kamera, wahl.bild]);
  const aufnahmen = useMemo(() => aufnahmeFuer(wahl), [wahl.art, wahl.kamera]);
  const gesichter = useMemo(() => gesichtFuer(wahl), [wahl.bild, wahl.kamera, wahl.aufnahme]);
  const kleidung = useMemo(() => kleidungFuer(), []);
  const fluessig = useMemo(() => fluessigFuer(wahl), [wahl.art, wahl.anschnitt, wahl.bild]);
  const lichter = useMemo(() => lookFuer(wahl), [wahl.art, wahl.ort, wahl.fluessigkeit]);

  const motiv = MOTIV[wahl.art] ?? null;

  const prompt = useMemo(() => buildPrompt(wahl), [wahl]);
  const negativ = useMemo(() => buildNegative(wahl), [wahl]);
  const fertig = Boolean(wahl.art && wahl.stellung && wahl.kamera);

  async function kopiere(text, was) {
    try {
      await navigator.clipboard.writeText(text);
      setKopiert(was);
      setTimeout(() => setKopiert(""), 1500);
    } catch {
      setKopiert("");
    }
  }

  const nach = {
    art: {
      werkzeug: null, ort: null, stellung: null, fesseln: null, haende: null, quelle: null,
      winkel: null, kamera: null, tiefe: null, bild: null, anschnitt: null, aufnahme: null,
      gesicht: null, fluessigkeit: null, licht: null,
    },
    werkzeug: {
      stellung: null, fesseln: null, haende: null, kamera: null, tiefe: null, bild: null,
      anschnitt: null, aufnahme: null, gesicht: null, fluessigkeit: null,
    },
    ort: {
      stellung: null, fesseln: null, haende: null, quelle: null, kamera: null, tiefe: null,
      bild: null, anschnitt: null, aufnahme: null, gesicht: null, fluessigkeit: null, licht: null,
    },
    stellung: {
      fesseln: null, haende: null, kamera: null, tiefe: null, bild: null, anschnitt: null,
      aufnahme: null, gesicht: null, fluessigkeit: null,
    },
    fesseln: { haende: null, kamera: null, tiefe: null, bild: null, anschnitt: null, aufnahme: null, gesicht: null },
    haende: { kamera: null, tiefe: null, bild: null, anschnitt: null, aufnahme: null, gesicht: null },
    quelle: { kamera: null, tiefe: null, bild: null, anschnitt: null, aufnahme: null, gesicht: null },
    winkel: { kamera: null, tiefe: null, bild: null, anschnitt: null, aufnahme: null, gesicht: null },
    kamera: { tiefe: null, bild: null, anschnitt: null, aufnahme: null, gesicht: null },
    tiefe: { bild: null, anschnitt: null, aufnahme: null, gesicht: null },
    bild: { anschnitt: null, aufnahme: null, gesicht: null, fluessigkeit: null },
    anschnitt: { fluessigkeit: null },
    aufnahme: { gesicht: null },
    fluessigkeit: { licht: null },
  };

  const waehle = (feld, wert) => setze({ [feld]: wert, ...(nach[feld] ?? {}) });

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
            <Chips
              wert={wahl.art}
              optionen={aktionen.map((id) => ({ wert: id, text: ART[id]?.label ?? id }))}
              bei={(v) => waehle("art", v)}
            />
          </Feld>

          {werkzeuge.length > 0 && (
            <Feld k="werkzeug">
              <Chips
                eng
                wert={wahl.werkzeug}
                optionen={werkzeuge.map((w) => ({ wert: w, text: ART[wahl.art]?.[w]?.label ?? w }))}
                bei={(v) => waehle("werkzeug", v)}
              />
            </Feld>
          )}

          {orte.length > 0 && (
            <Feld k="ort">
              <Chips
                eng
                wert={wahl.ort}
                optionen={orte.map((o) => ({ wert: o, text: o }))}
                bei={(v) => waehle("ort", v)}
              />
            </Feld>
          )}

          {posen.length > 0 && (
            <Feld k="stellung">
              <Chips
                wert={wahl.stellung}
                optionen={posen.map((p) => ({ wert: p.id, text: p.label }))}
                bei={(v) => waehle("stellung", v)}
              />
            </Feld>
          )}

          {fesseln.length > 1 && (
            <Feld k="fesseln">
              <Chips
                eng
                wert={wahl.fesseln ?? "keine"}
                optionen={fesseln.map((f) => ({ wert: f, text: f }))}
                bei={(v) => waehle("fesseln", v === "keine" ? null : v)}
              />
            </Feld>
          )}

          {haende.length > 0 && (
            <Feld k="haende">
              <Chips
                eng
                wert={wahl.haende}
                optionen={haende.map((h) => ({ wert: h, text: h }))}
                bei={(v) => waehle("haende", v)}
              />
            </Feld>
          )}

          {quellen.length > 1 && (
            <Feld k="quelle">
              <Chips
                eng
                wert={wahl.quelle}
                optionen={quellen.map((q) => ({ wert: q, text: QUELLEN[q] }))}
                bei={(v) => waehle("quelle", v)}
              />
            </Feld>
          )}

          {winkel.length > 1 && (
            <Feld k="winkel" hinweis="Passend lässt nur Winkel zu, aus denen man den Kontakt wirklich sieht.">
              <Chips
                eng
                wert={wahl.winkel ?? "passend"}
                optionen={winkel.map((w) => ({ wert: w.id, text: w.label }))}
                bei={(v) => waehle("winkel", v)}
              />
            </Feld>
          )}

          <Feld
            k="kamera"
            hinweis={
              kameras.length
                ? KAMERA_TEXT[wahl.kamera]?.so ?? "Wähle, wo das Handy ist."
                : "Für diese Kombination gibt es keinen Winkel. Wechsle Haltung, Hände oder Quelle."
            }
          >
            {kameras.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {kameras.map((id) => {
                  const aktiv = wahl.kamera === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => waehle("kamera", id)}
                      className={[
                        "flex flex-col overflow-hidden rounded-lg border text-left transition",
                        aktiv
                          ? "border-neutral-900 bg-neutral-50 ring-1 ring-neutral-900"
                          : "border-neutral-200 hover:border-neutral-400",
                      ].join(" ")}
                    >
                      <KameraBild id={id} motiv={motiv} />
                      <span className="px-1.5 pb-1 text-[11px] leading-tight text-neutral-700">
                        {KAMERA_TEXT[id]?.kurz ?? id}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </Feld>

          {tiefen.length > 0 && (
            <Feld k="tiefe">
              <Chips
                eng
                wert={wahl.tiefe}
                optionen={tiefen.map((t) => ({ wert: t.index, text: t.label }))}
                bei={(v) => waehle("tiefe", v)}
              />
            </Feld>
          )}

          {bilder.length > 0 && (
            <Feld k="bild">
              <Chips
                eng
                wert={wahl.bild}
                optionen={bilder.map((b) => ({ wert: b.id, text: b.label }))}
                bei={(v) => waehle("bild", v)}
              />
            </Feld>
          )}

          {schnitte.length > 1 && (
            <Feld k="anschnitt" hinweis="Gestrichelt heißt: so, wie das Bild es vorgibt.">
              <div className="grid grid-cols-3 gap-2">
                {[{ id: "", label: "wie das Bild" }].concat(schnitte).map((a) => {
                  const wert = a.id ?? "";
                  const aktiv = (wahl.anschnitt ?? "") === wert;
                  return (
                    <button
                      key={wert || "auto"}
                      type="button"
                      onClick={() => waehle("anschnitt", wert || null)}
                      className={[
                        "flex flex-col overflow-hidden rounded-lg border text-left transition",
                        aktiv
                          ? "border-neutral-900 bg-neutral-50 ring-1 ring-neutral-900"
                          : "border-neutral-200 hover:border-neutral-400",
                      ].join(" ")}
                    >
                      <SchnittBild id={wert || "auto"} />
                      <span className="px-1.5 pb-1 text-[11px] leading-tight text-neutral-700">
                        {a.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </Feld>
          )}

          {aufnahmen.length > 0 && (
            <Feld k="aufnahme">
              <Chips
                eng
                wert={wahl.aufnahme}
                optionen={aufnahmen.map((a) => ({ wert: a, text: a }))}
                bei={(v) => waehle("aufnahme", v)}
              />
            </Feld>
          )}

          {gesichter.length > 0 && (
            <Feld k="gesicht">
              <Chips
                eng
                wert={wahl.gesicht}
                optionen={gesichter.map((g) => ({ wert: g.id, text: g.label }))}
                bei={(v) => waehle("gesicht", v)}
              />
            </Feld>
          )}

          {kleidung.length > 0 && (
            <Feld k="kleidung">
              <Chips
                eng
                wert={wahl.kleidung}
                optionen={kleidung.map((k) => ({ wert: k, text: k }))}
                bei={(v) => waehle("kleidung", v)}
              />
            </Feld>
          )}

          {fluessig.length > 0 && (
            <Feld k="fluessigkeit">
              <Chips
                eng
                wert={wahl.fluessigkeit}
                optionen={fluessig.map((f) => ({ wert: f, text: f }))}
                bei={(v) => waehle("fluessigkeit", v)}
              />
            </Feld>
          )}

          {lichter.length > 0 && (
            <Feld k="licht">
              <Chips
                eng
                wert={wahl.licht}
                optionen={lichter.map((l) => ({ wert: l, text: l }))}
                bei={(v) => waehle("licht", v)}
              />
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
              onClick={() => kopiere(prompt, "prompt")}
              className="rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            >
              <ClipboardCopy className="mr-1 inline h-4 w-4" />
              {kopiert === "prompt" ? "kopiert" : "Prompt"}
            </button>
            <button
              type="button"
              onClick={() => kopiere(negativ, "negativ")}
              className="rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            >
              <ClipboardCopy className="mr-1 inline h-4 w-4" />
              {kopiert === "negativ" ? "kopiert" : "Negativ"}
            </button>
            <button
              type="button"
              onClick={() => setWahl(leereWahl())}
              className="rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            >
              <RotateCcw className="mr-1 inline h-4 w-4" />
              Zurücksetzen
            </button>
            {onClose && (
              <button
                type="button"
                onClick={() => onClose()}
                className="ml-auto rounded-lg px-3 py-2 text-sm text-neutral-500"
              >
                schließen
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}