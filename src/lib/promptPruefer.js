// src/lib/promptPruefer.js
// Auflösung in fester Reihenfolge: Haltung -> Akt -> Kamera -> Zubehör.
// Geschnitten wird ausschließlich am Ende, nie mitten in der Auflösung.
// Kein Akt ohne Haltung, keine Kamera ohne Akt, kein Ort ohne Passung.

import {
  GRENZE,
  NEG_MAX,
  RUECKFALL,
  HALTUNGEN,
  positionenFuer,
  akteFuerPosition,
  kamerasFuer,
  kameraTauglich,
  orteFuerPosition,
  posturPasst,
  aktPasst,
  werPasstAkt,
  GUT,
  REQ,
  VORRANG,
  buildPrompt,
  buildNeg,
  TIEFE_ANKER,
  ANAL_ANKER,
  PO_ANKER,
  PROST_ANKER,
  PO_DILDO_ANKER,
  PO_STRAP_ANKER,
  D_ZUNGE,
  D_PROST,
  D_STRAP,
  NEGRIM,
  NEGASS,
  NEGRIM_HAND,
  NEGLECK_A,
  NEGPROST,
  NEGPO,
  NEGFS,
  NEGHODEN,
  NEGTOY,
  NEGTOYALLEIN,
  NEGEINZEL,
  NEGALLEIN,
  NEGGURT,
} from "./promptNeu.js";

/* ---------------------------------------------------------------- Werkzeug */

const txt = (v) => String(v ?? "").trim();

function kuerze(t, n) {
  const s = txt(t);
  return s.length > n ? s.slice(0, n).trim() : s;
}

// Wie viele Hände darf der Akt überhaupt belegen?
function handZahl(w) {
  const a = txt(w.akt);
  if (/rimm|zunge|lecken_a/.test(a)) return 2;
  if (/lecken_p/.test(a)) return 1;
  if (/prost/.test(a)) return 1;
  if (/dildo|plug|strap|pegg/.test(a)) return 1;
  if (/fick|stoss|doggy|missio|reit/.test(a)) return 1;
  return 2;
}

// Hände-Text auf das erlaubte Maß kürzen, nie mitten im Wort.
function haendeKuerzen(w) {
  const max = handZahl(w);
  const teile = txt(w.haende)
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  if (teile.length <= max) return w;
  return { ...w, haende: teile.slice(0, max).join(", ") };
}

/* ------------------------------------------------------------------ Anker */

// Der Anker benennt die Tiefe körperlich. Bei Zunge immer richtungsneutral,
// damit er vor wie hinter der Kamera trägt.
function ankerFuer(w) {
  const a = txt(w.akt);
  const t = txt(w.tiefe);
  if (/rimm|zunge_a|lecken_a|aniling/.test(a)) return ANAL_ANKER;
  if (/prost/.test(a)) return PROST_ANKER;
  if (/strap|pegg/.test(a)) return t === "tief" ? PO_STRAP_ANKER : PO_ANKER;
  if (/dildo|plug/.test(a)) return t === "tief" ? PO_DILDO_ANKER : PO_ANKER;
  if (/po|arsch|anal/.test(a)) return t === "tief" ? ANAL_ANKER : PO_ANKER;
  return TIEFE_ANKER?.[t] ?? "";
}

/* -------------------------------------------------------------- Auflösen */

