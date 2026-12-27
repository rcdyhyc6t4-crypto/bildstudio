// promptBaukasten.js
import {
  ART, ART_ORDER, BILD, ANSCHNITT, ANSCHNITT_NEG, GESICHT, KLEIDUNG,
  HAENDE, FESSELN, WERKZEUGE, TIEFE, KAMERA_MAP, POV_ACHSEN, SELF_CAMERAS,
  THIRD_CAMERAS, FERN_CAMERAS, SOURCE_CAMERAS, VON_OBEN, NAH_CAMS, WEIT_CAMS,
  WEIT_FERN, CAMS, CAMS_ROH, LEER_CAM, NEGREF, NEGPOV, NEGFERN, NEGPENIS,
  NEGACHSE, NEGDILDO, NEGSICHT, NEGFLUID, NEGHEIMLICH, POSE, POSES, ORTE,
  LOOKS, FLUESSIG, AUFNAHME, QUELLEN, SPUERBAR, EINDRINGT, MIT_PENIS, MIT_TOY,
  BLOECKE, GRENZE, NEG_MAX,
  D_PENIS, D_FINGER, D_DILDO, D_ZUNGE, D_ORAL, D_HAND, D_BRUST, D_SCHENKEL,
  D_FINGER_HIM, D_DILDO_HIM, D_STRAP, D_ZUNGE_HIM,
} from "./promptBloecke";

export const GRENZE_ZEICHEN = GRENZE;
export const NEG_ZEICHEN = NEG_MAX;

/* ---------- Textwerkzeug ---------- */
export function bereinige(text) {
  if (!text) return "";
  return String(text)
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;])/g, "$1")
    .replace(/([,;])\1+/g, "$1")
    .replace(/\.\.+/g, ".")
    .trim();
}

export function kurz(text, max = 90) {
  const t = bereinige(text);
  return t.length > max ? t.slice(0, max - 1).trimEnd() + "…" : t;
}

export function grund(wahl) {
  const p = POSE[wahl?.pose] || POSE.leer_pose;
  return p;
}

export function zielVon(wahl) {
  if (wahl?.art === "anal_ihm" || wahl?.art === "rim" || wahl?.art === "af" || wahl?.art === "ad" || wahl?.art === "as") return "After";
  if (wahl?.art === "oral" || wahl?.art === "hand") return "Penis";
  return "Scheide";
}

export function mitZiel(text, ziel) {
  return bereinige(String(text || "").replace(/\{Z\}/g, ziel));
}

export function stufen(liste, ziel) {
  return (liste || []).map((e) => ({ id: e.id, label: e.label, text: mitZiel(e.label, ziel) }));
}

/* ---------- Auswahllisten ---------- */
export const aktionenFuer = () => ART_ORDER.map((id) => ART[id]).filter(Boolean);
export const spielartenFuer = () => ART_ORDER.map((id) => ART[id]).filter(Boolean);
export const posesFuer = (wahl) => POSES.filter((p) => !wahl?.art || p.art === wahl.art);
export const orteFuer = () => ORTE;
export const lookFuer = () => LOOKS;
export const fluessigFuer = () => FLUESSIG;
export const aufnahmeFuer = () => AUFNAHME;
export const quellenFuer = () => QUELLEN;
export const bildFuer = () => BILD;
export const gesichtFuer = () => GESICHT;
export const kleidungFuer = () => KLEIDUNG;

export function werkzeugeFuer(wahl) {
  if (!wahl?.art) return WERKZEUGE;
  const erlaubt = {
    vag: ["keins", "finger", "dildo", "oel"],
    dg: ["keins", "finger", "dildo", "oel"],
    dga: ["keins", "oel"],
    anal: ["keins", "oel"],
    an: ["keins", "oel"],
    anal_ihm: ["keins", "oel"],
    rim: ["keins"],
    af: ["finger"],
    ad: ["dildo", "vibrator", "plug"],
    as: ["strap"],
    rei: ["keins", "oel"],
    hand: ["keins", "oel"],
    oral: ["keins"],
    lecken: ["keins"],
    fingern: ["finger"],
    dildo: ["dildo", "vibrator", "plug"],
    brueste: ["keins", "oel"],
    schenkel: ["keins", "oel"],
    stehen_bett: ["keins", "oel"],
    zwei_maenner: ["keins", "oel"],
    solo: ["finger", "dildo", "vibrator"],
  };
  const ids = erlaubt[wahl.art] || [];
  const liste = ids.map((id) => WERKZEUGE[id]).filter(Boolean);
  return liste.length ? liste : WERKZEUGE;
}

