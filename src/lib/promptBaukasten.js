// src/lib/promptBaukasten.js
// Aufbau des Baukastens. Die Texte liegen in promptBloecke.js.
// Tiefenstufen hängen am Werkzeug, damit dort nicht Eichel steht, wo ein Dildo ist.

import { ART_ORDER, BLOECKE } from "@/lib/promptBloecke";

export { ART_ORDER };

export const NEGREF = "duplicate head, two faces, hair across the face, studio light, softbox, portrait crop, changed face, swapped people";

export const QUELLEN = [
  { id: "pov", label: "POV" },
  { id: "third", label: "Ein Dritter" },
];

export const CAMS = [
  { id: "hand_flash", quelle: "pov", axis: "pov", label: "Handy einhändig, Blitz", en: "POV smartphone photo, one-handed, held slightly crooked, harsh direct on-camera flash, dark room, overexposed foreground falling off to black." },
  { id: "hand_tilt", quelle: "pov", axis: "pov", label: "Handy schief, Mischlicht", en: "Amateur phone snapshot, POV from above, camera tilted 8°, part of his thumb at the frame edge. Mixed light: ceiling lamp plus the glow of the phone screen." },
  { id: "video_still", quelle: "pov", axis: "pov", label: "Videostandbild", en: "Frame grab from a shaky handheld phone video, POV, slight motion blur, low bitrate artifacts." },
  { id: "top_down", quelle: "pov", axis: "top", label: "Direkt von oben", en: "Amateur phone photo, camera directly above the contact point, 90° down, his hips at the top edge of the frame." },
  { id: "nightstand", quelle: "third", axis: "third", label: "Nachttisch, Timer", en: "Amateur phone photo taken with the phone propped on a nightstand and a timer, slightly low angle, tilted horizon, blurred foreground, both bodies fully in frame." },
  { id: "third_side", quelle: "third", axis: "third", label: "Dritter, seitlich tief", en: "Amateur phone photo from a low side angle, taken by a third person standing at the bed edge, both bodies in profile, slight motion blur." },
  { id: "third_front", quelle: "third", axis: "third", label: "Dritter, vor ihm", en: "Amateur phone photo from the front, taken by a third person standing behind him, her face and the junction both in frame, harsh flash." },
  { id: "macro", quelle: "any", axis: "macro", label: "Makro, ohne Körper", en: "Macro detail photograph, no faces, no torso, the frame filled entirely by the two bodies." },
];

export const REFS = [
  { id: "none", label: "ohne Referenz", en: "" },
  { id: "both", label: "Frau @Image1, Mann @Image2", en: "References: @Image1 = the woman, @Image2 = the man. Faces, hair, skin tone, bodies exactly, unchanged.", brauchtIhn: true },
  { id: "her", label: "nur Frau @Image1", en: "References: @Image1 = the woman. Face and body exactly, unchanged. The reference sets only face and body — not lighting, not framing, not camera angle." },
  { id: "body", label: "nur Körper @Image2", en: "References: @Image2 = his torso, skin tone and build exactly, unchanged.", bodyOnly: true, brauchtIhn: true },
];

export const FOCUS = [
  { id: "junction", label: "Kontaktstelle scharf", en: "Sharpest area is the junction, everything else soft." },
  { id: "face_soft", label: "Gesicht unscharf", en: "Junction sharpest, her face softly out of focus.", needsFace: true },
  { id: "macro_sharp", label: "Makro-Schärfe", en: "Shallow depth of field, 100mm macro, sharp only on the contact zone, soft falloff." },
];

export const LOOKS = [
  { id: "flash", label: "Blitz, Nacht", en: "Harsh flash, black falloff, noise in the shadows, JPEG look, no color grading." },
  { id: "flat", label: "Mischlicht, flach", en: "Flat contrast, HDR, faint motion blur at the edges." },
  { id: "warm", label: "Warmes Deckenlicht", en: "Warm ceiling lamp, grainy shadows, straight-out-of-camera." },
  { id: "morning", label: "Morgenlicht", en: "Morning light through thin curtains, washed-out exposure, natural noise." },
  { id: "dim", label: "Gedämpft, dunkel", en: "Single warm lamp from above, deep shadows, dark edges." },
];

