// src/lib/promptNeu.js
// Bibliothek fuer den Baukasten: Daten, Regeln, Prompt-Bau, Vorschau, Pruefung.
// Reihenfolge im Prompt: Kamera, Format, Personen, Mass, Gesicht, Ort, Handlung,
// Stellung, Haende, Referenzen, Motiv, Fluessigkeit.
// Gekuerzt wird nur am Ende und nie mitten im Wort.

export const GRENZE = 1000;
export const NEG_MAX = 600;

// ---------------------------------------------------------------- Helfer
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
  e && typeof e === "object" ? { wert: e.id, text: e.label, ...e } : { wert: e, text: String(e) };

export const kurz = (text, max = 90) => {
  const s = String(text || "");
  return s.length > max ? s.slice(0, max - 1).trimEnd() + "…" : s;
};

// ---------------------------------------------------------------- Spielart
export const SPIELARTEN = [
  { id: "allein", label: "Sie allein" },
  { id: "paar", label: "Ich beide" },
];
export const spielarten = SPIELARTEN;
export const spielartenFuer = SPIELARTEN;

// Es gibt nur einen Allein-Fall: eine Frau, kein Mann, kein Penis.
// Die POV-Kameras holen ihren Text aus ALLEIN_KAMERA.
export const allein = (wahl) =>
  (wahl?.spielart || (wahl?.erSet ? "paar" : "allein")) === "allein";
export const alleinPov = () => false;

export const camId = (wahl) => wahl?.cam || wahl?.kamera || "ich_koerper";

// Eine Oeffnung, eine Sache: Toy und Finger schliessen sich im selben Loch aus.
export const oeffnungVon = (akt) => {
  const id = typeof akt === "string" ? akt : akt?.id;
  if (!id || id === "selbst" || id === "masturbiert") return null;
  return id.endsWith("_a") ? "a" : id.endsWith("_v") ? "v" : null;
};

export const ohneGleicheOeffnung = (liste, akt) => {
  const o = oeffnungVon(akt);
  if (!o) return liste;
  return liste.filter((e) => oeffnungVon(e) !== o && oeffnungVon(e) !== null);
};

// ---------------------------------------------------------------- Negative
export const NEGEINZEL = [
  "no second man",
  "no third hand",
  "no second penis",
  "no other person in frame",
  "exactly one man and one woman",
];

export const NEGALLEIN = [
  "no man",
  "no male torso",
  "no male head",
  "no male arm",
  "no male leg",
  "no second person",
  "no penis in frame",
  "no hand without an owner",
];

export const NEGKOPF = ["no second head", "no second woman", "exactly two heads in frame"];

export const NEGKUSS = ["no kissing mouth", "no tongue in her mouth", "no lips apart"];

export const NEGMUND = [
  "no second penis at her cheek",
  "no penis outside her mouth",
  "no tongue out under the shaft",
  "no closed lips over the glans",
  "no shaft in front of her face",
  "no hand covering the mouth",
];

export const NEGEINFUHR = [
  "no shaft lying flat on her belly",
  "no gap between his pelvis and her body",
  "no glans waiting at the entrance",
  "no penis in front of her instead of inside her",
  "no pelvis pulled back",
];

export const NEGFINGER = [
  "no fingers in her mouth",
  "no hand at her cheek",
  "no fingers on her belly instead of inside",
  "no fingers in the wrong hole",
  "no spread fingers, no fist",
];

export const NEGPENIS = [
  "no bent glans",
  "no swollen shaft",
  "no missing thumb",
  "no thick shaft",
  "no oversized glans",
  "no shaft thicker than a thumb",
  "no absurdly long shaft",
  "no exaggerated porn size",
];

export const NEGACHSE = ["no twisted torso", "no head turned backwards", "no impossible hip angle"];
export const NEGARM = ["no arm through the body", "no third arm", "no hand without an owner"];

export const NEGTOY = [
  "no toy held in the hand instead of inserted",
  "no toy floating",
  "no second toy",
  "no toy with the base inside",
];

export const NEGDILDO = [
  "no dildo hanging in front of the body",
  "no dildo pointing sideways",
  "no gap between dildo and body",
];

export const NEGKETTE = [
  "no chain lying on her back",
  "no chain bunched up outside",
  "no gap between chain and body",
  "no chain through the wrong hole",
];

export const NEGREF = ["no different body", "no different face", "no other woman"];
export const NEGGESICHT = ["no cropped face", "no face turned away"];
export const TIEFE_NEG = ["no glans outside the body"];
export const ART_NEG = ["no wrong hole", "no second act"];
export const ACHSE_NEG = ["no wrong angle"];
export const ANSCHNITT_NEG = ["no cropped limbs", "no cut off head"];
export const NEGSPERMA = ["no cum", "no white drops on the skin"];
export const NEGSQUIRT = ["no squirting"];
export const NEGAUSDRUCK = ["no smiling", "no neutral blank face", "no looking away"];