export function tiefeFuer(wahl) {
  const ziel = zielVon(wahl);
  const werkzeug = wahl?.werkzeug;
  const art = wahl?.art;

  if (art === "anal_ihm" || art === "rim") {
    if (werkzeug === "dildo") return stufen(D_DILDO_HIM, "After");
    if (werkzeug === "strap") return stufen(D_STRAP, "After");
    if (art === "rim") return stufen(D_ZUNGE_HIM, "After");
    return stufen(D_FINGER_HIM, "After");
  }
  if (art === "as") return stufen(D_STRAP, "After");
  if (art === "ad") return stufen(D_DILDO, "After");
  if (art === "af") return stufen(D_FINGER, "After");
  if (werkzeug === "dildo" || werkzeug === "vibrator" || werkzeug === "plug") return stufen(D_DILDO, ziel);
  if (werkzeug === "finger" || art === "fingern") return stufen(D_FINGER, ziel);
  if (art === "oral") return stufen(D_ORAL, "Penis");
  if (art === "hand") return stufen(D_HAND, "Schaft");
  if (art === "lecken") return stufen(D_ZUNGE, "Kitzler");
  if (art === "brueste") return stufen(D_BRUST, "Brust");
  if (art === "schenkel") return stufen(D_SCHENKEL, "Schenkel");
  return stufen(D_PENIS, ziel);
}

export function haendeFuer(wahl) {
  const art = wahl?.art;
  const pose = POSE[wahl?.pose];
  const gebunden = wahl?.fesseln && wahl?.fesseln !== "keine";
  if (gebunden) return HAENDE.filter((h) => ["frei", "haelt_huefte", "stuetzt"].includes(h.id));

  const fest = [];
  if (art === "hand") fest.push("eine_hand");
  if (art === "fingern" || art === "af" || art === "dildo" || art === "ad" || art === "as") fest.push("eine_hand");
  if (pose?.art === "dg" || pose?.art === "dga" || pose?.art === "an" || pose?.art === "vag") fest.push("haelt_huefte");

  const belegt = fest.length;
  if (belegt >= 2) return HAENDE.filter((h) => h.id === "frei");
  const raus = new Set(["beide_haende", ...fest]);
  if (belegt === 1) raus.add("eine_hand");
  return HAENDE.filter((h) => !raus.has(h.id));
}

export function fesselnFuer(wahl) {
  const pose = POSE[wahl?.pose];
  const bett = ["bett", "kante", "wand", "boden", "tisch"].includes(wahl?.ort);
  return FESSELN.filter((f) => {
    if (f.id === "keine") return true;
    if (f.id === "bettpfosten") return bett;
    if (f.id === "spreizstab") return pose?.art !== "hand";
    return true;
  });
}

export function kamerasFuer(wahl) {
  const quelle = wahl?.quelle || "du";
  const erlaubt = SOURCE_CAMERAS[quelle] || SELF_CAMERAS;
  const nah = ["macro", "detail"].includes(wahl?.anschnitt);
  let ids = erlaubt;
  if (nah) ids = ids.filter((id) => NAH_CAMS.includes(id));
  else if (wahl?.anschnitt === "halb") ids = ids.filter((id) => !WEIT_FERN.includes(id));

  const pose = POSE[wahl?.pose];
  if (pose?.achse) {
    const zielAchse = KAMERA_MAP[pose.achse] || pose.achse;
    if (ids.includes(zielAchse)) ids = [zielAchse, ...ids.filter((i) => i !== zielAchse)];
  }
  const liste = ids.map((id) => CAMS[id]).filter(Boolean);
  return liste.length ? liste : CAMS_ROH;
}

/* ---------- Startwerte ---------- */
export function leereWahl() {
  return {
    art: "vag", pose: "vag_missionar", spielart: "vag", achse: "pov", tiefe: "mitte",
    ort: "bett", bild: "sie_er_kopf", gesicht: "ihr_gesicht", kleidung: "nackt",
    haende: "frei", fesseln: "keine", werkzeug: "keins", quelle: "du", look: "amateur",
    fluessig: "feucht", aufnahme: "handy_quer", anschnitt: "ganz", personen: 1,
  };
}

