// src/lib/promptNeu.js
// Daten, Regeln, Prompt-Bau, Vorschau, Pruefung, Selbstpruefung.
// Aufbau: Spielart -> Ort -> Stellungsgruppe (Hashtag) -> Variante -> Handlung.
// Die Stellung ist der Fuehrer, sie traegt ihre Handlungen und ihre Orte selbst.
// wer: beide = es braucht beide (Missionar, Doggy, Reiten, Sperma),
// bei_mir = nur sie an ihm, bei_ihr = nur du an ihr, allein = ohne Mann.
// Promptaufbau nach ByteDance-Vorgabe: Auftrag, Personen, Haltung, Handlung,
// Koerper, Umgebung, Licht, Kamera, Bildaufbau, Gesicht, Haende, Fluessigkeit,
// Stil, Ausschluesse. Unter 600 Woertern bleiben, Ausrichtung in Worten nennen.
// GUT ist die Matrix: je Handlung nur Winkel, die den Kontakt wirklich zeigen.
// Bei Loch r ist er die Bildflaeche: Ankerzeile nach der Handlung.
// Der Katalog steht am Dateiende, damit die Logik nie dahinter liegt.

export const GRENZE = 3000;

export const NEG_MAX = 1500;

export const schneide = (text, max) => {
  const s = String(text || "").trim();
  if (s.length <= max) return s;
  const k = s.slice(0, max);
  const schnitt = Math.max(k.lastIndexOf(", "), k.lastIndexOf(". "));
  return (schnitt > max * 0.6 ? k.slice(0, schnitt) : k).trim();
};

export const schneideListe = (liste, max) => {
  const raus = [];
  let rest = max;
  for (const e of liste) {
    const t = String(e || "").trim();
    if (!t) continue;
    if (t.length + 2 > rest) continue;
    raus.push(t);
    rest -= t.length + 2;
  }
  return raus;
};

export const alsOption = (e) =>
  e && typeof e === "object" ? { ...e, wert: e.id, text: e.label } : { wert: e, text: String(e) };

export const kurz = (text, max = 90) => {
  const s = String(text || "");
  return s.length > max ? s.slice(0, max - 1).trimEnd() + "…" : s;
};

export const SPIELARTEN = [
  { id: "beide", label: "Wir beide" },
  { id: "bei_mir", label: "Sie bei mir" },
  { id: "bei_ihr", label: "Ich bei ihr" },
  { id: "allein", label: "Sie alleine" },
];

export const spielarten = SPIELARTEN;

export const spielartenFuer = SPIELARTEN;

// Bleibt fuer Aufrufer, die die Quelle noch anzeigen. Der Baukasten nutzt sie nicht mehr.
export const QUELLEN = [
  { id: 1, label: "Ich nehme auf" },
  { id: 2, label: "Handy steht" },
  { id: 3, label: "Sie nimmt auf" },
  { id: 4, label: "Ein Dritter nimmt auf" },
  { id: 5, label: "Heimlich aufgenommen" },
];

export const KOPF = [
  { id: "sichtbar", label: "Mein Kopf ist zu sehen", text: "his head in frame at the edge, jaw and shoulder visible" },
  { id: "verdeckt", label: "Mein Kopf bleibt draußen", text: "his head out of frame, only torso, arms and hands visible" },
];

export const kopfSatz = (id) => KOPF.find((k) => k.id === id)?.text || "";

export const allein = (wahl) => wahl?.spielart === "allein";

export const alleinPov = () => false;

const RICHTUNG = { bei_mir: "at his place", bei_ihr: "at her place", beide: "" };

export const OHNE_PENIS = ["lecken", "lecken_fingern", "fingern_v", "fingern_a"];

export const oeffnungVon = (akt) => {
  const id = typeof akt === "string" ? akt : akt?.id;
  if (!id) return null;
  if (["selbst", "present", "plug", "sperma_mund", "sperma_bauch", "sperma_brust", "sperma_gesicht", "creampie"].includes(id)) return null;
  return id.endsWith("_a") ? "a" : id.endsWith("_v") ? "v" : null;
};

export const ohneGleicheOeffnung = (liste, akt) => {
  const o = oeffnungVon(akt);
  if (!o) return liste;
  return liste.filter((e) => {
    const eo = oeffnungVon(e);
    return eo === null || eo !== o;
  });
};

export const NEGEINZEL = [
  "no second man",
  "no duplicate of him",
  "no two men",
  "no man behind him",
  "no third hand",
  "no second penis",
  "no other person in frame",
  "exactly one man and one woman",
];

export const NEGALLEIN = ["no man", "no male torso", "no male head", "no male arm", "no male leg", "no second person", "no penis in frame", "no hand without an owner"];

export const NEGGURT = ["no man", "no male torso", "no male head", "no male arm", "no male leg", "no penis in frame", "no third woman"];

export const NEGDOPPEL = ["no second woman", "no duplicate of her", "no twin", "no two women"];

export const NEGANATOMIE = ["no three arms", "no three legs", "no third arm", "no third leg", "no extra limb", "no merged legs", "no two heads", "no hand without an owner"];

export const NEGKOPF = ["no second head", "no second woman", "exactly two heads in frame"];

export const NEGKUSS = ["no kissing mouth", "no tongue in her mouth", "no lips apart"];

export const NEGHAAR = ["no pubic hair", "no stubble on the pubis", "no hair on the shaft", "no hair on the scrotum"];

export const NEGHAAR_ALLEIN = ["no pubic hair", "no stubble on the mound", "no hair on the vulva"];

export const NEGMUND = ["no second penis at her cheek", "no glans at the lips only", "no closed lips over the glans", "no dry shaft", "no hand covering the mouth"];

export const NEGEINFUHR = ["no shaft lying flat on her belly", "no gap between his pelvis and her body", "no glans waiting at the entrance", "no penis in front of her instead of inside her", "no pelvis pulled back"];

export const NEGFINGER = ["no fingers in her mouth", "no hand flat on the mound", "no fingers in the wrong hole", "no spread fingers, no fist", "no fingers at the entrance only"];

export const NEGPENIS = ["no bent glans", "no swollen shaft", "no missing thumb", "no thick shaft", "no oversized glans", "no exaggerated porn size"];

export const NEGACHSE = ["no twisted torso", "no head turned backwards", "no impossible hip angle"];

export const NEGARM = ["no arm through the body", "no third arm"];

export const NEGTOY = ["no toy held in the hand instead of inserted", "no toy floating", "no second toy", "no toy with the base inside"];

export const NEGDILDO = ["no dildo hanging in front of the body", "no dildo pointing sideways", "no gap between dildo and body"];

export const NEGKETTE = ["no chain lying on her back", "no chain bunched up outside", "no gap between chain and body"];

export const NEGPLUG = ["no plug in the vulva", "no plug base hidden", "no plug held instead of seated"];

export const NEGANAL = ["no shaft in the vulva", "her vulva stays empty and slightly open", "no anus hidden"];

export const NEGPO = ["no finger in front of his anus instead of inside", "no hand hanging beside his hip", "no gap between her hand and his buttocks", "no shaft in his anus", "no vulva where his anus is"];

export const NEGSTRAP = ["no strap-on hanging in front of her body", "no gap between harness and her pelvis", "no dildo bent at his entrance", "no second harness"];

export const NEGPROST = [
  "no finger pointing straight in",
  "no palm toward the ceiling",
  "no flat hand on his buttock only",
  "no finger beside the anus instead of inside",
  "no soft cock hidden between his legs",
  "no straight back, his back stays arched",
  "no second finger in the wrong place",
  "no finger in front of his body",
];

export const NEGHODEN = ["no tongue on the shaft instead of the scrotum", "no ball inside the mouth", "no scrotum pulled up", "no tongue in the air", "no face turned away from the scrotum"];

export const NEGRIM = [
  "no tongue at her own mouth",
  "no tongue on his scrotum only",
  "no short tongue",
  "no tongue in the air",
  "no tongue between her lips",
  "no gap between tongue and his anus",
  "no closed buttocks",
  "no anus closed",
  "no shaft in her mouth",
  "no face turned away from his ass",
  "no face hidden behind his thigh",
  "no hair hanging over her eyes",
  "no second ass",
  "no hair between his buttocks",
  "no cropped tongue",
  "no penis inside her",
  "no face in front of his hips",
  "no body between her face and his anus",
  "no second woman",
  "no woman standing in front of him",
];

export const NEGASS = [
  "no tongue in the air",
  "no closed mouth",
  "no dry skin",
  "no face turned away from his ass",
  "no hand covering his buttock",
  "no second ass",
  "no woman standing in front of him",
];

export const NEGRIM_HAND = ["no fist out of frame", "no empty hand", "no fist at the base instead of the shaft", "no hand hanging loose", "no hand hiding her face", "no hand between her face and his anus", "no fist off the shaft", "no shaft out of frame"];

export const NEGLECK_A = ["no tongue at her own mouth", "no tongue on the outer labia only", "no tongue in the air", "no gap between tongue and his anus", "no face turned away from his ass", "no hand covering his anus", "no second man", "no woman standing behind him"];

export const NEGFS = ["no mouth at her thigh instead of her vulva", "no gap between his mouth and her vulva", "no body sitting beside his head", "no second woman", "no cropped vulva", "no man sitting up"];

export const NEGTOYALLEIN = ["no hand holding the toy in the air", "no toy lying beside her", "no toy outside the frame", "no gap between toy and body", "no second toy", "no toy floating above the skin"];

export const NEGSPERMA = ["no jet", "no cum in the air"];

export const NEGSQUIRT = ["no fountain", "no jet"];

export const NEGAUSDRUCK = ["no smiling", "no neutral blank face", "no looking away"];

export const NEGREF = ["no different body", "no different face", "no other woman"];

export const NEGGESICHT = ["no cropped face", "no face turned away"];

export const TIEFE_NEG = ["no glans outside the body"];

export const ART_NEG = ["no wrong hole", "no second act"];

export const ACHSE_NEG = ["no wrong angle"];

export const ANSCHNITT_NEG = ["no cropped limbs", "no cut off head"];

export const NEGQUELLE = {
  1: ["no visible phone", "no hand holding a camera", "no tripod", "no third arm in the foreground"],
  2: ["no hand holding the camera", "no phone in frame", "no tripod"],
  3: ["no phone in frame", "no arm of a second person", "no tripod"],
  4: ["no phone in frame", "no arm of the camera person", "no tripod"],
  5: ["no phone in frame", "no eye contact", "no posed framing", "no centred composition", "no tripod"],
};

export const PENIS_MASS = "his penis about 17 cm, girth average, glans proportionate to the shaft";

export const PENIS_MASS_TEXT = "etwa 17 cm, normaler Umfang";

export const POV_KOERPER = "his lower body stays in frame";

export const AUSSEN = ["garten", "wiese", "strand", "wald", "feld", "auto"];

export const LICHT_INNEN = "soft window light from the side, gentle shadows across the skin, no studio look";

export const LICHT_AUSSEN = "low evening sun, long soft shadows, a warm rim light along the bodies";

export const STIL_FEST = ["amateur photo, real skin with pores, fine detail", "true-to-life color, slightly grainy"];

export const AUSSCHLUSS = ["no text", "no logo", "no watermark", "no border", "no collage", "no split screen", "no before-after"];

// Bleiben fuer Aufrufer, die sie noch lesen.
export const MOTIV_FEST = STIL_FEST;

export const MOTIV_ALLEIN = STIL_FEST;

export const MOTIV_ALLEIN_POV = STIL_FEST;

// k ist nur noch Beschreibung. Was wirklich geht, steht in den Stellungen.
export const ORTE = [
  { id: "bett", label: "Bett", k: ["lie", "kante", "sitz", "knie"], text: "on a bed with white sheets" },
  { id: "bettkante", label: "Bettkante", k: ["kante"], text: "over the edge of the bed, floor in front" },
  { id: "sofa", label: "Sofa", k: ["lie", "sitz", "kante", "knie"], text: "on a worn sofa" },
  { id: "boden", label: "Boden", k: ["lie", "vier", "knie"], text: "on a rug on the floor" },
  { id: "stuhl", label: "Stuhl", k: ["sitz"], text: "on a wooden chair" },
  { id: "tisch", label: "Tischkante", k: ["sitz_hoch", "steh"], text: "on the edge of a table" },
  { id: "wand", label: "Wand", k: ["steh", "wand"], text: "against a wall" },
  { id: "dusche", label: "Dusche", k: ["steh", "sitz"], text: "in a tiled shower, water running" },
  { id: "badewanne", label: "Badewanne", k: ["lie", "sitz"], text: "in an empty bathtub" },
  { id: "whirlpool", label: "Whirlpool", k: ["sitz", "kante"], text: "at the edge of a whirlpool, wet skin" },
  { id: "treppe", label: "Treppe", k: ["sitz", "kante"], text: "on a stair step" },
  { id: "auto", label: "Auto", k: ["sitz", "lie"], text: "on the back seat of a car, door open" },
  { id: "garten", label: "Garten, Liege", k: ["lie", "vier", "sitz", "kante"], text: "on a garden lounger, hedge behind, warm evening light" },
  { id: "wiese", label: "Wiese", k: ["lie", "vier", "steh", "knie"], text: "on a blanket in the grass" },
  { id: "strand", label: "Strand", k: ["lie", "vier", "steh"], text: "on a towel on the sand, dunes behind, low evening light" },
  { id: "wald", label: "Wald", k: ["lie", "vier", "steh", "wand"], text: "on a blanket on the forest floor, trunks around, a tree trunk at her back" },
  { id: "feld", label: "Feld", k: ["lie", "vier", "steh"], text: "on a blanket in tall grass, open sky, late afternoon" },
];

export const CAMS = [
  { id: "v_steh", label: "Vor ihr, stehend — beide ganz im Bild, Kontakt und Gesicht", gruppe: "Vor ihr", tags: ["face", "contact"], gesicht: "vorn" },
  { id: "v_knie", label: "Vor ihr, kniend — Blick leicht von unten, Kontakt und Gesicht", gruppe: "Vor ihr", tags: ["face", "contact"], gesicht: "vorn" },
  { id: "v_sitz", label: "Vor ihr, sitzend — auf Hüfthöhe, Kontakt und Gesicht", gruppe: "Vor ihr", tags: ["face", "contact"], gesicht: "vorn" },
  { id: "v_schraeg", label: "Schräg von vorn — kein frontaler Blick, Kontakt und Gesicht", gruppe: "Vor ihr", tags: ["face", "contact"], gesicht: "vorn" },
  { id: "v_oben", label: "Von oben auf sie herab — Kontakt unten, Gesicht oben", gruppe: "Vor ihr", tags: ["face", "contact"], gesicht: "vorn" },
  { id: "zw_beine", label: "Zwischen ihren Beinen — Kontakt mittig, kein Gesicht", gruppe: "Zwischen ihren Beinen", tags: ["contact"], gesicht: "nein" },
  { id: "s_steh", label: "Von der Seite, stehend — beide im Profil, Kontakt und Gesicht", gruppe: "Von der Seite", tags: ["face", "contact"], gesicht: "schulter" },
  { id: "s_knie", label: "Von der Seite, kniend — Profil auf Kontakthöhe", gruppe: "Von der Seite", tags: ["face", "contact"], gesicht: "schulter" },
  { id: "fuss", label: "Von ihren Füßen — Kontakt im Vordergrund, Gesicht fern", gruppe: "Von unten", tags: ["contact"], gesicht: "nein" },
  { id: "schulter", label: "Über ihre Schulter — Kontakt von hinten, Gesicht am Rand", gruppe: "Von hinten", tags: ["face", "contact"], gesicht: "schulter" },
  { id: "h_steh", label: "Von hinten, stehend — Rücken füllt das Bild, Gesicht über die Schulter", gruppe: "Von hinten", tags: ["face", "contact"], gesicht: "schulter" },
  { id: "h_oben", label: "Von hinten, von oben — über den Rücken zum Kontakt", gruppe: "Von hinten", tags: ["contact"], gesicht: "nein" },
  { id: "h_tief", label: "Von hinten, tief — Blick von unten an den Kontakt", gruppe: "Von hinten", tags: ["contact"], gesicht: "nein" },
  { id: "nah", label: "Ganz nah am Kontakt — nur Haut, kein Gesicht", gruppe: "Nah", tags: ["contact"], gesicht: "nein" },
  { id: "koerper", label: "Über meinen Körper — POV, eigener Körper und Glied im Vordergrund", gruppe: "Über meinen Körper", tags: ["face", "contact", "shaft"], gesicht: "vorn" },
  { id: "fern_raum", label: "Aus der Ferne, 16:9 — beide ganz im Bild, Gesicht noch lesbar", gruppe: "Aus der Ferne", tags: ["face", "contact"], gesicht: "nein" },
  { id: "fern_tuer", label: "Durch den Türspalt, 16:9 — Rahmen dunkel, beide ganz im Bild", gruppe: "Aus der Ferne", tags: ["face", "contact"], gesicht: "nein" },
  { id: "fern_spiegel", label: "Über den Spiegel, 16:9 — gespiegelt, beide ganz im Bild", gruppe: "Aus der Ferne", tags: ["face", "contact"], gesicht: "nein" },
];

export const AUFNAHME = CAMS;

export const ALT_CAM = {
  ich_koerper: "koerper",
  ich_nah: "nah",
  ich_detail: "nah",
  ich_oben: "v_oben",
  ich_seitlich: "s_steh",
  ich_schraeg: "v_schraeg",
  ich_hinten: "h_tief",
  ich_oben_fuss: "fuss",
  handy_neben: "s_knie",
  handy_vorn: "v_steh",
  handy_hinten: "h_steh",
  sie_handy: "v_steh",
  fern_raum: "fern_raum",
  fern_tuer: "fern_tuer",
  fern_spiegel: "fern_spiegel",
};

export const migriereCam = (id) => {
  const roh = typeof id === "string" ? id : id?.id;
  if (!roh) return "koerper";
  return ALT_CAM[roh] || roh;
};

export const camId = (wahl) => migriereCam(wahl?.cam || wahl?.kamera);

export const KAMERA_TEXT = {
  v_steh: "camera in front of her at chest height, both bodies full in frame, her face and the contact point visible, his lower body at the lower edge",
  v_knie: "camera low in front of her at kneeling height, looking slightly up along her body, his lower body at the lower edge",
  v_sitz: "camera in front of her at hip height, sitting viewpoint, her body and his hands in frame",
  v_schraeg: "camera three-quarter from her front side, slightly raised, both bodies at an angle, no straight-on look",
  v_oben: "camera above her looking down along her body, her face tipped up into the lens, the contact point below",
  zw_beine: "camera between her legs, her thighs framing the edges, the contact point centred",
  s_steh: "camera beside them at hip height, both bodies in profile, nothing between the camera and them",
  s_knie: "camera beside them low at kneeling height, both bodies in profile",
  fuss: "camera at her feet looking up along her body, her soles in the foreground, foreshortened",
  schulter: "camera over her shoulder, her cheek at the edge, looking down her front",
  h_steh: "camera behind her at hip height, her back filling the frame, her face turned over her shoulder into the lens",
  h_oben: "camera behind and above her, looking down her back and spine",
  h_tief: "camera low behind her, looking up along her back",
  nah: "extreme close on the contact point, skin filling the frame, no faces",
  koerper: "POV over his own body, his chest, belly and thighs in the foreground, she just beyond it, his lower body stays in frame",
  fern_raum: "camera far across the room at hip height, 16:9, both bodies full in frame and her face still readable, the whole room around them, amateur framing, slightly crooked",
  fern_tuer: "camera in the doorway shooting through the open door crack, 16:9, the frame edges dark, both bodies full in frame and her face readable",
  fern_spiegel: "camera low beside a mirror, both bodies reflected in the glass, 16:9, the mirror edge in frame, her face visible in the reflection",
};

