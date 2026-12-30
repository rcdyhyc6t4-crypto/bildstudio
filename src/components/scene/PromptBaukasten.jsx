import { Component, useEffect, useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";
import {
  ORTE, HALTUNGEN, AKTE, CAMS, QUELLEN,
  akteFuer, haltungenFuer, kamerasFuer, kamerasSortiert, istEdge,
  formatFuer, machbarkeit, toysFuer, quellenFuer,
  gesichtSichtbar, gesichtPflicht, GRENZE, NEG_MAX,
} from "../../lib/promptNeu.js";
import {
  leereWahl, buildPrompt, buildNeg, vorschauText, fehltListe, pruefe, refIds, nachziehen,
} from "../../lib/promptNeu.js";

const SPEICHER = "baukasten_wahl_v48";
const TEXT = "#1d1d1f";
const LEISE = "#6b6b70";
const RAND = "#e2e2e6";
const AKZENT = "#c2410c";

const lese = (s, ...felder) => {
  for (const f of felder) {
    const w = s?.[f];
    if (typeof w === "string" && w) return w.toLowerCase();
  }
  return "";
};

const istMann = (s) =>
  ["mann", "männlich", "maennlich", "man", "male", "m", "er", "du", "ich", "mich", "self", "herr"].includes(
    lese(s, "person", "geschlecht", "art", "typ", "rolle", "gender")
  );

const name = (s) => s?.label || s?.name || s?.titel || "Person";

const bildUrl = (b) => {
  if (!b) return null;
  if (typeof b === "string") return b;
  const kandidaten = [
    b.file_url, b.url, b.image_url, b.bild_url, b.src, b.thumbnail_url, b.thumb_url,
    b.pfad, b.path, b.link, b.bild?.url, b.bild?.file_url, b.datei?.url, b.asset?.url,
  ];
  return kandidaten.find((x) => typeof x === "string" && x) || null;
};

const laden = () => {
  try {
    const roh = localStorage.getItem(SPEICHER);
    if (!roh) return leereWahl();
    return { ...leereWahl(), ...JSON.parse(roh) };
  } catch {
    return leereWahl();
  }
};

const Knopf = ({ aktiv, gedimmt, children, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    style={{
      padding: "7px 11px",
      borderRadius: 8,
      border: aktiv ? `1px solid ${AKZENT}` : `1px solid ${RAND}`,
      background: aktiv ? "#fff1e8" : "#f5f5f7",
      color: gedimmt ? "#9a9aa0" : TEXT,
      fontStyle: gedimmt ? "italic" : "normal",
      fontSize: 13,
      cursor: "pointer",
      textAlign: "left",
    }}
  >
    {children}
  </button>
);

const Feld = ({ titel, hinweis, children }) => (
  <section style={{ marginBottom: 18 }}>
    <div style={{ fontSize: 12, letterSpacing: 0.6, color: LEISE, marginBottom: 6, textTransform: "uppercase" }}>{titel}</div>
    {hinweis ? <div style={{ fontSize: 12, color: "#9a9aa0", marginBottom: 8 }}>{hinweis}</div> : null}
    <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>{children}</div>
  </section>
);

const Bild = ({ b, aktiv, onClick, gesperrt }) => {
  const u = bildUrl(b);
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={gesperrt}
      title={b?.id}
      style={{
        padding: 0,
        width: 60,
        height: 60,
        border: aktiv ? `2px solid ${AKZENT}` : `1px solid ${RAND}`,
        borderRadius: 8,
        overflow: "hidden",
        background: "#eeeef1",
        cursor: gesperrt ? "default" : "pointer",
        opacity: gesperrt ? 0.7 : 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 10,
        color: LEISE,
      }}
    >
      {u ? (
        <img src={u} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
      ) : (
        "kein Bild"
      )}
    </button>
  );
};

const KameraBild = ({ klasse }) => {
  const punkt = {
    selbst: { left: "50%", bottom: 6 },
    nah: { left: "50%", bottom: 22 },
    oben: { left: "50%", top: 6 },
    seitlich: { left: 8, top: "50%" },
    vorn: { left: "50%", top: 6 },
    hinten: { left: "50%", bottom: 6 },
    sie: { left: 8, top: "50%" },
  }[klasse] || { left: "50%", top: 6 };

  return (
    <div style={{ position: "relative", width: 86, height: 60, border: `1px solid ${RAND}`, borderRadius: 6, background: "#f5f5f7" }}>
      <div style={{ position: "absolute", left: 26, top: 20, width: 34, height: 20, borderRadius: 10, background: "#dcdce1" }} />
      <div style={{ position: "absolute", width: 8, height: 8, borderRadius: 4, background: AKZENT, ...punkt }} />
    </div>
  );
};

const SchnittBild = ({ format }) => {
  const w = format === "9:16" ? 34 : format === "16:9" ? 76 : 56;
  const h = format === "9:16" ? 60 : format === "16:9" ? 43 : 42;
  return (
    <div style={{ width: 86, height: 64, display: "flex", alignItems: "center", justifyContent: "center", border: `1px solid ${RAND}`, borderRadius: 6, background: "#f5f5f7" }}>
      <div style={{ width: w, height: h, border: `2px solid ${AKZENT}`, borderRadius: 3 }} />
    </div>
  );
};

const HintenBild = () => (
  <div style={{ position: "relative", width: 86, height: 60, border: `1px solid ${RAND}`, borderRadius: 6, background: "#f5f5f7" }}>
    <div style={{ position: "absolute", left: 30, top: 14, width: 26, height: 34, borderRadius: 8, background: "#dcdce1" }} />
    <div style={{ position: "absolute", left: 41, top: 4, width: 6, height: 10, borderRadius: 3, background: AKZENT }} />
  </div>
);

const ZurueckBild = () => (
  <div style={{ position: "relative", width: 86, height: 60, border: `1px solid ${RAND}`, borderRadius: 6, background: "#f5f5f7" }}>
    <div style={{ position: "absolute", left: 12, top: 16, width: 26, height: 30, borderRadius: 8, background: "#dcdce1" }} />
    <div style={{ position: "absolute", right: 12, top: 16, width: 26, height: 30, borderRadius: 8, background: "#dcdce1" }} />
    <div style={{ position: "absolute", left: 41, top: 27, width: 8, height: 8, borderRadius: 4, background: AKZENT }} />
  </div>
);

const RimBild = () => (
  <div style={{ position: "relative", width: 86, height: 60, border: `1px solid ${RAND}`, borderRadius: 6, background: "#f5f5f7" }}>
    <div style={{ position: "absolute", left: 34, top: 10, width: 22, height: 22, borderRadius: 11, background: "#dcdce1" }} />
    <div style={{ position: "absolute", left: 40, top: 36, width: 10, height: 10, borderRadius: 5, background: AKZENT }} />
  </div>
);

const Vorschau = ({ wahl }) => {
  const cam = CAMS.find((c) => c.id === wahl.cam);
  return (
    <div style={{ border: `1px solid ${RAND}`, borderRadius: 10, padding: 12, background: "#fafafa", marginBottom: 14 }}>
      <div style={{ display: "flex", gap: 10, marginBottom: 10, flexWrap: "wrap" }}>
        <KameraBild klasse={cam?.klasse} />
        <SchnittBild format={formatFuer(wahl.cam)} />
        {cam?.klasse === "hinten" ? <HintenBild /> : null}
        {cam?.klasse === "selbst" ? <ZurueckBild /> : null}
        {wahl.akt === "rimming" ? <RimBild /> : null}
      </div>
      <pre style={{ margin: 0, fontSize: 12.5, lineHeight: 1.55, color: TEXT, whiteSpace: "pre-wrap", fontFamily: "inherit" }}>
        {vorschauText(wahl)}
      </pre>
      {wahl.cam && wahl.haltung && !gesichtSichtbar(wahl.cam, wahl.haltung) ? (
        <div style={{ marginTop: 8, fontSize: 12, color: "#a56a20" }}>Kein Gesicht im Bild.</div>
      ) : wahl.haltung && gesichtPflicht(wahl.haltung) ? (
        <div style={{ marginTop: 8, fontSize: 12, color: "#2f7a4a" }}>Ihr Gesicht muss im Bild sein.</div>
      ) : null}
    </div>
  );
};

class Schutz extends Component {
  constructor(p) {
    super(p);
    this.state = { fehler: null };
  }
  static getDerivedStateFromError(fehler) {
    return { fehler };
  }
  render() {
    if (this.state.fehler) {
      return (
        <div style={{ padding: 14, color: "#a03030", fontSize: 13 }}>
          Fehler im Baukasten: {String(this.state.fehler?.message || this.state.fehler)}
          <button type="button" onClick={() => this.setState({ fehler: null })} style={{ marginLeft: 10, cursor: "pointer" }}>
            neu
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function Baukasten({ saetze = [], onSend }) {
  const [wahl, setWahl] = useState(laden);
  const [offen, setOffen] = useState(false);
  const [personen, setPersonen] = useState([]);
  const [ladeFehler, setLadeFehler] = useState(null);
  const [sieBilder, setSieBilder] = useState([]);
  const [mannBild, setMannBild] = useState(null);

  useEffect(() => {
    let weg = false;
    (async () => {
      try {
        const liste = await base44.entities.IdentitySet.list();
        if (!weg) setPersonen(Array.isArray(liste) ? liste : []);
      } catch (e) {
        if (!weg) {
          setPersonen(saetze || []);
          setLadeFehler(String(e?.message || e));
        }
      }
    })();
    return () => {
      weg = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const alle = useMemo(() => personen.filter(Boolean), [personen]);
  const maenner = useMemo(() => alle.filter(istMann), [alle]);
  const frauen = useMemo(() => alle.filter((p) => !istMann(p)), [alle]);

  const standard = useMemo(() => frauen.find((p) => p.is_default) || frauen[0] || null, [frauen]);
  const mann = useMemo(() => maenner.find((p) => p.is_default) || maenner[0] || null, [maenner]);

  useEffect(() => {
    setWahl((w) => nachziehen({ ...w, sieSet: w.sieSet || standard || null }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [standard?.id]);

  useEffect(() => {
    const id = mann?.ref_ids?.[0];
    if (!id) return;
    setWahl((w) => (w.erBild ? w : nachziehen({ ...w, erBild: id })));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mann?.id]);

  useEffect(() => {
    let weg = false;
    const id = mann?.ref_ids?.[0];
    if (!id) {
      setMannBild(null);
      return;
    }
    (async () => {
      try {
        const b = await base44.entities.ImageAsset.get(id);
        if (!weg) setMannBild(b || null);
      } catch {
        if (!weg) setMannBild(null);
      }
    })();
    return () => {
      weg = true;
    };
  }, [mann?.id]);

  const sieRefs = wahl.sieSet?.ref_ids || [];
  const sieRefKey = sieRefs.join(",");

  useEffect(() => {
    let weg = false;
    if (!sieRefs.length) {
      setSieBilder([]);
      return;
    }
    (async () => {
      try {
        const roh = await Promise.all(sieRefs.map((id) => base44.entities.ImageAsset.get(id).catch(() => null)));
        if (!weg) setSieBilder(roh.filter(Boolean));
      } catch {
        if (!weg) setSieBilder([]);
      }
    })();
    return () => {
      weg = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wahl.sieSet?.id, sieRefKey]);

  useEffect(() => {
    try {
      localStorage.setItem(SPEICHER, JSON.stringify(wahl));
    } catch {
      /* voll, egal */
    }
  }, [wahl]);

  const setze = (patch) => setWahl((w) => nachziehen({ ...w, ...patch }));

  const waehleFrau = (p) => setWahl((w) => nachziehen({ ...w, sieSet: { ...p, ref_ids: p.ref_ids || [] } }));
  const nurDiesesBild = (b) => setWahl((w) => nachziehen({ ...w, sieSet: { ...w.sieSet, ref_ids: [b.id] } }));
  const alleBilder = (p) => setWahl((w) => nachziehen({ ...w, sieSet: { ...w.sieSet, ref_ids: p.ref_ids || [] } }));

  const setOrt = (id) => setWahl((w) => nachziehen({ ...w, ort: id, haltung: null, akt: null }));
  const setHaltung = (id) => setWahl((w) => nachziehen({ ...w, haltung: id, akt: null }));
  const setAkt = (id) => {
    const a = AKTE.find((x) => x.id === id);
    setWahl((w) =>
      nachziehen({
        ...w,
        akt: id,
        loch: a?.loch === "a" ? "a" : a?.loch === "m" ? "v" : a?.loch || w.loch,
        tiefe: a?.tiefe ? 1 : 0,
        toy: a?.id === "toy_v" || a?.id === "toy_a" ? w.toy : null,
      })
    );
  };

  const haltungen = haltungenFuer(wahl.ort, wahl.akt, wahl.quelle);
  const akte = akteFuer(wahl.ort, wahl.haltung, wahl.quelle);
  const kameras = kamerasSortiert(kamerasFuer(wahl.akt, wahl.ort, wahl.haltung, wahl.quelle), wahl.akt);
  const quellen = quellenFuer(wahl);
  const akt = AKTE.find((a) => a.id === wahl.akt);

  const prompt = useMemo(() => buildPrompt(wahl), [wahl]);
  const neg = useMemo(() => buildNeg(wahl), [wahl]);
  const fehlt = fehltListe(wahl);
  const ok = pruefe(wahl).ok;

  const gruppen = ["Ich filme", "Handy steht", "Sie hält"];

  const senden = () => {
    if (!ok) return;
    onSend?.({ prompt, neg, refIds: refIds(wahl), wahl });
  };

  return (
    <div
      style={{
        padding: 14,
        background: "#fff",
        color: TEXT,
        boxSizing: "border-box",
        maxHeight: "calc(100vh - 88px)",
        overflowY: "auto",
        overflowX: "hidden",
        WebkitOverflowScrolling: "touch",
      }}
    >
      <Feld titel="Frau" hinweis={frauen.length ? null : ladeFehler ? `Laden fehlgeschlagen: ${ladeFehler}` : "Keine Frau in den Referenzen."}>
        {frauen.map((p) => (
          <Knopf key={p.id} aktiv={wahl.sieSet?.id === p.id} onClick={() => waehleFrau(p)}>
            {name(p)}
          </Knopf>
        ))}
      </Feld>

      {wahl.sieSet ? (
        <Feld titel="Ihre Referenzen" hinweis={sieRefs.length > 1 ? "Ein Klick nimmt nur dieses Bild." : null}>
          {sieBilder.map((b) => (
            <Bild
              key={b.id}
              b={b}
              aktiv={sieRefs.length === 1 && sieRefs[0] === b.id}
              onClick={() => nurDiesesBild(b)}
            />
          ))}
          {sieRefs.length > 1 ? <Knopf onClick={() => alleBilder(wahl.sieSet)}>alle</Knopf> : null}
          {!sieRefs.length ? <span style={{ fontSize: 12.5, color: "#a56a20" }}>An diesem Satz ist kein Bild als Referenz markiert.</span> : null}
        </Feld>
      ) : null}

      <Feld titel="Deine Referenz">
        {mannBild ? <Bild b={mannBild} aktiv gesperrt /> : null}
        <span style={{ fontSize: 12.5, color: mannBild ? "#6b6b70" : "#a56a20", width: "100%" }}>
          {mann ? `${name(mann)} · automatisch, einmal` : "Keine eigene Person in den Referenzen."}
        </span>
      </Feld>

      <Feld titel="Ort">
        {ORTE.map((o) => (
          <Knopf key={o.id} aktiv={wahl.ort === o.id} onClick={() => setOrt(o.id)}>
            {o.label}
          </Knopf>
        ))}
      </Feld>

      {wahl.ort ? (
        <Feld titel="Stellung" hinweis={haltungen.length ? null : "An diesem Ort gibt es keine passende Stellung."}>
          {haltungen.map((h) => (
            <Knopf key={h.id} aktiv={wahl.haltung === h.id} onClick={() => setHaltung(h.id)}>
              {h.label}
            </Knopf>
          ))}
        </Feld>
      ) : null}

      {wahl.haltung ? (
        <Feld titel="Handlung" hinweis={akte.length ? null : "Diese Kombination geht nicht."}>
          {akte.map((a) => (
            <Knopf key={a.id} aktiv={wahl.akt === a.id} onClick={() => setAkt(a.id)}>
              {a.label}
            </Knopf>
          ))}
        </Feld>
      ) : null}

      {akt?.tiefe && wahl.akt !== "anreiben" ? (
        <Feld titel="Tiefe">
          {[0, 1, 2, 3].map((t) => (
            <Knopf key={t} aktiv={wahl.tiefe === t} onClick={() => setze({ tiefe: t })}>
              {["anreiben", "halb", "ganz", "tief"][t]}
            </Knopf>
          ))}
        </Feld>
      ) : null}

      {akt && (akt.id.startsWith("fingern") || akt.id.startsWith("er_fingert")) ? (
        <>
          <Feld titel="Hand">
            <Knopf aktiv={wahl.hand === "r"} onClick={() => setze({ hand: "r" })}>
              rechte Hand
            </Knopf>
            <Knopf aktiv={wahl.hand === "l"} onClick={() => setze({ hand: "l" })}>
              linke Hand
            </Knopf>
          </Feld>
          <Feld titel="Anzahl Finger">
            {[1, 2, 3].map((n) => (
              <Knopf key={n} aktiv={wahl.anzahl === n} onClick={() => setze({ anzahl: n })}>
                {n}
              </Knopf>
            ))}
          </Feld>
        </>
      ) : null}

      {akt?.id === "toy_v" || akt?.id === "toy_a" ? (
        <Feld titel="Toy">
          {toysFuer(akt.loch).map((t) => (
            <Knopf key={t.id} aktiv={wahl.toy === t.id} onClick={() => setze({ toy: t.id })}>
              {t.label}
            </Knopf>
          ))}
        </Feld>
      ) : null}

      {quellen.length ? (
        <Feld titel="Wer filmt">
          {QUELLEN.filter((q) => quellen.includes(q.id)).map((q) => (
            <Knopf key={q.id} aktiv={wahl.quelle === q.id} onClick={() => setze({ quelle: q.id })}>
              {q.label}
            </Knopf>
          ))}
        </Feld>
      ) : null}

      {wahl.akt ? (
        <Feld titel="Kamera">
          {gruppen.map((g) => {
            const klar = kameras.filter((c) => c.gruppe === g && !istEdge(wahl.akt, c.id));
            if (!klar.length) return null;
            return (
              <div key={g} style={{ display: "flex", flexWrap: "wrap", gap: 7, width: "100%" }}>
                {klar.map((c) => (
                  <Knopf key={c.id} aktiv={wahl.cam === c.id} onClick={() => setze({ cam: c.id })}>
                    {c.label}
                  </Knopf>
                ))}
              </div>
            );
          })}
          {kameras.some((c) => istEdge(wahl.akt, c.id)) ? (
            <div style={{ width: "100%", marginTop: 6 }}>
              <div style={{ fontSize: 11, color: LEISE, marginBottom: 5 }}>Auch möglich, aber knapp im Bild</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
                {kameras
                  .filter((c) => istEdge(wahl.akt, c.id))
                  .map((c) => (
                    <Knopf key={c.id} gedimmt aktiv={wahl.cam === c.id} onClick={() => setze({ cam: c.id })}>
                      {c.label}
                    </Knopf>
                  ))}
              </div>
            </div>
          ) : null}
        </Feld>
      ) : null}

      {machbarkeit(wahl.akt, wahl.ort, wahl.haltung).length ? (
        <div style={{ border: `1px solid ${RAND}`, borderRadius: 10, padding: 10, marginBottom: 14, fontSize: 12, color: LEISE, background: "#fafafa" }}>
          <div style={{ marginBottom: 4, color: TEXT }}>Was diese Szene hergibt</div>
          {machbarkeit(wahl.akt, wahl.ort, wahl.haltung).map((z) => (
            <div key={z}>– {z}</div>
          ))}
        </div>
      ) : null}

      <Vorschau wahl={wahl} />

      <div style={{ fontSize: 12, color: LEISE, marginBottom: 10 }}>
        Prompt {prompt.length}/{GRENZE} · Negativ {neg.length}/{NEG_MAX}
      </div>

      <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 12, flexWrap: "wrap" }}>
        <button
          type="button"
          disabled={!ok}
          onClick={senden}
          style={{
            padding: "9px 16px",
            borderRadius: 8,
            border: `1px solid ${AKZENT}`,
            background: ok ? AKZENT : "#e5e5ea",
            color: ok ? "#fff" : "#8a8a90",
            fontSize: 13.5,
            cursor: ok ? "pointer" : "not-allowed",
          }}
        >
          Prompt übernehmen
        </button>
        <button type="button" onClick={() => setOffen((o) => !o)} style={{ background: "none", border: "none", color: LEISE, fontSize: 12.5, cursor: "pointer" }}>
          {offen ? "Text zuklappen" : "Text zeigen"}
        </button>
        {fehlt.length ? <span style={{ fontSize: 12.5, color: "#a56a20" }}>Fehlt: {fehlt.join(", ")}</span> : null}
      </div>

      {offen ? (
        <div style={{ fontSize: 12, lineHeight: 1.55, color: TEXT, whiteSpace: "pre-wrap", background: "#fafafa", border: `1px solid ${RAND}`, borderRadius: 8, padding: 10 }}>
          <div style={{ color: AKZENT, marginBottom: 4 }}>Prompt</div>
          {prompt}
          <div style={{ color: AKZENT, margin: "10px 0 4px" }}>Negativ</div>
          {neg}
        </div>
      ) : null}
    </div>
  );
}

export default function PromptBaukasten(props) {
  return (
    <Schutz>
      <Baukasten {...props} />
    </Schutz>
  );
}