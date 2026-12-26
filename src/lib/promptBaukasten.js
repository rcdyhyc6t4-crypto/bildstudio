// src/lib/promptBaukasten.js
// Logik des Baukastens: Plan, Prompt, Negativ.
// Der Prompt wird aus Bausteinen zusammengesetzt, nie umformuliert.
// Auswahltexte deutsch, Prompt-Text englisch.
// Reihenfolge: Personen, Ort, Pose, Kleidung, Tiefe, Winkel, Position, Aufnahme, Ausdruck, Anatomie, Handlung, Fesseln, Flüssigkeit, Menge, Look, Fokus, Kontrolle, Extras.

import {
  ART_ORDER, AUFNAHME, AUSDRUCK, BLOECKE, FESSELN, FLUESSIG, KLEIDUNG, MENGE, NEGERWISCHT, NEGHEIMLICH, ORTE, POSITIONEN, POV_AUS, STELLUNGEN, ZWEI_MANN,
} from "@/lib/promptBloecke";

export { ART_ORDER, AUFNAHME, AUSDRUCK, FESSELN, FLUESSIG, KLEIDUNG, MENGE, ORTE, POSITIONEN, STELLUNGEN };

export const ART = BLOECKE;

export const GRENZE = 1000;
export const NEG_MAX = 600;

export const POV_ACHSEN = ["pov", "pov_low"];

export const NEGREF =
  "deformed hands, extra fingers, fused fingers, six fingers, warped face, different face, plastic skin, orange skin, waxy skin, over-smoothed skin, airbrushed, studio light, 3d render, cgi, cartoon, illustration, drawing, text, watermark, logo, blurry, low resolution, cropped limb";

export const NEGFLUID = "exaggerated fluid, water jet, garden hose spray, foam, mist, puddle, paint-like semen, thick blobs, huge amount, mask-like coverage, evenly spread";

export const QUELLEN = [
  { id: "him", label: "POV, er hält das Handy" },
  { id: "her", label: "Sie hält das Handy" },
  { id: "third", label: "Ein Dritter" },
];

export const CAMS = {
  pov: { label: "POV, Blick von oben", quellen: ["him"], achse: "pov", winkel: "Camera at eye level of the person holding it, looking down along the bodies, the contact point running away from the lens and foreshortened, hips at the frame edge." },
  pov_low: { label: "POV, von unten", quellen: ["him"], achse: "pov_low", winkel: "Camera held low at his own chest while he lies, tilted up toward her, her face and chest above the lens, his stomach at the lower edge, everything above him foreshortened." },
  front: { label: "Von vorn, Gesicht im Bild", quellen: ["her", "third"], achse: "front", winkel: "Camera in front of the bodies at hip height, faces toward the lens, the contact point low in the frame and partly hidden by the hips." },
  side: { label: "Seitlich, Kontakt im Profil", quellen: ["third"], achse: "side", winkel: "Camera in profile to the bodies at hip height, the contact point seen from the side, the free length of the object visible, nothing foreshortened." },
  behind: { label: "Von hinten, über die Hüfte", quellen: ["third"], achse: "behind", winkel: "Camera behind the standing or kneeling person, looking over the hip along the back, the contact point running away from the lens and foreshortened." },
  macro: { label: "Makro, ganz nah", quellen: ["her", "third"], achse: "macro", winkel: "Camera very close on the contact point, frame filled by the two bodies, shallow angle, no face in frame." },
};

// 0 nur sie · 1 sie und er · 2 sie und zwei Männer · 3 nur er · 4 sie, er außerhalb des Bildes
export const REFS = ["nur sie", "sie und er", "sie und zwei Männer", "nur er", "sie, er nicht im Bild"];

export const FOCUS = [
  { id: "contact", label: "Kontaktpunkt" },
  { id: "face", label: "Gesicht" },
  { id: "body", label: "Körper" },
  { id: "both", label: "Kontakt und Gesicht" },
];

export const LOOKS = [
  { id: "phone", label: "Handy, vorhandenes Licht" },
  { id: "flash", label: "Handy mit Blitz" },
  { id: "window", label: "Fensterlicht, weich" },
  { id: "lamp", label: "Stehlampe, warm" },
  { id: "bath", label: "Badezimmerlicht" },
  { id: "neon", label: "Neon, hart" },
];

export const LEER = {
  art: "vag",
  werkzeug: "penis",
  ort: "bett",
  pose: "",
  tiefe: "",
  kleidung: "nackt",
  fesseln: "keine",
  fluessig: "keine",
  menge: "wenig",
  aufnahme: "normal",
  ausdruck: "ueberrascht",
  quelle: "third",
  cam: "side",
  position: "",
  aktion: "",
  refs: 1,
  focus: "contact",
  look: "phone",
  extras: "",
};

