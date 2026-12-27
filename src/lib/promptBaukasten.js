// src/lib/promptBaukasten.js
import {
  BLOECKE, ART_ORDER, CAMS, POV_ACHSEN, QUELLEN, SOURCE_CAMERAS, KAMERA_MAP,
  SELF_CAMERAS, THIRD_CAMERAS, FERN_CAMERAS, VON_OBEN,
  BILD, ANSCHNITT, ANSCHNITT_NEG, HAENDE, HANDFESSELN, GESICHT, KLEIDUNG,
  LOOKS, FLUESSIG, AUFNAHME,
  NEGREF, NEGPOV, NEGFERN, NEGPENIS, NEGACHSE, NEGDILDO, NEGSICHT,
  NEGFLUID, NEGHEIMLICH, GRENZE, NEG_MAX,
} from "./promptBloecke";

// ---------- Wahl ----------

export function leereWahl() {
  return {
    personen: 1,
    art: null,
    spielart: null,
    pose: null,
    tiefe: null,
    ort: null,
    bild: null,
    gesicht: null,
    kleidung: null,
    haende: null,
    kamera: null,
    anschnitt: null,
    quelle: 0,
    look: null,
    fluessig: null,
    aufnahme: null,
    extra: "",
    negExtra: "",
    raw: false,
    freitext: "",
  };
}

