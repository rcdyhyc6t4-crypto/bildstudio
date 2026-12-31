// src/lib/promptNeu.js
// Daten, Regeln, Prompt-Bau, Vorschau, Pruefung.
// GUT ist die Matrix: je Handlung nur Winkel, die den Kontakt wirklich zeigen,
// bester zuerst. kameraTauglich und kamerasFuer lassen nichts anderes zu.
// Bei Loch r ist er die Bildflaeche: Ankerzeile vor der Kamera.

export const GRENZE = 1000;

export const NEG_MAX = 900;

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
  { id: "allein", label: "Sie alleine" },
  { id: "bei_mir", label: "Sie bei mir" },
  { id: "bei_ihr", label: "Ich bei ihr" },
  { id: "beide", label: "Wir beide" },
];

export const spielarten = SPIELARTEN;

export const spielartenFuer = SPIELARTEN;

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

export const NEGRIM = [
  "no tongue at her own mouth",
  "no tongue on his scrotum only",
  "no short tongue",
  "no tongue in the air",
  "no gap between tongue and his anus",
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
  "no whole woman in frame",
];

export const NEGRIM_HAND = ["no fist out of frame", "no empty hand", "no fist at the base instead of the shaft", "no hand hanging loose", "no hand hiding her face", "no hand between her face and his anus", "no fist off the shaft", "no shaft out of frame"];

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

export const MOTIV_FEST = ["amateur photo, real skin with pores", "natural light, no studio look", "both shaved smooth, pubis and vulva hairless"];

export const MOTIV_ALLEIN = ["amateur photo, real skin with pores", "natural light, no studio look", "vulva hairless, no hair"];

export const MOTIV_ALLEIN_POV = MOTIV_ALLEIN;

export const ORTE = [
  { id: "bett", label: "Bett", k: ["lie", "kante", "sitz"], text: "on a bed with white sheets" },
  { id: "bettkante", label: "Bettkante", k: ["kante"], text: "over the edge of the bed, floor in front" },
  { id: "sofa", label: "Sofa", k: ["lie", "sitz", "kante"], text: "on a worn sofa" },
  { id: "boden", label: "Boden", k: ["lie", "vier"], text: "on a rug on the floor" },
  { id: "stuhl", label: "Stuhl", k: ["sitz"], text: "on a wooden chair" },
  { id: "tisch", label: "Tischkante", k: ["sitz_hoch"], text: "on the edge of a table" },
  { id: "wand", label: "Wand", k: ["steh", "wand"], text: "against a wall" },
  { id: "dusche", label: "Dusche", k: ["steh", "sitz"], text: "in a tiled shower, water running" },
  { id: "badewanne", label: "Badewanne", k: ["lie", "sitz"], text: "in an empty bathtub" },
  { id: "whirlpool", label: "Whirlpool", k: ["sitz", "kante"], text: "at the edge of a whirlpool, wet skin" },
  { id: "treppe", label: "Treppe", k: ["sitz", "kante"], text: "on a stair step" },
  { id: "auto", label: "Auto", k: ["sitz", "lie"], text: "on the back seat of a car, door open" },
  { id: "garten", label: "Garten, Liege", k: ["lie", "vier", "sitz", "kante"], text: "on a garden lounger, hedge behind, warm evening light" },
  { id: "wiese", label: "Wiese", k: ["lie", "vier", "steh"], text: "on a blanket in the grass" },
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
  { id: "h_steh", label: "Von hinten, stehend — Rücken füllt das Bild, Kontakt sichtbar", gruppe: "Von hinten", tags: ["contact"], gesicht: "schulter" },
  { id: "h_oben", label: "Von hinten, von oben — über den Rücken zum Kontakt", gruppe: "Von hinten", tags: ["contact"], gesicht: "nein" },
  { id: "h_tief", label: "Von hinten, tief — Blick von unten an den Kontakt", gruppe: "Von hinten", tags: ["contact"], gesicht: "nein" },
  { id: "nah", label: "Ganz nah am Kontakt — nur Haut, kein Gesicht", gruppe: "Nah", tags: ["contact"], gesicht: "nein" },
  { id: "koerper", label: "Über meinen Körper — POV, eigener Körper und Glied im Vordergrund", gruppe: "Über meinen Körper", tags: ["face", "contact", "shaft"], gesicht: "vorn" },
  { id: "fern_raum", label: "Aus der Ferne, ganzer Raum — beide klein im Bild", gruppe: "Aus der Ferne", tags: ["contact"], gesicht: "nein" },
  { id: "fern_tuer", label: "Durch den Türspalt — Rahmen dunkel, beide klein", gruppe: "Aus der Ferne", tags: ["contact"], gesicht: "nein" },
  { id: "fern_spiegel", label: "Über den Spiegel — gespiegelt, Spiegelrand im Bild", gruppe: "Aus der Ferne", tags: ["contact"], gesicht: "nein" },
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
  h_steh: "camera behind them at hip height, her back filling the frame, her face turned over her shoulder",
  h_oben: "camera behind and above her, looking down her back and spine",
  h_tief: "camera low behind her, looking up along her back",
  nah: "extreme close on the contact point, skin filling the frame, no faces",
  koerper: "POV over his own body, his chest, belly and thighs in the foreground, she just beyond it, his lower body stays in frame",
  fern_raum: "camera far away, the whole room in frame, both bodies small in it",
  fern_tuer: "camera in the doorway, seen through the door crack, the frame edges dark",
  fern_spiegel: "shot over a mirror, both bodies reflected, the mirror edge in frame",
};

export const RIM_KAMERA = {
  h_steh: "camera behind him at hip height, his buttocks at the top, her face between his thighs below, tongue at his anus",
  h_oben: "camera behind and above him, looking down his back between his buttocks, her face right below it",
  h_tief: "camera low behind him at knee height, looking up between his buttocks, her tongue at his anus and her eyes above it",
  s_steh: "camera beside them at hip height, both bodies in profile, her face in profile at his rear, tongue at his anus",
  s_knie: "camera beside them low, both in profile, her face and tongue at his anus",
  schulter: "camera over his shoulder looking back down his body, her face beyond his hip, tongue at his anus",
  v_knie: "camera in front of him low, looking back under his body, her face upside down between his legs, tongue at his anus",
  v_sitz: "camera in front of him at hip height, his chest and belly in the foreground, her face below beyond, tongue at his anus",
  v_schraeg: "camera three-quarter in front of him, slightly raised, his body at an angle, her face beyond his hip, tongue at his anus",
  v_oben: "camera above him looking down his front and between his legs, her face and tongue below at his anus",
  zw_beine: "camera between his legs looking back at her face, tongue at his anus",
  fuss: "camera at his feet looking up along his body, her face beyond his hips, tongue at his anus",
  nah: "close on his anus with her tongue on it, her eyes just above the contact",
  koerper: "POV over his own body, his chest and belly in the foreground, his thighs below, her face between them, tongue at his anus",
  fern_raum: "camera far away, the whole room in frame, both bodies small in it",
  fern_tuer: "camera in the doorway, seen through the door crack, the frame edges dark",
  fern_spiegel: "shot over a mirror, both bodies reflected, the mirror edge in frame",
};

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
  fern_raum: "camera far away, the whole room in frame, both bodies small in it",
  fern_tuer: "camera in the doorway, seen through the door crack, the frame edges dark",
  fern_spiegel: "shot over a mirror, both bodies reflected, the mirror edge in frame",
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
  fern_raum: "camera far away, the whole room in frame, she is small in it",
  fern_tuer: "camera in the doorway, seen through the door crack, she is alone",
  fern_spiegel: "shot over a mirror, her body reflected, she is alone",
};

export const kameraText = (wahl) => {
  const akt = wahl?.akt;
  if (allein(wahl)) return ALLEIN_KAMERA[camId(wahl)] || ALLEIN_KAMERA.koerper;
  if (akt === "rimming_hand") return RIM_HAND_KAMERA[camId(wahl)] || RIM_HAND_KAMERA.s_knie;
  if (AKTE.find((a) => a.id === akt)?.loch === "r") return RIM_KAMERA[camId(wahl)] || RIM_KAMERA.h_tief;
  return KAMERA_TEXT[camId(wahl)] || KAMERA_TEXT.koerper;
};

export const FORMAT = { quer: "horizontal 4:3", hoch: "vertical 9:16", quadrat: "square 1:1" };

const QUER_CAMS = ["nah", "s_steh", "s_knie", "fuss", "fern_raum", "fern_tuer", "fern_spiegel"];

export const formatFuer = (cam) => (QUER_CAMS.includes(migriereCam(cam)) ? "quer" : "hoch");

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