export const ART = BLOECKE;

export const LEER = { art: "vag", womit: "penis", quelle: "pov", cam: "hand_flash", ref: "none", pose: 0, action: 0, depth: 1, focus: "junction", look: "flash", extra: "" };

// Was geht noch, was fliegt raus. Alles, was nicht in den Listen steht, ist nicht wählbar.
export function plan(state) {
  const artId = ART[state.art] ? state.art : "vag";
  const art = ART[artId];

  // Das Werkzeug bestimmt Anatomie, Negativ und die Tiefenstufen. Ohne Wahl das erste.
  const werkzeug = art.werkzeuge.find((eintrag) => eintrag.id === state.womit) ?? art.werkzeuge[0];

  const poseIdx = art.poses[state.pose] ? state.pose : 0;
  const pose = art.poses[poseIdx];
  const actIdx = art.actions[state.action] ? state.action : 0;
  const action = art.actions[actIdx];

  const axes = new Set(pose.axes);
  if (action.hands) {
    axes.delete("pov");
    axes.delete("top");
  }
  const camOk = (cam) => cam.axis === "macro" || axes.has(cam.axis);

  const quellen = QUELLEN.filter((q) => CAMS.some((cam) => cam.quelle === q.id && camOk(cam)));
  const quelle = quellen.some((q) => q.id === state.quelle) ? state.quelle : quellen[0].id;

  const cams = CAMS.filter((cam) => (cam.quelle === quelle || cam.quelle === "any") && camOk(cam));
  const cam = cams.find((entry) => entry.id === state.cam) ?? cams[0];

  // Bei einer Person allein fällt die Referenz auf seinen Körper weg.
  const refs = REFS.filter((ref) => !(ref.bodyOnly && cam.axis === "macro")
    && !(ref.brauchtIhn && art.personen === "her"));
  const ref = refs.find((entry) => entry.id === state.ref) ?? refs[0];

  const focusList = FOCUS.filter((entry) => !(entry.needsFace && cam.axis === "macro"));
  const focus = focusList.find((entry) => entry.id === state.focus) ?? focusList[0];

  // Die Tiefe kommt aus dem Werkzeug, nicht aus der Spielart.
  const depths = werkzeug.depths;
  const depth = depths[state.depth] ? state.depth : depths.findIndex((entry) => entry.key === werkzeug.depthDefault);
  const look = LOOKS.find((entry) => entry.id === state.look) ?? LOOKS[0];

  return {
    art, artId, werkzeug, werkzeuge: art.werkzeuge,
    pose, poseIdx, action, actIdx, quellen, quelle, cams, cam, refs, ref,
    focusList, focus, depths, depth: depth < 0 ? 0 : depth, looks: LOOKS, look,
    extra: state.extra ?? "",
  };
}

export function buildPrompt(p) {
  const parts = [p.art.personen === "her" ? "A woman alone." : "A man and a woman."];
  parts.push(p.cam.en);
  if (p.ref.en) parts.push(p.ref.en);
  parts.push([p.pose.text, p.action.text, p.extra].filter(Boolean).join(" "));
  parts.push("Insertion depth: " + p.depths[p.depth].text.replace("{L}", p.pose.contact).replace(/\.+$/, "") + ".");
  parts.push(p.werkzeug.anat[p.depths[p.depth].key]);
  parts.push(p.focus.en);
  parts.push(p.look.en);
  return parts.join("\n\n");
}

// Erst das Fehlerbild des Werkzeugs, dann die allgemeinen Fehler.
export function buildNegative(p) {
  return p.werkzeug.neg + ", " + NEGREF;
}

// Starttiefe des Werkzeugs: der hinterlegte Standard, sonst die erste Stufe.
export function startTiefe(artId, womit) {
  const art = ART[artId];
  if (!art) return 0;
  const werkzeug = art.werkzeuge.find((eintrag) => eintrag.id === womit) ?? art.werkzeuge[0];
  const index = werkzeug.depths.findIndex((entry) => entry.key === werkzeug.depthDefault);
  return index < 0 ? 0 : index;
}
