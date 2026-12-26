// src/lib/promptBaukasten.js
// Logik des Baukastens: Plan, Prompt, Negativ.
// Der Prompt wird aus Bausteinen zusammengesetzt, nie umformuliert.
// Reihenfolge: Personen, Ort, Pose, Tiefe, Winkel, Position, Anatomie, Handlung, Look, Fokus, Tiefenkontrolle, Extras.
// Was zu Ort oder Pose nicht passt, wird gar nicht erst angeboten.

import { ART_ORDER, BLOECKE, ORTE, POSITIONEN, POV_AUS, STELLUNGEN } from "@/lib/promptBloecke";

export { ART_ORDER, ORTE, POSITIONEN, STELLUNGEN };

export const ART = BLOECKE;

export const GRENZE = 1000;
export const NEG_MAX = 600;

// Alle POV-Achsen. pov schaut nach unten, pov_low nach oben aus dem Liegen.
export const POV_ACHSEN = ["pov", "pov_low"];

// Negativ, das für alle Spielarten gilt.
export const NEGREF =
  "deformed hands, extra fingers, fused fingers, six fingers, warped face, different face, plastic skin, orange skin, waxy skin, over-smoothed skin, airbrushed, studio light, 3d render, cgi, cartoon, illustration, drawing, text, watermark, logo, blurry, low resolution, cropped limb";

export const QUELLEN = [
  { id: "him", label: "POV, er hält das Handy" },
  { id: "her", label: "Sie hält das Handy" },
  { id: "third", label: "Ein Dritter" },
];

// Kameras je Quelle. achse ordnet sie den Posenachsen zu, winkel beschreibt die Stellung
// zum Kontaktpunkt. Der Winkel ist der einzige Ort, an dem die Perspektive steht.
export const CAMS = {
  pov: {
    label: "POV, Blick von oben",
    quellen: ["him"],
    achse: "pov",
    winkel:
      "Camera at eye level of the person holding it, looking down along the bodies, the contact point running away from the lens and foreshortened, hips at the frame edge.",
  },
  pov_low: {
    label: "POV, von unten",
    quellen: ["him"],
    achse: "pov_low",
    winkel:
      "Camera held low at his own chest while he lies, tilted up toward her, her face and chest above the lens, his stomach at the lower edge, everything above him foreshortened.",
  },
  front: {
    label: "Von vorn, Gesicht im Bild",
    quellen: ["her", "third"],
    achse: "front",
    winkel:
      "Camera in front of the bodies at hip height, faces toward the lens, the contact point low in the frame and partly hidden by the hips.",
  },
  side: {
    label: "Seitlich, Kontakt im Profil",
    quellen: ["third"],
    achse: "side",
    winkel:
      "Camera in profile to the bodies at hip height, the contact point seen from the side, the free length of the object visible, nothing foreshortened.",
  },
  behind: {
    label: "Von hinten, über die Hüfte",
    quellen: ["third"],
    achse: "behind",
    winkel:
      "Camera behind the standing or kneeling person, looking over the hip along the back, the contact point running away from the lens and foreshortened.",
  },
  macro: {
    label: "Makro, ganz nah",
    quellen: ["her", "third"],
    achse: "macro",
    winkel:
      "Camera very close on the contact point, frame filled by the two bodies, shallow angle, no face in frame.",
  },
};

export const REFS = ["nur sie", "sie und er", "nur er"];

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
];

export const LEER = {
  art: "vag",
  werkzeug: "penis",
  ort: "bett",
  quelle: "third",
  cam: "side",
  position: "",
  pose: "",
  tiefe: "",
  aktion: "",
  refs: 1,
  focus: "contact",
  look: "phone",
  extras: "",
};

// Posen mit eigenem Möbelstück. Ohne Möbelwort im Text bleibt der Ort frei.
const OHNE_MOEBEL = /bed|mattress|pillow|headboard|sheet|sofa|armrest|cushion|chair|armchair|washer|appliance|wall|plaster|skirting|floor|dresser|wood|rug|counter|desk|step|tub|railing|stair/i;