// Sie ist hinter ihm. Die Richtung traegt die Kamera, nicht der Anker.
export const HINTEN_KAMERA = {
  h_steh: "camera behind him at hip height, his buttocks at the top, her head and shoulders below between his thighs, the contact at his anus",
  h_oben: "camera behind and above him, looking down his back between his buttocks, her head right below it",
  h_tief: "camera low behind him at knee height, looking up between his buttocks, the contact at his anus and her eyes above it",
  s_steh: "camera beside them at hip height, both bodies in profile, her head in profile at his rear, the contact at his anus",
  s_knie: "camera beside them low, both in profile, her head and the contact at his anus",
  schulter: "camera over his shoulder looking back down his body, her head beyond his hip, the contact at his anus",
  v_knie: "camera in front of him low, looking back under his body, her head upside down between his legs, the contact at his anus",
  v_sitz: "camera in front of him at hip height, his chest and belly in the foreground, her head below beyond, the contact at his anus",
  v_schraeg: "camera three-quarter in front of him, slightly raised, his body at an angle, her head beyond his hip, the contact at his anus",
  v_oben: "camera above him looking down his front and between his legs, her head and the contact below at his anus",
  zw_beine: "camera between his legs looking back at her head, the contact at his anus",
  fuss: "camera at his feet looking up along his body, her head beyond his hips, the contact at his anus",
  nah: "close on his anus, her face just above the contact",
  koerper: "POV over his own body and down his front, his chest, belly and thighs in the foreground, her head beyond between his legs, her tongue at his anus",
  fern_raum: "camera far across the room at hip height, 16:9, both bodies full in frame, her head at his buttocks, amateur framing",
  fern_tuer: "camera in the doorway through the open door crack, 16:9, the frame edges dark, both bodies full in frame",
  fern_spiegel: "camera low beside a mirror, both bodies reflected, 16:9, the mirror edge in frame",
};

// Bruecke fuer Aufrufer, die den alten Namen noch nutzen.
export const RIM_KAMERA = HINTEN_KAMERA;

export const RIM_HAND_KAMERA = {
  s_steh: "camera beside them at hip height, both in profile, her tongue at his anus, his shaft hanging in frame in front of her face, her fist closed on it",
  s_knie: "camera beside them low in profile, her tongue at his anus and her fist on his shaft, both contact points in the same frame",
  v_knie: "camera in front of him low, looking back under his body, his shaft in the foreground, her fist on it, her face and tongue beyond at his anus",
  fuss: "camera at his feet looking up, his shaft and her fist in the foreground, her face and tongue beyond at his anus",
  koerper: "POV over his own body, his belly and shaft in the foreground, her fist closed on the shaft, her face and tongue beyond at his anus",
  zw_beine: "camera between his legs, his shaft along the lower edge with her fist on it, her tongue at his anus",
  v_oben: "camera above him looking down his front between his legs, his shaft below with her fist on it, her tongue at his anus",
  nah: "close on his anus and his shaft together, her tongue on the anus, her fist on the shaft, her eyes above",
  h_tief: "camera low behind him between his buttocks, her tongue at his anus, her fist visible on his shaft below",
  fern_raum: "camera far across the room at hip height, 16:9, both bodies full in frame, amateur framing",
  fern_tuer: "camera in the doorway through the open door crack, 16:9, the frame edges dark, both bodies full in frame",
  fern_spiegel: "camera low beside a mirror, both bodies reflected, 16:9, the mirror edge in frame",
};

export const RIM_BLASEN_KAMERA = {
  s_steh: "camera beside them at hip height, both in profile, her mouth on his shaft in the foreground and his anus right behind it",
  s_knie: "camera beside them low in profile, his shaft in her mouth and his anus visible above it",
  v_knie: "camera in front of him low, looking back under his body, his shaft in her mouth in the foreground, his anus behind her tongue",
  fuss: "camera at his feet looking up, his shaft in her mouth in the foreground, his anus beyond",
  koerper: "POV over his own body, his shaft going into her mouth in the foreground, her eyes and his anus beyond",
  h_tief: "camera low behind him between his buttocks, her tongue at his anus, her hand pulling his shaft up toward her mouth",
  nah: "close on his anus and his shaft at her lips, both contacts in one frame",
  fern_raum: "camera far across the room at hip height, 16:9, both bodies full in frame, amateur framing",
  fern_tuer: "camera in the doorway through the open door crack, 16:9, the frame edges dark",
  fern_spiegel: "camera low beside a mirror, both bodies reflected, 16:9",
};

export const PROST_KAMERA = {
  h_tief: "camera low behind him between his buttocks, her fingers at his anus in the centre, his scrotum and hanging shaft below, his back arched",
  h_steh: "camera behind him at hip height, his buttocks filling the frame, her hand between them, her face at his hip",
  s_steh: "camera beside them at hip height, both in profile, her hand from behind at his anus, his shaft hanging free below",
  s_knie: "camera beside them low in profile, her fingers at his anus and his hanging shaft in one frame",
  v_knie: "camera in front of him low, looking back under his body, his shaft in the foreground and her hand reaching between his legs from behind",
  fuss: "camera at his feet looking up, his scrotum and shaft in the foreground, her fingers at his anus beyond",
  koerper: "POV over his own body and down his belly, his shaft in the foreground, her hand reaching between his legs to his anus",
  nah: "close on his anus with two fingers in it, his scrotum below, no face",
  fern_raum: "camera far across the room at hip height, 16:9, both bodies full in frame, amateur framing",
  fern_tuer: "camera in the doorway through the open door crack, 16:9, the frame edges dark",
  fern_spiegel: "camera low beside a mirror, both bodies reflected, 16:9, the mirror edge in frame",
};

export const PROST_BLASEN_KAMERA = {
  s_steh: "camera beside them at hip height, both in profile, his shaft in her mouth in the foreground, her hand reaching behind between his legs to his anus",
  s_knie: "camera beside them low in profile, her mouth on his shaft and her fingers at his anus in the same frame",
  v_knie: "camera in front of him low, looking back under his body, his shaft in her mouth in the foreground, her hand behind at his anus",
  fuss: "camera at his feet looking up, his shaft in her mouth in the foreground, her fingers at his anus beyond",
  koerper: "POV over his own body, his shaft going into her mouth in the foreground, her fingers at his anus behind",
  h_tief: "camera low behind him, her fingers at his anus in the centre, her mouth on his shaft beyond his scrotum",
  nah: "close on his shaft at her lips and her fingers at his anus together, both contacts in one frame",
  fern_raum: "camera far across the room at hip height, 16:9, both bodies full in frame, amateur framing",
  fern_tuer: "camera in the doorway through the open door crack, 16:9, the frame edges dark",
  fern_spiegel: "camera low beside a mirror, both bodies reflected, 16:9",
};

export const ALLEIN_KAMERA = {
  v_steh: "camera in front of her at chest height, she holds it out at arm length, her whole body in frame",
  v_knie: "camera low in front of her, held out low, looking slightly up along her body",
  v_sitz: "camera in front of her at hip height, she is alone",
  v_schraeg: "camera three-quarter from her front side, held out slightly, she is alone",
  v_oben: "camera above her, her face tipped up into the lens, her hand below",
  zw_beine: "camera between her own legs, her thighs framing the edges",
  s_steh: "camera beside her, her body in profile, she is alone",
  s_knie: "camera beside her low, her body in profile, she is alone",
  fuss: "camera at her feet looking up along her body",
  schulter: "camera over her shoulder, looking down her front",
  h_steh: "camera behind her, her back filling the frame, her face over her shoulder",
  h_oben: "camera behind and above her, looking down her back",
  h_tief: "camera low behind her, looking up along her back",
  nah: "extreme close on her vulva, no face",
  koerper: "POV from her own hand over her own body, no man",
  fern_raum: "camera far away, the whole room in frame, 16:9, she is small in it",
  fern_tuer: "camera in the doorway, seen through the door crack, 16:9, she is alone",
  fern_spiegel: "shot over a mirror, her body reflected, 16:9, she is alone",
};

export const kameraText = (wahl) => {
  const akt = wahl?.akt;
  const a = AKTE.find((x) => x.id === akt);
  if (allein(wahl)) return ALLEIN_KAMERA[camId(wahl)] || ALLEIN_KAMERA.koerper;
  if (akt === "rimming_hand") return RIM_HAND_KAMERA[camId(wahl)] || RIM_HAND_KAMERA.s_knie;
  if (akt === "rimming_blasen") return RIM_BLASEN_KAMERA[camId(wahl)] || RIM_BLASEN_KAMERA.s_steh;
  if (akt === "prostata_blasen") return PROST_BLASEN_KAMERA[camId(wahl)] || PROST_BLASEN_KAMERA.s_steh;
  if (akt === "prostata_fingern") return PROST_KAMERA[camId(wahl)] || PROST_KAMERA.h_tief;
  if (a?.loch === "r") return HINTEN_KAMERA[camId(wahl)] || HINTEN_KAMERA.h_tief;
  return KAMERA_TEXT[camId(wahl)] || KAMERA_TEXT.koerper;
};

export const FORMAT = { quer: "horizontal 4:3", weit: "horizontal 16:9", hoch: "vertical 9:16", quadrat: "square 1:1" };

const WEIT_CAMS = ["fern_raum", "fern_tuer", "fern_spiegel"];

const QUER_CAMS = ["nah", "s_steh", "s_knie", "fuss"];

export const formatFuer = (cam) => {
  const id = migriereCam(cam);
  if (WEIT_CAMS.includes(id)) return "weit";
  if (QUER_CAMS.includes(id)) return "quer";
  return "hoch";
};

export const TIEFE_TEXT = { 0: "nur die Eichel", 1: "halb", 2: "Anschlag" };

export const TIEFE_ANKER = {
  0: "only the glans at the wet entrance of her vagina, the whole shaft outside and visible",
  1: "his glans and the front half of the shaft inside her vagina, the back half outside and glossy",
  2: "pressed in to the hilt inside her vagina, his pelvis flat against her, no shaft visible",
};

export const ANAL_ANKER = {
  0: "only the glans pressed against her anus, the rim still closed",
  1: "his glans and the front half of the shaft inside her anus, the rim stretched around the shaft",
  2: "pressed in to the hilt inside her anus, his pelvis flat against her buttocks",
};

export const PO_ANKER = {
  0: "only the fingertip at his anus, the rim still closed, the finger outside",
  1: "her finger half inside his anus, the rim stretched around it, the knuckle outside",
  2: "her finger all the way inside his anus, the knuckles flat against his rim",
};

export const PROST_ANKER = {
  0: "her fingertip just inside his anus, curled forward toward his belly, his back already arching",
  1: "two fingers inside his anus, tips curled up against his prostate, her palm toward his belly, his shaft hanging thick and glossy",
  2: "two fingers deep against his prostate, slow come-here motion, his back arched hard, pre-cum hanging from his glans",
};

export const PO_DILDO_ANKER = {
  0: "only the tip of the dildo pressed against his anus, the rim still closed",
  1: "the tip and half the dildo inside his anus, the rest outside",
  2: "the dildo fully inside his anus to the base, no shaft outside",
};

export const PO_STRAP_ANKER = {
  0: "only the tip of the strap-on at his anus, the rim still closed",
  1: "half the strap-on inside his anus, the harness still away from him",
  2: "the strap-on fully inside his anus, her harness flat against his buttocks",
};

export const D_PENIS = [
  { id: "eichel", label: "nur die Eichel", text: "only the glans at the entrance, nothing inside" },
  { id: "halb", label: "halb", text: "half the shaft inside" },
  { id: "anschlag", label: "Anschlag", text: "pressed in to the hilt" },
];

export const D_MUND = [
  { id: "zunge", label: "Eichel auf der Zunge", text: "the glans resting on her flat tongue, lips behind the corona" },
  { id: "halb", label: "halb im Mund", text: "half the shaft in her mouth" },
  { id: "anschlag", label: "Anschlag", text: "nose against his pubic bone, lips at the base, no shaft visible" },
];

export const D_FINGER = [
  { id: "eingang", label: "am Eingang", text: "fingertips only at the entrance" },
  { id: "halb", label: "halb", text: "fingers halfway in" },
  { id: "ganz", label: "ganz", text: "fingers all the way in, knuckles at the entrance" },
];

export const D_PO_FINGER = [
  { id: "eingang", label: "am Loch", text: "the fingertip pressed on his anus, the rim closed" },
  { id: "halb", label: "halb", text: "the finger halfway in his anus" },
  { id: "ganz", label: "ganz", text: "the finger all the way in his anus, the knuckles at the rim" },
];

export const D_PROST = [
  { id: "eingang", label: "Finger am Loch", text: "one fingertip just inside his anus, curled toward his belly" },
  { id: "halb", label: "zwei Finger", text: "two fingers inside his anus, tips curled up against his prostate, palm toward his belly" },
  { id: "ganz", label: "tief an der Prostata", text: "two fingers deep and pressing his prostate in a slow come-here motion, his back arched hard" },
];

export const D_LECKEN = [
  { id: "rand", label: "Zunge am Rand", text: "the flat tongue on the outer labia, wet" },
  { id: "klit", label: "Zunge an der Klitoris", text: "the tongue tip on her clitoris, lips around it" },
  { id: "innen", label: "Zunge im Eingang", text: "the tongue pushed into her entrance, nose at her mound" },
];

export const D_PLUG = [
  { id: "anreiben", label: "anreiben", text: "the plug resting at the entrance" },
  { id: "halb", label: "halb", text: "the plug halfway in, the base still outside" },
  { id: "ganz", label: "ganz", text: "the plug fully seated, only the base outside" },
];

export const D_PO_PLUG = [
  { id: "anreiben", label: "anreiben", text: "the plug resting on his anus, the rim closed" },
  { id: "halb", label: "halb", text: "the plug halfway in his anus, the base still outside" },
  { id: "ganz", label: "ganz", text: "the plug fully seated in his anus, only the base outside" },
];

export const D_KETTE = [
  { id: "kurz", label: "kurz", text: "only the first three links inside, the chain hanging out straight" },
  { id: "mittel", label: "mittel", text: "half the chain inside, the links in one line, the rest hanging out" },
  { id: "lang", label: "lang", text: "the chain in to the ring, only the ring hanging out" },
];

export const D_DILDO = [
  { id: "eichel", label: "nur die Spitze", text: "only the tip of the dildo at the entrance" },
  { id: "halb", label: "halb", text: "half the dildo inside" },
  { id: "ganz", label: "ganz", text: "the dildo fully in to the base" },
];

export const D_PO_DILDO = [
  { id: "eichel", label: "nur die Spitze", text: "only the tip of the dildo on his anus, the rim closed" },
  { id: "halb", label: "halb", text: "half the dildo in his anus" },
  { id: "ganz", label: "ganz", text: "the dildo all the way in his anus to the base" },
];

export const D_VIB = [
  { id: "klit", label: "an der Klitoris", text: "the vibrator pressed on her clitoris, not inside" },
  { id: "eingang", label: "am Eingang", text: "the vibrator tip at her entrance, not in yet" },
  { id: "ganz", label: "ganz", text: "the vibrator fully inside, the end outside" },
];

export const D_STRAP = [
  { id: "anreiben", label: "anreiben", text: "the strap-on resting at his anus, the rim closed" },
  { id: "halb", label: "halb", text: "the strap-on halfway in his anus" },
  { id: "ganz", label: "ganz", text: "the strap-on fully inside him, her harness flat against his buttocks" },
];

export const D_ZUNGE = [
  { id: "rand", label: "Zunge am Damm", text: "the flat tongue on his perineum, wet" },
  { id: "loch", label: "Zunge am Loch", text: "the tongue pressed flat on his anus, saliva running, the tip just at the rim" },
  { id: "innen", label: "Zungenspitze innen", text: "the tongue tip just inside his anus, the rest of the tongue flat outside, saliva running" },
];

export const TOYS = [
  { id: "vib_klein", label: "Kleiner Vibrator", oeffnung: ["v"], text: "a small pink vibrator" },
  { id: "dildo_glas", label: "Glasdildo", oeffnung: ["v", "a"], text: "a clear glass dildo with a rounded tip" },
  { id: "plug_metall", label: "Metallplug", oeffnung: ["a"], text: "a small steel plug" },
  { id: "plug_schmuck", label: "Plug mit Schmuckbasis", oeffnung: ["a"], text: "a plug with a jewelled base" },
  { id: "analkette", label: "Analkette", oeffnung: ["a"], text: "a thin silver anal chain with round beads and a ring" },
  { id: "gurt", label: "Umschnallgurt", oeffnung: ["v", "a"], text: "a black strap-on harness with a slim dildo" },
];

export const toySatz = (id) => TOYS.find((t) => t.id === id)?.text || "";

export const toyVon = (id) => TOYS.find((t) => t.id === id) || null;

const kettenToy = (t) => /kette/i.test(`${t?.label || ""} ${t?.id || ""}`);

const gurtToy = (t) => /gurt|strap/i.test(`${t?.label || ""} ${t?.id || ""}`);

export const toyLoch = (akt) => {
  const a = AKTE.find((x) => x.id === (typeof akt === "string" ? akt : akt?.id));
  if (!a) return null;
  return a.loch || null;
};

export const FINGER = [
  { id: "v1", label: "ein Finger, vorn", wer: "sie", loch: "v", max: 1 },
  { id: "v2", label: "zwei Finger, vorn", wer: "sie", loch: "v", max: 2 },
  { id: "a1", label: "ein Finger, hinten", wer: "sie", loch: "a", max: 1 },
  { id: "a2", label: "zwei Finger, hinten", wer: "sie", loch: "a", max: 2 },
  { id: "er_v1", label: "ein Finger, vorn", wer: "er", loch: "v", max: 1 },
  { id: "er_v2", label: "zwei Finger, vorn", wer: "er", loch: "v", max: 2 },
  { id: "er_a1", label: "ein Finger, hinten", wer: "er", loch: "a", max: 1 },
];

const einmalig = (liste) => [...new Set(liste.filter(Boolean))];

export const refIds = (wahl) => {
  const sie = wahl?.bilder?.length ? wahl.bilder : wahl?.sieSet?.ref_ids || [];
  const er = allein(wahl) ? [] : wahl?.meine?.length ? wahl.meine : [];
  return einmalig([...sie, ...er]);
};

export const refsAusSet = (wahl) => refIds(wahl);

export const refPlan = (wahl) => {
  const sie = einmalig(wahl?.bilder?.length ? wahl.bilder : wahl?.sieSet?.ref_ids || []);
  const mitMann = !allein(wahl) && wahl?.akt !== "gurt";
  const erRoh = mitMann ? (wahl?.meine?.length ? wahl.meine : wahl?.erSet?.ref_ids || []) : [];
  const er = einmalig(erRoh).filter((id) => !sie.includes(id)).slice(0, 1);
  const base = sie[0] ?? null;
  const refs = [...er, ...sie.slice(1)];
  return { base, refs, sie, er, mitMann };
};