// Setzt die Wahl in der Reihenfolge Ort -> Haltung -> Akt -> Kamera -> Zubehör
// instand. Herkunft wird in spuren mitgeschrieben, damit die Oberfläche
// Ersetzungen anzeigen kann, ohne den Nutzer zu bevormunden.
export function ausrichten(wahl) {
  const w = { ...(wahl ?? {}) };
  const spuren = { ort: "gewaehlt", pos: "gewaehlt", akt: "gewaehlt", cam: "gewaehlt" };
  const hinweise = [];

  // 1. Ort
  w.ort = txt(w.ort);
  if (!w.ort) {
    spuren.ort = "leer";
    hinweise.push("Ort fehlt.");
  }

  // 2. Haltung — harter Filter über den Ort
  const posListe = positionenFuer(w.ort, w.wer);
  const posAlt = txt(w.position);
  if (!posListe.length) {
    spuren.pos = "keinOrt";
    w.position = "";
  } else if (!posListe.includes(posAlt)) {
    spuren.pos = posAlt ? "ersetzt" : "gefuellt";
    w.position = posListe[0];
    if (posAlt) hinweise.push(`Haltung passt nicht zum Ort, ersetzt durch ${w.position}.`);
  } else {
    w.position = posAlt;
  }

  // 3. Akt — ausschließlich aus der gewählten Haltung
  const aktListe = akteFuerPosition(w.position);
  const aktAlt = txt(w.akt);
  if (!aktListe.length) {
    spuren.akt = "keineHaltung";
    w.akt = "";
  } else if (!aktListe.includes(aktAlt)) {
    spuren.akt = aktAlt ? "ersetzt" : "gefuellt";
    w.akt = aktListe[0];
    if (aktAlt) hinweise.push(`Akt passt nicht zur Haltung, ersetzt durch ${w.akt}.`);
  } else {
    w.akt = aktAlt;
  }

  // 4. Kamera — nur was den Akt überhaupt zeigt
  const camListe = kamerasFuer(w.position, w.akt);
  const camAlt = txt(w.kamera);
  if (!camListe.length) {
    spuren.cam = "keinAkt";
    w.kamera = "";
  } else if (!camListe.includes(camAlt) || !kameraTauglich(camAlt, w.position, w.akt)) {
    spuren.cam = camAlt ? "ersetzt" : "gefuellt";
    w.kamera = camListe[0];
    if (camAlt) hinweise.push(`Kamera zeigt den Akt nicht, ersetzt durch ${w.kamera}.`);
  } else {
    w.kamera = camAlt;
  }

  // 5. Zubehör
  w.toy = txt(w.toy);
  w.tiefe = txt(w.tiefe);
  w.haende = txt(w.haende);
  w.negativ = txt(w.negativ);

  // Allein heißt strikt allein.
  if (w.wer === "allein") {
    w.paar = "";
    w.haende = kuerze(w.haende, 120);
  }

  return { wahl: haendeKuerzen(w), spuren, hinweise };
}

// Für die Oberfläche: Wahl instand setzen, ohne etwas zu bauen.
export function nachziehen(wahl) {
  return ausrichten(wahl).wahl;
}

/* ------------------------------------------------------------- Fehlt-Liste */

// Reihenfolge der Schritte. Wird von der Oberfläche direkt angezeigt.
export function fehltListe(wahl) {
  const w = wahl ?? {};
  const fehlt = [];
  if (!txt(w.ort)) fehlt.push({ feld: "ort", text: "Ort wählen" });
  if (!txt(w.wer)) fehlt.push({ feld: "wer", text: "Wer spielt" });
  if (!txt(w.position)) fehlt.push({ feld: "position", text: "Haltung wählen" });
  if (!txt(w.akt)) fehlt.push({ feld: "akt", text: "Akt wählen" });
  if (!txt(w.kamera)) fehlt.push({ feld: "kamera", text: "Kamera wählen" });
  return fehlt;
}

export function istFertig(wahl) {
  return fehltListe(wahl).length === 0;
}

/* ---------------------------------------------------------------- Prüfung */

// Selbstprüfung des gebauten Ergebnisses. Liefert Klartext-Mängel.
export function pruefe(wahl, ergebnis) {
  const w = wahl ?? {};
  const r = ergebnis ?? {};
  const maengel = [];
  const p = txt(r.prompt);
  const n = txt(r.negativ);

  if (!txt(w.ort)) maengel.push("Ort fehlt");
  if (!txt(w.position)) maengel.push("Haltung fehlt");
  if (!txt(w.akt)) maengel.push("Akt fehlt");

  if (w.ort && w.position && !positionenFuer(w.ort, w.wer).includes(w.position)) {
    maengel.push("Haltung passt nicht zum Ort");
  }
  if (w.position && w.akt && !akteFuerPosition(w.position).includes(w.akt)) {
    maengel.push("Akt passt nicht zur Haltung");
  }
  if (w.position && w.akt && !aktPasst(w.akt, w.wer)) {
    maengel.push("Akt passt nicht zu Wer spielt");
  }
  if (w.position && w.akt && w.kamera && !kamerasFuer(w.position, w.akt).includes(w.kamera)) {
    maengel.push("Kamera zeigt den Akt nicht");
  }

  // Anker muss im Prompt stehen, wo Tiefe gefragt ist.
  const anker = ankerFuer(w);
  if (anker && !p.includes(anker)) maengel.push("Tiefenanker fehlt");

  // Zunge bei Rimming
  if (/rimm|zunge_a|lecken_a/.test(txt(w.akt))) {
    if (!/zunge/i.test(p)) maengel.push("Zunge fehlt beim Rimming");
    if (/gesicht/i.test(n)) maengel.push("Rimming, aber Gesicht steht im Negativ");
  }

  // Toys nur, wo sie erlaubt sind
  if (txt(w.toy) && !/toy|dildo|plug|vibr|kette|strap/i.test(p)) {
    maengel.push("Toy gewählt, aber nicht im Prompt");
  }

  // Allein
  if (w.wer === "allein") {
    if (NEGALLEIN && !n.includes(NEGALLEIN)) maengel.push("Negativ für Allein fehlt");
    if (/\b(er|ihm|sein)\b/i.test(p) && /paar/i.test(p)) maengel.push("Allein, aber Paar im Prompt");
  }

  if (p.length > GRENZE) maengel.push(`Prompt zu lang (${p.length}/${GRENZE})`);
  if (n.length > NEG_MAX) maengel.push(`Negativ zu lang (${n.length}/${NEG_MAX})`);

  // Widersprüche im Negativ
  if (/reit|aufsitz/.test(txt(w.akt)) && n.includes(NEGFS)) maengel.push("Negativ nennt fehlendes Aufsitzen");
  if (/rimm|zunge_a/.test(txt(w.akt)) && n.includes(NEGRIM)) maengel.push("Negativ nennt fehlendes Rimming");
  if (/anal|po/.test(txt(w.akt)) && n.includes(NEGASS)) maengel.push("Negativ nennt fehlendes Anal");

  return maengel;
}