// Mass: eigenes Feld, steht immer frueh und wird nicht gekuerzt.
// Zentimeter plus Vergleichsgegenstand, damit das Modell die Groesse greift.
export const PENIS_MASS =
  "his penis about 17 cm erect, a little longer than a smartphone, girth average, not thick, glans proportionate to the shaft";

export const PENIS_MASS_TEXT = "etwa 17 cm, etwas länger als ein Handy, normaler Umfang";

export const MOTIV_FEST = [
  "amateur photo, real skin with pores and small flaws",
  "shot on a phone, slightly soft, natural window light",
  "no studio look, no glossy skin, no plastic",
  "both shaved smooth, shaft, scrotum, pubis and vulva hairless",
];

export const MOTIV_ALLEIN = [
  "amateur photo, real skin with pores and small flaws",
  "shot on a phone, slightly soft, natural window light",
  "no studio look, no glossy skin, no plastic",
  "vulva hairless, no hair",
];

export const MOTIV_ALLEIN_POV = MOTIV_ALLEIN;

// ---------------------------------------------------------------- Orte
// k = Platzklasse: lie, vier, kante, sitz, sitz_hoch, steh, wand, auto
export const ORTE = [
  { id: "bett", label: "Bett", k: ["lie", "kante", "sitz"], text: "on a bed with white sheets" },
  { id: "bettkante", label: "Bettkante", k: ["kante"], text: "over the edge of the bed, floor in front" },
  { id: "sofa", label: "Sofa", k: ["lie", "sitz", "kante"], text: "on a sofa with worn fabric" },
  { id: "stuhl", label: "Stuhl", k: ["sitz"], text: "on a wooden chair" },
  { id: "tisch", label: "Tischkante", k: ["sitz_hoch"], text: "sitting on the edge of a table" },
  { id: "wand", label: "Wand", k: ["steh", "wand"], text: "standing against a wall" },
  { id: "dusche", label: "Dusche", k: ["steh", "sitz"], text: "in a tiled shower, water running" },
  { id: "badewanne", label: "Badewanne", k: ["lie", "sitz"], text: "in an empty bathtub" },
  { id: "boden", label: "Boden", k: ["lie", "vier"], text: "on a rug on the floor" },
  { id: "wiese", label: "Wiese", k: ["lie", "vier"], text: "on a blanket in the grass" },
  { id: "treppe", label: "Treppe", k: ["sitz", "kante"], text: "on a stair step" },
  { id: "auto", label: "Auto", k: ["sitz", "lie"], text: "on the back seat of a car, door open" },
];

// ---------------------------------------------------------------- Haltungen
// gesicht: vorn | schulter | nein ; steht: er bleibt aufrecht daneben
export const HALTUNGEN = [
  { id: "ruecken", label: "Sie liegt auf dem Rücken", k: ["lie"], gesicht: "vorn", text: "she lies on her back, legs open, he between her thighs" },
  { id: "bauch", label: "Sie liegt auf dem Bauch", k: ["lie"], gesicht: "nein", text: "she lies on her stomach, hips raised on a pillow" },
  { id: "seite", label: "Sie liegt auf der Seite", k: ["lie"], gesicht: "schulter", text: "she lies on her side, top leg pulled up" },
  { id: "seite_vorn", label: "Sie liegt auf der Seite, zu dir", k: ["lie"], gesicht: "vorn", text: "she lies on her side facing the camera, top leg lifted" },
  { id: "kante_lie", label: "Sie liegt an der Kante", k: ["kante"], gesicht: "vorn", text: "she lies on her back at the edge, hips at the edge, legs hanging" },
  { id: "kante_sitz", label: "Sie sitzt an der Kante", k: ["kante"], gesicht: "vorn", text: "she sits at the edge, legs apart and hanging down" },
  { id: "vier", label: "Sie ist auf allen vieren", k: ["vier"], gesicht: "nein", text: "she is on all fours, back arched, face low" },
  { id: "vier_vorn", label: "Sie ist auf allen vieren, zu dir", k: ["vier"], gesicht: "vorn", text: "she is on all fours, face lifted to the camera" },
  { id: "sitz_lehn", label: "Sie sitzt angelehnt", k: ["sitz"], gesicht: "vorn", text: "she leans back, legs apart, one foot on the seat" },
  { id: "sitz_vorn", label: "Sie sitzt breitbeinig", k: ["sitz", "sitz_hoch"], gesicht: "vorn", text: "she sits with both legs wide apart, feet on the floor" },
  { id: "sitz_hoch", label: "Sie sitzt auf der Kante", k: ["sitz_hoch"], gesicht: "vorn", text: "she sits up on the edge, thighs apart, feet dangling" },
  { id: "hocke", label: "Sie hockt", k: ["steh", "lie"], gesicht: "vorn", text: "she squats down, heels lifted, knees wide" },
  { id: "steh_beugt", label: "Sie steht vorn über gebeugt", k: ["steh", "wand"], gesicht: "nein", text: "she stands bent forward, hands on her knees, back to him" },
  { id: "steh_wand", label: "Sie steht an der Wand", k: ["wand", "steh"], gesicht: "schulter", text: "she stands against the wall, palms flat, hips pushed back" },
  { id: "steh_ein_bein", label: "Sie steht auf einem Bein", k: ["steh", "wand"], gesicht: "vorn", text: "she stands on one leg, the other lifted and held open" },
  { id: "knie", label: "Sie kniet aufrecht", k: ["lie", "kante", "steh", "sitz"], gesicht: "vorn", text: "she kneels upright, thighs apart, hands on her thighs" },
  { id: "knie_vorn", label: "Sie kniet vorn über", k: ["lie", "kante"], gesicht: "nein", text: "she kneels bent forward, chest low, hips up" },
  { id: "ruecken_an", label: "Sie lehnt mit dem Rücken an dir", k: ["steh", "sitz", "lie"], gesicht: "vorn", text: "her back against his chest, both facing the camera" },
  { id: "auto_sitz", label: "Sie sitzt im Auto", k: ["auto"], gesicht: "vorn", text: "she sits on the back seat, door open, legs out" },
];

