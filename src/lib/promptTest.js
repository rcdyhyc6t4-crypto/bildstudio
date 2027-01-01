// src/lib/promptTest.js
// Prueft Stellungen, Handlungen, Kameras und Referenzen mit vollstaendigen
// Testpersonen. Dadurch baut baueAlles wirklich jeden Prompt.
// Rimming, Blasen mit Finger und Toys werden zusaetzlich gezielt geprueft.

import {
  AKTE, ANAL_ANKER, CAMS, DOPPEL_ANKER, ER_LAGEN, GRENZE, HALTUNGEN,
  KAMERA_TEXT, KLEIDUNG, LECK_A_ANKER, NEG_MAX, NEGREF, ORTE,
  PO_DILDO_ANKER, PO_STRAP_ANKER, PRUEFUNG, PROST_ANKER, REFERENZ,
  SIE_LAGEN, SPIELARTEN, TOY_ANKER_V, VIB_ANKER,
  akteFuerPosition, allein, andere, baueAlles, buildNeg, camId,
  gesichtErlaubt, haltungVon, kamerasFuer, kameraText, lageText,
  nachziehen, positionenFuer, pruefeWahl, refPlan,
} from "@/lib/promptNeu";

const MAX = 300;
const TEST_ANDERER = "test-anderer-mann";

const SIE_KOPF_AKTE = new Set([
  "rimmen", "rimmen_hand", "blasen", "blasen_tief", "blasen_prost",
  "fremd_blasen", "sechzig_neun", "zwei_maenner", "spitroast", "gangbang",
]);
const ER_KOPF_AKTE = new Set([
  "lecken_p", "lecken_a", "facesitting", "sechzig_neun", "fremd_lecken",
]);
const SIE_RIM_AKTE = new Set(["rimmen", "rimmen_hand"]);
const ER_RIM_AKTE = new Set(["lecken_a"]);
const RIM_AKTE = new Set([...SIE_RIM_AKTE, ...ER_RIM_AKTE]);

const RIM_CAM = {
  rimmen: "rim",
  rimmen_hand: "rim_hand",
  lecken_a: "rim_ihr",
};

const ortIds = () => ORTE.map((o) => o.id);
const spielIds = () => SPIELARTEN.map((s) => s.id);
const sieIds = new Set(SIE_LAGEN.map((l) => l.id));
const erIds = new Set(ER_LAGEN.map((l) => l.id));
const kleidIds = new Set(KLEIDUNG.map((k) => k.id));

const mitPersonen = (w = {}) => ({
  sieSet: { id: "test-sie" },
  erSet: { id: "test-er" },
  andereMann: [TEST_ANDERER],
  bilder: ["test-sie-bild"],
  meine: ["test-er-bild"],
  ...w,
});

const ziehen = (w) => nachziehen(mitPersonen(w));
const bauen = (w) => baueAlles(mitPersonen(w));

function passendeHaltung(akt, ort = "bett") {
  return HALTUNGEN.find((h) => h.orte.includes(ort) && h.akt.includes(akt)) ?? null;
}

function wahlFuerAkt(akt, ort = "bett", extra = {}) {
  const h = passendeHaltung(akt, ort);
  if (!h) return null;
  return {
    spielart: h.spielart,
    ort,
    haltung: h.id,
    akt,
    ...extra,
  };
}

const kleidText = (w) => {
  const ids = Array.isArray(w?.kleidung)
    ? w.kleidung
    : (w?.kleidung ? [w.kleidung] : []);
  return ids
    .map((id) => KLEIDUNG.find((k) => k.id === id)?.text)
    .filter(Boolean)
    .join(", ");
};

