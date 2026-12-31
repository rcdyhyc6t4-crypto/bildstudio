// src/components/scene/PromptBaukasten.jsx
// Linke Spalte: baut den Prompt von oben nach unten.
// Der Prompt selbst steht zugeklappt am Ende, damit die Seite kurz bleibt.

import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import SignedImage from "@/components/studio/SignedImage";
import * as L from "@/lib/promptNeu";

const GRENZE = Number(L.GRENZE ?? 1000);
const NEG_MAX = Number(L.NEG_MAX ?? 600);

const norm = (v) => String(v ?? "").trim().toLowerCase();
const zeilen = (daten) => (Array.isArray(daten) ? daten : daten?.items ?? []);
const bild = (b) => ({
  ...b,
  file_uri: b?.file_uri || b?.file_url || b?.thumbnail_url || b?.thumb_url || b?.url || b?.signed_url,
});

const NAMENSFELDER = ["person", "person_name", "name_person", "identity_name", "set_name"];

const passtZuName = (b, name) => {
  const person = norm(name);
  if (!person) return false;
  if (norm(b?.name).includes(person)) return true;
  return NAMENSFELDER.some((feld) => {
    const wert = b?.[feld];
    if (Array.isArray(wert)) return wert.map(norm).includes(person);
    return norm(wert) === person;
  });
};

const holeBilder = async (ids) => {
  const raus = [];
  for (const id of ids) {
    const b = await base44.entities.ImageAsset.get(id).catch(() => null);
    if (b) raus.push(bild(b));
  }
  return raus;
};

const listeVon = (x) => {
  if (Array.isArray(x)) return x;
  if (x && typeof x === "object") {
    return Object.entries(x).map(([id, v]) =>
      v && typeof v === "object" ? { id, ...v } : { id, label: String(v) }
    );
  }
  return [];
};

const ruf = (namen, ...args) => {
  for (const n of namen) {
    if (typeof L[n] === "function") {
      try {
        const wert = L[n](...args);
        if (wert !== undefined && wert !== null) return wert;
      } catch {
        // nächster Name
      }
    }
  }
  return undefined;
};

// Helfer erst mit der Wahl, dann mit den Einzelwerten versuchen.
const ausListe = (namen, w) => {
  const eins = ruf(namen, w);
  if (Array.isArray(eins) && eins.length) return listeVon(eins);
  const zwei = ruf(namen, w?.ort, w?.haltung, w?.spielart);
  if (Array.isArray(zwei) && zwei.length) return listeVon(zwei);
  return [];
};

const idVon = (e) => (typeof e === "string" || typeof e === "number" ? e : e?.id);

// Beschriftung: Zahlen und Ids werden über die Liste nachgeschlagen.
const txt = (e) => {
  if (e === null || e === undefined) return "";
  if (typeof e === "string") return e;
  if (typeof e === "number") {
    for (const quelle of [L.QUELLEN, L.TIEFE_TEXT, L.SPERMA, L.KOPF]) {
      if (Array.isArray(quelle)) {
        const treffer = quelle.find((x) => idVon(x) === e);
        if (treffer) return treffer.label ?? treffer.name ?? String(e);
      } else if (quelle && typeof quelle === "object" && quelle[e]) {
        return quelle[e].label ?? quelle[e].name ?? String(quelle[e]);
      }
    }
    return String(e);
  }
  return e.label ?? e.name ?? e.text ?? (e.id !== undefined ? String(e.id) : "");
};

// Winkel-Id immer über CAMS bzw. WINKEL in einen Namen übersetzen.
const camText = (id) => {
  const eintrag = L.CAMS?.[id] ?? L.WINKEL?.[id];
  if (eintrag) return eintrag.label ?? eintrag.name ?? String(id);
  return String(id).replace(/^fern_/, "").replace(/_/g, " ");
};

const gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// Was der Nutzer selbst gesetzt hat, überlebt das Aufräumen.
const BEHALTEN = ["quelle", "kopf", "ausdruck", "sperma", "squirt", "bilder", "meine", "sieSet", "erSet"];

function Feld({ nummer, titel, hinweis, children }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-2.5">
      <div className="mb-1.5 flex items-baseline gap-2">
        <span className="text-[11px] tabular-nums text-slate-400">{nummer}</span>
        <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">{titel}</h3>
      </div>
      {hinweis ? <p className="mb-1.5 text-[11px] leading-snug text-slate-400">{hinweis}</p> : null}
      {children}
    </section>
  );
}