const OHNE_MOEBEL = /bed|mattress|pillow|headboard|sheet|sofa|armrest|cushion|chair|armchair|washer|appliance|wall|plaster|skirting|floor|dresser|wood|rug|counter|desk|step|tub|railing|stair|bench/i;

export function startTiefe(artId, werkzeugId) {
  const art = ART[artId];
  if (!art) return "";
  const werkzeug = art.werkzeuge.find((entry) => entry.id === werkzeugId) ?? art.werkzeuge[0];
  return werkzeug?.depthDefault ?? werkzeug?.depths?.[0]?.[1] ?? "";
}

export function startWerkzeug(artId) {
  return ART[artId]?.werkzeuge?.[0]?.id ?? "";
}

export function startPose(artId) {
  return ART[artId]?.poses?.[0]?.id ?? "";
}

export function startOrt(artId) {
  return orteFuer(ART[artId]?.poses?.[0])[0]?.id ?? "bett";
}

export function orteFuer(pose) {
  if (!pose) return ORTE;
  const treffer = ORTE.filter((ort) => ort.passt.test(pose.text));
  if (treffer.length) return treffer;
  return ORTE.filter((ort) => ort.generisch);
}

export function posesFuer(art, ortId) {
  const ort = ORTE.find((entry) => entry.id === ortId);
  if (!ort) return art.poses;
  const treffer = art.poses.filter((pose) => !OHNE_MOEBEL.test(pose.text) || ort.passt.test(pose.text));
  return treffer.length ? treffer : art.poses;
}

export function kleidungFuer(refs, belegt) {
  return KLEIDUNG.filter((stueck) => {
    if (stueck.braucht === "beide" && (refs === 0 || refs === 3)) return false;
    if (stueck.id === "hose" && belegt >= 2) return false;
    return true;
  });
}

export function fesselnFuer(pose, ortId) {
  if (!pose) return FESSELN.filter((eintrag) => !eintrag.orte && !eintrag.gruppen);
  return FESSELN.filter((eintrag) => {
    if (eintrag.gruppen && !eintrag.gruppen.includes(pose.gruppe)) return false;
    if (eintrag.orte && !eintrag.orte.includes(ortId)) return false;
    return true;
  });
}

export function fluessigFuer(art, refs, cam) {
  return FLUESSIG.filter((eintrag) => {
    if (eintrag.arten && !eintrag.arten.includes(art.id)) return false;
    if (["creampie", "bauch", "brust", "gesicht"].includes(eintrag.id)) {
      if (!art.werkzeuge.some((w) => w.id === "penis" || w.id === "strap")) return false;
      if (refs === 0 || refs === 3) return false;
    }
    if (eintrag.id === "squirt" && cam === "behind") return false;
    return true;
  });
}

export function aktionenFuer(art, werkzeug, pose, refs, gefesselt, heimlich) {
  const beide = refs !== 0;
  return (art?.actions ?? []).filter((aktion) => {
    if (aktion.braucht === "beide" && !beide) return false;
    if (gefesselt && aktion.ihreHaende) return false;
    if (heimlich && aktion.blick) return false;
    if (aktion.werkzeuge && !aktion.werkzeuge.includes(werkzeug?.id)) return false;
    if (aktion.stellungen && !aktion.stellungen.includes(pose?.gruppe)) return false;
    if (aktion.cam && !aktion.cam.some((achse) => (pose?.axes ?? []).includes(achse))) return false;
    return true;
  });
}

export function positionenFuer(pose, ortId, cam) {
  if (!pose) return [];
  return POSITIONEN.filter((position) => {
    if (position.gruppen && !position.gruppen.includes(pose.gruppe)) return false;
    if (position.orte && !position.orte.includes(ortId)) return false;
    if (cam === "pov_low" && position.id === "ueber") return false;
    return true;
  });
}

export function leereWahl(artId) {
  const werkzeug = startWerkzeug(artId);
  return {
    ...LEER,
    art: artId,
    werkzeug,
    pose: startPose(artId),
    tiefe: startTiefe(artId, werkzeug),
    ort: startOrt(artId),
    refs: ART[artId]?.personen === "her" ? 0 : 1,
  };
}

