// promptBloecke.js

export const GRENZE = 1000;
export const NEG_MAX = 600;

export const ART_ORDER = [
  "vag", "reiten", "doggy", "anal", "solo", "hand", "oral", "lecken",
  "fingern", "dildo", "brueste", "schenkel", "stehen_bett", "zwei_maenner", "anal_ihm",
];

export const BLOECKE = [
  { key: "art", nr: 1, label: "Was passiert", hilfe: "Die Handlung bestimmt alles darunter." },
  { key: "werkzeug", nr: 2, label: "Womit", hilfe: "Nur bei Handlungen mit Werkzeug." },
  { key: "tiefe", nr: 3, label: "Wie tief", hilfe: "Stufe des Werkzeugs. Steht am Ende als harte Geometrie im Prompt." },
  { key: "bild", nr: 4, label: "Was zeigt das Bild", hilfe: "Personen, Ausschnitt und Gesichter in einer Entscheidung. Nur, was aus dieser Handlung heraus möglich ist." },
  { key: "ort", nr: 5, label: "Wo", hilfe: "Eine Fläche, keine Stadt. Filtert die Haltungen." },
  { key: "stellung", nr: 6, label: "Haltung", hilfe: "Nur Lagen, die auf dieser Fläche Platz haben." },
  { key: "haende", nr: 7, label: "Hände", hilfe: "Frei, an ihr oder gefesselt. Gefesselte Hände nehmen die eigene Kamera weg." },
  { key: "quelle", nr: 8, label: "Wie wird aufgenommen", hilfe: "Aus der Hand oder mit stehender Kamera." },
  { key: "kamera", nr: 9, label: "Kamerawinkel", hilfe: "Nur Winkel, die zur Haltung und zur Quelle passen." },
  { key: "aufnahme", nr: 10, label: "Aufnahme", hilfe: "Heimlich heißt: schief, eng, Rauschen, kein Blick in die Linse." },
  { key: "gesicht", nr: 11, label: "Ihr Gesicht", hilfe: "Miene und Augenrichtung. Nur, wenn ihr Gesicht im Bild ist." },
  { key: "kleidung", nr: 12, label: "Kleidung", hilfe: "Was sie noch anhat." },
  { key: "fluessigkeit", nr: 13, label: "Flüssigkeit", hilfe: "Squirt nur mit Vulva im Bild, Sperma nur mit Penis im Spiel." },
  { key: "licht", nr: 14, label: "Licht", hilfe: "Handyoptik, kein Blitz bei Flüssigkeit." },
  { key: "zusatz", nr: 15, label: "Zusatz", hilfe: "Freitext, wird wörtlich ans Ende gehängt." },
];

export const EN = {
  "Normal, Missionar": "missionary",
  "Reiten": "riding",
  "Doggy": "from behind",
  "Anal bei ihr": "anal sex",
  "Selbstbefriedigung": "she masturbates",
  "Handjob": "handjob",
  "Blasen": "blowjob",
  "Lecken": "cunnilingus",
  "Fingern": "fingering",
  "Toy bei ihr": "toy on her",
  "Tittenfick": "titfuck",
  "Schenkelverkehr": "thighjob",
  "Sie steht an der Kante": "standing at the edge",
  "Zwei Männer": "two men",
  "Anal bei ihm": "anal on him",

  "Finger": "finger",
  "Dildo": "dildo",
  "Zunge": "tongue",
  "Umschnallgürtel": "strap-on",
  "vaginal": "vaginally",
  "anal": "anally",
  "oral": "in her mouth",

  "Bett": "on the bed",
  "Couch": "on the couch",
  "Sessel": "in the armchair",
  "Boden": "on the floor",
  "Tisch": "on the table",
  "Arbeitsplatte": "on the counter",
  "Waschmaschine": "on the washing machine",
  "Treppe": "on the stairs",
  "Wand": "against the wall",
  "Dusche": "in the shower",
  "Badewanne": "in the bathtub",
  "Sauna": "in the sauna",
  "Fahrersitz": "on the driver's seat",
  "Beifahrersitz": "on the passenger seat",
  "Rückbank": "on the back seat",
  "Kofferraum": "in the open trunk",

  "nackt": "nude",
  "BH": "wearing only a bra",
  "Dessous": "wearing lingerie",
  "Slip beiseite": "panties pulled to the side",
  "halb bekleidet": "partly dressed",
  "T-Shirt hochgeschoben": "t-shirt pulled up",
  "Kleid hochgeschoben": "dress pulled up",
  "Strümpfe": "wearing stockings",
  "Strapse": "wearing a garter belt",
  "Bademantel offen": "open bathrobe",

  "frei": "free, resting",
  "eine Hand an ihrer Hüfte": "one hand on her hip",
  "eine Hand an ihrem Kopf": "one hand on her head",
  "eine Hand an ihrer Brust": "one hand on her breast",
  "eine Hand stützt ab": "one hand bracing",
  "Hände über dem Kopf": "hands tied above the head",
  "Hände auf dem Rücken": "hands tied behind the back",
  "ans Bett": "hands tied to the bed",
  "an den Stuhl": "hands tied to a chair",
  "Fußfesseln": "ankles tied together",

  "kein": "none",
  "Squirt, wenig": "squirt, a little",
  "Squirt, mittel": "squirt, a moderate amount",
  "Sperma, wenig": "cum, a little",
  "Sperma, mittel": "cum, a moderate amount",
  "beides, wenig": "squirt and cum, a little",

  "du filmst": "you yourself, in your own hand",
  "jemand filmt": "somebody else, holding the phone",
  "aus der Ferne": "nobody, the phone left standing at a distance",

  "normal": "normal",
  "heimlich": "secretly",
  "erwischt": "caught",

  "ruhig": "relaxed, mouth closed",
  "Mund leicht offen": "mouth slightly open",
  "Lippen geöffnet, schwer atmend": "lips parted, breathing hard",
  "stöhnt": "moaning, mouth open",
  "stöhnt laut": "moaning loudly, mouth wide",
  "Zähne an der Lippe": "teeth on her lower lip",
  "Augen zugekniffen": "eyes squeezed shut with pleasure",
  "Orgasmus": "orgasm face, features pulled tight, mouth open",
  "kurzer Schrei": "short cry, mouth wide open",
  "danach, selig": "afterwards, blissed out, face slack",
  "Wangen gerötet": "cheeks flushed and shiny",
  "in die Kamera": "eyes straight to the lens, small smile",
  "in die Kamera, stöhnend": "eyes to the lens, mouth open, moaning",
  "lachend": "laughing",
  "ertappt": "caught, half laughing",
  "abgewandt": "face turned away, eyes off the camera",
  "zu ihm": "eyes up at him",
  "an sich selbst": "eyes down on herself, watching",
  "Augen zu": "eyes shut",

  "Tageslicht": "daylight",
  "Abendlicht": "evening light",
  "Kunstlicht": "indoor lamp light",
  "Kerze": "candlelight",
  "Dämmerung": "dusk",
  "Blitz": "phone flash",
};

export const ORTE = [
  "Bett", "Couch", "Sessel", "Boden", "Tisch", "Arbeitsplatte", "Waschmaschine",
  "Treppe", "Wand", "Dusche", "Badewanne", "Sauna",
  "Fahrersitz", "Beifahrersitz", "Rückbank", "Kofferraum",
];

export const ENG = ["Fahrersitz", "Beifahrersitz", "Rückbank", "Kofferraum", "Dusche"];
export const OHNE_FERN = ["Dusche"];

const LIEG = [
  "Bett", "Couch", "Sessel", "Boden", "Tisch", "Arbeitsplatte", "Waschmaschine",
  "Treppe", "Rückbank", "Kofferraum", "Badewanne", "Sauna",
];
const WAND = ["Wand", "Dusche", "Treppe"];
const KANTE = [
  "Bett", "Couch", "Sessel", "Tisch", "Arbeitsplatte", "Waschmaschine", "Treppe", "Badewanne",
];
const SITZ = ["Bett", "Couch", "Sessel", "Boden", "Tisch", "Arbeitsplatte", "Waschmaschine", "Rückbank", "Kofferraum"];
const STEHT = ["Boden", "Wand", "Dusche", "Treppe"];
const FAHRER = ["Fahrersitz"];
const BEIFAHRER = ["Beifahrersitz"];
const SITZ_AUTO = ["Fahrersitz", "Beifahrersitz"];

export const TIE = ["Bett", "Couch", "Sessel", "Treppe", "Kofferraum"];
export const STUHL = ["Sessel"];

export const NEGREF = [
  "no different face",
  "no changed hairline",
  "no beard, no stubble",
  "no changed body weight",
  "no extra tattoos",
  "no other skin tone",
  "no plastic skin",
];

export const NEGPOV = [
  "no side view",
  "no third person angle",
  "no visible phone",
  "no wide room view",
  "no full body from outside",
  "no her head at the bottom edge",
];

export const NEGFERN = [
  "no hand holding the phone",
  "no arm in frame",
  "no selfie angle",
  "no phone in the frame",
];