function grund(w, r) {
  const m = [];
  const p = String(r.prompt ?? "");
  const n = String(r.negative ?? "");

  if (!p) m.push("kein Prompt gebaut");
  if (!w.haltung) m.push("Stellung verloren");
  if (!w.akt) m.push("Handlung verloren");
  if (!w.cam) m.push("Standpunkt verloren");

  const h = haltungVon(w.haltung);
  if (h && w.ort && !h.orte.includes(w.ort)) {
    m.push(`Stellung ${w.haltung} am Ort ${w.ort} nicht erlaubt`);
  }
  if (h && w.akt && !h.akt.includes(w.akt)) {
    m.push(`Handlung ${w.akt} gehoert nicht zu ${h.id}`);
  }

  const a = AKTE.find((x) => x.id === w.akt);

  if (p.length > GRENZE) m.push(`Prompt zu lang: ${p.length}/${GRENZE}`);
  if (n.length > NEG_MAX) m.push(`Negativ zu lang: ${n.length}/${NEG_MAX}`);

  if (h && !p.includes(lageText(h))) m.push("Lage fehlt im Prompt");
  if (a?.sichtbar && !p.includes(a.sichtbar)) m.push("Sichtbarkeit fehlt im Prompt");
  if (a?.text && !p.includes(a.text)) m.push("Handlungstext fehlt im Prompt");

  if (!p.includes(REFERENZ)) m.push("Referenzzeile fehlt im Prompt");
  if (!n.includes(NEGREF[0])) m.push("Referenz-Negative fehlen");
  if (!/rasiert/i.test(p)) m.push("rasiert fehlt im Prompt");
  if (!/kein Schamhaar/i.test(n)) m.push("kein Schamhaar fehlt im Negativ");

  const kt = kleidText(w);
  if (kt && !p.includes(kt)) m.push("Kleidung fehlt im Prompt");

  if (/liegt auf|oben auf|aufgelegt/.test(p)) {
    m.push("Glied oder Toy liegt auf statt eingefuehrt");
  }

  if (a?.werkzeug === "glied" && a?.loch === "v") {
    if (!/in ihrer Scheide/i.test(p)) m.push("Glied nicht in der Scheide verankert");
    if (!/ausserhalb der Scheide/i.test(n)) m.push("Glied-aussen nicht ausgeschlossen");
  }

  if (allein(w)) {
    if (/@Image2|ein anderer Mann/i.test(p)) m.push("allein, aber zweite Person im Prompt");
  } else if (!/sie|ihr|er|ihm/i.test(p)) {
    m.push("Paar, aber Personen fehlen im Prompt");
  }

  if (andere(w)) {
    if (!/anderer Mann/i.test(p)) m.push("anderer Mann fehlt im Prompt");
    if (/keine dritte Person/i.test(n)) m.push("dritte Person trotz anderem Mann ausgeschlossen");
    const plan = refPlan(w);
    if (plan.er[0] !== TEST_ANDERER) m.push("Fremdmann-Referenz nicht verwendet");
  }

  const sieKopfPflicht = SIE_KOPF_AKTE.has(w.akt);
  const erKopfPflicht = ER_KOPF_AKTE.has(w.akt);
  const sieRim = SIE_RIM_AKTE.has(w.akt);
  const erRim = ER_RIM_AKTE.has(w.akt);

  if (w.gesichtSie === "sichtbar" && !sieRim && !/Ihr Gesicht sichtbar/i.test(p)) {
    m.push("ihr Gesicht fehlt im Prompt");
  }
  if (w.gesichtSie !== "sichtbar" && !sieKopfPflicht && !/Kopf der Frau im Bild/i.test(n)) {
    m.push("ihr Kopf nicht ausgeschlossen");
  }
  if (sieKopfPflicht) {
    if (/Kopf der Frau im Bild/i.test(n)) m.push("benoetigter Frauenkopf im Negativ");
    if (/Ihr Kopf ausserhalb/i.test(p)) m.push("benoetigter Frauenkopf ausserhalb");
  }

  if (!allein(w)) {
    if (w.gesichtEr === "sichtbar" && !erRim && !/Sein Gesicht sichtbar/i.test(p)) {
      m.push("sein Gesicht fehlt im Prompt");
    }
    if (w.gesichtEr !== "sichtbar" && !erKopfPflicht && !/Kopf des Mannes im Bild/i.test(n)) {
      m.push("sein Kopf nicht ausgeschlossen");
    }
    if (erKopfPflicht) {
      if (/Kopf des Mannes im Bild/i.test(n)) m.push("benoetigter Männerkopf im Negativ");
      if (/Sein Kopf ausserhalb/i.test(p)) m.push("benoetigter Männerkopf ausserhalb");
    }
  }

  if (RIM_AKTE.has(w.akt)) {
    const cam = RIM_CAM[w.akt];
    const anker = sieRim ? ANAL_ANKER : LECK_A_ANKER;
    if (w.cam !== cam) m.push(`falscher Rimming-Winkel: ${w.cam} statt ${cam}`);
    if (!p.includes(KAMERA_TEXT[cam])) m.push("spezielle Rimming-Kamera fehlt");
    if (!p.includes(anker)) m.push("sichtbarer Zungenkontakt fehlt");
    if (!/ausgestreckt/i.test(p)) m.push("ausgestreckte Zunge fehlt");
    if (!/kein Abstand zwischen Zungenspitze und Anus/i.test(p)) m.push("Zungenabstand nicht ausgeschlossen");
    if (sieRim && !/sie kniet hinter ihm/i.test(p)) m.push("sie ist nicht hinter ihm");
    if (erRim && !/er kniet hinter ihr/i.test(p)) m.push("er ist nicht hinter ihr");
  }

  // Andere Oralakte duerfen nicht den frueheren gemeinsamen Anus-Anker erben.
  if (a?.werkzeug === "zunge" && !RIM_AKTE.has(w.akt)) {
    if (p.includes(ANAL_ANKER) || p.includes(LECK_A_ANKER)) {
      m.push("falscher Anus-Anker bei anderer Oral-Handlung");
    }
  }

  if (w.akt === "blasen_prost") {
    if (w.cam !== "prost_blasen") m.push("falscher Winkel fuer Blasen mit Finger");
    if (!p.includes(KAMERA_TEXT.prost_blasen)) m.push("Blasen-Finger-Kamera fehlt");
    if (!p.includes(PROST_ANKER)) m.push("Finger nicht in seinem Anus verankert");
    if (!/Mund um seinen Schaft/i.test(p)) m.push("Mundkontakt fehlt");
    if (/Kopf der Frau im Bild/i.test(n)) m.push("Frauenkopf trotz Blasen ausgeschlossen");
  }

  if (a?.werkzeug === "toy") {
    if (!w.toy) m.push("Toy-Handlung ohne Toy");
    if (/kein Toy/i.test(n)) m.push("Toy im Negativ trotz Toy-Handlung");
    if (w.akt === "gurt") {
      if (!p.includes(PO_STRAP_ANKER)) m.push("Strap nicht in seinem Anus verankert");
      if (/kein Gurt sichtbar/i.test(n)) m.push("Gurt beim Pegging ausgeschlossen");
    } else if (w.akt === "doppelpenetration") {
      if (!p.includes(DOPPEL_ANKER)) m.push("Doppelpenetration nicht eindeutig verankert");
    } else if (w.akt === "vibrator_klit") {
      if (!p.includes(VIB_ANKER)) m.push("Vibrator nicht an der Klitoris");
    } else if (a.loch === "a") {
      if (!p.includes(PO_DILDO_ANKER)) m.push("Toy nicht in ihrem Anus verankert");
    } else if (!p.includes(TOY_ANKER_V)) {
      m.push("Toy nicht in ihrer Scheide verankert");
    }
  }

  for (const f of pruefeWahl(w)) m.push(`Wahl: ${f}`);
  return m;
}