export const startArt = () => "vag";
export const startSpielart = () => "vag";
export const startPose = () => "vag_missionar";
export const startTiefe = () => "mitte";
export const startOrt = () => "bett";
export const startBild = () => "sie_er_kopf";
export const startWerkzeug = () => "keins";
export const startAchse = () => "pov";

export function quelleIndex(wahl) {
  const q = wahl?.quelle || "du";
  const idx = QUELLEN.findIndex((x) => x.id === q);
  return idx < 0 ? 0 : idx;
}

/* ---------- Prompt ---------- */
const ART_TEXT = {
  vag: "Vaginalverkehr",
  rei: "sie reitet dich",
  dg: "Doggy",
  dga: "Doggy anal",
  anal: "Analverkehr",
  an: "Analverkehr",
  anal_ihm: "Analverkehr bei dir",
  rim: "Rimming",
  af: "Anal mit dem Finger",
  ad: "Anal mit dem Toy",
  as: "Anal mit dem Strapon",
  solo: "Solo",
  hand: "Handjob",
  oral: "Oralverkehr",
  lecken: "Lecken",
  fingern: "Fingern",
  dildo: "Toy",
  brueste: "Brüste",
  schenkel: "Schenkel",
  stehen_bett: "stehend am Bett",
  zwei_maenner: "zwei Männer",
};

export function buildPrompt(wahl) {
  const p = grund(wahl);
  const ziel = zielVon(wahl);
  const teile = [];

  teile.push(ART_TEXT[wahl?.art] || "Szene");
  teile.push(p.label);
  if (wahl?.ort) teile.push("auf " + (ORTE[wahl.ort]?.label || wahl.ort));
  teile.push(wahl?.anschnitt ? ANSCHNITT[wahl.anschnitt]?.label : "ganze Figur");
  teile.push(CAMS[wahl?.achse]?.label || LEER_CAM.label);

  const stufe = (tiefeFuer(wahl).find((s) => s.id === wahl?.tiefe) || {}).text;
  if (stufe) teile.push(mitZiel(stufe, ziel));

  const b = BILD[wahl?.bild];
  if (b) teile.push(b.label);
  const g = GESICHT[wahl?.gesicht];
  if (g) teile.push(g.label);
  const k = KLEIDUNG[wahl?.kleidung];
  if (k) teile.push(k.label);
  const h = HAENDE[wahl?.haende];
  if (h) teile.push("Hände: " + h.label);
  const f = FESSELN[wahl?.fesseln];
  if (f && f.id !== "keine") teile.push("gefesselt: " + f.label);
  const w = WERKZEUGE[wahl?.werkzeug];
  if (w && w.id !== "keins") teile.push(w.label);
  const fl = FLUESSIG[wahl?.fluessig];
  if (fl && fl.id !== "keine") teile.push(fl.label);
  const lo = LOOKS[wahl?.look];
  if (lo) teile.push(lo.label);
  const au = AUFNAHME[wahl?.aufnahme];
  if (au) teile.push(au.label);

  if (p.sicht) teile.push(p.sicht);

  return bereinige(teile.join(", ")).slice(0, GRENZE);
}

export function buildNegative(wahl) {
  const p = grund(wahl);
  const neg = new Set();

  neg.add("AI-Look");
  neg.add("glatte Haut");
  neg.add("übertrieben großes Glied");

  (NEGPENIS || []).forEach((n) => neg.add(n));

  const achse = KAMERA_MAP[wahl?.achse] || wahl?.achse;
  if (POV_ACHSEN.includes(achse)) NEGPOV.forEach((n) => neg.add(n));
  if (FERN_CAMERAS.includes(achse)) NEGFERN.forEach((n) => neg.add(n));
  if (wahl?.bild === "sie_ganz" || wahl?.bild === "nur_er") NEGREF.forEach((n) => neg.add(n));
  if (wahl?.bild === "sie_er_ohne" || wahl?.bild === "nur_er_ohne") neg.add("Gesicht im Bild");

  (p.neg || []).forEach((n) => neg.add(n));
  (ANSCHNITT_NEG[wahl?.anschnitt] || []).forEach((n) => neg.add(n));
  if (wahl?.look === "amateur") NEGHEIMLICH.forEach((n) => neg.add(n));
  if (wahl?.fluessig === "keine") NEGFLUID.forEach((n) => neg.add(n));
  if (wahl?.werkzeug === "dildo") NEGDILDO.forEach((n) => neg.add(n));
  if (wahl?.tiefe === "ganz") neg.add("nur Spitze sichtbar");

  return bereinige([...neg].join(", ")).slice(0, NEG_MAX);
}

