// promptBaukasten.js
import {
  ART, ART_ORDER, ART_LISTE, BILD, GESICHT, KLEIDUNG, HAENDE, WERKZEUGE,
  ORTE, AUFNAHME, FLUESSIG, LOOKS, QUELLEN, CAMS, CAMS_ROH, LEER_CAM,
  POSE, POSES, POSEN_LISTE, LEER_POSE, KAMERA_MAP, POV_ACHSEN, SELF_CAMERAS,
  THIRD_CAMERAS, FERN_CAMERAS, SOURCE_CAMERAS, VON_OBEN, NAH_CAMS, WEIT_FERN,
  NEGREF, NEGPOV, NEGFERN, NEGPENIS, NEGDILDO, NEGSICHT, NEGFLUID,
  NEGHEIMLICH, ANSCHNITT, ANSCHNITT_NEG, LEITERN, BLOECKE, GRENZE, NEG_MAX,
} from "./promptBloecke";

/* ---------- Textwerkzeug ---------- */
export function bereinige(ding) {
  if (ding == null) return ding;
  if (typeof ding === "object") {
    const raus = Array.isArray(ding) ? [] : {};
    for (const [k, v] of Object.entries(ding)) {
      raus[k] = typeof v === "string" ? bereinige(v) : v;
    }
    return raus;
  }
  return String(ding)
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;])/g, "$1")
    .replace(/([,;])\1+/g, "$1")
    .replace(/\.\.+/g, ".")
    .trim();
}

export function kurz(text, max = 70) {
  const t = String(text ?? "");
  return t.length > max ? t.slice(0, max - 1).trimEnd() + "…" : t;
}

export function grund(wahl) {
  return POSE[wahl?.stellung] || LEER_POSE;
}

/* ---------- Startwerte ---------- */
export function leereWahl() {
  return {
    art: null, werkzeug: null, tiefe: null, bild: null, ort: null, stellung: null,
    haende: null, quelle: 0, kamera: null, aufnahme: null, gesicht: null,
    kleidung: null, fluessigkeit: null, licht: null, zusatz: "",
  };
}

/* ---------- Auswahllisten ---------- */
export const aktionenFuer = () => ART_ORDER;
export const werkzeugeFuer = (wahl) => (wahl?.art ? ART[wahl.art]?.werkzeuge ?? [] : []);
export const posesFuer = (wahl) => POSEN_LISTE.filter((p) => p.art === wahl?.art);
export const orteFuer = () => ORTE;
export const bildFuer = () => BILD;
export const gesichtFuer = (wahl) => {
  const bild = wahl?.bild;
  if (bild === "nur_er_ohne" || bild === "sie_er_ohne") return [];
  return GESICHT;
};
export const kleidungFuer = () => KLEIDUNG;
export const fluessigFuer = () => FLUESSIG;
export const lookFuer = () => LOOKS;
export const aufnahmeFuer = () => AUFNAHME;

export function haendeFuer(wahl) {
  const art = wahl?.art;
  const fest = [];
  if (art === "hand" || art === "fingern" || art === "af" || art === "ad" || art === "as") fest.push("eine Hand beschäftigt");
  if (["dg", "dga", "an", "vag"].includes(art)) fest.push("hält ihre Hüfte");
  if (fest.length >= 2) return ["frei"];
  const raus = new Set(["beide Hände beschäftigt", ...fest]);
  if (fest.length === 1) raus.add("eine Hand beschäftigt");
  const liste = HAENDE.filter((h) => !raus.has(h));
  return liste.length ? liste : HAENDE;
}

export function tiefeFuer(wahl) {
  const pose = grund(wahl);
  let leiter = LEITERN[pose.leiter] || LEITERN.penis;
  if (wahl?.werkzeug === "finger") leiter = LEITERN.finger;
  if (wahl?.werkzeug === "dildo" || wahl?.werkzeug === "vibrator" || wahl?.werkzeug === "plug") leiter = LEITERN.dildo;
  if (wahl?.werkzeug === "strap") leiter = LEITERN.strap;

  const oben = VON_OBEN.includes(wahl?.kamera);
  return leiter.map((s) => ({ index: s.index, label: s.label, gesperrt: oben && s.index >= 3 }));
}

export function kamerasFuer(wahl) {
  const pose = grund(wahl);
  const quelle = Number(wahl?.quelle ?? 0);
  let ids = SOURCE_CAMERAS[quelle] || SELF_CAMERAS;

  if (wahl?.aufnahme === "näher") ids = ids.filter((id) => NAH_CAMS.includes(id));
  if (wahl?.aufnahme === "weiter") ids = ids.filter((id) => !WEIT_FERN.includes(id));

  const ziel = KAMERA_MAP[pose.kamera] || pose.kamera;
  if (ziel && ids.includes(ziel)) ids = [ziel, ...ids.filter((i) => i !== ziel)];

  return ids.length ? ids : CAMS_ROH.map((c) => c.id);
}

export function quellenFuer() {
  return QUELLEN.map((label, index) => ({ index, label }));
}

