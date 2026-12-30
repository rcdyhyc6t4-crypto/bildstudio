// src/components/scene/PromptBaukasten.jsx
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import SignedImage from "@/components/studio/SignedImage";
import {
  AKTE, AUSDRUCK, HALTUNGEN, ORTE, SPERMA, SPIELARTEN, SQUIRT,
  akteFuerOrt, alsOption, fehltListe, haltungenFuer,
  kamerasFuer, kamerasSortiert, nachziehen, ohneGleicheOeffnung, orteFuer,
  quellenFuer, tiefenFuer, toysFuer, vorschauText,
} from "@/lib/promptNeu";

const QUELLEN = [
  { id: 1, label: "Ich nehme auf" },
  { id: 2, label: "Handy steht" },
  { id: 3, label: "Sie nimmt auf" },
];

const KARTE = { border: "1px solid #e2e2e6", borderRadius: 10, padding: 10, marginBottom: 12, background: "#fbfbfc" };
const LABEL = { fontSize: 11, letterSpacing: ".04em", textTransform: "uppercase", color: "#8a8a90" };
const HILFE = { fontSize: 11, color: "#8a8a90", marginTop: 4 };
const SATZ = { fontSize: 11, color: "#2b2b31", marginTop: 6, background: "#eef0f3", borderRadius: 6, padding: "5px 7px" };

const norm = (v) => String(v ?? "").trim().toLowerCase();
const zeilen = (daten) => (Array.isArray(daten) ? daten : daten?.items ?? []);

const bild = (b) => ({
  ...b,
  file_uri: b.file_uri || b.file_url || b.thumbnail_url || b.thumb_url || b.url || b.signed_url,
});

// Zweiter Weg, falls am Set keine ids hängen: über den Namen.
const NAMENSFELDER = ["person", "person_name", "name_person", "identity_name", "set_name"];
const passtZuName = (b, name) => {
  const person = norm(name);
  if (!person) return false;
  return NAMENSFELDER.some((feld) => {
    const wert = b[feld];
    if (Array.isArray(wert)) return wert.map(norm).includes(person);
    return norm(wert) === person;
  });
};

// Lädt eine Liste von ids als Bilder, einzeln und fehlertolerant.
const holeBilder = async (ids) => {
  const raus = [];
  for (const id of ids) {
    const b = await base44.entities.ImageAsset.get(id).catch(() => null);
    if (b) raus.push(bild(b));
  }
  return raus;
};

function Chip({ eintrag, aktiv, zusatz, onClick }) {
  const o = alsOption(eintrag);
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        fontSize: 12, padding: "4px 9px", borderRadius: 999, cursor: "pointer",
        border: aktiv ? "1px solid #2b2b31" : "1px solid #d8d8dd",
        background: aktiv ? "#2b2b31" : "#fff",
        color: aktiv ? "#fff" : "#2b2b31",
      }}
    >
      {o.text}
      {zusatz ? <span style={{ opacity: 0.6 }}>{` · ${zusatz}`}</span> : null}
    </button>
  );
}

function Feld({ nummer, titel, hinweis, offen, children }) {
  const [auf, setAuf] = useState(Boolean(offen));
  return (
    <div style={KARTE}>
      <button
        type="button"
        onClick={() => setAuf((a) => !a)}
        style={{ display: "flex", gap: 8, width: "100%", alignItems: "baseline", background: "none", border: 0, padding: 0, cursor: "pointer", textAlign: "left" }}
      >
        <span style={{ ...LABEL, minWidth: 18 }}>{nummer}.</span>
        <span style={{ fontSize: 13, fontWeight: 600 }}>{titel}</span>
        <span style={{ ...LABEL, marginLeft: "auto" }}>{auf ? "zu" : "auf"}</span>
      </button>
      {hinweis ? <div style={HILFE}>{hinweis}</div> : null}
      {auf ? <div style={{ marginTop: 8 }}>{children}</div> : null}
    </div>
  );
}