export const NEGPENIS = [
  "no shaft lying flat on his belly",
  "no glans resting against her outside",
  "no air gap between his pelvis and her body",
  "no hovering above her",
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

// ---------- Kameras ----------
// Neun Winkel, nach Blickrichtung gruppiert. gruppe steuert den Ausschnitt.

export const CAMS = {
  pov: {
    label: "POV, Handy an deinem Auge nach vorn",
    gruppe: "gleich",
    winkel: "phone in his own right hand at his own eye height, lens pointing away from him along his line of sight, his forearm and thumb edge along the lower edge of the frame, his own body only a dark edge at the bottom",
    solo: "phone just outside the frame at his own eye height, lens pointing away from him along his line of sight",
    neg: ["no side view"],
  },
  pov_bauch: {
    label: "POV, über deinen Bauch steil nach unten",
    gruppe: "abwaerts",
    winkel: "phone in his own right hand held above his own chest, lens tilted steeply down along his own body: his belly and pubic hair in the lower third of the frame, his shaft and her vulva taking it directly above his belly, her belly and breasts above that, her face at the very top edge of the frame, her body strongly foreshortened and running away from the lens",
    solo: "phone just outside the frame above his own stomach, lens tilted steeply down along his own body, his belly in the lower third, her body beyond it foreshortened, her face at the top edge",
    neg: ["no side view", "no her head at the bottom edge", "no her face below the shaft", "no body lying across the frame"],
  },
  pov_tief: {
    label: "POV, tief neben deiner Hüfte nach oben",
    gruppe: "aufwaerts",
    winkel: "phone in his own hand low beside his hip, lens tilted up along her body: his shaft and balls in the lower third, her belly and breasts above, her face at the top edge, everything heavily foreshortened",
    solo: "phone just outside the frame low beside his hip, lens tilted up along her body",
    neg: ["no side view", "no her head at the bottom edge"],
  },
  pov_hinten: {
    label: "POV, von hinten über deine Hüfte",
    gruppe: "gleich",
    winkel: "phone in his own hand beside his own hip, lens forward past his hip at her back, her spine and the back of her head along the frame, his hip as a dark edge",
    solo: "phone just outside the frame beside his hip, lens forward at her back",
    neg: ["no side view", "no her face to the lens"],
  },
  pov_nah: {
    label: "POV, dicht am Kontakt",
    gruppe: "kontakt",
    winkel: "phone in his own hand a hand width from the contact, wide angle, his shaft entering her filling the frame, her skin around it, nothing else",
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
    winkel: "held by a second person at chest height, one step off-axis, slightly crooked, the holder's hands not in frame",
    solo: "held by a second person at chest height, one step off-axis, slightly crooked",
    neg: ["no centred framing"],
  },
  cam_third_tief: {
    label: "Jemand hält das Handy tief, auf Kopf und Hände",
    gruppe: "aufwaerts",
    winkel: "held by a second person low near the floor, pointing slightly up at her head and her hands at the same time, both inside the frame, slightly crooked",
    solo: "held by a second person low near the floor, pointing slightly up, slightly crooked",
    neg: ["no centred framing", "no her head out of frame"],
  },
  cam_third_hoch: {
    label: "Jemand hält das Handy hoch, von oben",
    gruppe: "abwaerts",
    winkel: "held by a second person standing above, pointing down at the contact from shoulder height, slightly crooked",
    solo: "held by a second person standing above, pointing down from shoulder height, slightly crooked",
    neg: ["no centred framing"],
  },
  fern: {
    label: "Handy liegt, frontal versetzt",
    gruppe: "gleich",
    winkel: "phone propped on a shelf or on the floor at hip height, whole scene in frame, slightly crooked, nobody holding it",
    solo: "phone propped at hip height, whole scene in frame, slightly crooked, nobody holding it",
    fern: "phone propped on a shelf or on the floor at hip height, whole scene in frame including the room around it, both bodies complete from head to feet, slightly crooked, nobody holding it",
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

export const SELF_CAMERAS = ["pov", "pov_bauch", "pov_tief", "pov_hinten", "pov_nah", "macro"];
export const THIRD_CAMERAS = ["cam_third", "cam_third_tief", "cam_third_hoch", "macro"];
export const FERN_CAMERAS = ["fern", "fern_seitlich", "macro"];

export const POV_ACHSEN = ["pov", "pov_bauch", "pov_tief", "pov_hinten", "pov_nah"];

export const QUELLEN = ["du filmst", "jemand filmt", "aus der Ferne"];
export const SOURCE_CAMERAS = [SELF_CAMERAS, THIRD_CAMERAS, FERN_CAMERAS];

// Alte Winkelnamen aus den Haltungen, auf die neun reduziert.
export const KAMERA_MAP = {
  pov: "pov",
  pov_arm: "pov",
  pov_ruecken: "pov_bauch",
  pov_senkrecht: "pov_bauch",
  pov_zwischen: "pov_bauch",
  pov_ueber: "pov_hinten",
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
  cam_third_low: "cam_third_tief",
  sie_vorn_tief: "cam_third_tief",
  sie_seitlich_tief: "cam_third_tief",
  sie_hinten_tief: "cam_third_tief",
  oben: "cam_third_hoch",
  cam_third_hoch: "cam_third_hoch",
  sie_oben: "cam_third_hoch",
  steht_hoch: "cam_third_hoch",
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
  fern_hoch: "cam_third_hoch",
  fern_nah: "pov_nah",
  steht_seitlich: "fern_seitlich",
  steht_seitlich_tief: "fern_seitlich",
  fern_seitlich: "fern_seitlich",
};

export const WEIT_FERN = ["fern"];
export const NAH_CAMS = ["macro", "pov_nah", "pov_bauch", "pov_tief", "cam_third_tief"];
export const WEIT_CAMS = ["pov", "cam_third", "fern", "fern_seitlich"];
export const VON_OBEN = ["pov_bauch", "cam_third_hoch", "fern"];

// ---------- Bildinhalt ----------
// Personen, Ausschnitt und Gesichter in einem Wert.

export const BILD = [
  { id: "sie_ganz", label: "sie, ganz", refs: 0, crop: "ganz", ihr: true, sein: false, neg: [] },
  { id: "sie_oberkoerper", label: "sie, Oberkörper", refs: 0, crop: "oberkoerper", ihr: true, sein: false, neg: ["no legs in frame"] },
  { id: "sie_gesicht", label: "sie, nur Gesicht", refs: 0, crop: "gesicht", ihr: true, sein: false, neg: ["no bodies below the shoulders"] },
  { id: "sie_er", label: "sie und er", refs: 1, crop: "ganz", ihr: true, sein: true, neg: [] },
  { id: "sie_er_ohne", label: "sie und er, ohne Gesichter", refs: 1, crop: "ganz", ihr: false, sein: false, neg: ["no faces"] },
  { id: "sie_er_aus", label: "sie, er nicht im Bild", refs: 4, crop: "ganz", ihr: true, sein: false, neg: ["no man in frame"] },
  { id: "nur_er", label: "nur er", refs: 3, crop: "ganz", ihr: false, sein: true, neg: ["no woman in frame"] },
  { id: "kontakt", label: "nur Kontakt", refs: 1, crop: "kontakt", ihr: false, sein: false, neg: ["no full bodies", "no faces"] },
  { id: "zwei_maenner", label: "sie und zwei Männer", refs: 2, crop: "ganz", ihr: true, sein: false, neg: [] },
];

// Ausschnitttexte, je nach Blickrichtung.
export const ANSCHNITT_TEXT = {
  ganz: { abwaerts: "", aufwaerts: "", gleich: "", kontakt: "" },
  oberkoerper: {
    abwaerts: "framed from her waist up, her chest and face filling the frame",
    aufwaerts: "framed from her waist up, her chest and face filling the frame",
    gleich: "framed from her waist up, her chest and face filling the frame",
    kontakt: "framed from her waist up",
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

// Gefesselte Hände: keine eigene Kamera mehr möglich.
export const HANDFESSELN = ["Hände über dem Kopf", "Hände auf dem Rücken", "ans Bett", "an den Stuhl"];

export const GESICHT = [
  { id: "ruhig", label: "ruhig", text: "relaxed, mouth closed", neg: ["no open mouth"] },
  { id: "leicht_offen", label: "Mund leicht offen", text: "mouth slightly open", neg: ["no closed mouth"] },
  { id: "atmet", label: "Lippen geöffnet, schwer atmend", text: "lips parted, breathing hard", neg: ["no closed mouth"] },
  { id: "stoehnt", label: "stöhnt", text: "moaning, mouth open", neg: ["no closed mouth, no calm face"] },
  { id: "stoehnt_laut", label: "stöhnt laut", text: "moaning loudly, mouth wide", neg: ["no closed mouth, no quiet face"] },
  { id: "lippe", label: "Zähne an der Lippe", text: "teeth on her lower lip", neg: ["no open mouth"] },
  { id: "augen_zu_lust", label: "Augen zugekniffen", text: "eyes squeezed shut with pleasure", neg: ["no wide open eyes"] },
  { id: "orgasmus", label: "Orgasmus", text: "orgasm face, features pulled tight, mouth open", neg: ["no calm face, no closed mouth"] },
  { id: "schrei", label: "kurzer Schrei", text: "short cry, mouth wide open", neg: ["no closed mouth, no small mouth"] },
  { id: "danach", label: "danach, selig", text: "afterwards, blissed out, face slack", neg: ["no tense face"] },
  { id: "geroetet", label: "Wangen gerötet", text: "cheeks flushed and shiny", neg: ["no pale even skin"] },
  { id: "kamera", label: "in die Kamera", text: "eyes straight to the lens, small smile", neg: ["no eyes closed", "no looking away"] },
  { id: "kamera_stoehnt", label: "in die Kamera, stöhnend", text: "eyes to the lens, mouth open, moaning", neg: ["no eyes closed", "no closed mouth"] },
  { id: "lachend", label: "lachend", text: "laughing", neg: ["no serious face"] },
  { id: "ertappt", label: "ertappt", text: "caught, half laughing", neg: ["no calm face"] },
  { id: "abgewandt", label: "abgewandt", text: "face turned away, eyes off the camera", neg: ["no eyes to the lens"] },
  { id: "zu_ihm", label: "zu ihm", text: "eyes up at him", neg: ["no eyes to the lens"] },
  { id: "selbst", label: "an sich selbst", text: "eyes down on herself, watching", neg: ["no eyes to the lens"] },
  { id: "augen_zu", label: "Augen zu", text: "eyes shut", neg: ["no open eyes"] },
];

export const AUFNAHME = ["normal", "heimlich", "erwischt"];

export const KLEIDUNG = [
  "nackt", "BH", "Dessous", "Slip beiseite", "halb bekleidet",
  "T-Shirt hochgeschoben", "Kleid hochgeschoben", "Strümpfe", "Strapse", "Bademantel offen",
];

export const FLUESSIG = [
  "kein", "Squirt, wenig", "Squirt, mittel", "Sperma, wenig", "Sperma, mittel", "beides, wenig",
];

export const LOOKS = ["Tageslicht", "Abendlicht", "Kunstlicht", "Kerze", "Dämmerung", "Blitz"];

export const ZWEI_MANN = [
  "einer vorn, einer hinten", "beide blasen, einer bläst, einer fickt", "doppelt in sie",
];

export const LEER = {
  art: null, werkzeug: null, tiefe: null, bild: null, ort: null, stellung: null,
  haende: null, quelle: 0, kamera: null, aufnahme: null, gesicht: null,
  kleidung: null, fluessigkeit: null, licht: null, zusatz: "",
};

// ---------- Tiefen ----------

export const D_PENIS = [
  ["Eichel", "penis_eichel",
   "his glans only just touches {Z}, the rest of his shaft outside and fully visible",
   "only the glans makes contact, nothing swallowed",
   "no shaft inside her, no gap between glans and her body"],
  ["halb", "penis_halb",
   "his glans and the front half of his shaft are inside {Z}, the base and the rest of the shaft still outside and visible",
   "half the length swallowed, the base still outside and visible",
   "no upright shaft standing out of her, no air gap between her pelvis and his"],
  ["ganz", "penis_ganz",
   "his whole shaft is inside {Z}, nothing of the shaft shows between the bodies, only his base and his scrotum stay outside",
   "full length in, flesh against flesh, no shaft visible",
   "no shaft lying on his belly, no glans resting outside, no gap between the bodies"],
  ["bis zum Anschlag", "penis_anschlag",
   "his whole shaft is inside {Z} and pressed in, her flesh dents around his base, nothing of the shaft shows between the bodies",
   "full length plus pressure, skin bunched, no shaft visible",
   "no shaft lying on his belly, no glans resting outside, no floating pelvis"],
];

export const D_FINGER = [
  ["Spitze", "finger_spitze", "fingertip only at {Z}", "tip denting the entrance, nothing inside", "no penetration beyond the first joint"],
  ["ein Finger", "finger_eins", "one finger inside {Z} up to the knuckle", "one finger, knuckle at the entrance", "no second finger"],
  ["zwei Finger", "finger_zwei", "two fingers inside {Z}, slightly spread", "two fingers, opening stretched around them", "no third finger, no fist"],
  ["tief", "finger_tief", "two fingers pushed deep into {Z}, palm against her", "fingers fully in, palm contact", "no fist, no thumb"],
];

export const D_DILDO = [
  ["Spitze", "dildo_spitze", "rounded tip only at {Z}, the base and the hand outside", "tip touching, toy mostly outside", "no dildo turned around"],
  ["ein Drittel", "dildo_drittel", "first third inside {Z}, the base still in the hand outside", "one third in, shaft still long outside", "no base inside"],
  ["halb", "dildo_halb", "half the toy inside {Z}, the hand at the base outside", "half length in, hand visible at the base", "no whole toy inside"],
  ["ganz", "dildo_ganz", "toy almost fully inside {Z}, only the base and the hand outside", "full length in, base at the rim", "no suction cup inside her"],
];

export const D_ZUNGE = [
  ["Spitze", "zunge_spitze", "only the tip of her tongue touches {Z}", "tip contact, tongue otherwise visible", "no tongue inside"],
  ["flach", "zunge_flach", "flat tongue wide over {Z}, lips on her skin", "whole tongue surface, no tip-only contact", "no pointed tongue"],
  ["eingedrückt", "zunge_drueck", "tongue pressed a few millimetres into {Z}, rim dented", "slight stretch, still shallow", "no deep penetration"],
  ["tief", "zunge_tief", "tongue inside {Z} up to the middle, nose on her skin", "tongue partly inside, rim closed around it", "no whole tongue inside"],
];

export const D_ORAL = [
  ["Eichel", "oral_eichel", "only the glans between her lips, the shaft outside", "glans inside, shaft outside", "no deeper"],
  ["halb", "oral_halb", "half the shaft in her mouth, the hand at the base", "half length in, lips mid-shaft", "no full length"],
  ["ganz", "oral_ganz", "whole shaft in her mouth, her nose at his pelvis", "full length in, lips at the base", "no gap, no shaft visible"],
  ["tief in den Hals", "oral_hals", "shaft pushed past her lips into her throat, her chin pressed to his scrotum", "deep, throat visibly stretched", "no gagging face, no pulled back head"],
];

export const D_HAND = [
  ["locker", "hand_locker", "loose fist around the shaft, the glans clear above it", "fingers barely closed", "no tight grip"],
  ["fest", "hand_fest", "firm fist, skin slightly bunched in front of it", "tight grip, foreskin pushed forward", "no loose fingers"],
  ["schnell", "hand_schnell", "fast motion, the hand blurred on the shaft", "motion blur only on the hand", "no sharp hand"],
  ["Kante", "hand_kante", "palm edge pressed under the glans", "pressure point under the corona", "no full fist"],
];

export const D_BRUST = [
  ["dazwischen", "brust_dazwischen", "shaft between her breasts, the glans above them", "shaft hidden, glans out", "no deeper"],
  ["gedrückt", "brust_gedrueckt", "breasts pressed together around the shaft, skin dented", "tight, glans just at her chin", "no loose breasts"],
  ["tief", "brust_tief", "shaft pushed up to her chin, breasts squeezed hard", "deep between the breasts, glans at her lips", "no gap, no shaft visible"],
];

export const D_SCHENKEL = [
  ["dazwischen", "schenkel_dazwischen", "shaft between her closed thighs, the glans in front of them", "shaft hidden, glans out", "no penetration"],
  ["gedrückt", "schenkel_gedrueckt", "thighs pressed together, shaft squeezed between them", "tight, skin dented", "no loose legs"],
  ["bis zum Anschlag", "schenkel_anschlag", "pushed fully through, the glans far in front of her thighs", "full length through, base at her back", "no shaft visible"],
];

export const D_FINGER_HIM = [
  ["Spitze", "him_finger_spitze", "fingertip at {Z}, rim barely dented", "tip contact only", "no penetration beyond the joint"],
  ["ein Finger", "him_finger_eins", "one finger inside {Z} up to the knuckle", "one finger, knuckle at the rim", "no second finger"],
  ["zwei Finger", "him_finger_zwei", "two fingers inside {Z}, slightly spread", "opening stretched around two fingers", "no third finger"],
  ["tief", "him_finger_tief", "two fingers deep in {Z}, palm on his cheek", "fingers fully in, palm contact", "no fist"],
];

export const D_DILDO_HIM = [
  ["Spitze", "him_dildo_spitze", "rounded tip only at {Z}, suction cup pointing away", "tip touching, toy outside", "no dildo turned around"],
  ["ein Drittel", "him_dildo_drittel", "first third inside {Z}, base in her fist outside", "one third in, shaft long outside", "no base inside"],
  ["halb", "him_dildo_halb", "half the toy inside {Z}, rest in her fist", "half length in, hand at the base", "no whole toy inside"],
  ["ganz", "him_dildo_ganz", "toy almost fully in {Z}, only the base outside", "full length in, base at the rim", "no suction cup inside"],
];

export const D_STRAP = [
  ["Spitze", "strap_spitze", "tip of the strap-on at {Z}, harness on her hips", "tip touching, toy mostly outside", "no harness floating"],
  ["halb", "strap_halb", "half the strap-on inside {Z}, base at her pelvis", "half length in, base against her", "no gap between base and pelvis"],
  ["ganz", "strap_ganz", "strap-on fully inside {Z}, their pelvises touching", "full length in, no shaft visible", "no gap, no shaft showing"],
  ["bis zum Anschlag", "strap_anschlag", "full length plus pressure, his flesh dented by her pelvis", "pelvis pressed in, skin bunched", "no air gap"],
];

export const D_ZUNGE_HIM = [
  ["Zungenspitze am Anus", "zunge_spitze", "only the very tip of her tongue touches {Z}, chin and lips still off his skin", "the tongue is fully visible and only the tip makes contact", "no tongue pushed in, no open mouth"],
  ["Zunge flach darüber", "zunge_flach", "her tongue lies flat and wide across {Z}, lips resting on his skin", "flat tongue, no tip-only contact, whole surface of the tongue visible", "no pointed tongue, no penetration"],
  ["Zunge leicht eingedrückt", "zunge_drueck", "her tongue presses a few millimetres into {Z}, the rim visibly dented around it", "the sphincter slightly stretched by the tongue, still shallow", "no deep penetration, no gaping, no finger"],
  ["Zunge tief", "zunge_tief", "her tongue pushes into {Z} up to the middle, the anus closes around it, her nose pressed flat to his skin", "at most a third of her tongue length is inside, the rim wraps it", "no whole tongue disappearing, no finger inside"],
  ["Zunge und Finger", "zunge_finger", "her tongue on {Z} while one lubricated index finger works beside it", "finger and tongue both visible at the rim, the opening fully filled by them", "no second finger, no fist, no strap"],
];

// ---------- Handlungen ----------

const D_NAH = ["pov_nah", "pov_arm"];
const DRITT = ["cam_third", "cam_third_low", "cam_third_hoch", "cam_third_seitlich", "cam_third_hinten", "cam_third_nah"];
const SIE = ["sie_vorn", "sie_oben", "sie_arm", "sie_nah"];
const SIE_HINTEN = ["sie_hinten", "sie_hinten_tief", "sie_seitlich", "sie_arm"];

export const ART = {
  vag: {
    label: "Normal, Missionar",
    personen: [1, 3, 4],
    braucht: ["sie", "er"],
    ziel: "her opening",
    werkzeuge: null,
    depthDefault: 2,
    tiefe: D_PENIS,
    neg: ["no anal", "no dry", "no shaft outside her"],
    stellungen: [
      { id: "vag_missionar", label: "Sie liegt auf dem Rücken, du über ihr", orte: LIEG, text: "she lies on her back, both knees up and open, he kneels over her and lowers his pelvis onto hers, his weight on his forearms beside her", haende: 1, axes: ["pov_ruecken", "pov", "pov_senkrecht", "pov_zwischen", "pov_knie", ...D_NAH, "seitlich", "oben", "seitlich_tief", ...DRITT, ...SIE], depthDefault: 2, neg: ["no legs lying flat", "no gap between bodies"] },
      { id: "vag_loeffel", label: "Ihr liegt beide auf der Seite, du hinter ihr", orte: LIEG, text: "both lie on their sides, she in front with the upper knee pulled forward, he behind with his pelvis against her, one arm under her head", haende: 0, axes: ["pov_ueber", "pov_seitlich", ...D_NAH, "seitlich", "oben", ...DRITT, ...SIE_HINTEN], depthDefault: 2, neg: ["no lying on the back"] },
      { id: "vag_bauch", label: "Sie auf dem Bauch, du liegst auf ihr", orte: LIEG, text: "she lies on her stomach, hips slightly lifted, he lies over her back with his chest on her shoulders, his pelvis pressed down on her, his hands beside her head", haende: 0, axes: ["pov_ueber", "pov_seitlich", ...D_NAH, "seitlich", "oben", ...DRITT, ...SIE_HINTEN], depthDefault: 2, neg: ["no gap between bodies"] },
      { id: "vag_kante", label: "Sie liegt mit dem Becken über die Kante, du stehst davor", orte: KANTE, text: "she lies on her back with her pelvis at the edge and her legs open, he stands in front of the edge and pushes down into her from above, his hands on her thighs", haende: 0, axes: ["pov_ruecken", "pov_senkrecht", "pov_knie", ...D_NAH, "seitlich", "seitlich_tief", ...DRITT, "sie_oben", "sie_arm", "sie_nah"], depthDefault: 2, neg: ["no flat legs"] },
      { id: "vag_sessel", label: "Sie sitzt auf der Sessellehne, du stehst davor", orte: [...STUHL, "Couch", "Tisch"], text: "she sits on the armrest leaning back with her hands behind her, legs open, he stands in front of her between her knees, his pelvis against hers", haende: 0, axes: ["pov", "pov_low", "pov_seitlich", "pov_knie", ...D_NAH, "seitlich", "vorn_tief", ...DRITT, ...SIE], depthDefault: 2, neg: ["no sitting straight up"] },
      { id: "vag_treppe", label: "Sie liegt auf der Treppe, du über ihr", orte: ["Treppe"], text: "she lies on her back across the steps, hips at the edge of one step, both knees up, he kneels two steps lower and leans over her, his pelvis against hers", haende: 1, axes: ["pov_ruecken", "pov", "pov_senkrecht", "pov_knie", ...D_NAH, "seitlich", "seitlich_tief", ...DRITT, ...SIE], depthDefault: 2, neg: ["no flat legs"] },
      { id: "vag_wasch", label: "Sie sitzt auf der Waschmaschine, du stehst davor", orte: ["Waschmaschine", "Arbeitsplatte"], text: "she sits on the edge of the machine leaning back on her hands, legs open around him, he stands between her knees, his pelvis against hers", haende: 0, axes: ["pov", "pov_low", "pov_seitlich", "pov_knie", ...D_NAH, "seitlich", "vorn_tief", ...DRITT, ...SIE], depthDefault: 2, neg: ["no straight legs of hers"] },
      { id: "vag_rueckbank", label: "Sie liegt auf der Rückbank, du über ihr", orte: ["Rückbank", "Kofferraum"], text: "she lies on her back on the seat with one knee against the backrest, he kneels over her in the narrow space, his pelvis against hers", haende: 1, axes: ["pov_ruecken", "pov", "pov_senkrecht", "pov_knie", ...D_NAH, "oben"], depthDefault: 2, neg: ["no room around them"] },
      { id: "vag_macro", label: "Makro, Vereinigung", orte: LIEG, text: "tight close-up where he enters her, her hips and his pelvis in frame, nothing else visible", haende: 0, axes: ["macro"], depthDefault: 2, neg: ["no full body"] },
    ],
  },

  reiten: {
    label: "Reiten",
    personen: [1, 3],
    braucht: ["sie", "er"],
    ziel: "her opening",
    werkzeuge: null,
    artig: true,
    depthDefault: 2,
    tiefe: D_PENIS,
    neg: ["no shaft lying on his belly", "no hovering above him", "no air gap between her pelvis and his", "no floating knees"],
    stellungen: [
      { id: "rei_pov", label: "Du liegst, sie hockt über dir", orte: LIEG, text: "he lies on his back, she has lowered herself down onto him with her knees wide and leans forward over him, hands on his chest, her pelvis sitting on his, his belly in the near foreground, the shaft disappearing into her", haende: 0, axes: ["pov_ruecken", "pov_senkrecht", "pov_zwischen", ...D_NAH, ...DRITT, ...SIE], depthDefault: 2, neg: ["no side view", "no upright sitting"] },
      { id: "rei_du_liegst", label: "Du liegst, sie hockt über dir, aufrecht", orte: LIEG, text: "he lies on his back, she sits on him upright with her knees wide beside his hips, her pelvis resting on his, hands on his chest", haende: 0, axes: ["pov_ruecken", "pov_senkrecht", "pov_zwischen", ...D_NAH, "seitlich", "oben", "vorn_tief", ...DRITT, ...SIE], depthDefault: 2, neg: ["no leaning back"] },
      { id: "rei_du_sitzt", label: "Du sitzt, sie reitet aufrecht auf dir", orte: [...SITZ, ...SITZ_AUTO], text: "he sits leaning back, she sits on him upright with her knees beside his hips, her pelvis down on his, hands on his shoulders", haende: 0, axes: ["pov_ruecken", "pov", "pov_senkrecht", ...D_NAH, "seitlich", "vorn", ...DRITT, ...SIE], depthDefault: 2, neg: ["no lying down"] },
      { id: "rei_rueckwaerts", label: "Du liegst, sie reitet mit dem Rücken zu dir", orte: LIEG, text: "he lies on his back, she has lowered herself down onto him facing away, her pelvis on his, hands on his knees, her back arched", haende: 0, axes: ["pov_ruecken", "pov_senkrecht", ...D_NAH, "seitlich", "oben", ...DRITT, ...SIE], depthDefault: 2, neg: ["no facing him"] },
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
        { id: "dg_kniend", label: "Sie auf allen vieren, du kniest hinter ihr", orte: LIEG, text: "she is on all fours, chest low, back arched, he kneels behind her with his pelvis against her cheeks, both hands on her hips", haende: 1, axes: ["pov", "pov_ueber", "pov_hinten", ...D_NAH, "hinten", "hinten_tief", "seitlich", "oben", ...DRITT, ...SIE_HINTEN], depthDefault: 2, neg: ["no straight arms"] },
        { id: "dg_stehen", label: "Sie steht vorgebeugt, du stehst hinter ihr", orte: [...KANTE, ...WAND], text: "she stands bent forward with her forearms on the surface, legs apart, he stands behind her with his pelvis against her, one hand on her hip", haende: 1, axes: ["pov_hinten", "pov", "pov_senkrecht", ...D_NAH, "hinten", "hinten_tief", "seitlich", ...DRITT, ...SIE_HINTEN], depthDefault: 2, neg: ["no straight legs"] },
        { id: "dg_bauch", label: "Sie liegt flach auf dem Bauch, du kniest hinter ihr", orte: LIEG, text: "she lies flat on her stomach, hips slightly lifted, cheek on the surface, he kneels behind her thighs with his pelvis against her", haende: 1, axes: ["pov_hinten", "pov_ueber", ...D_NAH, "hinten", "hinten_tief", "oben", ...DRITT, ...SIE_HINTEN], depthDefault: 2, neg: ["no raised chest"] },
        { id: "dg_kante", label: "Sie liegt mit dem Becken über die Kante, du stehst dahinter", orte: KANTE, text: "she lies on her stomach with her pelvis over the edge, legs apart, he stands behind the edge with his pelvis against her", haende: 1, axes: ["pov_hinten", "pov_ueber", ...D_NAH, "hinten", "hinten_tief", "seitlich_tief", ...DRITT, ...SIE_HINTEN], depthDefault: 2, neg: ["no legs closed"] },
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
        { id: "dga_kniend", label: "Sie auf allen vieren, du kniest hinter ihr", orte: LIEG, text: "she is on all fours, chest low, back arched, he kneels behind her with his pelvis against her cheeks, one hand spreading her", haende: 1, axes: ["pov", "pov_ueber", "pov_hinten", ...D_NAH, "hinten", "hinten_tief", "seitlich", "oben", ...DRITT, ...SIE_HINTEN], depthDefault: 1, neg: ["no straight arms"] },
        { id: "dga_stehen", label: "Sie steht vorgebeugt, du stehst hinter ihr", orte: [...KANTE, ...WAND], text: "she stands bent forward with her forearms on the surface, legs apart, he stands behind her with his pelvis against her, one hand on her hip", haende: 1, axes: ["pov_hinten", "pov", "pov_senkrecht", ...D_NAH, "hinten", "hinten_tief", "seitlich", ...DRITT, ...SIE_HINTEN], depthDefault: 1, neg: ["no straight legs"] },
        { id: "dga_bauch", label: "Sie liegt flach auf dem Bauch, du kniest hinter ihr", orte: LIEG, text: "she lies flat on her stomach, hips slightly lifted, cheek on the surface, he kneels behind her thighs with his pelvis against her", haende: 1, axes: ["pov_hinten", "pov_ueber", ...D_NAH, "hinten", "hinten_tief", "oben", ...DRITT, ...SIE_HINTEN], depthDefault: 1, neg: ["no raised chest"] },
        { id: "dga_macro", label: "Makro, Penis am Anus", orte: LIEG, text: "tight close-up on her anus and his glans, lubricant at the rim", haende: 0, axes: ["macro"], depthDefault: 0, neg: ["no full body"] },
      ],
    },
  },

  anal: {
    label: "Anal bei ihr",
    personen: [1, 3],
    braucht: ["sie", "er"],
    ziel: "her anus",
    werkzeuge: null,
    depthDefault: 1,
    tiefe: D_PENIS,
    neg: ["no second opening used", "no dry rim", "no upright shaft outside her"],
    stellungen: [
      { id: "an_ruecken", label: "Sie auf dem Rücken, Beine hoch, du über ihr", orte: LIEG, text: "she lies on her back, both knees pulled up to her chest, he kneels over her and lowers his pelvis onto hers", haende: 1, axes: ["pov_ruecken", "pov", "pov_senkrecht", "pov_zwischen", "pov_knie", ...D_NAH, "seitlich", "oben", "seitlich_tief", ...DRITT, ...SIE], depthDefault: 1, neg: ["no legs lying flat"] },
      { id: "an_bauch", label: "Sie auf dem Bauch, du liegst auf ihr", orte: LIEG, text: "she lies on her stomach, hips slightly lifted, he lies over her back, chest on her shoulders, his pelvis pressed down on her", haende: 0, axes: ["pov_ueber", "pov_seitlich", ...D_NAH, "seitlich", "oben", ...DRITT, ...SIE_HINTEN], depthDefault: 1, neg: ["no gap between bodies"] },
      { id: "an_loeffel", label: "Ihr liegt beide auf der Seite, du hinter ihr", orte: LIEG, text: "both lie on their sides, she in front with the upper knee pulled forward, he behind with his pelvis against her", haende: 0, axes: ["pov_ueber", "pov_seitlich", ...D_NAH, "seitlich", "oben", ...DRITT, ...SIE_HINTEN], depthDefault: 1, neg: ["no lying on the back"] },
      { id: "an_vier", label: "Sie auf allen vieren, du kniest hinter ihr", orte: LIEG, text: "she is on all fours, chest low, back arched, he kneels behind her with his pelvis against her cheeks, one hand spreading her", haende: 1, axes: ["pov", "pov_ueber", "pov_hinten", ...D_NAH, "hinten", "hinten_tief", "seitlich", "oben", ...DRITT, ...SIE_HINTEN], depthDefault: 1, neg: ["no straight arms"] },
      { id: "an_kante", label: "Sie liegt mit dem Becken über die Kante, du stehst dahinter", orte: KANTE, text: "she lies on her stomach with her pelvis over the edge, legs apart, he stands behind the edge with his pelvis against her", haende: 1, axes: ["pov_hinten", "pov_ueber", ...D_NAH, "hinten", "hinten_tief", "seitlich_tief", ...DRITT, ...SIE_HINTEN], depthDefault: 1, neg: ["no legs closed"] },
      { id: "an_macro", label: "Makro, Penis am Anus", orte: LIEG, text: "tight close-up on her anus and his glans, lubricant at the rim", haende: 0, axes: ["macro"], depthDefault: 0, neg: ["no full body"] },
    ],
  },

  solo: {
    label: "Selbstbefriedigung",
    personen: [0, 4],
    braucht: ["sie"],
    werkzeuge: ["finger", "toy"],
    depthDefault: 2,

    finger: {
      label: "Finger",
      braucht: ["sie"],
      ziel: "her opening",
      depthDefault: 2,
      tiefe: D_FINGER,
      neg: ["no second person", "no toy"],
      stellungen: [
        { id: "so_f_sitz", label: "Sie sitzt, lehnt zurück, Beine gespreizt", orte: [...SITZ, ...BEIFAHRER], text: "she sits leaning back on one arm, legs spread wide, two fingers working between her lips, the other hand on her thigh", haende: 0, axes: ["pov", "pov_low", "pov_seitlich", "pov_knie", ...D_NAH, "vorn", "vorn_tief", "oben", "seitlich", ...DRITT, ...SIE], depthDefault: 2, neg: ["no closed legs"] },
        { id: "so_f_liegen", label: "Sie liegt auf dem Rücken, ein Knie angehoben", orte: LIEG, text: "she lies on her back, one knee pulled up and out, the hand working between her legs, head turned away", haende: 0, axes: ["pov", "pov_low", "pov_ruecken", "pov_seitlich", "pov_senkrecht", "pov_knie", ...D_NAH, "seitlich", "oben", ...DRITT, ...SIE], depthDefault: 2, neg: ["no flat legs"] },
        { id: "so_f_wand", label: "Sie steht an der Wand, ein Bein angehoben", orte: WAND, text: "she stands with her back to the wall, one foot lifted onto something, the hand between her legs, head tipped back", haende: 0, axes: ["pov", "pov_seitlich", "pov_knie", ...D_NAH, "seitlich", "vorn", ...DRITT, ...SIE], depthDefault: 2, neg: ["no straight legs"] },
        { id: "so_f_macro", label: "Makro, Finger an der Vulva", orte: LIEG, text: "tight close-up on her vulva and two fingers, the other hand pulling a lip open, nothing else visible", haende: 0, axes: ["macro"], depthDefault: 2, neg: ["no full body", "no face"] },
      ],
    },

    toy: {
      label: "Toy",
      braucht: ["sie"],
      ziel: "her opening",
      depthDefault: 2,
      tiefe: D_DILDO,
      neg: ["no second person", "dildo inserted base first", "no suction cup inside her"],
      stellungen: [
        { id: "so_t_liegen", label: "Sie liegt, führt selbst ein", orte: LIEG, text: "she lies on her back, legs open, guiding the dildo herself with the rounded tip towards her, base in her own fist", haende: 0, axes: ["pov", "pov_ruecken", "pov_senkrecht", "pov_knie", ...D_NAH, "vorn", "oben", "seitlich", ...DRITT, ...SIE], depthDefault: 2, neg: ["no second pair of hands"] },
        { id: "so_t_sitz", label: "Sie sitzt, Beine gespreizt", orte: SITZ, text: "she sits leaning back on one arm, legs open, the dildo in her other hand with the rounded tip towards her", haende: 0, axes: ["pov", "pov_low", "pov_seitlich", "pov_knie", ...D_NAH, "vorn_tief", "oben", ...DRITT, ...SIE], depthDefault: 2, neg: ["no closed legs"] },
        { id: "so_t_macro", label: "Makro, Toy an ihr", orte: LIEG, text: "tight close-up on her opening around the dildo shaft, her fingers at the base, nothing else visible", haende: 0, axes: ["macro"], depthDefault: 2, neg: ["no full body"] },
      ],
    },
  },

  hand: {
    label: "Handjob",
    personen: [0, 1, 4],
    braucht: ["sie", "er"],
    ziel: "his shaft",
    werkzeuge: null,
    depthDefault: 1,
    tiefe: D_HAND,
    neg: ["no second hand on the shaft", "no oil bottle in frame"],
    stellungen: [
      { id: "hand_du_stehst", label: "Du stehst, sie kniet vor dir", orte: STEHT, text: "he stands, she kneels in front of him with her fist on his shaft", haende: 0, axes: ["pov_ruecken", "pov", "pov_senkrecht", "pov_seitlich", "pov_knie", ...D_NAH, "seitlich", "oben", ...DRITT, ...SIE], depthDefault: 1, neg: ["no mouth on him"] },
      { id: "hand_du_liegst", label: "Du liegst, sie sitzt neben deiner Hüfte", orte: LIEG, text: "he lies on his back, she sits beside his hip turned towards him, one hand working his shaft, watching it", haende: 0, axes: ["pov", "pov_ueber", "pov_seitlich", "pov_senkrecht", "pov_knie", ...D_NAH, "seitlich", "oben", ...DRITT, ...SIE], depthDefault: 1, neg: ["no kneeling"] },
      { id: "hand_beide", label: "Ihr steht, sie greift von hinten um dich", orte: STEHT, text: "he stands, she stands behind him and reaches around with one fist on his shaft, her chest at his back", haende: 0, axes: ["pov_ueber", "pov", "pov_seitlich", ...D_NAH, "seitlich", "vorn", ...DRITT, ...SIE], depthDefault: 1, neg: ["no kneeling"] },
      { id: "hand_auto_fahrer", label: "Du am Steuer, sie beugt sich herüber", orte: FAHRER, text: "he sits in the driver's seat, she leans over from the passenger seat and closes one fist around his shaft, her head beside his shoulder", haende: 0, axes: ["pov_ruecken", "pov", "pov_senkrecht", ...D_NAH, "seitlich", "oben"], depthDefault: 1, neg: ["no full bodies, only from the hips up"] },
      { id: "hand_auto_beifahrer", label: "Du auf dem Beifahrersitz, sie kniet im Fußraum", orte: BEIFAHRER, text: "he sits on the passenger seat with the backrest tilted, she kneels in the footwell in front of him with one fist on his shaft", haende: 0, axes: ["pov_ruecken", "pov", "pov_senkrecht", ...D_NAH, "seitlich", "oben"], depthDefault: 1, neg: ["no full bodies, only from the hips up"] },
      { id: "hand_macro", label: "Makro, Faust am Schaft", orte: [...STEHT, ...LIEG], text: "tight close-up on her fist around the shaft, the glans above it, nothing else visible", haende: 0, axes: ["macro"], depthDefault: 1, neg: ["no full body"] },
    ],
  },

  oral: {
    label: "Blasen",
    personen: [0, 1, 4],
    braucht: ["sie", "er"],
    ziel: "her lips",
    werkzeuge: null,
    depthDefault: 1,
    tiefe: D_ORAL,
    neg: ["no teeth visible", "no hand covering the glans"],
    stellungen: [
      { id: "oral_knien", label: "Sie kniet vor dir, du stehst", orte: STEHT, text: "he stands, she kneels in front of him, hands on his thighs, her lips on his shaft", haende: 0, axes: ["pov_ruecken", "pov", "pov_senkrecht", "pov_seitlich", "pov_knie", ...D_NAH, "seitlich", "oben", "seitlich_tief", ...DRITT, ...SIE], depthDefault: 1, neg: ["no straight back of hers"] },
      { id: "oral_du_liegst", label: "Du liegst, sie liegt seitlich neben dir", orte: LIEG, text: "he lies on his back, she lies beside him propped on one elbow, her head turned to his hip, her lips on his shaft", haende: 0, axes: ["pov", "pov_ueber", "pov_seitlich", "pov_senkrecht", "pov_knie", ...D_NAH, "seitlich", "oben", ...DRITT, ...SIE], depthDefault: 1, neg: ["no kneeling"] },
      { id: "oral_du_liegst_vorn", label: "Du liegst, sie kniet zwischen deinen Beinen", orte: LIEG, text: "he lies on his back, she kneels between his legs bent over him, her hair falling on his thigh, her lips on his shaft", haende: 0, axes: ["pov_ruecken", "pov_low", "pov_senkrecht", "pov_zwischen", "pov_knie", ...D_NAH, "seitlich", "vorn_tief", ...DRITT, ...SIE], depthDefault: 2, neg: ["no sitting up"] },
      { id: "oral_sie_liegt", label: "Sie liegt mit dem Kopf über die Kante, du stehst davor", orte: KANTE, text: "she lies on her back with her head over the edge, he stands in front of the edge and pushes down into her mouth from above", haende: 0, axes: ["pov_ruecken", "pov_senkrecht", "pov_knie", ...D_NAH, "seitlich", "seitlich_tief", ...DRITT, ...SIE], depthDefault: 2, neg: ["no head resting flat"] },
      { id: "oral_auto_fahrer", label: "Du am Steuer, sie beugt sich herüber", orte: FAHRER, text: "he sits in the driver's seat, she leans over from the passenger seat with her upper body in his lap, her lips on his shaft, one hand on his thigh", haende: 0, axes: ["pov_ruecken", "pov", "pov_senkrecht", ...D_NAH, "seitlich", "oben"], depthDefault: 1, neg: ["no full bodies, only from the hips up"] },
      { id: "oral_macro", label: "Makro, Mund am Schaft", orte: [...LIEG, ...STEHT], text: "tight close-up on her lips around the shaft, her fingers at the base, nothing else visible", haende: 0, axes: ["macro"], depthDefault: 1, neg: ["no full body", "no eyes"] },
    ],
  },

  lecken: {
    label: "Lecken",
    personen: [0, 1, 4],
    braucht: ["sie"],
    ziel: "her vulva",
    werkzeuge: null,
    depthDefault: 1,
    tiefe: D_ZUNGE,
    neg: ["no nose in her", "no closed mouth"],
    stellungen: [
      { id: "leck_liegen", label: "Sie liegt, du liegst zwischen ihren Beinen", orte: LIEG, text: "she lies on her back, both knees over his shoulders, he lies between her legs, mouth on her vulva", haende: 0, axes: ["pov_low", "pov_ueber", "pov_seitlich", ...D_NAH, "seitlich", "oben", "seitlich_tief", ...DRITT, ...SIE], depthDefault: 1, neg: ["no flat legs"] },
      { id: "leck_kante", label: "Sie sitzt auf der Kante, du kniest davor", orte: KANTE, text: "she sits on the edge leaning back on both hands, legs wide, he kneels in front of the edge, mouth on her", haende: 0, axes: ["pov_low", "pov", "pov_seitlich", "pov_knie", ...D_NAH, "seitlich", "vorn_tief", ...DRITT, ...SIE], depthDefault: 1, neg: ["no straight back"] },
      { id: "leck_stehen", label: "Sie steht an der Wand, ein Bein auf deiner Schulter", orte: WAND, text: "she stands with one foot on his shoulder, back against the wall, he kneels in front of her, mouth on her", haende: 1, axes: ["pov_low", "pov", "pov_seitlich", "pov_knie", ...D_NAH, "seitlich", "vorn_tief", ...DRITT, ...SIE], depthDefault: 1, neg: ["no both feet on the floor"] },
      { id: "leck_vier", label: "Sie auf allen vieren, du kniest hinter ihr", orte: LIEG, text: "she is on all fours, he kneels behind her, both hands on her cheeks, mouth from behind", haende: 1, axes: ["pov", "pov_ueber", "pov_hinten", ...D_NAH, "hinten_tief", "seitlich", "oben", ...DRITT, ...SIE_HINTEN], depthDefault: 1, neg: ["no straight arms"] },
      { id: "leck_macro", label: "Makro, Zunge an ihr", orte: LIEG, text: "tight close-up on her vulva and his tongue, lips and chin in frame, nothing else visible", haende: 0, axes: ["macro"], depthDefault: 1, neg: ["no full body", "no eyes"] },
    ],
  },

  fingern: {
    label: "Fingern",
    personen: [0, 1, 4],
    braucht: ["sie"],
    ziel: "her opening",
    werkzeuge: null,
    depthDefault: 2,
    tiefe: D_FINGER,
    neg: ["no whole hand", "no thumb inside", "no dry fingers"],
    stellungen: [
      { id: "fin_liegen", label: "Sie liegt, du kniest zwischen ihren Beinen", orte: LIEG, text: "she lies on her back, both knees up and open, he kneels between her legs, two fingers working between her lips, thumb on her clit", haende: 1, axes: ["pov_ruecken", "pov", "pov_senkrecht", "pov_zwischen", "pov_knie", ...D_NAH, "seitlich", "oben", "seitlich_tief", ...DRITT, ...SIE], depthDefault: 2, neg: ["no closed knees"] },
      { id: "fin_hinter", label: "Sie auf allen vieren, du kniest hinter ihr", orte: LIEG, text: "she is on all fours, chest low, he kneels behind her and reaches around between her legs with two fingers", haende: 1, axes: ["pov", "pov_ueber", "pov_hinten", ...D_NAH, "hinten", "seitlich", "oben", ...DRITT, ...SIE_HINTEN], depthDefault: 2, neg: ["no straight arms"] },
      { id: "fin_seitlich", label: "Ihr liegt beide auf der Seite, du hinter ihr", orte: LIEG, text: "both lie on their sides facing the same way, he behind her, one arm under her head, two fingers between her legs", haende: 1, axes: ["pov_ueber", "pov_seitlich", ...D_NAH, "seitlich", "oben", ...DRITT, ...SIE_HINTEN], depthDefault: 1, neg: ["no facing each other"] },
      { id: "fin_macro", label: "Makro, Finger an ihr", orte: LIEG, text: "tight close-up on her vulva and two fingers, her lips stretched around them, nothing else visible", haende: 0, axes: ["macro"], depthDefault: 2, neg: ["no full body", "no face"] },
    ],
  },

  dildo: {
    label: "Toy bei ihr",
    personen: [0, 1, 4],
    braucht: ["sie", "er"],
    werkzeuge: ["vaginal", "oral", "anal"],
    depthDefault: 2,

    vaginal: {
      label: "vaginal",
      braucht: ["sie", "er"],
      ziel: "her opening",
      depthDefault: 2,
      tiefe: D_DILDO,
      neg: ["dildo inserted base first", "no suction cup inside her"],
      stellungen: [
        { id: "dv_liegen", label: "Sie liegt, du führst von vorn ein", orte: LIEG, text: "she lies on her back, legs open, he holds the dildo with the rounded tip towards her, base and hand outside", haende: 1, axes: ["pov_ruecken", "pov", "pov_senkrecht", "pov_zwischen", "pov_knie", ...D_NAH, "seitlich", "oben", "vorn_tief", ...DRITT, ...SIE], depthDefault: 2, neg: ["no dildo turned around"] },
        { id: "dv_vier", label: "Sie auf allen vieren, du kniest hinter ihr", orte: LIEG, text: "she is on all fours, he kneels behind her with the rounded tip towards her, his other hand on her hip", haende: 1, axes: ["pov", "pov_ueber", "pov_hinten", ...D_NAH, "hinten", "seitlich", "oben", ...DRITT, ...SIE_HINTEN], depthDefault: 2, neg: ["no base hidden"] },
        { id: "dv_sie_selbst", label: "Sie führt selbst, du filmst", orte: [...LIEG, ...SITZ], text: "she lies or sits with her legs open and guides the dildo herself, base in her own fist", haende: 0, axes: ["pov", "pov_ruecken", "pov_senkrecht", "pov_knie", ...D_NAH, "vorn", "oben", "seitlich", ...DRITT, ...SIE], depthDefault: 2, neg: ["no second pair of hands"] },
        { id: "dv_macro", label: "Makro, Dildo an ihr", orte: LIEG, text: "tight close-up on her opening around the dildo shaft, his fingers at the base, nothing else visible", haende: 0, axes: ["macro"], depthDefault: 2, neg: ["no base first", "no full body"] },
      ],
    },

    oral: {
      label: "oral",
      braucht: ["sie", "er"],
      ziel: "her lips",
      depthDefault: 2,
      tiefe: D_DILDO,
      neg: ["dildo inserted base first", "no suction cup in her mouth"],
      stellungen: [
        { id: "do_kniend", label: "Sie kniet vor dir, du hältst das Toy", orte: LIEG, text: "she kneels in front of him, head tipped back, he guides the rounded tip between her lips, base in his fist, his other hand in her hair", haende: 1, axes: ["pov_ruecken", "pov", "pov_senkrecht", "pov_knie", ...D_NAH, "seitlich", "oben", ...DRITT, ...SIE], depthDefault: 2, neg: ["no dildo turned around"] },
        { id: "do_liegend", label: "Sie liegt auf dem Rücken, Kopf zu dir, du hältst das Toy", orte: LIEG, text: "she lies on her back with her head tipped over the edge towards him, mouth open, he guides the rounded tip in from above, base in his fist", haende: 0, axes: ["pov_ruecken", "pov_senkrecht", "pov_knie", ...D_NAH, "seitlich", "seitlich_tief", ...DRITT, ...SIE], depthDefault: 2, neg: ["no head resting flat"] },
        { id: "do_sie_selbst", label: "Sie führt es selbst in den Mund, du filmst", orte: [...LIEG, ...STEHT], text: "she holds the toy herself with the rounded tip at her lips, base in her own fist, eyes up", haende: 0, axes: ["pov", "pov_ruecken", "pov_senkrecht", "pov_knie", ...D_NAH, "seitlich", "oben", ...DRITT, ...SIE], depthDefault: 2, neg: ["no second pair of hands"] },
        { id: "do_macro", label: "Makro, Toy am Mund", orte: LIEG, text: "tight close-up on her lips around the rounded tip, his fingers at the base, nothing else visible", haende: 0, axes: ["macro"], depthDefault: 2, neg: ["no full body"] },
      ],
    },

    anal: {
      label: "anal",
      braucht: ["sie", "er"],
      ziel: "her anus",
      depthDefault: 1,
      tiefe: D_DILDO,
      neg: ["dildo inserted base first", "no suction cup inside her", "no dry rim"],
      stellungen: [
        { id: "da_vier", label: "Sie auf allen vieren, du kniest hinter ihr", orte: LIEG, text: "she is on all fours, chest low, he kneels behind her, one hand spreading her, the rounded tip at her anus, base in his fist", haende: 1, axes: ["pov", "pov_ueber", "pov_hinten", ...D_NAH, "hinten", "hinten_tief", "oben", ...DRITT, ...SIE_HINTEN], depthDefault: 1, neg: ["no straight arms"] },
        { id: "da_ruecken", label: "Sie auf dem Rücken, Beine hoch, du kniest davor", orte: LIEG, text: "she lies on her back, both knees up and open, he kneels between her legs with the rounded tip towards her, base in his fist, her vulva free below", haende: 0, axes: ["pov_ruecken", "pov_senkrecht", "pov_zwischen", ...D_NAH, "seitlich", "oben", ...DRITT, ...SIE], depthDefault: 1, neg: ["no legs lying flat"] },
        { id: "da_sie_selbst", label: "Sie führt selbst ein, du filmst", orte: LIEG, text: "she lies on her side with the upper knee pulled up and guides the toy herself, base in her own fist, eyes down on it", haende: 0, axes: ["pov", "pov_seitlich", ...D_NAH, "seitlich", "oben", ...DRITT, ...SIE], depthDefault: 1, neg: ["no second pair of hands"] },
        { id: "da_macro", label: "Makro, Toy am Anus", orte: LIEG, text: "tight close-up on her anus and the rounded tip, lubricant at the rim, nothing else visible", haende: 0, axes: ["macro"], depthDefault: 1, neg: ["no full body", "no dry rim"] },
      ],
    },
  },

  brueste: {
    label: "Tittenfick",
    personen: [0, 1],
    braucht: ["sie", "er"],
    ziel: "his shaft",
    werkzeuge: null,
    depthDefault: 1,
    tiefe: D_BRUST,
    neg: ["no shaft fully hidden", "no oil bottle"],
    stellungen: [
      { id: "br_du_liegst", label: "Du liegst, sie kniet über deiner Hüfte", orte: LIEG, text: "he lies on his back, she kneels over his hips and presses her breasts together around his shaft, the glans at her chin", haende: 0, axes: ["pov_ruecken", "pov_low", "pov_senkrecht", "pov_zwischen", ...D_NAH, "seitlich", "oben", ...DRITT, ...SIE], depthDefault: 1, neg: ["no sitting beside"] },
      { id: "br_du_sitzt", label: "Du sitzt, sie kniet zwischen deinen Knien", orte: SITZ, text: "he sits leaning back, she kneels between his knees and takes his shaft between her breasts", haende: 0, axes: ["pov_ruecken", "pov", "pov_senkrecht", ...D_NAH, "seitlich", "vorn_tief", ...DRITT, ...SIE], depthDefault: 1, neg: ["no lying down"] },
      { id: "br_macro", label: "Makro, Schaft zwischen den Brüsten", orte: LIEG, text: "tight close-up on his shaft between her pressed breasts, the glans just visible, nothing else", haende: 0, axes: ["macro"], depthDefault: 1, neg: ["no face above the chin"] },
    ],
  },

  schenkel: {
    label: "Schenkelverkehr",
    personen: [0, 1],
    braucht: ["sie", "er"],
    ziel: "his shaft",
    werkzeuge: null,
    depthDefault: 1,
    tiefe: D_SCHENKEL,
    neg: ["no penetration", "no wet look"],
    stellungen: [
      { id: "sc_seitlich", label: "Ihr liegt beide auf der Seite, du hinter ihr", orte: LIEG, text: "both lie on their sides, he behind her, his shaft between her closed thighs, the glans in front of her", haende: 0, axes: ["pov_ueber", "pov_seitlich", ...D_NAH, "seitlich", "oben", ...DRITT, ...SIE_HINTEN], depthDefault: 1, neg: ["no open legs"] },
      { id: "sc_du_liegst", label: "Du liegst, sie sitzt auf deinen Schenkeln", orte: LIEG, text: "he lies on his back, she sits astride his thighs with her legs closed, his shaft between them", haende: 0, axes: ["pov_ruecken", "pov_senkrecht", "pov_zwischen", ...D_NAH, "seitlich", "oben", ...DRITT, ...SIE], depthDefault: 1, neg: ["no penetration"] },
      { id: "sc_macro", label: "Makro, Schaft zwischen den Schenkeln", orte: LIEG, text: "tight close-up on the glans pushing out between her closed thighs, nothing else visible", haende: 0, axes: ["macro"], depthDefault: 2, neg: ["no full body"] },
    ],
  },

  stehen_bett: {
    label: "Sie steht an der Kante",
    personen: [1, 3],
    braucht: ["sie", "er"],
    ziel: "her opening",
    werkzeuge: null,
    depthDefault: 2,
    tiefe: D_PENIS,
    neg: ["no bent back of hers", "no floating feet", "no shaft lying outside her"],
    stellungen: [
      { id: "st_vorgebeugt", label: "Sie steht vorgebeugt an der Kante, du stehst hinter ihr", orte: KANTE, text: "she stands bent forward with her forearms on the edge, legs apart, he stands behind her with his pelvis against her", haende: 1, axes: ["pov_hinten", "pov", "pov_senkrecht", ...D_NAH, "hinten", "seitlich", "seitlich_tief", ...DRITT, ...SIE_HINTEN], depthDefault: 2, neg: ["no straight legs"] },
      { id: "st_ein_bein", label: "Sie steht seitlich, ein Bein auf der Kante", orte: KANTE, text: "she stands sideways with one knee on the edge, he stands behind her with his pelvis against her", haende: 1, axes: ["pov_hinten", "pov", "pov_senkrecht", ...D_NAH, "seitlich", "hinten", ...DRITT, ...SIE_HINTEN], depthDefault: 2, neg: ["no both feet down"] },
      { id: "st_du_sitzt", label: "Du sitzt auf der Kante, sie steht mit dem Rücken zu dir", orte: KANTE, text: "he sits on the edge, she stands with her back to him and lowers her pelvis down onto him, hands on his knees", haende: 0, axes: ["pov_ruecken", "pov", "pov_senkrecht", ...D_NAH, "seitlich", "vorn", ...DRITT, ...SIE], depthDefault: 2, neg: ["no lying down"] },
      { id: "st_macro", label: "Makro, an der Kante", orte: KANTE, text: "tight close-up where he enters her from behind, her thighs and his hands in frame, nothing else visible", haende: 0, axes: ["macro"], depthDefault: 2, neg: ["no full body"] },
    ],
  },

  zwei_maenner: {
    label: "Zwei Männer",
    personen: [2],
    braucht: ["sie", "er", "dritter"],
    ziel: "her opening",
    werkzeuge: null,
    depthDefault: 2,
    tiefe: D_PENIS,
    neg: ["no third arm per man", "no identical men", "no shaft lying outside her"],
    stellungen: [
      { id: "zm_doppelt", label: "Sie liegt auf der Seite zwischen zwei Männern", orte: LIEG, text: "she lies on her side between them, one man pressed against her front, the other against her back, all three bodies touching", haende: 0, axes: ["cam_third", "cam_third_low", "cam_third_hoch", "cam_third_seitlich", "cam_third_hinten", "cam_third_nah", "pov", "pov_low", "pov_seitlich", "pov_nah", "pov_arm", "seitlich", "oben", ...SIE], depthDefault: 2, neg: ["no gap between bodies"] },
      { id: "zm_beide_blasen", label: "Sie kniet zwischen zwei stehenden Männern", orte: STEHT, text: "she kneels between two standing men, one shaft in her mouth, the other in her fist", haende: 0, tiefe: D_ORAL, ziel: "her lips", axes: ["cam_third", "cam_third_low", "cam_third_hoch", "cam_third_seitlich", "cam_third_hinten", "cam_third_nah", "pov", "pov_low", "pov_senkrecht", "pov_knie", "pov_nah", "pov_arm", "seitlich", "vorn", ...SIE], depthDefault: 1, neg: ["no kneeling on both knees apart"] },
      { id: "zm_einer_blaest", label: "Einer liegt, sie bläst, der andere kniet hinter ihr", orte: LIEG, text: "one man lies on his back with his shaft at her lips, the other kneels behind her with his pelvis against her", haende: 0, axes: ["cam_third", "cam_third_low", "cam_third_hoch", "cam_third_seitlich", "cam_third_hinten", "cam_third_nah", "pov_ruecken", "pov_senkrecht", "pov_nah", "pov_arm", "seitlich", "oben", ...SIE], depthDefault: 2, neg: ["no empty hands"] },
      { id: "zm_macro", label: "Makro, zwei Männer", orte: LIEG, text: "tight close-up on her stretched around one man while the second waits at her mouth, both glans in frame", haende: 0, axes: ["macro"], depthDefault: 2, neg: ["no full bodies"] },
    ],
  },

  anal_ihm: {
    label: "Anal bei ihm",
    personen: [1, 3],
    braucht: ["er", "sie"],
    ziel: "his anus",
    ihrGesicht: true,
    werkzeuge: ["zunge", "finger", "toy", "strap"],

    zunge: {
      label: "Zunge",
      braucht: ["er", "sie"],
      ziel: "his anus",
      depthDefault: 2,
      tiefe: D_ZUNGE_HIM,
      neg: ["no licking the scrotum instead of the anus", "no tongue sticking far out like a spoon", "no gaping anus, no penetration beyond the tongue"],
      stellungen: [
        { id: "rim_vier", label: "Er auf allen vieren, sie kniet hinter ihm", orte: LIEG, text: "he on all fours, chest lowered, back arched down, she kneels behind him between his calves, both hands pulling his cheeks wide apart, her face between them, eyes closed", haende: 2, axes: ["cam_third", "cam_third_low", "cam_third_seitlich", "cam_third_nah", "hinten", "hinten_tief", "seitlich", "seitlich_tief"], depthDefault: 2, neg: ["no penetration", "no hands of his in frame"] },
        { id: "rim_kante", label: "Er sitzt auf der Kante, sie kniet auf dem Boden", orte: KANTE, text: "he sits on the edge leaning back on one straight arm, legs spread wide, she kneels on the floor between his knees, head low, one hand on his thigh, her face turned up towards the lens", haende: 1, axes: ["cam_third_tief", "cam_third", "pov_low", "pov_seitlich", "seitlich_tief", "vorn_tief", "unten"], depthDefault: 1, neg: ["no straight back"] },
        { id: "rim_bauch", label: "Er auf dem Bauch, sie liegt seitlich über ihm", orte: LIEG, text: "he lies flat on his stomach, face turned to the side, she lies half over him from the side, elbow propped, one hand lifting his cheek, her face towards the camera", haende: 0, axes: ["cam_third_tief", "cam_third", "pov_seitlich", "pov_hinten", "seitlich_tief", "oben"], depthDefault: 1, neg: ["no lifting the whole hip"] },
        { id: "rim_macro", label: "Makro, Zunge am Anus", orte: LIEG, text: "tight close-up on his anus and her tongue, cheeks held apart by her fingers, her chin and upper lip in frame", haende: 0, axes: ["macro"], depthDefault: 2, neg: ["no full bodies", "no blur"] },
      ],
    },

    finger: {
      label: "Finger",
      braucht: ["er", "sie"],
      ziel: "his anus",
      depthDefault: 1,
      tiefe: D_FINGER_HIM,
      neg: ["no whole hand, no fist", "no finger in the wrong opening", "no dry finger"],
      stellungen: [
        { id: "af_vier", label: "Er auf allen vieren, sie kniet hinter ihm", orte: LIEG, text: "he on all fours, chest low, back arched, she kneels behind him, one hand on his hip, the other with the lubricated index finger at his anus, her face beside his hip", haende: 2, axes: ["cam_third", "cam_third_low", "cam_third_seitlich", "cam_third_nah", "hinten", "hinten_tief", "seitlich", "seitlich_tief"], depthDefault: 1, neg: ["no thumb"] },
        { id: "af_ruecken", label: "Er auf dem Rücken, Bein angehoben, sie kniet neben ihm", orte: LIEG, text: "he lies on his back, one knee pulled up and held open by her, she kneels beside his hip turned towards him, one finger working him, her face over her hand", haende: 0, axes: ["cam_third_tief", "cam_third", "pov", "pov_seitlich", "seitlich_tief", "oben"], depthDefault: 1, neg: ["no flat hips"] },
        { id: "af_kante", label: "Er sitzt auf der Kante, sie kniet davor", orte: KANTE, text: "he sits on the edge leaning back on one arm, legs spread, she kneels on the floor between his knees and reaches under him with one finger, her face turned up", haende: 1, axes: ["cam_third_tief", "cam_third", "pov_low", "pov_seitlich", "seitlich_tief", "vorn_tief"], depthDefault: 1, neg: ["no straight back"] },
        { id: "af_macro", label: "Makro, Finger am Anus", orte: LIEG, text: "tight close-up on his anus and her lubricated index finger, his scrotum below in frame", haende: 0, axes: ["macro"], depthDefault: 1, neg: ["no full body", "no blur"] },
      ],
    },

    toy: {
      label: "Toy",
      braucht: ["er", "sie"],
      ziel: "his anus",
      depthDefault: 2,
      tiefe: D_DILDO_HIM,
      neg: ["dildo inserted base first", "no suction cup inside him", "no second toy"],
      stellungen: [
        { id: "ad_vier", label: "Er auf allen vieren, sie führt von hinten ein", orte: LIEG, text: "he on all fours, back arched, she kneels behind him holding the dildo by the base, the rounded tip towards him, one hand on his hip, her face beside his hip", haende: 2, axes: ["cam_third", "cam_third_low", "cam_third_seitlich", "cam_third_nah", "hinten", "hinten_tief", "seitlich", "seitlich_tief"], depthDefault: 2, neg: ["no dildo turned around"] },
        { id: "ad_ruecken", label: "Er auf dem Rücken, Beine hoch, sie kniet zwischen seinen Beinen", orte: LIEG, text: "he lies on his back, both knees pulled up and open, she kneels between his legs with the dildo tip towards him, base in her fist, her face above her hand", haende: 0, axes: ["cam_third_tief", "cam_third", "pov", "pov_seitlich", "seitlich_tief", "oben"], depthDefault: 2, neg: ["no dildo upside down"] },
        { id: "ad_kante", label: "Er sitzt auf der Kante, sie kniet davor", orte: KANTE, text: "he sits on the edge leaning back on both hands, legs wide, she kneels on the floor and holds the dildo tip towards him, base in her fist, her face turned up", haende: 2, axes: ["cam_third_tief", "cam_third", "pov_low", "seitlich_tief", "vorn_tief"], depthDefault: 2, neg: ["no dildo above his cock"] },
        { id: "ad_macro", label: "Makro, Dildo am Anus", orte: LIEG, text: "tight close-up on his anus and the dildo shaft, her fingers on the base, lubricant at the rim", haende: 0, axes: ["macro"], depthDefault: 2, neg: ["no base first", "no dry rim"] },
      ],
    },

    strap: {
      label: "Strap-On",
      braucht: ["er", "sie"],
      ziel: "his anus",
      depthDefault: 3,
      tiefe: D_STRAP,
      neg: ["no strap-on floating, harness must sit on her hips", "no second toy", "no rubber look on the harness"],
      stellungen: [
        { id: "as_vier", label: "Er auf allen vieren, sie steht hinter ihm", orte: LIEG, text: "he on all fours, chest low, she stands behind him with the harness on her hips, both hands on his hips, her pelvis against his, her face above his back", haende: 2, axes: ["cam_third", "cam_third_low", "cam_third_seitlich", "hinten", "hinten_tief", "seitlich", "seitlich_tief"], depthDefault: 3, neg: ["no strap-on in front of the harness"] },
        { id: "as_ruecken", label: "Er auf dem Rücken, Beine über ihren Hüften", orte: LIEG, text: "he lies on his back, both legs up over her hips, she kneels between his thighs bent over him, harness straps visible on her hips, her face above him", haende: 0, axes: ["cam_third_tief", "cam_third", "pov", "pov_seitlich", "seitlich_tief"], depthDefault: 3, neg: ["no legs lying flat"] },
        { id: "as_kante", label: "Er liegt mit dem Becken über die Kante, sie steht dahinter", orte: KANTE, text: "he lies on his stomach with his pelvis over the edge, she stands behind the edge with the harness on, one hand on his lower back, her face turned to the lens", haende: 1, axes: ["cam_third_tief", "cam_third", "pov_hinten", "seitlich_tief"], depthDefault: 3, neg: ["no gap between hips"] },
        { id: "as_macro", label: "Makro, Übergang Gürtel und Körper", orte: LIEG, text: "tight close-up on the point where the strap-on enters his anus, the base against her pelvis, harness strap across her hip", haende: 0, axes: ["macro"], depthDefault: 3, neg: ["no full bodies", "no gap between base and pelvis"] },
      ],
    },
  },
};