function Chip({ aktiv, gesperrt, children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={gesperrt}
      className={[
        "rounded-md border px-2 py-1 text-[11px] leading-snug text-left transition",
        aktiv
          ? "border-emerald-500 bg-emerald-50 text-emerald-700"
          : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-slate-100",
        gesperrt ? "cursor-not-allowed opacity-40" : "",
      ].join(" ")}
    >
      {children}
    </button>
  );
}

function Kachel({ b, gewaehlt, onWaehlen, onGross }) {
  return (
    <div className="relative">
      <button
        type="button"
        onClick={onWaehlen}
        className={[
          "block h-16 w-16 overflow-hidden rounded border",
          gewaehlt ? "border-emerald-500 ring-1 ring-emerald-500/50" : "border-slate-200",
        ].join(" ")}
      >
        <SignedImage image={b} className="h-16 w-16 object-cover" />
      </button>
      <button
        type="button"
        onClick={onGross}
        title="groß ansehen"
        className="absolute -right-1 -top-1 rounded-full border border-slate-300 bg-white px-1 text-[10px] text-slate-600 shadow"
      >
        +
      </button>
    </div>
  );
}

export default function PromptBaukasten({ wahl: wahlAussen, setWahl: setWahlAussen, onBuild }) {
  const qc = useQueryClient();
  const [intern, setIntern] = useState(() =>
    typeof L.leereWahl === "function"
      ? L.leereWahl()
      : { spielart: "allein", quelle: 1, ort: null, haltung: null, akt: null, tiefe: 1, toy: null, cam: null, kopf: "sichtbar", ausdruck: null, squirt: false, sperma: null, bilder: [], meine: [], sieSet: null, erSet: null }
  );
  const [gross, setGross] = useState(null);

  const wahl = wahlAussen ?? intern;
  const setWahl = (updater) => {
    const next = typeof updater === "function" ? updater(wahl) : updater;
    if (setWahlAussen) setWahlAussen(next);
    else setIntern(next);
  };
  const setz = (teil) => setWahl((w) => ({ ...w, ...teil }));

  // ---------- Listen ----------
  const spielarten = listeVon(L.SPIELARTEN);
  const quellen = listeVon(ruf(["quellenFuer"], wahl) ?? L.QUELLEN);
  const orte = listeVon(ruf(["orteFuer"], wahl) ?? L.ORTE);
  const haltungen = ausListe(["haltungenFuer", "haltungenVon"], wahl);
  const akte = ausListe(["akteFuerOrt", "akteFuer", "aktionenFuer"], wahl);
  const tiefen = ausListe(["tiefenFuer", "tiefenVon"], wahl);
  const toys = ausListe(["toysFuer", "toysVon"], wahl);
  const roheCams = ruf(["kamerasSortiert", "kamerasFuer", "winkelFuer"], wahl) ?? [];
  const cams = useMemo(
    () => [...new Set(roheCams.map(idVon).filter((x) => x !== undefined && x !== null))],
    [roheCams.join(",")]
  );
  const nahe = cams.filter((id) => !String(id).startsWith("fern_"));
  const ferne = cams.filter((id) => String(id).startsWith("fern_"));
  const kopfListe = listeVon(L.KOPF);
  const ausdruckListe = listeVon(L.AUSDRUCK);
  const spermaListe = listeVon(L.SPERMA);

  // ---------- Personen ----------
  const { data: setDaten } = useQuery({
    queryKey: ["identity-sets"],
    queryFn: async () => zeilen(await base44.entities.IdentitySet.list()),
  });
  const sets = useMemo(() => (setDaten ?? []).filter((s) => norm(s?.name)), [setDaten]);
  const frauen = useMemo(() => sets.filter((s) => norm(s.kind) !== "him"), [sets]);
  const maenner = useMemo(() => sets.filter((s) => norm(s.kind) === "him"), [sets]);

  const { data: alleDaten } = useQuery({
    queryKey: ["bibliothek-bilder"],
    queryFn: async () => zeilen(await base44.entities.ImageAsset.list({ limit: 1000, sort: "created_date" })),
  });
  const alleBilder = useMemo(
    () => (alleDaten ?? []).map(bild).filter((b) => b.file_uri),
    [alleDaten]
  );

  const sieIds = useMemo(() => wahl?.sieSet?.ref_ids ?? [], [wahl?.sieSet]);
  const { data: sieDaten } = useQuery({
    queryKey: ["set-bilder", wahl?.sieSet?.id, sieIds.join(",")],
    enabled: Boolean(wahl?.sieSet?.id) && sieIds.length > 0,
    queryFn: () => holeBilder(sieIds),
  });

  const seineIds = useMemo(() => wahl?.erSet?.ref_ids ?? [], [wahl?.erSet]);
  const { data: seineDaten } = useQuery({
    queryKey: ["set-bilder", wahl?.erSet?.id, seineIds.join(",")],
    enabled: Boolean(wahl?.erSet?.id) && seineIds.length > 0,
    queryFn: () => holeBilder(seineIds),
  });

  const zugeordnet = (daten, set) => {
    if (!set) return [];
    const direkt = (daten ?? []).filter((b) => b.file_uri);
    const quelle = direkt.length ? direkt : alleBilder.filter((b) => passtZuName(b, set.name));
    const markiert = quelle.filter((b) => b.ref === true);
    return markiert.length ? markiert : quelle;
  };

  const sieBilder = useMemo(
    () => zugeordnet(sieDaten, wahl?.sieSet),
    [sieDaten, alleBilder, wahl?.sieSet]
  );
  const seineBilder = useMemo(
    () => zugeordnet(seineDaten, wahl?.erSet),
    [seineDaten, alleBilder, wahl?.erSet]
  );

  const waehlen = (feld, id) =>
    setWahl((w) => {
      const liste = new Set(w?.[feld] ?? []);
      if (liste.has(id)) liste.delete(id);
      else liste.add(id);
      return { ...w, [feld]: [...liste] };
    });

  const merken = async (set, id) => {
    if (!set?.id) return;
    const alt = new Set(set.ref_ids ?? []);
    alt.add(id);
    await base44.entities.IdentitySet.update(set.id, { ref_ids: [...alt] }).catch(() => null);
    qc.invalidateQueries({ queryKey: ["identity-sets"] });
    qc.invalidateQueries({ queryKey: ["set-bilder", set.id] });
  };

  // ---------- Aufräumen ----------
  useEffect(() => {
    setWahl((w) => {
      const next = { ...w };
      const hat = (liste, wert) => !wert || liste.some((e) => String(idVon(e)) === String(wert));
      if (!hat(haltungen, w.haltung)) next.haltung = null;
      if (!hat(akte, w.akt)) next.akt = null;
      if (!hat(toys, w.toy)) next.toy = null;
      if (!hat(cams, w.cam)) next.cam = cams[0] ?? null;

      if (next.akt && w.spielart === "allein") {
        const a = akte.find((e) => String(idVon(e)) === String(next.akt));
        const mitMann = a?.personen > 1 || a?.mann === true || a?.art === "paar" || a?.art === "beide";
        if (mitMann) next.spielart = "beide";
      }

      if (typeof L.nachziehen === "function") {
        try {
          Object.assign(next, L.nachziehen(next) ?? {});
        } catch {
          // unverändert
        }
      }

      // Eigene Einstellungen nicht vom Aufräumen überschreiben lassen.
      for (const feld of BEHALTEN) {
        if (w[feld] !== undefined) next[feld] = w[feld];
      }

      return gleich(next, w) ? w : next;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wahl.akt, wahl.ort, wahl.quelle, wahl.toy, wahl.kopf, wahl.spielart, cams.join(","), haltungen.length, akte.length, toys.length]);

  // ---------- Prompt ----------
  const prompt = useMemo(() => {
    try {
      return String(L.buildPrompt?.(wahl) ?? "");
    } catch {
      return "";
    }
  }, [wahl]);

  const negativ = useMemo(() => {
    try {
      return String(L.buildNeg?.(wahl) ?? L.buildNegative?.(wahl) ?? "");
    } catch {
      return "";
    }
  }, [wahl]);

  const fehlt = useMemo(() => {
    try {
      return listeVon(L.fehltListe?.(wahl) ?? []).map(txt).filter(Boolean);
    } catch {
      return [];
    }
  }, [wahl]);

  const format = (() => {
    try {
      return L.formatFuer?.(wahl)?.aspect ?? "";
    } catch {
      return "";
    }
  })();

  const refIds = useMemo(() => {
    const direkt = [...(wahl.bilder ?? []), ...(wahl.meine ?? [])];
    if (typeof L.refIds === "function") {
      try {
        return [...new Set(L.refIds(wahl) ?? direkt)].filter(Boolean);
      } catch {
        return [...new Set(direkt)];
      }
    }
    return [...new Set(direkt)];
  }, [wahl]);

  const bauen = () => {
    onBuild?.({ prompt, negativ, refIds, format, wahl });
  };

  const allein = wahl.spielart === "allein";
  const ist = (a, b) => String(a) === String(b);

  return (
    <div className="flex h-full min-h-0 flex-col gap-2 overflow-y-auto pr-1">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-700">Baukasten</h2>
        <button
          type="button"
          onClick={() => setWahl(L.leereWahl ? L.leereWahl() : { ...intern })}
          className="text-[11px] text-slate-400 hover:text-slate-600 hover:underline"
        >
          zurücksetzen
        </button>
      </div>

      <Feld nummer="1" titel="Wer ist im Bild" hinweis="Allein zeigt nur Handlungen ohne Mann.">
        <div className="flex flex-wrap gap-1.5">
          {spielarten.map((e) => (
            <Chip key={idVon(e)} aktiv={ist(wahl.spielart, idVon(e))} onClick={() => setz({ spielart: idVon(e) })}>
              {txt(e)}
            </Chip>
          ))}
        </div>
      </Feld>

      <Feld nummer="2" titel="Wie wird aufgenommen">
        <div className="flex flex-wrap gap-1.5">
          {quellen.map((e) => (
            <Chip key={idVon(e)} aktiv={ist(wahl.quelle, idVon(e))} onClick={() => setz({ quelle: idVon(e) })}>
              {txt(e)}
            </Chip>
          ))}
          {!quellen.length ? <span className="text-[11px] text-slate-400">nichts hinterlegt</span> : null}
        </div>
      </Feld>

      <Feld nummer="3" titel="Wo">
        <div className="flex flex-wrap gap-1.5">
          {orte.map((e) => (
            <Chip
              key={idVon(e)}
              aktiv={ist(wahl.ort, idVon(e))}
              onClick={() => setz({ ort: ist(wahl.ort, idVon(e)) ? null : idVon(e), haltung: null })}
            >
              {txt(e)}
            </Chip>
          ))}
        </div>
      </Feld>

      <Feld nummer="4" titel="Stellung" hinweis={wahl.ort ? "" : "Erst den Ort wählen, dann passende Stellungen."}>
        <div className="flex flex-wrap gap-1.5">
          {haltungen.map((e) => (
            <Chip
              key={idVon(e)}
              aktiv={ist(wahl.haltung, idVon(e))}
              onClick={() => setz({ haltung: ist(wahl.haltung, idVon(e)) ? null : idVon(e) })}
            >
              {txt(e)}
            </Chip>
          ))}
          {!haltungen.length ? <span className="text-[11px] text-slate-400">noch nichts wählbar</span> : null}
        </div>
      </Feld>

      <Feld nummer="5" titel="Was passiert">
        <div className="flex flex-wrap gap-1.5">
          {akte.map((e) => (
            <Chip
              key={idVon(e)}
              aktiv={ist(wahl.akt, idVon(e))}
              onClick={() => setz({ akt: ist(wahl.akt, idVon(e)) ? null : idVon(e) })}
            >
              {txt(e)}
            </Chip>
          ))}
          {!akte.length ? <span className="text-[11px] text-slate-400">noch nichts wählbar</span> : null}
        </div>
      </Feld>

      <Feld nummer="6" titel="Wie tief" hinweis="Der Plug läuft im anderen Loch neben der Handlung mit.">
        <div className="mb-1.5 flex flex-wrap gap-1.5">
          {tiefen.map((e) => (
            <Chip key={idVon(e)} aktiv={ist(wahl.tiefe, idVon(e))} onClick={() => setz({ tiefe: idVon(e) })}>
              {txt(e)}
            </Chip>
          ))}
        </div>
        {toys.length ? (
          <div className="flex flex-wrap gap-1.5 border-t border-slate-200 pt-1.5">
            {toys.map((e) => (
              <Chip
                key={idVon(e)}
                aktiv={ist(wahl.toy, idVon(e))}
                onClick={() => setz({ toy: ist(wahl.toy, idVon(e)) ? null : idVon(e) })}
              >
                {txt(e)}
              </Chip>
            ))}
          </div>
        ) : null}
      </Feld>

      <Feld nummer="7" titel="Aus welchem Winkel" hinweis={format ? `Format daraus: ${format}` : ""}>
        <div className="flex flex-wrap gap-1.5">
          {nahe.map((id) => (
            <Chip key={id} aktiv={ist(wahl.cam, id)} onClick={() => setz({ cam: id })}>
              {camText(id)}
            </Chip>
          ))}
        </div>
        {ferne.length ? (
          <div className="mt-1.5 border-t border-slate-200 pt-1.5">
            <p className="mb-1 text-[10px] uppercase tracking-wide text-slate-400">aus der Ferne</p>
            <div className="flex flex-wrap gap-1.5">
              {ferne.map((id) => (
                <Chip key={id} aktiv={ist(wahl.cam, id)} onClick={() => setz({ cam: id })}>
                  {camText(id)}
                </Chip>
              ))}
            </div>
          </div>
        ) : null}
        {!cams.length ? <span className="text-[11px] text-slate-400">kein Winkel frei</span> : null}
      </Feld>

      <Feld nummer="8" titel="Was ist auf dem Bild">
        <div className="space-y-2">
          <div>
            <p className="mb-1 text-[10px] uppercase tracking-wide text-slate-400">Sie</p>
            <div className="flex flex-wrap gap-1.5">
              {frauen.map((s) => (
                <Chip
                  key={s.id}
                  aktiv={wahl.sieSet?.id === s.id}
                  onClick={() => setWahl((w) => ({ ...w, sieSet: w.sieSet?.id === s.id ? null : s, bilder: [] }))}
                >
                  {s.name}
                </Chip>
              ))}
              {!frauen.length ? <span className="text-[11px] text-slate-400">keine Person angelegt</span> : null}
            </div>
          </div>

          {!allein ? (
            <>
              <div>
                <p className="mb-1 text-[10px] uppercase tracking-wide text-slate-400">Du</p>
                <div className="flex flex-wrap gap-1.5">
                  {maenner.map((s) => (
                    <Chip
                      key={s.id}
                      aktiv={wahl.erSet?.id === s.id}
                      onClick={() => setWahl((w) => ({ ...w, erSet: w.erSet?.id === s.id ? null : s, meine: [] }))}
                    >
                      {s.name}
                    </Chip>
                  ))}
                  {!maenner.length ? <span className="text-[11px] text-slate-400">kein eigener Satz</span> : null}
                </div>
              </div>

              <div>
                <p className="mb-1 text-[10px] uppercase tracking-wide text-slate-400">Dein Kopf</p>
                <div className="flex flex-wrap gap-1.5">
                  {kopfListe.map((e) => (
                    <Chip key={idVon(e)} aktiv={ist(wahl.kopf, idVon(e))} onClick={() => setz({ kopf: idVon(e) })}>
                      {txt(e)}
                    </Chip>
                  ))}
                </div>
              </div>
            </>
          ) : null}

          <div>
            <p className="mb-1 text-[10px] uppercase tracking-wide text-slate-400">Ihr Ausdruck</p>
            <div className="flex flex-wrap gap-1.5">
              {ausdruckListe.map((e) => (
                <Chip
                  key={idVon(e)}
                  aktiv={ist(wahl.ausdruck, idVon(e))}
                  onClick={() => setz({ ausdruck: ist(wahl.ausdruck, idVon(e)) ? null : idVon(e) })}
                >
                  {txt(e)}
                </Chip>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <Chip aktiv={Boolean(wahl.squirt)} onClick={() => setz({ squirt: !wahl.squirt })}>
              Sie squirtet
            </Chip>
            {spermaListe.map((e) => (
              <Chip
                key={idVon(e)}
                aktiv={ist(wahl.sperma, idVon(e))}
                onClick={() => setz({ sperma: ist(wahl.sperma, idVon(e)) ? null : idVon(e) })}
              >
                {txt(e)}
              </Chip>
            ))}
          </div>
        </div>
      </Feld>

      <Feld nummer="9" titel="Referenzen" hinweis="Nur Bilder, die einer benannten Person zugeordnet sind.">
        <details className="text-[11px]">
          <summary className="cursor-pointer text-slate-500">
            ihre Bilder ({sieBilder.length}) · deine Bilder ({seineBilder.length})
          </summary>

          <div className="mt-2 space-y-2">
            <div>
              <p className="mb-1 text-[10px] uppercase tracking-wide text-slate-400">
                {wahl.sieSet?.name ?? "sie"}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {sieBilder.map((b) => (
                  <Kachel
                    key={b.id}
                    b={b}
                    gewaehlt={(wahl.bilder ?? []).includes(b.id)}
                    onWaehlen={() => waehlen("bilder", b.id)}
                    onGross={() => setGross(b)}
                  />
                ))}
                {!sieBilder.length ? <span className="text-slate-400">nichts zugeordnet</span> : null}
              </div>
            </div>

            {!allein ? (
              <div>
                <p className="mb-1 text-[10px] uppercase tracking-wide text-slate-400">
                  {wahl.erSet?.name ?? "du"}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {seineBilder.map((b) => (
                    <Kachel
                      key={b.id}
                      b={b}
                      gewaehlt={(wahl.meine ?? []).includes(b.id)}
                      onWaehlen={() => waehlen("meine", b.id)}
                      onGross={() => setGross(b)}
                    />
                  ))}
                  {!seineBilder.length ? <span className="text-slate-400">nichts zugeordnet</span> : null}
                </div>
              </div>
            ) : null}

            <details className="rounded border border-slate-200 bg-slate-50 p-1.5">
              <summary className="cursor-pointer text-slate-400">aus der Bibliothek dauerhaft zuordnen</summary>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {alleBilder
                  .filter(
                    (b) =>
                      (wahl.sieSet && passtZuName(b, wahl.sieSet.name) && !sieBilder.some((x) => x.id === b.id)) ||
                      (!allein && wahl.erSet && passtZuName(b, wahl.erSet.name) && !seineBilder.some((x) => x.id === b.id))
                  )
                  .slice(0, 40)
                  .map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => merken(passtZuName(b, wahl.sieSet?.name) ? wahl.sieSet : wahl.erSet, b.id)}
                      title={b.name || "zuordnen"}
                      className="h-12 w-12 overflow-hidden rounded border border-slate-200 opacity-80 hover:opacity-100"
                    >
                      <SignedImage image={b} className="h-12 w-12 object-cover" />
                    </button>
                  ))}
              </div>
            </details>
          </div>
        </details>
      </Feld>

      <Feld nummer="10" titel="Prompt">
        {fehlt.length ? (
          <ul className="mb-1.5 space-y-0.5 text-[11px] text-amber-700">
            {fehlt.map((f, i) => (
              <li key={i}>• {f}</li>
            ))}
          </ul>
        ) : null}

        <details className="rounded border border-slate-200 bg-slate-50">
          <summary className="flex cursor-pointer items-center justify-between px-2 py-1 text-[11px] text-slate-500">
            <span>Prompt anzeigen</span>
            <span className={prompt.length > GRENZE ? "text-amber-600" : "text-slate-400"}>
              {prompt.length}/{GRENZE}
            </span>
          </summary>
          <pre className="max-h-64 overflow-y-auto whitespace-pre-wrap break-words px-2 pb-2 text-[11px] leading-snug text-slate-700">
            {prompt || "noch nichts gewählt"}
          </pre>
        </details>

        <details className="mt-1.5 rounded border border-slate-200 bg-slate-50">
          <summary className="flex cursor-pointer items-center justify-between px-2 py-1 text-[11px] text-slate-500">
            <span>Negative anzeigen</span>
            <span className={negativ.length > NEG_MAX ? "text-amber-600" : "text-slate-400"}>
              {negativ.length}/{NEG_MAX}
            </span>
          </summary>
          <pre className="max-h-40 overflow-y-auto whitespace-pre-wrap break-words px-2 pb-2 text-[11px] leading-snug text-slate-600">
            {negativ || "—"}
          </pre>
        </details>

        <button
          type="button"
          onClick={bauen}
          disabled={!prompt}
          className="mt-2 w-full rounded-md bg-emerald-600 px-2 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
        >
          Prompt übernehmen
        </button>
      </Feld>

      {gross ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-6"
          onClick={() => setGross(null)}
        >
          <div className="max-h-full max-w-3xl overflow-hidden rounded-lg border border-white/40 bg-white">
            <SignedImage image={gross} className="max-h-[80vh] w-auto object-contain" />
          </div>
        </div>
      ) : null}
    </div>
  );
}

export { PromptBaukasten };