function schiebe(bericht, fall, maengel) {
  bericht.geprueft += 1;
  if (!maengel.length) return;
  if (bericht.fehler.length < MAX) {
    bericht.fehler.push(`${fall} — ${[...new Set(maengel)].join("; ")}`);
  }
}

/* --------------------------------------------------------------- Kurzlauf */

export function kurzLauf() {
  const bericht = { geprueft: 0, fehler: [] };

  for (const ort of ortIds()) {
    for (const spielart of spielIds()) {
      const stellungen = positionenFuer(ort, spielart);
      if (!stellungen.length) continue;

      for (const h of stellungen) {
        const akte = akteFuerPosition(h.id, spielart);
        if (!akte.length) {
          schiebe(bericht, `${ort}/${spielart}/${h.id}`, ["keine Handlung"]);
          continue;
        }

        for (const a of akte) {
          const w = ziehen({ spielart, ort, haltung: h.id, akt: a.id });
          const r = baueAlles(w);
          const m = grund(w, r);
          schiebe(bericht, `${ort}/${spielart}/${h.id}/${a.id}`, m);
        }
      }
    }
  }

  return bericht.fehler;
}

/* ---------------------------------------------------------------- Langlauf */

export function langLauf() {
  const bericht = { geprueft: 0, fehler: [] };

  for (const ort of ortIds()) {
    for (const spielart of spielIds()) {
      for (const h of positionenFuer(ort, spielart)) {
        for (const a of akteFuerPosition(h.id, spielart)) {
          const cams = kamerasFuer(a.id, ort, h.id, "verdeckt", null, spielart === "allein");

          if (!cams.length) {
            schiebe(bericht, `${ort}/${spielart}/${h.id}/${a.id}`, ["kein Winkel"]);
            continue;
          }

          const texte = new Set();
          for (const c of cams) {
            const w = ziehen({ spielart, ort, haltung: h.id, akt: a.id, cam: c.id });
            const r = baueAlles(w);
            const m = grund(w, r);
            if (camId(w) !== c.id) m.push(`Wunschwinkel ${c.id} verworfen`);
            if (!String(r.prompt ?? "").includes(kameraText(w))) m.push("Kameratext fehlt");
            texte.add(String(r.prompt ?? ""));
            schiebe(bericht, `${ort}/${spielart}/${h.id}/${a.id}/${c.id}`, m);
          }

          if (cams.length > 1 && texte.size < 2) {
            schiebe(bericht, `${ort}/${spielart}/${h.id}/${a.id}`, ["Winkel ohne Unterschied"]);
          }
        }
      }
    }
  }

  return bericht.fehler;
}

