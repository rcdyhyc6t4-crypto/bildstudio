// src/lib/promptBloecke.js
// Alle Werte, Texte und Negative des Baukastens.

// ---------- Negativ-Grundstock ----------
export const NEGREF =
  "deformed hands, extra fingers, fused fingers, six fingers, warped face, different face, plastic skin, orange skin, waxy skin, over-smoothed skin, airbrushed, studio light, 3d render, cgi, cartoon, illustration, drawing, text, watermark, logo, blurry, low resolution, cropped limb";

export const NEGPOV = [
  "no third person holding the phone",
  "no tripod in frame",
  "no both hands of his on the body",
  "no wide room view",
  "no full body from outside",
  "no her head at the bottom edge",
];

export const NEGFERN = [
  "no phone in his hand",
  "no arm of his into the frame",
  "no timer countdown",
  "no centred framing",
  "no perfect horizon",
];

export const NEGPENIS = [
  "no bent shaft",
  "no kinked glans",
  "no swelling under the hand",
  "no foreskin over the glans",
  "no hair on the shaft",
  "no curved shaft",
  "no banana shape",
];

export const NEGACHSE = [
  "no tool at an angle",
  "no tip pointing sideways",
  "no bent toy",
  "no shaft lying across the opening",
];

export const NEGDILDO = [
  "dildo inserted base first",
  "no suction cup inside",
  "no second toy",
  "no toy floating",
];

export const NEGSICHT = [
  "no hand hidden behind the body",
  "no contact covered by the body",
  "no contact behind the hip",
  "no blur at the contact",
];

export const NEGFLUID = [
  "no fountain, no jet across the room",
  "no puddle under the whole body",
  "no thick ropes of cum",
  "no strings longer than a hand width",
  "no foam, no bubbles",
];

export const NEGHEIMLICH = [
  "no eye contact with the lens",
  "no centred framing",
  "no perfect horizon",
  "no studio light",
  "no posed smile",
];

// ---------- Look, Fluid, Aufnahme ----------

export const LOOKS = ["Tageslicht", "Abendlicht", "Kunstlicht", "Kerze", "Dämmerung", "Blitz"];
export const FLUESSIG = ["trocken", "etwas", "nass", "viel"];
export const AUFNAHME = ["ruhig", "leicht verwackelt", "verwackelt", "schief"];

// ---------- Kameras ----------
// Neun Winkel. gruppe steuert den Ausschnitt.

export const CAMS = {
  pov: {
    label: "POV, Handy an deinem Auge nach vorn",
    gruppe: "gleich",
    winkel: "phone in his own right hand at his own eye height, lens pointing away from him along his line of sight, his forearm and thumb edge along the lower edge of the frame, his own body only a dark edge at the bottom",
    solo: "phone just outside the frame at his own eye height, lens pointing away from him along his line of sight",
    neg: ["no side view"],
  },
  pov_bauch: {
    label: "POV, über deinen Körper steil nach unten",
    gruppe: "abwaerts",
    winkel: "phone in his own right hand held above his own body, lens tilted steeply down along his own body, his back or belly and pubic hair in the lower third of the frame, the contact directly beyond it, her body above that, her face at the very top edge of the frame, her body strongly foreshortened and running away from the lens",
    solo: "phone just outside the frame above his own body, lens tilted steeply down along his own body, his back or belly in the lower third, her body beyond it foreshortened, her face at the top edge",
    neg: ["no side view", "no her head at the bottom edge", "no her face below the contact", "no body lying across the frame"],
  },
  pov_tief: {
    label: "POV, tief neben deiner Hüfte nach oben",
    gruppe: "aufwaerts",
    winkel: "phone in his own hand low beside his hip, lens tilted up along her body, his shaft and balls in the lower third, her belly and breasts above, her face at the top edge, everything heavily foreshortened",
    solo: "phone just outside the frame low beside his hip, lens tilted up along her body",
    neg: ["no side view", "no her head at the bottom edge"],
  },
  pov_hinten: {
    label: "POV, von hinten über deine Hüfte",
    gruppe: "gleich",
    winkel: "phone in his own hand beside his own hip, lens forward past his hip at her back, her spine and the back of her head along the frame, his hip as a dark edge, the contact just beyond it",
    solo: "phone just outside the frame beside his hip, lens forward at her back",
    neg: ["no side view", "no her face to the lens"],
  },
  pov_eigen: {
    label: "POV, von hinten auf den eigenen Anus",
    gruppe: "aufwaerts",
    winkel: "phone in his own hand behind his own hip, lens tilted down and forward at his own anus, the rim and her hand or the toy at the rim both sharp in the middle of the frame, his cheeks as the frame edge",
    solo: "phone just outside the frame behind the hip, lens tilted down at the anus",
    neg: ["no side view", "no contact hidden by the hand"],
  },
  pov_nah: {
    label: "POV, dicht am Kontakt",
    gruppe: "kontakt",
    winkel: "phone in his own hand a hand width from the contact, wide angle, the contact filling the frame, her skin around it, nothing else",
    solo: "phone just outside the frame a hand width from the contact, wide angle",
    neg: ["no full bodies", "no faces above the nose", "no side view"],
  },
  macro: {
    label: "Makro am Kontakt",
    gruppe: "kontakt",
    winkel: "tight close-up, only the contact point and a hand width around it",
    solo: "tight close-up, only the contact point and a hand width around it",
    neg: ["no full bodies", "no faces above the nose"],
  },
  cam_third: {
    label: "Jemand hält das Handy, seitlich versetzt",
    gruppe: "gleich",
    winkel: "held by a third person at chest height, slightly off-axis, the filmer's hands not in frame",
    solo: "held by a third person at chest height, slightly off-axis, the filmer's hands not in frame",
    neg: ["no centred framing"],
  },
  cam_third_tief: {
    label: "Jemand hält das Handy, tief",
    gruppe: "aufwaerts",
    winkel: "held by a third person low near the floor, pointing up, slightly tilted, the near body large in the frame",
    solo: "held by a third person low near the floor, pointing up, slightly tilted",
    neg: ["no centred framing"],
  },
  cam_third_hoch: {
    label: "Jemand hält das Handy, von oben",
    gruppe: "abwaerts",
    winkel: "held by a third person standing above, pointing down at the scene, the floor and bodies steeply foreshortened",
    solo: "held by a third person standing above, pointing down, steep foreshortening",
    neg: ["no centred framing"],
  },
  fern: {
    label: "Handy liegt, frontal versetzt",
    gruppe: "gleich",
    winkel: "phone propped at hip height, whole scene in frame, slightly crooked, nobody holding it",
    solo: "phone propped at hip height, whole scene in frame, slightly crooked, nobody holding it",
    fern: "phone propped at hip height, whole scene in frame, both bodies complete, slightly crooked, nobody holding it",
    neg: ["no centred framing"],
  },
  fern_seitlich: {
    label: "Handy liegt, seitlich",
    gruppe: "gleich",
    winkel: "phone propped at the side at hip height, whole scene in frame from the side, slightly crooked, nobody holding it",
    solo: "phone propped at the side at hip height, whole scene in frame, slightly crooked, nobody holding it",
    fern: "phone propped at the side at hip height, whole scene in frame from the side, both bodies complete, slightly crooked, nobody holding it",
    neg: ["no centred framing"],
  },
};

export const SELF_CAMERAS = ["pov", "pov_bauch", "pov_tief", "pov_hinten", "pov_eigen", "pov_nah", "macro"];
export const THIRD_CAMERAS = ["cam_third", "cam_third_tief", "cam_third_hoch", "macro"];
export const FERN_CAMERAS = ["fern", "fern_seitlich", "cam_third_hoch", "cam_third_tief", "macro"];

export const POV_ACHSEN = ["pov", "pov_bauch", "pov_tief", "pov_hinten", "pov_eigen", "pov_nah"];

export const QUELLEN = [
  { id: 0, label: "du filmst" },
  { id: 1, label: "jemand filmt" },
  { id: 2, label: "aus der Ferne" },
];

export const SOURCE_CAMERAS = [SELF_CAMERAS, THIRD_CAMERAS, FERN_CAMERAS];

// Alte Winkelnamen aus den Haltungen, auf die neun reduziert.
export const KAMERA_MAP = {
  pov: "pov",
  pov_arm: "pov",
  pov_ruecken: "pov_bauch",
  pov_senkrecht: "pov_bauch",
  pov_zwischen: "pov_bauch",
  pov_ueber: "pov_hinten",
  pov_eigen: "pov_eigen",
  pov_low: "pov_tief",
  pov_knie: "pov_tief",
  pov_seitlich: "pov_tief",
  pov_nah: "pov_nah",
  macro: "macro",
  vorn: "cam_third",
  seitlich: "cam_third",
  hinten: "cam_third",
  cam_third: "cam_third",
  cam_third_seitlich: "cam_third",
  cam_third_hinten: "cam_third",
  cam_third_nah: "cam_third",
  sie_vorn: "cam_third",
  sie_seitlich: "cam_third",
  sie_arm: "cam_third",
  sie_nah: "cam_third",
  sie_hinten: "cam_third",
  vorn_tief: "cam_third_tief",
  seitlich_tief: "cam_third_tief",
  hinten_tief: "cam_third_tief",
  unten: "cam_third_tief",
  sie_vorn_tief: "cam_third_tief",
  sie_seitlich_tief: "cam_third_tief",
  sie_hinten_tief: "cam_third_tief",
  sie_unten: "cam_third_tief",
  cam_third_low: "cam_third_tief",
  oben: "cam_third_hoch",
  cam_third_hoch: "cam_third_hoch",
  sie_oben: "cam_third_hoch",
  steht_hoch: "cam_third_hoch",
  fern_hoch: "cam_third_hoch",
  steht_fern: "fern",
  steht_fern_tief: "fern",
  fern: "fern",
  fern_totale: "fern",
  fern_weit_tief: "fern",
  fern_halb: "fern",
  fern_vorn: "fern",
  fern_hinten: "fern",
  fern_schief: "fern",
  fern_handy: "fern",
  fern_nah: "pov_nah",
  steht_seitlich: "fern_seitlich",
  steht_seitlich_tief: "fern_seitlich",
  fern_seitlich: "fern_seitlich",
};