export function plan(state) {
  const art = ART[state.art] ?? ART.vag;
  const werkzeug = art.werkzeuge.find((entry) => entry.id === state.werkzeug) ?? art.werkzeuge[0];

  const orte = orteFuer(art.poses.find((entry) => entry.id === state.pose) ?? art.poses[0]);
  const ort = orte.find((entry) => entry.id === state.ort) ?? orte[0] ?? null;
  const poses = posesFuer(art, ort?.id);
  const pose = poses.find((entry) => entry.id === state.pose) ?? poses[0];

  const refsWahl = state.refs ?? 1;
  const fesselnWahl = state.fesseln ?? "keine";
  const gefesselt = fesselnWahl !== "keine";
  const aufnahmeWahl = state.aufnahme ?? "normal";
  const aufnahme = AUFNAHME.find((eintrag) => eintrag.id === aufnahmeWahl) ?? AUFNAHME[0];
  const erwischt = Boolean(aufnahme.erwischt);
  const heimlich = aufnahmeWahl !== "normal" && !erwischt;

  const aktionen = aktionenFuer(art, werkzeug, pose, refsWahl, gefesselt, heimlich);
  const aktion = aktionen.find((entry) => entry.id === state.aktion) ?? aktionen[0] ?? null;
  const stufe = werkzeug.depths.find((entry) => entry[1] === state.tiefe) ?? werkzeug.depths[0] ?? null;

  const belegt = (werkzeug.id === "finger" && art.personen === "both" ? 1 : 0)
    + (aktion?.beide ? 2 : aktion?.hands ? 1 : 0);

  let achsen = [...(pose.axes ?? ["side", "macro"])];
  const povAchse = pose.povUnten ? "pov_low" : "pov";
  const povGrund = ["solo", "fingering"].includes(art.id) || ["dildo", "finger"].includes(werkzeug.id);
  if (povGrund && !achsen.includes(povAchse)) achsen.push(povAchse);
  if (POV_AUS.includes(pose.id)) achsen = achsen.filter((achse) => !POV_ACHSEN.includes(achse));
  if (belegt >= 2) achsen = achsen.filter((achse) => !POV_ACHSEN.includes(achse));
  if (aktion?.cam) achsen = achsen.filter((achse) => aktion.cam.includes(achse));

  const cams = Object.entries(CAMS)
    .filter(([, cam]) => achsen.includes(cam.achse))
    .filter(([, cam]) => cam.quellen.includes(state.quelle))
    .map(([id, cam]) => ({ id, ...cam }));
  const cam = cams.find((entry) => entry.id === state.cam) ?? cams[0] ?? null;

  const kleidungen = kleidungFuer(refsWahl, belegt);
  const kleidung = kleidungen.find((eintrag) => eintrag.id === state.kleidung) ?? kleidungen[0] ?? null;

  const fesselnListe = fesselnFuer(pose, ort?.id);
  const fesseln = fesselnListe.find((eintrag) => eintrag.id === fesselnWahl) ?? fesselnListe[0] ?? null;

  const fluessigkeiten = fluessigFuer(art, refsWahl, cam?.id);
  const fluessig = fluessigkeiten.find((eintrag) => eintrag.id === state.fluessig) ?? fluessigkeiten[0] ?? null;
  const mengen = fluessig && fluessig.id !== "keine" ? MENGE : [];
  const menge = mengen.find((eintrag) => eintrag.id === state.menge) ?? mengen[0] ?? null;

  const ausdruecke = erwischt ? AUSDRUCK : [];
  const ausdruck = ausdruecke.find((eintrag) => eintrag.id === state.ausdruck) ?? ausdruecke[0] ?? null;

  const positionen = state.quelle === "him" && cam ? positionenFuer(pose, ort?.id, cam.id) : [];
  const position = positionen.find((entry) => entry.id === state.position) ?? positionen[0] ?? null;

  const refs = REFS.map((label, index) => ({ id: index, label }));

  const personen = refsWahl === 0
    ? "A woman alone."
    : refsWahl === 3
      ? "A man alone."
      : refsWahl === 2
        ? "A woman and two men."
        : refsWahl === 4
          ? "A woman in frame, a man with her whose body stays out of frame."
          : "A man and a woman.";

  const zweiter = refsWahl === 2 ? (ZWEI_MANN[pose.gruppe] ?? "") : "";

  const gruppen = STELLUNGEN
    .map((gruppe) => ({ gruppe, poses: poses.filter((entry) => entry.gruppe === gruppe) }))
    .filter((eintrag) => eintrag.poses.length > 0);

  return {
    art, werkzeug, ort, orte, poses, pose, aktion, aktionen, stufe, cams, cam, positionen, position,
    kleidungen, kleidung, fesselnListe, fesseln, fluessigkeiten, fluessig, mengen, menge,
    aufnahmen: AUFNAHME, aufnahme, erwischt, heimlich, ausdruecke, ausdruck,
    belegt, refs, gruppen, refsWahl, personen, zweiter,
  };
}

export function uebersicht(state) {
  const p = plan(state);
  return p.gruppen.map((gruppe) => ({
    gruppe: gruppe.gruppe,
    poses: gruppe.poses.map((pose) => {
      const erlaubt = pose.axes ?? [];
      const pov = POV_ACHSEN.filter((achse) => erlaubt.includes(achse));
      const rest = erlaubt.filter((achse) => !POV_ACHSEN.includes(achse));
      return {
        id: pose.id,
        kurz: pose.label,
        frei: p.belegt === 0 ? erlaubt : rest,
        mitHand: p.belegt > 0 ? [...rest, ...pov] : [],
      };
    }),
  }));
}