export function nurNegativ(wahl) {
  return buildNegative(wahl);
}

/* ---------- Prüfung ---------- */
export function pruefen(wahl) {
  const warnungen = [];
  const p = grund(wahl);
  const prompt = buildPrompt(wahl);

  if (!wahl?.pose) warnungen.push("Keine Stellung gewählt.");
  if (p.art && wahl?.art && p.art !== wahl.art) warnungen.push("Stellung passt nicht zur Aktion.");
  if (!wahl?.achse) warnungen.push("Keine Kamera gewählt.");
  if (prompt.length > GRENZE - 60) warnungen.push("Prompt wird knapp an der Grenze.");
  if (prompt.length > GRENZE) warnungen.push("Prompt überschreitet die Grenze.");
  if (buildNegative(wahl).length > NEG_MAX) warnungen.push("Negative überschreiten die Grenze.");

  const achse = KAMERA_MAP[wahl?.achse] || wahl?.achse;
  if (p.achse && achse && (KAMERA_MAP[p.achse] || p.achse) !== achse && !POV_ACHSEN.includes(achse)) {
    warnungen.push("Achse weicht von der Stellung ab.");
  }
  if (p.ihrGesicht && wahl?.gesicht === "keins") warnungen.push("Ihr Gesicht fehlt, wird hier aber gebraucht.");
  if (wahl?.fesseln && wahl.fesseln !== "keine" && wahl?.haende === "beide_haende") {
    warnungen.push("Beide Hände belegt, aber gefesselt.");
  }
  if (wahl?.werkzeug === "dildo" && wahl?.tiefe === "ganz" && wahl?.art === "ad") {
    warnungen.push("Bei ganz liegt der Saugfuß an, prüfen.");
  }
  return warnungen;
}

/* ---------- Plan ---------- */
export function plan(wahl) {
  const prompt = buildPrompt(wahl);
  const negative = buildNegative(wahl);
  return {
    prompt,
    negative,
    zeichen: prompt.length,
    negZeichen: negative.length,
    grenze: GRENZE,
    negGrenze: NEG_MAX,
    warnungen: pruefen(wahl),
  };
}

export function uebersicht(wahl) {
  const p = grund(wahl);
  return [
    "Aktion: " + (ART[wahl?.art]?.label || "—"),
    "Stellung: " + (p.label || "—"),
    "Kamera: " + (CAMS[wahl?.achse]?.label || "—"),
    "Anschnitt: " + (ANSCHNITT[wahl?.anschnitt]?.label || "—"),
    "Ort: " + (ORTE[wahl?.ort]?.label || "—"),
    "Tiefe: " + (TIEFE[wahl?.werkzeug]?.label || "—") + " / " + (wahl?.tiefe || "—"),
    "Bild: " + (BILD[wahl?.bild]?.label || "—"),
    "Gesicht: " + (GESICHT[wahl?.gesicht]?.label || "—"),
    "Kleidung: " + (KLEIDUNG[wahl?.kleidung]?.label || "—"),
    "Hände: " + (HAENDE[wahl?.haende]?.label || "—"),
    "Fesseln: " + (FESSELN[wahl?.fesseln]?.label || "—"),
    "Werkzeug: " + (WERKZEUGE[wahl?.werkzeug]?.label || "—"),
    "Quelle: " + (QUELLEN[wahl?.quelle]?.label || "—"),
    "Look: " + (LOOKS[wahl?.look]?.label || "—"),
    "Flüssig: " + (FLUESSIG[wahl?.fluessig]?.label || "—"),
    "Aufnahme: " + (AUFNAHME[wahl?.aufnahme]?.label || "—"),
  ];
}

export { BLOECKE };
export * from "./promptBloecke";