export const haltungSatz = (id) => HALTUNGEN.find((h) => h.id === id)?.text || "";
export const haltungLabel = (id) => HALTUNGEN.find((h) => h.id === id)?.label || "";

// ---------------------------------------------------------------- Tiefe
export const TIEFE_TEXT = { 0: "nur die Eichel", 1: "halb", 2: "ganz", 3: "Anschlag" };

// Anker nur fuer den Penis. Toys haben ihre eigene Laengenliste.
export const TIEFE_ANKER = {
  0: "only the glans at the wet entrance, the shaft outside and fully visible",
  1: "his glans and the front half of his shaft inside, the back half outside and glossy",
  2: "his whole shaft inside to the base, no shaft visible between the bodies, her flesh stretched around his base",
  3: "pressed in to the hilt, his pelvis digs in, his scrotum resting against her",
};

export const D_PENIS = [
  { id: "eichel", label: "nur die Eichel", text: "only the glans at the entrance, nothing inside yet" },
  { id: "halb", label: "halb", text: "half the shaft inside" },
  { id: "ganz", label: "ganz", text: "his whole shaft inside to the base" },
  { id: "anschlag", label: "Anschlag", text: "pressed in to the hilt" },
];

export const D_FINGER = [
  { id: "eingang", label: "am Eingang", text: "fingertips only at the entrance" },
  { id: "halb", label: "halb", text: "fingers halfway in" },
  { id: "ganz", label: "ganz", text: "fingers all the way in, knuckles at the entrance" },
];

export const D_PLUG = [
  { id: "anreiben", label: "anreiben", text: "the plug resting at the entrance, not in yet" },
  { id: "halb", label: "halb", text: "the plug halfway in, the base still outside" },
  { id: "ganz", label: "ganz", text: "the plug all the way in, only the base outside" },
];

export const D_KETTE = [
  { id: "kurz", label: "kurz", text: "only the first three links inside, the chain hanging out in one straight line" },
  { id: "mittel", label: "mittel", text: "half the chain inside, the links in one straight line, the rest hanging straight out" },
  { id: "lang", label: "lang", text: "the chain in to the ring, only the ring and a short piece hanging out" },
];

export const D_DILDO = [
  { id: "eichel", label: "nur die Spitze", text: "only the tip of the dildo at the entrance" },
  { id: "halb", label: "halb", text: "half the dildo inside" },
  { id: "ganz", label: "ganz", text: "the dildo all the way in to the base" },
];

export const D_STRAP = [
  { id: "anreiben", label: "anreiben", text: "the strap-on resting at the entrance" },
  { id: "halb", label: "halb", text: "the strap-on halfway in" },
  { id: "ganz", label: "ganz", text: "the strap-on all the way in, the harness against her" },
];

// ---------------------------------------------------------------- Finger
export const FINGER = [
  { id: "v1", label: "ein Finger, vorn", wer: "sie", loch: "v", max: 1 },
  { id: "v2", label: "zwei Finger, vorn", wer: "sie", loch: "v", max: 2 },
  { id: "a1", label: "ein Finger, hinten", wer: "sie", loch: "a", max: 1 },
  { id: "a2", label: "zwei Finger, hinten", wer: "sie", loch: "a", max: 2 },
];

// ---------------------------------------------------------------- Toys
export const TOYS = [
  { id: "vib_klein", label: "Kleiner Vibrator", oeffnung: ["v"], text: "a small pink vibrator with a smooth surface" },
  { id: "dildo_glas", label: "Glasdildo", oeffnung: ["v", "a"], text: "a clear glass dildo with a rounded tip" },
  { id: "plug_metall", label: "Metallplug", oeffnung: ["a"], text: "a small steel plug with a round base" },
  { id: "plug_silikon", label: "Silikonplug", oeffnung: ["a"], text: "a black silicone plug, matte surface" },
  { id: "analkette", label: "Analkette", oeffnung: ["a"], text: "a thin silver anal chain with round beads and a ring at the end" },
  { id: "gurt", label: "Umschnallgurt", oeffnung: ["v", "a"], text: "a black strap-on harness with a slim dildo" },
];