// Erste Tiefenstufe des gewählten Werkzeugs.
export function startTiefe(artId, werkzeugId) {
  const art = ART[artId];
  if (!art) return "";
  const werkzeug = art.werkzeuge.find((entry) => entry.id === werkzeugId) ?? art.werkzeuge[0];
  return werkzeug?.depthDefault ?? werkzeug?.depths?.[0]?.[1] ?? "";
}

// Erstes Werkzeug der Spielart.
export function startWerkzeug(artId) {
  return ART[artId]?.werkzeuge?.[0]?.id ?? "";
}

// Erste Pose der Spielart.
export function startPose(artId) {
  return ART[artId]?.poses?.[0]?.id ?? "";
}

// Erster Ort, der zur ersten Pose der Spielart passt.
export function startOrt(artId) {
  return orteFuer(ART[artId]?.poses?.[0])[0]?.id ?? "bett";
}

// Orte, die zu dieser Pose passen. Ohne Möbelwort im Text bleibt der Ort frei.
export function orteFuer(pose) {
  if (!pose) return ORTE;
  const treffer = ORTE.filter((ort) => ort.passt.test(pose.text));
  if (treffer.length) return treffer;
  return ORTE.filter((ort) => ort.generisch);
}

// Posen, die zu diesem Ort passen. Posen ohne Möbelwort bleiben immer im Angebot.
export function posesFuer(art, ortId) {
  const ort = ORTE.find((entry) => entry.id === ortId);
  if (!ort) return art.poses;
  const treffer = art.poses.filter((pose) => !OHNE_MOEBEL.test(pose.text) || ort.passt.test(pose.text));
  return treffer.length ? treffer : art.poses;
}

// Alle Handlungen, die zu Werkzeug, Stellung, Achsen und Personenzahl passen.
export function aktionenFuer(art, werkzeug, pose, refs) {
  const beide = refs !== 0;
  return (art?.actions ?? []).filter((aktion) => {
    if (aktion.braucht === "beide" && !beide) return false;
    if (aktion.werkzeuge && !aktion.werkzeuge.includes(werkzeug?.id)) return false;
    if (aktion.stellungen && !aktion.stellungen.includes(pose?.gruppe)) return false;
    if (aktion.cam && !aktion.cam.some((achse) => (pose?.axes ?? []).includes(achse))) return false;
    return true;
  });
}

// Positionen, die zu Pose, Ort und Winkel passen. Aus dem Liegen gibt es kein „über ihr".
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
  return { ...LEER, art: artId, werkzeug, pose: startPose(artId), tiefe: startTiefe(artId, werkzeug), ort: startOrt(artId) };
}

