// src/components/scene/PromptBaukasten.jsx
// Aufbau in Schritten. Jede Auswahl filtert die naechste.
// Bilder je Person: Vorschau, Bibliothek, Upload, zuruecksetzen.
// "Sie alleine" blendet alles aus, was eine zweite Person braucht.

import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Images, Loader2, RotateCcw, Upload } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import SignedImage from "@/components/studio/SignedImage";
import { uploadFile } from "@/lib/assets";
import {
  AKTE, AUSDRUCK, CAMS, GRENZE, KAMERA_TEXT, KOPF, NEG_MAX, ORTE, QUELLEN,
  RIM_HAND_KAMERA, RIM_KAMERA, SPERMA, SPIELARTEN, SQUIRT,
  aktLabel, akteFuerOrt, allein, buildNeg, buildPrompt, camId, fehltListe, formatFuer,
  gesichtLage, haltungLabel, haltungenFuer, kamerasFuer, kamerasSortiert, nachziehen,
  quellenFuer, refPlan, spermaMoeglich, tiefenFuer, toyVon, toysFuer, vorschauText,
} from "@/lib/promptNeu";

const KARTE = "rounded-xl border border-slate-200 bg-white shadow-sm";
const KOPF_ZEILE = "flex items-center gap-2 px-3 pt-3";
const NR = "flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-800 text-[11px] font-bold text-white";
const TITEL = "text-[12px] font-semibold text-slate-800";
const HILFE = "px-3 pb-1 text-[11px] leading-snug text-slate-400";
const KOERPER = "flex flex-col gap-2 px-3 pb-3";
const FELD = "w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-[13px] text-slate-800";
const KLEIN = "inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-1 text-[11px] text-slate-600 disabled:opacity-40";
const DETAIL = "mt-1 rounded-lg border border-slate-200 bg-slate-50 p-2 text-[11px] leading-snug text-slate-500";
const KACHEL = "relative h-[95px] w-[76px] shrink-0 overflow-hidden rounded-lg border-2";

const zeilen = (d) => (Array.isArray(d) ? d : d?.items ?? []);

const gehoert = (b, set) =>
  (set?.ref_ids ?? []).includes(b.id) || b.set_id === set?.id || b.person === set?.name;

function Schritt({ nr, titel, hilfe, fertig, gesperrt, children }) {
  return (
    <div className={`${KARTE} ${gesperrt ? "opacity-50" : ""}`}>
      <div className={KOPF_ZEILE}>
        <span className={NR}>{fertig ? "✓" : nr}</span>
        <span className={TITEL}>{titel}</span>
      </div>
      <div className={HILFE}>{hilfe}</div>
      <div className={KOERPER}>{children}</div>
    </div>
  );
}

function Winkel({ cam, aktiv, bei }) {
  const [offen, setOffen] = useState(false);
  const text = cam.text;
  return (
    <div className={`rounded-lg border ${aktiv ? "border-emerald-500 bg-emerald-50" : "border-slate-200 bg-white"}`}>
      <div className="flex items-start gap-1">
        <button type="button" onClick={bei} className="flex-1 px-2 py-1.5 text-left text-[12px] text-slate-700">
          {cam.label}
        </button>
        <button
          type="button"
          onClick={() => setOffen((o) => !o)}
          className="px-2 py-1.5 text-[11px] text-slate-400"
          aria-label="Was zeigt dieser Winkel"
        >
          {offen ? "−" : "?"}
        </button>
      </div>
      {offen ? (
        <div className={DETAIL}>
          <div>{text}</div>
          <img
            src={`/cams/${cam.id}.jpg`}
            alt={cam.label}
            className="mt-1 w-full rounded-md border border-slate-200 object-cover"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        </div>
      ) : null}
    </div>
  );
}