export const WEIT_FERN = ["fern"];
export const NAH_CAMS = ["macro", "pov_nah", "pov_bauch", "pov_tief", "pov_eigen", "cam_third_tief"];
export const WEIT_CAMS = ["pov", "cam_third", "fern", "fern_seitlich"];
export const VON_OBEN = ["pov_bauch", "cam_third_hoch", "fern"];

// ---------- Bildinhalt ----------

export const BILD = [
  { id: "sie_ganz", label: "sie, ganz", refs: 0, crop: "ganz", ihr: true, sein: false, neg: [] },
  { id: "sie_oberkoerper", label: "sie, Oberkörper", refs: 0, crop: "oberkoerper", ihr: true, sein: false, neg: ["no legs in frame"] },
  { id: "sie_gesicht", label: "sie, nur Gesicht", refs: 0, crop: "gesicht", ihr: true, sein: false, neg: ["no bodies below the shoulders"] },
  { id: "sie_er", label: "sie und er", refs: 1, crop: "ganz", ihr: true, sein: true, neg: [] },
  { id: "sie_er_ohne", label: "sie und er, ohne Gesichter", refs: 1, crop: "ganz", ihr: false, sein: false, neg: ["no faces"] },
  { id: "sie_er_kopf", label: "sie und er, dein Kopf draußen", refs: 1, crop: "ganz", ihr: true, sein: false, neg: ["no his head in frame"] },
  { id: "sie_er_aus", label: "sie, er nicht im Bild", refs: 4, crop: "ganz", ihr: true, sein: false, neg: ["no man in frame"] },
  { id: "nur_er", label: "nur er", refs: 3, crop: "ganz", ihr: false, sein: true, neg: ["no woman in frame"] },
  { id: "nur_er_ohne", label: "nur er, ohne Gesicht", refs: 3, crop: "ganz", ihr: false, sein: false, neg: ["no his face in frame"] },
  { id: "kontakt", label: "nur Kontakt", refs: 1, crop: "kontakt", ihr: false, sein: false, neg: ["no full bodies", "no faces"] },
  { id: "zwei_maenner", label: "sie und zwei Männer", refs: 2, crop: "ganz", ihr: true, sein: true, neg: [] },
];

// ---------- Anschnitt ----------

export const ANSCHNITT = {
  ganz: {
    abwaerts: "whole bodies from above, feet and head inside the frame",
    aufwaerts: "whole bodies from below, feet and head inside the frame",
    gleich: "whole bodies in frame at hip height",
    kontakt: "whole bodies, the contact in the middle of the frame",
  },
  oberkoerper: {
    abwaerts: "from the head to the hips, legs cropped off",
    aufwaerts: "from the hips up, legs cropped off",
    gleich: "from the head to the hips, legs cropped off",
    kontakt: "from the head to the hips, the contact in the middle",
  },
  gesicht: {
    abwaerts: "framed only on her face, the body cropped off",
    aufwaerts: "framed only on her face, the body cropped off",
    gleich: "framed only on her face, the body cropped off",
    kontakt: "framed only on her face",
  },
  kontakt: {
    abwaerts: "framed only on the contact point and a hand width around it",
    aufwaerts: "framed only on the contact point and a hand width around it",
    gleich: "framed only on the contact point and a hand width around it",
    kontakt: "",
  },
};

export const ANSCHNITT_NEG = {
  oberkoerper: ["no legs in frame", "no full bodies"],
  gesicht: ["no bodies below the shoulders", "no wide room view"],
  kontakt: ["no full bodies", "no faces", "no wide room view"],
};

// ---------- Hände ----------

export const HAENDE = [
  "frei",
  "eine Hand an ihrer Hüfte",
  "eine Hand an ihrem Kopf",
  "eine Hand an ihrer Brust",
  "eine Hand stützt ab",
  "Hände über dem Kopf",
  "Hände auf dem Rücken",
  "ans Bett",
  "an den Stuhl",
  "Fußfesseln",
];

export const HANDFESSELN = ["Hände über dem Kopf", "Hände auf dem Rücken", "ans Bett", "an den Stuhl"];

// ---------- Gesicht ----------

export const GESICHT = [
  { id: "ruhig", label: "ruhig", text: "relaxed, mouth closed", neg: ["no open mouth"] },
  { id: "leicht_offen", label: "Mund leicht offen", text: "mouth slightly open", neg: ["no closed mouth"] },
  { id: "atmet", label: "Lippen geöffnet, schwer atmend", text: "lips parted, breathing hard", neg: ["no closed mouth"] },
  { id: "lippe", label: "Zähne an der Lippe", text: "teeth on her lower lip", neg: ["no open mouth"] },
  { id: "augen_zu", label: "Augen zu", text: "eyes closed", neg: ["no open eyes"] },
  { id: "augen_zu_lust", label: "Augen zugekniffen", text: "eyes squeezed shut with pleasure", neg: ["no wide open eyes"] },
  { id: "augen_auf", label: "Augen aufgerissen", text: "eyes wide open", neg: ["no closed eyes"] },
  { id: "stoehnt", label: "stöhnt", text: "moaning, mouth open", neg: ["no closed mouth", "no calm face"] },
  { id: "stoehnt_laut", label: "stöhnt laut", text: "moaning loudly, mouth wide", neg: ["no closed mouth", "no quiet face"] },
  { id: "orgasmus", label: "Orgasmus", text: "orgasm face, features pulled tight, mouth open", neg: ["no calm face", "no closed mouth"] },
  { id: "orgasmus_kurz", label: "kurz vor dem Orgasmus", text: "face tight, just before the orgasm", neg: ["no calm face"] },
  { id: "schrei", label: "kurzer Schrei", text: "short cry, mouth wide open", neg: ["no closed mouth"] },
  { id: "wangen_rot", label: "Wangen gerötet", text: "cheeks flushed", neg: ["no pale face"] },
  { id: "wangen_sehr_rot", label: "Wangen stark gerötet", text: "cheeks deeply flushed, skin damp", neg: ["no pale face"] },
  { id: "haare_nass", label: "Haare feucht", text: "hair damp at the temples", neg: ["no dry hair"] },
  { id: "haare_stirn", label: "Haare in der Stirn", text: "hair sticking to her forehead", neg: ["no neat hair"] },
  { id: "blick_weg", label: "Blick weg", text: "eyes turned away", neg: ["no look into the lens"] },
  { id: "blick_kamera", label: "Blick in die Kamera", text: "eyes into the lens", neg: ["no averted eyes"] },
  { id: "erschoepft", label: "erschöpft", text: "spent, slack face", neg: ["no tension in the face"] },
];

// ---------- Kleidung ----------

export const KLEIDUNG = [
  { id: "nackt", label: "nackt", text: "both fully naked", neg: [] },
  { id: "nur_sie_nackt", label: "nur sie nackt", text: "she is naked, he is still dressed", neg: ["no naked man"] },
  { id: "oben_frei", label: "oben frei", text: "her top pushed up, breasts bare", neg: ["no covered breasts"] },
  { id: "slip", label: "Slip an, zur Seite", text: "her panties still on, pulled to the side", neg: ["no bare vulva"] },
  { id: "bh", label: "BH an, Cups runter", text: "her bra on, cups pulled down", neg: ["no bare breasts"] },
  { id: "shirt", label: "Shirt an, hochgeschoben", text: "her shirt on, pulled up over her chest", neg: ["no naked torso of hers"] },
  { id: "kleid", label: "Kleid hochgeschoben", text: "her dress pushed up around her waist", neg: ["no undressed look"] },
  { id: "struempfe", label: "nur Strümpfe", text: "she wears stockings, otherwise naked", neg: ["no bare legs"] },
  { id: "nachthemd", label: "Nachthemd hochgeschoben", text: "her nightdress pushed up around her hips", neg: [] },
];

// ---------- Orte ----------

const BETT = ["Bett", "Couch", "Boden"];
const LIEG = [...BETT, "Treppe", "Rückbank"];
const SITZ = ["Bett", "Couch", "Sessel", "Stuhl", "Waschmaschine"];
const KANTE = ["Bettkante", "Tischkante", "Waschmaschine"];
const WAND = ["Wand", "Dusche"];
const STEHT = ["Boden", "Dusche", "Wand"];
const STUHL = ["Stuhl", "Sessel", "Couch"];
const FAHRER = ["Auto, Fahrersitz"];
const BEIFAHRER = ["Auto, Beifahrersitz"];
const SITZ_AUTO = [...FAHRER, ...BEIFAHRER];

