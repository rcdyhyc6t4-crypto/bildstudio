// src/lib/promptBaukasten.js
// Bausteine für den Prompt-Baukasten. Drei Schichten, strikt getrennt:
// Geometrie steht in den Blöcken (kamerfrei), der Blickwinkel an der Kamera,
// die sichtbare Länge als Maß in Handbreiten. Alles, was sich ausschließt,
// steht in den Achsen: eine Pose erlaubt nur bestimmte Kameraachsen,
// eine Aktion mit belegten Händen nimmt POV und Draufsicht heraus.

import { ART_ORDER, BLOECKE } from "@/lib/promptBloecke";

// Die Reihenfolge gehört zu den Daten und wird von hier nur weitergereicht.
export { ART_ORDER };

export const NEGREF = "duplicate head, two faces, second head, hair across the face, studio light, softbox, portrait crop, changed face, swapped people";

export const QUELLEN = [
  { id: "pov", label: "POV" },
  { id: "third", label: "Ein Dritter" },
];

export const CAMS = [
  { id: "hand_flash", quelle: "pov", axis: "pov", label: "Handy einhändig, Blitz", en: "POV smartphone photo, one-handed, held slightly crooked, harsh direct on-camera flash, dark room, overexposed foreground falling off to black.", winkel: "Camera above his hips looking down the line of the contact point, strongly foreshortened, his body at the top edge." },
  { id: "hand_tilt", quelle: "pov", axis: "pov", label: "Handy schief, Mischlicht", en: "Amateur phone snapshot, POV from above, camera tilted 8°, part of his thumb at the frame edge. Mixed light: ceiling lamp plus the glow of the phone screen.", winkel: "Camera from above and slightly to the side, the contact point angled away from the lens, part of his thigh at the frame edge." },
  { id: "video_still", quelle: "pov", axis: "pov", label: "Videostandbild", en: "Frame grab from a shaky handheld phone video, POV, slight motion blur, low bitrate artifacts.", winkel: "Camera along his body, the contact point foreshortened away from the lens." },
  { id: "top_down", quelle: "pov", axis: "top", label: "Direkt von oben", en: "Amateur phone photo, camera directly above the contact point, 90° down, his hips at the top edge of the frame.", winkel: "Camera straight down onto the contact point, the bodies stacked one behind the other, almost end-on." },
  { id: "nightstand", quelle: "third", axis: "third", label: "Nachttisch, Timer", en: "Amateur phone photo taken with the phone propped on a nightstand and a timer, slightly low angle, tilted horizon, blurred foreground, both bodies fully in frame.", winkel: "Camera low beside the bed at the height of the contact point, seen at a shallow angle." },
  { id: "third_side", quelle: "third", axis: "third", label: "Dritter, seitlich tief", en: "Amateur phone photo from a low side angle, taken by a third person standing at the bed edge, both bodies in profile, slight motion blur.", winkel: "Camera in profile to the bodies, the contact point seen from the side, the full free length of the object visible." },
  { id: "third_front", quelle: "third", axis: "third", label: "Dritter, vor ihm", en: "Amateur phone photo from the front, taken by a third person standing behind him, her face and the junction both in frame, harsh flash.", winkel: "Camera behind him along his back, the contact point running away from the lens and foreshortened, his hips at the frame edge." },
  { id: "macro", quelle: "any", axis: "macro", label: "Makro, ohne Körper", en: "Macro detail photograph, no faces, no torso, the frame filled entirely by the two bodies.", winkel: "Camera very close on the contact point, the frame filled by the two bodies, shallow angle." },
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

export const LEER = { art: "vag", womit: "penis", quelle: "pov", cam: "hand_flash", ref: "none", pose: 0, action: 0, depth: 0, focus: "junction", look: "flash", extra: "" };

// Starttiefe der Spielart: der hinterlegte Standard, sonst die erste Stufe.
export function startTiefe(artId) {
  const art = ART[artId];
  if (!art || !art.depths) return 0;
  const index = art.depths.findIndex((depth) => depth.key === art.depthDefault);
  return index < 0 ? 0 : index;
}

// Erstes Werkzeug der Spielart.
export function startWerkzeug(artId) {
  return ART[artId]?.werkzeuge?.[0]?.id ?? "";
}

// Was geht noch, was fliegt raus. Alles, was nicht in den Listen steht, ist nicht wählbar.
export function plan(state) {
  const artId = ART[state.art] ? state.art : "vag";
  const art = ART[artId];

  const werkzeuge = art.werkzeuge ?? [{ id: "", label: "", anat: art.anat, neg: art.neg }];
  const werkzeug = werkzeuge.find((eintrag) => eintrag.id === state.womit) ?? werkzeuge[0];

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
  const quelle = quellen.some((q) => q.id === state.quelle) ? state.quelle : (quellen[0]?.id ?? "pov");

  const cams = CAMS.filter((cam) => (cam.quelle === quelle || cam.quelle === "any") && camOk(cam));
  const cam = cams.find((entry) => entry.id === state.cam) ?? cams[0] ?? CAMS[CAMS.length - 1];

  const refs = REFS.filter((ref) => !(ref.bodyOnly && cam.axis === "macro")
    && !(ref.brauchtIhn && art.personen === "her"));
  const ref = refs.find((entry) => entry.id === state.ref) ?? refs[0];

  const focusList = FOCUS.filter((entry) => !(entry.needsFace && cam.axis === "macro"));
  const focus = focusList.find((entry) => entry.id === state.focus) ?? focusList[0];

  const depths = art.depths ?? [];
  const depth = depths[state.depth] ? state.depth : 0;
  const look = LOOKS.find((entry) => entry.id === state.look) ?? LOOKS[0];

  return {
    art, artId, werkzeug, werkzeuge,
    pose, poseIdx, action, actIdx, quellen, quelle, cams, cam, refs, ref,
    focusList, focus, depths, depth, looks: LOOKS, look,
    extra: state.extra ?? "",
  };
}

export function buildPrompt(p) {
  const parts = [p.art.personen === "her" ? "A woman alone." : "A man and a woman."];
  parts.push(p.cam.en);
  if (p.ref.en) parts.push(p.ref.en);
  parts.push([p.pose.text, p.action.text].filter(Boolean).join(" "));
  // Der Zusatz steht als eigener Absatz, damit der Prüfer ihn allein kürzen kann.
  if (p.extra) parts.push(p.extra);
  if (p.depths[p.depth]) {
    parts.push("Insertion depth: " + p.depths[p.depth].text.replace("{L}", p.pose.contact).replace(/\.+$/, "") + ".");
  }
  parts.push(p.cam.winkel);
  const anat = p.werkzeug.anat?.[p.depths[p.depth]?.key];
  if (anat) parts.push(anat);
  parts.push(p.focus.en);
  parts.push(p.look.en);
  return parts.join("\n\n");
}

// Erst das Fehlerbild des Werkzeugs, dann die allgemeinen Fehler.
// Bei Makro ist der Kopf nicht im Bild, dann fallen die Kopffehler weg.
// Das Negativfeld fasst 600 Zeichen: erst der allgemeine Teil fällt weg, dann wird geschnitten.
export function buildNegative(p) {
  let text = p.werkzeug.neg ?? "";
  if (p.cam.axis !== "macro" && text) text = text + ", " + NEGREF;
  if (text.length > 600 && p.werkzeug.neg) text = p.werkzeug.neg;
  if (text.length > 600) text = text.slice(0, 600).replace(/,\s*[^,]*$/, "");
  return text;
}