// Handlungen. wer: beide = es braucht beide, bei_mir = sie an ihm,
// bei_ihr = du an ihr, allein = ohne Mann.
export const AKTE = [
  { id: "vaginal", wer: "beide", label: "Du fickst sie", solo: false, loch: "v", werkzeug: "penis", tiefe: true, text: "his penis enters her vagina" },
  { id: "anal", wer: "beide", label: "Du fickst sie anal", solo: false, loch: "a", werkzeug: "penis", tiefe: true, text: "his penis enters her anus" },
  { id: "lecken", wer: "bei_ihr", label: "Du leckst sie", solo: false, loch: "v", werkzeug: "mund", mund: "er", tiefe: true, text: "his mouth on her vulva, tongue flat on the clitoris" },
  { id: "lecken_fingern", wer: "bei_ihr", label: "Du leckst und fingerst sie", solo: false, loch: "v", werkzeug: "mund", mund: "er", hand: "er", tiefe: true, text: "his tongue on her clitoris while two fingers are inside her" },
  { id: "fingern_v", wer: "bei_ihr", label: "Du fingerst sie", solo: false, loch: "v", werkzeug: "finger", hand: "er", tiefe: true, text: "his fingers inside her vagina" },
  { id: "fingern_a", wer: "bei_ihr", label: "Du fingerst ihr Poloch", solo: false, loch: "a", werkzeug: "finger", hand: "er", tiefe: true, text: "his index finger inside her anus" },
  { id: "creampie", wer: "beide", label: "Du kommst in sie", solo: false, loch: "v", werkzeug: "penis", text: "his cum runs out of her" },
  { id: "blasen", wer: "bei_mir", label: "Sie bläst dich", solo: false, loch: "m", werkzeug: "mund", mund: "sie", tiefe: true, text: "she takes his penis in her mouth" },
  { id: "handjob", wer: "bei_mir", label: "Sie wichst dich", solo: false, loch: "m", werkzeug: "hand", hand: "sie", text: "her fist closed around his shaft, slow strokes" },
  { id: "hoden_lecken", wer: "bei_mir", label: "Sie leckt deine Eier", solo: false, loch: "m", werkzeug: "mund", mund: "sie", tiefe: true, text: "her tongue on his scrotum, one ball taken into her mouth" },
  { id: "prostata_fingern", wer: "bei_mir", label: "Sie fingert an deiner Prostata", solo: false, loch: "r", werkzeug: "finger", hand: "sie", tiefe: true, text: "her fingers inside his anus, curled up against his prostate, slow come-here motion" },
  { id: "prostata_blasen", wer: "bei_mir", label: "Sie fingert dich und bläst", solo: false, loch: "r", werkzeug: "mund", mund: "sie", hand: "sie", tiefe: true, text: "her mouth on his shaft while two fingers work his prostate from behind" },
  { id: "rimming", wer: "bei_mir", label: "Sie leckt deinen Arsch", solo: false, loch: "r", werkzeug: "zunge", tiefe: true, text: "she licks his ass" },
  { id: "rimming_hand", wer: "bei_mir", label: "Sie leckt deinen Arsch und wichst", solo: false, loch: "r", werkzeug: "zunge", tiefe: true, text: "she licks his ass while stroking him" },
  { id: "rimming_blasen", wer: "bei_mir", label: "Sie rimmt und bläst dich", solo: false, loch: "r", werkzeug: "zunge", tiefe: true, text: "she licks his ass, then takes his shaft straight from his anus into her mouth" },
  { id: "rimming_selbst", wer: "bei_mir", label: "Sie rimmt, du wichst", solo: false, loch: "r", werkzeug: "zunge", tiefe: true, text: "she licks his ass while he strokes himself" },
  { id: "ass_lecken", wer: "bei_mir", label: "Sie leckt dir die Backen", solo: false, loch: "r", werkzeug: "zunge", tiefe: true, text: "she licks his buttocks, tongue flat over the cheek, mouth open" },
  { id: "po_fingern", wer: "bei_mir", label: "Sie fingert in deinem Po", solo: false, loch: "r", werkzeug: "finger", hand: "sie", tiefe: true, text: "her finger inside his anus" },
  { id: "dildo_po", wer: "bei_mir", label: "Sie fickt dich mit dem Dildo", solo: false, loch: "r", werkzeug: "toy", tiefe: true, text: "she pushes the dildo into his anus" },
  { id: "dildo_po_wichsen", wer: "bei_mir", label: "Sie fickt dich mit dem Dildo und wichst", solo: false, loch: "r", werkzeug: "toy", tiefe: true, text: "she works the dildo in his anus and strokes his shaft with the other hand" },
  { id: "dildo_po_blasen", wer: "bei_mir", label: "Dildo im Po, sie bläst dich", solo: false, loch: "r", werkzeug: "toy", tiefe: true, text: "the dildo sits in his anus, her mouth on his shaft" },
  { id: "pegging", wer: "bei_mir", label: "Sie nimmt dich mit dem Gurt", solo: false, loch: "r", werkzeug: "toy", tiefe: true, text: "she enters his anus with the strap-on" },
  { id: "facesitting", wer: "bei_mir", label: "Sie setzt sich auf dein Gesicht", solo: false, loch: "v", werkzeug: "mund", mund: "er", tiefe: true, text: "she sits on his face, his tongue in her vulva" },
  { id: "facesitting_hand", wer: "bei_mir", label: "Sie reitet dein Gesicht und wichst dich", solo: false, loch: "v", werkzeug: "mund", mund: "er", hand: "sie", tiefe: true, text: "she sits on his face and strokes his shaft at the same time" },
  { id: "sperma_mund", wer: "beide", label: "Du spritzt in ihren Mund", solo: false, loch: "m", werkzeug: "penis", text: "he comes into her mouth" },
  { id: "sperma_bauch", wer: "beide", label: "Du spritzt auf ihren Bauch", solo: false, loch: "m", werkzeug: "penis", text: "he comes on her belly" },
  { id: "sperma_brust", wer: "beide", label: "Du spritzt auf ihre Brust", solo: false, loch: "m", werkzeug: "penis", text: "he comes on her breasts" },
  { id: "sperma_gesicht", wer: "beide", label: "Du spritzt ihr ins Gesicht", solo: false, loch: "m", werkzeug: "penis", text: "he comes on her face" },
  { id: "neunundsechzig", wer: "beide", label: "69", solo: false, loch: "v", werkzeug: "mund", mund: "beide", text: "she lies on top of him, his mouth at her vulva, her mouth at his shaft" },
  { id: "selbst", wer: "allein", label: "Sie befriedigt sich", solo: true, loch: "v", werkzeug: "finger", hand: "sie", text: "she masturbates herself, fingers spreading her labia" },
  { id: "present", wer: "allein", label: "Sie präsentiert sich", solo: true, loch: "v", werkzeug: "keins", text: "she presents her vulva, lips held open with two fingers" },
  { id: "toy_v", wer: "allein", label: "Toy in der Vagina", solo: true, loch: "v", werkzeug: "toy", tiefe: true, text: "a toy inside her vagina" },
  { id: "toy_a", wer: "allein", label: "Toy im Po", solo: true, loch: "a", werkzeug: "toy", tiefe: true, text: "a toy inside her anus" },
  { id: "plug", wer: "allein", label: "Sie trägt einen Plug", solo: true, loch: "a", werkzeug: "toy", text: "she wears a plug in her anus" },
  { id: "gurt", wer: "allein", label: "Sie nimmt den Umschnallgurt", solo: true, loch: "v", werkzeug: "toy", tiefe: true, text: "she wears the strap-on and enters her" },
];

export const aktSatz = (id) => AKTE.find((a) => a.id === id)?.text || "";

export const aktLabel = (id) => AKTE.find((a) => a.id === id)?.label || "";

export const werkzeugFuer = (akt) => AKTE.find((a) => a.id === akt)?.werkzeug || null;

export const werkzeugArt = (wahl) => werkzeugFuer(wahl?.akt);

const werVon = (akt) => AKTE.find((a) => a.id === (typeof akt === "string" ? akt : akt?.id))?.wer || null;

// Spielart und wer sind jetzt dieselben Werte.
const WER_VON_SPIELART = { allein: "allein", bei_mir: "bei_mir", bei_ihr: "bei_ihr", beide: "beide" };

export const aktPasst = (akt, spielart) => {
  const w = werVon(akt);
  if (!w) return false;
  return w === (WER_VON_SPIELART[spielart] || spielart);
};

export const werPasst = (liste, spielart) => liste.filter((a) => aktPasst(a, spielart));

export const werPasstAkt = (akt, spielart) => aktPasst(akt, spielart);

export const akteFuerSpielart = (spielart) => AKTE.filter((a) => aktPasst(a.id, spielart));

export const REQ = {
  vaginal: ["contact"],
  anal: ["contact"],
  lecken: ["contact"],
  lecken_fingern: ["contact"],
  fingern_v: ["contact"],
  fingern_a: ["contact"],
  creampie: ["contact"],
  blasen: ["contact"],
  handjob: ["contact"],
  hoden_lecken: ["contact"],
  prostata_fingern: ["contact"],
  prostata_blasen: ["contact"],
  rimming: ["contact"],
  rimming_hand: ["contact"],
  rimming_blasen: ["contact"],
  rimming_selbst: ["contact"],
  ass_lecken: ["contact"],
  po_fingern: ["contact"],
  dildo_po: ["contact"],
  dildo_po_wichsen: ["contact"],
  dildo_po_blasen: ["contact"],
  pegging: ["contact"],
  facesitting: ["contact"],
  facesitting_hand: ["contact"],
  neunundsechzig: ["contact", "face"],
  sperma_mund: ["contact", "face"],
  sperma_bauch: ["contact", "face"],
  sperma_brust: ["contact", "face"],
  sperma_gesicht: ["contact", "face"],
  selbst: ["contact"],
  present: ["contact"],
  toy_v: ["contact"],
  toy_a: ["contact"],
  plug: ["contact"],
  gurt: ["contact"],
};

// Matrix: nur Winkel, an denen der Kontakt dieser Handlung wirklich zu sehen ist.
// Reihenfolge ist die Guete, der erste Eintrag ist der beste.
export const GUT = {
  vaginal: ["v_steh", "v_schraeg", "s_steh", "v_oben", "h_steh", "h_tief", "koerper", "zw_beine", "nah", "fern_raum", "fern_spiegel"],
  anal: ["h_steh", "h_tief", "s_steh", "v_steh", "v_schraeg", "v_oben", "koerper", "zw_beine", "nah", "fern_raum", "fern_spiegel"],
  lecken: ["v_steh", "v_schraeg", "s_steh", "v_oben", "fuss", "koerper", "nah", "fern_raum", "fern_spiegel"],
  lecken_fingern: ["v_oben", "v_schraeg", "s_steh", "fuss", "nah", "fern_raum"],
  fingern_v: ["v_steh", "v_schraeg", "v_oben", "s_steh", "fuss", "zw_beine", "nah", "fern_raum"],
  fingern_a: ["v_oben", "h_steh", "h_tief", "fuss", "zw_beine", "nah", "fern_raum"],
  creampie: ["v_steh", "v_schraeg", "s_steh", "h_steh", "schulter", "fuss", "koerper", "nah", "fern_raum"],
  blasen: ["v_steh", "v_schraeg", "s_steh", "s_knie", "v_knie", "v_oben", "koerper", "nah", "fern_raum", "fern_tuer"],
  handjob: ["v_steh", "v_schraeg", "s_steh", "koerper", "v_oben", "nah", "fern_raum"],
  hoden_lecken: ["s_steh", "s_knie", "v_knie", "fuss", "koerper", "nah", "v_oben"],
  prostata_fingern: ["h_tief", "s_steh", "h_steh", "v_knie", "fuss", "koerper", "nah", "fern_raum", "fern_spiegel"],
  prostata_blasen: ["s_steh", "s_knie", "v_knie", "fuss", "h_tief", "koerper", "nah", "fern_raum"],
  rimming: ["s_steh", "s_knie", "v_knie", "v_oben", "h_tief", "koerper", "nah", "fern_raum", "fern_spiegel"],
  rimming_hand: ["s_steh", "s_knie", "v_knie", "h_tief", "koerper", "nah", "fern_raum"],
  rimming_blasen: ["s_steh", "s_knie", "v_knie", "fuss", "koerper", "h_tief", "nah", "fern_raum"],
  rimming_selbst: ["s_steh", "s_knie", "v_knie", "v_oben", "koerper", "nah"],
  ass_lecken: ["s_steh", "s_knie", "h_tief", "v_knie", "koerper", "nah", "fern_raum"],
  po_fingern: ["s_steh", "h_tief", "h_steh", "v_knie", "s_knie", "koerper", "nah", "fern_raum"],
  dildo_po: ["s_steh", "h_tief", "h_steh", "v_knie", "v_schraeg", "koerper", "nah", "fern_raum"],
  dildo_po_wichsen: ["s_steh", "v_knie", "fuss", "koerper", "nah", "fern_raum"],
  dildo_po_blasen: ["s_steh", "v_knie", "fuss", "koerper", "nah", "fern_raum"],
  pegging: ["s_steh", "h_tief", "v_schraeg", "v_oben", "fuss", "nah", "fern_raum"],
  facesitting: ["v_oben", "fuss", "v_steh", "v_schraeg", "koerper", "nah", "fern_raum"],
  facesitting_hand: ["v_oben", "fuss", "koerper", "v_schraeg", "nah"],
  neunundsechzig: ["v_schraeg", "v_oben", "s_steh", "fuss"],
  sperma_mund: ["v_steh", "v_schraeg", "s_steh", "koerper"],
  sperma_bauch: ["v_steh", "v_schraeg", "s_steh", "fuss"],
  sperma_brust: ["v_steh", "v_schraeg", "s_steh", "fuss"],
  sperma_gesicht: ["v_steh", "v_schraeg", "v_oben"],
  selbst: ["v_steh", "v_oben", "s_steh", "h_steh", "fuss", "zw_beine", "nah", "fern_raum"],
  present: ["v_steh", "v_schraeg", "s_steh", "zw_beine", "fern_raum"],
  toy_v: ["v_steh", "v_oben", "s_steh", "fuss", "zw_beine", "nah", "fern_raum"],
  toy_a: ["v_schraeg", "h_steh", "h_tief", "s_steh", "fuss", "zw_beine", "nah"],
  plug: ["v_steh", "s_steh", "h_steh", "h_tief"],
  gurt: ["v_steh", "v_schraeg", "s_steh"],
};

export const ER_PHRASE = {
  steht: "he stands upright, feet planted",
  steht_vorn: "he stands bent forward, hands braced on his knees, back arched low",
  sitzt: "he sits back",
  sitzt_vorn: "he sits low over his knees, elbows on his thighs",
  liegt: "he lies on his back, legs relaxed and open",
  liegt_beine: "he lies on his back with both legs raised and spread, buttocks lifted",
  liegt_bauch: "he lies on his stomach, hips raised on a pillow",
  liegt_zwischen: "he lies between her thighs, chest close over her",
  liegt_ueber: "he lies over her from above, one arm braced",
  kniet: "he kneels upright between her legs",
  kniet_davor: "he kneels in front of her",
  kniet_daneben: "he kneels beside her hip",
  kniet_hinter: "he kneels behind her, hips against her",
  kniet_vorn: "he kneels bent forward on his elbows, back low",
  kniet_zwischen: "he kneels between her legs",
  lehnt: "he leans with both palms against the wall, hips pushed back",
  vier: "he is on all fours, back arched, head down",
  hockt: "he crouches over her face, knees wide",
  steht_ueber: "he stands over her, bent down",
};

export const SIE_PHRASE = {
  kniet_davor: "she kneels in front of him, knees apart",
  kniet_daneben: "she kneels beside his hip",
  kniet_hinter: "she kneels behind him, head low",
  kniet_zwischen: "she kneels between his thighs",
  kniet_vorn: "she kneels bent forward, hips high",
  steht_daneben: "she stands beside him, her hip at his hip",
  steht_vor: "she stands in front of him, feet apart",
  steht_ueber: "she stands over him, one hand braced behind her",
  sitzt: "she sits back on her heels",
  sitzt_kante: "she sits on the edge, legs apart",
  sitzt_auf: "she sits on his face, knees wide beside his head",
  liegt: "she lies on her back, legs bent up and open",
  liegt_ueber: "she lies over him, her hips toward his face",
  liegt_bauch: "she lies on her stomach, hips raised",
  vier: "she is on all fours, back low, buttocks up",
  hockt_ueber: "she squats upright over his face, hands braced on his chest",
};

export const ER_LABEL = {
  steht: "Du stehst",
  steht_vorn: "Du stehst vornüber gebeugt",
  sitzt: "Du sitzt",
  sitzt_vorn: "Du sitzt vornüber",
  liegt: "Du liegst",
  liegt_beine: "Du liegst, Beine hoch",
  liegt_bauch: "Du liegst auf dem Bauch",
  liegt_zwischen: "Du liegst zwischen ihren Beinen",
  liegt_ueber: "Du liegst über ihr",
  kniet: "Du kniest zwischen ihr",
  kniet_davor: "Du kniest vor ihr",
  kniet_daneben: "Du kniest neben ihr",
  kniet_hinter: "Du kniest hinter ihr",
  kniet_vorn: "Du kniest vornüber",
  kniet_zwischen: "Du kniest zwischen ihren Beinen",
  lehnt: "Du lehnst an der Wand",
  vier: "Du bist auf allen vieren",
  hockt: "Du hockst über ihr",
  steht_ueber: "Du stehst über ihr",
};

export const SIE_LABEL = {
  kniet_davor: "sie kniet vor dir",
  kniet_daneben: "sie kniet neben dir",
  kniet_hinter: "sie kniet hinter dir",
  kniet_zwischen: "sie kniet zwischen deinen Beinen",
  kniet_vorn: "sie kniet vornüber",
  steht_daneben: "sie steht neben dir",
  steht_vor: "sie steht vor dir",
  steht_ueber: "sie steht über dir",
  sitzt: "sie sitzt zurück",
  sitzt_kante: "sie sitzt auf der Kante",
  sitzt_auf: "sie sitzt auf deinem Gesicht",
  liegt: "sie liegt",
  liegt_ueber: "sie liegt über dir",
  liegt_bauch: "sie liegt auf dem Bauch",
  vier: "sie ist auf allen vieren",
  hockt_ueber: "sie hockt über dir",
};

// Erlaubte Paare: er -> welche Haltungen sie einnehmen kann.
// Jeder Schluessel muss hier stehen, sonst verschwinden Stellungen still.
export const PAAR = {
  steht: ["kniet_davor", "steht_daneben", "steht_vor", "kniet_hinter"],
  steht_vorn: ["kniet_hinter", "steht_daneben", "steht_vorn"],
  sitzt: ["kniet_davor", "kniet_daneben"],
  sitzt_vorn: ["kniet_davor"],
  liegt: ["kniet_daneben", "liegt_ueber", "hockt_ueber", "sitzt_auf", "steht_ueber", "kniet_zwischen", "liegt", "sitzt_kante"],
  liegt_beine: ["kniet_daneben", "kniet_zwischen", "hockt_ueber", "sitzt_auf"],
  liegt_bauch: ["kniet_zwischen", "kniet_hinter"],
  liegt_zwischen: ["liegt", "sitzt", "sitzt_kante", "hockt", "steht_ueber"],
  liegt_ueber: ["liegt", "sitzt_kante"],
  kniet: ["liegt", "sitzt", "sitzt_kante"],
  kniet_davor: ["liegt", "sitzt", "sitzt_kante", "steht_vor", "vier"],
  kniet_daneben: ["liegt", "sitzt", "sitzt_kante", "liegt_bauch"],
  kniet_hinter: ["vier", "liegt_bauch", "steht_vorn", "kniet_vorn", "liegt"],
  kniet_vorn: ["kniet_hinter", "vier"],
  kniet_zwischen: ["liegt", "sitzt_kante"],
  lehnt: ["kniet_hinter"],
  vier: ["kniet_hinter", "liegt", "vier"],
  hockt: ["liegt"],
  steht_ueber: ["liegt"],
};

const PAAR_REV = Object.entries(PAAR).reduce((m, [er, sies]) => {
  for (const sie of sies) (m[sie] = m[sie] || []).push(er);
  return m;
}, {});

export const posturPasst = (h) => {
  if (!h?.er || !h?.sie) return false;
  const vor = PAAR[h.er];
  if (!vor) return true;
  if (!vor.includes(h.sie)) return false;
  const zurueck = PAAR_REV[h.sie];
  return !zurueck || zurueck.includes(h.er);
};