/* --------------------------------------------------------------- Ortprobe */

export function orteProbe() {
  const bericht = { geprueft: 0, fehler: [] };

  for (const ort of ortIds()) {
    for (const spielart of spielIds()) {
      const stellungen = positionenFuer(ort, spielart);
      if (!stellungen.length) {
        schiebe(bericht, `${ort}/${spielart}`, ["Ort ohne Stellung"]);
        continue;
      }

      for (const h of stellungen) {
        const w = ziehen({ spielart, ort, haltung: h.id });
        const r = baueAlles(w);
        const p = String(r.prompt ?? "");
        const m = [];

        if (!p) m.push("nichts gebaut");
        if (w.haltung !== h.id) m.push(`Stellung ersetzt: ${h.id} -> ${w.haltung}`);
        if (ort === "wald" && /matratze|bettdecke|kopfteil|laken/i.test(p)) m.push("Bett im Wald");
        if ((ort === "auto" || ort === "dusche") && /ausgestreckt|breit ausgebreitet/i.test(p)) {
          m.push(`zu weit ausgebreitet fuer ${ort}`);
        }
        if ((ort === "wald" || ort === "strand") && /fensterlicht|deckenschatten|stehlampe/i.test(p)) {
          m.push(`Innenlicht draussen bei ${ort}`);
        }

        schiebe(bericht, `${ort}/${spielart}/${h.id}`, m);
      }
    }
  }

  return bericht.fehler;
}

