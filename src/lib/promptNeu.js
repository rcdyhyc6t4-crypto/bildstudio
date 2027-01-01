// src/components/scene/PromptBaukasten.jsx
// Baukasten in fester Schrittfolge. Wer spielt sind vier Icon-Schaltflächen.
// Haltungen liegen in Gruppen: erst die Gruppe, dann die Variante.
// Der Akt kommt ausschließlich aus der gewählten Haltung.

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Users,
  ArrowDownToLine,
  ArrowUpFromLine,
  User,
  MapPin,
  Camera,
  Sparkles,
  Layers,
  ToyBrick,
  Check,
  Copy,
  RefreshCw,
  AlertTriangle,
  Image as ImageIcon,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

import {
  ORTE,
  ortLabel,
  GRUPPEN,
  gruppenFuer,
  gruppeLabel,
  haltungenFuer,
  akteFuerPosition,
  kamerasFuer,
  toysFuer,
  tiefenFuer,
  GRENZE,
  NEG_MAX,
} from "@/lib/promptNeu.js";

import { baueAlles, pruefeWahl, fehltListe, istFertig } from "@/lib/promptPruefer.js";

const SPEICHER = "promptbaukasten:wahl";

const WER = [
  { id: "beide", label: "Wir beide", icon: Users },
  { id: "bei_mir", label: "Sie bei mir", icon: ArrowDownToLine },
  { id: "bei_ihr", label: "Ich bei ihr", icon: ArrowUpFromLine },
  { id: "allein", label: "Sie alleine", icon: User },
];

const SCHRITTE = [
  { id: 1, label: "Ort", icon: MapPin },
  { id: 2, label: "Wer spielt", icon: Users },
  { id: 3, label: "Haltung", icon: Layers },
  { id: 4, label: "Akt", icon: Sparkles },
  { id: 5, label: "Winkel", icon: Camera },
  { id: 6, label: "Zubehör", icon: ToyBrick },
  { id: 7, label: "Ergebnis", icon: Check },
];

const LEER = {
  ort: "",
  wer: "",
  gruppe: "",
  position: "",
  akt: "",
  kamera: "",
  toy: "",
  tiefe: "",
  haende: "",
  negativ: "",
  aspekt: "9:16",
  aufloesung: "4K",
  ref_ids: [],
  asset_ids: [],
};

function lade() {
  try {
    const roh = sessionStorage.getItem(SPEICHER);
    if (!roh) return { ...LEER };
    return { ...LEER, ...JSON.parse(roh) };
  } catch {
    return { ...LEER };
  }
}

/* --------------------------------------------------------------- Bausteine */

function Schritt({ nr, label, icon: Icon, aktiv, fertig, offen, klick }) {
  return (
    <button
      type="button"
      onClick={klick}
      disabled={!offen}
      className={[
        "flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition",
        aktiv
          ? "border-rose-400 bg-rose-500/15 text-rose-100"
          : fertig
            ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-100"
            : "border-white/10 bg-white/5 text-zinc-300",
        offen ? "hover:border-white/30" : "opacity-40",
      ].join(" ")}
    >
      <span className="grid h-5 w-5 place-items-center rounded-full bg-black/40 text-[11px]">{nr}</span>
      <Icon size={14} />
      <span>{label}</span>
      {fertig && <Check size={13} className="text-emerald-300" />}
    </button>
  );
}

function Feld({ titel, hinweis, children }) {
  return (
    <section className="space-y-3">
      <header className="space-y-1">
        <h3 className="text-sm font-semibold tracking-wide text-zinc-200">{titel}</h3>
        {hinweis && <p className="text-xs leading-relaxed text-zinc-500">{hinweis}</p>}
      </header>
      {children}
    </section>
  );
}

/* -------------------------------------------------------------- Hauptteil */