export const HALTUNGEN = [];

// ---------------------------------------------------------------- Orte je Stellung
const LIEGEN = ["bett", "sofa", "garten", "boden", "wiese", "strand", "wald", "feld"];
const KNIE = ["bett", "sofa", "boden", "garten", "wiese", "strand", "wald", "feld", "dusche"];
const STEH = ["wand", "dusche", "boden", "wiese", "strand", "wald", "feld"];
const KANTE = ["bettkante", "tisch", "sofa", "stuhl", "treppe", "whirlpool", "garten"];

// Stellung: Gruppe, id, Hashtag, Handlungen, Haltungen, Orte, Gesicht, Winkel, Zusatz.
const ST = (g, id, label, akt, er, sie, orte, gesicht, cams, extra = "") => {
  const h = {
    g,
    id,
    label,
    akt: Array.isArray(akt) ? akt : [akt],
    er,
    sie,
    orte,
    gesicht,
    cams,
    text: [ER_PHRASE[er], SIE_PHRASE[sie], extra].filter(Boolean).join(", "),
  };
  HALTUNGEN.push(h);
  return h;
};

export const haltungSatz = (id) => HALTUNGEN.find((h) => h.id === id)?.text || "";

export const haltungLabel = (id) => HALTUNGEN.find((h) => h.id === id)?.label || "";

export const haltungVon = (id) => HALTUNGEN.find((h) => h.id === id) || null;

const aktPasstH = (h, akt) => h.akt.includes(akt);

const stellePasstArt = (h, spielart) => h.akt.some((a) => aktPasst(a, spielart));

// Stellungen, die an diesem Ort fuer diese Spielart ueberhaupt in Frage kommen.
export const positionenFuer = (ort, spielart) =>
  HALTUNGEN.filter((h) => {
    if (ort && !h.orte.includes(ort)) return false;
    if (spielart && !stellePasstArt(h, spielart)) return false;
    if (spielart !== "allein" && !posturPasst(h)) return false;
    return true;
  });

export const positionenFuerAkt = (akt, spielart) =>
  positionenFuer(null, spielart).filter((h) => h.akt.includes(akt));

// Handlungen dieser Stellung, gefiltert nach Spielart.
export const akteFuerPosition = (haltung, spielart) => {
  const h = haltungVon(haltung);
  if (!h) return [];
  return h.akt
    .map((id) => AKTE.find((a) => a.id === id))
    .filter((a) => a && (!spielart || aktPasst(a.id, spielart)));
};

export const haltungenFuer = (ort, akt, spielart) =>
  HALTUNGEN.filter((h) => {
    if (ort && !h.orte.includes(ort)) return false;
    if (spielart && spielart !== "allein" && !posturPasst(h)) return false;
    if (akt && !aktPasstH(h, akt)) return false;
    return true;
  });

export const haltungenFuerAkt = (akt, spielart) => haltungenFuer(null, akt, spielart);

export const akteFuerOrt = (ort, spielart) => {
  const ids = new Set();
  for (const h of HALTUNGEN) {
    if (!h.orte.includes(ort)) continue;
    for (const a of h.akt) ids.add(a);
  }
  const basis = spielart ? akteFuerSpielart(spielart) : AKTE;
  return basis.filter((a) => ids.has(a.id));
};

export const orteFuer = (akt) =>
  ORTE.filter((o) => HALTUNGEN.some((h) => h.akt.includes(akt) && h.orte.includes(o.id)));

export const orteFuerPosition = (haltung) => {
  const h = haltungVon(haltung);
  if (!h) return ORTE;
  return ORTE.filter((o) => h.orte.includes(o.id));
};

// ---------------------------------------------------------------- Gruppen
// Ein Hashtag je Stellungsfamilie. Die Auswahl laeuft erst ueber die Gruppe.
export const GRUPPEN = [
  { id: "missionar", label: "Missionar" },
  { id: "doggy", label: "Doggy" },
  { id: "loeffel", label: "Löffelchen" },
  { id: "reiten", label: "Sie reitet" },
  { id: "kante", label: "Über die Kante" },
  { id: "getragen", label: "Getragen" },
  { id: "creampie", label: "Creampie" },
  { id: "sperma", label: "Sperma" },
  { id: "sechzig", label: "69" },
  { id: "lecken", label: "Lecken" },
  { id: "fingern", label: "Fingern" },
  { id: "blasen", label: "Blasen" },
  { id: "handjob", label: "Handjob" },
  { id: "prostata", label: "Prostata" },
  { id: "rimming", label: "Rimming" },
  { id: "pegging", label: "Pegging" },
  { id: "facesitting", label: "Facesitting" },
  { id: "allein", label: "Sie alleine" },
];

export const gruppeLabel = (id) => GRUPPEN.find((g) => g.id === id)?.label || "";

// Gruppen mit ihren Varianten, nach Ort und Spielart gefiltert.
export const gruppenFuer = (ort, spielart) => {
  const da = positionenFuer(ort, spielart);
  return GRUPPEN.map((g) => ({
    ...g,
    positionen: da.filter((h) => h.g === g.id),
  })).filter((g) => g.positionen.length);
};

// Alte Stellungs-Ids auf die neuen.
export const ALT_POS = {
  e_missionar: "p_missionar",
  e_missionar_beine: "p_missionar_beine",
  e_seitlich: "p_seitlich",
  e_schraeg: "p_schraeg",
  e_vorn: "p_vorn",
  e_hinten: "p_doggy",
  e_hinten_stehend: "p_doggy_stehend",
  e_pov: "p_reiten",
  e_pov_rev: "p_reiten_rev",
  e_loeffel: "p_loeffel",
  e_kante: "p_kante",
  e_stehend_bein: "p_doggy_bein",
  e_stehend_wand: "p_wand",
  e_getragen: "p_getragen",
  e_detail_ein: "p_detail_ein",
  e_detail_ganz: "p_detail_ganz",
  e_ueber_schulter: "p_ueber_schulter",
  rv_finger: "p_reiten_finger",
  rv_offen: "p_reiten_offen",
  rv_plug: "p_reiten_plug",
  leck_huette: "p_leck_liegend",
  leck_klit: "p_leck_klit",
  leck_stehend: "p_leck_stehend",
  leck_stuhl: "p_leck_kante",
  leck_pov: "p_leck_pov",
  leck_beine_hoch: "p_leck_beine_hoch",
  leck_kopf_ueber: "p_leck_kopf_ueber",
  leck_sitzt: "p_leck_sitzt",
  leck_sitzt_rev: "p_leck_sitzt_rev",
  leck_hockt: "p_leck_hockt",
  leck_sofa: "p_leck_steht_ueber",
  leck_nah_bein: "p_leck_detail",
  leck_wand: "p_leck_wand",
  lf_hock: "p_lf_hock",
  lf_becken: "p_lf_becken",
  fv_blick: "p_fv_blick",
  fv_seitlich: "p_fv_seitlich",
  fv_loeffel: "p_fv_loeffel",
  fv_oben: "p_fv_oben",
  fv_stehend: "p_fv_ueber",
  fa_poloch: "p_fa_poloch",
  bj_seitlich: "p_bj_seitlich",
  bj_oben: "p_bj_ueber",
  bj_vorn: "p_bj_detail",
  bj_tief: "p_bj_tief",
  bj_tief_vorn: "p_bj_tief_blick",
  bj_stehend: "p_bj_stehend",
  bj_sitzt: "p_bj_sitzt",
  bj_pov_knie: "p_bj_pov_knie",
  bj_pov_lieg: "p_bj_pov_lieg",
  bj_finger: "p_bj_perineum",
  bj_whirlpool: "p_bj_whirlpool",
  hj_steht: "p_hj_steht",
  hj_sitzt: "p_hj_sitzt",
  hj_lieg: "p_hj_lieg",
  hj_pov: "p_hj_pov",
  hod_knie: "p_hod_knie",
  hod_lieg: "p_hod_lieg",
  prost_tisch: "p_prost_tisch",
  prost_vier: "p_prost_vier",
  prost_ruecken: "p_prost_ruecken",
  prost_sitz: "p_prost_sitz",
  prost_stand: "p_prost_stand",
  prost_blas_seit: "p_pb_seitlich",
  prost_blas_vier: "p_pb_vier",
  prost_blas_pov: "p_pb_pov",
  rim_stand: "p_rim_stand",
  rim_wand: "p_rim_wand",
  rim_bett: "p_rim_bett",
  rim_ruecken: "p_rim_ruecken",
  rim_bauch: "p_rim_bauch",
  rim_sitz: "p_rim_sitz",
  rim_hockt: "p_rim_hockt",
  rim_pov: "p_rim_pov",
  rimhand_stand: "p_rim_stand",
  rimhand_wand: "p_rim_wand",
  rimhand_bett: "p_rim_bett",
  rimhand_ruecken: "p_rim_ruecken",
  rimb_stand: "p_rim_stand",
  rimb_wand: "p_rim_wand",
  rimb_bett: "p_rim_bett",
  rimb_ruecken: "p_rim_ruecken",
  ass_stand: "p_rim_stand",
  ass_wand: "p_rim_wand",
  ass_vier: "p_rim_bett",
  po_tisch: "p_prost_tisch",
  po_tief: "p_prost_stand",
  po_vier: "p_prost_vier",
  po_ruecken: "p_prost_ruecken",
  dp_tisch: "p_dp_tisch",
  dp_steht: "p_dp_steht",
  dp_vier: "p_dp_vier",
  dpw_tisch: "p_dpw_tisch",
  dpw_ruecken: "p_dpw_ruecken",
  dpb_tisch: "p_dpb_tisch",
  dpb_ruecken: "p_dpb_ruecken",
  peg_vier: "p_peg_vier",
  peg_tisch: "p_peg_tisch",
  peg_ruecken: "p_peg_ruecken",
  fs_vorn: "p_fs_vorn",
  fs_rev: "p_fs_rev",
  fs_hockt: "p_fs_hockt",
  fs_hand: "p_fs_hand",
  sp_mund: "p_sp_mund",
  sp_bauch: "p_sp_bauch",
  sp_brust: "p_sp_brust",
  sp_brust_zunge: "p_sp_brust_zunge",
  sp_gesicht: "p_sp_gesicht",
  sp_gesicht_oben: "p_sp_gesicht_oben",
  sn_sie_oben: "p_sn_sie_oben",
  sn_er_oben: "p_sn_er_oben",
  se_offen: "p_se_offen",
  se_bein_hoch: "p_se_bein_hoch",
  se_stuhl: "p_se_stuhl",
  se_hinten: "p_se_hinten",
  se_detail: "p_se_detail",
  tv_lecken: "p_tv_lecken",
  tv_clit: "p_tv_clit",
  tv_eingang: "p_tv_eingang",
  tv_innen: "p_tv_innen",
  tv_vorn: "p_tv_vorn",
  tv_doppel: "p_tv_doppel",
  ta_oben: "p_ta_oben",
  ta_vorn: "p_ta_vorn",
  ta_seitlich: "p_ta_seitlich",
  ta_hinten: "p_ta_hinten",
  ta_gape: "p_ta_gape",
  ta_squirt: "p_ta_squirt",
  pl_stehend: "p_pl_stehend",
  pl_vier: "p_pl_vier",
  pl_sitz: "p_pl_sitz",
  pr_breit: "p_pr_breit",
  pr_aufrecht: "p_pr_aufrecht",
  pr_schraeg: "p_pr_schraeg",
  pr_seitlich: "p_pr_seitlich",
  gu_loeffel: "p_gu_loeffel",
  gu_vier: "p_gu_vier",
  gu_sitz: "p_gu_sitz",
};

export const migrierePos = (id) => {
  const roh = typeof id === "string" ? id : id?.id;
  if (!roh) return null;
  return ALT_POS[roh] || roh;
};

export const quellenFuer = (wahl) => {
  const a = AKTE.find((x) => x.id === wahl?.akt);
  const raus = [];
  if (!allein(wahl) && (!a || a.hand !== "sie")) raus.push(1);
  raus.push(2);
  if (allein(wahl) || !a || a.mund !== "sie") raus.push(3);
  raus.push(4, 5);
  return raus;
};

// Toys fuer ein Loch. Hinten nur Analsaetze, Vibrator bleibt vorne.
export const toysFuer = (loch, akt) => {
  if (!loch) return [];
  if (akt === "pegging") return TOYS.filter((t) => gurtToy(t));
  const roh = TOYS.filter((t) => t.oeffnung.includes(loch));
  return loch === "r" ? roh.filter((t) => !/vib/i.test(t.id)) : roh;
};

export const tiefenFuer = (akt, toy) => {
  const a = AKTE.find((x) => x.id === akt);
  if (!a) return [];
  if (a.id === "prostata_fingern" || a.id === "prostata_blasen") return D_PROST;
  if (a.id === "pegging") return D_STRAP;
  if (a.id === "plug") return D_PLUG;
  if (a.werkzeug === "zunge") return D_ZUNGE;
  if (a.werkzeug === "toy") {
    const t = TOYS.find((x) => x.id === toy);
    if (t) {
      if (kettenToy(t)) return D_KETTE;
      if (gurtToy(t)) return D_STRAP;
      if (/vib/i.test(t.id)) return D_VIB;
      return t.oeffnung.includes("a") ? D_PLUG : D_DILDO;
    }
    return D_DILDO;
  }
  if (a.werkzeug === "penis") return D_PENIS;
  if (a.werkzeug === "mund") return a.id === "blasen" ? D_MUND : D_LECKEN;
  if (a.werkzeug === "finger") return a.loch === "r" ? D_PO_FINGER : D_FINGER;
  return [];
};

export const SICHTBAR = {
  v_steh: ["v", "a", "m"],
  v_knie: ["v", "a", "r", "m"],
  v_sitz: ["v", "a", "r", "m"],
  v_schraeg: ["v", "a", "r", "m"],
  v_oben: ["v", "a", "r", "m"],
  zw_beine: ["v", "a", "m"],
  s_steh: ["v", "a", "r", "m"],
  s_knie: ["v", "a", "r", "m"],
  fuss: ["v", "a", "r", "m"],
  schulter: ["v", "a", "r", "m"],
  h_steh: ["a", "v", "r"],
  h_oben: ["a", "v", "r"],
  h_tief: ["a", "v", "r"],
  nah: ["v", "a", "r", "m"],
  koerper: ["v", "a", "r", "m"],
  fern_raum: ["v", "a", "r", "m"],
  fern_tuer: ["v", "a", "r", "m"],
  fern_spiegel: ["v", "a", "r", "m"],
};

export const EDGE = ["nah"];

export const istEdge = (cam) => EDGE.includes(migriereCam(cam));

export const zeigbar = (cam, loch) => (SICHTBAR[migriereCam(cam)] || []).includes(loch);

export const moeglich = (wert) => wert !== null && wert !== undefined && wert !== "";

export const gesichtPflicht = (haltung) => haltung?.gesicht === "pflicht";

// POV kennt alle Winkel, sonst sperrt der Filter die besten Doggy-Lagen.
export const QUELLEN_CAMS = {
  pov: CAMS.map((c) => c.id),
  steht: ["v_steh", "v_schraeg", "v_oben", "s_steh", "s_knie", "schulter", "h_steh", "h_oben", "h_tief", "nah"],
  sie: ["koerper", "v_steh", "v_oben", "v_schraeg"],
  dritter: CAMS.map((c) => c.id),
  heimlich: ["fern_raum", "fern_tuer", "fern_spiegel", "h_steh", "h_tief", "s_steh"],
};

export const kamerasFuerQuelle = (quelle, alleinWahl) => {
  const q = Number(quelle);
  if (q === 1) return QUELLEN_CAMS.pov;
  if (q === 2) return QUELLEN_CAMS.steht;
  if (q === 3) return alleinWahl ? QUELLEN_CAMS.pov : QUELLEN_CAMS.sie;
  if (q === 4) return alleinWahl ? QUELLEN_CAMS.steht : QUELLEN_CAMS.dritter;
  if (q === 5) return QUELLEN_CAMS.heimlich;
  return CAMS.map((c) => c.id);
};

export const KOPF_CAMS = {
  sichtbar: ["v_steh", "v_schraeg", "v_sitz", "s_steh", "schulter", "h_steh"],
  verdeckt: ["koerper", "nah", "h_tief", "h_oben", "fuss", "v_oben", "zw_beine", "s_knie"],
};

export const VORRANG = {
  p_gu_vier: ["h_steh", "s_steh"],
  p_gu_loeffel: ["v_schraeg", "s_steh"],
  p_gu_sitz: ["v_schraeg", "v_steh"],
  p_detail_ein: ["nah", "zw_beine"],
  p_detail_ganz: ["nah", "zw_beine"],
  p_doggy: ["h_steh", "s_steh"],
  p_reiten: ["koerper", "v_steh"],
  p_reiten_rev: ["koerper", "h_tief"],
  p_reiten_finger: ["s_steh", "nah"],
  p_se_detail: ["nah", "zw_beine"],
  p_leck_detail: ["nah", "s_steh"],
  p_bj_detail: ["nah"],
  p_cp_pov: ["koerper", "nah"],
  p_cp_hinten: ["h_steh", "schulter"],
  p_cp_seitlich: ["s_steh", "nah"],
  p_rim_pov: ["koerper"],
  p_rim_stand: ["s_steh", "v_knie"],
  p_rim_wand: ["s_steh", "v_knie"],
  p_rim_bett: ["h_tief", "s_knie"],
  p_rim_ruecken: ["v_oben", "v_knie"],
  p_rim_bauch: ["h_tief", "nah"],
  p_rim_sitz: ["v_knie", "s_steh"],
  p_rim_hockt: ["v_oben", "s_steh"],
  p_prost_tisch: ["h_tief", "s_steh"],
  p_prost_vier: ["h_tief", "s_steh"],
  p_prost_ruecken: ["v_knie", "koerper"],
  p_pb_seitlich: ["s_steh", "s_knie"],
  p_pb_pov: ["koerper"],
  p_bj_pov_knie: ["koerper"],
  p_bj_pov_lieg: ["koerper"],
  p_leck_pov: ["koerper", "v_oben"],
  p_leck_sitzt: ["v_oben", "v_schraeg"],
  p_leck_sitzt_rev: ["fuss"],
};

export const kameraNach = (haltung) => {
  const h = haltungVon(haltung);
  const roh = VORRANG[haltung] || h?.cams || [];
  return [...new Set(roh.map(migriereCam))];
};

const tagsVon = (id) => CAMS.find((c) => c.id === id)?.tags || [];

const kann = (id, braucht) => braucht.every((t) => tagsVon(id).includes(t));

export const kameraTauglich = (akt, cam) => {
  if (!(GUT[akt] || []).includes(cam)) return false;
  const loch = AKTE.find((a) => a.id === akt)?.loch;
  if (loch && !zeigbar(cam, loch)) return false;
  return kann(cam, REQ[akt] || ["contact"]);
};

export const kamerasFuer = (akt, ort, haltung, kopf, quelle, alleinWahl) => {
  const erlaubt = new Set(kamerasFuerQuelle(quelle, alleinWahl));
  const h = haltungVon(haltung);
  const loch = AKTE.find((a) => a.id === akt)?.loch;
  const braucht = [...(REQ[akt] || ["contact"]), ...(h?.gesicht === "pflicht" && loch !== "r" ? ["face"] : [])];
  const gut = GUT[akt] || [];
  const nachGut = (filter) => gut.map((id) => CAMS.find((c) => c.id === id)).filter((c) => c && filter(c));
  const passend = (c) => erlaubt.has(c.id) && kameraTauglich(akt, c.id) && kann(c.id, braucht);
  const vorne = kameraNach(haltung);
  let liste = [
    ...vorne.map((id) => CAMS.find((c) => c.id === id)).filter((c) => c && passend(c)),
    ...nachGut((c) => passend(c) && !vorne.includes(c.id)),
  ];
  if (!liste.length) liste = nachGut((c) => kann(c.id, braucht));
  if (kopf && Number(quelle) !== 1 && loch !== "r") {
    const nur = liste.filter((c) => (KOPF_CAMS[kopf] || []).includes(c.id));
    if (nur.length) liste = nur;
  }
  return liste;
};