/* ------------------------------------------------------------ Rimmingprobe */

export function rimmingProbe() {
  const bericht = { geprueft: 0, fehler: [] };

  for (const ort of ortIds()) {
    for (const spielart of spielIds()) {
      for (const h of positionenFuer(ort, spielart)) {
        for (const a of akteFuerPosition(h.id, spielart)) {
          if (!RIM_AKTE.has(a.id)) continue;

          const cams = kamerasFuer(a.id, ort, h.id, "verdeckt", null, false);
          if (cams.length !== 1 || cams[0].id !== RIM_CAM[a.id]) {
            schiebe(bericht, `${ort}/${spielart}/${h.id}/${a.id}`, ["Rimming hat nicht genau seinen Spezialwinkel"]);
            continue;
          }

          for (const c of cams) {
            const w = ziehen({ spielart, ort, haltung: h.id, akt: a.id, cam: c.id });
            const r = baueAlles(w);
            const m = grund(w, r);
            schiebe(bericht, `${ort}/${spielart}/${h.id}/${a.id}/${c.id}`, m);
          }
        }
      }
    }
  }

  if (!bericht.geprueft) bericht.fehler.push("kein einziger Rimming-Akt gefunden");
  return bericht.fehler;
}

/* ------------------------------------------- Gezielte Kontakt- und Kopfprobe */

export function kontaktProbe() {
  const bericht = { geprueft: 0, fehler: [] };

  // Auch die unmoegliche Auswahl "Kopf ausserhalb" muss automatisch korrigiert
  // werden. Beide Rimming-Stellungen und beide Blasen-Positionen werden getestet.
  const faelle = [
    { spielart: "bei_mir", ort: "bett", haltung: "rimmen", akt: "rimmen", gesichtSie: "aus" },
    { spielart: "bei_mir", ort: "bett", haltung: "rimmen_bauch", akt: "rimmen", gesichtSie: "aus" },
    { spielart: "bei_mir", ort: "bett", haltung: "rimmen", akt: "rimmen_hand", gesichtSie: "aus" },
    { spielart: "bei_ihr", ort: "bett", haltung: "anilingus", akt: "lecken_a", gesichtEr: "aus" },
    { spielart: "bei_mir", ort: "bett", haltung: "blasen", akt: "blasen_prost", gesichtSie: "aus" },
    { spielart: "bei_mir", ort: "bett", haltung: "blasen_sitz", akt: "blasen_prost", gesichtSie: "aus" },
  ];

  for (const fall of faelle) {
    const w = ziehen(fall);
    const r = baueAlles(w);
    const m = grund(w, r);

    if (SIE_KOPF_AKTE.has(fall.akt) && w.gesichtSie === "aus") {
      m.push("Frauenkopf blieb trotz Kontakt ausserhalb");
    }
    if (ER_KOPF_AKTE.has(fall.akt) && w.gesichtEr === "aus") {
      m.push("Männerkopf blieb trotz Kontakt ausserhalb");
    }

    schiebe(bericht, JSON.stringify(fall), m);
  }

  // Der fruehere gemeinsame Zungenanker darf bei keiner anderen Oral-Handlung
  // mehr auftauchen.
  for (const akt of ["blasen", "blasen_tief", "lecken_p", "facesitting", "sechzig_neun", "fremd_blasen", "fremd_lecken"]) {
    const fall = wahlFuerAkt(akt);
    if (!fall) {
      schiebe(bericht, akt, ["keine passende Stellung"]);
      continue;
    }
    const w = ziehen(fall);
    const r = baueAlles(w);
    schiebe(bericht, akt, grund(w, r));
  }

  return bericht.fehler;
}

/* ---------------------------------------------------------------- Toyprobe */