// Prüft eine Wahl und liefert alles, was der Prompt braucht.
export function plan(state) {
  const art = ART[state.art] ?? ART.vag;
  const werkzeug = art.werkzeuge.find((entry) => entry.id === state.werkzeug) ?? art.werkzeuge[0];

  // Der Ort schneidet die Posen, die Pose schneidet die Orte.
  const orte = orteFuer(art.poses.find((entry) => entry.id === state.pose) ?? art.poses[0]);
  const ort = orte.find((entry) => entry.id === state.ort) ?? orte[0] ?? null;
  const poses = posesFuer(art, ort?.id);
  const pose = poses.find((entry) => entry.id === state.pose) ?? poses[0];

  const refsWahl = art.personen === "her" ? 0 : (state.refs ?? 1);
  const aktionen = aktionenFuer(art, werkzeug, pose, refsWahl);
  const aktion = aktionen.find((entry) => entry.id === state.aktion) ?? aktionen[0] ?? null;
  const stufe = werkzeug.depths.find((entry) => entry[1] === state.tiefe) ?? werkzeug.depths[0] ?? null;

  // Seine Hände: sein Finger im Einsatz belegt eine, eine beidhändige Handlung zwei.
  const belegt = (werkzeug.id === "finger" && art.personen === "both" ? 1 : 0)
    + (aktion?.beide ? 2 : aktion?.hands ? 1 : 0);

  // POV: überall, wo er allein filmt oder mit dem Toy arbeitet, und wo eine Hand frei bleibt.
  // Aus dem Liegen heraus zeigt die Kamera nach oben, nicht nach unten.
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

  // Position nur, wenn du selbst fotografierst und wirklich ein POV-Winkel steht.
  const positionen = state.quelle === "him" && cam ? positionenFuer(pose, ort?.id, cam.id) : [];
  const position = positionen.find((entry) => entry.id === state.position) ?? positionen[0] ?? null;

  const refs = art.personen === "her" ? [{ id: 0, label: "nur sie" }] : REFS.map((label, index) => ({ id: index, label }));

  const personen = art.personen === "her" || refsWahl === 0 ? "A woman alone." : "A man and a woman.";

  // Posen nach Stellung gruppiert, in fester Reihenfolge.
  const gruppen = STELLUNGEN
    .map((gruppe) => ({ gruppe, poses: poses.filter((entry) => entry.gruppe === gruppe) }))
    .filter((eintrag) => eintrag.poses.length > 0);

  return { art, werkzeug, ort, orte, poses, pose, aktion, aktionen, stufe, cams, cam, positionen, position, belegt, refs, gruppen, refsWahl, personen };
}

// Übersicht: welche Pose welchen Winkel erlaubt, und was eine Handlung davon nimmt.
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
        kurz: pose.text.split(",")[0],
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

  if (p.stufe) teile.push(SATZ(p.stufe[2].replace("{L}", p.pose.contact)));
  if (p.cam) {
    teile.push(SATZ(p.cam.winkel));
    if (p.position) teile.push(SATZ(p.position.text.replace("{O}", p.ort?.noun ?? "furniture")));
  }

  const anat = p.stufe ? p.werkzeug.anat[p.stufe[1]] : p.werkzeug.anat[p.werkzeug.depthDefault];
  if (anat) teile.push(anat);

  if (p.aktion) teile.push(SATZ(p.aktion.text));

  const look = LOOKS.find((entry) => entry.id === state.look);
  if (look) teile.push(`Light: ${look.label.toLowerCase()}, amateur phone photo, slight noise, no studio light.`);

  if (state.focus === "face") teile.push("Focus on her face, contact point softer.");
  else if (state.focus === "body") teile.push("Focus on the bodies, face softer.");
  else if (state.focus === "both") teile.push("Focus on contact point and face, both sharp.");

  // Kontrolle am Ende: dort wiegt sie am schwersten. Kontaktwerkzeuge heißen Coverage.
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
  teile.push(NEGREF);
  if (p.art.personen === "her") {
    teile.unshift(state.quelle === "him" ? "penis inside her" : "second person, second person's hand, penis inside her");
  }
  if (state.cam === "macro") teile.push("full body, wide shot");
  if (state.focus === "face") teile.push("cropped face, head out of frame");

  let text = teile.filter(Boolean).join(", ");
  // Tiefe oder Auflage, die nicht erreicht wurde, steht im Negativ.
  if (p.stufe?.[4]) text = `${text}, ${p.stufe[4]}`;
  // Bei POV filmst du selbst, sein Arm und seine Hand gehören ins Bild.
  if (p.art.personen === "her" && state.quelle === "him") text = text.replace("second person's hand, ", "");
  if (text.length > NEG_MAX) text = text.slice(0, NEG_MAX).replace(/,\s*[^,]*$/, "");
  return text;
}

// Kurzfassung für die Anzeige, ohne Anatomie.
export function kurz(state) {
  const p = plan(state);
  return [p.personen, p.ort?.label, p.pose.text, p.stufe?.[0], p.position?.label, p.aktion?.text].filter(Boolean).join(" · ");
}