// Ein Bildfeld: zeigt, welches Bild steht, laesst ein anderes aus der
// Bibliothek waehlen, eins hochladen und auf das erste Bild zuruecksetzen.
function BildFeld({ label, hinweis, bilder, gewaehlt, basis, mehrere, lade, onWaehlen, onUpload, onReset }) {
  const [offen, setOffen] = useState(false);
  const aktuell =
    (gewaehlt.length ? bilder.find((b) => b.id === gewaehlt[0]) : null) ??
    (basis ? bilder.find((b) => b.id === basis) : null) ??
    (!gewaehlt.length ? bilder[0] : null) ??
    null;
  const automatisch = !gewaehlt.length;

  return (
    <div className="flex flex-col gap-1">
      <div className="text-[11px] text-slate-500">{label}</div>
      <div className="flex items-start gap-2">
        <div className={`${KACHEL} ${aktuell ? "border-slate-200" : "border-dashed border-slate-300"}`}>
          {aktuell ? (
            <SignedImage image={{ file_uri: aktuell.thumbnail_url || aktuell.file_url }} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-slate-50 px-1 text-center text-[10px] text-slate-400">
              kein Bild
            </div>
          )}
          {aktuell && automatisch ? (
            <span className="absolute inset-x-0 bottom-0 bg-slate-800/80 py-0.5 text-center text-[9px] text-white">automatisch</span>
          ) : null}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex flex-wrap gap-1">
            <button type="button" className={KLEIN} onClick={() => setOffen((o) => !o)} disabled={!bilder.length}>
              <Images className="h-3 w-3" /> anderes Bild
            </button>
            <label className={`${KLEIN} cursor-pointer`}>
              {lade ? <Loader2 className="h-3 w-3 animate-spin" /> : <Upload className="h-3 w-3" />} hochladen
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                disabled={lade}
                onChange={(e) => {
                  onUpload(e.target.files);
                  e.target.value = "";
                }}
              />
            </label>
            <button type="button" className={KLEIN} onClick={onReset} disabled={automatisch}>
              <RotateCcw className="h-3 w-3" /> automatisch
            </button>
          </div>
          {hinweis ? <div className="text-[10px] leading-snug text-slate-400">{hinweis}</div> : null}
        </div>
      </div>

      {offen ? (
        bilder.length ? (
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {bilder.map((b) => {
              const an = gewaehlt.includes(b.id);
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => onWaehlen(b.id)}
                  title={b.name || "ohne Namen"}
                  className={`${KACHEL} ${an ? "border-emerald-500" : "border-slate-200"}`}
                >
                  <SignedImage image={{ file_uri: b.thumbnail_url || b.file_url }} className="h-full w-full object-cover" />
                  {b.ref ? (
                    <span className="absolute left-0 top-0 bg-emerald-600 px-1 text-[9px] text-white">Ref</span>
                  ) : null}
                  {an ? (
                    <span className="absolute inset-x-0 bottom-0 bg-emerald-600 py-0.5 text-center text-[9px] text-white">gewählt</span>
                  ) : null}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="text-[11px] text-amber-600">Dieser Person sind keine Bilder zugeordnet. Lade eins hoch.</div>
        )
      ) : null}
    </div>
  );
}

export default function PromptBaukasten({ wahl, setWahl, onBuild }) {
  const qc = useQueryClient();
  const abgeleitet = useMemo(() => nachziehen(wahl), [wahl]);
  const plan = useMemo(() => refPlan(abgeleitet), [abgeleitet]);
  const fehlt = useMemo(() => fehltListe(abgeleitet), [abgeleitet]);

  const [lade, setLade] = useState(null);
  const [neuSie, setNeuSie] = useState([]);
  const [neuEr, setNeuEr] = useState([]);

  const { data: setDaten } = useQuery({
    queryKey: ["identitySets"],
    queryFn: () => base44.entities.IdentitySet.list(),
  });

  const { data: bildDaten } = useQuery({
    queryKey: ["assets"],
    queryFn: () => base44.entities.ImageAsset.list("-created_at", 300),
  });

  const sets = zeilen(setDaten).filter((s) => s?.name);
  const frauen = sets.filter((s) => s.kind !== "him");
  const maenner = sets.filter((s) => s.kind === "him");
  const bilder = zeilen(bildDaten);

  const setze = (teil) => setWahl((w) => ({ ...w, ...teil }));

  const alleinWahl = allein(abgeleitet);
  const akt = AKTE.find((a) => a.id === abgeleitet.akt);
  const mitMann = !alleinWahl && abgeleitet.akt !== "gurt";
  const mehrere = abgeleitet.akt === "gurt";

  const waehleSpielart = (id) => {
    const a = AKTE.find((x) => x.id === abgeleitet.akt);
    const bleibt = id !== "allein" || !a || a.solo;
    setWahl((w) => ({
      ...w,
      spielart: id,
      ...(bleibt ? {} : { akt: null, haltung: null }),
      ...(id === "allein" ? { erSet: null, meine: [], kopf: "verdeckt", sperma: null } : {}),
    }));
  };

  const waehleAkt = (id) => {
    const a = AKTE.find((x) => x.id === id);
    setWahl((w) => ({
      ...w,
      akt: id || null,
      haltung: null,
      spielart: a && !a.solo && w.spielart === "allein" ? "beide" : w.spielart,
    }));
  };

  const hochladen = async (dateien, ziel) => {
    const datei = [...(dateien ?? [])].find((f) => f.type.startsWith("image/"));
    if (!datei) return;
    setLade(ziel);
    try {
      const satz = await uploadFile(datei);
      qc.invalidateQueries({ queryKey: ["assets"] });
      if (ziel === "sie") {
        setNeuSie((n) => [satz, ...n]);
        setze({ bilder: mehrere ? [...(abgeleitet.bilder ?? []), satz.id] : [satz.id] });
      } else {
        setNeuEr((n) => [satz, ...n]);
        setze({ meine: [satz.id] });
      }
    } catch {
      toast.error("Das Bild konnte nicht hochgeladen werden. Bitte nochmal versuchen.");
    } finally {
      setLade(null);
    }
  };

  const akte = akteFuerOrt(abgeleitet.ort);
  const orte = ORTE.filter((o) => !abgeleitet.akt || akte.some((a) => a.id === abgeleitet.akt));
  const haltungen = abgeleitet.akt ? haltungenFuer(abgeleitet.ort, abgeleitet.akt) : [];
  const tiefen = akt?.tiefe ? tiefenFuer(abgeleitet.akt, abgeleitet.toy) : [];
  const toys = akt?.werkzeug === "toy" ? toysFuer(akt.loch) : [];
  const quellen = quellenFuer(abgeleitet);

  const cams = kamerasSortiert(
    kamerasFuer(abgeleitet.akt, abgeleitet.ort, abgeleitet.haltung, abgeleitet.kopf, abgeleitet.quelle, alleinWahl),
    abgeleitet.haltung
  ).map((c) => ({
    ...c,
    text:
      abgeleitet.akt === "rimming_hand" ? RIM_HAND_KAMERA[c.id]
        : akt?.loch === "r" ? RIM_KAMERA[c.id]
          : KAMERA_TEXT[c.id] || "",
  }));

  const einmalig = (liste) => {
    const gesehen = new Set();
    return liste.filter((b) => b && !gesehen.has(b.id) && gesehen.add(b.id));
  };

  const ihreBilder = einmalig([
    ...neuSie,
    ...(abgeleitet.sieSet ? bilder.filter((b) => gehoert(b, abgeleitet.sieSet)) : []),
  ]);

  const seineBilder = einmalig([
    ...neuEr,
    ...(abgeleitet.erSet ? bilder.filter((b) => gehoert(b, abgeleitet.erSet)) : []),
  ]);

  const schritte = [
    Boolean(abgeleitet.spielart),
    Boolean(abgeleitet.sieSet),
    ...(mitMann ? [Boolean(abgeleitet.erSet)] : []),
    Boolean(abgeleitet.ort),
    Boolean(abgeleitet.akt),
    Boolean(abgeleitet.haltung),
    Boolean(abgeleitet.cam),
  ];
  const fertig = schritte.filter(Boolean).length;

  const bauen = () => {
    if (fehlt.length) return;
    const p = buildPrompt(abgeleitet);
    const n = buildNeg(abgeleitet);
    onBuild({
      prompt: p,
      negativ: n,
      base: plan.base,
      refs: plan.refs,
      format: formatFuer(camId(abgeleitet)) === "quer" ? "4:3" : "9:16",
    });
  };

  const gruppe = (titel, liste) =>
    liste.length ? (
      <>
        <div className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">{titel}</div>
        {liste.map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => waehleAkt(a.id)}
            className={`rounded-lg border px-2 py-1.5 text-left text-[12px] ${
              abgeleitet.akt === a.id ? "border-emerald-500 bg-emerald-50 text-slate-800" : "border-slate-200 bg-white text-slate-700"
            }`}
          >
            {a.label}
          </button>
        ))}
      </>
    ) : null;

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 border-b border-slate-200 px-3 py-2">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200">
          <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${(fertig / schritte.length) * 100}%` }} />
        </div>
        <span className="text-[11px] text-slate-500">{fertig}/{schritte.length}</span>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-2">
        <Schritt nr={1} titel="Wer spielt" hilfe="Sie alleine lässt den Mann weg. Der Gurt hat zwei Frauen." fertig={Boolean(abgeleitet.spielart)}>
          {SPIELARTEN.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => waehleSpielart(s.id)}
              className={`rounded-lg border px-2 py-1.5 text-left text-[12px] ${
                abgeleitet.spielart === s.id ? "border-emerald-500 bg-emerald-50" : "border-slate-200"
              }`}
            >
              {s.label}
            </button>
          ))}
        </Schritt>

        <Schritt nr={2} titel="Sie" hilfe={mehrere ? "Zwei Frauen: das erste Bild ist die Basis, das zweite geht als Referenz mit." : "Ihr Bild wird die Basis. Ohne sie geht nichts."} fertig={Boolean(abgeleitet.sieSet)}>
          <select
            className={FELD}
            value={abgeleitet.sieSet?.id ?? ""}
            onChange={(e) => setze({ sieSet: frauen.find((s) => s.id === e.target.value) ?? null, bilder: [] })}
          >
            <option value="">Person wählen</option>
            {frauen.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          {abgeleitet.sieSet ? (
            <BildFeld
              label={mehrere ? "Bilder in Reihenfolge" : "Basisbild"}
              hinweis={abgeleitet.bilder?.length ? "Eigenes Bild gewählt." : "Ohne eigene Wahl läuft das erste Bild der Person."}
              bilder={ihreBilder}
              gewaehlt={abgeleitet.bilder ?? []}
              basis={plan.base}
              mehrere={mehrere}
              lade={lade === "sie"}
              onWaehlen={(id) =>
                setze({ bilder: mehrere ? (abgeleitet.bilder ?? []).includes(id) ? (abgeleitet.bilder ?? []).filter((x) => x !== id) : [...(abgeleitet.bilder ?? []), id] : [id] })
              }
              onUpload={(dateien) => hochladen(dateien, "sie")}
              onReset={() => setze({ bilder: [] })}
            />
          ) : null}
        </Schritt>

        {mitMann ? (
          <Schritt nr={3} titel="Du" hilfe="Geht als Referenz mit, nie als Basis." fertig={Boolean(abgeleitet.erSet)}>
            <select
              className={FELD}
              value={abgeleitet.erSet?.id ?? ""}
              onChange={(e) => setze({ erSet: maenner.find((s) => s.id === e.target.value) ?? null, meine: [] })}
            >
              <option value="">Kein Mann</option>
              {maenner.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            {abgeleitet.erSet ? (
              <BildFeld
                label="Referenzbild"
                hinweis={abgeleitet.meine?.length ? "Eigenes Bild gewählt." : "Ohne eigene Wahl läuft das erste Bild von dir."}
                bilder={seineBilder}
                gewaehlt={abgeleitet.meine ?? []}
                basis={plan.er[0] ?? null}
                mehrere={false}
                lade={lade === "er"}
                onWaehlen={(id) => setze({ meine: [id] })}
                onUpload={(dateien) => hochladen(dateien, "er")}
                onReset={() => setze({ meine: [] })}
              />
            ) : null}
          </Schritt>
        ) : null}

        <Schritt nr={4} titel="Ort" hilfe="Bestimmt, welche Handlungen und Stellungen möglich sind." fertig={Boolean(abgeleitet.ort)}>
          <select
            className={FELD}
            value={abgeleitet.ort ?? ""}
            onChange={(e) => setze({ ort: e.target.value || null, akt: null, haltung: null })}
          >
            <option value="">Ort wählen</option>
            {orte.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        </Schritt>

        <Schritt
          nr={5}
          titel="Handlung"
          hilfe={alleinWahl ? "Sie alleine: nur Handlungen ohne Mann. Toys gehen." : "Nur was am Ort geht. Toys nur bei Toy-Handlungen."}
          fertig={Boolean(abgeleitet.akt)}
          gesperrt={!abgeleitet.ort}
        >
          <div className="flex flex-col gap-1">
            {gruppe("Zu zweit", akte.filter((a) => !a.solo && a.werkzeug !== "toy"))}
            {gruppe("Alleine", akte.filter((a) => a.solo && a.werkzeug !== "toy"))}
            {gruppe("Spielzeug", akte.filter((a) => a.werkzeug === "toy"))}
          </div>
        </Schritt>

        <Schritt
          nr={6}
          titel="Stellung"
          hilfe={abgeleitet.akt ? "Jede Stellung nennt, was im Bild liegt." : "Erst eine Handlung wählen."}
          fertig={Boolean(abgeleitet.haltung)}
          gesperrt={!abgeleitet.akt}
        >
          <div className="flex flex-col gap-1">
            {haltungen.length ? (
              haltungen.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => setze({ haltung: h.id })}
                  className={`rounded-lg border px-2 py-1.5 text-left text-[12px] ${
                    abgeleitet.haltung === h.id ? "border-emerald-500 bg-emerald-50" : "border-slate-200"
                  }`}
                >
                  {h.label}
                </button>
              ))
            ) : (
              <div className="text-[11px] text-amber-600">Keine Stellung für diese Kombination.</div>
            )}
          </div>
        </Schritt>

        {tiefen.length && (!alleinWahl || toys.length) ? (
          <Schritt nr={7} titel={toys.length ? "Tiefe und Toy" : "Tiefe"} hilfe="Drei Stufen. Der Satz steht wörtlich im Prompt." fertig>
            {tiefen.map((t, i) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setze({ tiefe: i })}
                className={`rounded-lg border px-2 py-1.5 text-left text-[12px] ${
                  (abgeleitet.tiefe ?? 0) === i ? "border-emerald-500 bg-emerald-50" : "border-slate-200"
                }`}
              >
                {t.label}
              </button>
            ))}
            {toys.length ? (
              <select className={FELD} value={abgeleitet.toy ?? ""} onChange={(e) => setze({ toy: e.target.value || null })}>
                <option value="">Toy wählen</option>
                {toys.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            ) : null}
          </Schritt>
        ) : null}

        <Schritt nr={8} titel="Gesicht und Flüssigkeit" hilfe={alleinWahl ? "Freiwillig. Ohne Mann entfällt Sperma." : "Freiwillig. Ohne Wahl bleibt alles natürlich."} fertig>
          <select className={FELD} value={abgeleitet.ausdruck ?? ""} onChange={(e) => setze({ ausdruck: e.target.value || null })}>
            <option value="">Ausdruck frei</option>
            {AUSDRUCK.map((a) => (
              <option key={a.id} value={a.id}>
                {a.label}
              </option>
            ))}
          </select>
          <div className="flex gap-1">
            <select className={FELD} value={abgeleitet.squirt ?? ""} onChange={(e) => setze({ squirt: e.target.value || null })}>
              <option value="">kein Squirt</option>
              {SQUIRT.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
            {!alleinWahl ? (
              <select
                className={FELD}
                value={abgeleitet.sperma ?? ""}
                onChange={(e) => setze({ sperma: e.target.value || null })}
                disabled={!spermaMoeglich(abgeleitet)}
              >
                <option value="">kein Sperma</option>
                {SPERMA.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            ) : null}
          </div>
        </Schritt>

        <Schritt nr={9} titel="Aufnahme" hilfe="Die Quelle begrenzt die Winkel. POV heißt: dein Unterkörper bleibt im Bild." fertig>
          <select className={FELD} value={abgeleitet.quelle} onChange={(e) => setze({ quelle: Number(e.target.value) })}>
            {QUELLEN.filter((q) => quellen.includes(q.id)).map((q) => (
              <option key={q.id} value={q.id}>
                {q.label}
              </option>
            ))}
          </select>
          {!alleinWahl && Number(abgeleitet.quelle) !== 1 ? (
            <select className={FELD} value={abgeleitet.kopf} onChange={(e) => setze({ kopf: e.target.value })}>
              {KOPF.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.label}
                </option>
              ))}
            </select>
          ) : null}
        </Schritt>

        <Schritt
          nr={10}
          titel="Standpunkt"
          hilfe="Nur Winkel, die bei dieser Handlung etwas zeigen. Fragezeichen klärt, was im Bild liegt."
          fertig={Boolean(abgeleitet.cam)}
          gesperrt={!abgeleitet.akt}
        >
          <div className="flex flex-col gap-1">
            {cams.length ? (
              cams.map((c) => (
                <Winkel key={c.id} cam={c} aktiv={abgeleitet.cam === c.id} bei={() => setze({ cam: c.id })} />
              ))
            ) : (
              <div className="text-[11px] text-amber-600">Kein Winkel für diese Kombination.</div>
            )}
          </div>
          <div className="text-[11px] text-slate-400">
            {gesichtLage(abgeleitet)} · Format {formatFuer(camId(abgeleitet)) === "quer" ? "4:3" : "9:16"}
          </div>
        </Schritt>
      </div>

      <div className="border-t border-slate-200 p-2">
        {fehlt.length ? (
          <div className="mb-1 rounded-lg border border-amber-200 bg-amber-50 px-2 py-1 text-[11px] text-amber-700">
            Es fehlt: {fehlt.join(", ")}.
          </div>
        ) : null}
        <button
          type="button"
          onClick={bauen}
          disabled={Boolean(fehlt.length)}
          className="w-full rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-40"
        >
          Prompt bauen
        </button>
        <div className="mt-1 text-center text-[10px] text-slate-400">
          {buildPrompt(abgeleitet).length}/{GRENZE} Zeichen · Negative {buildNeg(abgeleitet).length}/{NEG_MAX}
        </div>
      </div>
    </div>
  );
}