export const kamerasSortiert = (liste, haltung) => {
  const vor = kameraNach(haltung);
  return [...liste].sort((a, b) => {
    const ia = vor.indexOf(a.id);
    const ib = vor.indexOf(b.id);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });
};

export const gesichtLage = (wahl) => {
  const h = haltungVon(wahl?.haltung);
  if (wahl?.akt && AKTE.find((a) => a.id === wahl.akt)?.loch === "r") return "Ihr Gesicht am Kontakt";
  if (!h) return "Gesicht frei";
  if (h.gesicht === "pflicht") return "Ihr Gesicht im Bild, Blick in die Linse";
  if (h.gesicht === "frei") return "Ihr Gesicht frei";
  return "Ihr Gesicht außerhalb des Bildes";
};

const gesichtsEnglisch = (wahl) => {
  const a = AKTE.find((x) => x.id === wahl?.akt);
  if (Number(wahl?.quelle) === 5) return "her face natural and caught unaware";
  if (a?.id === "prostata_fingern") return "her face low at his hip behind him, eyes toward the lens where visible";
  if (a?.id === "prostata_blasen") return "her eyes up toward the lens past his shaft";
  if (a?.loch === "r") return "her eyes turned up toward the lens where the angle allows, her face right at the contact";
  const h = haltungVon(wahl?.haltung);
  if (!h) return "her face free, natural";
  if (h.gesicht === "pflicht") return "her face in frame and in the lens";
  if (h.gesicht === "frei") return "her face free, natural";
  return "her face out of frame, head turned naturally";
};

const einfuhrSatz = (wahl) => {
  const a = AKTE.find((x) => x.id === wahl?.akt);
  if (!a?.tiefe) return "";
  const stufe = tiefenFuer(wahl?.akt, wahl?.toy)[wahl?.tiefe ?? 1];
  if (!stufe) return "";
  if (a.id === "prostata_fingern" || a.id === "prostata_blasen") return PROST_ANKER[wahl?.tiefe ?? 1] || stufe.text;
  if (a.id === "pegging") return PO_STRAP_ANKER[wahl?.tiefe ?? 1] || stufe.text;
  if (a.werkzeug === "penis") return (a.loch === "a" ? ANAL_ANKER : TIEFE_ANKER)[wahl?.tiefe ?? 1] || stufe.text;
  if (a.werkzeug === "toy" && a.loch === "r") return PO_DILDO_ANKER[wahl?.tiefe ?? 1] || stufe.text;
  if (a.werkzeug === "finger" && a.loch === "r") return PO_ANKER[wahl?.tiefe ?? 1] || stufe.text;
  return stufe.text;
};

// Richtungsneutral: die Richtung traegt die Kamera, der Anker nur den Bildaufbau.
const RIM_ANKER = "he is the near body filling most of the frame, his buttocks slightly apart, she is small behind him with only her head and shoulders at his buttocks, his penis hangs soft below, not in use";

const RIM_HAND_ANKER = "he is the near body filling most of the frame, his buttocks slightly apart, she is small behind him with only her head and shoulders at his buttocks, his shaft hangs below in frame with her fist closed on it";

const PROST_ANKER_FRAME = "his back arched, his buttocks slightly apart toward the lens, his scrotum and hanging shaft below in frame, her hand from behind at his anus";

const RIM_TEXT = "she licks his ass, mouth open, tongue out long and flat on his anus, her nose pressed into his buttock, saliva running down to his scrotum";

const RIM_HAND_TEXT = "she licks his ass and strokes him at once, her tongue flat on his anus, her fist closed around his shaft right beside her face, slow pulls with the wrist, pre-cum at the tip, tongue and fist in the same frame";

const PROST_TEXT = "two fingers inside his anus, tips curled up against his prostate, palm toward his belly, slow come-here motion, his scrotum loose below, his shaft heavy and glossy, pre-cum beading at the glans";

const PROST_BLAS_TEXT = "her mouth takes his shaft to the base while two fingers work his prostate from behind, palm toward his belly, her tongue flat under the shaft, pre-cum and saliva running, both contacts in one frame";

const kontaktSatz = (wahl) => {
  const a = AKTE.find((x) => x.id === wahl?.akt);
  if (!a) return "";
  const tiefe = einfuhrSatz(wahl);
  const t = toyVon(wahl?.toy);
  if (a.id === "prostata_fingern") {
    const stufe = D_PROST[wahl?.tiefe ?? 1] || D_PROST[0];
    return [PROST_TEXT, stufe.text].filter(Boolean).join(", ");
  }
  if (a.id === "prostata_blasen") {
    const stufe = D_PROST[wahl?.tiefe ?? 1] || D_PROST[0];
    return [PROST_BLAS_TEXT, stufe.text].filter(Boolean).join(", ");
  }
  if (a.werkzeug === "zunge") {
    const text = a.id === "rimming_hand" ? RIM_HAND_TEXT : a.id === "ass_lecken" ? "her tongue broad and flat over his buttock, mouth open, saliva on the skin" : RIM_TEXT;
    const stufe = D_ZUNGE[wahl?.tiefe ?? 1] || D_ZUNGE[0];
    const eigen = a.id === "rimming_selbst" ? "his own fist around his shaft beside her face, thumb up" : "";
    const hand = a.id === "rimming_hand" ? "her fist stays on the shaft while she licks, both visible" : "";
    return [text, stufe.text, hand, eigen, "his scrotum hanging beside her mouth"].filter(Boolean).join(", ");
  }
  const teile = [a.text];
  if (a.werkzeug === "toy") {
    teile.push(t ? t.text : a.id === "gurt" || a.id === "pegging" ? "a black strap-on harness with a slim dildo" : a.id === "plug" ? "a small steel plug" : "a clear glass dildo with a rounded tip");
  }
  if (a.werkzeug === "finger") {
    const n = wahl?.anzahl || (a.id === "fingern_a" || a.id === "po_fingern" ? 1 : 2);
    const daumen = a.loch === "r" ? "thumb on his perineum" : a.loch === "a" ? "thumb on her perineum" : "thumb on her clitoris";
    teile.push(`${n === 1 ? "one finger" : `${n} fingers`}, ${wahl?.hand === "l" ? "left" : "right"} hand, ${daumen}`);
  }
  if (a.id === "lecken_fingern") teile.push("index finger inside her, tongue on the clitoris");
  if (tiefe) teile.push(tiefe);
  if (a.werkzeug === "penis" && a.tiefe && (wahl?.tiefe ?? 1) > 0) {
    teile.push("his pelvis square behind the shaft, hips in line, the shaft straight from his body into hers");
  }
  if (a.loch === "a" && a.werkzeug !== "toy" && !t) teile.push("her vulva stays empty and slightly open");
  return teile.filter(Boolean).join(", ");
};

const SIE_HAND = /\b(?:her|she)\b[^,.;]{0,26}\b(?:hands?|fists?|fingers?|palms?|holds?)\b/gi;

const ER_HAND = /\b(?:his|he)\b[^,.;]{0,26}\b(?:hands?|fists?|fingers?|palms?|holds?)\b/gi;

const BEIDE_HAND = /\bboth hands\b|\bboth palms\b|\bhands braced\b|\bhands flat\b|\bpalms (?:flat|on)\b|\bone hand\b|\bthe other hand\b|\ball fours\b/gi;

export const handZahl = (text, wer) => {
  const t = String(text || "");
  let n = (t.match(wer === "sie" ? SIE_HAND : ER_HAND) || []).length;
  for (const m of t.matchAll(BEIDE_HAND)) {
    const vor = t.slice(Math.max(0, m.index - 40), m.index).toLowerCase();
    const sieNah = Math.max(vor.lastIndexOf("her "), vor.lastIndexOf("she "));
    const erNah = Math.max(vor.lastIndexOf("his "), vor.lastIndexOf("he "));
    if (wer === "sie" && sieNah > erNah) n += 1;
    if (wer === "er" && erNah > sieNah) n += 1;
  }
  return Math.min(2, n);
};

const kuerze = (text, frei) => {
  if (!text || frei <= 0) return "";
  if (frei === 1 && /\b(?:hands|both)\b/i.test(text)) {
    return text.replace(/^her (?:both )?hands/, "her free hand").replace(/^his (?:both )?hands/, "his free hand");
  }
  return text;
};

const HAENDE = {
  rimming: { sie: "her other hand flat on his lower back", er: "" },
  rimming_hand: { sie: "her left hand flat on his thigh", er: "" },
  rimming_blasen: { sie: "", er: "" },
  rimming_selbst: { sie: "her hands flat on his thighs", er: "" },
  ass_lecken: { sie: "her hands on his hips", er: "" },
  prostata_fingern: { sie: "", er: "his hands braced or gripping the sheet" },
  prostata_blasen: { sie: "", er: "his hand in her hair" },
  po_fingern: { sie: "her free hand on his shaft, slow strokes", er: "" },
  dildo_po: { sie: "her free hand on his lower back", er: "" },
  dildo_po_wichsen: { sie: "", er: "" },
  dildo_po_blasen: { sie: "", er: "" },
  handjob: { sie: "her second hand flat on his belly", er: "" },
  lecken: { sie: "her hands on his head", er: "his hands under her buttocks" },
  lecken_fingern: { sie: "her hands on his head", er: "his free hand under her buttock" },
  gurt: { sie: "both her hands on her hips", er: "" },
};

const haendeText = (wahl) => {
  const a = AKTE.find((x) => x.id === wahl?.akt);
  if (!a) return "";
  const hText = haltungVon(wahl?.haltung)?.text || "";
  const sieFrei = 2 - handZahl(hText, "sie");
  const erFrei = 2 - handZahl(hText, "er");
  if (allein(wahl)) {
    if (sieFrei <= 0) return "";
    if (a.hand === "sie") return "her free hand rests on her thigh";
    return sieFrei === 1 ? "her free hand on her thigh" : "one hand between her legs, the other on her thigh";
  }
  if (a.id === "blasen") {
    const pov = Number(wahl?.quelle) === 1 || camId(wahl) === "koerper";
    const sieText = pov ? "her hand around the base of his shaft" : "one of her hands around the base of his shaft";
    const erText = pov ? "" : "his hand in her hair";
    return [kuerze(sieText, sieFrei), kuerze(erText, erFrei)].filter(Boolean).join(", ");
  }
  const w = HAENDE[a.id];
  if (w) return [kuerze(w.sie, sieFrei), kuerze(w.er, erFrei)].filter(Boolean).join(", ");
  if (a.werkzeug === "finger" && a.hand === "er") return kuerze("his free hand flat on her belly or hip", erFrei);
  if (a.werkzeug === "finger" && a.hand === "sie") return kuerze("her free hand on her breast or thigh", sieFrei);
  if (a.werkzeug === "toy") {
    const zweite = a.loch === "r" ? "her other hand on his lower back" : "her other hand on her thigh";
    return [kuerze("her one hand on the toy", sieFrei), kuerze(zweite, sieFrei - 1)].filter(Boolean).join(", ");
  }
  return [kuerze("his hands on her hips", erFrei), kuerze("her hand on his forearm", sieFrei)].filter(Boolean).join(", ");
};

const refsText = (wahl) => {
  const plan = refPlan(wahl);
  if (allein(wahl) || wahl?.akt === "gurt") return "her body and skin exactly from her references, no man in frame";
  if (plan.er.length) return "her body from her reference, his reference is the same man and not a second person, no other photos";
  return "her body and skin exactly from her references";
};

const personenText = (wahl) => {
  if (wahl?.akt === "gurt") return "two women, no man in frame";
  if (allein(wahl)) return "exactly one woman, no man, no penis in frame";
  const name = wahl?.erSet?.name;
  return `exactly one man and one woman, one penis only, the man appears once${name && name !== "Du" ? `, he is ${name}` : ""}`;
};

export const leereWahl = () => ({
  spielart: "beide", sieSet: null, erSet: null, bilder: [], meine: [],
  ort: null, akt: null, haltung: null, toy: null, tiefe: 1, hand: "r", anzahl: 2,
  ausdruck: null, squirt: null, sperma: null, quelle: 1, cam: "koerper", kopf: "verdeckt",
  prompt: "", negativ: "",
});

// Harte Fehler. Solange hier etwas steht, darf nicht gebaut werden.
export const pruefeWahl = (wahl) => {
  const fehler = [];
  if (!wahl?.sieSet) fehler.push("Keine Frau gewählt.");
  if (!wahl?.spielart) fehler.push("Keine Spielart gewählt.");
  const h = haltungVon(wahl?.haltung);
  if (wahl?.haltung && !h) fehler.push("Unbekannte Stellung.");
  if (h && wahl?.spielart !== "allein" && !posturPasst(h)) fehler.push("Haltungen passen anatomisch nicht zusammen.");
  if (h && wahl?.ort && !h.orte.includes(wahl.ort)) fehler.push("Stellung geht an diesem Ort nicht.");
  if (h && wahl?.akt && !aktPasstH(h, wahl.akt)) fehler.push("Handlung geht in dieser Stellung nicht.");
  if (wahl?.akt && !aktPasst(wahl.akt, wahl.spielart)) fehler.push("Handlung passt nicht zur Spielart.");
  const cam = camId(wahl);
  if (wahl?.akt && !kameraTauglich(wahl.akt, cam)) fehler.push("Winkel zeigt den Kontakt nicht.");
  return fehler;
};

export const nachziehen = (wahl) => {
  const neu = { ...wahl };
  neu.haltung = migrierePos(neu.haltung);
  neu.cam = migriereCam(neu.cam);
  const quellen = quellenFuer(neu);
  if (!quellen.includes(Number(neu.quelle))) neu.quelle = quellen[0] ?? 2;
  if (allein(neu) || Number(neu.quelle) === 1) neu.kopf = "verdeckt";
  else if (!neu.kopf) neu.kopf = "verdeckt";

  // Die Stellung ist der Fuehrer: erst sie, dann die Handlung daraus.
  const pos = haltungVon(neu.haltung);
  const posOk = Boolean(pos) && (!neu.ort || pos.orte.includes(neu.ort)) && (!neu.spielart || stellePasstArt(pos, neu.spielart));
  if (!posOk) neu.haltung = null;

  const h2 = haltungVon(neu.haltung);
  const erlaubt = h2 ? h2.akt.filter((a) => aktPasst(a, neu.spielart)) : [];
  if (!neu.akt || !erlaubt.includes(neu.akt)) neu.akt = erlaubt[0] ?? null;
  if (!neu.akt) {
    neu.haltung = null;
    neu.toy = null;
    neu.tiefe = 0;
    neu.anzahl = 2;
    return neu;
  }

  const a2 = AKTE.find((x) => x.id === neu.akt);
  const tiefen = tiefenFuer(neu.akt, neu.toy);
  if (!a2.tiefe || !tiefen.length) neu.tiefe = 0;
  else if (!Number.isInteger(neu.tiefe) || neu.tiefe < 0) neu.tiefe = 0;
  else if (neu.tiefe > tiefen.length - 1) neu.tiefe = tiefen.length - 1;
  if (a2.werkzeug !== "toy") neu.toy = null;
  else if (!toyVon(neu.toy) && !["plug", "gurt", "pegging"].includes(neu.akt)) {
    const passend = toysFuer(a2.loch, neu.akt);
    if (passend.length) neu.toy = passend[0].id;
  }
  if (a2.werkzeug !== "finger") neu.anzahl = 2;
  else neu.anzahl = neu.anzahl === 1 ? 1 : 2;
  const cams = kamerasFuer(neu.akt, neu.ort, neu.haltung, neu.kopf, neu.quelle, allein(neu));
  if (!cams.some((c) => c.id === camId(neu))) neu.cam = cams[0]?.id ?? "koerper";
  if (allein(neu)) neu.sperma = null;
  return neu;
};

export const fehltListe = (wahl) => {
  const fehlt = [];
  if (!wahl?.sieSet) fehlt.push("sie");
  if (!allein(wahl) && wahl?.akt !== "gurt" && !wahl?.erSet) fehlt.push("du");
  const plan = refPlan(wahl);
  if (!plan.base) fehlt.push("ihr Bild");
  if (!allein(wahl) && wahl?.akt !== "gurt" && wahl?.erSet && !plan.er.length) fehlt.push("sein Bild");
  if (!wahl?.ort) fehlt.push("Ort");
  if (!wahl?.haltung) fehlt.push("Stellung");
  if (wahl?.haltung && !wahl?.akt) fehlt.push("Handlung");
  const a = AKTE.find((x) => x.id === wahl?.akt);
  if (a?.werkzeug === "toy" && !wahl?.toy && !["plug", "gurt", "pegging"].includes(wahl?.akt)) fehlt.push("Toy");
  return fehlt;
};

export const AUSDRUCK = [
  { id: "leise", label: "leise", text: "mouth open, quiet moaning" },
  { id: "laut", label: "laut", text: "mouth wide open, loud moaning, eyes squeezed" },
  { id: "konzentriert", label: "konzentriert", text: "brows drawn, lips pressed, eyes down at the contact point" },
  { id: "vertraeumt", label: "verträumt", text: "eyes half closed, soft lips, dreamy look" },
  { id: "blick", label: "Blick in die Linse", text: "eyes locked into the lens" },
  { id: "orgasmus", label: "Orgasmus", text: "she is coming, mouth open, eyes squeezed shut, brows drawn, jaw slack, flush across her chest" },
  { id: "kurz_davor", label: "kurz davor", text: "right at the edge, eyes screwed shut, breath held, body tense" },
  { id: "stoehnen", label: "stöhnen", text: "mouth open in a moan, eyes half closed" },
  { id: "atem", label: "schwer atmen", text: "lips parted, breathing hard through the mouth" },
  { id: "verbissen", label: "verbissen", text: "teeth together, jaw tight, eyes fixed on one point" },
  { id: "lippe", label: "Lippe zwischen den Zähnen", text: "lower lip caught between her teeth, eyes narrowed" },
  { id: "augen_zu", label: "Augen geschlossen", text: "eyes closed, face loose, mouth slightly open" },
  { id: "augen_rollen", label: "Augen verdreht", text: "eyes rolled back, lids low, mouth open" },
  { id: "erschoepft", label: "erschöpft", text: "spent, eyes heavy, mouth open, a strand of hair stuck to her cheek" },
];

export const ausdruckSatz = (id) => AUSDRUCK.find((a) => a.id === id)?.text || "";

export const SPERMA = [
  { id: "bauch", label: "auf den Bauch", text: "his cum on her belly" },
  { id: "brust", label: "auf die Brust", text: "his cum on her breasts" },
  { id: "gesicht", label: "ins Gesicht", text: "his cum on her face" },
  { id: "mund", label: "in den Mund", text: "his cum in her mouth" },
  { id: "innen", label: "innen", text: "his cum running out of her" },
];

export const SQUIRT = [
  { id: "leicht", label: "leicht", text: "a thin squirt, single strands" },
  { id: "stark", label: "stark", text: "a strong squirt, fluid across her thighs" },
];

export const spermaSatz = (id) => SPERMA.find((s) => s.id === id)?.text || "";

export const squirtSatz = (id) => SQUIRT.find((s) => s.id === id)?.text || "";

export const spermaMoeglich = (wahl) => !allein(wahl);