export const ORTE = [
  ...new Set([...LIEG, ...SITZ, ...KANTE, ...WAND, ...STEHT, ...STUHL, ...FAHRER, ...BEIFAHRER]),
];

// ---------- Tiefe ----------
// Achse: das führende Ende zeigt zur Öffnung, gerade Linie, Außenanteil sichtbar.

export const D_PENIS = [
  ["Eichel an der Öffnung", "penis_spitze", "his glans rests against {Z}, only the tip touching, the shaft straight back from it", "only the glans touches, nothing inside", ["no insertion", "no glans bent"]],
  ["Eichel drin", "penis_eichel", "his glans is just inside {Z}, the rim closed around the corona, the shaft straight out", "the corona is the widest point inside, the rest of the shaft outside", ["no full shaft", "no glans fully visible"]],
  ["halb", "penis_halb", "his shaft is half inside {Z}, the free half visible outside, straight along one axis", "half the length inside, half outside", ["no full insertion", "no bent shaft"]],
  ["ganz", "penis_ganz", "his shaft is fully inside {Z}, his pubic bone against her, no shaft section visible", "his pelvis meets hers", ["no visible shaft", "no gap"]],
];

export const D_FINGER = [
  ["Fingerspitze", "finger_spitze", "her fingertip dents {Z}, only the tip touching", "fingertip only", ["no penetration"]],
  ["ein Finger", "finger_ein", "one finger is inside {Z} to the second joint, straight from her wrist", "one finger, two joints in", ["no second finger"]],
  ["zwei Finger", "finger_zwei", "two fingers inside {Z}, straight and parallel, the knuckles outside", "two fingers, second joint in", ["no whole hand"]],
  ["tief", "finger_tief", "two fingers deep in {Z}, the palm at the opening", "fingers to the base", ["no fist"]],
];

export const D_DILDO = [
  ["Spitze", "dildo_spitze", "the rounded tip rests at {Z}, the base still far outside", "tip only", ["no insertion", "no suction cup inside"]],
  ["Spitze drin", "dildo_spitze_drin", "the rounded tip is just inside {Z}, the shaft straight out", "tip inside", ["no shaft section inside"]],
  ["halb", "dildo_halb", "the dildo is half inside {Z}, straight on one axis, the base in her fist", "half inside", ["no whole toy inside"]],
  ["tief", "dildo_tief", "the dildo is deep in {Z}, only the base and her fist outside", "base at the opening", ["no suction cup inside"]],
];

export const D_ZUNGE = [
  ["Zungenspitze", "zunge_spitze", "only the tip of her tongue touches {Z}, chin still off her", "tip only", ["no deep tongue"]],
  ["flach", "zunge_flach", "her tongue lies flat and wide over {Z}, whole tongue visible", "flat tongue, no penetration", ["no pointed tongue"]],
  ["gedrückt", "zunge_drueck", "her tongue presses a few millimetres into {Z}, the rim dented around it", "shallow", ["no deep penetration"]],
  ["tief", "zunge_tief", "her tongue pushes into {Z} up to the middle, the nose flat on her skin", "a third of the tongue inside", ["no whole tongue inside"]],
];

export const D_ORAL = [
  ["Lippen am Schaft", "oral_lippen", "her lips are on the shaft, the glans still outside", "lips only", ["no glans in the mouth"]],
  ["Eichel im Mund", "oral_eichel", "her lips are behind the corona, the glans inside her mouth", "glans inside", ["no hand covering the glans"]],
  ["halb", "oral_halb", "half the shaft in her mouth, the rest outside, straight", "half inside", ["no deep throat"]],
  ["tief", "oral_tief", "his shaft deep in her mouth, her nose at his skin", "to the base", ["no gagging face"]],
];

export const D_HAND = [
  ["Faust am Ansatz", "hand_ansatz", "her fist sits at the base of the shaft, glans and shaft free above it", "fist at the base", ["no fist on the glans"]],
  ["Faust auf halber Länge", "hand_halb", "her fist sits at half the shaft, glans free above the fist, thumb on top of the shaft, the shaft straight through the fist without a bend or swelling", "fist at half length", ["no kinked glans", "no swelling under the fist", "no missing thumb"]],
  ["Faust unter der Eichel", "hand_krone", "her fist sits directly under the corona, the glans fully free, thumb on top", "fist under the corona", ["no fist over the glans"]],
  ["beide Hände", "hand_beide", "both her hands on the shaft, one above the other, glans free", "two fists", ["no third hand"]],
];

export const D_BRUST = [
  ["Schaft zwischen den Brüsten", "brust_ansatz", "his shaft lies between her pressed breasts, glans at her chin", "shaft between the breasts", ["no glans hidden"]],
  ["Brüste enger", "brust_eng", "her breasts pressed tight around the shaft, glans above them", "shaft gripped by the breasts", ["no gap"]],
  ["Bewegung", "brust_bewegt", "her breasts moved up and down along the shaft, glans still free", "shaft moving between the breasts", ["no glans in the mouth"]],
];

export const D_SCHENKEL = [
  ["Schaft zwischen den Schenkeln", "schenkel_ansatz", "his shaft pushed between her closed thighs, glans in front of her", "shaft between the thighs", ["no penetration"]],
  ["fester", "schenkel_fest", "her thighs pressed tight around the shaft, glans pushed out in front", "thighs tight", ["no open legs"]],
];

export const D_FINGER_HIM = [
  ["Fingerspitze", "finger_him_spitze", "her lubricated fingertip dents his rim, only the tip touching", "fingertip only", ["no penetration"]],
  ["ein Finger", "finger_him_ein", "one finger inside his anus to the second joint, straight from her wrist", "one finger, two joints in", ["no second finger"]],
  ["zwei Finger", "finger_him_zwei", "two fingers inside him, straight and parallel, knuckles outside", "two fingers in", ["no whole hand"]],
  ["tief", "finger_him_tief", "two fingers deep in him, the palm at the rim", "fingers to the base", ["no fist"]],
];

export const D_DILDO_HIM = [
  ["Spitze", "dildo_him_spitze", "the rounded tip rests at his anus, base far outside, suction cup away from him", "tip only", ["no base first", "no suction cup inside"]],
  ["Spitze drin", "dildo_him_spitze_drin", "the rounded tip just inside him, the shaft straight out", "tip inside", ["no shaft section inside"]],
  ["halb", "dildo_him_halb", "the dildo half inside him, straight on one axis, base in her fist", "half inside", ["no whole toy inside"]],
  ["tief", "dildo_him_tief", "the dildo deep in him, only the base and her fist outside", "base at the rim", ["no suction cup inside"]],
];

export const D_STRAP = [
  ["Ansatz", "strap_ansatz", "the strap-on tip at his anus, harness flat on her hips", "tip only", ["no strap-on floating"]],
  ["halb", "strap_halb", "the strap-on half inside him, her pelvis a hand width behind his", "half inside", ["no gap between hips"]],
  ["ganz", "strap_ganz", "the strap-on fully inside him, her pelvis against his cheeks, harness straps visible", "her pelvis against him", ["no distance between hips"]],
];

export const D_ZUNGE_HIM = [
  ["Zungenspitze", "zunge_him_spitze", "only the tip of her tongue touches his anus, chin still off him", "tip only", ["no deep tongue"]],
  ["flach", "zunge_him_flach", "her tongue lies flat and wide over his anus, whole tongue visible", "flat tongue, no penetration", ["no pointed tongue"]],
  ["gedrückt", "zunge_him_drueck", "her tongue presses a few millimetres into his anus, the rim dented", "shallow", ["no deep penetration"]],
  ["tief", "zunge_him_tief", "her tongue pushes in up to the middle, the nose flat on his skin", "a third of the tongue inside", ["no whole tongue inside"]],
  ["Zunge und Finger", "zunge_him_finger", "her tongue on his anus while one lubricated finger works beside it", "finger and tongue at the rim", ["no second finger"]],
];

// ---------- Handlungen ----------
// Achsenlisten je Haltung: nur Winkel, aus denen der Kontakt wirklich zu sehen ist.
// pov nur, wenn der Kontakt vor dem Gesicht liegt, pov_bauch nur, wenn er darüber liegt,
// pov_eigen nur bei Kontakt an seinem eigenen Anus.

const D_NAH_CAMS = ["pov_nah", "pov_arm"];
const P_BETT = ["pov_bauch", "pov", "pov_tief", "pov_nah", "macro"];
const P_SITZ = ["pov", "pov_tief", "pov_nah", "macro"];
const P_EIGEN = ["pov_eigen", "pov_tief"];
const DRITT = ["cam_third", "cam_third_tief", "cam_third_hoch", "macro", "fern", "fern_seitlich"];
const DRITT_TIEF = ["cam_third", "cam_third_tief", "macro", "fern", "fern_seitlich"];
const AUTO = ["pov_bauch", "pov", "pov_nah", "macro"];