export function toyProbe() {
  const bericht = { geprueft: 0, fehler: [] };
  const akte = AKTE.filter((a) => a.werkzeug === "toy");

  for (const a of akte) {
    const fall = wahlFuerAkt(a.id);
    if (!fall) {
      schiebe(bericht, a.id, ["keine passende Stellung"]);
      continue;
    }

    // Bewusst ohne Toy-Auswahl: nachziehen muss das passende Toy setzen.
    const w = ziehen({ ...fall, toy: null });
    const r = baueAlles(w);
    const m = grund(w, r);
    if (!w.toy) m.push("keine automatische Toy-Auswahl");
    schiebe(bericht, a.id, m);
  }

  return bericht.fehler;
}

/* --------------------------------------------------------------- Wahlprobe */

export function wahlProbe() {
  const bericht = { geprueft: 0, fehler: [] };
  const faelle = [
    { spielart: "beide", ort: "wald", haltung: "missio", akt: "facesitting", cam: "pov" },
    { spielart: "beide", ort: "auto", haltung: "doggy_stehend", akt: "facesitting", cam: "total" },
    { spielart: "beide", ort: "bett", haltung: "doggy", akt: "rimmen", cam: "pov" },
    { spielart: "allein", ort: "bett", haltung: "allein_liegen", akt: "ficken", cam: "pov" },
    { spielart: "bei_mir", ort: "bett", haltung: "rimmen", akt: "doggy", cam: "pov" },
    { spielart: "andere", ort: "bett", haltung: "fremd_missio", akt: "fremd_ficken", cam: "pov" },
  ];

  for (const fall of faelle) {
    const w = ziehen(fall);
    const m = [];
    if (!w.haltung) m.push("keine Stellung");
    if (!w.akt) m.push("keine Handlung");
    if (w.haltung && !haltungVon(w.haltung)?.orte.includes(w.ort)) m.push("Stellung nicht auf den Ort gezogen");
    if (w.akt && w.haltung && !akteFuerPosition(w.haltung, w.spielart).includes(w.akt)) {
      m.push("Handlung nicht auf die Stellung gezogen");
    }
    schiebe(bericht, JSON.stringify(fall), m);
  }

  return bericht.fehler;
}

/* --------------------------------------------------------------- Lagenprobe */

export function lagenProbe() {
  const bericht = { geprueft: 0, fehler: [] };

  for (const h of HALTUNGEN) {
    const m = [];
    if (!sieIds.has(h.sie)) m.push(`Frau-Lage unbekannt: ${h.sie}`);
    if (h.spielart === "allein") {
      if (h.er) m.push("Allein mit Mann-Lage");
    } else if (!erIds.has(h.er)) {
      m.push(`Mann-Lage unbekannt: ${h.er}`);
    }
    if (!h.orte.length) m.push("kein Ort");
    if (!h.akt.length) m.push("keine Handlung");
    if (!h.cams.length) m.push("keine Kamera");
    schiebe(bericht, h.id, m);
  }

  if (!CAMS.length) bericht.fehler.push("keine Kameras vorhanden");
  return bericht.fehler;
}

/* ------------------------------------------------------------- Negativprobe */