export const vorschauText = (wahl) => {
  const cam = CAMS.find((c) => c.id === camId(wahl));
  const ort = ORTE.find((o) => o.id === wahl?.ort);
  const a = AKTE.find((x) => x.id === wahl?.akt);
  const h = haltungVon(wahl?.haltung);
  const art = SPIELARTEN.find((s) => s.id === wahl?.spielart);
  const plan = refPlan(wahl);
  const zeilen = [];
  zeilen.push(`Standpunkt: ${cam ? `${cam.gruppe} – ${cam.label}` : "offen"}`);
  zeilen.push(`Personen: ${art?.label || "offen"} – ${wahl?.sieSet?.name || "offen"}${allein(wahl) ? ", kein Mann" : ` und ${wahl?.erSet?.name || "du"}`}`);
  zeilen.push(`Basis: ${plan.base ? "ihr Bild" : "fehlt"} · Referenz: ${plan.er.length ? "sein Bild" : allein(wahl) ? "keine" : "fehlt"}`);
  zeilen.push(`Maß: ${allein(wahl) || OHNE_PENIS.includes(wahl?.akt) ? "kein Penis im Bild" : PENIS_MASS_TEXT}`);
  zeilen.push(`Ort: ${ort?.label || "offen"}`);
  zeilen.push(`Stellung: ${h?.label || "offen"}`);
  zeilen.push(`Handlung: ${a?.label || "offen"}`);
  const tiefen = a?.tiefe ? tiefenFuer(wahl?.akt, wahl?.toy) : [];
  if (tiefen.length) zeilen.push(`Tiefe: ${tiefen[wahl?.tiefe ?? 0]?.label || "offen"}`);
  if (a?.werkzeug === "toy") zeilen.push(`Toy: ${toyVon(wahl?.toy)?.label || "offen"}`);
  if (a?.werkzeug === "finger") zeilen.push(`Finger: ${wahl?.anzahl}, ${wahl?.hand === "l" ? "linke" : "rechte"} Hand`);
  if (wahl?.ausdruck) zeilen.push(`Ausdruck: ${AUSDRUCK.find((x) => x.id === wahl.ausdruck)?.label || "offen"}`);
  if (wahl?.squirt) zeilen.push(`Squirt: ${SQUIRT.find((x) => x.id === wahl.squirt)?.label || "offen"}`);
  if (!allein(wahl) && wahl?.sperma) zeilen.push(`Sperma: ${SPERMA.find((x) => x.id === wahl.sperma)?.label || "offen"}`);
  zeilen.push(`Ihr Gesicht: ${gesichtLage(wahl)}`);
  return zeilen;
};

// ---------------------------------------------------------------- Prompt
// Reihenfolge nach ByteDance: Auftrag, Personen, Haltung, Handlung, Koerper,
// Umgebung, Licht, Kamera, Bildaufbau, Gesicht, Haende, Fluessigkeit, Stil,
// Ausschluesse. Ausrichtung steht als Wort im Auftrag.
const auftragSatz = (wahl) => `An amateur photo in ${FORMAT[formatFuer(camId(wahl))]}`;

const lichtSatz = (wahl) => (AUSSEN.includes(wahl?.ort) ? LICHT_AUSSEN : LICHT_INNEN);

const RAHMEN = {
  v_steh: "she fills the middle of the frame, her face in the upper third, the contact below it",
  v_knie: "she fills the middle of the frame seen slightly from below, the contact low",
  v_sitz: "her body from the hips up, the contact at the lower edge",
  v_schraeg: "both bodies running diagonally across the frame, her face upper left",
  v_oben: "her face at the top of the frame, the contact in the lower half",
  zw_beine: "her thighs along both edges, the contact centred",
  s_steh: "both bodies in profile across the middle of the frame",
  s_knie: "both bodies in profile low in the frame",
  fuss: "her feet large at the bottom, the contact above them",
  schulter: "her shoulder at the left edge, the contact centre right",
  h_steh: "her back fills the frame, her face at the upper right",
  h_oben: "her back from shoulders to hips, the contact at the bottom edge",
  h_tief: "her legs from behind, the contact in the upper half",
  nah: "the contact centred, skin to all four edges",
  koerper: "his belly and shaft along the bottom edge, she fills the rest of the frame",
  fern_raum: "both bodies small in the middle of the frame, the room around them",
  fern_tuer: "the dark door frame as a border, both bodies inside it",
  fern_spiegel: "the mirror filling the frame, both bodies reflected in it",
};

const rahmenSatz = (wahl) => RAHMEN[camId(wahl)] || RAHMEN.koerper;

export const buildPrompt = (wahl) => {
  const ort = ORTE.find((o) => o.id === wahl?.ort);
  const h = haltungVon(wahl?.haltung);
  const a = AKTE.find((x) => x.id === wahl?.akt);
  const lochR = a?.loch === "r";
  const prost = a?.id === "prostata_fingern" || a?.id === "prostata_blasen";
  const teile = [];

  teile.push(auftragSatz(wahl));
  teile.push(personenText(wahl));
  if (h) teile.push(h.text);
  if (a) teile.push(kontaktSatz(wahl));
  if (lochR) teile.push(prost ? PROST_ANKER_FRAME : a.id === "rimming_hand" ? RIM_HAND_ANKER : RIM_ANKER);
  if (!allein(wahl) && !OHNE_PENIS.includes(wahl?.akt) && (!lochR || a?.id === "rimming_hand" || prost)) teile.push(PENIS_MASS);
  teile.push(refsText(wahl));
  if (ort) teile.push(ort.text);
  teile.push(lichtSatz(wahl));
  teile.push(kameraText(wahl));
  teile.push(rahmenSatz(wahl));
  if (Number(wahl?.quelle) === 1 && !allein(wahl) && camId(wahl) !== "koerper") teile.push(POV_KOERPER);
  if (!allein(wahl) && wahl?.kopf && Number(wahl?.quelle) !== 1) teile.push(kopfSatz(wahl.kopf));
  teile.push(gesichtsEnglisch(wahl));
  if (wahl?.ausdruck) teile.push(ausdruckSatz(wahl.ausdruck));
  teile.push(haendeText(wahl));
  if (wahl?.squirt) teile.push(squirtSatz(wahl.squirt));
  if (!allein(wahl) && wahl?.sperma) teile.push(spermaSatz(wahl.sperma));
  teile.push(...STIL_FEST);
  teile.push(...AUSSCHLUSS);
  teile.push("off-centre, slightly crooked");
  return schneide(teile.filter(Boolean).join(", "), GRENZE);
};

export const buildNeg = (wahl) => {
  const a = AKTE.find((x) => x.id === wahl?.akt);
  const h = haltungVon(wahl?.haltung);
  const t = toyVon(wahl?.toy);
  const liste = [...(wahl?.akt === "gurt" ? NEGGURT : allein(wahl) ? NEGALLEIN : NEGEINZEL), ...NEGANATOMIE];
  if (!allein(wahl) && wahl?.akt !== "gurt" && refPlan(wahl).sie.length > 1) liste.push(...NEGDOPPEL);
  if (allein(wahl) || wahl?.akt === "gurt" || OHNE_PENIS.includes(wahl?.akt)) liste.push(...NEGHAAR_ALLEIN);
  else liste.push(...NEGHAAR);
  liste.push(`format ${FORMAT[formatFuer(camId(wahl))]}`);
  // Bei Loch r liegt ihr Gesicht am Kontakt, da darf kein Gesichts-Negativ stehen.
  if (h?.gesicht === "pflicht" && a?.loch !== "r") liste.push(...NEGGESICHT);
  if (wahl?.kopf === "verdeckt" && !allein(wahl)) liste.push("no male face", "no male head in frame");
  liste.push(...(NEGQUELLE[Number(wahl?.quelle)] || []));
  if (wahl?.akt === "neunundsechzig") liste.push(...NEGKOPF);
  if (["neunundsechzig", "lecken", "lecken_fingern", "facesitting", "facesitting_hand"].includes(wahl?.akt)) liste.push(...NEGKUSS);
  if (a?.werkzeug === "penis" && a?.tiefe) liste.push(...NEGEINFUHR.filter((n) => (wahl?.tiefe ?? 0) > 0 || !n.includes("waiting at the entrance")));
  if (a?.werkzeug === "penis") liste.push(...NEGPENIS);
  if (a?.werkzeug === "finger") {
    liste.push(...NEGFINGER.filter((n) => {
      if (n.includes("at the entrance only") && (wahl?.tiefe ?? 0) === 0) return false;
      if (n.includes("no spread fingers") && /spread/i.test(h?.text || "")) return false;
      return true;
    }));
  }
  if (a?.werkzeug === "zunge" && a.loch === "r") {
    if (a.id === "ass_lecken") liste.push(...NEGASS);
    else liste.push(...NEGRIM.filter((n) => !(a.id === "rimming_blasen" && n === "no shaft in her mouth")));
  }
  if (a?.werkzeug === "zunge" && a.loch === "v") liste.push(...NEGLECK_A);
  if (wahl?.akt === "rimming_hand") liste.push(...NEGRIM_HAND);
  if (wahl?.akt === "prostata_fingern" || wahl?.akt === "prostata_blasen") liste.push(...NEGPROST);
  if (wahl?.akt === "hoden_lecken") liste.push(...NEGHODEN);
  if (wahl?.akt === "facesitting" || wahl?.akt === "facesitting_hand") liste.push(...NEGFS);
  if (wahl?.akt === "blasen") {
    liste.push(...NEGMUND);
    if ((wahl?.tiefe ?? 0) > 0) liste.push("no penis outside her mouth");
  }
  if (a?.loch === "a" && a.werkzeug !== "toy" && !t) liste.push(...NEGANAL);
  if (a?.loch === "r" && a.werkzeug === "finger") liste.push(...NEGPO);
  if (a?.werkzeug === "toy") {
    const tief = wahl?.tiefe ?? 0;
    const stufe = tiefenFuer(wahl?.akt, wahl?.toy)[tief]?.id;
    const sitzt = tief > 0 && !["anreiben", "eingang", "klit"].includes(stufe);
    liste.push(...NEGTOY.filter((n) => sitzt || !n.includes("held in the hand")));
    if (allein(wahl)) liste.push(...NEGTOYALLEIN);
    if (!t || /dildo/i.test(t.id)) liste.push(...NEGDILDO);
    if (t && /vib/i.test(t.id)) liste.push("no vibrator hanging in the air", "no gap between vibrator and body");
    if (t && /gurt|strap/i.test(t.id)) liste.push(...NEGSTRAP);
    if (t && kettenToy(t)) liste.push(...NEGKETTE);
    if (t && /plug/i.test(t.id)) liste.push(...NEGPLUG);
  }
  if (wahl?.ausdruck) liste.push(...NEGAUSDRUCK.filter((n) => !(n.includes("no smiling") && /laugh/i.test(h?.text || ""))));
  if (wahl?.squirt) liste.push(...NEGSQUIRT);
  if (!allein(wahl) && wahl?.sperma) liste.push(...NEGSPERMA);
  liste.push(...NEGACHSE, ...NEGARM, ...ART_NEG, ...ACHSE_NEG);
  if (!istEdge(camId(wahl))) liste.push(...ANSCHNITT_NEG);
  return schneideListe([...new Set(liste)], NEG_MAX).join(", ");
};

const SPUREN = [
  ["allein", /exactly one woman, no man/i],
  ["zunge", /\btongue\b/i],
  ["toy", /\btoy\b|\bplug\b|\bchain\b|\bdildo\b/i],
  ["finger", /\bfingers?\b/i],
  ["mund", /\bmouth\b|\blips\b/i],
  ["penis", /\bpenis\b|\bshaft\b|\bglans\b/i],
];

export const pruefe = (wahl, prompt, negativ) => {
  const ergaenzt = [];
  let text = String(prompt || "").trim();
  let neg = String(negativ || "").trim();
  const a = AKTE.find((x) => x.id === wahl?.akt);
  const lochR = a?.loch === "r";
  const prost = a?.id === "prostata_fingern" || a?.id === "prostata_blasen";
  const korr = [];
  const spur = SPUREN.find(([, re]) => re.test(text))?.[0] || null;
  if (allein(wahl) && spur && ["penis", "mund", "finger"].includes(spur) && !/no man/i.test(text)) {
    korr.push("exactly one woman, no man");
    ergaenzt.push("Personenzahl ergänzt");
  }
  if (lochR && !/buttocks slightly apart/i.test(text)) {
    korr.push(prost ? PROST_ANKER_FRAME : a.id === "rimming_hand" ? RIM_HAND_ANKER : RIM_ANKER);
    ergaenzt.push("Bildflächen-Anker ergänzt");
  }
  const tiefen = a?.tiefe ? tiefenFuer(wahl?.akt, wahl?.toy) : [];
  const stufe = tiefen[wahl?.tiefe ?? 0];
  let erwartet = "";
  if (stufe) {
    if (a.id === "prostata_fingern" || a.id === "prostata_blasen") erwartet = PROST_ANKER[wahl?.tiefe ?? 0] || stufe.text;
    else if (a.id === "pegging") erwartet = PO_STRAP_ANKER[wahl?.tiefe ?? 0] || stufe.text;
    else if (a.werkzeug === "penis") erwartet = (a.loch === "a" ? ANAL_ANKER : TIEFE_ANKER)[wahl?.tiefe ?? 0] || stufe.text;
    else if (a.werkzeug === "toy" && a.loch === "r") erwartet = PO_DILDO_ANKER[wahl?.tiefe ?? 0] || stufe.text;
    else if (a.werkzeug === "finger" && a.loch === "r") erwartet = PO_ANKER[wahl?.tiefe ?? 0] || stufe.text;
    else erwartet = stufe.text;
  }
  if (erwartet && !text.includes(erwartet)) {
    korr.push(erwartet);
    ergaenzt.push("Tiefe ergänzt");
  }
  if (prost) {
    if (!/curled|come-here/i.test(text)) {
      korr.push("her fingers curled forward toward his belly, palm toward his belly, slow come-here motion");
      ergaenzt.push("Prostata-Richtung ergänzt");
    }
    if (!/prostate/i.test(text)) {
      korr.push("the fingertips against his prostate");
      ergaenzt.push("Prostata ergänzt");
    }
    if (!/shaft|glans/i.test(text)) {
      korr.push("his shaft hanging heavy in frame, pre-cum at the glans");
      ergaenzt.push("Glied im Bild ergänzt");
    }
    if (wahl?.akt === "prostata_blasen" && !/mouth/i.test(text)) {
      korr.push("her mouth on his shaft at the same time");
      ergaenzt.push("Mund ergänzt");
    }
  }
  if (a?.werkzeug === "penis" && a.tiefe && (wahl?.tiefe ?? 1) > 0) {
    const loch = a.loch === "a" ? "anus" : "vagina";
    if (!new RegExp(`inside her ${loch}`).test(text)) {
      korr.push(`his penis is inside her ${loch}, not in front of her`);
      ergaenzt.push("Eindringen ergänzt");
    }
    if (!/pelvis|hips in line/i.test(text)) {
      korr.push("his pelvis square behind the shaft, hips in line");
      ergaenzt.push("Becken ergänzt");
    }
  }
  if (wahl?.akt === "rimming_hand") {
    if (!/fist|strokes|stroking/i.test(text)) {
      korr.push("her fist closed around his shaft beside her face");
      ergaenzt.push("Hand am Schaft ergänzt");
    }
    if (!/tongue/i.test(text)) {
      korr.push("her tongue flat on his anus");
      ergaenzt.push("Zunge am After ergänzt");
    }
  }
  if (korr.length) {
    const teile = text.split(", ");
    teile.splice(Math.min(3, teile.length), 0, ...korr);
    text = teile.join(", ");
  }
  if (!allein(wahl) && wahl?.akt !== "gurt") {
    if (!/exactly one man and one woman/i.test(text)) {
      text = `${text}, exactly one man and one woman, the man appears once`;
      ergaenzt.push("Personenzahl ergänzt");
    }
    if (!/no second man/i.test(neg)) {
      neg = [neg, ...NEGEINZEL].filter(Boolean).join(", ");
      ergaenzt.push("Doppelungs-Negative ergänzt");
    }
  }
  if (lochR && !/no closed buttocks/i.test(neg)) {
    neg = [neg, ...(a?.id === "ass_lecken" ? NEGASS : NEGRIM)].filter(Boolean).join(", ");
    ergaenzt.push("Rimming-Negative ergänzt");
  }
  if (prost && !/no finger pointing straight in/i.test(neg)) {
    neg = [neg, ...NEGPROST].filter(Boolean).join(", ");
    ergaenzt.push("Prostata-Negative ergänzt");
  }
  if (wahl?.akt === "toy_a" || wahl?.akt === "toy_v") {
    const t = toyVon(wahl?.toy);
    if (t && kettenToy(t) && !/no chain lying on her back/i.test(neg)) {
      neg = [neg, ...NEGKETTE].filter(Boolean).join(", ");
      ergaenzt.push("Ketten-Negative ergänzt");
    }
  }
  if (allein(wahl) && !/no man/i.test(neg)) {
    neg = [neg, ...NEGALLEIN].filter(Boolean).join(", ");
    ergaenzt.push("Allein-Negative ergänzt");
  }
  if (!/no pubic hair/i.test(neg)) {
    neg = [neg, ...(allein(wahl) ? NEGHAAR_ALLEIN : NEGHAAR)].filter(Boolean).join(", ");
    ergaenzt.push("Schamhaar-Negative ergänzt");
  }
  if (handZahl(text, "sie") > 2) ergaenzt.push("zu viele Hände bei ihr");
  if (!allein(wahl) && handZahl(text, "er") > 2) ergaenzt.push("zu viele Hände bei ihm");
  if (!neg) {
    neg = buildNeg(wahl);
    ergaenzt.push("Negativ gestellt");
  }
  const zuLang = text.length > GRENZE;
  text = schneide(text, GRENZE);
  neg = schneideListe(neg.split(", "), NEG_MAX).join(", ");
  const hinweis = zuLang ? "Der Prompt war zu lang und wurde an der letzten Satzgrenze gekürzt." : undefined;
  return { prompt: text, negative: neg, ergaenzt, hinweis };
};

export const prueferFuer = pruefe;

// Alles in einem: erst pruefen, dann bauen. Bei Fehlern bleibt der Prompt leer.
export const baueAlles = (wahl) => {
  const fehler = pruefeWahl(wahl);
  if (fehler.length) return { prompt: "", negative: "", fehler, ergaenzt: [], hinweis: undefined, wahl };
  const roh = buildPrompt(wahl);
  const neg = buildNeg(wahl);
  const geprueft = pruefe(wahl, roh, neg);
  return { ...geprueft, fehler: [], wahl };
};

// ---------------------------------------------------------------- Stellungen
// Hashtags in Gruppen. Jede Stellung traegt ihre Handlungen und ihre Orte selbst.

