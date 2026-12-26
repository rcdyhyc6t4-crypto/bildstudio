import { useEffect, useMemo, useState } from "react";
import { ChevronDown, Loader2, Sparkles, X } from "lucide-react";

import {
  ART, AUFNAHME, AUSDRUCK, BLOECKE, CAMS, FOCUS, LOOKS, MENGE, REFS,
  aktionenFuer, buildNegative, buildPrompt, fesselnFuer, fluessigFuer,
  kamerasFuer, kleidungFuer, kurz, leereWahl, orteFuer, positionenFuer,
  posesFuer, startTiefe, uebersicht, werkzeugeFuer,
} from "@/lib/promptBaukasten";
import * as serverFns from "@/lib/server-fns";

const SPEICHER = "baukasten_wahl_v12";

function sendeFunktion() {
  const namen = [
    "sendEdit", "sendeEdit", "editImage", "bildSenden",
    "sendeBild", "generiere", "generateImage",
  ];
  for (const n of namen) {
    if (typeof serverFns[n] === "function") return serverFns[n];
  }
  const treffer = Object.entries(serverFns).find(
    ([name, wert]) => typeof wert === "function" && /send|edit|bild|image/i.test(name)
  );
  return treffer ? treffer[1] : null;
}

function lade() {
  try {
    const roh = localStorage.getItem(SPEICHER);
    if (!roh) return leereWahl();
    return { ...leereWahl(), ...JSON.parse(roh) };
  } catch {
    return leereWahl();
  }
}