export function negativProbe() {
  const bericht = { geprueft: 0, fehler: [] };

  for (const ort of ortIds()) {
    for (const spielart of spielIds()) {
      for (const h of positionenFuer(ort, spielart)) {
        for (const a of akteFuerPosition(h.id, spielart)) {
          const w = ziehen({ spielart, ort, haltung: h.id, akt: a.id });
          const n = buildNeg(w);
          const m = [];

          if (a.loch === "a" && /kein Analverkehr/i.test(n)) m.push("Analverbot im Analakt");
          if (a.loch !== "a" && !/kein Analverkehr/i.test(n)) m.push("Analverbot fehlt");
          if (a.id === "gurt" && /kein Gurt sichtbar/i.test(n)) m.push("Gurt im Negativ beim Pegging");
          if (a.id !== "gurt" && !/Gurt sichtbar/i.test(n)) m.push("Gurt nicht ausgeschlossen");

          if (SIE_RIM_AKTE.has(a.id) && /Kopf der Frau im Bild/i.test(n)) {
            m.push("Frauenkopf beim Rimming ausgeschlossen");
          }
          if (ER_RIM_AKTE.has(a.id) && /Kopf des Mannes im Bild/i.test(n)) {
            m.push("Männerkopf beim Rimming ausgeschlossen");
          }
          if (a.id === "blasen_prost" && /Kopf der Frau im Bild/i.test(n)) {
            m.push("Frauenkopf beim Blasen mit Finger ausgeschlossen");
          }

          if (allein(w) && !/keine zweite Person/i.test(n)) m.push("Allein ohne Ausschluss der zweiten Person");
          if (!allein(w) && !andere(w) && /keine zweite Person/i.test(n)) m.push("Paar mit Ausschluss der zweiten Person");
          if (andere(w) && /keine dritte Person/i.test(n)) m.push("dritte Person trotz anderem Mann ausgeschlossen");

          if (w.toy && !/Toy ausserhalb/i.test(n)) m.push("Toy-aussen nicht ausgeschlossen");
          if (!w.toy && !allein(w) && !/kein Toy im Bild/i.test(n)) m.push("Toy nicht ausgeschlossen");
          if (a.werkzeug === "toy" && /kein Toy/i.test(n)) m.push("Toy trotz Toy-Handlung ausgeschlossen");

          if (!n.includes(NEGREF[0])) m.push("Referenz-Negative fehlen");
          if (!/kein Schamhaar/i.test(n)) m.push("kein Schamhaar fehlt");
          if (n.length > NEG_MAX) m.push(`Negativ zu lang: ${n.length}/${NEG_MAX}`);

          schiebe(bericht, `${ort}/${spielart}/${h.id}/${a.id}`, m);
        }
      }
    }
  }

  return bericht.fehler;
}

/* ------------------------------------------------------------- Kleidungsprobe */

export function kleidungProbe() {
  const bericht = { geprueft: 0, fehler: [] };

  for (const k of KLEIDUNG) {
    const m = [];
    if (!k.id || !k.text) m.push("Kleidung ohne Text");
    if (!kleidIds.has(k.id)) m.push(`Kleidung unbekannt: ${k.id}`);

    const w = ziehen({
      spielart: "beide",
      ort: "bett",
      haltung: "missio",
      akt: "ficken",
      kleidung: [k.id],
    });
    const r = baueAlles(w);
    if (!String(r.prompt ?? "").includes(k.text)) m.push("Kleidung fehlt im Prompt");
    schiebe(bericht, k.id, m);
  }

  const kombi = ["dessous", "straps"];
  const w = ziehen({
    spielart: "beide",
    ort: "bett",
    haltung: "missio",
    akt: "ficken",
    kleidung: kombi,
  });
  const r = baueAlles(w);
  const p = String(r.prompt ?? "");
  const m = [];
  for (const id of kombi) {
    const text = KLEIDUNG.find((k) => k.id === id)?.text;
    if (text && !p.includes(text)) m.push(`Kombination fehlt: ${id}`);
  }
  schiebe(bericht, kombi.join("+"), m);

  return bericht.fehler;
}

/* -------------------------------------------------------------- Gesichtsprobe */