// Missionar und vorn liegend
ST("missionar", "p_missionar", "#Missionar", ["vaginal", "anal"], "liegt_zwischen", "liegt", [...LIEGEN, "auto", "badewanne"], "pflicht", ["v_steh", "v_schraeg"], "her hands hold her own breasts, her eyes down into the lens, his chest close over hers");
ST("missionar", "p_missionar_beine", "#Missionar, Beine hoch", ["vaginal", "anal"], "kniet", "liegt", LIEGEN, "pflicht", ["v_schraeg", "s_steh"], "her ankles on his shoulders, his hands on her calves, her hands on his forearms, eyes in the lens");
ST("missionar", "p_seitlich", "#Seitlich", ["vaginal", "anal"], "kniet_daneben", "liegt", LIEGEN, "nein", ["s_steh", "nah"], "her top knee drawn up, his hand flat on her thigh");
ST("missionar", "p_schraeg", "#Schräg von vorn", ["vaginal", "anal"], "kniet_zwischen", "liegt", LIEGEN, "frei", ["v_schraeg", "s_steh"], "her torso lifted on her elbows, hair falling forward, his hands on her hips");
ST("missionar", "p_vorn", "#Von vorn, du oben", ["vaginal", "anal"], "liegt_ueber", "liegt", LIEGEN, "pflicht", ["v_steh", "v_schraeg"], "her body filling the frame, his head cut at the bottom edge, her face in the lens, one hand on his cheek");
ST("missionar", "p_ueber_schulter", "#Über die Schulter", ["vaginal", "anal"], "kniet_davor", "liegt", LIEGEN, "pflicht", ["v_oben", "v_schraeg"], "his back and arm in the foreground, her legs up, his hand flat on her vulva, facing him");
ST("missionar", "p_detail_ein", "#Nur die Eichel", ["vaginal", "anal"], "kniet_davor", "liegt", LIEGEN, "nein", ["nah", "zw_beine"], "only the glans at the entrance, her fingers spreading her own lips around it");
ST("missionar", "p_detail_ganz", "#Anschlag, Detail", ["vaginal", "anal"], "liegt_zwischen", "liegt", LIEGEN, "nein", ["nah", "zw_beine"], "base at the entrance, no shaft visible, her fingers spreading herself open, scrotum below");

// Hinter ihr
ST("doggy", "p_doggy", "#Doggy", ["vaginal", "anal", "fingern_v", "fingern_a"], "kniet_hinter", "vier", KNIE, "pflicht", ["h_steh", "s_steh"], "her back arched low, one hand reaching back spreading her own buttock, her face turned over her shoulder into the lens");
ST("doggy", "p_doggy_stehend", "#Doggy stehend", ["vaginal", "anal"], "steht_vorn", "steht_vorn", STEH, "frei", ["h_steh", "s_steh"], "both upright, her palms on her own thighs, her face turned back over her shoulder");
ST("doggy", "p_doggy_bein", "#Ein Bein hoch", ["vaginal", "anal"], "steht_vorn", "steht_vorn", STEH, "frei", ["s_steh", "v_schraeg"], "she stands bent forward away from him, one foot raised, her hand spreading her own buttock, face over her shoulder");
ST("doggy", "p_wand", "#An der Wand", ["vaginal", "anal"], "steht_vorn", "steht_vorn", ["wand", "dusche", "wald"], "frei", ["s_steh", "nah"], "she stands with her palms flat on the wall, his hips against her");

// Loeffelchen
ST("loeffel", "p_loeffel", "#Löffelchen", ["vaginal", "anal", "fingern_v"], "liegt", "liegt", [...LIEGEN, "auto"], "frei", ["v_oben", "s_steh"], "both on their side, his chest at her back, his hand flat on her buttock, her top leg raised and held");

// Sie reitet
ST("reiten", "p_reiten", "#Sie reitet", ["vaginal", "anal"], "liegt_beine", "sitzt_auf", [...LIEGEN, "auto"], "pflicht", ["koerper", "v_steh"], "she rides him facing him, her hands flat on his chest, her breasts hanging, her eyes down into the lens");
ST("reiten", "p_reiten_rev", "#Reverse Cowgirl", ["vaginal", "anal"], "liegt_beine", "sitzt_auf", [...LIEGEN, "auto"], "frei", ["koerper", "h_tief"], "she rides him with her back to him, her spine long, one hand spreading her own buttock, one on his thigh, her head turned so her profile shows");
ST("reiten", "p_reiten_finger", "#Reverse, Finger im Po", "anal", "liegt_beine", "sitzt_auf", [...LIEGEN, "auto"], "frei", ["s_steh", "nah"], "she sits backwards on him, her hands on his thighs, his index finger in her anus, her face over her shoulder");
ST("reiten", "p_reiten_offen", "#Reverse, Arsch offen", "anal", "liegt_beine", "sitzt_auf", LIEGEN, "frei", ["h_steh", "h_tief"], "she sits backwards on him, both his hands spreading her buttocks, her anus open above the base");
ST("reiten", "p_reiten_plug", "#Reverse mit Plug", ["anal", "vaginal"], "liegt_beine", "sitzt_auf", LIEGEN, "frei", ["v_schraeg", "s_steh"], "she sits backwards on him, a jewelled plug in her anus, her hands on his chest");

// Kante und getragen
ST("kante", "p_kante", "#Über die Kante", ["vaginal", "anal"], "kniet_davor", "sitzt_kante", KANTE, "nein", ["v_schraeg", "s_steh"], "she sits at the edge facing him, one leg raised and held by his arm, leaning back on one hand");
ST("getragen", "p_getragen", "#Ich hebe sie hoch", ["vaginal", "anal"], "steht", "steht_vor", STEH, "pflicht", ["v_steh", "v_schraeg"], "he holds her up, his hands under her thighs, her legs around his hips, her hand flat on her own vulva, tongue out");

// Creampie
ST("creampie", "p_cp_pov", "#Creampie, POV", "creampie", "kniet_daneben", "liegt", [...LIEGEN, "auto", "badewanne"], "nein", ["koerper", "nah"], "his shaft with cum on it at her vulva, thick strings running onto the shaft");
ST("creampie", "p_cp_breit", "#Creampie, Beine breit", "creampie", "kniet_daneben", "liegt", LIEGEN, "frei", ["fuss", "v_schraeg"], "she lies with legs wide up, vulva gaping, cum inside and running out");
ST("creampie", "p_cp_hinten", "#Creampie, Doggy", "creampie", "kniet_hinter", "liegt_bauch", KNIE, "frei", ["h_steh", "schulter"], "she kneels bent forward, her hands spreading her buttocks, a long cum string running down");
ST("creampie", "p_cp_offen", "#Creampie, sie hält die Beine", "creampie", "kniet_daneben", "liegt", LIEGEN, "frei", ["fuss", "v_schraeg"], "she holds her own legs up by the calves, vulva gaping, thick white cum running out");
ST("creampie", "p_cp_ruhe", "#Creampie, danach", "creampie", "liegt_zwischen", "liegt", LIEGEN, "frei", ["fuss", "v_schraeg"], "legs wide, cum running, his soft shaft below, his head on her breast, mouth open");
ST("creampie", "p_cp_hals", "#Creampie, Kuss am Hals", "creampie", "liegt_zwischen", "liegt", LIEGEN, "pflicht", ["v_steh", "v_schraeg"], "legs wide, cum inside and running to the sheet, he kisses her neck, his arm under her thigh");
ST("creampie", "p_cp_schenkel", "#Creampie, Kuss am Schenkel", "creampie", "liegt_zwischen", "liegt", LIEGEN, "pflicht", ["v_steh", "v_schraeg"], "he lies between her legs, head on her thigh, mouth on the inner side, cum on her open vulva");
ST("creampie", "p_cp_seitlich", "#Creampie seitlich", "creampie", "kniet_daneben", "liegt", LIEGEN, "nein", ["s_steh", "nah"], "side view, vulva open, cum strings running down, her hand on her thigh");

// Sperma
ST("sperma", "p_sp_mund", "#Du spritzt in ihren Mund", "sperma_mund", "steht", "kniet_davor", STEH, "pflicht", ["v_schraeg", "v_steh"], "her mouth open, tongue out flat, his glans on it, cum pooled, strings to her chin");
ST("sperma", "p_sp_bauch", "#Du spritzt auf ihren Bauch", "sperma_bauch", "liegt", "sitzt_auf", [...LIEGEN, "auto"], "pflicht", ["v_schraeg", "v_steh"], "she sits over his lap, her fist under the glans, cum spattered on his belly");
ST("sperma", "p_sp_brust", "#Du spritzt auf ihre Brust", "sperma_brust", "liegt", "kniet_daneben", LIEGEN, "frei", ["fuss", "v_schraeg"], "she lies back, cum on both breasts, her fist holding the shaft upright, tongue between the lips");
ST("sperma", "p_sp_brust_zunge", "#Brust, Zunge raus", "sperma_brust", "sitzt", "kniet_davor", KANTE, "pflicht", ["v_schraeg", "v_steh"], "cum on breasts and shoulders, tongue out with a drop on it, glans at her tongue");
ST("sperma", "p_sp_gesicht", "#Du spritzt ihr ins Gesicht", "sperma_gesicht", "sitzt", "kniet_davor", KANTE, "pflicht", ["v_schraeg", "v_steh"], "cum on forehead, cheek and nose bridge, one drop on the closed lid, a string from her chin");
ST("sperma", "p_sp_gesicht_oben", "#Gesicht, von oben", "sperma_gesicht", "liegt_ueber", "liegt", LIEGEN, "frei", ["v_oben", "v_steh"], "she lies back, her face turned up, cum across it, one eye squeezed, tongue out");

// 69
ST("sechzig", "p_sn_sie_oben", "#69, sie oben", "neunundsechzig", "liegt", "liegt_ueber", [...LIEGEN, "auto"], "frei", ["s_steh", "v_schraeg"], "his mouth at her vulva, her mouth at his shaft, her hips toward his face");
ST("sechzig", "p_sn_er_oben", "#69, ich oben", "neunundsechzig", "liegt_ueber", "liegt", [...LIEGEN, "auto", "wand", "dusche", "treppe", "whirlpool", "badewanne"], "frei", ["s_steh", "v_schraeg"], "his tongue at her clitoris, she lifts her head to his shaft");

// Ich lecke sie
ST("lecken", "p_leck_liegend", "#Ich lecke sie", ["lecken", "lecken_fingern"], "kniet_daneben", "liegt", LIEGEN, "nein", ["s_steh", "nah"], "his face in profile between her thighs, long tongue on her vulva");
ST("lecken", "p_leck_klit", "#Zunge an der Klitoris", ["lecken", "lecken_fingern"], "kniet_davor", "liegt", [...LIEGEN, "auto", "badewanne"], "nein", ["nah", "v_schraeg"], "his mouth on her clitoris, her fingers spreading her lips");
ST("lecken", "p_leck_stehend", "#Sie steht, ich knie", "lecken", "kniet_davor", "steht_vor", STEH, "pflicht", ["s_steh", "v_steh"], "she stands with her hands braced in front of her, legs apart, looking down at him");
ST("lecken", "p_leck_kante", "#Sie sitzt auf der Kante", ["lecken", "lecken_fingern"], "kniet_davor", "sitzt_kante", KANTE, "pflicht", ["v_steh", "v_schraeg"], "she sits back with both legs raised over the edge, tongue on her vulva, eyes in the lens");
ST("lecken", "p_leck_pov", "#POV, ich lecke", "lecken", "liegt", "sitzt_auf", LIEGEN, "frei", ["koerper", "v_oben"], "his tongue on her vulva, her thighs around his head, her hand in his hair");
ST("lecken", "p_leck_beine_hoch", "#Beine hoch, ich lecke", "lecken", "kniet_daneben", "liegt", LIEGEN, "frei", ["fuss", "v_schraeg"], "both legs straight up, his head between her thighs, her hands holding her own knees");
ST("lecken", "p_leck_kopf_ueber", "#Kopf über, ich lecke", "lecken", "liegt_ueber", "liegt", LIEGEN, "pflicht", ["v_oben", "v_schraeg"], "he lies over her from above, tongue on her vulva, her face upside down below");
ST("lecken", "p_leck_sitzt", "#Sie sitzt auf meinem Gesicht", "lecken", "liegt", "sitzt_auf", LIEGEN, "pflicht", ["v_oben", "v_schraeg"], "she sits on his face facing his feet, his tongue up into her vulva, her hands on his chest");
ST("lecken", "p_leck_sitzt_rev", "#Sie sitzt rückwärts auf meinem Gesicht", "lecken", "liegt", "sitzt_auf", LIEGEN, "nein", ["fuss"], "she sits on his face with her back to him, her spine long, his tongue from behind");
ST("lecken", "p_leck_hockt", "#Sie hockt über meinem Gesicht", "lecken", "liegt", "hockt_ueber", LIEGEN, "pflicht", ["v_steh", "v_schraeg"], "she squats upright over his face, her hands braced on his thighs, mouth wide, eyes in the lens");
ST("lecken", "p_leck_steht_ueber", "#Sie steht über mir", ["lecken", "lecken_fingern"], "liegt", "steht_ueber", LIEGEN, "pflicht", ["v_schraeg", "s_steh"], "she stands over him, her hand on his head, tongue at her vulva");
ST("lecken", "p_leck_detail", "#Zunge am Kitzler, nah", "lecken", "kniet_daneben", "liegt", LIEGEN, "nein", ["nah", "s_steh"], "her leg over his head, tongue tip at her clitoris, nose at her mound");
ST("lecken", "p_leck_wand", "#Sie lehnt an der Wand, ich knie", "lecken", "kniet_davor", "steht_vor", ["wand", "dusche", "wald"], "frei", ["s_steh", "v_schraeg"], "she leans back against the wall with one foot on his shoulder, his tongue on her vulva, eyes down at him");
ST("lecken", "p_lf_hock", "#Sie hockt, Finger drin", "lecken_fingern", "liegt", "hockt_ueber", LIEGEN, "nein", ["s_steh", "nah"], "his tongue on her clitoris, index finger inside her, her hands on his head");
ST("lecken", "p_lf_becken", "#Sie steht über mir, Finger drin", "lecken_fingern", "liegt", "steht_ueber", LIEGEN, "pflicht", ["s_steh", "v_oben"], "she stands over him, one leg straight, his tongue and finger on her, hand braced behind her");

// Ich finger sie
ST("fingern", "p_fv_blick", "#Finger, ich schaue ihr zu", "fingern_v", "kniet_daneben", "liegt", LIEGEN, "frei", ["fuss", "v_schraeg"], "two fingers spread inside her, thumb on her clitoris, his eyes on her face");
ST("fingern", "p_fv_seitlich", "#Finger seitlich an der Kante", "fingern_v", "kniet_daneben", "sitzt_kante", KANTE, "frei", ["s_steh", "v_schraeg"], "she leans back, legs up, his fingers spread at her vulva, her hand on her knee");
ST("fingern", "p_fv_loeffel", "#Finger von hinten", "fingern_v", "liegt", "liegt", LIEGEN, "nein", ["v_oben", "s_steh"], "he lies behind her, his hand from above between her legs, two fingers spread, her leg raised");
ST("fingern", "p_fv_oben", "#Finger von oben", "fingern_v", "kniet_davor", "liegt", [...LIEGEN, "bettkante", "badewanne"], "nein", ["v_oben", "zw_beine"], "his hand from above, two fingers spread at her labia and inside, thumb on the clitoris");
ST("fingern", "p_fv_ueber", "#Ich beuge mich über sie", "fingern_v", "kniet_davor", "liegt", LIEGEN, "pflicht", ["v_schraeg", "v_steh"], "he bends over her, hand from above, his face over hers");
ST("fingern", "p_fa_poloch", "#Finger in ihren Po", "fingern_a", "kniet_daneben", "liegt_bauch", LIEGEN, "nein", ["fuss", "h_tief"], "her hips rolled up, his index finger in her anus, his other hand flat on her belly");

// Sie bläst und wichst
ST("blasen", "p_bj_seitlich", "#Blowjob, sie liegt neben mir", "blasen", "liegt", "kniet_daneben", LIEGEN, "frei", ["s_steh", "s_knie"], "head tipped up, lips behind the corona, eyes up at him");
ST("blasen", "p_bj_ueber", "#Blowjob, sie über mir", "blasen", "liegt", "liegt_ueber", LIEGEN, "frei", ["v_oben", "v_schraeg"], "she lies across his hip, head over his lap, shaft half in her mouth, hand at the base");
ST("blasen", "p_bj_detail", "#Zunge am Schaft, nah", "blasen", "steht", "kniet_davor", STEH, "nein", ["nah"], "tongue flat under the glans, glans resting on it, saliva on the shaft");
ST("blasen", "p_bj_tief", "#Blowjob tief", "blasen", "steht", "kniet_davor", STEH, "frei", ["s_steh", "s_knie"], "shaft deep in her mouth, nose at his pubic bone, saliva running");
ST("blasen", "p_bj_tief_blick", "#Blowjob tief, Blick in die Linse", "blasen", "steht", "kniet_davor", STEH, "pflicht", ["v_schraeg", "v_steh"], "shaft to the base, nose against him, eyes up, saliva dripping");
ST("blasen", "p_bj_stehend", "#Sie kniet vor mir", "blasen", "steht", "kniet_davor", STEH, "frei", ["s_steh", "s_knie"], "he stands upright, she kneels in front of him, breasts against his thigh");
ST("blasen", "p_bj_sitzt", "#Ich sitze, sie kniet", "blasen", "sitzt", "kniet_davor", KANTE, "pflicht", ["v_steh", "v_schraeg"], "he sits back, she kneels between his knees, eyes up into the lens");
ST("blasen", "p_bj_pov_knie", "#POV, sie kniet vor mir", "blasen", "steht", "kniet_davor", STEH, "pflicht", ["koerper"], "she kneels in front of him, her face close over his lap, eyes up into the lens");
ST("blasen", "p_bj_pov_lieg", "#POV, sie über mir", "blasen", "liegt", "liegt_ueber", [...LIEGEN, "auto"], "pflicht", ["koerper"], "he lies on his back, she leans over his lap from above, her face over the shaft, eyes up");
ST("blasen", "p_bj_perineum", "#Blowjob, Finger am Damm", "blasen", "liegt", "kniet_daneben", LIEGEN, "nein", ["v_oben", "nah"], "her index finger at his perineum, his scrotum between shaft and finger");
ST("blasen", "p_bj_whirlpool", "#Blowjob im Whirlpool", "blasen", "sitzt", "kniet_davor", ["whirlpool"], "frei", ["s_steh", "v_schraeg"], "he sits at the edge, she kneels in the water, tongue up his shaft, wet skin");
ST("blasen", "p_hod_knie", "#Sie leckt meine Eier", "hoden_lecken", "steht", "kniet_davor", STEH, "frei", ["s_knie", "v_knie"], "her tongue under his scrotum, one ball drawn into her mouth, his shaft resting on her nose");
ST("blasen", "p_hod_lieg", "#Eier lecken, ich liege", "hoden_lecken", "liegt", "kniet_daneben", LIEGEN, "frei", ["fuss", "v_oben"], "her mouth on his scrotum from below, tongue flat, his shaft lying on her cheek");

// Handjob
ST("handjob", "p_hj_steht", "#Handjob, sie steht neben mir", "handjob", "steht", "steht_daneben", STEH, "frei", ["s_steh", "v_schraeg"], "her fist closed low on the shaft, glans free above her fingers, thumb up");
ST("handjob", "p_hj_sitzt", "#Handjob, sie kniet vor mir", "handjob", "sitzt", "kniet_davor", KANTE, "pflicht", ["v_schraeg", "v_steh"], "her fist just under the glans, looking down at it, eyes then up into the lens");
ST("handjob", "p_hj_lieg", "#Handjob, ich liege", "handjob", "liegt", "kniet_daneben", [...LIEGEN, "badewanne"], "frei", ["s_steh", "v_oben"], "her fist around the shaft, her other hand flat on his belly");
ST("handjob", "p_hj_pov", "#POV, Handjob", "handjob", "liegt", "kniet_daneben", [...LIEGEN, "auto"], "pflicht", ["koerper"], "she works his shaft in the foreground, her face just beyond, eyes up into the lens");