export const toySatz = (id) => TOYS.find((t) => t.id === id)?.text || "";

// ---------------------------------------------------------------- Handlungen
// k = erlaubte Platzklassen ; loch = Oeffnung ; hand/mund = wer belegt ist
export const AKTE = [
  { id: "penis_v", label: "Vaginal", k: ["lie", "kante", "sitz", "sitz_hoch", "vier", "steh", "wand", "auto"], loch: "v", werkzeug: "penis", tiefe: true, text: "his penis enters her vagina" },
  { id: "penis_a", label: "Anal", k: ["lie", "kante", "sitz", "sitz_hoch", "vier", "steh", "wand"], loch: "a", werkzeug: "penis", tiefe: true, text: "his penis enters her anus" },
  { id: "anreiben", label: "Anreiben", k: ["lie", "kante", "sitz", "steh", "wand", "vier"], loch: "v", werkzeug: "penis", text: "his shaft rubs along her vulva, glans at the clitoris, not inside" },
  { id: "blasen", label: "Blasen", k: ["lie", "kante", "sitz", "sitz_hoch", "steh", "wand"], loch: "m", werkzeug: "mund", mund: "sie", tiefe: true, text: "she takes his penis in her mouth, lips sealed around the shaft" },
  { id: "lecken", label: "Lecken", k: ["lie", "kante", "sitz", "vier"], loch: "v", werkzeug: "mund", mund: "er", text: "his mouth on her vulva, tongue flat on the clitoris" },
  { id: "neunundsechzig", label: "69", k: ["lie", "kante"], loch: "v", werkzeug: "mund", mund: "beide", text: "she lies on top of him, his mouth at her vulva, her mouth at his shaft" },
  { id: "handjob", label: "Handjob", k: ["lie", "kante", "sitz", "steh"], loch: "m", werkzeug: "hand", hand: "sie", text: "her fist closed around his shaft, slow strokes" },
  { id: "er_fingert_v", label: "Er fingert sie", k: ["lie", "kante", "sitz", "steh", "wand"], loch: "v", werkzeug: "finger", hand: "er", text: "his fingers inside her vagina" },
  { id: "er_fingert_a", label: "Er fingert sie anal", k: ["lie", "kante", "vier"], loch: "a", werkzeug: "finger", hand: "er", text: "his fingers inside her anus" },
  { id: "fingern_v", label: "Sie fingert sich", k: ["lie", "kante", "sitz", "sitz_hoch", "vier", "steh", "bad"], loch: "v", werkzeug: "finger", hand: "sie", text: "she fingers her own vagina" },
  { id: "fingern_a", label: "Sie fingert sich im Po", k: ["lie", "kante", "vier", "sitz"], loch: "a", werkzeug: "finger", hand: "sie", text: "she fingers her own anus" },
  { id: "toy_v", label: "Toy in der Vagina", k: ["lie", "kante", "sitz", "sitz_hoch", "vier", "steh"], loch: "v", werkzeug: "toy", text: "a toy inside her vagina" },
  { id: "toy_a", label: "Toy im Po", k: ["lie", "kante", "vier", "sitz"], loch: "a", werkzeug: "toy", text: "a toy inside her anus" },
  { id: "selbst", label: "Selbstbefriedigung", k: ["lie", "kante", "sitz", "vier", "steh"], loch: "v", werkzeug: "finger", hand: "sie", text: "she masturbates herself" },
];

export const aktSatz = (id) => AKTE.find((a) => a.id === id)?.text || "";
export const aktLabel = (id) => AKTE.find((a) => a.id === id)?.label || "";

// ---------------------------------------------------------------- Kamera
export const CAMS = [
  { id: "ich_koerper", label: "über meinen Körper", gruppe: "Ich filme", klasse: "selbst", gesicht: "nein" },
  { id: "ich_nah", label: "ganz nah dran", gruppe: "Ich filme", klasse: "nah", gesicht: "nein" },
  { id: "ich_oben", label: "von oben herab", gruppe: "Ich filme", klasse: "oben", gesicht: "vorn" },
  { id: "ich_seitlich", label: "von der Seite", gruppe: "Ich filme", klasse: "seitlich", gesicht: "schulter" },
  { id: "handy_neben", label: "Handy neben uns", gruppe: "Handy steht", klasse: "seitlich", gesicht: "schulter" },
  { id: "handy_vorn", label: "Handy vor uns", gruppe: "Handy steht", klasse: "vorn", gesicht: "vorn" },
  { id: "handy_hinten", label: "Handy hinter uns", gruppe: "Handy steht", klasse: "hinten", gesicht: "nein" },
  { id: "sie_handy", label: "Sie hält das Handy", gruppe: "Sie filmt", klasse: "sie", gesicht: "vorn" },
];