export default function PromptBaukasten() {
  const [wahl, setWahl] = useState(lade);
  const [offen, setOffen] = useState(true);
  const [raw, setRaw] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [negativ, setNegativ] = useState("");
  const [frau, setFrau] = useState("");
  const [mann, setMann] = useState("");
  const [busy, setBusy] = useState(false);
  const [fehler, setFehler] = useState("");
  const [ergebnis, setErgebnis] = useState(null);

  useEffect(() => {
    localStorage.setItem(SPEICHER, JSON.stringify(wahl));
  }, [wahl]);

  const aktionen = useMemo(() => aktionenFuer(wahl), [wahl.refs]);
  const werkzeuge = useMemo(() => werkzeugeFuer(wahl), [wahl.art]);
  const stellungen = useMemo(() => posesFuer(wahl), [wahl.art, wahl.werkzeug]);
  const kameras = useMemo(
    () => kamerasFuer(wahl),
    [wahl.art, wahl.werkzeug, wahl.stellung, wahl.quelle, wahl.fesseln]
  );
  const positionen = useMemo(
    () => positionenFuer(wahl),
    [wahl.stellung, wahl.kamera]
  );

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
    setWahl({ ...neu, refs: wahl.refs, quelle: wahl.quelle, art: id || null });
  }

  function waehleWerkzeug(id) {
    const probe = { ...wahl, werkzeug: id || null, stellung: null, kamera: null, tiefe: null };
    const erste = posesFuer(probe)[0]?.id ?? null;
    setWahl({
      ...probe,
      stellung: erste,
      tiefe: startTiefe({ ...probe, stellung: erste }),
    });
  }

  function waehleStellung(id) {
    const probe = { ...wahl, stellung: id || null, kamera: null };
    const erlaubt = kamerasFuer(probe);
    setWahl({
      ...probe,
      kamera: erlaubt[0] ?? null,
      tiefe: startTiefe(probe),
    });
  }

  function bauen() {
    setFehler("");
    setPrompt(buildPrompt(wahl));
    setNegativ(buildNegative(wahl));
  }

  async function senden() {
    if (!prompt.trim()) {
      setFehler("Es ist noch kein Prompt im Feld.");
      return;
    }
    const fn = sendeFunktion();
    if (!fn) {
      setFehler("In server-fns wurde keine Sendefunktion gefunden.");
      return;
    }
    setBusy(true);
    setFehler("");
    try {
      const res = await fn({
        data: { prompt, negativePrompt: negativ, frau, mann },
      });
      const bild =
        res?.bild ??
        res?.url ??
        res?.image ??
        (typeof res === "string" ? res : null);
      if (bild) setErgebnis(bild);
      else setFehler(res?.fehler || "Kein Bild zurückgekommen.");
    } catch (e) {
      setFehler(e?.message || "Senden fehlgeschlagen.");
    } finally {
      setBusy(false);
    }
  }

  const zeilen = useMemo(() => uebersicht(wahl), [wahl]);

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-xl border border-neutral-800 bg-neutral-900">
        <button
          type="button"
          onClick={() => setOffen((o) => !o)}
          className="flex w-full items-center justify-between px-4 py-3 text-left"
        >
          <span className="text-sm font-medium text-neutral-200">Baukasten</span>
          <ChevronDown
            size={18}
            className={offen ? "rotate-180 text-neutral-400" : "text-neutral-400"}
          />
        </button>

        {offen && (
          <div className="flex flex-col gap-3 border-t border-neutral-800 p-4">
            <Feld nr={BLOECKE[0].label} hilfe={BLOECKE[0].hilfe}>
              <Auswahl
                wert={wahl.art ?? ""}
                platzhalter="Handlung wählen"
                optionen={aktionen.map((id) => ({ wert: id, text: ART[id]?.label ?? id }))}
                bei={waehleArt}
              />
            </Feld>

            {werkzeuge && (
              <Feld nr={BLOECKE[1].label} hilfe={BLOECKE[1].hilfe}>
                <Auswahl
                  wert={wahl.werkzeug ?? ""}
                  platzhalter="Womit"
                  optionen={werkzeuge.map((id) => ({
                    wert: id,
                    text: ART[wahl.art]?.[id]?.label ?? id,
                  }))}
                  bei={waehleWerkzeug}
                />
              </Feld>
            )}

            {stellungen.length > 0 && (
              <Feld nr={BLOECKE[2].label} hilfe={BLOECKE[2].hilfe}>
                <Auswahl
                  wert={wahl.stellung ?? ""}
                  platzhalter="Stellung"
                  optionen={stellungen.map((p) => ({ wert: p.id, text: p.label }))}
                  bei={waehleStellung}
                />
              </Feld>
            )}

            {kameras.length > 0 && (
              <Feld nr={BLOECKE[3].label} hilfe={BLOECKE[3].hilfe}>
                <Auswahl
                  wert={wahl.kamera ?? ""}
                  platzhalter="Kamera"
                  optionen={kameras.map((id) => ({ wert: id, text: CAMS[id]?.label ?? id }))}
                  bei={(v) => setze({ kamera: v || null, position: null })}
                />
              </Feld>
            )}

            {tiefen.length > 0 && (
              <Feld nr={BLOECKE[4].label} hilfe={BLOECKE[4].hilfe}>
                <Auswahl
                  wert={wahl.tiefe ?? ""}
                  platzhalter="Tiefe"
                  optionen={tiefen.map((t, i) => ({ wert: String(i), text: t[0] }))}
                  bei={(v) => setze({ tiefe: v === "" ? null : Number(v) })}
                />
              </Feld>
            )}

            <Feld nr={BLOECKE[5].label} hilfe={BLOECKE[5].hilfe}>
              <Auswahl
                wert={wahl.ort ?? ""}
                platzhalter="Ort"
                optionen={orteFuer().map((o) => ({ wert: o, text: o }))}
                bei={(v) => setze({ ort: v || null })}
              />
            </Feld>

            <Feld nr={BLOECKE[6].label} hilfe={BLOECKE[6].hilfe}>
              <Auswahl
                wert={wahl.aufnahme ?? ""}
                platzhalter="normal"
                optionen={AUFNAHME.map((a) => ({ wert: a, text: a }))}
                bei={(v) =>
                  setze({
                    aufnahme: v || null,
                    ausdruck: v === "erwischt" ? wahl.ausdruck : null,
                  })
                }
              />
            </Feld>

            <Feld nr={BLOECKE[7].label} hilfe={BLOECKE[7].hilfe}>
              <Auswahl
                wert={wahl.kleidung ?? ""}
                platzhalter="nackt"
                optionen={kleidungFuer().map((k) => ({ wert: k, text: k }))}
                bei={(v) => setze({ kleidung: v || null })}
              />
            </Feld>

            <Feld nr={BLOECKE[8].label} hilfe={BLOECKE[8].hilfe}>
              <Auswahl
                wert={wahl.fesseln ?? ""}
                platzhalter="keine"
                optionen={fesselnFuer(wahl).map((f) => ({ wert: f, text: f }))}
                bei={(v) => setze({ fesseln: v || null, kamera: null })}
              />
            </Feld>

            <Feld nr={BLOECKE[9].label} hilfe={BLOECKE[9].hilfe}>
              <Auswahl
                wert={wahl.fluessig ?? ""}
                platzhalter="kein"
                optionen={fluessigFuer().map((f) => ({ wert: f, text: f }))}
                bei={(v) =>
                  setze({
                    fluessig: v || null,
                    menge: v && v !== "kein" ? wahl.menge ?? "wenig" : null,
                  })
                }
              />
            </Feld>

            {wahl.fluessig && wahl.fluessig !== "kein" && (
              <Feld nr={BLOECKE[10].label} hilfe={BLOECKE[10].hilfe}>
                <Auswahl
                  wert={wahl.menge ?? "wenig"}
                  platzhalter="wenig"
                  optionen={MENGE.map((m) => ({ wert: m, text: m }))}
                  bei={(v) => setze({ menge: v || null })}
                />
              </Feld>
            )}

            {wahl.aufnahme === "erwischt" && (
              <Feld nr={BLOECKE[11].label} hilfe={BLOECKE[11].hilfe}>
                <Auswahl
                  wert={wahl.ausdruck ?? ""}
                  platzhalter="Ausdruck"
                  optionen={AUSDRUCK.map((a) => ({ wert: a, text: a }))}
                  bei={(v) => setze({ ausdruck: v || null })}
                />
              </Feld>
            )}

            {positionen.length > 0 && (
              <Feld nr={BLOECKE[12].label} hilfe={BLOECKE[12].hilfe}>
                <Auswahl
                  wert={wahl.position ?? ""}
                  platzhalter="Position"
                  optionen={positionen.map((p) => ({ wert: p, text: p }))}
                  bei={(v) => setze({ position: v || null })}
                />
              </Feld>
            )}

            <Feld nr={BLOECKE[13].label} hilfe={BLOECKE[13].hilfe}>
              <Auswahl
                wert={wahl.refs ?? ""}
                platzhalter="Wer ist zu sehen"
                optionen={REFS.map((r, i) => ({ wert: String(i), text: r }))}
                bei={(v) =>
                  setze({
                    refs: v === "" ? null : Number(v),
                    art: null,
                    werkzeug: null,
                    stellung: null,
                    kamera: null,
                  })
                }
              />
            </Feld>

            <Feld nr={BLOECKE[14].label} hilfe={BLOECKE[14].hilfe}>
              <Auswahl
                wert={wahl.focus ?? ""}
                platzhalter="ganz"
                optionen={FOCUS.map((f) => ({ wert: f, text: f }))}
                bei={(v) => setze({ focus: v || null })}
              />
            </Feld>

            <Feld nr={BLOECKE[15].label} hilfe={BLOECKE[15].hilfe}>
              <Auswahl
                wert={wahl.look ?? ""}
                platzhalter="Licht"
                optionen={LOOKS.map((l) => ({ wert: l, text: l }))}
                bei={(v) => setze({ look: v || null })}
              />
            </Feld>

            <p className="text-xs text-neutral-500">
              {kurz(zeilen, 160) || "Noch nichts gewählt."}
            </p>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={bauen}
          className="inline-flex items-center gap-2 rounded-lg border border-neutral-700 px-3 py-2 text-sm text-neutral-200 hover:bg-neutral-800"
        >
          <Sparkles size={16} />
          Prompt bauen
        </button>

        <label className="flex items-center gap-2 text-xs text-neutral-400">
          <input
            type="checkbox"
            checked={raw}
            onChange={(e) => setRaw(e.target.checked)}
            className="accent-neutral-400"
          />
          RAW
        </label>
      </div>

      <label className="flex flex-col gap-1">
        <span className="text-xs text-neutral-400">Prompt</span>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          rows={8}
          className="w-full rounded-lg border border-neutral-800 bg-neutral-950 p-3 text-sm text-neutral-100"
        />
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-xs text-neutral-400">Negativ</span>
        <textarea
          value={negativ}
          onChange={(e) => setNegativ(e.target.value)}
          rows={4}
          className="w-full rounded-lg border border-neutral-800 bg-neutral-950 p-3 text-sm text-neutral-300"
        />
      </label>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1">
          <span className="text-xs text-neutral-400">Frau</span>
          <input
            value={frau}
            onChange={(e) => setFrau(e.target.value)}
            placeholder="Name oder Kurzbeschreibung"
            className="rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-neutral-100"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-xs text-neutral-400">Mann</span>
          <input
            value={mann}
            onChange={(e) => setMann(e.target.value)}
            placeholder="Name oder Kurzbeschreibung"
            className="rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-neutral-100"
          />
        </label>
      </div>

      {fehler && (
        <p className="rounded-lg border border-red-900 bg-red-950/50 px-3 py-2 text-sm text-red-300">
          {fehler}
        </p>
      )}

      <button
        type="button"
        onClick={senden}
        disabled={busy}
        className="inline-flex items-center justify-center gap-2 rounded-lg bg-neutral-100 px-4 py-2 text-sm font-medium text-neutral-900 disabled:opacity-60"
      >
        {busy ? <Loader2 size={16} className="animate-spin" /> : null}
        Senden
      </button>

      {ergebnis && (
        <div className="relative">
          <img src={ergebnis} alt="Ergebnis" className="w-full rounded-xl" />
          <button
            type="button"
            onClick={() => setErgebnis(null)}
            className="absolute right-2 top-2 rounded-full bg-black/60 p-1 text-white"
          >
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
}

function Feld({ nr, hilfe, children }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs text-neutral-400">{nr}</span>
      {children}
      <span className="text-[11px] text-neutral-500">{hilfe}</span>
    </div>
  );
}

function Auswahl({ wert, platzhalter, optionen, bei }) {
  return (
    <select
      value={wert}
      onChange={(e) => bei(e.target.value)}
      className="rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-neutral-100"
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