export const BLOECKE = {
  solo: {
    label: "Selbstbefriedigung",
    personen: [0, 4],
    braucht: ["sie"],
    werkzeuge: null,
    depthDefault: 1,
    tiefe: D_FINGER,
    neg: ["no second person", "no strap-on", "no extra hands"],
    stellungen: [
      { id: "solo_sitz", label: "Sie sitzt gespreizt, lehnt zurück", orte: [...SITZ, ...BEIFAHRER], text: "she sits leaning back on one arm, legs spread wide, the other hand between her legs, two fingers on her vulva", haende: 0, axes: ["pov", "vorn", "vorn_tief", "oben", "seitlich"], depthDefault: 1, neg: ["no closed legs"] },
      { id: "solo_liegen", label: "Sie liegt, Beine angehoben", orte: LIEG, text: "she lies on her back, one knee pulled up and out, hand working between her legs, head turned into the pillow", haende: 0, axes: ["pov", "pov_low", "seitlich", "oben"], depthDefault: 1, neg: ["no flat legs"] },
      { id: "solo_wand", label: "Sie steht an der Wand, ein Bein angehoben", orte: WAND, text: "she stands with her back to the wall, one foot on a stool, hand between her legs, head tipped back", haende: 0, axes: ["pov", "seitlich", "vorn"], depthDefault: 1, neg: ["no straight legs"] },
      { id: "solo_bauch", label: "Sie liegt auf dem Bauch, Hand darunter", orte: LIEG, text: "she lies on her stomach, hips slightly lifted, hand pushed under herself, cheek on the pillow", haende: 0, axes: ["pov_ueber", "pov_tief", "oben", "seitlich"], depthDefault: 1, neg: ["no lifting both hips"] },
      { id: "solo_macro", label: "Makro, Finger an der Vulva", orte: [...LIEG, ...SITZ], text: "tight close-up on her vulva and two fingers, the other hand pulling a lip open, nothing else visible", haende: 0, axes: ["macro", "seitlich_tief"], depthDefault: 1, neg: ["no full body", "no face"] },
    ],
  },

  fingern: {
    label: "Fingern",
    personen: [1, 4],
    braucht: ["sie"],
    werkzeuge: null,
    depthDefault: 1,
    tiefe: D_FINGER,
    neg: ["no whole hand", "no thumb inside", "no dry fingers", "no second person"],
    stellungen: [
      { id: "fin_liegen", label: "Sie liegt, du zwischen ihren Beinen", orte: LIEG, text: "she lies on her back, both knees up and open, he kneels between her legs, two fingers inside her, thumb on her clit", haende: 1, axes: ["pov", "seitlich", "oben", "seitlich_tief"], depthDefault: 2, neg: ["no closed knees"] },
      { id: "fin_hinter", label: "Du hinter ihr, sie auf allen vieren", orte: LIEG, text: "she is on all fours, chest low, he kneels behind her and reaches around with two fingers into her", haende: 1, axes: ["hinten_tief", "seitlich", "seitlich_tief", "unten", "oben"], depthDefault: 2, neg: ["no straight arms"] },
      { id: "fin_seitlich", label: "Ihr liegt beide auf der Seite", orte: LIEG, text: "both lie on their sides facing the same way, he behind her, one arm under her head, fingers between her legs", haende: 1, axes: ["hinten_tief", "seitlich", "seitlich_tief", "oben"], depthDefault: 1, neg: ["no facing each other"] },
      { id: "fin_stehen", label: "Sie steht, du hinter ihr", orte: WAND, text: "she stands bent forward against the wall, legs apart, he stands behind and reaches around with two fingers", haende: 1, axes: ["hinten_tief", "seitlich", "seitlich_tief"], depthDefault: 2, neg: ["no straight legs"] },
      { id: "fin_auto", label: "Du am Steuer, sie auf dem Beifahrersitz", orte: FAHRER, text: "he sits in the driver's seat, she sits on the passenger seat turned towards him with her legs open over the console, he reaches over with two fingers", haende: 1, axes: [...P_SITZ], depthDefault: 2, neg: ["no full bodies, only from the hips up"] },
      { id: "fin_macro", label: "Makro, Finger an ihr", orte: LIEG, text: "tight close-up on her vulva and two fingers, her lips stretched around them, nothing else visible", haende: 0, axes: ["macro", "seitlich_tief"], depthDefault: 2, neg: ["no full body"] },
    ],
  },

  dildo: {
    label: "Dildo",
    personen: [1, 4],
    braucht: ["sie"],
    werkzeuge: null,
    depthDefault: 2,
    tiefe: D_DILDO,
    neg: ["dildo inserted base first", "no suction cup inside her", "no second toy"],
    stellungen: [
      { id: "dil_liegen", label: "Sie liegt, du führst von vorn ein", orte: LIEG, text: "she lies on her back, legs open, he holds the dildo with the rounded tip at her opening, base and fist outside", haende: 1, axes: ["pov", "seitlich", "oben", "vorn_tief"], depthDefault: 2, neg: ["no dildo turned around"] },
      { id: "dil_vier", label: "Sie auf allen vieren, du kniest hinter ihr", orte: LIEG, text: "she is on all fours, he kneels behind her with the dildo tip at her opening, his other hand on her hip", haende: 1, axes: ["hinten", "hinten_tief", "seitlich", "seitlich_tief", "oben"], depthDefault: 2, neg: ["no base hidden"] },
      { id: "dil_seitlich", label: "Ihr liegt beide auf der Seite, du hinter ihr", orte: LIEG, text: "both on their sides, he behind her, the dildo pushed in from behind, base in his fist", haende: 1, axes: ["hinten_tief", "seitlich", "seitlich_tief", "oben"], depthDefault: 2, neg: ["no facing each other"] },
      { id: "dil_sie_selbst", label: "Sie führt selbst, du filmst", orte: [...LIEG, ...SITZ], text: "she lies with her legs open and guides the dildo herself, tip first, base in her own fist", haende: 0, axes: ["pov", "vorn", "oben", "seitlich"], depthDefault: 2, neg: ["no second pair of hands"] },
      { id: "dil_auto", label: "Du am Steuer, sie auf dem Beifahrersitz", orte: FAHRER, text: "he sits in the driver's seat, she sits on the passenger seat with her legs open towards him, he reaches over with the dildo", haende: 1, axes: [...P_SITZ], depthDefault: 2, neg: ["no full bodies, only from the hips up"] },
      { id: "dil_macro", label: "Makro, Dildo in ihr", orte: LIEG, text: "tight close-up on her stretched opening around the dildo shaft, his fingers at the base, nothing else visible", haende: 0, axes: ["macro", "seitlich_tief"], depthDefault: 2, neg: ["no base first", "no full body"] },
    ],
  },

  lecken: {
    label: "Lecken",
    personen: [1, 4],
    braucht: ["sie"],
    werkzeuge: null,
    depthDefault: 1,
    tiefe: D_ZUNGE,
    neg: ["no nose in her", "no closed mouth", "no second person"],
    stellungen: [
      { id: "leck_liegen", label: "Sie liegt, du zwischen ihren Beinen", orte: LIEG, text: "she lies on her back, both knees over his shoulders, he lies between her legs, tongue flat on her vulva", haende: 0, axes: ["pov_low", "seitlich", "oben", "seitlich_tief"], depthDefault: 1, neg: ["no flat legs"] },
      { id: "leck_kante", label: "Sie sitzt auf der Bettkante, du kniest davor", orte: KANTE, text: "she sits on the bed edge leaning back on both hands, legs wide, he kneels on the floor, mouth on her", haende: 0, axes: ["pov_low", "seitlich", "vorn_tief"], depthDefault: 1, neg: ["no straight back"] },
      { id: "leck_stehen", label: "Sie steht, ein Bein auf deiner Schulter", orte: WAND, text: "she stands with one foot on his shoulder, back against the wall, he kneels and licks her", haende: 1, axes: ["pov_low", "seitlich", "vorn_tief"], depthDefault: 1, neg: ["no both feet on the floor"] },
      { id: "leck_vier", label: "Sie auf allen vieren, du von hinten", orte: LIEG, text: "she is on all fours, he kneels behind her, both hands on her cheeks, tongue from behind", haende: 0, axes: ["hinten", "hinten_tief", "seitlich", "seitlich_tief", "oben"], depthDefault: 1, neg: ["no straight arms"] },
      { id: "leck_macro", label: "Makro, Zunge an ihr", orte: LIEG, text: "tight close-up on her vulva and his tongue, lips and chin in frame, nothing else visible", haende: 0, axes: ["macro", "seitlich_tief"], depthDefault: 1, neg: ["no full body", "no eyes"] },
    ],
  },

  oral: {
    label: "Blasen",
    personen: [1, 4],
    braucht: ["sie"],
    werkzeuge: null,
    depthDefault: 1,
    tiefe: D_ORAL,
    neg: ["no teeth visible", "no hand covering the glans", "no second person"],
    stellungen: [
      { id: "oral_knien", label: "Sie kniet vor dir, du stehst", orte: STEHT, text: "she kneels in front of him, hands on his thighs, his shaft in her mouth, lips behind the glans", haende: 0, axes: ["pov", "seitlich", "oben", "seitlich_tief"], depthDefault: 1, neg: ["no straight back of hers"] },
      { id: "oral_du_liegst", label: "Du liegst, sie seitlich neben dir", orte: LIEG, text: "he lies on his back, she lies beside him propped on one elbow, head over his hip, shaft in her mouth", haende: 0, axes: ["pov_ruecken", "seitlich", "oben"], depthDefault: 1, neg: ["no kneeling"] },
      { id: "oral_du_liegst_vorn", label: "Du liegst, sie kniet vor dir", orte: LIEG, text: "he lies on his back, she kneels between his legs bent over him, his shaft in her mouth, her hair falling on his thigh", haende: 0, axes: ["pov_ruecken", "seitlich", "vorn_tief"], depthDefault: 1, neg: ["no sitting up"] },
      { id: "oral_sie_liegt", label: "Sie liegt auf dem Rücken, Kopf über die Kante", orte: KANTE, text: "she lies on her back with her head over the mattress edge, he stands at the edge and pushes into her mouth from above", haende: 0, axes: ["pov", "pov_tief", "seitlich", "seitlich_tief"], depthDefault: 2, neg: ["no head on the mattress"] },
      { id: "oral_auto_fahrer", label: "Du am Steuer, sie beugt sich herüber", orte: FAHRER, text: "he sits in the driver's seat, she leans over from the passenger seat with her upper body in his lap, his shaft in her mouth", haende: 1, axes: [...P_SITZ], depthDefault: 1, neg: ["no full bodies, only from the hips up"] },
      { id: "oral_auto_beifahrer", label: "Du auf dem Beifahrersitz, sie kniet im Fußraum", orte: BEIFAHRER, text: "he sits on the passenger seat with the backrest tilted, she kneels in the footwell in front of him, his shaft in her mouth", haende: 1, axes: [...P_SITZ], depthDefault: 1, neg: ["no full bodies, only from the hips up"] },
      { id: "oral_macro", label: "Makro, Mund am Schaft", orte: [...LIEG, ...STEHT], text: "tight close-up on her lips around the shaft, glans just inside, her fingers at the base, nothing else visible", haende: 0, axes: ["macro", "seitlich_tief"], depthDefault: 1, neg: ["no full body", "no eyes"] },
    ],
  },

  vag: {
    label: "Normal, Missionar",
    personen: [1, 3, 4],
    braucht: ["sie", "er"],
    ziel: "her opening",
    werkzeuge: null,
    artig: true,
    depthDefault: 2,
    tiefe: D_PENIS,
    neg: ["no anal", "no dry", "no shaft outside her"],
    stellungen: [
      { id: "vag_missionar", label: "Sie liegt auf dem Rücken, du über ihr, Missionar", orte: LIEG, text: "she lies on her back, both knees up and open, he kneels over her and lowers his pelvis onto hers, his weight on his forearms beside her", haende: 1, axes: ["pov_ruecken", "pov", "pov_senkrecht", "pov_zwischen", "pov_knie", ...D_NAH_CAMS, "seitlich", "oben", "seitlich_tief", ...DRITT], depthDefault: 2, neg: ["no legs lying flat", "no gap between bodies"] },
      { id: "vag_vier", label: "Sie auf allen vieren, du kniest hinter ihr", orte: LIEG, text: "she is on all fours, chest low, back arched, he kneels behind her with his pelvis against her cheeks, both hands on her hips", haende: 1, axes: ["pov", "pov_ueber", ...D_NAH_CAMS, "hinten", "hinten_tief", "seitlich", "oben", ...DRITT], depthDefault: 2, neg: ["no straight arms"] },
      { id: "vag_loeffel", label: "Ihr liegt beide auf der Seite, du hinter ihr", orte: LIEG, text: "both lie on their sides, she in front with the upper knee pulled forward, he behind with his pelvis against her, one arm under her head", haende: 0, axes: ["pov_ueber", "pov_seitlich", ...D_NAH_CAMS, "seitlich", "seitlich_tief", "oben", ...DRITT], depthDefault: 2, neg: ["no lying on the back"] },
      { id: "vag_bauch", label: "Sie auf dem Bauch, du liegst auf ihr", orte: LIEG, text: "she lies on her stomach, hips slightly lifted, he lies over her back with his chest on her shoulders, his pelvis pressed down on her, his hands beside her head", haende: 0, axes: ["pov_ueber", "pov_seitlich", ...D_NAH_CAMS, "seitlich", "seitlich_tief", "oben", ...DRITT], depthDefault: 2, neg: ["no gap between bodies"] },
      { id: "vag_kante", label: "Sie liegt mit dem Becken über die Kante, du stehst davor", orte: KANTE, text: "she lies on her back with her pelvis at the edge and her legs open, he stands in front of the edge and pushes down into her from above, his hands on her thighs", haende: 0, axes: ["pov_ruecken", "pov_senkrecht", "pov_knie", ...D_NAH_CAMS, "seitlich", "seitlich_tief", ...DRITT], depthDefault: 2, neg: ["no flat legs", "no straight back of his"] },
      { id: "vag_sessel", label: "Sie sitzt auf der Lehne, du stehst davor", orte: [...STUHL, "Couch"], text: "she sits on the armrest leaning back with her hands behind her, legs open, he stands in front of her between her knees, his pelvis against hers", haende: 0, axes: [...P_SITZ, ...DRITT_TIEF], depthDefault: 2, neg: ["no sitting straight up"] },
      { id: "vag_treppe", label: "Sie liegt auf der Treppe, du über ihr", orte: ["Treppe"], text: "she lies on her back across the steps, hips at the edge of one step, both knees up, he kneels two steps lower and leans over her, his pelvis against hers", haende: 1, axes: [...P_BETT, ...DRITT], depthDefault: 2, neg: ["no flat legs"] },
      { id: "vag_wasch", label: "Sie sitzt auf der Waschmaschine, du stehst davor", orte: ["Waschmaschine", "Arbeitsplatte"], text: "she sits on the edge of the machine leaning back on her hands, legs open around him, he stands between her knees, his pelvis against hers", haende: 0, axes: [...P_SITZ, ...DRITT_TIEF], depthDefault: 2, neg: ["no straight legs of hers"] },
      { id: "vag_rueckbank", label: "Sie liegt auf der Rückbank, du über ihr", orte: ["Rückbank", "Kofferraum"], text: "she lies on her back on the seat with one knee against the backrest, he kneels over her in the narrow space, his pelvis against hers", haende: 1, axes: [...AUTO], depthDefault: 2, neg: ["no room around them"] },
      { id: "vag_macro", label: "Makro, Vereinigung", orte: LIEG, text: "tight close-up where he enters her, her hips and his pelvis in frame, nothing else visible", haende: 0, axes: ["macro"], depthDefault: 2, neg: ["no full body"] },
    ],
  },

  reiten: {
    label: "Reiten",
    personen: [1, 3],
    braucht: ["sie", "er"],
    ziel: "her opening",
    werkzeuge: null,
    depthDefault: 2,
    tiefe: D_PENIS,
    neg: ["no shaft lying on his belly", "no hovering above him", "no air gap between her pelvis and his", "no floating knees"],
    stellungen: [
      { id: "rei_liegend_vorn", label: "Du liegst, sie reitet auf dir, Gesicht zu dir", orte: LIEG, text: "he lies on his back, she sits on him with her knees wide beside his hips, leaning forward with her hands on his chest, her face over his, her pelvis down on his", haende: 0, axes: [...P_BETT, ...DRITT], depthDefault: 2, neg: ["no upright sitting", "no back to him"] },
      { id: "rei_liegend_hinten", label: "Du liegst, sie reitet auf dir, Rücken zu dir", orte: LIEG, text: "he lies on his back, she sits on him with her back to him, her knees beside his hips, hands on his knees, her spine arched towards the lens, her pelvis down on his", haende: 0, axes: [...P_BETT, ...DRITT], depthDefault: 2, neg: ["no facing him"] },
      { id: "rei_sitzend_vorn", label: "Du sitzt, sie reitet auf dir, Gesicht zu dir", orte: [...SITZ, ...SITZ_AUTO], text: "he sits leaning back, she sits on him facing him with her knees beside his hips, her arms on his shoulders, her face over his, her pelvis down on his", haende: 0, axes: [...P_SITZ, ...DRITT_TIEF], depthDefault: 2, neg: ["no lying down", "no back to him"] },
      { id: "rei_sitzend_hinten", label: "Du sitzt, sie reitet auf dir, Rücken zu dir", orte: [...SITZ, ...SITZ_AUTO], text: "he sits leaning back, she sits on him with her back to him, her feet beside his hips, her hands on his knees, her pelvis down on his", haende: 0, axes: [...P_SITZ, ...DRITT_TIEF], depthDefault: 2, neg: ["no lying down", "no facing him"] },
      { id: "rei_kante_vorn", label: "Du sitzt auf der Kante, sie steht und senkt sich auf dich, Gesicht zu dir", orte: KANTE, text: "he sits on the edge, she stands in front of him with her back to the room and lowers her pelvis down onto him, her hands on his shoulders, her face over his", haende: 0, axes: [...P_SITZ, ...DRITT_TIEF], depthDefault: 2, neg: ["no lying down"] },
      { id: "rei_macro", label: "Makro, Vereinigung", orte: LIEG, text: "tight close-up where he enters her, her hips sitting on him, nothing else visible", haende: 0, axes: ["macro"], depthDefault: 2, neg: ["no full body"] },
    ],
  },

  doggy: {
    label: "Doggy",
    personen: [1, 3],
    braucht: ["sie", "er"],
    werkzeuge: ["vaginal", "anal"],
    depthDefault: 2,
    neg: ["no shaft outside her", "no gap between bodies"],

    vaginal: {
      label: "vaginal",
      braucht: ["sie", "er"],
      ziel: "her opening",
      depthDefault: 2,
      tiefe: D_PENIS,
      neg: ["no anal", "no dry"],
      stellungen: [
        { id: "dg_kniend", label: "Sie auf allen vieren, du kniest hinter ihr", orte: LIEG, text: "she is on all fours, chest low, back arched, he kneels behind her with his pelvis against her cheeks, both hands on her hips", haende: 1, axes: ["pov", "pov_ueber", "pov_hinten", "hinten", "hinten_tief", "seitlich", "seitlich_tief", "oben", ...DRITT], depthDefault: 2, neg: ["no straight arms"] },
        { id: "dg_stehen", label: "Sie steht vorgebeugt, du stehst hinter ihr", orte: [...KANTE, ...WAND], text: "she stands bent forward with her forearms on the surface, legs apart, he stands behind her with his pelvis against her, one hand on her hip", haende: 1, axes: ["pov_hinten", "pov", "pov_senkrecht", "hinten", "hinten_tief", "seitlich", "seitlich_tief", ...DRITT], depthDefault: 2, neg: ["no straight legs"] },
        { id: "dg_bauch", label: "Sie liegt flach auf dem Bauch, du kniest hinter ihr", orte: LIEG, text: "she lies flat on her stomach, hips slightly lifted, cheek on the surface, he kneels behind her thighs with his pelvis against her", haende: 1, axes: ["pov_hinten", "pov_ueber", "hinten", "hinten_tief", "seitlich_tief", "oben", ...DRITT], depthDefault: 2, neg: ["no raised chest"] },
        { id: "dg_kante", label: "Sie liegt mit dem Becken über die Kante, du stehst dahinter", orte: KANTE, text: "she lies on her stomach with her pelvis over the edge, legs apart, he stands behind the edge with his pelvis against her", haende: 1, axes: ["pov_hinten", "pov_ueber", "hinten", "hinten_tief", "seitlich_tief", ...DRITT], depthDefault: 2, neg: ["no legs closed"] },
        { id: "dg_macro", label: "Makro, von hinten", orte: LIEG, text: "tight close-up where he enters her from behind, her cheeks and his base in frame, nothing else visible", haende: 0, axes: ["macro"], depthDefault: 2, neg: ["no full body"] },
      ],
    },

    anal: {
      label: "anal",
      braucht: ["sie", "er"],
      ziel: "her anus",
      depthDefault: 1,
      tiefe: D_PENIS,
      neg: ["no second opening used", "no dry rim"],
      stellungen: [
        { id: "dga_kniend", label: "Sie auf allen vieren, du kniest hinter ihr", orte: LIEG, ihrGesicht: true, text: "she is on all fours, chest low, back arched, her cheek on the surface and her face turned back towards the lens, he kneels behind her with his pelvis against her cheeks, one hand spreading her", haende: 1, axes: ["pov", "pov_ueber", "pov_hinten", "hinten", "hinten_tief", "seitlich", "seitlich_tief", "oben", ...DRITT], depthDefault: 1, neg: ["no straight arms", "no face hidden"] },
        { id: "dga_stehen", label: "Sie steht vorgebeugt, du stehst hinter ihr", orte: [...KANTE, ...WAND], ihrGesicht: true, text: "she stands bent forward with her forearms on the surface, legs apart, her head turned back over her shoulder, he stands behind her with his pelvis against her, one hand on her hip", haende: 1, axes: ["pov_hinten", "pov", "pov_senkrecht", "hinten", "hinten_tief", "seitlich", "seitlich_tief", ...DRITT], depthDefault: 1, neg: ["no straight legs", "no face hidden"] },
        { id: "dga_bauch", label: "Sie liegt flach auf dem Bauch, du kniest hinter ihr", orte: LIEG, ihrGesicht: true, text: "she lies flat on her stomach, hips slightly lifted, cheek turned to the side towards the lens, he kneels behind her thighs with his pelvis against her", haende: 1, axes: ["pov_hinten", "pov_ueber", "hinten", "hinten_tief", "seitlich_tief", "oben", ...DRITT], depthDefault: 1, neg: ["no raised chest", "no face hidden"] },
        { id: "dga_macro", label: "Makro, Penis am Anus", orte: LIEG, text: "tight close-up on her anus and his glans, lubricant at the rim", haende: 0, axes: ["macro"], depthDefault: 0, neg: ["no full body"] },
      ],
    },
  },

  anal: {
    label: "Anal bei ihr",
    personen: [1, 3],
    braucht: ["sie", "er"],
    werkzeuge: null,
    artig: true,
    depthDefault: 1,
    tiefe: D_PENIS,
    neg: ["no second opening used", "no visible shaft when fully in", "no dry rim"],
    stellungen: [
      { id: "an_vier", label: "Sie auf allen vieren, du hinter ihr", orte: LIEG, ihrGesicht: true, text: "she is on all fours, chest low, back arched, her cheek on the surface and her face turned back towards the lens, he kneels behind her with his glans at her anus, one hand spreading her", haende: 1, axes: ["pov", "hinten", "hinten_tief", "seitlich", "oben"], depthDefault: 1, neg: ["no straight arms", "no face hidden"] },
      { id: "an_ruecken", label: "Sie auf dem Rücken, Beine hoch", orte: LIEG, ihrGesicht: true, text: "she lies on her back, both knees pulled up to her chest, face to the lens, he kneels over her and pushes in from above", haende: 1, axes: ["pov", "seitlich", "oben", "seitlich_tief"], depthDefault: 1, neg: ["no legs lying flat"] },
      { id: "an_bauch", label: "Sie auf dem Bauch, du liegst auf ihr", orte: LIEG, ihrGesicht: true, text: "she lies on her stomach, hips slightly lifted, cheek turned towards the lens, he lies over her back, chest on her shoulders, inside her", haende: 0, axes: ["seitlich", "seitlich_tief", "oben", "hinten_tief"], depthDefault: 1, neg: ["no gap between bodies", "no face hidden"] },
      { id: "an_loeffel", label: "Seitlich liegend, du hinter ihr", orte: LIEG, ihrGesicht: true, text: "both lie on their sides, she in front with the upper knee pulled forward and her face turned back over her shoulder, he behind with his hips against her", haende: 0, axes: ["pov_ueber", "seitlich", "seitlich_tief", "oben"], depthDefault: 1, neg: ["no lying on the back", "no face hidden"] },
      { id: "an_macro", label: "Makro, Penis im Anus", orte: LIEG, text: "tight close-up on her anus stretched around his glans, the rest of the shaft outside, lubricant at the rim", haende: 0, axes: ["macro", "seitlich_tief"], depthDefault: 0, neg: ["no full body"] },
    ],
  },

  stehen_bett: {
    label: "Sie steht am Bett",
    personen: [1, 3],
    braucht: ["sie", "er"],
    werkzeuge: null,
    artig: true,
    depthDefault: 2,
    tiefe: D_PENIS,
    neg: ["no bent back of hers", "no floating feet"],
    stellungen: [
      { id: "st_vorgebeugt", label: "Sie steht vorgebeugt am Bett, du hinter ihr", orte: KANTE, text: "she stands bent forward with her forearms on the mattress, legs apart, he stands behind her inside her", haende: 1, axes: ["pov", "hinten", "seitlich", "seitlich_tief"], depthDefault: 2, neg: ["no straight legs"] },
      { id: "st_ein_bein", label: "Sie steht, ein Bein auf dem Bett", orte: KANTE, text: "she stands sideways to the bed with one knee on the mattress, he stands behind her and pushes in", haende: 1, axes: ["pov", "seitlich", "hinten"], depthDefault: 2, neg: ["no both feet down"] },
      { id: "st_du_sitzt", label: "Du sitzt auf der Bettkante, sie steht vor dir", orte: KANTE, text: "he sits on the edge of the bed, she stands with her back to him and lowers herself onto him, hands on his knees", haende: 0, axes: ["pov_ruecken", "seitlich", "vorn"], depthDefault: 2, neg: ["no lying down"] },
      { id: "st_macro", label: "Makro, im Stehen", orte: KANTE, text: "tight close-up where he enters her from behind, her thighs and his hands in frame, nothing else visible", haende: 0, axes: ["macro", "seitlich_tief"], depthDefault: 2, neg: ["no full body"] },
    ],
  },

  hand: {
    label: "Handjob",
    personen: [1, 4],
    braucht: ["sie"],
    werkzeuge: null,
    artig: true,
    depthDefault: 1,
    tiefe: D_HAND,
    neg: ["no second hand on the shaft", "no oil bottle in frame"],
    stellungen: [
      { id: "hand_du_stehst", label: "Du stehst, sie kniet davor", orte: STEHT, text: "he stands, she kneels in front of him, fist around his shaft, glans free", haende: 1, axes: ["pov", "seitlich", "oben"], depthDefault: 1, neg: ["no mouth on him"] },
      { id: "hand_du_liegst", label: "Du liegst, sie sitzt neben dir", orte: LIEG, text: "he lies on his back, she sits beside his hip with one hand working his shaft, watching it", haende: 0, axes: ["pov_ruecken", "seitlich", "oben"], depthDefault: 1, neg: ["no kneeling"] },
      { id: "hand_beide", label: "Ihr steht, sie von hinten", orte: STEHT, text: "he stands, she stands behind him and reaches around with one fist on his shaft, her chest at his back", haende: 0, axes: ["pov", "seitlich", "vorn_tief"], depthDefault: 1, neg: ["no kneeling"] },
      { id: "hand_auto_fahrer", label: "Du am Steuer, sie beugt sich herüber", orte: FAHRER, text: "he sits in the driver's seat, she leans over from the passenger seat and closes one fist around his shaft", haende: 1, axes: [...P_SITZ], depthDefault: 1, neg: ["no full bodies, only from the hips up"] },
      { id: "hand_auto_beifahrer", label: "Du auf dem Beifahrersitz, sie kniet im Fußraum", orte: BEIFAHRER, text: "he sits on the passenger seat with the backrest tilted, she kneels in the footwell in front of him, one fist around his shaft", haende: 1, axes: [...P_SITZ], depthDefault: 1, neg: ["no full bodies, only from the hips up"] },
      { id: "hand_macro", label: "Makro, Faust am Schaft", orte: [...STEHT, ...LIEG], text: "tight close-up on her fist around the shaft, glans above it, nothing else visible", haende: 0, axes: ["macro", "seitlich_tief"], depthDefault: 1, neg: ["no full body"] },
    ],
  },

  brueste: {
    label: "Tittenfick",
    personen: [1, 4],
    braucht: ["sie"],
    werkzeuge: null,
    artig: true,
    depthDefault: 1,
    tiefe: D_BRUST,
    neg: ["no shaft fully hidden", "no oil bottle"],
    stellungen: [
      { id: "br_du_liegst", label: "Du liegst, sie kniet über deiner Hüfte", orte: LIEG, text: "he lies on his back, she kneels over his hips and presses her breasts around his shaft, glans at her chin", haende: 0, axes: ["pov_ruecken", "seitlich", "oben"], depthDefault: 1, neg: ["no sitting beside"] },
      { id: "br_du_sitzt", label: "Du sitzt, sie kniet zwischen deinen Knien", orte: SITZ, text: "he sits leaning back, she kneels between his knees and takes his shaft between her breasts", haende: 1, axes: ["pov", "seitlich", "vorn_tief"], depthDefault: 1, neg: ["no lying down"] },
      { id: "br_macro", label: "Makro, Schaft zwischen den Brüsten", orte: LIEG, text: "tight close-up on his shaft between her pressed breasts, glans just visible, nothing else", haende: 0, axes: ["macro", "seitlich_tief"], depthDefault: 1, neg: ["no full body"] },
    ],
  },

  schenkel: {
    label: "Schenkelverkehr",
    personen: [1, 4],
    braucht: ["sie"],
    werkzeuge: null,
    artig: true,
    depthDefault: 1,
    tiefe: D_SCHENKEL,
    neg: ["no penetration", "no wet look"],
    stellungen: [
      { id: "sc_seitlich", label: "Ihr liegt beide auf der Seite, du hinter ihr", orte: LIEG, text: "both lie on their sides, he behind her, his shaft pushed between her closed thighs, glans in front of her", haende: 0, axes: ["pov", "seitlich", "seitlich_tief", "oben"], depthDefault: 1, neg: ["no open legs"] },
      { id: "sc_du_liegst", label: "Du liegst, sie sitzt auf deinen Schenkeln", orte: LIEG, text: "he lies on his back, she sits astride his thighs with her legs closed, his shaft between them", haende: 0, axes: ["pov_ruecken", "seitlich", "oben"], depthDefault: 1, neg: ["no penetration"] },
      { id: "sc_macro", label: "Makro, Schaft zwischen den Schenkeln", orte: LIEG, text: "tight close-up on the glans pushing out between her closed thighs, nothing else visible", haende: 0, axes: ["macro", "seitlich_tief"], depthDefault: 2, neg: ["no full body"] },
    ],
  },

  zwei_maenner: {
    label: "Zwei Männer",
    personen: [2],
    braucht: ["sie", "er", "dritter"],
    werkzeuge: null,
    artig: true,
    depthDefault: 2,
    tiefe: D_PENIS,
    neg: ["no third arm per man", "no identical men", "no visible shaft when fully in"],
    stellungen: [
      { id: "zm_doppelt", label: "Sie liegt, einer vorn einer hinten", orte: LIEG, text: "she lies on her side between them, one man in front in her, the other behind her, all three bodies close", haende: 0, axes: ["cam_third", "cam_third_low", "seitlich", "oben"], depthDefault: 2, neg: ["no gap between bodies"] },
      { id: "zm_beide_blasen", label: "Sie kniet, beide stehen vor ihr", orte: STEHT, text: "she kneels between two standing men, one shaft in her mouth, the other in her fist", haende: 0, axes: ["cam_third", "cam_third_low", "seitlich", "vorn"], depthDefault: 1, neg: ["no kneeling on both knees apart"] },
      { id: "zm_einer_blaest", label: "Einer liegt, sie bläst, der andere fickt sie", orte: LIEG, text: "one man lies on his back with his shaft in her mouth, the other kneels behind her inside her", haende: 0, axes: ["cam_third", "cam_third_low", "seitlich", "oben"], depthDefault: 2, neg: ["no empty hands"] },
      { id: "zm_macro", label: "Makro, zwei Männer", orte: LIEG, text: "tight close-up on her stretched around one man while the second waits at her mouth, both glans in frame", haende: 0, axes: ["macro"], depthDefault: 2, neg: ["no full body"] },
    ],
  },

  anal_ihm: {
    label: "Anal bei ihm",
    personen: [1, 3],
    braucht: ["er", "sie"],
    werkzeuge: ["finger", "dildo", "strap", "zunge"],

    finger: {
      label: "Finger",
      braucht: ["er", "sie"],
      ziel: "his anus",
      depthDefault: 1,
      tiefe: D_FINGER_HIM,
      sicht: "the anus and her lubricated finger both clearly visible, nothing of his body in front of them",
      neg: ["no whole hand, no fist", "no finger in the wrong opening", "no dry finger"],
      stellungen: [
        { id: "af_vier", label: "Er auf allen vieren, sie hinter ihm", orte: LIEG, text: "he on all fours, chest low, back arched, she kneels behind him, one hand on his hip, the other with the lubricated index finger at his anus, fingertip just pressing the rim, his cock hanging", haende: 2, axes: ["hinten", "hinten_tief", "seitlich", "seitlich_tief", "oben"], depthDefault: 1, neg: ["no penetration beyond the first joint", "no thumb"] },
        { id: "af_ruecken", label: "Er auf dem Rücken, Beine angehoben", orte: LIEG, text: "he lies on his back, one knee pulled up and held open by her, hips slightly raised, she kneels beside his hip, one finger working his anus, his cock soft on his belly", haende: 0, axes: [...P_EIGEN, "seitlich", "seitlich_tief", "oben"], depthDefault: 1, neg: ["no second hand on his cock", "no flat hips"] },
        { id: "af_bauch", label: "Er auf dem Bauch, sie seitlich über ihm", orte: LIEG, text: "he lies on his stomach, cheek on the pillow, she lies half over him from the side, one hand lifting his cheek, the other reaching between with one finger in his anus", haende: 0, axes: ["pov_eigen", "seitlich", "seitlich_tief", "oben"], depthDefault: 1, neg: ["no lifting both hips off the mattress"] },
        { id: "af_wand", label: "Er an der Wand vorgebeugt, sie dahinter", orte: WAND, text: "he stands bent forward, one palm on the wall, legs apart, she stands behind him and reaches around with one lubricated finger into his anus, her chest at his back", haende: 1, axes: ["pov_eigen", "hinten_tief", "seitlich", "seitlich_tief"], depthDefault: 1, neg: ["no straight legs", "no reaching from the front"] },
        { id: "af_kante", label: "Er sitzt auf der Bettkante, sie kniet davor", orte: KANTE, text: "he sits on the edge of the bed leaning back on one arm, legs spread, she kneels on the floor between his knees and reaches under him with one finger into his anus", haende: 1, axes: [...P_EIGEN, "seitlich_tief", "vorn_tief"], depthDefault: 1, neg: ["no straight back", "no finger visible above his cock"] },
        { id: "af_macro", label: "Makro, Finger am Anus", orte: LIEG, text: "tight close-up on his anus and her lubricated index finger, fingertip denting the rim, his scrotum below in frame, nothing else visible", haende: 0, axes: ["macro", "seitlich_tief"], depthDefault: 1, neg: ["no full body"] },
      ],
    },

    dildo: {
      label: "Dildo",
      braucht: ["er", "sie"],
      ziel: "his anus",
      depthDefault: 2,
      tiefe: D_DILDO_HIM,
      sicht: "the rounded tip, the rim and her fist on the base all visible, the suction cup pointing away from him",
      neg: ["dildo inserted base first", "no suction cup inside him", "no second toy"],
      stellungen: [
        { id: "ad_vier", label: "Er auf allen vieren, sie führt von hinten ein", orte: LIEG, text: "he on all fours, back arched, she kneels behind him holding the dildo by the base, rounded tip at his anus, suction cup pointing at the camera, one hand on his hip", haende: 2, axes: ["hinten", "hinten_tief", "seitlich", "seitlich_tief", "oben"], depthDefault: 2, neg: ["no dildo turned around", "no hand covering the base"] },
        { id: "ad_ruecken", label: "Er auf dem Rücken, Beine hoch, sie führt ein", orte: LIEG, text: "he lies on his back, both knees pulled up and open, she kneels between his legs and pushes the dildo in with the rounded tip first, the base and her fist still outside, his cock on his belly", haende: 0, axes: [...P_EIGEN, "seitlich_tief", "oben"], depthDefault: 2, neg: ["no dildo upside down", "no whole toy inside"] },
        { id: "ad_bauch", label: "Er auf dem Bauch, sie schiebt von hinten", orte: LIEG, text: "he lies on his stomach, hips slightly lifted, she kneels behind his thighs and works the dildo into him, tip first, the base still visible in her fist", haende: 0, axes: ["pov_eigen", "hinten_tief", "seitlich", "seitlich_tief"], depthDefault: 2, neg: ["no flat hips", "no base hidden"] },
        { id: "ad_wand", label: "Er an der Wand, sie von hinten", orte: WAND, text: "he stands bent forward with both palms on the wall, legs apart, she stands behind him and pushes the dildo in tip first, her other hand flat on his lower back", haende: 2, axes: ["seitlich", "seitlich_tief", "hinten_tief"], depthDefault: 2, neg: ["no straight legs", "no toy from the front"] },
        { id: "ad_kante", label: "Er auf der Bettkante, sie kniet davor", orte: KANTE, text: "he sits on the bed edge leaning back on both hands, legs wide, she kneels on the floor and guides the dildo up into him, rounded tip first, base in her fist", haende: 2, axes: ["seitlich_tief", "vorn_tief", "unten"], depthDefault: 2, neg: ["no straight torso", "no dildo above his cock"] },
        { id: "ad_macro", label: "Makro, Dildo im Anus", orte: LIEG, text: "tight close-up on his anus stretched around the dildo shaft, her fingers on the base, the rounded tip no longer visible inside him, lubricant at the rim", haende: 0, axes: ["macro"], depthDefault: 2, neg: ["no full body"] },
      ],
    },

    strap: {
      label: "Umschnallgürtel",
      braucht: ["er", "sie"],
      ziel: "his anus",
      depthDefault: 3,
      tiefe: D_STRAP,
      sicht: "the point where the strap-on enters him and the harness on her hips both visible, nothing in front of them",
      neg: ["no strap-on floating, harness must sit on her hips", "no second toy"],
      stellungen: [
        { id: "as_vier", label: "Er auf allen vieren, sie steht dahinter", orte: LIEG, text: "he on all fours, chest low, she stands behind him with the harness on her hips, both hands on his hips, the strap-on half inside him, her thighs against his", haende: 2, axes: ["hinten", "hinten_tief", "seitlich", "seitlich_tief", "oben"], depthDefault: 3, neg: ["no strap-on in front of the harness", "no straight arms"] },
        { id: "as_ruecken", label: "Er auf dem Rücken, Beine über ihren Hüften", orte: LIEG, text: "he lies on his back, both legs up over her hips, she kneels between his thighs bent over him, harness straps visible on her hips, the strap-on inside him, her hands beside his chest", haende: 0, axes: [...P_EIGEN, "seitlich_tief", "oben"], depthDefault: 3, neg: ["no legs lying flat", "no harness hidden"] },
        { id: "as_bauch", label: "Er auf dem Bauch, sie liegt auf ihm", orte: LIEG, text: "he lies on his stomach, she lies over his back with her chest on his shoulders, hips between his legs, strap-on inside him, her hands braced beside his head", haende: 0, axes: ["pov_eigen", "seitlich", "seitlich_tief", "oben"], depthDefault: 3, neg: ["no gap between their bodies", "no harness hidden"] },
        { id: "as_wand", label: "Er an der Wand, sie drängt von hinten", orte: WAND, text: "he stands bent forward, forearms on the wall, she stands behind him pressed close, one hand on his hip, the strap-on deep inside him, her hair on his shoulder", haende: 2, axes: ["seitlich", "seitlich_tief", "hinten_tief"], depthDefault: 3, neg: ["no straight legs", "no distance between hips"] },
        { id: "as_loeffel", label: "Seitlich liegend, sie hinter ihm", orte: LIEG, text: "both lie on their sides, he in front with the upper knee pulled forward, she behind him with her hips against his, strap-on inside him, one arm under his head", haende: 0, axes: [...P_EIGEN, "seitlich", "seitlich_tief", "oben"], depthDefault: 3, neg: ["no lying on the back", "no harness hidden"] },
        { id: "as_macro", label: "Makro, Übergang Gürtel und Körper", orte: LIEG, text: "tight close-up on the point where the strap-on enters his anus, the base of the toy against her pelvis, harness strap across her hip, her skin against his cheeks", haende: 0, axes: ["macro"], depthDefault: 3, neg: ["no full body"] },
      ],
    },

    zunge: {
      label: "Zunge",
      braucht: ["er", "sie"],
      ziel: "his anus",
      depthDefault: 2,
      tiefe: D_ZUNGE_HIM,
      sicht: "his anus and her tongue both clearly visible, his cheeks held apart by her fingers, nothing of his body in front of them",
      neg: ["no licking the scrotum instead of the anus", "no extra hands, no third arm"],
      stellungen: [
        { id: "rim_vier", label: "Er auf allen vieren, sie kniet hinter ihm", orte: LIEG, text: "he on all fours, chest lowered, back arched down, she kneels behind him between his calves, both hands pulling his cheeks wide apart, her tongue flat on his anus, eyes closed, hair falling forward", haende: 2, axes: ["hinten", "hinten_tief", "seitlich", "seitlich_tief", "oben"], depthDefault: 2, neg: ["no penetration", "no hands of his in frame"] },
        { id: "rim_ruecken", label: "Er auf dem Rücken, Becken hoch, Beine über ihren Schultern", orte: LIEG, text: "he lies on his back, hips lifted off the mattress, both knees pulled up over her shoulders, she kneels between his legs bent forward, one hand spreading him, tongue on his anus, his cock resting soft on his belly", haende: 0, axes: [...P_EIGEN, "seitlich", "seitlich_tief", "oben"], depthDefault: 2, neg: ["no raised hips without support", "no feet in frame"] },
        { id: "rim_wand", label: "Er steht vorgebeugt an der Wand, sie kniet dahinter", orte: WAND, text: "he stands bent forward, forehead and one palm against the wall, legs apart, she kneels behind him on the floor, both hands on his cheeks, tongue pressed flat to his anus, his cock hanging down", haende: 1, axes: ["pov_eigen", "hinten_tief", "seitlich", "seitlich_tief"], depthDefault: 2, neg: ["no straight standing legs", "no wall without contact"] },
        { id: "rim_bauch", label: "Er auf dem Bauch, sie liegt seitlich über ihm", orte: LIEG, text: "he lies flat on his stomach, face turned to the side on the pillow, one arm folded under his head, she lies half over him from the side, elbow propped, one hand lifting his cheek, tongue on his anus, her hair falling on his back", haende: 0, axes: ["pov_eigen", "seitlich", "seitlich_tief", "oben"], depthDefault: 1, neg: ["no lifting the whole hip off the mattress"] },
        { id: "rim_kante", label: "Er sitzt auf der Bettkante, sie kniet auf dem Boden", orte: KANTE, text: "he sits on the edge of the bed, leaning back on one straight arm, legs spread wide, she kneels on the floor between his knees, head low, one hand on his thigh, tongue on his anus, his cock hanging between his legs", haende: 1, axes: [...P_EIGEN, "seitlich_tief", "vorn_tief"], depthDefault: 1, neg: ["no straight back", "no feet dangling"] },
        { id: "rim_macro", label: "Makro, Zunge am Anus", orte: LIEG, text: "tight close-up on his anus and her tongue, cheeks held apart by her fingers, the flat tongue pressed on the rim, her chin and upper lip in frame, nothing else visible", haende: 0, axes: ["macro"], depthDefault: 2, neg: ["no full body"] },
      ],
    },
  },
};

export const ART = BLOECKE;

export const POSE = Object.fromEntries(
  Object.values(BLOECKE)
    .flatMap((a) => [
      ...(a.stellungen ?? []),
      ...Object.values(a).flatMap((s) => (s?.stellungen ? s.stellungen : [])),
    ])
    .map((p) => [p.id, p])
);

export const ART_ORDER = [
  "solo", "fingern", "dildo", "lecken", "oral", "vag", "reiten", "doggy",
  "anal", "stehen_bett", "hand", "brueste", "schenkel", "zwei_maenner", "anal_ihm",
];

export const GRENZE = 1000;
export const NEG_MAX = 600;

export const LEER_ART = {
  label: "",
  personen: [],
  braucht: [],
  werkzeuge: null,
  stellungen: [],
  tiefe: [],
  neg: [],
};

export const ART_SAFE = new Proxy(BLOECKE, {
  get: (ziel, schluessel) => ziel[schluessel] ?? LEER_ART,
});