export const KAMERA_TEXT = {
  ich_koerper: "POV from his hand, her body filling the frame, his pelvis and penis low at the bottom edge",
  ich_nah: "macro, camera close to the contact point, only that spot sharp, no face",
  ich_oben: "POV from above, her face tipped up at the top looking into the lens, her hand between her legs below, his one thigh at the edge",
  ich_seitlich: "phone at her side, both bodies in profile",
  handy_neben: "phone standing beside them, whole scene in frame",
  handy_vorn: "phone standing in front, both faces and the contact point in frame",
  handy_hinten: "phone standing behind her, looking down her back",
  sie_handy: "she holds the phone herself, frontal, slightly crooked, her arm at the edge",
};

export const ALLEIN_KAMERA = {
  ich_koerper: "POV from her hand over her own body, her body filling the frame, no man",
  ich_nah: "macro, camera close to her vulva, only that spot sharp, no face",
  ich_oben: "POV from above, her face tipped up at the top looking into the lens, her hand between her legs below, no man",
  ich_seitlich: "phone beside her on the bed, her body in profile, no man",
  handy_neben: "phone standing beside her, her whole body in frame, she is alone",
  handy_vorn: "phone standing in front of her, her face and body in frame, she is alone",
  handy_hinten: "phone standing behind her, looking down her back at her hand",
  sie_handy: "she holds the phone herself, frontal from her hand, she is alone",
};

export const kameraText = (wahl) => {
  if (allein(wahl)) return ALLEIN_KAMERA[camId(wahl)] || ALLEIN_KAMERA.ich_koerper;
  return KAMERA_TEXT[camId(wahl)] || KAMERA_TEXT.ich_koerper;
};

export const FORMAT = { quer: "horizontal 4:3", hoch: "vertical 9:16", quadrat: "square 1:1" };

export const formatFuer = (cam) => {
  const id = typeof cam === "string" ? cam : cam?.id;
  if (id === "ich_nah") return "quer";
  if (id === "handy_neben" || id === "handy_vorn" || id === "handy_hinten") return "hoch";
  if (id === "sie_handy") return "hoch";
  return "hoch";
};

export const AUFNAHME = CAMS;

// ---------------------------------------------------------------- Ausdruck
export const AUSDRUCK = [
  { id: "leise", label: "leise", text: "mouth open, quiet moaning" },
  { id: "laut", label: "laut", text: "mouth wide open, loud moaning, eyes squeezed" },
  { id: "konzentriert", label: "konzentriert", text: "brows drawn, lips pressed, eyes down at the contact point" },
  { id: "vertraeumt", label: "verträumt", text: "eyes half closed, soft lips, dreamy look" },
  { id: "blick", label: "Blick in die Linse", text: "eyes locked into the lens" },
];

export const ausdruckSatz = (id) => AUSDRUCK.find((a) => a.id === id)?.text || "";

// ---------------------------------------------------------------- Fluessigkeit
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

// ---------------------------------------------------------------- Sichtbarkeit
export const SICHTBAR = {
  ich_koerper: ["v", "a"],
  ich_nah: ["v", "a"],
  ich_oben: ["v", "a"],
  ich_seitlich: ["v", "a"],
  handy_neben: ["v", "a"],
  handy_vorn: ["v", "a"],
  handy_hinten: ["a"],
  sie_handy: ["v", "a"],
};

export const EDGE = ["ich_nah", "ich_koerper"];
export const istEdge = (cam) => EDGE.includes(typeof cam === "string" ? cam : cam?.id);
export const zeigbar = (cam, loch) => (SICHTBAR[typeof cam === "string" ? cam : cam?.id] || []).includes(loch);
export const moeglich = (wert) => wert !== null && wert !== undefined && wert !== "";

export const kameraNach = (akt) => {
  const w = AKTE.find((a) => a.id === akt)?.werkzeug;
  if (w === "penis") return ["ich_koerper", "ich_oben", "handy_neben"];
  if (w === "mund") return ["ich_oben", "handy_vorn", "ich_seitlich"];
  return ["ich_oben", "ich_nah", "handy_vorn"];
};

// ---------------------------------------------------------------- Filter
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

export const haltungenFuer = (ort, akt) => {
  const o = ORTE.find((x) => x.id === ort);
  const a = AKTE.find((x) => x.id === akt);
  return HALTUNGEN.filter((h) => {
    const passtOrt = !o || h.k.some((k) => o.k.includes(k));
    const passtAkt = !a || h.k.some((k) => a.k.includes(k));
    return passtOrt && passtAkt;
  });
};

export const haltungenFuerAkt = (akt) => haltungenFuer(null, akt);