export function pruefeWahl(wahl) {
  const { wahl: w, spuren, hinweise } = ausrichten(wahl);
  const fehlt = fehltListe(w);
  return {
    ok: fehlt.length === 0,
    wahl: w,
    fehlt,
    spuren,
    hinweise,
    maengel: fehlt.length === 0 ? pruefe(w) : [],
  };
}

/* ------------------------------------------------------------------ Bauen */

function negBasis(w) {
  const a = txt(w.akt);
  const teile = [];
  if (/rimm|zunge_a|lecken_a/.test(a)) teile.push(NEGRIM, NEGRIM_HAND, NEGLECK_A);
  if (/anal|po|arsch/.test(a)) teile.push(NEGASS, NEGPO);
  if (/prost/.test(a)) teile.push(NEGPROST);
  if (/reit|aufsitz/.test(a)) teile.push(NEGFS);
  if (/hod/.test(a)) teile.push(NEGHODEN);
  if (txt(w.toy)) teile.push(NEGTOY);
  else if (w.wer !== "allein") teile.push(NEGTOYALLEIN);
  if (w.wer === "allein") teile.push(NEGALLEIN);
  else teile.push(NEGEINZEL);
  if (!/strap|pegg/.test(a)) teile.push(NEGGURT);
  return teile;
}

function negZusammen(w) {
  let negEigen = String(w?.negativ ?? "").trim();
  const teile = [...negBasis(w)];
  if (negEigen) teile.push(negEigen);
  const gesehen = new Set();
  const sauber = [];
  for (const roh of teile.join(", ").split(",")) {
    const t = roh.trim();
    if (!t) continue;
    const k = t.toLowerCase();
    if (gesehen.has(k)) continue;
    gesehen.add(k);
    sauber.push(t);
  }
  return kuerze(sauber.join(", "), NEG_MAX);
}

// Baut Prompt und Negativ. Schneidet erst am Ende über RUECKFALL.
export function baueAlles(wahl) {
  const { wahl: w, spuren, hinweise } = ausrichten(wahl);

  if (!w.ort || !w.position || !w.akt) {
    return {
      prompt: "",
      negativ: "",
      wahl: w,
      spuren,
      hinweise,
      fehlt: fehltListe(w),
      laenge: 0,
      negLaenge: 0,
      gekuerzt: [],
    };
  }

  const opt = {
    auftrag: true,
    personen: true,
    haltung: true,
    akt: true,
    koerper: true,
    umgebung: true,
    licht: true,
    kamera: true,
    rahmen: true,
    gesicht: true,
    haende: true,
    fluss: true,
    stil: true,
    ausschluss: true,
  };

  let prompt = buildPrompt(w, opt);
  const gekuerzt = [];

  for (const feld of RUECKFALL) {
    if (prompt.length <= GRENZE) break;
    if (opt[feld] === false) continue;
    opt[feld] = false;
    gekuerzt.push(feld);
    prompt = buildPrompt(w, opt);
  }

  // Kamera weg, Anker bleibt.
  if (!opt.kamera) {
    const anker = ankerFuer(w);
    if (anker && !prompt.includes(anker)) prompt = `${prompt} ${anker}`.trim();
  }

  prompt = kuerze(prompt, GRENZE);
  const negativ = negZusammen(w);

  return {
    prompt,
    negativ,
    wahl: w,
    spuren,
    hinweise,
    fehlt: [],
    laenge: prompt.length,
    negLaenge: negativ.length,
    gekuerzt,
    maengel: pruefe(w, { prompt, negativ }),
  };
}

export default baueAlles;