/* ---------- Prompt ---------- */
export function buildPrompt(wahl) {
  const p = grund(wahl);
  const teile = [];

  const a = wahl?.art ? ART[wahl.art] : null;
  if (a && a.id !== "leer_art") teile.push(a.label);
  if (p.id !== "leer_pose") teile.push(p.label);
  if (wahl?.ort) teile.push("auf " + wahl.ort);

  const tiefe = tiefeFuer(wahl).find((t) => t.index === Number(wahl?.tiefe));
  if (tiefe && wahl?.tiefe !== null) teile.push(tiefe.label);

  const w = wahl?.werkzeug ? WERKZEUGE[wahl.werkzeug] : null;
  if (w) teile.push("mit " + w.label);
  if (wahl?.bild) teile.push(BILD[wahl.bild]?.label);
  if (wahl?.gesicht) teile.push(GESICHT[wahl.gesicht]?.label);
  if (wahl?.kleidung) teile.push(wahl.kleidung);
  if (wahl?.haende) teile.push("Hände: " + wahl.haende);
  if (wahl?.aufnahme) teile.push(wahl.aufnahme);
  if (wahl?.fluessigkeit) teile.push(wahl.fluessigkeit);
  if (wahl?.licht) teile.push(wahl.licht);
  if (wahl?.kamera) teile.push(CAMS[wahl.kamera]?.label ?? LEER_CAM.label);
  if (QUELLEN[wahl?.quelle]) teile.push(QUELLEN[wahl.quelle]);
  if (p.sicht) teile.push(p.sicht);
  if (wahl?.zusatz) teile.push(bereinige(wahl.zusatz));

  return bereinige(teile.filter(Boolean).join(", ")).slice(0, GRENZE);
}

export function buildNegative(wahl) {
  const p = grund(wahl);
  const neg = new Set(["AI-Look", "glatte Haut", "übertrieben großes Glied"]);
  NEGPENIS.forEach((n) => neg.add(n));

  const kamera = KAMERA_MAP[wahl?.kamera] || wahl?.kamera;
  if (POV_ACHSEN.includes(kamera)) NEGPOV.forEach((n) => neg.add(n));
  if (FERN_CAMERAS.includes(kamera)) NEGFERN.forEach((n) => neg.add(n));
  if (wahl?.bild === "sie_ganz" || wahl?.bild === "nur_er") NEGREF.forEach((n) => neg.add(n));
  if (wahl?.bild === "sie_er_ohne" || wahl?.bild === "nur_er_ohne") neg.add("Gesicht im Bild");

  (p.neg || []).forEach((n) => neg.add(n));
  (ANSCHNITT_NEG[wahl?.anschnitt] || []).forEach((n) => neg.add(n));
  if (wahl?.licht) NEGHEIMLICH.forEach((n) => neg.add(n));
  if (wahl?.fluessigkeit === "kein") NEGFLUID.forEach((n) => neg.add(n));
  if (["dildo", "vibrator", "plug", "strap"].includes(wahl?.werkzeug)) NEGDILDO.forEach((n) => neg.add(n));
  if (Number(wahl?.tiefe) === 4) neg.add("nur Spitze sichtbar");

  return bereinige([...neg].join(", ")).slice(0, NEG_MAX);
}

export const nurNegativ = (wahl) => buildNegative(wahl);

/* ---------- Prüfung ---------- */
export function pruefen(wahl) {
  const warnungen = [];
  const p = grund(wahl);

  if (!wahl?.art) warnungen.push("Keine Handlung gewählt.");
  if (wahl?.art && p.art !== wahl.art) warnungen.push("Haltung passt nicht zur Handlung.");
  if (!wahl?.kamera) warnungen.push("Kein Kamerawinkel gewählt.");
  if (buildPrompt(wahl).length > GRENZE) warnungen.push("Prompt überschreitet die Grenze.");
  if (buildNegative(wahl).length > NEG_MAX) warnungen.push("Negative überschreiten die Grenze.");
  if (p.ihrGesicht && !wahl?.gesicht) warnungen.push("Ihr Gesicht ist hier im Bild, aber nicht gewählt.");
  if (VON_OBEN.includes(wahl?.kamera) && Number(wahl?.tiefe) >= 3) warnungen.push("Tiefe Stufe ist von oben nicht zu sehen.");
  return warnungen;
}

/* ---------- Übersicht ---------- */
export function uebersicht(wahl) {
  const p = grund(wahl);
  const tiefe = tiefeFuer(wahl).find((t) => t.index === Number(wahl?.tiefe));
  const teile = [
    wahl?.art ? ART[wahl.art]?.label : null,
    p.id !== "leer_pose" ? p.label : null,
    wahl?.ort,
    tiefe?.label,
    wahl?.werkzeug ? WERKZEUGE[wahl.werkzeug]?.label : null,
    wahl?.bild ? BILD[wahl.bild]?.label : null,
    wahl?.gesicht ? GESICHT[wahl.gesicht]?.label : null,
    wahl?.kleidung,
    wahl?.haende,
    wahl?.aufnahme,
    wahl?.fluessigkeit,
    wahl?.licht,
    wahl?.kamera ? CAMS[wahl.kamera]?.label : null,
    QUELLEN[wahl?.quelle],
    wahl?.zusatz,
  ].filter(Boolean);
  return teile.join(" · ");
}

export function plan(wahl) {
  const prompt = buildPrompt(wahl);
  const negative = buildNegative(wahl);
  return { prompt, negative, zeichen: prompt.length, negZeichen: negative.length, grenze: GRENZE, negGrenze: NEG_MAX, warnungen: pruefen(wahl) };
}

export { BLOECKE };
export * from "./promptBloecke";