const SATZ = (text) => (/[.!?]$/.test(text) ? text : `${text}.`);

export function buildPrompt(state) {
  const p = plan(state);
  const teile = [p.personen];
  if (p.ort) teile.push(SATZ(p.ort.text));
  teile.push(SATZ(p.pose.text));
  if (p.zweiter) teile.push(SATZ(p.zweiter));
  if (p.kleidung?.text) teile.push(SATZ(p.kleidung.text));

  if (p.stufe) teile.push(SATZ(p.stufe[2].replace("{L}", p.pose.contact)));
  if (p.cam) {
    teile.push(SATZ(p.cam.winkel));
    if (p.position) teile.push(SATZ(p.position.text.replace("{O}", p.ort?.noun ?? "furniture")));
  }
  if (p.aufnahme?.text) teile.push(SATZ(p.aufnahme.text));
  if (p.ausdruck?.text) teile.push(SATZ(p.ausdruck.text));

  const anat = p.stufe ? p.werkzeug.anat[p.stufe[1]] : p.werkzeug.anat[p.werkzeug.depthDefault];
  if (anat) teile.push(anat);

  if (p.aktion) teile.push(SATZ(p.aktion.text));
  if (p.fesseln?.text) teile.push(SATZ(p.fesseln.text));
  if (p.fluessig?.text) teile.push(SATZ(p.fluessig.text));
  if (p.menge?.text) teile.push(SATZ(p.menge.text));

  const look = LOOKS.find((entry) => entry.id === state.look);
  if (look) teile.push(`Light: ${look.label.toLowerCase()}, amateur phone photo, slight noise, no studio light.`);

  if (state.focus === "face") teile.push("Focus on her face, contact point softer.");
  else if (state.focus === "body") teile.push("Focus on the bodies, face softer.");
  else if (state.focus === "both") teile.push("Focus on contact point and face, both sharp.");

  if (p.stufe?.[3]) {
    teile.push(
      p.werkzeug.artig === "contact"
        ? `Coverage, do not show less: ${p.stufe[3]}.`
        : `Depth, do not go shallower: ${p.stufe[3]}.`,
    );
  }

  if (state.extras?.trim()) teile.push(SATZ(state.extras.trim()));

  return teile.join("\n\n");
}

export function buildNegative(state) {
  const p = plan(state);
  const teile = [p.werkzeug.neg];
  if (p.pose.neg) teile.push(p.pose.neg);
  if (p.ort?.neg) teile.push(p.ort.neg);
  if (p.kleidung?.neg) teile.push(p.kleidung.neg);
  if (p.fesseln?.neg) teile.push(p.fesseln.neg);
  if (p.fluessig?.neg) teile.push(p.fluessig.neg);
  if (p.fluessig && p.fluessig.id !== "keine") teile.push(NEGFLUID);
  if (p.aufnahme?.neg) teile.push(p.aufnahme.neg);
  if (p.ausdruck?.neg) teile.push(p.ausdruck.neg);
  if (p.heimlich) teile.push(NEGHEIMLICH);
  if (p.erwischt) teile.push(NEGERWISCHT);
  teile.push(NEGREF);
  if (p.art.personen === "her") {
    if (p.refsWahl === 4) teile.unshift("penis inside her, his torso in frame");
    else teile.unshift(state.quelle === "him" ? "penis inside her" : "second person, second person's hand, penis inside her");
  }
  if (p.refsWahl === 2) teile.push("only two people, missing third person");
  if (p.refsWahl === 3) teile.push("woman in frame, female body");
  if (p.refsWahl === 4) teile.push("his whole body in frame, his face");
  if (state.cam === "macro") teile.push("full body, wide shot");
  if (state.focus === "face") teile.push("cropped face, head out of frame");

  let text = teile.filter(Boolean).join(", ");
  if (p.stufe?.[4]) text = `${text}, ${p.stufe[4]}`;
  if (p.art.personen === "her" && state.quelle === "him") text = text.replace("second person's hand, ", "");
  if (text.length > NEG_MAX) text = text.slice(0, NEG_MAX).replace(/,\s*[^,]*$/, "");
  return text;
}

export function kurz(state) {
  const p = plan(state);
  return [p.personen, p.ort?.label, p.pose.label, p.kleidung?.label, p.fesseln?.label, p.fluessig?.label, p.menge?.label, p.aufnahme?.label, p.ausdruck?.label, p.stufe?.[0], p.position?.label, p.aktion?.label]
    .filter((teil) => teil && teil !== "nackt" && teil !== "nichts gefesselt" && teil !== "nichts" && teil !== "normal, wie abgesprochen")
    .join(" · ");
}