export const quellenFuer = (wahl) => {
  const a = AKTE.find((x) => x.id === wahl?.akt);
  const raus = [];
  if (!a || a.hand !== "sie") raus.push(1);
  raus.push(2);
  if (!a || a.mund !== "sie") raus.push(3);
  return raus;
};

export const toysFuer = (loch) => TOYS.filter((t) => t.oeffnung.includes(loch));

export const werkzeugFuer = (akt) => AKTE.find((a) => a.id === akt)?.werkzeug || null;
export const werkzeugArt = (wahl) => werkzeugFuer(wahl?.akt);

const kettenToy = (t) => /kette/i.test(`${t?.label || ""} ${t?.id || ""}`);
const gurtToy = (t) => /gurt|strap/i.test(`${t?.label || ""} ${t?.id || ""}`);

export const tiefenFuer = (akt, toy) => {
  const a = AKTE.find((x) => x.id === akt);
  if (a?.werkzeug === "toy" || toy) {
    const t = TOYS.find((x) => x.id === toy);
    if (t) {
      if (kettenToy(t)) return D_KETTE;
      if (gurtToy(t)) return D_STRAP;
      return t.oeffnung.includes("a") ? D_PLUG : D_DILDO;
    }
  }
  if (a?.werkzeug === "penis") return a.id === "anreiben" ? D_PENIS.slice(0, 1) : D_PENIS;
  if (a?.werkzeug === "finger") return D_FINGER;
  if (a?.werkzeug === "mund") return D_FINGER;
  return [];
};

export const kamerasFuer = (akt, ort, haltung, quelle) => {
  const loch = AKTE.find((a) => a.id === akt)?.loch;
  const alle = allein({ spielart: quelle === 1 ? "paar" : "paar" }) ? CAMS : CAMS;
  return alle.filter((c) => (loch ? zeigbar(c.id, loch) || c.klasse === "oben" : true));
};

export const kamerasSortiert = (liste, akt) => {
  const vor = kameraNach(akt);
  return [...liste].sort((a, b) => {
    const ia = vor.indexOf(a.id);
    const ib = vor.indexOf(b.id);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });
};

// ---------------------------------------------------------------- Texte
const gesichtLage = (wahl) => {
  const h = HALTUNGEN.find((x) => x.id === wahl?.haltung);
  if (!h) return "face free, natural";
  if (h.gesicht === "vorn") return "her face in frame";
  if (h.gesicht === "schulter") return "her face in three-quarter view over her shoulder";
  return "her face turned away";
};

const gesichtsEnglisch = (wahl) => {
  const lage = gesichtLage(wahl);
  return allein(wahl) ? lage : `${lage}, both faces calm and natural`;
};

const einfuhrSatz = (wahl) => {
  const a = AKTE.find((x) => x.id === wahl?.akt);
  if (!a?.tiefe) return "";
  const liste = tiefenFuer(wahl?.akt, wahl?.toy);
  const stufe = liste[wahl?.tiefe ?? 1];
  if (!stufe) return "";
  const anker = a.werkzeug === "penis" ? TIEFE_ANKER[wahl?.tiefe ?? 1] : "";
  return [stufe.text, anker].filter(Boolean).join(", ");
};

const kontaktSatz = (wahl) => {
  const a = AKTE.find((x) => x.id === wahl?.akt);
  if (!a) return "";
  const teile = [a.text];
  if (a.werkzeug === "toy" && wahl?.toy) teile.push(toySatz(wahl.toy));
  if (a.werkzeug === "finger" && wahl?.hand) {
    const n = wahl?.anzahl || 1;
    teile.push(`${n === 1 ? "one finger" : `${n} fingers`}, ${wahl.hand === "l" ? "left" : "right"} hand`);
  }
  const tiefe = einfuhrSatz(wahl);
  if (tiefe) teile.push(tiefe);
  return teile.join(", ");
};

const haendeText = (wahl) => {
  if (allein(wahl)) {
    if (wahl?.akt?.startsWith("fingern") || wahl?.akt === "selbst") {
      return "her free hand rests on her thigh, no other hand in frame";
    }
    return "one hand between her legs, the other on her thigh, no other hand in frame";
  }
  if (wahl?.akt?.startsWith("fingern") || wahl?.akt === "er_fingert_v" || wahl?.akt === "er_fingert_a") {
    return "his free hand on her hip, her hand on his wrist";
  }
  if (wahl?.akt === "blasen") return "one of her hands around the base of his shaft, his hand in her hair";
  return "his hands on her hips, her hand on his forearm";
};

const refsText = (wahl) => {
  if (allein(wahl)) {
    return "body and skin only from the reference images picked for this run, not from other photos, only her body visible";
  }
  return "bodies and skin only from the reference images picked for this run, not from other photos, one woman and one man inside the frame, that same one man, nobody else stands behind her";
};