export function kurz(text, max = 40) {
  if (!text) return "";
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

// ---------- Nachschlagen ----------

export function artVon(wahl) {
  return BLOECKE[wahl?.art] ?? null;
}

export function spielartVon(wahl) {
  const art = artVon(wahl);
  if (!art?.werkzeuge) return null;
  return art[wahl?.spielart] ?? null;
}

export function poseVon(wahl) {
  const traeger = spielartVon(wahl) ?? artVon(wahl);
  if (!traeger?.stellungen) return null;
  return traeger.stellungen.find((p) => p.id === wahl?.pose) ?? null;
}

export function tiefeFuer(wahl) {
  const traeger = spielartVon(wahl) ?? artVon(wahl);
  if (!traeger?.tiefe) return null;
  const index = wahl?.tiefe ?? traeger.depthDefault ?? 0;
  return traeger.tiefe[index] ?? null;
}

export function haendeBelegt(wahl) {
  const pose = poseVon(wahl);
  const belegt = (pose?.haende ?? 0) + (wahl?.haende && wahl.haende !== "frei" ? 1 : 0);
  return belegt >= 2 || HANDFESSELN.includes(wahl?.haende);
}

// ---------- Auswahllisten ----------

export function aktionenFuer(wahl) {
  const anzahl = wahl?.personen ?? null;
  return ART_ORDER
    .filter((id) => BLOECKE[id])
    .filter((id) => anzahl == null || (BLOECKE[id].personen ?? []).includes(anzahl))
    .map((id) => ({ id, label: BLOECKE[id].label }));
}

export function werkzeugeFuer(wahl) {
  const art = artVon(wahl);
  if (!art?.werkzeuge) return [];
  return art.werkzeuge
    .filter((w) => art[w])
    .map((w) => ({ id: w, label: art[w].label ?? w }));
}

export function spielartenFuer(wahl) {
  return werkzeugeFuer(wahl);
}

export function startArt(wahl) {
  return aktionenFuer(wahl)[0]?.id ?? null;
}

export function startWerkzeug(wahl) {
  return werkzeugeFuer(wahl)[0]?.id ?? null;
}

export function startPose(wahl) {
  return posesFuer(wahl)[0]?.id ?? null;
}

export function posesFuer(wahl) {
  const traeger = spielartVon(wahl) ?? artVon(wahl);
  return traeger?.stellungen ?? [];
}

export function orteFuer(wahl) {
  const pose = poseVon(wahl);
  return pose?.orte ?? [];
}

export function tiefenFuer(wahl) {
  const traeger = spielartVon(wahl) ?? artVon(wahl);
  return traeger?.tiefe ?? [];
}

function quelleIndex(wahl) {
  const q = wahl?.quelle;
  if (typeof q === "number") return q;
  const treffer = QUELLEN.findIndex((e) => e.id === q || e.label === q);
  return treffer >= 0 ? treffer : 0;
}

export function kamerasFuer(wahl) {
  const pose = poseVon(wahl);
  if (!pose) return [];
  const erlaubt = SOURCE_CAMERAS[quelleIndex(wahl)] ?? SELF_CAMERAS;
  const roh = (pose.axes ?? []).map((a) => KAMERA_MAP[a]).filter(Boolean);
  const alle = [...new Set(roh)];
  let list = alle.filter((a) => erlaubt.includes(a));
  if (haendeBelegt(wahl)) list = list.filter((a) => !POV_ACHSEN.includes(a));
  return list.length ? list : alle;
}

export function anschnittFuer() {
  return Object.keys(ANSCHNITT);
}

export function bildFuer(wahl) {
  const pose = poseVon(wahl);
  const brauchtIhrGesicht = Boolean(pose?.ihrGesicht);
  return BILD.filter((b) => {
    if (brauchtIhrGesicht && !b.ihr) return false;
    if (wahl?.art === "solo" && b.refs > 0) return false;
    return true;
  });
}

export function gesichtFuer(wahl) {
  const bild = BILD.find((b) => b.id === wahl?.bild);
  if (!bild?.ihr) return [];
  return GESICHT;
}

export function kleidungFuer() {
  return KLEIDUNG;
}

export function haendeFuer(wahl) {
  const pose = poseVon(wahl);
  const belegt = pose?.haende ?? 0;
  const liste = ["frei"];
  if (belegt >= 2) return liste;
  for (const h of HAENDE) {
    if (h === "frei") continue;
    if (HANDFESSELN.includes(h) && belegt >= 1) continue;
    liste.push(h);
  }
  return liste;
}

export function quellenFuer() {
  return QUELLEN;
}

export function fluessigFuer() {
  return FLUESSIG;
}

export function aufnahmeFuer() {
  return AUFNAHME;
}

export function lookFuer() {
  return LOOKS;
}

// ---------- Ziel und Text ----------

export function zielVon(wahl) {
  const traeger = spielartVon(wahl) ?? artVon(wahl);
  return traeger?.ziel ?? "the contact point";
}

export function mitZiel(text, wahl) {
  return (text ?? "").replaceAll("{Z}", zielVon(wahl));
}

export function grund(wahl) {
  const teile = ["amateur phone photo, explicit, real couple, no studio"];
  const look = wahl?.look;
  if (look) teile.push(`light: ${look.toLowerCase()}`);
  const aufnahme = wahl?.aufnahme;
  if (aufnahme && aufnahme !== "ruhig") teile.push(`shot ${aufnahme}`);
  return teile.join(", ");
}

function anschnittText(wahl) {
  const cam = CAMS[wahl?.kamera];
  const gruppe = cam?.gruppe ?? "gleich";
  const tabelle = ANSCHNITT[wahl?.anschnitt];
  if (!tabelle) return "";
  return tabelle[gruppe] ?? "";
}

function refsText(bild) {
  if (!bild) return "";
  if (bild.refs === 0) return "her alone in frame";
  if (bild.refs === 2) return "her and two men in frame";
  if (bild.refs === 3) return bild.sein ? "him alone, face in frame" : "him alone, head out of frame";
  if (bild.refs === 4) return "her in frame, no man visible";
  if (bild.ihr && bild.sein) return "both faces inside the frame";
  if (bild.ihr) return "her face inside the frame, his head out of frame";
  return "both bodies in frame, no faces";
}

// ---------- Prompt ----------

export function buildPrompt(wahl) {
  if (wahl?.raw) return bereinige(wahl.freitext ?? "", GRENZE);
  const pose = poseVon(wahl);
  if (!pose) return "";

  const fest = [grund(wahl)];
  fest.push(mitZiel(pose.text, wahl));

  const kleid = KLEIDUNG.find((k) => k.id === wahl?.kleidung);
  if (kleid) fest.push(kleid.text);

  const sicht = (spielartVon(wahl) ?? artVon(wahl))?.sicht;
  if (sicht) fest.push(mitZiel(sicht, wahl));

  const tiefe = tiefeFuer(wahl);
  if (tiefe) {
    fest.push(mitZiel(tiefe[2], wahl));
    if (tiefe[3]) fest.push(`visible: ${tiefe[3]}`);
  }

  const bild = BILD.find((b) => b.id === wahl?.bild);
  if (bild) fest.push(refsText(bild));

  const gesicht = GESICHT.find((g) => g.id === wahl?.gesicht);
  if (gesicht && bild?.ihr) fest.push(`her face: ${gesicht.text}`);

  const hand = wahl?.haende && wahl.haende !== "frei" ? wahl.haende : null;
  if (hand) fest.push(`his hands: ${hand.toLowerCase()}`);

  const cam = CAMS[wahl?.kamera];
  if (cam) {
    const solo = (bild?.refs ?? 1) !== 1;
    fest.push(solo && cam.solo ? cam.solo : cam.winkel);
    const anschnitt = anschnittText(wahl);
    if (anschnitt) fest.push(`framing: ${anschnitt}`);
  }

  if (wahl?.fluessig) fest.push(`wetness: ${wahl.fluessig}`);
  if (wahl?.extra) fest.push(wahl.extra);

  return bereinige(fest.filter(Boolean).join(", "), GRENZE);
}

// ---------- Negativ ----------

export function buildNegative(wahl) {
  const teile = [NEGREF];
  const pose = poseVon(wahl);
  const traeger = spielartVon(wahl) ?? artVon(wahl);

  if (wahl?.kamera && POV_ACHSEN.includes(wahl.kamera)) teile.push(...NEGPOV);
  if (wahl?.kamera && FERN_CAMERAS.includes(wahl.kamera)) teile.push(...NEGFERN);
  if (traeger?.sicht) teile.push(...NEGSICHT);
  if (traeger?.tiefe) teile.push(...NEGPENIS, ...NEGACHSE, ...NEGDILDO);
  if (wahl?.fluessig) teile.push(...NEGFLUID);
  if (wahl?.aufnahme === "ruhig") teile.push(...NEGHEIMLICH);

  for (const n of traeger?.neg ?? []) teile.push(n);
  for (const n of pose?.neg ?? []) teile.push(n);

  const cam = CAMS[wahl?.kamera];
  for (const n of cam?.neg ?? []) teile.push(n);

  const kleid = KLEIDUNG.find((k) => k.id === wahl?.kleidung);
  if (kleid) for (const n of kleid.neg) teile.push(n);

  const bild = BILD.find((b) => b.id === wahl?.bild);
  for (const n of bild?.neg ?? []) teile.push(n);

  const gesicht = GESICHT.find((g) => g.id === wahl?.gesicht);
  if (gesicht && bild?.ihr) for (const n of gesicht.neg ?? []) teile.push(n);

  for (const n of ANSCHNITT_NEG[wahl?.anschnitt] ?? []) teile.push(n);

  if (wahl?.negExtra) teile.push(wahl.negExtra);

  return bereinige([...new Set(teile)].join(", "), NEG_MAX);
}

export function nurNegativ(wahl) {
  return buildNegative(wahl);
}

// ---------- Prüfen ----------

export function pruefen(wahl) {
  const fehler = [];
  if (!wahl?.art) fehler.push("keine Handlung gewählt");
  if (wahl?.art && !poseVon(wahl)) fehler.push("keine Stellung gewählt");

  const pose = poseVon(wahl);
  const traeger = spielartVon(wahl) ?? artVon(wahl);

  if (pose && traeger?.tiefe && wahl?.tiefe != null) {
    if (wahl.tiefe > traeger.tiefe.length - 1) fehler.push("Tiefe zu groß für diese Handlung");
  }

  if (wahl?.kamera && pose && !kamerasFuer(wahl).includes(wahl.kamera)) {
    fehler.push("Winkel passt nicht zu Haltung oder Quelle");
  }

  if (wahl?.kamera && VON_OBEN.includes(wahl.kamera) && wahl?.tiefe === 0) {
    fehler.push("Eichel von oben nicht sichtbar");
  }

  if (wahl?.bild && !bildFuer(wahl).some((b) => b.id === wahl.bild)) {
    fehler.push("Bildwert passt nicht zur Handlung");
  }

  if (wahl?.gesicht && !gesichtFuer(wahl).length) {
    fehler.push("Miene ohne sichtbares Gesicht");
  }

  if (wahl?.haende && !haendeFuer(wahl).includes(wahl.haende)) {
    fehler.push("Handbelegung passt nicht zur Haltung");
  }

  const prompt = buildPrompt(wahl);
  if (prompt.length > GRENZE) fehler.push(`Prompt über ${GRENZE} Zeichen`);
  const negativ = buildNegative(wahl);
  if (negativ.length > NEG_MAX) fehler.push(`Negativ über ${NEG_MAX} Zeichen`);

  return fehler;
}

// ---------- Hilfen ----------

export function bereinige(text, max) {
  let sauber = (text ?? "")
    .replace(/\s+/g, " ")
    .replace(/\s+,/g, ",")
    .replace(/,,+/g, ",")
    .replace(/^[,\s]+|[,\s]+$/g, "")
    .trim();
  if (max && sauber.length > max) {
    sauber = sauber.slice(0, max);
    const schnitt = sauber.lastIndexOf(", ");
    if (schnitt > max * 0.7) sauber = sauber.slice(0, schnitt);
    sauber = sauber.replace(/[,\s]+$/g, "");
  }
  return sauber;
}

export function stufen(wahl) {
  return [
    { feld: "personen", wert: wahl?.personen },
    { feld: "art", wert: wahl?.art },
    { feld: "spielart", wert: wahl?.spielart },
    { feld: "pose", wert: wahl?.pose },
    { feld: "ort", wert: wahl?.ort },
    { feld: "tiefe", wert: wahl?.tiefe },
    { feld: "kamera", wert: wahl?.kamera },
    { feld: "anschnitt", wert: wahl?.anschnitt },
    { feld: "bild", wert: wahl?.bild },
    { feld: "gesicht", wert: wahl?.gesicht },
    { feld: "kleidung", wert: wahl?.kleidung },
    { feld: "haende", wert: wahl?.haende },
    { feld: "look", wert: wahl?.look },
    { feld: "fluessig", wert: wahl?.fluessig },
    { feld: "aufnahme", wert: wahl?.aufnahme },
  ];
}

export function startBild() {
  return BILD[0]?.id ?? null;
}

export function startOrt(wahl) {
  return posesFuer(wahl)[0]?.orte?.[0] ?? null;
}

export function startTiefe(wahl) {
  const traeger = spielartVon(wahl) ?? artVon(wahl);
  return traeger?.depthDefault ?? 0;
}

export function uebersicht(wahl) {
  const teile = stufen(wahl).filter((s) => s.wert != null && s.wert !== "");
  return teile.map((s) => `${s.feld}: ${kurz(String(s.wert), 28)}`).join(" · ");
}

export function plan(wahl) {
  return {
    prompt: buildPrompt(wahl),
    negativ: buildNegative(wahl),
    fehler: pruefen(wahl),
    uebersicht: uebersicht(wahl),
  };
}

export { GRENZE, NEG_MAX };

export * from "./promptBloecke";