export function gesichtProbe() {
  const bericht = { geprueft: 0, fehler: [] };

  for (const ort of ortIds()) {
    for (const spielart of spielIds()) {
      for (const h of positionenFuer(ort, spielart)) {
        for (const a of akteFuerPosition(h.id, spielart)) {
          const cams = kamerasFuer(a.id, ort, h.id, "verdeckt", null, spielart === "allein");

          for (const c of cams) {
            const w = ziehen({
              spielart,
              ort,
              haltung: h.id,
              akt: a.id,
              cam: c.id,
              gesichtSie: "sichtbar",
              gesichtEr: "sichtbar",
            });
            const m = [];
            if (w.gesichtSie === "sichtbar" && !gesichtErlaubt(c.id, "sie")) {
              m.push("ihr Gesicht sichtbar trotz Winkel");
            }
            if (!allein(w) && w.gesichtEr === "sichtbar" && !gesichtErlaubt(c.id, "er")) {
              m.push("sein Gesicht sichtbar trotz Winkel");
            }
            if (allein(w) && w.gesichtEr !== "aus") m.push("Allein mit Mann-Gesicht");
            schiebe(bericht, `${ort}/${spielart}/${h.id}/${a.id}/${c.id}`, m);
          }
        }
      }
    }
  }

  return bericht.fehler;
}

/* --------------------------------------------------------- Selbstbefriedigung */

export function selbstProbe() {
  const bericht = { geprueft: 0, fehler: [] };
  const selbst = AKTE.filter((a) => a.spielart === "allein");

  if (!selbst.length) bericht.fehler.push("keine Alleinhandlungen gefunden");

  for (const a of selbst) {
    const m = [];
    if (!a.sichtbar) m.push("keine Sichtbarkeit");
    if (!a.gut.length) m.push("keine Kamera");

    const fall = wahlFuerAkt(a.id);
    if (!fall) {
      m.push("keine passende Alleinstellung");
      schiebe(bericht, a.id, m);
      continue;
    }

    const w = ziehen(fall);
    const r = baueAlles(w);
    m.push(...grund(w, r));
    schiebe(bericht, a.id, m);
  }

  return bericht.fehler;
}

/* --------------------------------------------------------------- Referenzprobe */

export function referenzProbe() {
  const bericht = { geprueft: 0, fehler: [] };
  const faelle = [
    { spielart: "beide", ort: "bett", haltung: "missio", akt: "ficken" },
    { spielart: "beide", ort: "bett", haltung: "doggy", akt: "doggy" },
    { spielart: "bei_ihr", ort: "bett", haltung: "anal_missio", akt: "anal_missio" },
    { spielart: "bei_mir", ort: "bett", haltung: "rimmen", akt: "rimmen" },
    { spielart: "allein", ort: "bett", haltung: "allein_liegen", akt: "masturbieren" },
    { spielart: "andere", ort: "bett", haltung: "fremd_missio", akt: "fremd_ficken" },
  ];

  for (const fall of faelle) {
    const w = ziehen(fall);
    const r = baueAlles(w);
    const p = String(r.prompt ?? "");
    const n = String(r.negative ?? "");
    const m = [];

    if (!p.includes(REFERENZ)) m.push("Referenzzeile fehlt");
    if (!n.includes(NEGREF[0])) m.push("Referenz-Negative fehlen");
    if (!/Massstab/i.test(p)) m.push("Massstab fehlt");
    if (!/rasiert/i.test(p)) m.push("rasiert fehlt im Prompt");
    if (!/kein Schamhaar/i.test(n)) m.push("kein Schamhaar fehlt im Negativ");

    if (andere(w)) {
      if (!/anderer Mann/i.test(p)) m.push("anderer Mann fehlt im Prompt");
      const plan = refPlan(w);
      if (plan.er[0] !== TEST_ANDERER) m.push("eigene statt fremde Referenz verwendet");
    }

    schiebe(bericht, JSON.stringify(fall), m);
  }

  return bericht.fehler;
}

export function alles() {
  return {
    struktur: PRUEFUNG(),
    orte: orteProbe(),
    kurz: kurzLauf(),
    rimming: rimmingProbe(),
    kontakt: kontaktProbe(),
    toys: toyProbe(),
    wahl: wahlProbe(),
    lagen: lagenProbe(),
    negativ: negativProbe(),
    kleidung: kleidungProbe(),
    gesicht: gesichtProbe(),
    selbst: selbstProbe(),
    referenz: referenzProbe(),
    lang: langLauf(),
  };
}

export default alles;