const personenText = (wahl) => {
  if (allein(wahl)) return `exactly one woman, no man, no penis in frame`;
  return `exactly one man and one woman, one penis only, he is ${wahl?.erSet?.name || "him"}`;
};

// ---------------------------------------------------------------- Zustand
export const leereWahl = () => ({
  spielart: "allein",
  sieSet: null,
  erSet: null,
  bilder: [],
  meine: [],
  ort: null,
  akt: null,
  haltung: null,
  toy: null,
  tiefe: 1,
  hand: "r",
  anzahl: 2,
  ausdruck: null,
  squirt: null,
  sperma: null,
  quelle: 1,
  cam: "ich_koerper",
  prompt: "",
  negativ: "",
});

export const nachziehen = (wahl) => {
  const neu = { ...wahl };
  const a = AKTE.find((x) => x.id === neu.akt);
  if (!a) {
    neu.haltung = null;
    neu.toy = null;
    return neu;
  }
  if (!a.tiefe) neu.tiefe = 1;
  if (a.werkzeug !== "toy") neu.toy = null;
  if (a.werkzeug !== "finger") neu.anzahl = 2;
  const erlaubt = haltungenFuer(neu.ort, neu.akt).map((h) => h.id);
  if (neu.haltung && !erlaubt.includes(neu.haltung)) neu.haltung = null;
  if (allein(neu)) neu.sperma = null;
  const tiefen = tiefenFuer(neu.akt, neu.toy);
  if (neu.tiefe > tiefen.length - 1) neu.tiefe = Math.max(0, tiefen.length - 1);
  return neu;
};

export const fehltListe = (wahl) => {
  const fehlt = [];
  if (!wahl?.sieSet) fehlt.push("sie");
  if (!allein(wahl) && !wahl?.erSet) fehlt.push("du");
  if (!wahl?.ort) fehlt.push("Ort");
  if (!wahl?.akt) fehlt.push("Handlung");
  if (wahl?.akt && !wahl?.haltung) fehlt.push("Stellung");
  if ((wahl?.akt === "toy_v" || wahl?.akt === "toy_a") && !wahl?.toy) fehlt.push("Toy");
  return fehlt;
};

// ---------------------------------------------------------------- Vorschau
export const vorschauText = (wahl) => {
  const cam = CAMS.find((c) => c.id === camId(wahl));
  const ort = ORTE.find((o) => o.id === wahl?.ort);
  const akt = AKTE.find((a) => a.id === wahl?.akt);
  const haltung = HALTUNGEN.find((h) => h.id === wahl?.haltung);
  const zeilen = [];
  zeilen.push(`Kamera: ${cam ? `${cam.gruppe} – ${cam.label}` : "offen"}`);
  zeilen.push(
    `Personen: ${wahl?.sieSet?.name || "offen"}${
      allein(wahl) ? " allein, kein Mann" : ` und ${wahl?.erSet?.name || "du"}`
    }`
  );
  zeilen.push(`Bilder: ${(wahl?.bilder || []).length} von ihr${allein(wahl) ? ", keines von dir" : `, ${(wahl?.meine || []).length} von dir`}`);
  zeilen.push(`Maß: ${allein(wahl) ? "kein Penis im Bild" : PENIS_MASS_TEXT}`);
  zeilen.push(`Ort: ${ort?.label || "offen"}`);
  zeilen.push(`Handlung: ${akt?.label || "offen"}`);
  zeilen.push(`Stellung: ${haltung?.label || "offen"}`);
  const tiefen = tiefenFuer(wahl?.akt, wahl?.toy);
  if (tiefen.length) zeilen.push(`Tiefe: ${tiefen[wahl?.tiefe ?? 1]?.label || "offen"}`);
  if (wahl?.akt === "toy_v" || wahl?.akt === "toy_a") zeilen.push(`Toy: ${TOYS.find((t) => t.id === wahl?.toy)?.label || "offen"}`);
  if (wahl?.akt?.startsWith("fingern") || wahl?.akt?.startsWith("er_fingert")) {
    zeilen.push(`Finger: ${wahl?.anzahl}, ${wahl?.hand === "l" ? "linke" : "rechte"} Hand`);
  }
  if (wahl?.ausdruck) zeilen.push(`Ausdruck: ${AUSDRUCK.find((a) => a.id === wahl.ausdruck)?.label || "offen"}`);
  if (wahl?.squirt) zeilen.push(`Squirt: ${SQUIRT.find((s) => s.id === wahl.squirt)?.label || "offen"}`);
  if (!allein(wahl) && wahl?.sperma) zeilen.push(`Sperma: ${SPERMA.find((s) => s.id === wahl.sperma)?.label || "offen"}`);
  return zeilen;
};