export function PromptBaukasten({ wahl, setWahl, onPersonen }) {
  const setze = (patch) =>
    setWahl((alt) => {
      const roh = { ...(alt ?? {}), ...patch };
      if (patch.akt) {
        const a = AKTE.find((x) => x.id === patch.akt);
        if (a && !a.solo) roh.spielart = "paar";
      }
      const neu = nachziehen(roh);
      const erlaubt = kamerasFuer(neu.akt, neu.ort, neu.haltung).map((c) => c.id);
      if (!erlaubt.includes(neu.cam)) neu.cam = erlaubt[0] || "ich_koerper";
      return neu;
    });

  const { data: setData } = useQuery({
    queryKey: ["identity-sets"],
    queryFn: () => base44.entities.IdentitySet.list({ limit: 50 }),
  });
  const sets = useMemo(() => zeilen(setData), [setData]);
  const benannt = useMemo(() => sets.filter((s) => norm(s.name)), [sets]);
  const frauen = useMemo(() => benannt.filter((s) => s.kind !== "him"), [benannt]);
  const maenner = useMemo(() => benannt.filter((s) => s.kind === "him"), [benannt]);

  const { data: bildData } = useQuery({
    queryKey: ["image-assets", 80],
    queryFn: () => base44.entities.ImageAsset.list({ limit: 80 }),
    staleTime: 120_000,
  });
  const alleBilder = useMemo(() => zeilen(bildData).map(bild), [bildData]);

  const ihreIds = useMemo(() => wahl?.sieSet?.ref_ids ?? [], [wahl?.sieSet]);
  const { data: ihreDaten } = useQuery({
    queryKey: ["set-bilder", wahl?.sieSet?.id, ihreIds.join(",")],
    enabled: Boolean(wahl?.sieSet?.id) && ihreIds.length > 0,
    queryFn: () => holeBilder(ihreIds),
  });

  // Erst über die ids am Set, sonst über den Namen.
  const sieBilder = useMemo(() => {
    if (!wahl?.sieSet) return [];
    const direkt = (ihreDaten ?? []).filter((b) => b.file_uri);
    const quelle = direkt.length ? direkt : alleBilder.filter((b) => passtZuName(b, wahl.sieSet.name) && b.file_uri);
    const markiert = quelle.filter((b) => b.ref === true);
    return markiert.length ? markiert : quelle;
  }, [ihreDaten, alleBilder, wahl?.sieSet]);

  const allein = wahl?.spielart !== "paar";
  const akt = AKTE.find((a) => a.id === wahl?.akt) || null;
  const stellung = HALTUNGEN.find((h) => h.id === wahl?.haltung) || null;
  const stellungSatz = (stellung?.en || stellung?.text || stellung?.text_en || stellung?.satz || "").trim();

  useEffect(() => {
    if (!wahl || wahl.erSet || !maenner.length) return;
    setWahl((alt) => ({ ...(alt ?? {}), erSet: maenner[0] }));
  }, [maenner, wahl?.erSet]);

  useEffect(() => {
    onPersonen?.({ sieSet: wahl?.sieSet || null, erSet: wahl?.erSet || null, allein });
  }, [wahl?.sieSet, wahl?.erSet, allein]);

  const aktListe = useMemo(() => {
    const basis = ohneGleicheOeffnung(wahl?.ort ? akteFuerOrt(wahl.ort) : AKTE, wahl?.akt);
    return basis.length ? basis : AKTE;
  }, [wahl?.ort, wahl?.akt]);

  const ortListe = useMemo(() => (wahl?.akt ? orteFuer(wahl.akt) : ORTE), [wahl?.akt]);
  const haltungListe = useMemo(
    () => (wahl?.akt ? haltungenFuer(wahl?.ort, wahl?.akt) : []),
    [wahl?.ort, wahl?.akt]
  );
  const quelleListe = useMemo(() => quellenFuer(wahl), [wahl?.akt]);
  const camListe = useMemo(
    () => (wahl?.haltung ? kamerasSortiert(kamerasFuer(wahl?.akt, wahl?.ort, wahl?.haltung), wahl?.haltung) : []),
    [wahl?.akt, wahl?.ort, wahl?.haltung]
  );
  const tiefen = useMemo(() => tiefenFuer(wahl?.akt, wahl?.toy), [wahl?.akt, wahl?.toy]);
  const toys = useMemo(() => (akt?.loch ? toysFuer(akt.loch) : []), [akt?.loch]);

  const vorschau = useMemo(() => (wahl ? vorschauText(wahl) : []), [wahl]);
  const fehlt = useMemo(() => (wahl ? fehltListe(wahl) : []), [wahl]);

  const waehleFrau = (p) =>
    setWahl((alt) => nachziehen({ ...(alt ?? {}), sieSet: { ...p, label: p.name }, bilder: [...(p.ref_ids ?? [])] }));

  const refUmschalten = (id) =>
    setWahl((alt) => {
      const drin = (alt?.bilder ?? []).includes(id);
      return { ...(alt ?? {}), bilder: drin ? (alt.bilder ?? []).filter((x) => x !== id) : [...(alt?.bilder ?? []), id] };
    });

  const refEntfernen = async (id) => {
    if (!wahl?.sieSet) return;
    const rest = (wahl.sieSet.ref_ids ?? []).filter((x) => x !== id);
    await base44.entities.IdentitySet.update(wahl.sieSet.id, { ref_ids: rest });
    setWahl((alt) => ({
      ...(alt ?? {}),
      sieSet: { ...alt.sieSet, ref_ids: rest },
      bilder: (alt?.bilder ?? []).filter((x) => x !== id),
    }));
  };

  return (
    <div>
      <Feld nummer={1} titel="Wer ist im Bild" offen>
        <div style={{ display: "flex", gap: 6, marginBottom: 8 }}>
          {SPIELARTEN.map((s) => (
            <Chip
              key={s.id}
              eintrag={s}
              aktiv={(s.id === "allein") === allein}
              onClick={() => setze({ spielart: s.id, sperma: s.id === "allein" ? null : wahl?.sperma })}
            />
          ))}
        </div>
        <div style={HILFE}>
          {allein
            ? "Nur sie. Dein Bild geht nicht mit, kein Mann und kein Penis im Bild."
            : "Ihr beide. Dein Bild läuft automatisch mit."}
        </div>
      </Feld>

      <Feld nummer={2} titel="Welche Frau" offen>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {frauen.map((p) => (
            <Chip
              key={p.id}
              eintrag={{ id: p.id, label: p.name }}
              zusatz={(p.ref_ids ?? []).length || undefined}
              aktiv={wahl?.sieSet?.id === p.id}
              onClick={() => waehleFrau(p)}
            />
          ))}
          {!frauen.length ? <span style={HILFE}>Keine benannte Frau hinterlegt.</span> : null}
        </div>
      </Feld>

      <Feld
        nummer={3}
        titel="Ihre Referenzbilder"
        offen
        hinweis={wahl?.sieSet ? "Antippen schaltet an oder aus, das × nimmt es dauerhaft aus dem Satz." : "Erst eine Frau wählen."}
      >
        {sieBilder.length ? (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {sieBilder.map((b) => {
              const drin = (wahl?.bilder ?? []).includes(b.id);
              return (
                <div key={b.id} style={{ position: "relative", width: 74 }}>
                  <button
                    type="button"
                    onClick={() => refUmschalten(b.id)}
                    style={{
                      padding: 0, border: drin ? "2px solid #2b2b31" : "1px solid #d8d8dd",
                      borderRadius: 8, overflow: "hidden", background: "#fff", cursor: "pointer", width: 74, height: 74,
                    }}
                  >
                    <SignedImage image={b} className="h-full w-full object-cover" />
                  </button>
                  <button
                    type="button"
                    onClick={() => refEntfernen(b.id)}
                    title="dauerhaft entfernen"
                    style={{ position: "absolute", top: -6, right: -6, width: 18, height: 18, borderRadius: 9, border: "1px solid #d8d8dd", background: "#fff", fontSize: 11, lineHeight: "16px", cursor: "pointer" }}
                  >
                    ×
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div style={HILFE}>
            {wahl?.sieSet ? `Keine Bilder gefunden (ref_ids: ${ihreIds.length}).` : "Noch keine Frau gewählt."}
          </div>
        )}
      </Feld>

      <Feld nummer={4} titel="Wo" offen>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {ortListe.map((o) => (
            <Chip key={o.id} eintrag={o} aktiv={wahl?.ort === o.id} onClick={() => setze({ ort: wahl?.ort === o.id ? null : o.id })} />
          ))}
        </div>
      </Feld>

      <Feld nummer={5} titel="Was passiert" offen>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {aktListe.map((a) => (
            <Chip key={a.id} eintrag={a} aktiv={wahl?.akt === a.id} onClick={() => setze({ akt: wahl?.akt === a.id ? null : a.id })} />
          ))}
        </div>
        <div style={HILFE}>Handlungen mit Mann schalten automatisch auf „Ich beide".</div>
      </Feld>

      <Feld nummer={6} titel="Stellung" offen>
        {wahl?.akt ? (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {haltungListe.map((h) => (
              <Chip key={h.id} eintrag={h} aktiv={wahl?.haltung === h.id} onClick={() => setze({ haltung: wahl?.haltung === h.id ? null : h.id })} />
            ))}
          </div>
        ) : (
          <div style={HILFE}>Erst festlegen, was passiert.</div>
        )}
        {wahl?.haltung ? (
          stellungSatz ? (
            <div style={SATZ}>{stellungSatz}</div>
          ) : (
            <div style={{ ...SATZ, color: "#8a2b2b" }}>Für diese Stellung fehlt der englische Satz.</div>
          )
        ) : null}
      </Feld>

      <Feld nummer={7} titel={akt?.werkzeug === "toy" ? "Toy und Länge" : "Tiefe"} offen={Boolean(tiefen.length)}>
        {tiefen.length ? (
          <>
            {toys.length ? (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
                {toys.map((t) => (
                  <Chip key={t.id} eintrag={t} aktiv={wahl?.toy === t.id} onClick={() => setze({ toy: wahl?.toy === t.id ? null : t.id })} />
                ))}
              </div>
            ) : null}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {tiefen.map((st, i) => (
                <Chip key={st.id} eintrag={st} aktiv={wahl?.tiefe === i} onClick={() => setze({ tiefe: i })} />
              ))}
            </div>
          </>
        ) : (
          <div style={HILFE}>Erst Handlung und Stellung wählen.</div>
        )}
      </Feld>

      <Feld nummer={8} titel="Kamera" offen={Boolean(camListe.length)}>
        {camListe.length ? (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {camListe.map((c) => (
              <Chip key={c.id} eintrag={c} aktiv={wahl?.cam === c.id} onClick={() => setze({ cam: c.id })} />
            ))}
          </div>
        ) : (
          <div style={HILFE}>Erst die Stellung wählen, danach den Winkel.</div>
        )}
      </Feld>

      <Feld nummer={9} titel="Gesicht">
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {AUSDRUCK.map((a) => (
            <Chip key={a.id} eintrag={a} aktiv={wahl?.ausdruck === a.id} onClick={() => setze({ ausdruck: wahl?.ausdruck === a.id ? null : a.id })} />
          ))}
        </div>
      </Feld>

      <Feld nummer={10} titel="Squirt">
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {SQUIRT.map((s) => (
            <Chip key={s.id} eintrag={s} aktiv={wahl?.squirt === s.id} onClick={() => setze({ squirt: wahl?.squirt === s.id ? null : s.id })} />
          ))}
        </div>
      </Feld>

      <Feld nummer={11} titel="Sperma">
        {allein ? (
          <div style={HILFE}>Bei „sie allein" nicht möglich.</div>
        ) : (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {SPERMA.map((s) => (
              <Chip key={s.id} eintrag={s} aktiv={wahl?.sperma === s.id} onClick={() => setze({ sperma: wahl?.sperma === s.id ? null : s.id })} />
            ))}
          </div>
        )}
      </Feld>

      <Feld nummer={12} titel="Wer nimmt auf">
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {QUELLEN.filter((q) => quelleListe.includes(q.id)).map((q) => (
            <Chip key={q.id} eintrag={q} aktiv={wahl?.quelle === q.id} onClick={() => setze({ quelle: q.id })} />
          ))}
        </div>
      </Feld>

      <div style={{ ...KARTE, background: "#f4f4f6" }}>
        <div style={LABEL}>Vorschau</div>
        {vorschau.map((z) => (
          <div key={z} style={{ fontSize: 12, marginTop: 2 }}>{z}</div>
        ))}
        {fehlt.length ? <div style={{ fontSize: 12, marginTop: 6, color: "#8a2b2b" }}>Es fehlt noch: {fehlt.join(", ")}</div> : null}
        <div style={{ ...HILFE, marginTop: 6 }}>Prompt, Negative und die Bildauswahl stehen rechts.</div>
      </div>
    </div>
  );
}

export default PromptBaukasten;