// Prostata und Po
ST("prostata", "p_prost_tisch", "#Ich lehne am Tisch, sie fingert", ["prostata_fingern", "po_fingern"], "steht_vorn", "kniet_hinter", ["tisch", "bettkante"], "frei", ["h_tief", "s_steh"], "he braces his forearms on the surface, hips pushed back, her free hand reaches under and strokes his hanging shaft");
ST("prostata", "p_prost_vier", "#Auf allen vieren, sie fingert", ["prostata_fingern", "po_fingern", "dildo_po"], "vier", "kniet_hinter", KNIE, "frei", ["h_tief", "s_steh"], "his head down on his forearms, her free hand under him on his shaft, slow strokes");
ST("prostata", "p_prost_ruecken", "#Rückenlage, Beine hoch, sie fingert", ["prostata_fingern", "po_fingern", "dildo_po_wichsen"], "liegt_beine", "kniet_zwischen", LIEGEN, "frei", ["v_knie", "koerper"], "his knees drawn up and open, her fingers in from below, his shaft lying over his belly");
ST("prostata", "p_prost_sitz", "#Ich sitze vornüber, sie fingert", ["prostata_fingern", "po_fingern"], "sitzt_vorn", "kniet_davor", KANTE, "frei", ["v_knie", "s_steh"], "he leans back on his elbows, knees apart, her hand reaching under between his legs, his shaft over her wrist");
ST("prostata", "p_prost_stand", "#Ich stehe, sie fingert von hinten", ["prostata_fingern", "po_fingern"], "steht", "kniet_daneben", STEH, "frei", ["s_steh", "nah"], "he stands with one foot raised, her hand from behind between his legs, his shaft in her other hand");
ST("prostata", "p_pb_seitlich", "#Sie bläst, Finger am Po", ["prostata_blasen", "dildo_po_blasen"], "steht_vorn", "kniet_hinter", ["tisch", "bettkante", "dusche", "wald", "wand"], "frei", ["s_steh", "s_knie"], "her mouth on his shaft from behind between his thighs, her fingers working his anus, saliva running");
ST("prostata", "p_pb_vier", "#Sie bläst von hinten, Po offen", ["prostata_blasen", "dildo_po_blasen"], "vier", "kniet_hinter", KNIE, "frei", ["h_tief", "s_knie"], "he is on all fours, her mouth under him on his shaft, her fingers at his anus");
ST("prostata", "p_pb_pov", "#POV, sie bläst und fingert", ["prostata_blasen", "dildo_po_blasen"], "liegt_beine", "kniet_zwischen", LIEGEN, "pflicht", ["koerper"], "she kneels between his raised thighs, her mouth on his shaft in the foreground, her fingers at his anus beyond");

// Rimming und Dildo hinten
ST("rimming", "p_rim_stand", "#Ich beuge mich vor, sie rimmt", ["rimming", "rimming_hand", "rimming_blasen", "ass_lecken"], "steht_vorn", "kniet_hinter", STEH, "frei", ["s_steh", "v_knie"], "she kneels behind him, his hands braced on his knees, legs apart, her face turned up at his anus");
ST("rimming", "p_rim_wand", "#Ich lehne an der Wand, sie rimmt", ["rimming", "rimming_hand", "rimming_blasen", "ass_lecken"], "lehnt", "kniet_hinter", ["wand", "dusche", "wald"], "frei", ["s_steh", "v_knie"], "she kneels behind him, both palms against the wall, hips pushed back, her face turned up at his anus");
ST("rimming", "p_rim_bett", "#Ich stütze mich auf, sie rimmt", ["rimming", "rimming_hand", "rimming_blasen", "ass_lecken"], "kniet_vorn", "kniet_hinter", KNIE, "frei", ["h_tief", "s_knie"], "she kneels behind him, he on his elbows, back low, her face turned up at his anus");
ST("rimming", "p_rim_ruecken", "#Rückenlage, Beine hoch, sie rimmt", ["rimming", "rimming_hand", "rimming_blasen", "ass_lecken"], "liegt_beine", "kniet_zwischen", LIEGEN, "frei", ["v_oben", "v_knie"], "she kneels between his legs, his legs raised and spread, buttocks lifted, her face turned up at his anus");
ST("rimming", "p_rim_bauch", "#Bauchlage, sie rimmt", ["rimming", "rimming_hand", "rimming_blasen", "ass_lecken"], "liegt_bauch", "kniet_zwischen", [...LIEGEN, "auto", "badewanne"], "frei", ["h_tief", "nah"], "she kneels between his legs, he lies on his stomach, hips on a pillow, her face turned up at his anus");
ST("rimming", "p_rim_sitz", "#Ich sitze vornüber, sie rimmt", ["rimming", "rimming_hand", "rimming_blasen", "ass_lecken"], "sitzt_vorn", "kniet_davor", KANTE, "frei", ["v_knie", "s_steh"], "she kneels in front of him, he sits low over his knees, her face turned up at his anus");
ST("rimming", "p_rim_hockt", "#Sie liegt, ich hocke über ihr", ["rimming", "rimming_hand"], "hockt", "liegt", LIEGEN, "frei", ["v_oben", "s_steh"], "she lies on her back, head tipped back, he crouches over her face, knees wide");
ST("rimming", "p_rim_pov", "#POV, sie rimmt", ["rimming", "rimming_hand", "rimming_blasen"], "liegt", "kniet_zwischen", LIEGEN, "frei", ["koerper"], "she kneels between his legs, her face between his thighs, he looks down over his own body");
ST("rimming", "p_rim_selbst", "#Sie rimmt, ich wichse", "rimming_selbst", "steht_vorn", "kniet_hinter", STEH, "frei", ["s_steh", "v_knie"], "her tongue at his anus, his own fist on his shaft in front of her face");
ST("rimming", "p_dp_tisch", "#Dildo im Po, ich lehne", "dildo_po", "steht_vorn", "kniet_hinter", ["tisch", "bettkante"], "frei", ["s_steh", "h_tief"], "the glass dildo in his anus, her hand on the base, her other hand spreading his buttock");
ST("rimming", "p_dp_steht", "#Dildo im Po, sie steht neben mir", "dildo_po", "steht_vorn", "steht_daneben", STEH, "frei", ["s_steh", "v_schraeg"], "she stands beside his hip, the dildo in his anus, her arm across his back");
ST("rimming", "p_dp_vier", "#Dildo im Po, auf allen vieren", "dildo_po", "vier", "kniet_hinter", KNIE, "frei", ["h_steh", "h_tief"], "on all fours, the dildo in his anus, her fist on the base");
ST("rimming", "p_dpw_tisch", "#Dildo und Handjob am Tisch", "dildo_po_wichsen", "steht_vorn", "kniet_hinter", ["tisch", "bettkante"], "frei", ["s_steh", "v_knie"], "the dildo in his anus, her other fist on his shaft, both hands working");
ST("rimming", "p_dpw_ruecken", "#Dildo und Handjob, Rückenlage", "dildo_po_wichsen", "liegt_beine", "kniet_zwischen", LIEGEN, "frei", ["v_oben", "koerper"], "the dildo seated in his anus, her fist stroking his shaft over his belly");
ST("rimming", "p_dpb_tisch", "#Dildo drin, sie bläst am Tisch", "dildo_po_blasen", "steht_vorn", "kniet_hinter", ["tisch", "bettkante"], "frei", ["s_steh", "v_knie"], "the dildo stays in his anus, her mouth on his shaft from behind, ass to mouth");
ST("rimming", "p_dpb_ruecken", "#Dildo drin, sie bläst von oben", "dildo_po_blasen", "liegt_beine", "kniet_zwischen", LIEGEN, "pflicht", ["v_oben", "koerper"], "the dildo in his anus, her mouth over his glans from above, her eyes up");

// Pegging
ST("pegging", "p_peg_vier", "#Pegging, auf allen vieren", "pegging", "vier", "kniet_hinter", KNIE, "frei", ["h_steh", "h_tief"], "her harness at his buttocks, both hands on his hips, the strap-on inside him");
ST("pegging", "p_peg_tisch", "#Pegging, ich lehne", "pegging", "steht_vorn", "steht_vorn", ["tisch", "bettkante", "wand"], "frei", ["s_steh", "v_schraeg"], "he leans over the surface, she stands behind him, harness against his buttocks, her hands on his hips");
ST("pegging", "p_peg_ruecken", "#Pegging, Rückenlage", "pegging", "liegt_beine", "kniet_zwischen", LIEGEN, "frei", ["v_oben", "koerper"], "his legs raised over her arms, the harness flat against him, her hips between his thighs");

// Facesitting
ST("facesitting", "p_fs_vorn", "#Sie sitzt auf meinem Gesicht", "facesitting", "liegt", "sitzt_auf", [...LIEGEN, "auto"], "frei", ["v_oben", "fuss"], "her weight on his face, her hands behind her on his chest, her head turned down over her shoulder");
ST("facesitting", "p_fs_rev", "#Sie sitzt rückwärts auf meinem Gesicht", "facesitting", "liegt", "sitzt_auf", LIEGEN, "frei", ["fuss", "v_schraeg"], "she sits with her back to him, her spine long, his hands on her buttocks");
ST("facesitting", "p_fs_hockt", "#Sie hockt über meinem Gesicht", "facesitting", "liegt", "hockt_ueber", LIEGEN, "pflicht", ["v_steh", "v_schraeg"], "she squats over his mouth, hands braced on his chest, eyes down into the lens");
ST("facesitting", "p_fs_hand", "#Sie reitet mein Gesicht und wichst", "facesitting_hand", "liegt", "sitzt_auf", LIEGEN, "frei", ["v_oben", "koerper"], "she sits on his face and strokes his shaft at once, her wrist working, her head tipped back");

// Sie alleine
ST("allein", "p_se_offen", "#Sie spreizt sich", "selbst", "liegt", "liegt", [...LIEGEN, "auto", "badewanne"], "nein", ["fuss", "zw_beine"], "both hands between her legs, two fingers spreading her labia, clitoris free, eyes closed");
ST("allein", "p_se_bein_hoch", "#Sie hat ein Bein hoch", "selbst", "liegt", "liegt", LIEGEN, "frei", ["fuss", "v_steh"], "one leg raised and bent, her hand spreading her labia, the other on her breast");
ST("allein", "p_se_stuhl", "#Sie sitzt auf der Kante", "selbst", "liegt", "sitzt_kante", KANTE, "pflicht", ["v_steh", "v_schraeg"], "both legs in the air, her hand at her vulva, looking up into the lens");
ST("allein", "p_se_hinten", "#Sie von hinten", "selbst", "vier", "vier", KNIE, "frei", ["h_steh", "nah"], "her back to the camera, two fingers in her anus, her face over her shoulder");
ST("allein", "p_se_detail", "#Detail, sie fingert", "selbst", "liegt", "liegt", LIEGEN, "nein", ["nah", "zw_beine"], "close on her hand, two fingers spreading the labia, clitoris exposed, wet");
ST("allein", "p_tv_lecken", "#Sie leckt das Toy ab", "toy_v", "liegt", "liegt", LIEGEN, "frei", ["nah", "s_steh"], "she licks the length of the dildo first, then holds the tip at her wet entrance");
ST("allein", "p_tv_clit", "#Vibrator an der Klitoris", "toy_v", "liegt", "liegt", [...LIEGEN, "auto", "badewanne"], "nein", ["s_steh", "v_schraeg"], "the vibrator on her clitoris, labia around its head, thumb at the lower end");
ST("allein", "p_tv_eingang", "#Toy am Eingang", "toy_v", "liegt", "liegt", LIEGEN, "frei", ["fuss", "zw_beine"], "the tip at her wet entrance, not in yet, her fingers spreading her lips around it");
ST("allein", "p_tv_innen", "#Toy drin", "toy_v", "liegt", "liegt", [...LIEGEN, "auto", "badewanne"], "frei", ["v_oben", "s_steh"], "the toy fully in, base outside, her vulva stretched around it");
ST("allein", "p_tv_vorn", "#Toy, Beine zur Kamera", "toy_v", "liegt", "sitzt_kante", [...LIEGEN, "bettkante", "stuhl", "tisch"], "pflicht", ["v_steh", "v_schraeg"], "legs open toward the camera, toy at her vulva, eyes up");
ST("allein", "p_tv_doppel", "#Toy vorn und Plug hinten", "toy_v", "liegt", "liegt", LIEGEN, "nein", ["fuss", "zw_beine"], "a dildo in her vulva and a jewelled plug in her anus at the same time, her hand between them");
ST("allein", "p_ta_oben", "#Plug im Po, Beine hoch", "toy_a", "liegt", "liegt", LIEGEN, "nein", ["fuss", "zw_beine"], "legs up, plug fully seated, round base outside, vulva below open");
ST("allein", "p_ta_vorn", "#Plug, Beine zur Kamera", "toy_a", "liegt", "sitzt_kante", [...LIEGEN, "bettkante", "stuhl", "tisch"], "pflicht", ["v_steh", "v_schraeg"], "she sits back on her heels, jewelled plug visible, vulva open below, looking up");
ST("allein", "p_ta_seitlich", "#Plug seitlich", "toy_a", "liegt", "liegt", LIEGEN, "frei", ["s_steh", "nah"], "she lies on her side, large plug in, her hand on her buttock");
ST("allein", "p_ta_hinten", "#Plug von hinten", "toy_a", "vier", "vier", KNIE, "nein", ["h_steh", "h_tief"], "buttocks up, glass plug in, vulva gaping below, hand flat on her back");
ST("allein", "p_ta_gape", "#Plug raus, Loch offen", "toy_a", "liegt", "liegt", LIEGEN, "nein", ["nah", "zw_beine"], "the plug pulled out, her anus gaping open, her fingers holding the rim apart");
ST("allein", "p_ta_squirt", "#Plug drin, Squirt", "toy_a", "liegt", "liegt", LIEGEN, "pflicht", ["fuss", "v_schraeg"], "plug in, squirt from her vulva onto the sheet, fluid on her thighs");
ST("allein", "p_pl_stehend", "#Plug, sie steht vornüber", "plug", "steht", "steht_vor", STEH, "frei", ["h_steh", "h_tief"], "she stands bent forward, jeans down, both hands spreading her buttocks, plug seated");
ST("allein", "p_pl_vier", "#Plug, auf allen vieren", "plug", "vier", "vier", KNIE, "frei", ["h_steh", "h_tief"], "on all fours, hands flat, buttocks up, plug seated, vulva open below");
ST("allein", "p_pl_sitz", "#Plug, sie sitzt breit", "plug", "liegt", "sitzt_kante", [...LIEGEN, "bettkante", "stuhl", "sofa", "tisch", "whirlpool"], "pflicht", ["v_steh", "s_steh"], "she sits with legs wide toward the camera, jewelled plug base, hand over her vulva");
ST("allein", "p_pr_breit", "#Sie präsentiert sich", "present", "liegt", "sitzt_kante", [...LIEGEN, "bettkante", "stuhl", "tisch"], "pflicht", ["v_steh", "zw_beine"], "she leans back with legs wide, both hands spreading her labia, clitoris free");
ST("allein", "p_pr_aufrecht", "#Sie sitzt aufrecht", "present", "liegt", "sitzt_kante", [...KANTE, "bett"], "pflicht", ["v_steh", "v_schraeg"], "she sits upright, legs together, one finger at her mouth, eyes up");
ST("allein", "p_pr_schraeg", "#Präsentieren, schräg", "present", "liegt", "sitzt_kante", [...LIEGEN, "bettkante", "stuhl"], "pflicht", ["v_schraeg", "s_steh"], "three-quarter view, legs open, her hand at her vulva, face to the lens");
ST("allein", "p_pr_seitlich", "#Präsentieren, seitlich", "present", "liegt", "sitzt_kante", [...LIEGEN, "bettkante"], "pflicht", ["s_steh", "nah"], "side view, legs open toward the camera, her hand between, face to the lens");
ST("allein", "p_gu_loeffel", "#Gurt, Löffelchen", "gurt", "liegt", "liegt", LIEGEN, "frei", ["v_schraeg", "s_steh"], "she lies behind her, harness against her pelvis, her hand on the hip");
ST("allein", "p_gu_vier", "#Gurt, von hinten", "gurt", "vier", "vier", KNIE, "nein", ["s_steh", "v_steh"], "she kneels behind her, harness at her buttocks, both hands on her hips");
ST("allein", "p_gu_sitz", "#Gurt, sie sitzt über ihr", "gurt", "liegt", "sitzt_kante", [...LIEGEN, "bettkante", "stuhl"], "pflicht", ["v_schraeg", "v_steh"], "she sits over her facing her, harness against her, looking down at her face");

// ---------------------------------------------------------------- Selbstpruefung
// Laeuft beim Laden. Was hier steht, ist eine echte Luecke.
export const PRUEFUNG = (() => {
  const fehler = [];
  const ids = new Set();
  for (const h of HALTUNGEN) {
    if (ids.has(h.id)) fehler.push(`doppelte Stellung: ${h.id}`);
    ids.add(h.id);
    if (!posturPasst(h)) fehler.push(`Paar fehlt in PAAR: ${h.id} (${h.er}/${h.sie})`);
    if (!["pflicht", "frei", "nein"].includes(h.gesicht)) fehler.push(`Gesicht ungueltig: ${h.id}`);
    if (!h.orte.length) fehler.push(`Stellung ohne Ort: ${h.id}`);
    for (const o of h.orte) if (!ORTE.some((x) => x.id === o)) fehler.push(`unbekannter Ort ${o}: ${h.id}`);
    if (!h.label.startsWith("#")) fehler.push(`Stellung ohne Hashtag: ${h.id}`);
    if (!GRUPPEN.some((g) => g.id === h.g)) fehler.push(`unbekannte Gruppe ${h.g}: ${h.id}`);
    for (const a of h.akt) {
      if (!werVon(a)) fehler.push(`unbekannte Handlung ${a} in ${h.id}`);
      const gut = GUT[a] || [];
      if (!gut.length) fehler.push(`GUT fehlt fuer ${a}`);
      if (gut.length && !h.cams.some((c) => gut.includes(c))) fehler.push(`kein Winkel aus GUT: ${h.id}/${a}`);
      for (const c of h.cams) if (gut.length && !kameraTauglich(a, c)) fehler.push(`Winkel ${c} zeigt ${a} nicht: ${h.id}`);
    }
  }
  for (const a of AKTE) {
    if (!a.wer) fehler.push(`Handlung ohne wer: ${a.id}`);
    if (!GUT[a.id]) fehler.push(`GUT fehlt: ${a.id}`);
    if (!HALTUNGEN.some((h) => h.akt.includes(a.id))) fehler.push(`Handlung ohne Stellung: ${a.id}`);
    if (a.werkzeug === "toy" && !tiefenFuer(a.id, null).length) fehler.push(`Tiefen fehlen: ${a.id}`);
  }
  for (const k of Object.keys(PAAR)) {
    if (!ER_PHRASE[k]) fehler.push(`PAAR-Schluessel ohne Phrase: ${k}`);
    if (!ER_LABEL[k]) fehler.push(`PAAR-Schluessel ohne Label: ${k}`);
    for (const s of PAAR[k]) {
      if (!SIE_PHRASE[s]) fehler.push(`PAAR-Wert ohne Phrase: ${s}`);
      if (!SIE_LABEL[s]) fehler.push(`PAAR-Wert ohne Label: ${s}`);
    }
  }
  for (const s of SPIELARTEN) {
    const liste = AKTE.filter((a) => aktPasst(a.id, s.id));
    if (!liste.length) fehler.push(`Spielart ohne Handlung: ${s.id}`);
    for (const a of liste) {
      if (!haltungenFuer(null, a.id, s.id).length) fehler.push(`Handlung ohne Stellung: ${s.id}/${a.id}`);
    }
  }
  // Jeder Ort muss fuer jede Spielart etwas anbieten, sonst steht der Ort leer.
  for (const o of ORTE) {
    for (const s of SPIELARTEN) {
      if (!positionenFuer(o.id, s.id).length) fehler.push(`Ort ohne Stellung: ${o.id}/${s.id}`);
      if (!gruppenFuer(o.id, s.id).length) fehler.push(`Ort ohne Gruppe: ${o.id}/${s.id}`);
    }
  }
  return fehler;
})();