export const D_VIB = [
  { id: "klit", label: "an der Klitoris", text: "the vibrator pressed on her clitoris, not inside" },
  { id: "eingang", label: "am Eingang", text: "the vibrator tip at her entrance, not in yet" },
  { id: "ganz", label: "ganz", text: "the vibrator fully inside, the end outside" },
];

export const D_STRAP = [
  { id: "anreiben", label: "anreiben", text: "the strap-on resting at the entrance" },
  { id: "halb", label: "halb", text: "the strap-on halfway in" },
  { id: "ganz", label: "ganz", text: "the strap-on fully in, the harness against her" },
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

export const AKTE = [
  { id: "vaginal", label: "Du fickst sie", solo: false, k: ["lie", "kante", "sitz", "sitz_hoch", "vier", "steh", "wand", "auto"], loch: "v", werkzeug: "penis", tiefe: true, text: "his penis enters her vagina" },
  { id: "anal", label: "Du fickst sie anal", solo: false, k: ["lie", "kante", "sitz", "sitz_hoch", "vier", "steh", "wand"], loch: "a", werkzeug: "penis", tiefe: true, text: "his penis enters her anus" },
  { id: "blasen", label: "Sie bläst dich", solo: false, k: ["lie", "kante", "sitz", "sitz_hoch", "steh", "wand"], loch: "m", werkzeug: "mund", mund: "sie", tiefe: true, text: "she takes his penis in her mouth" },
  { id: "lecken", label: "Du leckst sie", solo: false, k: ["lie", "kante", "sitz", "vier", "steh"], loch: "v", werkzeug: "mund", mund: "er", tiefe: true, text: "his mouth on her vulva, tongue flat on the clitoris" },
  { id: "handjob", label: "Sie wichst dich", solo: false, k: ["lie", "kante", "sitz", "steh"], loch: "m", werkzeug: "hand", hand: "sie", text: "her fist closed around his shaft, slow strokes" },
  { id: "fingern_v", label: "Du fingerst sie", solo: false, k: ["lie", "kante", "sitz", "steh", "wand", "vier"], loch: "v", werkzeug: "finger", hand: "er", tiefe: true, text: "his fingers inside her vagina" },
  { id: "neunundsechzig", label: "69", solo: false, k: ["lie", "kante"], loch: "v", werkzeug: "mund", mund: "beide", text: "she lies on top of him, his mouth at her vulva, her mouth at his shaft" },
  { id: "lecken_fingern", label: "Du leckst und fingerst sie", solo: false, k: ["lie", "kante", "steh"], loch: "v", werkzeug: "mund", mund: "er", hand: "er", tiefe: true, text: "his tongue on her clitoris while two fingers are inside her" },
  { id: "fingern_a", label: "Du fingerst ihr Poloch", solo: false, k: ["lie", "kante", "vier"], loch: "a", werkzeug: "finger", hand: "er", tiefe: true, text: "his index finger inside her anus" },
  { id: "rimming", label: "Sie leckt deinen Arsch", solo: false, k: ["kante", "steh", "wand", "vier", "lie", "sitz"], loch: "r", werkzeug: "zunge", tiefe: true, text: "she licks his ass" },
  { id: "rimming_hand", label: "Sie leckt deinen Arsch und wichst", solo: false, k: ["kante", "steh", "wand", "vier", "lie", "sitz"], loch: "r", werkzeug: "zunge", tiefe: true, text: "she licks his ass while stroking him" },
  { id: "rimming_selbst", label: "Sie rimmt, du wichst", solo: false, k: ["kante", "steh", "vier", "lie"], loch: "r", werkzeug: "zunge", tiefe: true, text: "she licks his ass while he strokes himself" },
  { id: "creampie", label: "Er kommt in sie", solo: false, k: ["lie", "kante", "sitz"], loch: "v", werkzeug: "penis", text: "his cum runs out of her" },
  { id: "sperma_mund", label: "Er spritzt in den Mund", solo: false, k: ["lie", "kante", "steh"], loch: "m", werkzeug: "penis", text: "he comes into her mouth" },
  { id: "sperma_bauch", label: "Er spritzt auf den Bauch", solo: false, k: ["lie", "kante", "sitz"], loch: "m", werkzeug: "penis", text: "he comes on her belly" },
  { id: "sperma_brust", label: "Er spritzt auf die Brust", solo: false, k: ["lie", "kante", "sitz"], loch: "m", werkzeug: "penis", text: "he comes on her breasts" },
  { id: "sperma_gesicht", label: "Er spritzt ins Gesicht", solo: false, k: ["lie", "kante", "sitz"], loch: "m", werkzeug: "penis", text: "he comes on her face" },
  { id: "selbst", label: "Sie befriedigt sich", solo: true, k: ["lie", "kante", "sitz", "vier", "steh"], loch: "v", werkzeug: "finger", hand: "sie", text: "she masturbates herself, fingers spreading her labia" },
  { id: "present", label: "Sie präsentiert sich", solo: true, k: ["sitz", "kante", "lie"], loch: "v", werkzeug: "keins", text: "she presents her vulva" },
  { id: "toy_v", label: "Toy in der Vagina", solo: true, k: ["lie", "kante", "sitz", "sitz_hoch", "vier", "steh"], loch: "v", werkzeug: "toy", tiefe: true, text: "a toy inside her vagina" },
  { id: "toy_a", label: "Toy im Po", solo: true, k: ["lie", "kante", "vier", "sitz", "steh"], loch: "a", werkzeug: "toy", tiefe: true, text: "a toy inside her anus" },
  { id: "plug", label: "Sie trägt einen Plug", solo: true, k: ["steh", "vier", "sitz"], loch: "a", werkzeug: "toy", text: "she wears a plug in her anus" },
  { id: "gurt", label: "Sie nimmt den Umschnallgurt", solo: true, k: ["lie", "kante", "vier", "sitz"], loch: "v", werkzeug: "toy", tiefe: true, text: "she wears the strap-on and enters her" },
];

export const aktSatz = (id) => AKTE.find((a) => a.id === id)?.text || "";

export const aktLabel = (id) => AKTE.find((a) => a.id === id)?.label || "";

export const werkzeugFuer = (akt) => AKTE.find((a) => a.id === akt)?.werkzeug || null;

export const werkzeugArt = (wahl) => werkzeugFuer(wahl?.akt);

export const REQ = {
  vaginal: ["contact"],
  anal: ["contact"],
  blasen: ["contact"],
  lecken: ["contact"],
  handjob: ["contact"],
  fingern_v: ["contact"],
  fingern_a: ["contact"],
  neunundsechzig: ["contact", "face"],
  lecken_fingern: ["contact"],
  rimming: ["contact"],
  rimming_hand: ["contact"],
  rimming_selbst: ["contact"],
  creampie: ["contact"],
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
  vaginal: ["v_steh", "v_schraeg", "s_steh", "v_oben", "koerper", "zw_beine", "nah"],
  anal: ["h_steh", "h_tief", "s_steh", "v_oben", "koerper", "zw_beine", "nah"],
  blasen: ["v_steh", "v_schraeg", "s_steh", "s_knie", "v_knie", "v_oben", "koerper", "nah"],
  lecken: ["v_steh", "v_schraeg", "s_steh", "v_oben", "fuss", "koerper", "nah"],
  handjob: ["v_steh", "v_schraeg", "s_steh", "koerper", "v_oben", "nah"],
  fingern_v: ["v_steh", "v_schraeg", "v_oben", "s_steh", "fuss", "zw_beine", "nah"],
  fingern_a: ["v_oben", "h_steh", "h_tief", "fuss", "zw_beine", "nah"],
  neunundsechzig: ["v_schraeg", "v_oben", "s_steh"],
  lecken_fingern: ["v_oben", "v_schraeg", "s_steh", "nah"],
  rimming: ["s_steh", "s_knie", "v_knie", "v_oben", "h_tief", "koerper", "nah"],
  rimming_hand: ["s_steh", "s_knie", "v_knie", "h_tief", "koerper", "nah"],
  rimming_selbst: ["s_steh", "s_knie", "v_knie", "v_oben", "koerper", "nah"],
  creampie: ["v_steh", "v_schraeg", "s_steh", "h_steh", "schulter", "fuss", "koerper", "nah"],
  sperma_mund: ["v_steh", "v_schraeg", "s_steh"],
  sperma_bauch: ["v_steh", "v_schraeg", "s_steh", "fuss"],
  sperma_brust: ["v_steh", "v_schraeg", "s_steh", "fuss"],
  sperma_gesicht: ["v_steh", "v_schraeg", "v_oben"],
  selbst: ["v_steh", "v_oben", "s_steh", "h_steh", "fuss", "zw_beine", "nah"],
  present: ["v_steh", "v_schraeg", "s_steh", "zw_beine"],
  toy_v: ["v_steh", "v_oben", "s_steh", "fuss", "zw_beine", "nah"],
  toy_a: ["v_schraeg", "h_steh", "h_tief", "s_steh", "fuss", "zw_beine", "nah"],
  plug: ["v_steh", "s_steh", "h_steh", "h_tief"],
  gurt: ["v_steh", "v_schraeg", "s_steh"],
};

export const HALTUNGEN = [
  { id: "e_missionar", akt: ["vaginal", "anal"], label: "Missionar, du über ihr — Gesicht und Kontakt im Bild", k: ["lie", "kante"], gesicht: "pflicht", cams: ["v_schraeg", "s_steh"], text: "she lies on her back, legs bent up and open, he above her between her thighs, chest close, facing him" },
  { id: "e_seitlich", akt: ["vaginal", "anal"], label: "Seitlich, du kniest dazwischen — Profil", k: ["lie", "kante"], gesicht: "nein", cams: ["s_steh", "nah"], text: "she lies with legs open, he kneels between her thighs" },
  { id: "e_schraeg", akt: ["vaginal", "anal"], label: "3/4 von ihrer Seite — schräg, kein frontaler Blick", k: ["lie", "kante"], gesicht: "frei", cams: ["v_schraeg", "s_steh"], text: "he kneels between her legs, her torso upright, hair falling forward, his hands on her thighs" },
  { id: "e_vorn", akt: ["vaginal", "anal"], label: "Frontal, du über ihr — ihr Gesicht in der Linse", k: ["lie", "kante"], gesicht: "pflicht", cams: ["v_steh", "v_schraeg"], text: "her body filling the frame, his head cut at the bottom edge, her face in the lens, facing him" },
  { id: "e_hinten", akt: ["vaginal", "anal"], label: "Du hinter ihr — Rücken und Kontakt", k: ["kante", "lie"], gesicht: "frei", cams: ["s_steh", "nah"], text: "her back to him, hips high, his hands spreading her buttocks, her face over her shoulder" },
  { id: "e_pov", akt: ["vaginal", "anal"], label: "POV, sie reitet zugewandt — ihr Gesicht über dir", k: ["lie"], gesicht: "pflicht", cams: ["koerper"], text: "she rides above him facing him, her hands on his chest, her face above his" },
  { id: "e_pov_rev", akt: ["vaginal", "anal"], label: "POV, sie reitet mit dem Rücken zu dir", k: ["lie"], gesicht: "nein", cams: ["koerper"], text: "she rides above him with her back to him, her spine long, her buttocks on his lap" },
  { id: "e_loeffel", akt: ["vaginal", "anal"], label: "Löffelchen — beide auf der Seite", k: ["lie"], gesicht: "frei", cams: ["v_oben", "s_steh"], text: "both on their side, his chest at her back, his hand flat on her buttock, her top leg raised and held" },
  { id: "e_kante", akt: ["vaginal", "anal"], label: "Sie sitzt auf der Kante, du davor", k: ["sitz_hoch", "kante"], gesicht: "nein", cams: ["v_schraeg", "s_steh"], text: "she sits at the edge facing him, one leg raised and held by his arm, heel on, leaning back on her one hand" },
  { id: "e_stehend_bein", akt: ["vaginal", "anal"], label: "Stehend von hinten, ein Bein aufgestellt", k: ["steh"], gesicht: "frei", cams: ["s_steh", "v_schraeg"], text: "she stands bent forward away from him, one foot raised, her hand spreading her own buttock, face over her shoulder" },
  { id: "e_stehend_wand", akt: ["vaginal", "anal"], label: "Gegen die Wand — sie vorn, du von hinten", k: ["wand"], gesicht: "frei", cams: ["s_steh", "nah"], text: "she stands with her back to the surface behind her, her palms flat on it, his hips against her" },
  { id: "e_getragen", akt: ["vaginal", "anal"], label: "Du trägst sie — frontal, Gesicht sichtbar", k: ["steh"], gesicht: "pflicht", cams: ["v_steh", "v_schraeg"], text: "he holds her up, his hands under her thighs, her legs around his hips, facing him, her hand flat on her own vulva, tongue out" },
  { id: "e_detail_ein", akt: ["vaginal", "anal"], label: "Detail am Eingang — nur die Eichel", k: ["lie", "kante", "steh"], gesicht: "nein", cams: ["nah", "zw_beine"], text: "only the glans at the entrance, rim stretched around the tip, her hand on her thigh" },
  { id: "e_detail_ganz", akt: ["vaginal", "anal"], label: "Detail am Anschlag — kein Schaft sichtbar", k: ["lie", "kante", "steh"], gesicht: "nein", cams: ["nah", "zw_beine"], text: "base at the entrance, no shaft visible, scrotum below, her hand spreading the buttock" },
  { id: "e_ueber_schulter", akt: ["vaginal", "anal"], label: "Über seine Schulter — sein Rücken vorn, ihr Gesicht", k: ["lie", "kante"], gesicht: "pflicht", cams: ["v_oben", "v_schraeg"], text: "he kneels in front of her, his back and arm in the foreground, her legs up, his hand flat on her vulva, facing him" },
  { id: "rv_finger", akt: "anal", label: "Reverse, sein Finger im Poloch — Rücken zu dir", k: ["lie", "kante"], gesicht: "frei", cams: ["s_steh", "nah"], text: "she sits backwards on him with her back to him, her hands on his thighs, his index finger in her anus, her face over her shoulder" },
  { id: "rv_offen", akt: "anal", label: "Reverse, Backen gespreizt — von hinten", k: ["lie", "kante"], gesicht: "frei", cams: ["h_steh", "h_tief"], text: "she sits backwards on him with her back to him, both his hands spreading her buttocks, her anus open above the base" },
  { id: "rv_plug", akt: ["anal", "vaginal"], label: "Reverse mit Plug — Rücken zu dir", k: ["lie", "kante"], gesicht: "frei", cams: ["v_schraeg", "s_steh"], text: "she sits backwards on him with her back to him, a jewelled plug in her anus, her hands on his chest" },
  { id: "bj_seitlich", akt: "blasen", label: "Sie kniet neben dir — Profil, Gesicht und Mund sichtbar", k: ["lie", "kante", "sitz"], gesicht: "frei", cams: ["s_steh", "s_knie"], text: "she kneels beside his thigh, head tipped up, lips behind the corona, facing him" },
  { id: "bj_oben", akt: "blasen", label: "Sie liegt über deiner Hüfte — von oben, Mund und Schaft", k: ["lie"], gesicht: "frei", cams: ["v_oben", "v_schraeg"], text: "she lies across his hip, head over his lap, shaft half in her mouth, her hand at the base" },
  { id: "bj_vorn", akt: "blasen", label: "Frontal ganz nah — Zunge am Schaft, kein Gesicht", k: ["lie", "kante", "sitz"], gesicht: "nein", cams: ["nah"], text: "tongue flat under the glans, glans resting on it, saliva on the shaft" },
  { id: "bj_tief", akt: "blasen", label: "Tief im Mund, seitlich — Nase an dir", k: ["lie", "kante", "steh"], gesicht: "frei", cams: ["s_steh", "s_knie"], text: "his shaft deep in her mouth, nose at his pubic bone, saliva running, facing him" },
  { id: "bj_tief_vorn", akt: "blasen", label: "Tief im Mund, frontal — Augen nach oben", k: ["lie", "kante", "steh"], gesicht: "pflicht", cams: ["v_schraeg", "v_steh"], text: "shaft to the base, nose against him, eyes up, saliva dripping" },
  { id: "bj_stehend", akt: "blasen", label: "Du stehst, sie kniet davor — Profil", k: ["steh"], gesicht: "frei", cams: ["s_steh", "s_knie"], text: "he stands upright, she kneels in front of him, breasts against his thigh, facing him" },
  { id: "bj_pov_knie", akt: "blasen", label: "POV, sie kniet vor dir — Schaft und Gesicht", k: ["steh", "kante"], gesicht: "pflicht", cams: ["koerper"], text: "she kneels in front of him, her face close over his lap, eyes up" },
  { id: "bj_pov_lieg", akt: "blasen", label: "POV, du liegst, sie über dir — Schaft und Gesicht", k: ["lie"], gesicht: "pflicht", cams: ["koerper"], text: "he lies on his back, she leans over his lap from above, her face over the shaft, eyes up" },
  { id: "bj_finger", akt: "blasen", label: "Mit Finger am Damm — von oben", k: ["lie", "kante", "steh"], gesicht: "nein", cams: ["v_oben", "nah"], text: "her index finger at his perineum, his scrotum between shaft and finger, facing him" },
  { id: "bj_whirlpool", akt: "blasen", label: "Im Whirlpool, du sitzt am Rand", k: ["sitz", "kante"], nur: ["whirlpool", "dusche"], gesicht: "frei", cams: ["s_steh", "v_schraeg"], text: "he sits at the edge, she kneels in the water, tongue up his shaft, wet skin, facing him" },
  { id: "leck_huette", akt: "lecken", label: "Von ihrer Hüfte, Profil — Zunge an der Vulva", k: ["lie", "kante"], gesicht: "nein", cams: ["s_steh", "nah"], text: "his face in profile between her thighs, long tongue on her vulva, lips around the labia" },
  { id: "leck_klit", akt: "lecken", label: "Frontal an der Klitoris — ganz nah", k: ["lie", "kante", "sitz"], gesicht: "nein", cams: ["nah", "v_schraeg"], text: "his mouth on her clitoris, tongue tip there, her hand pulling the slip aside" },
  { id: "leck_stehend", akt: "lecken", label: "Sie steht, du kniest davor — Gesicht sichtbar", k: ["steh", "wand"], gesicht: "pflicht", cams: ["s_steh", "v_steh"], text: "she stands with her hands braced in front of her, legs apart, he kneels in front of her, facing her" },
  { id: "leck_stuhl", akt: "lecken", label: "Sie sitzt, Beine hoch — frontal", k: ["sitz", "kante"], gesicht: "pflicht", cams: ["v_steh", "v_schraeg"], text: "she sits back with both legs raised over the edge, he kneels in front, tongue on her vulva, facing her" },
  { id: "leck_pov", akt: "lecken", label: "POV, sie sitzt über dir — Vulva im Vordergrund", k: ["lie"], gesicht: "frei", cams: ["koerper", "v_oben"], text: "his tongue on her vulva, her hand holding the slip aside, her thighs around his head" },
  { id: "leck_beine_hoch", akt: "lecken", label: "Beine im V, von ihren Füßen", k: ["lie", "kante"], gesicht: "frei", cams: ["fuss", "v_schraeg"], text: "both legs straight up, his head between her thighs, tongue on her vulva" },
  { id: "leck_kopf_ueber", akt: "lecken", label: "Umgekehrt, von ihrem Kopf — Gesicht im Bild", k: ["lie"], gesicht: "pflicht", cams: ["v_oben", "v_schraeg"], text: "he lies over her from above, tongue on her vulva, her face upside down below" },
  { id: "leck_sitzt", akt: "lecken", label: "Sie sitzt auf deinem Gesicht, zugewandt — von oben", k: ["lie", "kante"], gesicht: "pflicht", cams: ["v_oben", "v_schraeg"], text: "she sits on his face facing his feet, his tongue up into her vulva, her hands on his chest" },
  { id: "leck_sitzt_rev", akt: "lecken", label: "Sie sitzt auf deinem Gesicht, Rücken zu dir — von den Füßen", k: ["lie", "kante"], gesicht: "nein", cams: ["fuss"], text: "she sits on his face with her back to him, her spine long, his tongue up into her vulva from behind" },
  { id: "leck_hockt", akt: "lecken", label: "Sie hockt aufrecht über dir — frontal, Gesicht sichtbar", k: ["lie", "kante"], gesicht: "pflicht", cams: ["v_steh", "v_schraeg"], text: "she squats upright over his face, her hands braced on his thighs, mouth wide, facing him" },
  { id: "leck_sofa", akt: "lecken", label: "Sie steht über dir — Gesicht sichtbar", k: ["kante", "sitz"], gesicht: "pflicht", cams: ["v_schraeg", "s_steh"], text: "she stands over him, her hand on his head, tongue at her vulva, black lace, facing him" },
  { id: "leck_nah_bein", akt: "lecken", label: "Nah, ihr Bein über seinem Kopf", k: ["lie", "kante"], gesicht: "nein", cams: ["nah", "s_steh"], text: "her leg over his head, red fishnet, tongue tip at her clitoris, nose at her mound" },
  { id: "leck_whirlpool", akt: "lecken", label: "Im Whirlpool, sie sitzt am Rand", k: ["sitz", "kante"], nur: ["whirlpool", "dusche"], gesicht: "nein", cams: ["s_steh", "v_schraeg"], text: "she sits on the edge, legs wide, his tongue on her labia, his fingers spreading them, wet skin" },
  { id: "lf_hock", akt: "lecken_fingern", label: "Sie hockt über dir — Profil, Zunge und Finger", k: ["lie", "kante"], gesicht: "nein", cams: ["s_steh", "nah"], text: "his tongue on her clitoris, index finger inside her, her hands on his head and neck" },
  { id: "lf_becken", akt: "lecken_fingern", label: "Sie steht über dir — Gesicht sichtbar", k: ["steh", "wand"], gesicht: "pflicht", cams: ["s_steh", "v_oben"], text: "she stands over him, one leg straight, his tongue and finger on her, her hand braced behind her, facing him" },
  { id: "sn_sie_oben", akt: "neunundsechzig", label: "Sie oben — beide Gesichter im Bild", k: ["lie", "kante"], gesicht: "frei", cams: ["s_steh", "v_schraeg"], text: "she lies over him, his mouth at her vulva, her mouth at his shaft, her hips toward his face" },
  { id: "sn_er_oben", akt: "neunundsechzig", label: "Du oben — beide Gesichter im Bild", k: ["lie", "kante"], gesicht: "frei", cams: ["s_steh", "v_schraeg"], text: "he kneels over her, tongue at her clitoris, she lifts her head to his shaft, her hips toward his face" },
  { id: "hj_kniet", akt: "handjob", label: "Sie kniet neben dir — Faust am Schaft im Profil", k: ["lie", "kante"], gesicht: "frei", cams: ["s_steh", "v_schraeg"], text: "she kneels beside him, her fist closed low on the shaft, glans free above her fingers, thumb up, facing him" },
  { id: "hj_sitzt", akt: "handjob", label: "Sie sitzt über dir — Faust und Gesicht von vorn", k: ["lie", "kante", "sitz"], gesicht: "pflicht", cams: ["v_schraeg", "v_steh"], text: "she sits over his lap facing him, her fist just under the glans, looking down at it" },
  { id: "fv_blick", akt: "fingern_v", label: "Neben ihr, Blick auf sie — von den Füßen", k: ["lie"], gesicht: "frei", cams: ["fuss", "v_schraeg"], text: "two fingers spread inside her, thumb on her clitoris, his eyes on her face" },
  { id: "fv_seitlich", akt: "fingern_v", label: "Seitlich, sie sitzt — Finger im Profil", k: ["sitz", "kante"], gesicht: "frei", cams: ["s_steh", "v_schraeg"], text: "she leans back, legs up, his fingers spread at her vulva, her hand on her knee" },
  { id: "fv_loeffel", akt: "fingern_v", label: "Von hinten, Löffelchen — Hand zwischen den Beinen", k: ["lie"], gesicht: "nein", cams: ["v_oben", "s_steh"], text: "he lies behind her, his hand from above between her legs, two fingers spread, her leg raised" },
  { id: "fv_oben", akt: "fingern_v", label: "Von oben auf die Hand — ganz nah", k: ["lie", "kante"], gesicht: "nein", cams: ["v_oben", "zw_beine"], text: "his hand from above, two fingers spread at her labia and inside, thumb on the clitoris" },
  { id: "fv_stehend", akt: "fingern_v", label: "Stehend über ihr — Gesicht über ihrem", k: ["kante", "sitz"], gesicht: "pflicht", cams: ["v_schraeg", "v_steh"], text: "he stands over her bent down, hand from above, his face over hers, facing her" },
  { id: "fa_poloch", akt: "fingern_a", label: "Finger im Poloch — von den Füßen", k: ["lie", "kante", "vier"], gesicht: "nein", cams: ["fuss", "h_tief"], text: "her hips rolled up, his index finger in her anus, his other hand flat on her belly" },
  { id: "rim_stand", akt: ["rimming", "rimming_hand", "rimming_selbst"], label: "Du stehst vornüber gebeugt, sie kniet hinter dir — Gesicht nach oben", k: ["kante"], gesicht: "pflicht", cams: ["s_steh", "v_knie"], text: "she kneels behind him on the floor, he stands bent forward with his hands braced in front of him, legs apart, her face turned up at his anus" },
  { id: "rim_wand", akt: ["rimming", "rimming_hand"], label: "Du lehnst an der Wand, sie kniet hinter dir — Gesicht nach oben", k: ["wand"], gesicht: "pflicht", cams: ["s_steh", "v_knie"], text: "she kneels behind him, he leans with both palms against the wall, hips pushed back, her face turned up at his anus" },
  { id: "rim_bett", akt: ["rimming", "rimming_hand", "rimming_selbst"], label: "Du kniest vornüber auf dem Bett, sie kniet hinter dir", k: ["lie", "kante", "vier"], gesicht: "pflicht", cams: ["h_tief", "s_knie"], text: "she kneels behind him on the bed, he kneels bent forward on his elbows, back low, her face turned up at his anus" },
  { id: "rim_ruecken", akt: ["rimming", "rimming_hand", "rimming_selbst"], label: "Du liegst auf dem Rücken, Beine hoch, sie kniet dazwischen — Gesicht zu dir", k: ["lie", "kante"], gesicht: "pflicht", cams: ["v_oben", "v_knie"], text: "she kneels between his legs, he lies on his back with his legs raised and spread, buttocks lifted, her face turned up at his anus" },
  { id: "rim_bauch", akt: ["rimming", "rimming_hand", "rimming_selbst"], label: "Du liegst auf dem Bauch, sie kniet zwischen deinen Beinen", k: ["lie", "kante"], gesicht: "pflicht", cams: ["h_tief", "nah"], text: "she kneels between his legs, he lies on his stomach, hips raised on a pillow, her face turned up at his anus" },
  { id: "rim_sitz", akt: ["rimming", "rimming_hand"], label: "Du sitzt vornüber, sie kniet vor dir — Gesicht zu dir", k: ["sitz"], gesicht: "pflicht", cams: ["v_knie", "s_steh"], text: "she kneels in front of him, he sits low over his knees, elbows on his thighs, her face turned up at his anus" },
  { id: "rim_hockt", akt: ["rimming", "rimming_hand"], label: "Du hockst über ihrem Gesicht, sie liegt — Gesicht nach oben", k: ["lie", "kante"], gesicht: "pflicht", cams: ["v_oben", "s_steh"], text: "she lies on her back, head tipped back, he crouches over her face, knees wide, her face up at his anus" },
  { id: "rim_pov", akt: ["rimming", "rimming_hand"], label: "POV, du schaust über deinen Körper, sie zwischen deinen Beinen", k: ["lie"], gesicht: "pflicht", cams: ["koerper"], text: "she kneels between his legs, her face between his thighs turned up at his anus, he looks down over his own body" },
  { id: "sp_mund", akt: "sperma_mund", label: "In den Mund, frontal — Zunge und Gesicht", k: ["lie", "kante", "steh"], gesicht: "pflicht", cams: ["v_schraeg", "v_steh"], text: "her mouth open, tongue out flat, his glans resting on the tongue, cum pooled on it, strings from her lower lip to her chin" },
  { id: "sp_bauch", akt: "sperma_bauch", label: "Auf den Bauch, sie sitzt über ihm — Gesicht lacht herab", k: ["lie", "kante"], gesicht: "pflicht", cams: ["v_schraeg", "v_steh"], text: "she sits over his lap facing him, her fist under the glans, cum spattered on his belly in droplets, laughing down at it" },
  { id: "sp_brust", akt: "sperma_brust", label: "Auf die Brust, von den Füßen", k: ["lie", "kante"], gesicht: "frei", cams: ["fuss", "v_schraeg"], text: "she lies back, cum on both breasts and the sternum, her fist holding the shaft upright, tongue between the lips" },
  { id: "sp_brust_zunge", akt: "sperma_brust", label: "Auf die Brust, Zunge draußen — frontal", k: ["lie", "kante"], gesicht: "pflicht", cams: ["v_schraeg", "v_steh"], text: "she kneels facing him, cum on breasts and shoulders, tongue out with a drop on it, glans at her tongue" },
  { id: "sp_gesicht", akt: "sperma_gesicht", label: "Ins Gesicht, frontal — Tropfen und Fäden", k: ["lie", "kante", "sitz"], gesicht: "pflicht", cams: ["v_schraeg", "v_steh"], text: "cum on her forehead, cheek and nose bridge, one drop on the closed lid, a string from her chin, mouth open" },
  { id: "sp_gesicht_oben", akt: "sperma_gesicht", label: "Ins Gesicht, von oben — Gesicht nach oben", k: ["lie", "kante"], gesicht: "frei", cams: ["v_oben", "v_steh"], text: "she lies back, her face turned up, cum across her face, one eye squeezed, tongue out" },
  { id: "cp_pov", akt: "creampie", label: "POV, Schaft mit Sperma davor", k: ["lie", "kante"], gesicht: "nein", cams: ["koerper", "nah"], text: "his shaft with cum on it at her vulva, thick strings running from her entrance onto the shaft" },
  { id: "cp_breit", akt: "creampie", label: "Breitbeinig, von den Füßen — offene Vulva", k: ["lie", "kante"], gesicht: "frei", cams: ["fuss", "v_schraeg"], text: "she lies with legs wide up, vulva gaping, cum inside and running out in strings" },
  { id: "cp_hinten", akt: "creampie", label: "Von hinten, Backen gespreizt", k: ["lie", "vier"], gesicht: "frei", cams: ["h_steh", "schulter"], text: "she kneels bent forward, her hands spreading her buttocks, a long cum string running down" },
  { id: "cp_offen", akt: "creampie", label: "Offen, sie hält die Beine — von den Füßen", k: ["lie", "kante"], gesicht: "frei", cams: ["fuss", "v_schraeg"], text: "she holds her own legs up by the calves, vulva gaping, thick white cum inside and running out" },
  { id: "cp_ruhe", akt: "creampie", label: "Er ruht an ihrer Brust — Gesichter oben", k: ["lie", "kante"], gesicht: "frei", cams: ["fuss", "v_schraeg"], text: "she lies back, legs wide, cum running, his soft shaft below, his head on her breast, mouth open" },
  { id: "cp_hals", akt: "creampie", label: "Er küsst ihren Hals — frontal, Gesicht sichtbar", k: ["lie", "kante"], gesicht: "pflicht", cams: ["v_steh", "v_schraeg"], text: "she lies with legs wide, cum inside and running to the sheet, he kisses her neck, his arm under her thigh" },
  { id: "cp_schenkel", akt: "creampie", label: "Er küsst ihren Schenkel — frontal, Gesicht sichtbar", k: ["lie", "kante"], gesicht: "pflicht", cams: ["v_steh", "v_schraeg"], text: "he lies between her legs, head on her thigh, mouth on the inner side, cum on her open vulva" },
  { id: "cp_seitlich", akt: "creampie", label: "Seitlich tief — Vulva im Profil", k: ["lie", "kante"], gesicht: "nein", cams: ["s_steh", "nah"], text: "side view, vulva open, cum strings running down onto the sheet, her hand on her thigh" },
  { id: "se_offen", akt: "selbst", label: "Beine weit, zurückgelehnt — von den Füßen", k: ["lie", "kante", "sitz"], gesicht: "nein", cams: ["fuss", "zw_beine"], text: "both hands between her legs, index and middle finger spreading her labia, clitoris free, eyes closed" },
  { id: "se_bein_hoch", akt: "selbst", label: "Ein Bein hoch — Hand an der Vulva", k: ["lie", "kante"], gesicht: "frei", cams: ["fuss", "v_steh"], text: "one leg raised and bent, her hand spreading her labia, the other hand on her breast" },
  { id: "se_stuhl", akt: "selbst", label: "Sitzend, beide Beine hoch — frontal, Blick in die Linse", k: ["sitz"], gesicht: "pflicht", cams: ["v_steh", "v_schraeg"], text: "she sits back, both legs in the air, her hand at her vulva, looking up" },
  { id: "se_hinten", akt: "selbst", label: "Von hinten, über die Schulter — Finger im Po", k: ["lie", "vier"], gesicht: "frei", cams: ["h_steh", "nah"], text: "her back to the camera, two fingers in her anus, her face turned over her shoulder" },
  { id: "se_detail", akt: "selbst", label: "Detail an der Vulva — ganz nah", k: ["lie", "kante"], gesicht: "nein", cams: ["nah", "zw_beine"], text: "close on her hand, two fingers spreading the labia, clitoris exposed, wet" },
  { id: "tv_clit", akt: "toy_v", label: "Vibrator an der Klitoris — Profil", k: ["lie", "kante", "sitz"], gesicht: "nein", cams: ["s_steh", "v_schraeg"], text: "the vibrator pressed on her clitoris, labia around its head, her hand at the lower end, thumb visible" },
  { id: "tv_eingang", akt: "toy_v", label: "Dildo am Eingang — von den Füßen", k: ["lie", "kante"], gesicht: "frei", cams: ["fuss", "zw_beine"], text: "the tip at her wet entrance, not in yet, her hand on the shaft" },
  { id: "tv_innen", akt: "toy_v", label: "Toy eingeführt — von oben, Basis draußen", k: ["lie", "kante", "sitz"], gesicht: "frei", cams: ["v_oben", "s_steh"], text: "the toy fully in, base outside, her vulva stretched around it" },
  { id: "tv_vorn", akt: "toy_v", label: "Frontal, Beine zur Kamera — Blick in die Linse", k: ["lie", "kante", "sitz"], gesicht: "pflicht", cams: ["v_steh", "v_schraeg"], text: "she lies with legs open toward the camera, toy at her vulva, eyes up" },
  { id: "ta_oben", akt: "toy_a", label: "Von den Füßen, Beine hoch — Plug sitzt", k: ["lie", "kante"], gesicht: "nein", cams: ["fuss", "zw_beine"], text: "she lies with legs up, plug fully seated, round base outside, vulva below open" },
  { id: "ta_vorn", akt: "toy_a", label: "Frontal kniend — Plug und Blick", k: ["sitz", "kante"], gesicht: "pflicht", cams: ["v_steh", "v_schraeg"], text: "she sits back on her heels, jewelled plug visible, vulva open below, looking up" },
  { id: "ta_seitlich", akt: "toy_a", label: "Seitlich — Plug im Profil", k: ["lie", "kante"], gesicht: "frei", cams: ["s_steh", "nah"], text: "she lies on her side, large plug in, her hand on her buttock, face left" },
  { id: "ta_hinten", akt: "toy_a", label: "Von hinten — Plug und offene Vulva", k: ["lie", "vier"], gesicht: "nein", cams: ["h_steh", "h_tief"], text: "buttocks up, glass plug in, vulva gaping below, her hand flat on her back" },
  { id: "ta_schraeg", akt: "toy_a", label: "3/4 von oben — Plug und Hand", k: ["lie"], gesicht: "frei", cams: ["v_schraeg", "nah"], text: "glass plug in, vulva open, her hand between, face right, eyes closed" },
  { id: "ta_squirt", akt: "toy_a", label: "Mit Squirt — von den Füßen, Gesicht sichtbar", k: ["lie", "kante"], gesicht: "pflicht", cams: ["fuss", "v_schraeg"], text: "plug in, squirt running from her vulva onto the sheet, wet patch, fluid on her thighs, hand at the vulva" },
  { id: "pl_stehend", akt: "plug", label: "Stehend, Backen gespreizt — von hinten", k: ["steh"], gesicht: "frei", cams: ["h_steh", "h_tief"], text: "she stands bent forward, jeans down, her hands spreading her buttocks, jewelled plug fully seated, face over her shoulder" },
  { id: "pl_vier", akt: "plug", label: "Auf allen vieren — Plug von hinten", k: ["vier"], gesicht: "frei", cams: ["h_steh", "h_tief"], text: "on all fours, her hands flat on the floor, buttocks up, plug seated, vulva open below, tongue out" },
  { id: "pl_sitz", akt: "plug", label: "Sitzend, Beine weit — frontal, Blick in die Linse", k: ["sitz", "kante"], gesicht: "pflicht", cams: ["v_steh", "s_steh"], text: "she sits with legs wide toward the camera, heart-shaped plug base, her hand spread over her vulva, laughing" },
  { id: "pr_breit", akt: "present", label: "Breitbeinig, zurückgelehnt — frontal", k: ["sitz", "kante", "lie"], gesicht: "pflicht", cams: ["v_steh", "zw_beine"], text: "she leans back with legs wide toward the camera, both hands spreading her labia, clitoris free, eyes up" },
  { id: "pr_aufrecht", akt: "present", label: "Aufrecht sitzend — Beine zusammen", k: ["sitz"], gesicht: "pflicht", cams: ["v_steh", "v_schraeg"], text: "she sits upright, legs together, one finger at her mouth, other hand braced, eyes up" },
  { id: "pr_schraeg", akt: "present", label: "3/4 — schräg, Hand an der Vulva", k: ["sitz", "kante"], gesicht: "pflicht", cams: ["v_schraeg", "s_steh"], text: "three-quarter view, legs open, her hand at her vulva, face to the lens" },
  { id: "pr_seitlich", akt: "present", label: "Seitlich — Beine zur Kamera, Gesicht im Profil", k: ["sitz", "lie"], gesicht: "pflicht", cams: ["s_steh", "nah"], text: "side view, legs open toward the camera, her hand between, face turned to the lens" },
  { id: "gu_loeffel", akt: "gurt", label: "Löffelchen — sie hinter ihr", k: ["lie"], gesicht: "frei", cams: ["v_schraeg", "s_steh"], text: "she lies behind her, harness against her pelvis, her hand on the hip" },
  { id: "gu_vier", akt: "gurt", label: "Von hinten, auf allen vieren — Gurt am Becken", k: ["vier", "kante"], gesicht: "nein", cams: ["s_steh", "v_steh"], text: "she kneels behind her, harness at her buttocks, both hands on her hips" },
  { id: "gu_sitz", akt: "gurt", label: "Sie sitzt auf ihr — Blick von oben", k: ["sitz", "lie"], gesicht: "pflicht", cams: ["v_schraeg", "v_steh"], text: "she sits over her facing her, harness against her, looking down at her face" },
];

export const haltungSatz = (id) => HALTUNGEN.find((h) => h.id === id)?.text || "";

export const haltungLabel = (id) => HALTUNGEN.find((h) => h.id === id)?.label || "";

export const haltungVon = (id) => HALTUNGEN.find((h) => h.id === id) || null;

const aktPasst = (h, akt) => (Array.isArray(h.akt) ? h.akt.includes(akt) : h.akt === akt);

export const haltungenFuer = (ort, akt) => {
  const o = ORTE.find((x) => x.id === ort);
  return HALTUNGEN.filter((h) => {
    if (h.nur && ort && !h.nur.includes(ort)) return false;
    if (akt && !aktPasst(h, akt)) return false;
    if (o && !h.k.some((k) => o.k.includes(k))) return false;
    return true;
  });
};

export const haltungenFuerAkt = (akt) => haltungenFuer(null, akt);

export const akteFuerOrt = (ort) => {
  const o = ORTE.find((x) => x.id === ort);
  if (!o) return AKTE;
  return AKTE.filter((a) => a.k.some((k) => o.k.includes(k)));
};

export const orteFuer = (akt) => {
  const a = AKTE.find((x) => x.id === akt);
  if (!a) return ORTE;
  return ORTE.filter((o) => o.k.some((k) => a.k.includes(k)));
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

export const toysFuer = (loch) => (loch ? TOYS.filter((t) => t.oeffnung.includes(loch)) : []);

export const tiefenFuer = (akt, toy) => {
  const a = AKTE.find((x) => x.id === akt);
  if (!a) return [];
  if (a.werkzeug === "zunge") return D_ZUNGE;
  if (a.werkzeug === "toy") {
    const t = TOYS.find((x) => x.id === toy);
    if (t) {
      if (kettenToy(t)) return D_KETTE;
      if (gurtToy(t)) return D_STRAP;
      if (/vib/i.test(t.id)) return D_VIB;
      return t.oeffnung.includes("a") ? D_PLUG : D_DILDO;
    }
    return a.id === "plug" ? D_PLUG : a.id === "gurt" ? D_STRAP : D_DILDO;
  }
  if (a.werkzeug === "penis") return D_PENIS;
  if (a.werkzeug === "mund") return a.id === "blasen" ? D_MUND : D_LECKEN;
  if (a.werkzeug === "finger") return D_FINGER;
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

const QUELLEN_CAMS = {
  pov: ["koerper", "nah", "v_oben", "v_schraeg", "v_knie", "zw_beine", "s_steh", "s_knie", "fuss"],
  steht: ["v_steh", "v_schraeg", "v_oben", "s_steh", "s_knie", "schulter", "h_steh", "h_oben", "h_tief", "nah"],
  sie: ["koerper", "v_steh", "v_oben", "v_schraeg"],
  dritter: ["v_steh", "v_knie", "v_sitz", "v_schraeg", "v_oben", "zw_beine", "s_steh", "s_knie", "fuss", "schulter", "h_steh", "h_oben", "h_tief", "nah", "fern_raum", "fern_tuer", "fern_spiegel"],
  heimlich: ["fern_raum", "fern_tuer", "fern_spiegel", "h_steh", "h_tief", "s_steh"],
};

export const kamerasFuerQuelle = (quelle, alleinWahl) => {
  const q = Number(quelle);
  if (q === 1) return QUELLEN_CAMS.pov;
  if (q === 2) return QUELLEN_CAMS.steht;
  if (q === 3) return alleinWahl ? QUELLEN_CAMS.pov : QUELLEN_CAMS.sie;
  if (q === 4) return alleinWahl ? QUELLEN_CAMS.steht : QUELLEN_CAMS.dritter;
  if (q === 5) return QUELLEN_CAMS.heimlich;
  return [...QUELLEN_CAMS.pov, ...QUELLEN_CAMS.steht, ...QUELLEN_CAMS.sie];
};

export const KOPF_CAMS = {
  sichtbar: ["v_steh", "v_schraeg", "v_sitz", "s_steh", "schulter", "h_steh"],
  verdeckt: ["koerper", "nah", "h_tief", "h_oben", "fuss", "v_oben", "zw_beine", "s_knie"],
};

export const VORRANG = {
  gu_vier: ["h_steh", "s_steh"],
  gu_loeffel: ["v_schraeg", "s_steh"],
  gu_sitz: ["v_schraeg", "v_steh"],
  e_detail_ein: ["nah", "zw_beine"],
  e_detail_ganz: ["nah", "zw_beine"],
  se_detail: ["nah", "zw_beine"],
  leck_nah_bein: ["nah", "s_steh"],
  bj_vorn: ["nah"],
  cp_pov: ["koerper", "nah"],
  cp_hinten: ["h_steh", "schulter"],
  cp_seitlich: ["s_steh", "nah"],
  rim_pov: ["koerper"],
  rim_stand: ["s_steh", "v_knie"],
  rim_wand: ["s_steh", "v_knie"],
  rim_bett: ["h_tief", "s_knie"],
  rim_ruecken: ["v_oben", "v_knie"],
  rim_bauch: ["h_tief", "nah"],
  rim_sitz: ["v_knie", "s_steh"],
  rim_hockt: ["v_oben", "s_steh"],
  e_pov: ["koerper"],
  e_pov_rev: ["koerper"],
  bj_pov_knie: ["koerper"],
  bj_pov_lieg: ["koerper"],
  leck_pov: ["koerper", "v_oben"],
  leck_sitzt: ["v_oben", "v_schraeg"],
  leck_sitzt_rev: ["fuss"],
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
  // Nur die Matrix, in ihrer Reihenfolge. Nichts ausserhalb.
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
  if (!h) return "Gesicht frei";
  if (h.gesicht === "pflicht") return "Ihr Gesicht im Bild, Blick in die Linse";
  if (h.gesicht === "frei") return "Ihr Gesicht frei";
  return "Ihr Gesicht außerhalb des Bildes";
};

const gesichtsEnglisch = (wahl) => {
  const a = AKTE.find((x) => x.id === wahl?.akt);
  if (Number(wahl?.quelle) === 5) return "her face natural and caught unaware";
  if (a?.loch === "r") return "her eyes up toward the lens, her face right beside the contact";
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
  if (a.werkzeug === "penis") return (a.loch === "a" ? ANAL_ANKER : TIEFE_ANKER)[wahl?.tiefe ?? 1] || stufe.text;
  return stufe.text;
};

const RIM_ANKER = "he fills the frame, his buttocks toward the camera, she is small behind him with only her head and shoulders below his hips, his penis hangs soft below, not in use";

const RIM_HAND_ANKER = "he fills the frame, his buttocks toward the camera, she is small behind him with only her head and shoulders below his hips, his shaft hangs below in frame with her fist closed on it";

const RIM_TEXT = "she licks his ass, mouth open, tongue out long and flat on his anus, saliva running down to his scrotum";

const RIM_HAND_TEXT = "she licks his ass and strokes him at once, her tongue flat on his anus, her fist closed around his shaft right beside her face, slow pulls with the wrist, pre-cum at the tip, tongue and fist in the same frame";

const kontaktSatz = (wahl) => {
  const a = AKTE.find((x) => x.id === wahl?.akt);
  if (!a) return "";
  const tiefe = einfuhrSatz(wahl);
  const t = toyVon(wahl?.toy);
  if (a.werkzeug === "zunge") {
    const text = a.id === "rimming_hand" ? RIM_HAND_TEXT : RIM_TEXT;
    const stufe = D_ZUNGE[wahl?.tiefe ?? 1] || D_ZUNGE[0];
    const eigen = a.id === "rimming_selbst" ? "his own fist around his shaft beside her face, thumb up" : "";
    const hand = a.id === "rimming_hand" ? "her fist stays on the shaft while she licks, both visible" : "";
    return [text, stufe.text, hand, eigen, "his scrotum hanging beside her mouth"].filter(Boolean).join(", ");
  }
  const teile = [a.text];
  if (a.werkzeug === "toy") {
    teile.push(t ? t.text : a.id === "gurt" ? "a black strap-on harness with a slim dildo" : a.id === "plug" ? "a small steel plug" : "a toy");
  }
  if (a.werkzeug === "finger") {
    const n = wahl?.anzahl || (a.id === "fingern_a" ? 1 : 2);
    teile.push(`${n === 1 ? "one finger" : `${n} fingers`}, ${wahl?.hand === "l" ? "left" : "right"} hand, thumb on her clitoris`);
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
  rimming_selbst: { sie: "her hands flat on his thighs", er: "" },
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
  if (a.werkzeug === "finger" && a.hand === "er") return kuerze("his free hand flat on her belly or hip", erFrei);
  if (a.werkzeug === "finger" && a.hand === "sie") return kuerze("her free hand on her breast or thigh", sieFrei);
  if (a.werkzeug === "toy") {
    return [kuerze("her one hand on the toy", sieFrei), kuerze("her other hand on her thigh", sieFrei - 1)].filter(Boolean).join(", ");
  }
  const w = HAENDE[a.id];
  if (w) return [kuerze(w.sie, sieFrei), kuerze(w.er, erFrei)].filter(Boolean).join(", ");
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

export const nachziehen = (wahl) => {
  const neu = { ...wahl };
  const a = AKTE.find((x) => x.id === neu.akt);
  const quellen = quellenFuer(neu);
  if (!quellen.includes(Number(neu.quelle))) neu.quelle = quellen[0] ?? 2;
  if (allein(neu) || Number(neu.quelle) === 1) neu.kopf = "verdeckt";
  else if (!neu.kopf) neu.kopf = "verdeckt";
  if (!a) {
    neu.haltung = null;
    neu.toy = null;
    neu.tiefe = 0;
    neu.anzahl = 2;
    neu.cam = migriereCam(neu.cam);
    return neu;
  }
  const h = haltungVon(neu.haltung);
  if (h && !haltungenFuer(neu.ort, neu.akt).some((x) => x.id === h.id)) neu.haltung = null;
  const tiefen = tiefenFuer(neu.akt, neu.toy);
  if (!a.tiefe || !tiefen.length) neu.tiefe = 0;
  else if (!Number.isInteger(neu.tiefe) || neu.tiefe < 0) neu.tiefe = 0;
  else if (neu.tiefe > tiefen.length - 1) neu.tiefe = tiefen.length - 1;
  if (a.werkzeug !== "toy") neu.toy = null;
  else if (!toyVon(neu.toy) && !["plug", "gurt"].includes(neu.akt)) {
    const passend = toysFuer(a.loch);
    if (passend.length) neu.toy = passend[0].id;
  }
  if (a.werkzeug !== "finger") neu.anzahl = 2;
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
  if (!wahl?.akt) fehlt.push("Handlung");
  if (wahl?.akt && !wahl?.haltung) fehlt.push("Stellung");
  if (!allein(wahl) && Number(wahl?.quelle) !== 1 && !wahl?.kopf) fehlt.push("Kopf");
  const a = AKTE.find((x) => x.id === wahl?.akt);
  if (a?.werkzeug === "toy" && !wahl?.toy && !["plug", "gurt"].includes(wahl?.akt)) fehlt.push("Toy");
  return fehlt;
};

export const vorschauText = (wahl) => {
  const cam = CAMS.find((c) => c.id === camId(wahl));
  const ort = ORTE.find((o) => o.id === wahl?.ort);
  const a = AKTE.find((x) => x.id === wahl?.akt);
  const h = haltungVon(wahl?.haltung);
  const art = SPIELARTEN.find((s) => s.id === wahl?.spielart);
  const quelle = QUELLEN.find((q) => q.id === Number(wahl?.quelle));
  const plan = refPlan(wahl);
  const zeilen = [];
  zeilen.push(`Standpunkt: ${cam ? `${cam.gruppe} – ${cam.label}` : "offen"}`);
  zeilen.push(`Aufnahme: ${quelle?.label || "offen"}`);
  zeilen.push(`Personen: ${art?.label || "offen"} – ${wahl?.sieSet?.name || "offen"}${allein(wahl) ? ", kein Mann" : ` und ${wahl?.erSet?.name || "du"}`}`);
  zeilen.push(`Basis: ${plan.base ? "ihr Bild" : "fehlt"} · Referenz: ${plan.er.length ? "sein Bild" : allein(wahl) ? "keine" : "fehlt"}`);
  zeilen.push(`Maß: ${allein(wahl) || OHNE_PENIS.includes(wahl?.akt) ? "kein Penis im Bild" : PENIS_MASS_TEXT}`);
  if (!allein(wahl) && Number(wahl?.quelle) !== 1) zeilen.push(`Dein Kopf: ${KOPF.find((k) => k.id === wahl?.kopf)?.label || "offen"}`);
  zeilen.push(`Ort: ${ort?.label || "offen"}`);
  zeilen.push(`Handlung: ${a?.label || "offen"}`);
  zeilen.push(`Stellung: ${h?.label || "offen"}`);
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

export const buildPrompt = (wahl) => {
  const ort = ORTE.find((o) => o.id === wahl?.ort);
  const h = haltungVon(wahl?.haltung);
  const a = AKTE.find((x) => x.id === wahl?.akt);
  const lochR = a?.loch === "r";
  const teile = [];
  if (lochR) {
    teile.push(personenText(wahl));
    teile.push(a.id === "rimming_hand" ? RIM_HAND_ANKER : RIM_ANKER);
  }
  teile.push(kameraText(wahl));
  teile.push(FORMAT[formatFuer(camId(wahl))]);
  if (Number(wahl?.quelle) === 1 && !allein(wahl) && camId(wahl) !== "koerper") teile.push(POV_KOERPER);
  if (!lochR) teile.push(personenText(wahl));
  if (!allein(wahl) && wahl?.kopf && Number(wahl?.quelle) !== 1) teile.push(kopfSatz(wahl.kopf));
  if (ort) teile.push(ort.text);
  if (h) teile.push(h.text);
  if (a) teile.push(kontaktSatz(wahl));
  if (!allein(wahl) && !OHNE_PENIS.includes(wahl?.akt) && (!lochR || a?.id === "rimming_hand")) teile.push(PENIS_MASS);
  if (!allein(wahl) && RICHTUNG[wahl?.spielart]) teile.push(RICHTUNG[wahl?.spielart]);
  teile.push(gesichtsEnglisch(wahl));
  if (wahl?.ausdruck) teile.push(ausdruckSatz(wahl.ausdruck));
  teile.push(haendeText(wahl));
  teile.push(refsText(wahl));
  teile.push((allein(wahl) ? MOTIV_ALLEIN : MOTIV_FEST).join(", "));
  if (wahl?.squirt) teile.push(squirtSatz(wahl.squirt));
  if (!allein(wahl) && wahl?.sperma) teile.push(spermaSatz(wahl.sperma));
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
  if (h?.gesicht === "pflicht") liste.push(...NEGGESICHT);
  if (wahl?.kopf === "verdeckt" && !allein(wahl)) liste.push("no male face", "no male head in frame");
  liste.push(...(NEGQUELLE[Number(wahl?.quelle)] || []));
  if (wahl?.akt === "neunundsechzig") liste.push(...NEGKOPF);
  if (["neunundsechzig", "lecken", "lecken_fingern"].includes(wahl?.akt)) liste.push(...NEGKUSS);
  if (a?.werkzeug === "penis" && a?.tiefe) liste.push(...NEGEINFUHR.filter((n) => (wahl?.tiefe ?? 0) > 0 || !n.includes("waiting at the entrance")));
  if (a?.werkzeug === "penis") liste.push(...NEGPENIS);
  if (a?.werkzeug === "finger") {
    liste.push(...NEGFINGER.filter((n) => {
      if (n.includes("at the entrance only") && (wahl?.tiefe ?? 0) === 0) return false;
      if (n.includes("no spread fingers") && /spread/i.test(h?.text || "")) return false;
      return true;
    }));
  }
  if (a?.werkzeug === "zunge") liste.push(...NEGRIM);
  if (wahl?.akt === "rimming_hand") liste.push(...NEGRIM_HAND);
  if (wahl?.akt === "blasen") {
    liste.push(...NEGMUND);
    if ((wahl?.tiefe ?? 0) > 0) liste.push("no penis outside her mouth");
  }
  if (a?.loch === "a" && a.werkzeug !== "toy" && !t) liste.push(...NEGANAL);
  if (a?.werkzeug === "toy") {
    const tief = wahl?.tiefe ?? 0;
    const stufe = tiefenFuer(wahl?.akt, wahl?.toy)[tief]?.id;
    const sitzt = tief > 0 && !["anreiben", "eingang", "klit"].includes(stufe);
    liste.push(...NEGTOY.filter((n) => sitzt || !n.includes("held in the hand")));
    if (!t || /dildo/i.test(t.id)) liste.push(...NEGDILDO);
    if (t && /vib/i.test(t.id)) liste.push("no vibrator hanging in the air", "no gap between vibrator and body");
    if (t && /gurt|strap/i.test(t.id)) liste.push("no strap-on hanging in front of the body", "no gap between harness and body");
    if (t && kettenToy(t)) liste.push(...NEGKETTE);
    if (t && /plug/i.test(t.id)) liste.push(...NEGPLUG);
  }
  if (wahl?.ausdruck) liste.push(...NEGAUSDRUCK.filter((n) => !(n.includes("no smiling") && /laugh/i.test(h?.text || ""))));
  if (wahl?.squirt) liste.push(...NEGSQUIRT);
  if (!allein(wahl) && wahl?.sperma) liste.push(...NEGSPERMA);
  liste.push(...NEGACHSE, ...NEGARM, ...ART_NEG, ...ACHSE_NEG);
  if (!istEdge(camId(wahl))) liste.push(...ANSCHNITT_NEG);
  return schneideListe(liste, NEG_MAX).join(", ");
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
  const spur = SPUREN.find(([, re]) => re.test(text))?.[0] || null;
  if (allein(wahl) && spur && ["penis", "mund", "finger"].includes(spur) && !/no man/i.test(text)) {
    text = text.replace(/^([^,]+),/, `$1, exactly one woman, no man,`);
    ergaenzt.push("Personenzahl ergänzt");
  }
  if (lochR && !/his buttocks toward the camera/i.test(text)) {
    text = `${text}, ${a.id === "rimming_hand" ? RIM_HAND_ANKER : RIM_ANKER}`;
    ergaenzt.push("Bildflächen-Anker ergänzt");
  }
  const tiefen = a?.tiefe ? tiefenFuer(wahl?.akt, wahl?.toy) : [];
  const stufe = tiefen[wahl?.tiefe ?? 0];
  const erwartet = stufe ? (a.werkzeug === "penis" ? (a.loch === "a" ? ANAL_ANKER : TIEFE_ANKER)[wahl?.tiefe ?? 0] || stufe.text : stufe.text) : "";
  if (erwartet && !text.includes(erwartet)) {
    text = `${text}, ${erwartet}`;
    ergaenzt.push("Tiefe ergänzt");
  }
  if (a?.werkzeug === "penis" && a.tiefe && (wahl?.tiefe ?? 1) > 0) {
    const loch = a.loch === "a" ? "anus" : "vagina";
    if (!new RegExp(`inside her ${loch}`).test(text)) {
      text = `${text}, his penis is inside her ${loch}, not in front of her`;
      ergaenzt.push("Eindringen ergänzt");
    }
    if (!/pelvis|hips in line/i.test(text)) {
      text = `${text}, his pelvis square behind the shaft, hips in line`;
      ergaenzt.push("Becken ergänzt");
    }
  }
  if (wahl?.akt === "rimming_hand") {
    if (!/fist|strokes|stroking/i.test(text)) {
      text = `${text}, her fist closed around his shaft beside her face`;
      ergaenzt.push("Hand am Schaft ergänzt");
    }
    if (!/tongue/i.test(text)) {
      text = `${text}, her tongue flat on his anus`;
      ergaenzt.push("Zunge am After ergänzt");
    }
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
  if (lochR && !/no face in front of his hips/i.test(neg)) {
    neg = [neg, ...NEGRIM].filter(Boolean).join(", ");
    ergaenzt.push("Rimming-Negative ergänzt");
  }
  if (wahl?.akt === "toy_a") {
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