export default function PromptBaukasten({ onFertig }) {
  const [wahl, setWahl] = useState(lade);
  const [schritt, setSchritt] = useState(1);
  const [ergebnis, setErgebnis] = useState(null);
  const [kopiert, setKopiert] = useState("");
  const [refOffen, setRefOffen] = useState(false);

  useEffect(() => {
    try {
      sessionStorage.setItem(SPEICHER, JSON.stringify(wahl));
    } catch {
      /* Speicher voll, egal */
    }
  }, [wahl]);

  const setze = useCallback((teil) => {
    setWahl((alt) => ({ ...alt, ...teil }));
    setErgebnis(null);
  }, []);

  /* ---------------------------------------------------------------- Daten */

  const { data: sets = [] } = useQuery({
    queryKey: ["identitySets"],
    queryFn: () => base44.entities.IdentitySet.list("-created_date", 60),
  });

  const { data: assets = [] } = useQuery({
    queryKey: ["imageAssets"],
    queryFn: () => base44.entities.ImageAsset.list("-created_date", 60),
  });

  const gruppen = useMemo(() => (wahl.wer ? gruppenFuer(wahl.wer) : []), [wahl.wer]);
  const haltungen = useMemo(
    () => (wahl.gruppe ? haltungenFuer(wahl.gruppe, wahl.ort) : []),
    [wahl.gruppe, wahl.ort],
  );
  const akte = useMemo(() => akteFuerPosition(wahl.position), [wahl.position]);
  const kameras = useMemo(() => kamerasFuer(wahl.position, wahl.akt), [wahl.position, wahl.akt]);
  const toys = useMemo(() => toysFuer(wahl.position, wahl.akt), [wahl.position, wahl.akt]);
  const tiefen = useMemo(() => (wahl.toy ? tiefenFuer(wahl.toy) : []), [wahl.toy]);

  const pruefung = useMemo(() => pruefeWahl(wahl), [wahl]);
  const fehlt = useMemo(() => fehltListe(wahl), [wahl]);
  const fertig = istFertig(wahl);

  /* -------------------------------------------------------------- Auswahl */

  const waehleOrt = (ort) => {
    setWahl((alt) => ({
      ...alt,
      ort,
      gruppe: "",
      position: "",
      akt: "",
      kamera: "",
      toy: "",
      tiefe: "",
    }));
    setErgebnis(null);
    setSchritt(2);
  };

  const waehleWer = (wer) => {
    setWahl((alt) => ({ ...alt, wer, gruppe: "", position: "", akt: "", kamera: "" }));
    setErgebnis(null);
    setSchritt(3);
  };

  const waehleGruppe = (gruppe) => {
    setWahl((alt) => ({ ...alt, gruppe, position: "", akt: "", kamera: "" }));
    setErgebnis(null);
  };

  const waehleHaltung = (position) => {
    setWahl((alt) => ({ ...alt, position, akt: "", kamera: "" }));
    setErgebnis(null);
    setSchritt(4);
  };

  const waehleAkt = (akt) => {
    setWahl((alt) => ({ ...alt, akt, kamera: "", toy: "", tiefe: "" }));
    setErgebnis(null);
    setSchritt(5);
  };

  const waehleKamera = (kamera) => {
    setWahl((alt) => ({ ...alt, kamera }));
    setErgebnis(null);
    setSchritt(6);
  };

  const waehleToy = (toy) => {
    setWahl((alt) => ({ ...alt, toy, tiefe: "" }));
    setErgebnis(null);
  };

  const schalteRef = (feld, id) => {
    setWahl((alt) => {
      const drin = alt[feld].includes(id);
      const naechste = drin ? alt[feld].filter((x) => x !== id) : [...alt[feld], id].slice(-3);
      return { ...alt, [feld]: naechste };
    });
    setErgebnis(null);
  };

  const baue = () => {
    const r = baueAlles(wahl);
    setErgebnis(r);
    setSchritt(7);
    if (r.prompt && onFertig) onFertig(r);
  };

  const kopiere = async (was, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setKopiert(was);
      setTimeout(() => setKopiert(""), 1600);
    } catch {
      setKopiert("");
    }
  };

  const zuruecksetzen = () => {
    setWahl({ ...LEER });
    setErgebnis(null);
    setSchritt(1);
  };

  /* ------------------------------------------------------------------ Bild */

  return (
    <div className="space-y-5 rounded-xl border border-white/10 bg-zinc-950/60 p-4 text-zinc-100">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold">Prompt-Baukasten</h2>
          <p className="text-xs text-zinc-500">
            Die Haltung führt. Der Akt kommt nur aus der Haltung, der Ort ist ein harter Filter.
          </p>
        </div>
        <button
          type="button"
          onClick={zuruecksetzen}
          className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-zinc-300 hover:border-white/30"
        >
          <RefreshCw size={13} /> Zurücksetzen
        </button>
      </header>

      <nav className="flex flex-wrap gap-2">
        {SCHRITTE.map((s) => (
          <Schritt
            key={s.id}
            nr={s.id}
            label={s.label}
            icon={s.icon}
            aktiv={schritt === s.id}
            fertig={
              (s.id === 1 && !!wahl.ort) ||
              (s.id === 2 && !!wahl.wer) ||
              (s.id === 3 && !!wahl.position) ||
              (s.id === 4 && !!wahl.akt) ||
              (s.id === 5 && !!wahl.kamera)
            }
            offen={s.id === 1 || !fehlt.some((f) => SCHRITTE.findIndex((x) => x.id === s.id) > SCHRITTE.findIndex((x) => x.id === schritt))}
            klick={() => setSchritt(s.id)}
          />
        ))}
      </nav>

      {fehlt.length > 0 && (
        <div className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
          <AlertTriangle size={14} className="mt-0.5 shrink-0" />
          <span>Noch offen: {fehlt.map((f) => f.text).join(", ")}</span>
        </div>
      )}

      {/* 1 Ort */}
      {schritt === 1 && (
        <Feld titel="Ort" hinweis="Der Ort filtert die Haltungen. Was hier nicht geht, wird gar nicht erst angeboten.">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {ORTE.map((ort) => (
              <button
                key={ort}
                type="button"
                onClick={() => waehleOrt(ort)}
                className={[
                  "rounded-lg border px-3 py-3 text-sm",
                  wahl.ort === ort
                    ? "border-rose-400 bg-rose-500/15 text-rose-100"
                    : "border-white/10 bg-white/5 text-zinc-300 hover:border-white/30",
                ].join(" ")}
              >
                {ortLabel(ort)}
              </button>
            ))}
          </div>
        </Feld>
      )}

      {/* 2 Wer spielt */}
      {schritt === 2 && (
        <Feld titel="Wer spielt" hinweis="Vier Möglichkeiten. Die Auswahl bestimmt, welche Gruppen und Akte überhaupt erscheinen.">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {WER.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => waehleWer(id)}
                className={[
                  "flex flex-col items-center gap-2 rounded-xl border px-3 py-5 text-xs",
                  wahl.wer === id
                    ? "border-rose-400 bg-rose-500/15 text-rose-100"
                    : "border-white/10 bg-white/5 text-zinc-300 hover:border-white/30",
                ].join(" ")}
              >
                <Icon size={22} />
                <span className="text-center leading-tight">{label}</span>
              </button>
            ))}
          </div>
        </Feld>
      )}

      {/* 3 Haltung */}
      {schritt === 3 && (
        <Feld titel="Haltung" hinweis="Erst die Gruppe, dann die Variante. Missionar und Doggy liegen bei „Wir beide“, was sie ihm tut bei „Sie bei mir“, was er ihr tut bei „Ich bei ihr“.">
          {!gruppen.length && <p className="text-xs text-zinc-500">Keine Gruppe für diese Auswahl.</p>}

          {!!gruppen.length && (
            <div className="flex flex-wrap gap-2">
              {gruppen.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => waehleGruppe(g)}
                  className={[
                    "rounded-lg border px-3 py-2 text-xs",
                    wahl.gruppe === g
                      ? "border-rose-400 bg-rose-500/15 text-rose-100"
                      : "border-white/10 bg-white/5 text-zinc-300 hover:border-white/30",
                  ].join(" ")}
                >
                  {gruppeLabel(g)}
                </button>
              ))}
            </div>
          )}

          {!!wahl.gruppe && !haltungen.length && (
            <p className="text-xs text-zinc-500">Diese Gruppe geht am gewählten Ort nicht.</p>
          )}

          {!!haltungen.length && (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {haltungen.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => waehleHaltung(h.id)}
                  className={[
                    "rounded-lg border px-3 py-3 text-left text-xs",
                    wahl.position === h.id
                      ? "border-rose-400 bg-rose-500/15 text-rose-100"
                      : "border-white/10 bg-white/5 text-zinc-300 hover:border-white/30",
                  ].join(" ")}
                >
                  {h.label}
                </button>
              ))}
            </div>
          )}
        </Feld>
      )}

      {/* 4 Akt */}
      {schritt === 4 && (
        <Feld titel="Akt" hinweis="Nur was diese Haltung anatomisch hergibt. Ein Aufsitzen erscheint bei Missionar nicht.">
          {!akte.length && <p className="text-xs text-zinc-500">Kein Akt hinterlegt.</p>}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {akte.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => waehleAkt(a.id)}
                className={[
                  "rounded-lg border px-3 py-3 text-left text-xs",
                  wahl.akt === a.id
                    ? "border-rose-400 bg-rose-500/15 text-rose-100"
                    : "border-white/10 bg-white/5 text-zinc-300 hover:border-white/30",
                ].join(" ")}
              >
                {a.label}
              </button>
            ))}
          </div>
        </Feld>
      )}

      {/* 5 Winkel */}
      {schritt === 5 && (
        <Feld titel="Winkel" hinweis="Nur Winkel, die den Akt zeigen. Der Anker der Tiefe wird passend gesetzt.">
          {!kameras.length && <p className="text-xs text-zinc-500">Kein Winkel hinterlegt.</p>}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {kameras.map((k) => (
              <button
                key={k.id}
                type="button"
                onClick={() => waehleKamera(k.id)}
                className={[
                  "rounded-lg border px-3 py-2 text-left text-xs",
                  wahl.kamera === k.id
                    ? "border-rose-400 bg-rose-500/15 text-rose-100"
                    : "border-white/10 bg-white/5 text-zinc-300 hover:border-white/30",
                ].join(" ")}
              >
                {k.label}
              </button>
            ))}
          </div>
        </Feld>
      )}

      {/* 6 Zubehör */}
      {schritt === 6 && (
        <Feld titel="Zubehör und Feinschliff" hinweis="Toys nur, wo sie an dieser Haltung gehen. Tiefe folgt dem gewählten Toy.">
          <div className="space-y-3">
            <label className="block text-xs text-zinc-400">
              Toy
              <select
                value={wahl.toy}
                onChange={(e) => waehleToy(e.target.value)}
                disabled={!toys.length}
                className="mt-1 w-full rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-sm text-zinc-100 disabled:opacity-40"
              >
                <option value="">{toys.length ? "kein Toy" : "hier nicht möglich"}</option>
                {toys.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </label>

            {!!tiefen.length && (
              <label className="block text-xs text-zinc-400">
                Tiefe
                <select
                  value={wahl.tiefe}
                  onChange={(e) => setze({ tiefe: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-sm text-zinc-100"
                >
                  <option value="">Standard</option>
                  {tiefen.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <label className="block text-xs text-zinc-400">
              Eigene Ausschlüsse
              <textarea
                value={wahl.negativ}
                onChange={(e) => setze({ negativ: e.target.value })}
                rows={3}
                placeholder="z.B. keine Handschuhe, kein Schmuck"
                className="mt-1 w-full rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-sm text-zinc-100"
              />
            </label>

            <div className="grid grid-cols-2 gap-2">
              <label className="block text-xs text-zinc-400">
                Seitenverhältnis
                <select
                  value={wahl.aspekt}
                  onChange={(e) => setze({ aspekt: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-sm text-zinc-100"
                >
                  <option value="9:16">9:16</option>
                  <option value="16:9">16:9</option>
                  <option value="4:3">4:3</option>
                </select>
              </label>
              <label className="block text-xs text-zinc-400">
                Auflösung
                <select
                  value={wahl.aufloesung}
                  onChange={(e) => setze({ aufloesung: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-sm text-zinc-100"
                >
                  <option value="4K">4K</option>
                  <option value="2K">2K</option>
                </select>
              </label>
            </div>

            <button
              type="button"
              onClick={() => setRefOffen((o) => !o)}
              className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-zinc-300 hover:border-white/30"
            >
              <ImageIcon size={13} /> Referenzen ({wahl.ref_ids.length + wahl.asset_ids.length}/3)
            </button>

            {refOffen && (
              <div className="space-y-3 rounded-lg border border-white/10 bg-black/30 p-3">
                <div>
                  <p className="mb-2 text-xs text-zinc-400">Personen</p>
                  <div className="flex flex-wrap gap-2">
                    {sets.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => schalteRef("ref_ids", s.id)}
                        className={[
                          "rounded border px-2 py-1 text-[11px]",
                          wahl.ref_ids.includes(s.id)
                            ? "border-rose-400 bg-rose-500/15 text-rose-100"
                            : "border-white/10 text-zinc-400",
                        ].join(" ")}
                      >
                        {s.name ?? s.titel ?? s.id}
                      </button>
                    ))}
                    {!sets.length && <span className="text-[11px] text-zinc-600">keine Sätze</span>}
                  </div>
                </div>
                <div>
                  <p className="mb-2 text-xs text-zinc-400">Bilder</p>
                  <div className="flex flex-wrap gap-2">
                    {assets.slice(0, 24).map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => schalteRef("asset_ids", a.id)}
                        className={[
                          "h-14 w-14 overflow-hidden rounded border",
                          wahl.asset_ids.includes(a.id) ? "border-rose-400" : "border-white/10",
                        ].join(" ")}
                      >
                        {a.url || a.bild_url ? (
                          <img src={a.url ?? a.bild_url} alt="" className="h-full w-full object-cover" />
                        ) : null}
                      </button>
                    ))}
                    {!assets.length && <span className="text-[11px] text-zinc-600">keine Bilder</span>}
                  </div>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={baue}
              disabled={!fertig}
              className="w-full rounded-lg bg-rose-500 px-4 py-3 text-sm font-semibold text-white disabled:opacity-40"
            >
              Prompt bauen
            </button>
          </div>
        </Feld>
      )}

      {/* 7 Ergebnis */}
      {schritt === 7 && (
        <Feld titel="Ergebnis" hinweis="Der Prompt steht in der Reihenfolge Auftrag, Subjekt, Haltung, Akt, Körper, Umgebung, Licht, Kamera, Rahmen, Gesicht, Hände, Flüssigkeit, Stil, Ausschluss.">
          {!ergebnis && <p className="text-xs text-zinc-500">Noch nichts gebaut.</p>}

          {!!ergebnis && (
            <div className="space-y-3">
              {!!ergebnis.maengel?.length && (
                <div className="space-y-1 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
                  {ergebnis.maengel.map((m, i) => (
                    <p key={i}>• {m}</p>
                  ))}
                </div>
              )}

              {!!ergebnis.gekuerzt?.length && (
                <p className="text-xs text-zinc-500">Gekürzt: {ergebnis.gekuerzt.join(", ")}</p>
              )}

              <div>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="text-zinc-400">Prompt</span>
                  <span className={ergebnis.laenge > GRENZE ? "text-amber-300" : "text-zinc-500"}>
                    {ergebnis.laenge} / {GRENZE}
                  </span>
                </div>
                <textarea
                  readOnly
                  value={ergebnis.prompt}
                  rows={10}
                  className="w-full rounded-lg border border-white/10 bg-black/50 p-3 font-mono text-xs leading-relaxed text-zinc-200"
                />
                <button
                  type="button"
                  onClick={() => kopiere("prompt", ergebnis.prompt)}
                  className="mt-1 flex items-center gap-2 rounded border border-white/10 px-3 py-1.5 text-xs text-zinc-300 hover:border-white/30"
                >
                  <Copy size={12} /> {kopiert === "prompt" ? "kopiert" : "Prompt kopieren"}
                </button>
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="text-zinc-400">Ausschlüsse</span>
                  <span className={ergebnis.negLaenge > NEG_MAX ? "text-amber-300" : "text-zinc-500"}>
                    {ergebnis.negLaenge} / {NEG_MAX}
                  </span>
                </div>
                <textarea
                  readOnly
                  value={ergebnis.negativ}
                  rows={6}
                  className="w-full rounded-lg border border-white/10 bg-black/50 p-3 font-mono text-xs leading-relaxed text-zinc-400"
                />
                <button
                  type="button"
                  onClick={() => kopiere("neg", ergebnis.negativ)}
                  className="mt-1 flex items-center gap-2 rounded border border-white/10 px-3 py-1.5 text-xs text-zinc-300 hover:border-white/30"
                >
                  <Copy size={12} /> {kopiert === "neg" ? "kopiert" : "Ausschlüsse kopieren"}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setSchritt(6)}
                className="text-xs text-zinc-400 underline underline-offset-2 hover:text-zinc-200"
              >
                zurück zum Feinschliff
              </button>
            </div>
          )}
        </Feld>
      )}
    </div>
  );
}