// ---------------------------------------------------------------- Bau
export const buildPrompt = (wahl) => {
  const ort = ORTE.find((o) => o.id === wahl?.ort);
  const haltung = HALTUNGEN.find((h) => h.id === wahl?.haltung);
  const akt = AKTE.find((a) => a.id === wahl?.akt);
  const teile = [];

  teile.push(kameraText(wahl));
  teile.push(FORMAT[formatFuer(camId(wahl))]);
  teile.push(personenText(wahl));
  // Das Mass steht vor allem, was gekuerzt werden kann.
  if (!allein(wahl)) teile.push(PENIS_MASS);
  teile.push(`face: ${gesichtsEnglisch(wahl)}`);
  if (wahl?.ausdruck) teile.push(ausdruckSatz(wahl.ausdruck));
  if (ort) teile.push(ort.text);
  if (akt) teile.push(kontaktSatz(wahl));
  if (haltung) {
    teile.push(haltungSatz(haltung.id));
    if (!allein(wahl) && haltung.id === "steh_beugt") teile.push("he stands upright behind her");
  }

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
  const liste = [...(allein(wahl) ? NEGALLEIN : NEGEINZEL)];

  if (wahl?.akt === "neunundsechzig") liste.push(...NEGKOPF);
  if (a?.werkzeug === "penis" && a?.tiefe) liste.push(...NEGEINFUHR);
  if (a?.werkzeug === "penis") liste.push(...NEGPENIS);
  if (a?.werkzeug === "finger") liste.push(...NEGFINGER);
  if (wahl?.akt === "blasen") liste.push(...NEGMUND);
  if (wahl?.akt === "toy_v" || wahl?.akt === "toy_a") {
    liste.push(...NEGTOY, ...NEGDILDO);
    const t = TOYS.find((x) => x.id === wahl?.toy);
    if (t && kettenToy(t)) liste.push(...NEGKETTE);
  }
  if (wahl?.ausdruck) liste.push(...NEGAUSDRUCK);
  if (wahl?.squirt) liste.push(...NEGSQUIRT);
  if (!allein(wahl) && wahl?.sperma) liste.push(...NEGSPERMA);
  liste.push(...NEGACHSE, ...NEGARM);

  liste.push(`format ${formatFuer(camId(wahl))}`);
  const h = HALTUNGEN.find((x) => x.id === wahl?.haltung);
  if (h?.gesicht === "vorn") liste.push(...NEGGESICHT);
  if (wahl?.quelle === 1) liste.push("no visible phone", "no hand of a third person");
  if (wahl?.quelle === 2) liste.push("no hand holding the camera");

  return schneideListe(liste, NEG_MAX).join(", ");
};

// ---------------------------------------------------------------- Pruefer
// Prueft den fertigen Prompt. Ergaenzt nur, formuliert nicht um, kuerzt nur am Ende.
const SPUREN = [
  ["allein", /exactly one woman, no man|she is alone/i],
  ["toy", /a toy inside her|\btoy\b/i],
  ["finger", /\bfingers?\b/i],
  ["mund", /\bmouth\b|\blips\b|\btongue\b/i],
  ["penis", /\bpenis\b|\bshaft\b|\bglans\b/i],
];

export const pruefe = (wahl, prompt, negativ) => {
  const ergaenzt = [];
  let text = String(prompt || "").trim();
  let neg = String(negativ || "").trim();

  const spur = SPUREN.find(([, re]) => re.test(text))?.[0] || null;
  if (allein(wahl) && spur && ["penis", "mund", "finger"].includes(spur) && !/no man/i.test(text)) {
    text = text.replace(/^([^,]+),/, `$1, exactly one woman, no man,`);
    ergaenzt.push("Personenzahl ergänzt");
  }

  const tiefen = tiefenFuer(wahl?.akt, wahl?.toy);
  if (tiefen.length && wahl?.tiefe !== undefined) {
    const stufe = tiefen[wahl.tiefe];
    if (stufe && !text.includes(stufe.text)) {
      text = `${text}, ${stufe.text}`;
      ergaenzt.push("Tiefe ergänzt");
    }
  }

  if (wahl?.akt === "toy_a" && !/no chain lying on her back/i.test(neg)) {
    const t = TOYS.find((x) => x.id === wahl?.toy);
    if (t && kettenToy(t)) {
      neg = [neg, ...NEGKETTE].filter(Boolean).join(", ");
      ergaenzt.push("Ketten-Negative ergänzt");
    }
  }

  if (allein(wahl) && !/no man/i.test(neg)) {
    neg = [neg, ...NEGALLEIN].filter(Boolean).join(", ");
    ergaenzt.push("Allein-Negative ergänzt");
  }

  if (!neg) {
    neg = buildNeg(wahl);
    ergaenzt.push("Negativ gestellt");
  }

  text = schneide(text, GRENZE);
  neg = schneideListe(neg.split(", "), NEG_MAX).join(", ");

  const hinweis = text.length > GRENZE
    ? `Noch ${text.length} Zeichen: Maß und Kontakt bleiben, es wird nicht weiter gekürzt.`
    : undefined;

  return { prompt: text, negative: neg, ergaenzt, hinweis };
};

export const prueferFuer = pruefe;