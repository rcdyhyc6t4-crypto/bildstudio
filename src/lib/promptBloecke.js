// promptBloecke.js

export const GRENZE = 1000;
export const NEG_MAX = 600;

export const ART_ORDER = [
  "solo", "fingern", "dildo", "lecken", "oral", "vag", "anal", "reiten",
  "stehen_bett", "hand", "brueste", "schenkel", "zwei_maenner", "anal_ihn",
];

export const BLOECKE = [
  { key: "refs", nr: 1, label: "Wer ist im Bild", hilfe: "Zuerst die Personen. Sie bestimmen, welche Handlungen überhaupt zur Auswahl stehen. Wechselst du sie, fällt alles darunter weg, was nicht mehr passt." },
  { key: "art", nr: 2, label: "Was passiert", hilfe: "Die Spielart bestimmt Werkzeug, Tiefe, Ort und Haltung. Alles darunter richtet sich danach." },
  { key: "werkzeug", nr: 3, label: "Womit", hilfe: "Nur wenn die Handlung Werkzeuge hat. Jedes Werkzeug bringt eigene Tiefen und ein eigenes Negativ mit." },
  { key: "tiefe", nr: 4, label: "Wie tief", hilfe: "Steht als Geometrie im Prompt und am Ende noch einmal als harte Vorgabe. Die Haltungen behaupten selbst keine Tiefe mehr." },
  { key: "ort", nr: 5, label: "Wo genau", hilfe: "Der Ort ist eine konkrete Position, kein Raum. Er filtert Haltungen und Quellen, nicht umgekehrt." },
  { key: "stellung", nr: 6, label: "Haltung", hilfe: "Nur Lagen, in denen beide an diesem Ort Platz haben. Die Lage, nicht der Kontakt." },
  { key: "quelle", nr: 7, label: "Wie wird aufgenommen", hilfe: "Aus der Hand oder aus der Ferne. Aus der Ferne heißt: niemand hält, die Kamera steht auf Abstand." },
  { key: "kamera", nr: 8, label: "Kamerawinkel", hilfe: "Nur Winkel, die zur Haltung passen. Von der Totale bis dicht am Kontakt." },
  { key: "position", nr: 9, label: "Deine Position", hilfe: "Nur bei einer POV-Kamera: neben ihr, vor ihr, vor dem Bett oder hinter ihr." },
  { key: "anschnitt", nr: 10, label: "Anschnitt", hilfe: "Wie viel vom Körper im Bild ist. „Ganzer Körper“ zeigt die ganze Szene mit Raum." },
  { key: "neben", nr: 11, label: "Freie Hand", hilfe: "Was die freie Hand tut. Bei zwei belegten Händen bleibt keine." },
  { key: "fesseln", nr: 12, label: "Fesseln", hilfe: "Nur was der Ort hergibt. Handfesseln nehmen die POV-Kamera weg, aus der Ferne bleibt sie möglich." },
  { key: "kleidung", nr: 13, label: "Kleidung", hilfe: "Was sie noch anhat. Kommt nach dem Fesseln, weil Fesseln am Körper sitzt." },
  { key: "fluessig", nr: 14, label: "Flüssigkeit", hilfe: "Squirt nur, wenn die Vulva im Bild ist. Sperma nur, wenn ein Penis im Spiel ist." },
  { key: "menge", nr: 15, label: "Menge", hilfe: "Nur wenn es Flüssigkeit gibt. Standard ist wenig." },
  { key: "aufnahme", nr: 16, label: "Aufnahme", hilfe: "Heimlich heißt: sie merkt nichts, schief, zu eng, Rauschen. „Erwischt“ braucht ihr Gesicht im Bild." },
  { key: "blick", nr: 17, label: "Ihr Blick", hilfe: "In die Kamera nur, wenn sie nicht heimlich fotografiert wird und ihr Gesicht im Bild ist." },
  { key: "ausdruck", nr: 18, label: "Ausdruck", hilfe: "Nur bei erwischt." },
  { key: "look", nr: 19, label: "Licht", hilfe: "Handyoptik. Kein Blitz, wenn Flüssigkeit im Bild ist." },
  { key: "focus", nr: 20, label: "Schärfe", hilfe: "Worauf die Kamera scharf stellt. Gesicht nur, wenn es im Bild ist." },
  { key: "zusatz", nr: 21, label: "Zusatz", hilfe: "Freitext, wird wörtlich ans Ende gehängt." },
];

export const EN = {
  "Selbstbefriedigung": "she masturbates",
  "Fingern": "fingering",
  "Dildo": "dildo",
  "Lecken": "cunnilingus",
  "Blasen": "blowjob",
  "Normal, Missionar und von hinten": "missionary and from behind",
  "Anal bei ihr": "anal sex",
  "Reiten": "riding",
  "Sie steht an der Kante": "standing at the edge",
  "Handjob": "handjob",
  "Tittenfick": "titfuck",
  "Schenkelverkehr": "thighjob",
  "Zwei Männer": "two men",
  "Anal beim Mann": "anal on him",
  "Finger": "finger",
  "Umschnallgürtel": "strap-on",
  "Zunge (Rimjob)": "tongue, rimming",

  "Bett": "on the bed",
  "Couch": "on the couch",
  "Sessel": "in the armchair",
  "Küche": "in the kitchen",
  "Arbeitsplatte": "on the counter",
  "Treppe": "on the stairs",
  "Bad": "in the bathroom",
  "Dusche": "in the shower",
  "Waschmaschine": "on the washing machine",
  "Keller": "in the basement",
  "Balkon": "on the balcony",
  "Terrasse": "on the terrace",
  "Garten": "in the garden",
  "Fahrersitz": "on the driver's seat",
  "Beifahrersitz": "on the passenger seat",
  "Rückbank": "on the back seat",
  "Kofferraum": "in the open trunk",
  "Hotelzimmer": "in a hotel room",
  "Pornokino": "in a porn cinema",
  "Swingerclub": "in a swingers club",
  "Sauna": "in the sauna",
  "Umkleide": "in a changing room",
  "Aufzug": "in an elevator",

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

  "keine": "none",
  "Hände über dem Kopf": "hands tied above the head",
  "Hände festgebunden": "hands tied down",
  "Hände auf dem Rücken": "hands tied behind the back",
  "Fußfesseln": "ankles tied together",
  "Halsband": "wearing a collar",
  "Augen verbunden": "blindfolded",
  "an den Stuhl": "tied to a chair",
  "gespreizt": "legs spread and tied",

  "kein": "none",
  "Squirt": "squirt",
  "Sperma": "cum",
  "beides": "squirt and cum",
  "wenig": "a little",
  "mittel": "a moderate amount",
  "viel": "a lot",

  "du filmst": "you yourself, in your own hand",
  "jemand filmt": "somebody else, holding the phone",
  "aus der Ferne": "nobody, the phone left standing at a distance",

  "überrascht": "surprised",
  "ertappt": "caught",
  "lachend": "laughing",
  "halb weggedreht": "half turned away",

  "neben ihr": "beside her",
  "vor ihr": "in front of her",
  "vor dem Bett": "in front of the bed",
  "hinter ihr": "behind her",

  "Hand frei": "free, resting",
  "Hand an ihrer Hüfte": "on her hip",
  "Hand an ihrem Kopf": "on her head",
  "Hand an ihrer Brust": "on her breast",
  "Hand an ihrem Hals": "on her neck",
  "Hand stützt ab": "bracing",
  "Hand am eigenen Körper": "on his own body",

  "Kontakt und Gesicht": "the contact point and the face",
  "Kontakt": "the contact point",
  "Gesicht": "the face",
  "Körper": "the body",
  "alles": "the whole scene",

  "Tageslicht": "daylight",
  "Abendlicht": "evening light",
  "Kunstlicht": "indoor lamp light",
  "Kerze": "candlelight",
  "Dämmerung": "dusk",
  "Blitz": "phone flash",
};

export const ORTE = [
  "Bett", "Couch", "Sessel", "Küche", "Arbeitsplatte", "Treppe", "Bad",
  "Dusche", "Waschmaschine", "Keller", "Balkon", "Terrasse", "Garten",
  "Fahrersitz", "Beifahrersitz", "Rückbank", "Kofferraum", "Hotelzimmer",
  "Pornokino", "Swingerclub", "Sauna", "Umkleide", "Aufzug",
];

export const ENG = [
  "Fahrersitz", "Beifahrersitz", "Rückbank", "Kofferraum", "Aufzug", "Dusche", "Umkleide",
];

export const OHNE_FERN = ["Dusche", "Aufzug"];

const LIEG = [
  "Bett", "Couch", "Sessel", "Bad", "Arbeitsplatte", "Waschmaschine",
  "Treppe", "Keller", "Balkon", "Terrasse", "Garten", "Rückbank",
  "Kofferraum", "Hotelzimmer", "Pornokino", "Swingerclub", "Sauna", "Umkleide",
];
const WAND = [
  "Küche", "Bad", "Dusche", "Keller", "Balkon", "Terrasse", "Garten",
  "Aufzug", "Umkleide", "Hotelzimmer", "Pornokino", "Swingerclub",
];
const KANTE = [
  "Bett", "Couch", "Sessel", "Arbeitsplatte", "Waschmaschine", "Treppe",
  "Kofferraum", "Sauna", "Umkleide", "Hotelzimmer", "Swingerclub",
];
const SITZ = [
  "Bett", "Couch", "Sessel", "Arbeitsplatte", "Waschmaschine", "Rückbank",
  "Kofferraum", "Sauna", "Umkleide", "Hotelzimmer", "Pornokino", "Swingerclub",
];
const STEHT = [
  "Küche", "Bad", "Dusche", "Keller", "Balkon", "Terrasse", "Garten",
  "Aufzug", "Umkleide", "Sauna", "Hotelzimmer", "Pornokino", "Swingerclub", "Treppe",
];
const FAHRER = ["Fahrersitz"];
const BEIFAHRER = ["Beifahrersitz"];
const SITZ_AUTO = ["Fahrersitz", "Beifahrersitz"];

export const TIE = [
  "Bett", "Couch", "Sessel", "Arbeitsplatte", "Waschmaschine", "Treppe",
  "Kofferraum", "Sauna", "Umkleide", "Keller", "Hotelzimmer", "Swingerclub",
];

export const STUHL = ["Küche", "Hotelzimmer", "Pornokino", "Swingerclub", "Umkleide"];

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

// Gilt bei jeder Stufe, in der der Schaft drin ist.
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

export const NEGERWISCHT = [
  "no posed look into the lens",
  "no centred framing",
  "no perfect horizon",
];

// ---------- Kameras ----------
// Neun Winkel. gruppe sagt, wohin die Kamera schaut: abwaerts von oben nach unten,
// aufwaerts von unten, gleich auf Kontakthöhe, kontakt dicht dran. Der Anschnitt
// hängt an der Gruppe, damit er den Winkel nicht wieder überschreibt.

export const CAMS = {
  pov: {
    label: "POV, Handy an deinem Auge nach vorn",
    gruppe: "gleich",
    winkel:
      "phone in his own right hand at his own eye height, lens pointing away from him along his line of sight, his forearm and thumb edge along the lower edge of the frame, his own body only a dark edge at the bottom",
    solo:
      "phone just outside the frame at his own eye height, lens pointing away from him along his line of sight",
    neg: ["no side view"],
  },
  pov_bauch: {
    label: "POV, über deinen Bauch steil nach unten",
    gruppe: "abwaerts",
    winkel:
      "phone in his own right hand held above his own chest, lens tilted steeply down along his own body: his belly and pubic hair in the lower third of the frame, his shaft and her vulva taking it directly above his belly, her belly and breasts above that, her face at the very top edge of the frame, her body strongly foreshortened and running away from the lens",
    solo:
      "phone just outside the frame above his own stomach, lens tilted steeply down along his own body, his belly in the lower third, her body beyond it foreshortened, her face at the top edge",
    neg: [
      "no side view",
      "no her head at the bottom edge",
      "no her face below the shaft",
      "no body lying across the frame",
      "no view from her feet",
    ],
  },
  pov_tief: {
    label: "POV, tief neben deiner Hüfte nach oben",
    gruppe: "aufwaerts",
    winkel:
      "phone in his own hand low beside his hip, lens tilted up along her body: his shaft and balls in the lower third, her belly and breasts above, her face at the top edge, everything heavily foreshortened",
    solo:
      "phone just outside the frame low beside his hip, lens tilted up along her body",
    neg: ["no side view", "no her head at the bottom edge"],
  },
  pov_nah: {
    label: "POV, dicht am Kontakt",
    gruppe: "kontakt",
    winkel:
      "phone in his own hand a hand width from the contact, wide angle, his shaft entering her filling the frame, her skin around it, nothing else",
    solo:
      "phone just outside the frame a hand width from the contact, wide angle",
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
    winkel:
      "held by a second person at chest height, one step off-axis, slightly crooked, the holder's hands not in frame",
    solo:
      "held by a second person at chest height, one step off-axis, slightly crooked",
    neg: ["no centred framing"],
  },
  cam_third_tief: {
    label: "Jemand hält das Handy tief",
    gruppe: "aufwaerts",
    winkel:
      "held by a second person low near the floor, pointing slightly up, slightly crooked",
    solo:
      "held by a second person low near the floor, pointing slightly up, slightly crooked",
    neg: ["no centred framing"],
  },
  cam_third_hoch: {
    label: "Jemand hält das Handy hoch, von oben",
    gruppe: "abwaerts",
    winkel:
      "held by a second person standing above, pointing down at the contact from shoulder height, slightly crooked",
    solo:
      "held by a second person standing above, pointing down from shoulder height, slightly crooked",
    neg: ["no centred framing"],
  },
  fern: {
    label: "Handy liegt, frontal versetzt",
    gruppe: "gleich",
    winkel:
      "phone propped on a shelf or on the floor at hip height, whole scene in frame, slightly crooked, nobody holding it",
    solo:
      "phone propped at hip height, whole scene in frame, slightly crooked, nobody holding it",
    fern:
      "phone propped on a shelf or on the floor at hip height, whole scene in frame including the room around it, both bodies complete from head to feet, slightly crooked, nobody holding it",
    neg: ["no centred framing"],
  },
  fern_seitlich: {
    label: "Handy liegt, seitlich",
    gruppe: "gleich",
    winkel:
      "phone propped at the side at hip height, whole scene in frame from the side, slightly crooked, nobody holding it",
    solo:
      "phone propped at the side at hip height, whole scene in frame, slightly crooked, nobody holding it",
    fern:
      "phone propped at the side at hip height, whole scene in frame from the side, both bodies complete, slightly crooked, nobody holding it",
    neg: ["no centred framing"],
  },
};

export const SELF_CAMERAS = ["pov", "pov_bauch", "pov_tief", "pov_nah", "macro"];
export const THIRD_CAMERAS = ["cam_third", "cam_third_tief", "cam_third_hoch", "macro"];
export const FERN_CAMERAS = ["fern", "fern_seitlich", "macro"];

export const POV_ACHSEN = ["pov", "pov_bauch", "pov_tief", "pov_nah"];

export const QUELLEN = ["du filmst", "jemand filmt", "aus der Ferne"];
export const SOURCE_CAMERAS = [SELF_CAMERAS, THIRD_CAMERAS, FERN_CAMERAS];

// Die Haltungen tragen noch die alten Winkelnamen. Hier werden sie auf die neun
// reduziert. Unbekanntes fällt weg, statt durchzurutschen.
export const KAMERA_MAP = {
  pov: "pov",
  pov_arm: "pov",
  pov_ruecken: "pov_bauch",
  pov_senkrecht: "pov_bauch",
  pov_zwischen: "pov_bauch",
  pov_ueber: "pov_bauch",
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

// Enge Ausschnitte, wo physisch Platz dafür ist.
export const NAH_CAMS = ["macro", "pov_nah", "pov_bauch", "pov_tief", "cam_third_tief"];

// Weite Winkel, dort geht kein enger Anschnitt.
export const WEIT_CAMS = ["pov", "cam_third", "fern", "fern_seitlich"];

// Von oben liegt sein Körper davor, die Eichel ist nicht zu sehen.
export const VON_OBEN = ["pov_bauch", "cam_third_hoch", "fern"];

export const STELLUNGEN = ["liegen", "sitzen", "kanten", "wand", "stehen"];

export const REFS = [
  "nur sie", "sie und er", "sie und zwei Männer", "nur er", "sie, er nicht im Bild",
];

export const FOCUS = ["ganz", "Gesicht", "Oberkörper", "Hände", "Vulva", "Anus", "Penis", "Füße"];
export const SCHAERFE = ["Kontakt und Gesicht", "Kontakt", "Gesicht", "Körper", "alles"];
export const LOOKS = ["Tageslicht", "Abendlicht", "Kunstlicht", "Kerze", "Dämmerung", "Blitz"];

// Anschnitt. Drei Werte, und der Text hängt am Winkel: ein Ausschnitt, der von oben
// nach unten schaut, schneidet anders als einer auf Kontakthöhe.
export const ANSCHNITT = [
  {
    id: "ganz",
    label: "ganzer Körper",
    text: { abwaerts: "", aufwaerts: "", gleich: "", kontakt: "" },
    neg: [],
  },
  {
    id: "unterkoerper",
    label: "nur Unterkörper",
    text: {
      abwaerts: "framed from your own belly up to her breasts, her face just outside the top edge",
      aufwaerts: "framed from her thighs up to her belly, her chest and face cropped out",
      gleich: "framed from her navel to her thighs, your chest and head cropped out",
      kontakt: "framed from her navel to her thighs",
    },
    neg: ["no chest in frame", "no head in frame", "no full bodies", "no wide room view"],
  },
  {
    id: "kontakt",
    label: "nur Kontakt",
    text: {
      abwaerts: "framed only on the contact point and a hand width around it",
      aufwaerts: "framed only on the contact point and a hand width around it",
      gleich: "framed only on the contact point and a hand width around it",
      kontakt: "",
    },
    neg: ["no full bodies", "no faces", "no wide room view"],
  },
];

export const BLICK = [
  { id: "kamera", label: "in die Kamera", text: "her eyes straight to the lens", neg: ["no eyes closed", "no looking away"] },
  { id: "ihm", label: "zu dir hoch", text: "her eyes up at him", neg: ["no eyes to the lens"] },
  { id: "selbst", label: "an sich selbst", text: "her eyes down on herself, watching", neg: ["no eyes to the lens"] },
  { id: "zu", label: "Augen zu", text: "her eyes shut", neg: ["no open eyes"] },
  { id: "weg", label: "abgewandt", text: "her face turned away, eyes off the camera", neg: ["no eyes to the lens"] },
];

export const KLEIDUNG = [
  "nackt", "BH", "Dessous", "Slip beiseite", "halb bekleidet",
  "T-Shirt hochgeschoben", "Kleid hochgeschoben", "Strümpfe", "Strapse", "Bademantel offen",
];

export const FESSELN = [
  "keine", "Hände über dem Kopf", "Hände festgebunden", "Hände auf dem Rücken",
  "Fußfesseln", "Halsband", "Augen verbunden", "an den Stuhl", "gespreizt",
];

export const FESSELN_OHNE_HALT = [
  "keine", "Hände auf dem Rücken", "Fußfesseln", "Halsband", "Augen verbunden",
];

export const FLUESSIG = ["kein", "Squirt", "Sperma", "beides"];
export const FLUESSIG_OHNE_SIE = ["kein", "Sperma"];
export const FLUESSIG_OHNE_VULVA = ["kein", "Sperma"];
export const MENGE = ["wenig", "mittel", "viel"];

export const AUFNAHME = [
  "normal", "heimlich", "heimlich schief", "heimlich eng", "heimlich verwackelt", "erwischt",
];

export const AUSDRUCK = ["überrascht", "ertappt", "lachend", "halb weggedreht"];
export const POSITIONEN = ["neben ihr", "vor ihr", "vor dem Bett", "hinter ihr"];

export const NEBEN = [
  "Hand frei", "Hand an ihrer Hüfte", "Hand an ihrem Kopf", "Hand an ihrer Brust",
  "Hand an ihrem Hals", "Hand stützt ab", "Hand am eigenen Körper",
];

export const ZWEI_MANN = [
  "einer vorn, einer hinten", "beide blasen, einer bläst, einer fickt", "doppelt in sie",
];

export const LEER = {
  refs: null, art: null, werkzeug: null, tiefe: null, ort: null, stellung: null,
  kamera: null, position: null, anschnitt: null, neben: null, fesseln: null,
  kleidung: null, fluessig: null, menge: null, aufnahme: null, blick: null,
  ausdruck: null, look: null, focus: null, zusatz: "", quelle: 0,
};

// ---------- Tiefen ----------
// Kein "liegt flach an" — die Geometrie muss in jeder Lage stimmen.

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
  ["Zungenspitze am Anus", "zunge_spitze", "only the very tip of her tongue touches {Z}, chin and lips still off his skin", "the tongue is fully visible and only the tip makes contact", "no tongue pushed in, no open mouth, no wide wet licking"],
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
  solo: {
    label: "Selbstbefriedigung",
    personen: [0, 4],
    braucht: ["sie"],
    ziel: "her opening",
    werkzeuge: null,
    depthDefault: 2,
    tiefe: D_FINGER,
    neg: ["no second person", "no strap-on", "no extra hands"],
    stellungen: [
      { id: "solo_sitz", label: "Sie sitzt, lehnt zurück, Beine gespreizt", orte: [...SITZ, ...BEIFAHRER], text: "she sits leaning back on one arm, legs spread wide, two fingers working between her lips, the other hand on her thigh", haende: 0, axes: ["pov", "pov_low", "pov_seitlich", "pov_knie", ...D_NAH, "vorn", "vorn_tief", "oben", "seitlich", ...DRITT, "sie_oben", "sie_arm", "sie_nah"], depthDefault: 2, neg: ["no closed legs"] },
      { id: "solo_liegen", label: "Sie liegt auf dem Rücken, ein Knie angehoben", orte: LIEG, text: "she lies on her back, one knee pulled up and out, the hand working between her legs, head turned away", haende: 0, axes: ["pov", "pov_low", "pov_ruecken", "pov_seitlich", "pov_senkrecht", "pov_knie", ...D_NAH, "seitlich", "oben", ...DRITT, ...SIE], depthDefault: 2, neg: ["no flat legs"] },
      { id: "solo_wand", label: "Sie steht an der Wand, ein Bein angehoben", orte: WAND, text: "she stands with her back to the wall, one foot lifted onto something, the hand between her legs, head tipped back", haende: 0, axes: ["pov", "pov_seitlich", "pov_knie", ...D_NAH, "seitlich", "vorn", ...DRITT, "sie_vorn", "sie_seitlich", "sie_nah"], depthDefault: 2, neg: ["no straight legs"] },
      { id: "solo_bauch", label: "Sie liegt auf dem Bauch, Hand darunter", orte: LIEG, text: "she lies on her stomach, hips slightly lifted, the hand pushed under herself, cheek turned to the side", haende: 0, axes: ["pov_ueber", "pov_seitlich", ...D_NAH, "oben", "seitlich", ...DRITT, "sie_seitlich", "sie_oben", "sie_arm", "sie_nah"], depthDefault: 2, neg: ["no lifting both hips"] },
      { id: "solo_macro", label: "Makro, Finger an der Vulva", orte: [...LIEG, ...SITZ], text: "tight close-up on her vulva and two fingers, the other hand pulling a lip open, nothing else visible", haende: 0, axes: ["macro", "seitlich_tief", "pov_nah", "cam_third_nah", "sie_nah"], depthDefault: 2, neg: ["no full body", "no face"] },
    ],
  },

  fingern: {
    label: "Fingern",
    personen: [0, 1, 4],
    braucht: ["sie"],
    ziel: "her opening",
    werkzeuge: null,
    artig: true,
    depthDefault: 2,
    tiefe: D_FINGER,
    neg: ["no whole hand", "no thumb inside", "no dry fingers"],
    stellungen: [
      { id: "fin_liegen", label: "Sie liegt, du kniest zwischen ihren Beinen", orte: LIEG, text: "she lies on her back, both knees up and open, he kneels between her legs, two fingers working between her lips, thumb on her clit", haende: 1, axes: ["pov_ruecken", "pov", "pov_senkrecht", "pov_zwischen", "pov_knie", ...D_NAH, "seitlich", "oben", "seitlich_tief", ...DRITT, ...SIE], depthDefault: 2, neg: ["no closed knees"] },
      { id: "fin_hinter", label: "Sie auf allen vieren, du kniest hinter ihr", orte: LIEG, text: "she is on all fours, chest low, he kneels behind her and reaches around between her legs with two fingers", haende: 1, axes: ["pov", "pov_ueber", ...D_NAH, "hinten", "seitlich", "oben", ...DRITT, ...SIE_HINTEN], depthDefault: 2, neg: ["no straight arms"] },
      { id: "fin_seitlich", label: "Ihr liegt beide auf der Seite, du hinter ihr", orte: LIEG, text: "both lie on their sides facing the same way, he behind her, one arm under her head, two fingers between her legs", haende: 1, axes: ["pov_ueber", "pov_seitlich", ...D_NAH, "seitlich", "oben", ...DRITT, "sie_hinten", "sie_hinten_tief", "sie_arm"], depthDefault: 1, neg: ["no facing each other"] },
      { id: "fin_stehen", label: "Sie steht an der Wand, du hinter ihr", orte: WAND, text: "she stands bent forward against the wall, legs apart, he stands behind and reaches around with two fingers", haende: 1, axes: ["pov_ueber", "pov_seitlich", ...D_NAH, "seitlich", "hinten_tief", ...DRITT, ...SIE_HINTEN], depthDefault: 2, neg: ["no straight legs"] },
      { id: "fin_auto", label: "Du am Steuer, sie auf dem Beifahrersitz, Beine zu dir", orte: FAHRER, text: "he sits in the driver's seat, she sits on the passenger seat turned towards him with her legs open over the console, he reaches across with two fingers", haende: 1, axes: ["pov", "pov_low", ...D_NAH, "seitlich", "oben", "sie_nah"], depthDefault: 1, neg: ["no full bodies, only from the hips up"] },
      { id: "fin_macro", label: "Makro, Finger an ihr", orte: LIEG, text: "tight close-up on her vulva and two fingers, her lips stretched around them, nothing else visible", haende: 0, axes: ["macro", "seitlich_tief", "pov_nah", "cam_third_nah", "sie_nah"], depthDefault: 2, neg: ["no full body", "no face"] },
    ],
  },

  dildo: {
    label: "Dildo",
    personen: [0, 1, 4],
    braucht: ["sie"],
    ziel: "her opening",
    werkzeuge: null,
    artig: true,
    depthDefault: 2,
    tiefe: D_DILDO,
    neg: ["dildo inserted base first", "no suction cup inside her", "no second toy"],
    stellungen: [
      { id: "dil_liegen", label: "Sie liegt, du führst von vorn ein", orte: LIEG, text: "she lies on her back, legs open, he holds the dildo with the rounded tip towards her, base and hand outside", haende: 1, axes: ["pov_ruecken", "pov", "pov_senkrecht", "pov_zwischen", "pov_knie", ...D_NAH, "seitlich", "oben", "vorn_tief", ...DRITT, ...SIE], depthDefault: 2, neg: ["no dildo turned around"] },
      { id: "dil_vier", label: "Sie auf allen vieren, du kniest hinter ihr", orte: LIEG, text: "she is on all fours, he kneels behind her with the rounded tip towards her, his other hand on her hip", haende: 1, axes: ["pov", "pov_ueber", ...D_NAH, "hinten", "seitlich", "oben", ...DRITT, ...SIE_HINTEN], depthDefault: 2, neg: ["no base hidden"] },
      { id: "dil_seitlich", label: "Ihr liegt beide auf der Seite, du hinter ihr", orte: LIEG, text: "both on their sides, he behind her, the dildo held from behind, base in his fist", haende: 1, axes: ["pov_ueber", "pov_seitlich", ...D_NAH, "seitlich", "oben", ...DRITT, "sie_hinten", "sie_hinten_tief", "sie_arm"], depthDefault: 2, neg: ["no facing each other"] },
      { id: "dil_sie_selbst", label: "Sie führt selbst, du filmst", orte: [...LIEG, ...SITZ], text: "she lies or sits with her legs open and guides the dildo herself, base in her own fist", haende: 0, axes: ["pov", "pov_ruecken", "pov_senkrecht", "pov_knie", ...D_NAH, "vorn", "oben", "seitlich", ...DRITT, "sie_oben", "sie_arm", "sie_nah"], depthDefault: 2, neg: ["no second pair of hands"] },
      { id: "dil_auto", label: "Du am Steuer, sie auf dem Beifahrersitz, du führst", orte: FAHRER, text: "he sits in the driver's seat, she sits on the passenger seat with her legs open towards him, he reaches over with the dildo, tip towards her", haende: 1, axes: ["pov", "pov_low", ...D_NAH, "seitlich", "oben", "sie_nah"], depthDefault: 2, neg: ["no full bodies, only from the hips up"] },
      { id: "dil_macro", label: "Makro, Dildo an ihr", orte: LIEG, text: "tight close-up on her opening around the dildo shaft, his fingers at the base, nothing else visible", haende: 0, axes: ["macro", "seitlich_tief", "pov_nah", "cam_third_nah", "sie_nah"], depthDefault: 2, neg: ["no base first", "no full body"] },
    ],
  },

  lecken: {
    label: "Lecken",
    personen: [0, 1, 4],
    braucht: ["sie"],
    ziel: "her vulva",
    werkzeuge: null,
    artig: true,
    depthDefault: 1,
    tiefe: D_ZUNGE,
    neg: ["no nose in her", "no closed mouth"],
    stellungen: [
      { id: "leck_liegen", label: "Sie liegt, du liegst zwischen ihren Beinen", orte: LIEG, text: "she lies on her back, both knees over his shoulders, he lies between her legs, mouth on her vulva", haende: 0, axes: ["pov_low", "pov_ueber", "pov_seitlich", ...D_NAH, "seitlich", "oben", "seitlich_tief", ...DRITT, ...SIE], depthDefault: 1, neg: ["no flat legs"] },
      { id: "leck_kante", label: "Sie sitzt auf der Kante, du kniest davor", orte: KANTE, text: "she sits on the edge leaning back on both hands, legs wide, he kneels in front of the edge, mouth on her", haende: 0, axes: ["pov_low", "pov", "pov_seitlich", "pov_knie", ...D_NAH, "seitlich", "vorn_tief", ...DRITT, ...SIE], depthDefault: 1, neg: ["no straight back"] },
      { id: "leck_stehen", label: "Sie steht an der Wand, ein Bein auf deiner Schulter", orte: WAND, text: "she stands with one foot on his shoulder, back against the wall, he kneels in front of her, mouth on her", haende: 1, axes: ["pov_low", "pov", "pov_seitlich", "pov_knie", ...D_NAH, "seitlich", "vorn_tief", ...DRITT, "sie_vorn", "sie_seitlich", "sie_arm", "sie_nah"], depthDefault: 1, neg: ["no both feet on the floor"] },
      { id: "leck_vier", label: "Sie auf allen vieren, du kniest hinter ihr", orte: LIEG, text: "she is on all fours, he kneels behind her, both hands on her cheeks, mouth from behind", haende: 1, axes: ["pov", "pov_ueber", ...D_NAH, "hinten_tief", "seitlich", "oben", ...DRITT, ...SIE_HINTEN], depthDefault: 1, neg: ["no straight arms"] },
      { id: "leck_macro", label: "Makro, Zunge an ihr", orte: LIEG, text: "tight close-up on her vulva and his tongue, lips and chin in frame, nothing else visible", haende: 0, axes: ["macro", "seitlich_tief", "pov_nah", "cam_third_nah", "sie_nah"], depthDefault: 1, neg: ["no full body", "no eyes"] },
    ],
  },

  oral: {
    label: "Blasen",
    personen: [0, 1, 4],
    braucht: ["sie", "er"],
    ziel: "her lips",
    werkzeuge: null,
    artig: true,
    depthDefault: 1,
    tiefe: D_ORAL,
    neg: ["no teeth visible", "no hand covering the glans"],
    stellungen: [
      { id: "oral_knien", label: "Sie kniet vor dir, du stehst", orte: STEHT, text: "he stands, she kneels in front of him, hands on his thighs, her lips on his shaft", haende: 0, axes: ["pov_ruecken", "pov", "pov_senkrecht", "pov_seitlich", "pov_knie", ...D_NAH, "seitlich", "oben", "seitlich_tief", ...DRITT, "sie_vorn", "sie_seitlich", "sie_arm", "sie_nah"], depthDefault: 1, neg: ["no straight back of hers"] },
      { id: "oral_du_liegst", label: "Du liegst, sie liegt seitlich neben dir", orte: LIEG, text: "he lies on his back, she lies beside him propped on one elbow, her head turned to his hip, her lips on his shaft", haende: 0, axes: ["pov", "pov_ueber", "pov_seitlich", "pov_senkrecht", "pov_knie", ...D_NAH, "seitlich", "oben", ...DRITT, ...SIE], depthDefault: 1, neg: ["no kneeling"] },
      { id: "oral_du_liegst_vorn", label: "Du liegst, sie kniet zwischen deinen Beinen", orte: LIEG, text: "he lies on his back, she kneels between his legs bent over him, her hair falling on his thigh, her lips on his shaft", haende: 0, axes: ["pov_ruecken", "pov_low", "pov_senkrecht", "pov_zwischen", "pov_knie", ...D_NAH, "seitlich", "vorn_tief", ...DRITT, ...SIE], depthDefault: 2, neg: ["no sitting up"] },
      { id: "oral_sie_liegt", label: "Sie liegt mit dem Kopf über die Kante, du stehst davor", orte: KANTE, text: "she lies on her back with her head over the edge, he stands in front of the edge and pushes down into her mouth from above", haende: 0, axes: ["pov_ruecken", "pov_senkrecht", "pov_knie", ...D_NAH, "seitlich", "seitlich_tief", ...DRITT, "sie_oben", "sie_arm", "sie_nah"], depthDefault: 2, neg: ["no head resting flat"] },
      { id: "oral_auto_fahrer", label: "Du am Steuer, sie beugt sich vom Beifahrersitz herüber", orte: FAHRER, text: "he sits in the driver's seat, she leans over from the passenger seat with her upper body in his lap, her lips on his shaft, one hand on his thigh", haende: 0, axes: ["pov_ruecken", "pov", "pov_senkrecht", ...D_NAH, "seitlich", "oben", "sie_nah"], depthDefault: 1, neg: ["no full bodies, only from the hips up"] },
      { id: "oral_auto_beifahrer", label: "Du auf dem Beifahrersitz, sie kniet im Fußraum", orte: BEIFAHRER, text: "he sits on the passenger seat with the backrest tilted, she kneels in the footwell in front of him, her lips on his shaft, hands on his thighs", haende: 0, axes: ["pov_ruecken", "pov", "pov_senkrecht", ...D_NAH, "seitlich", "oben", "sie_nah"], depthDefault: 1, neg: ["no full bodies, only from the hips up"] },
      { id: "oral_macro", label: "Makro, Mund am Schaft", orte: [...LIEG, ...STEHT], text: "tight close-up on her lips around the shaft, her fingers at the base, nothing else visible", haende: 0, axes: ["macro", "seitlich_tief", "pov_nah", "cam_third_nah", "sie_nah"], depthDefault: 1, neg: ["no full body", "no eyes"] },
    ],
  },

  vag: {
    label: "Normal, Missionar und von hinten",
    personen: [1, 3],
    braucht: ["sie", "er"],
    ziel: "her opening",
    werkzeuge: null,
    artig: true,
    depthDefault: 2,
    tiefe: D_PENIS,
    neg: ["no anal", "no dry", "no shaft outside her"],
    stellungen: [
      { id: "vag_missionar", label: "Sie liegt auf dem Rücken, du über ihr, Missionar", orte: LIEG, text: "she lies on her back, both knees up and open, he kneels over her and lowers his pelvis onto hers, his weight on his forearms beside her", haende: 1, axes: ["pov_ruecken", "pov", "pov_senkrecht", "pov_zwischen", "pov_knie", ...D_NAH, "seitlich", "oben", "seitlich_tief", ...DRITT, ...SIE], depthDefault: 2, neg: ["no legs lying flat", "no gap between bodies"] },
      { id: "vag_vier", label: "Sie auf allen vieren, du kniest hinter ihr", orte: LIEG, text: "she is on all fours, chest low, back arched, he kneels behind her with his pelvis against her cheeks, both hands on her hips", haende: 1, axes: ["pov", "pov_ueber", ...D_NAH, "hinten", "hinten_tief", "seitlich", "oben", ...DRITT, ...SIE_HINTEN], depthDefault: 2, neg: ["no straight arms"] },
      { id: "vag_loeffel", label: "Ihr liegt beide auf der Seite, du hinter ihr", orte: LIEG, text: "both lie on their sides, she in front with the upper knee pulled forward, he behind with his pelvis against her, one arm under her head", haende: 0, axes: ["pov_ueber", "pov_seitlich", ...D_NAH, "seitlich", "oben", ...DRITT, "sie_hinten", "sie_hinten_tief", "sie_arm"], depthDefault: 2, neg: ["no lying on the back"] },
      { id: "vag_bauch", label: "Sie auf dem Bauch, du liegst auf ihr", orte: LIEG, text: "she lies on her stomach, hips slightly lifted, he lies over her back with his chest on her shoulders, his pelvis pressed down on her, his hands beside her head", haende: 0, axes: ["pov_ueber", "pov_seitlich", ...D_NAH, "seitlich", "oben", ...DRITT, "sie_hinten", "sie_hinten_tief", "sie_seitlich", "sie_arm"], depthDefault: 2, neg: ["no gap between bodies"] },
      { id: "vag_kante", label: "Sie liegt mit dem Becken über die Kante, du stehst davor", orte: KANTE, text: "she lies on her back with her pelvis at the edge and her legs open, he stands in front of the edge and pushes down into her from above, his hands on her thighs", haende: 0, axes: ["pov_ruecken", "pov_senkrecht", "pov_knie", ...D_NAH, "seitlich", "seitlich_tief", ...DRITT, "sie_oben", "sie_arm", "sie_nah"], depthDefault: 2, neg: ["no flat legs", "no straight back of his"] },
      { id: "vag_sessel", label: "Sie sitzt auf der Sessellehne, lehnt zurück, du stehst davor", orte: [...STUHL, "Sessel", "Couch"], text: "she sits on the armrest leaning back with her hands behind her, legs open, he stands in front of her between her knees, his pelvis against hers", haende: 0, axes: ["pov", "pov_low", "pov_seitlich", "pov_knie", ...D_NAH, "seitlich", "vorn_tief", ...DRITT, ...SIE], depthDefault: 2, neg: ["no sitting straight up"] },
      { id: "vag_treppe", label: "Sie liegt auf der Treppe, du über ihr", orte: ["Treppe"], text: "she lies on her back across the steps, hips at the edge of one step, both knees up, he kneels two steps lower and leans over her, his pelvis against hers", haende: 1, axes: ["pov_ruecken", "pov", "pov_senkrecht", "pov_knie", ...D_NAH, "seitlich", "seitlich_tief", ...DRITT, ...SIE], depthDefault: 2, neg: ["no flat legs", "no gap between bodies"] },
      { id: "vag_wasch", label: "Sie sitzt auf der Waschmaschine, du stehst davor", orte: ["Waschmaschine", "Arbeitsplatte"], text: "she sits on the edge of the machine leaning back on her hands, legs open around him, he stands between her knees, his pelvis against hers", haende: 0, axes: ["pov", "pov_low", "pov_seitlich", "pov_knie", ...D_NAH, "seitlich", "vorn_tief", ...DRITT, ...SIE], depthDefault: 2, neg: ["no straight legs of hers"] },
      { id: "vag_rueckbank", label: "Sie liegt auf der Rückbank, du über ihr", orte: ["Rückbank", "Kofferraum"], text: "she lies on her back on the seat with one knee against the backrest, he kneels over her in the narrow space, his pelvis against hers", haende: 1, axes: ["pov_ruecken", "pov", "pov_senkrecht", "pov_knie", ...D_NAH, "oben", "sie_nah"], depthDefault: 2, neg: ["no room around them", "no gap between bodies"] },
      { id: "vag_macro", label: "Makro, Vereinigung", orte: LIEG, text: "tight close-up where he enters her, her hips and his pelvis in frame, nothing else visible", haende: 0, axes: ["macro", "seitlich_tief", "pov_nah", "cam_third_nah", "sie_nah"], depthDefault: 2, neg: ["no full body"] },
    ],
  },

  anal: {
    label: "Anal bei ihr",
    personen: [1, 3],
    braucht: ["sie", "er"],
    ziel: "her anus",
    werkzeuge: null,
    artig: true,
    depthDefault: 1,
    tiefe: D_PENIS,
    neg: ["no second opening used", "no dry rim", "no upright shaft outside her"],
    stellungen: [
      { id: "an_vier", label: "Sie auf allen vieren, du kniest hinter ihr", orte: LIEG, text: "she is on all fours, chest low, back arched, he kneels behind her with his pelvis against her cheeks, one hand spreading her", haende: 1, axes: ["pov", "pov_ueber", ...D_NAH, "hinten", "hinten_tief", "seitlich", "oben", ...DRITT, ...SIE_HINTEN], depthDefault: 1, neg: ["no straight arms"] },
      { id: "an_ruecken", label: "Sie auf dem Rücken, Beine hoch, du über ihr", orte: LIEG, text: "she lies on her back, both knees pulled up to her chest, he kneels over her and lowers his pelvis onto hers", haende: 1, axes: ["pov_ruecken", "pov", "pov_senkrecht", "pov_zwischen", "pov_knie", ...D_NAH, "seitlich", "oben", "seitlich_tief", ...DRITT, ...SIE], depthDefault: 1, neg: ["no legs lying flat"] },
      { id: "an_bauch", label: "Sie auf dem Bauch, du liegst auf ihr", orte: LIEG, text: "she lies on her stomach, hips slightly lifted, he lies over her back, chest on her shoulders, his pelvis pressed down on her", haende: 0, axes: ["pov_ueber", "pov_seitlich", ...D_NAH, "seitlich", "oben", ...DRITT, "sie_hinten", "sie_hinten_tief", "sie_seitlich", "sie_arm"], depthDefault: 1, neg: ["no gap between bodies"] },
      { id: "an_loeffel", label: "Ihr liegt beide auf der Seite, du hinter ihr", orte: LIEG, text: "both lie on their sides, she in front with the upper knee pulled forward, he behind with his pelvis against her", haende: 0, axes: ["pov_ueber", "pov_seitlich", ...D_NAH, "seitlich", "oben", ...DRITT, "sie_hinten", "sie_hinten_tief", "sie_arm"], depthDefault: 1, neg: ["no lying on the back"] },
      { id: "an_macro", label: "Makro, Penis am Anus", orte: LIEG, text: "tight close-up on her anus and his glans, lubricant at the rim", haende: 0, axes: ["macro", "seitlich_tief", "pov_nah", "cam_third_nah", "sie_nah"], depthDefault: 0, neg: ["no full body"] },
    ],
  },

  reiten: {
    label: "Reiten",
    personen: [1],
    braucht: ["sie", "er"],
    ziel: "her opening",
    werkzeuge: null,
    artig: true,
    depthDefault: 2,
    tiefe: D_PENIS,
    neg: ["no shaft lying on his belly", "no hovering above him", "no air gap between her pelvis and his", "no floating knees", "no dildo look"],
    stellungen: [
      { id: "rei_pov", label: "Du liegst, sie hockt über dir, du filmst über deinen Bauch", orte: LIEG, text: "he lies on his back, she has lowered herself down onto him with her knees wide and leans forward over him, hands on his chest, her pelvis sitting on his, his belly and the underside of his chest in the near foreground, her hips closest to the lens, the shaft disappearing into her, only his base and scrotum visible in the foreground", haende: 0, axes: ["pov_ruecken", "pov_low", "pov_senkrecht", "pov_zwischen", ...D_NAH, ...DRITT, ...SIE], depthDefault: 2, neg: ["no side view", "no upright sitting"] },
      { id: "rei_du_liegst", label: "Du liegst, sie hockt über dir", orte: LIEG, text: "he lies on his back, she has lowered herself down onto him with her knees wide, her pelvis resting on his, hands on his chest", haende: 0, axes: ["pov_ruecken", "pov_senkrecht", "pov_zwischen", ...D_NAH, "seitlich", "oben", "vorn_tief", ...DRITT, ...SIE], depthDefault: 2, neg: ["no leaning back"] },
      { id: "rei_du_sitzt", label: "Du sitzt, sie reitet aufrecht auf dir", orte: [...SITZ, ...SITZ_AUTO], text: "he sits leaning back, she sits on him upright with her knees beside his hips, her pelvis down on his, hands on his shoulders", haende: 0, axes: ["pov_ruecken", "pov", "pov_senkrecht", ...D_NAH, "seitlich", "vorn", ...DRITT, "sie_vorn", "sie_seitlich", "sie_arm", "sie_nah"], depthDefault: 2, neg: ["no lying down"] },
      { id: "rei_rueckwaerts", label: "Du liegst, sie reitet mit dem Rücken zu dir", orte: LIEG, text: "he lies on his back, she has lowered herself down onto him facing away, her pelvis on his, hands on his knees, her back arched", haende: 0, axes: ["pov_ruecken", "pov_senkrecht", ...D_NAH, "seitlich", "oben", ...DRITT, ...SIE], depthDefault: 2, neg: ["no facing him"] },
      { id: "rei_macro", label: "Makro, Vereinigung", orte: LIEG, text: "tight close-up where he enters her, her hips sitting on him, nothing else visible", haende: 0, axes: ["macro", "seitlich_tief", "pov_nah", "cam_third_nah", "sie_nah"], depthDefault: 2, neg: ["no full body"] },
    ],
  },

  stehen_bett: {
    label: "Sie steht an der Kante",
    personen: [1, 3],
    braucht: ["sie", "er"],
    ziel: "her opening",
    werkzeuge: null,
    artig: true,
    depthDefault: 2,
    tiefe: D_PENIS,
    neg: ["no bent back of hers", "no floating feet", "no shaft lying outside her"],
    stellungen: [
      { id: "st_vorgebeugt", label: "Sie steht vorgebeugt an der Kante, du stehst hinter ihr", orte: KANTE, text: "she stands bent forward with her forearms on the edge, legs apart, he stands behind her with his pelvis against her", haende: 1, axes: ["pov_ueber", "pov", "pov_senkrecht", "pov_knie", ...D_NAH, "hinten", "seitlich", "seitlich_tief", ...DRITT, ...SIE_HINTEN], depthDefault: 2, neg: ["no straight legs"] },
      { id: "st_ein_bein", label: "Sie steht seitlich, ein Bein auf der Kante", orte: KANTE, text: "she stands sideways with one knee on the edge, he stands behind her with his pelvis against her", haende: 1, axes: ["pov_ueber", "pov", "pov_senkrecht", ...D_NAH, "seitlich", "hinten", ...DRITT, ...SIE_HINTEN], depthDefault: 2, neg: ["no both feet down"] },
      { id: "st_du_sitzt", label: "Du sitzt auf der Kante, sie steht mit dem Rücken zu dir", orte: KANTE, text: "he sits on the edge, she stands with her back to him and lowers her pelvis down onto him, hands on his knees", haende: 0, axes: ["pov_ruecken", "pov", "pov_senkrecht", ...D_NAH, "seitlich", "vorn", ...DRITT, "sie_vorn", "sie_seitlich", "sie_arm", "sie_nah"], depthDefault: 2, neg: ["no lying down"] },
      { id: "st_macro", label: "Makro, an der Kante", orte: KANTE, text: "tight close-up where he enters her from behind, her thighs and his hands in frame, nothing else visible", haende: 0, axes: ["macro", "seitlich_tief", "pov_nah", "cam_third_nah", "sie_nah"], depthDefault: 2, neg: ["no full body"] },
    ],
  },

  hand: {
    label: "Handjob",
    personen: [0, 1, 4],
    braucht: ["sie", "er"],
    ziel: "his shaft",
    werkzeuge: null,
    artig: true,
    depthDefault: 1,
    tiefe: D_HAND,
    neg: ["no second hand on the shaft", "no oil bottle in frame"],
    stellungen: [
      { id: "hand_du_stehst", label: "Du stehst, sie kniet vor dir", orte: STEHT, text: "he stands, she kneels in front of him with her fist on his shaft", haende: 0, axes: ["pov_ruecken", "pov", "pov_senkrecht", "pov_seitlich", "pov_knie", ...D_NAH, "seitlich", "oben", ...DRITT, "sie_vorn", "sie_seitlich", "sie_arm", "sie_nah"], depthDefault: 1, neg: ["no mouth on him"] },
      { id: "hand_du_liegst", label: "Du liegst, sie sitzt neben deiner Hüfte", orte: LIEG, text: "he lies on his back, she sits beside his hip turned towards him, one hand working his shaft, watching it", haende: 0, axes: ["pov", "pov_ueber", "pov_seitlich", "pov_senkrecht", "pov_knie", ...D_NAH, "seitlich", "oben", ...DRITT, ...SIE], depthDefault: 1, neg: ["no kneeling"] },
      { id: "hand_beide", label: "Ihr steht, sie greift von hinten um dich", orte: STEHT, text: "he stands, she stands behind him and reaches around with one fist on his shaft, her chest at his back", haende: 0, axes: ["pov_ueber", "pov", "pov_seitlich", ...D_NAH, "seitlich", "vorn", ...DRITT, "sie_vorn", "sie_seitlich", "sie_arm", "sie_nah"], depthDefault: 1, neg: ["no kneeling"] },
      { id: "hand_auto_fahrer", label: "Du am Steuer, sie beugt sich vom Beifahrersitz herüber", orte: FAHRER, text: "he sits in the driver's seat, she leans over from the passenger seat and closes one fist around his shaft, her head beside his shoulder", haende: 0, axes: ["pov_ruecken", "pov", "pov_senkrecht", ...D_NAH, "seitlich", "oben", "sie_nah"], depthDefault: 1, neg: ["no full bodies, only from the hips up"] },
      { id: "hand_auto_beifahrer", label: "Du auf dem Beifahrersitz, sie kniet im Fußraum", orte: BEIFAHRER, text: "he sits on the passenger seat with the backrest tilted, she kneels in the footwell in front of him with one fist on his shaft", haende: 0, axes: ["pov_ruecken", "pov", "pov_senkrecht", ...D_NAH, "seitlich", "oben", "sie_nah"], depthDefault: 1, neg: ["no full bodies, only from the hips up"] },
      { id: "hand_macro", label: "Makro, Faust am Schaft", orte: [...STEHT, ...LIEG], text: "tight close-up on her fist around the shaft, the glans above it, nothing else visible", haende: 0, axes: ["macro", "seitlich_tief", "pov_nah", "cam_third_nah", "sie_nah"], depthDefault: 1, neg: ["no full body"] },
    ],
  },

  brueste: {
    label: "Tittenfick",
    personen: [0, 1],
    braucht: ["sie", "er"],
    ziel: "his shaft",
    werkzeuge: null,
    artig: true,
    depthDefault: 1,
    tiefe: D_BRUST,
    neg: ["no shaft fully hidden", "no oil bottle"],
    stellungen: [
      { id: "br_du_liegst", label: "Du liegst, sie kniet über deiner Hüfte", orte: LIEG, text: "he lies on his back, she kneels over his hips and presses her breasts together around his shaft, the glans at her chin", haende: 0, axes: ["pov_ruecken", "pov_low", "pov_senkrecht", "pov_zwischen", ...D_NAH, "seitlich", "oben", ...DRITT, ...SIE], depthDefault: 1, neg: ["no sitting beside"] },
      { id: "br_du_sitzt", label: "Du sitzt, sie kniet zwischen deinen Knien", orte: SITZ, text: "he sits leaning back, she kneels between his knees and takes his shaft between her breasts", haende: 0, axes: ["pov_ruecken", "pov", "pov_senkrecht", ...D_NAH, "seitlich", "vorn_tief", ...DRITT, "sie_vorn", "sie_seitlich", "sie_arm", "sie_nah"], depthDefault: 1, neg: ["no lying down"] },
      { id: "br_macro", label: "Makro, Schaft zwischen den Brüsten", orte: LIEG, text: "tight close-up on his shaft between her pressed breasts, the glans just visible, nothing else", haende: 0, axes: ["macro", "seitlich_tief", "pov_nah", "cam_third_nah", "sie_nah"], depthDefault: 1, neg: ["no face above the chin"] },
    ],
  },

  schenkel: {
    label: "Schenkelverkehr",
    personen: [0, 1],
    braucht: ["sie", "er"],
    ziel: "his shaft",
    werkzeuge: null,
    artig: true,
    depthDefault: 1,
    tiefe: D_SCHENKEL,
    neg: ["no penetration", "no wet look"],
    stellungen: [
      { id: "sc_seitlich", label: "Ihr liegt beide auf der Seite, du hinter ihr", orte: LIEG, text: "both lie on their sides, he behind her, his shaft between her closed thighs, the glans in front of her", haende: 0, axes: ["pov_ueber", "pov_seitlich", ...D_NAH, "seitlich", "oben", ...DRITT, "sie_hinten", "sie_hinten_tief", "sie_arm"], depthDefault: 1, neg: ["no open legs"] },
      { id: "sc_du_liegst", label: "Du liegst, sie sitzt auf deinen Schenkeln", orte: LIEG, text: "he lies on his back, she sits astride his thighs with her legs closed, his shaft between them", haende: 0, axes: ["pov_ruecken", "pov_senkrecht", "pov_zwischen", ...D_NAH, "seitlich", "oben", ...DRITT, ...SIE], depthDefault: 1, neg: ["no penetration"] },
      { id: "sc_macro", label: "Makro, Schaft zwischen den Schenkeln", orte: LIEG, text: "tight close-up on the glans pushing out between her closed thighs, nothing else visible", haende: 0, axes: ["macro", "seitlich_tief", "pov_nah", "cam_third_nah", "sie_nah"], depthDefault: 2, neg: ["no full body"] },
    ],
  },

  zwei_maenner: {
    label: "Zwei Männer",
    personen: [2],
    braucht: ["sie", "er", "dritter"],
    ziel: "her opening",
    werkzeuge: null,
    artig: true,
    depthDefault: 2,
    tiefe: D_PENIS,
    neg: ["no third arm per man", "no identical men", "no shaft lying outside her"],
    stellungen: [
      { id: "zm_doppelt", label: "Sie liegt auf der Seite zwischen zwei Männern", orte: LIEG, text: "she lies on her side between them, one man pressed against her front, the other against her back, all three bodies touching", haende: 0, axes: ["cam_third", "cam_third_low", "cam_third_hoch", "cam_third_seitlich", "cam_third_hinten", "cam_third_nah", "pov", "pov_low", "pov_seitlich", "pov_nah", "pov_arm", "seitlich", "oben", ...SIE], depthDefault: 2, neg: ["no gap between bodies"] },
      { id: "zm_beide_blasen", label: "Sie kniet zwischen zwei stehenden Männern", orte: STEHT, text: "she kneels between two standing men, one shaft in her mouth, the other in her fist", haende: 0, tiefe: D_ORAL, ziel: "her lips", axes: ["cam_third", "cam_third_low", "cam_third_hoch", "cam_third_seitlich", "cam_third_hinten", "cam_third_nah", "pov", "pov_low", "pov_senkrecht", "pov_knie", "pov_nah", "pov_arm", "seitlich", "vorn", ...SIE], depthDefault: 1, neg: ["no kneeling on both knees apart"] },
      { id: "zm_einer_blaest", label: "Einer liegt, sie bläst, der andere kniet hinter ihr", orte: LIEG, text: "one man lies on his back with his shaft at her lips, the other kneels behind her with his pelvis against her", haende: 0, axes: ["cam_third", "cam_third_low", "cam_third_hoch", "cam_third_seitlich", "cam_third_hinten", "cam_third_nah", "pov_ruecken", "pov_senkrecht", "pov_nah", "pov_arm", "seitlich", "oben", ...SIE], depthDefault: 2, neg: ["no empty hands"] },
      { id: "zm_macro", label: "Makro, zwei Männer", orte: LIEG, text: "tight close-up on her stretched around one man while the second waits at her mouth, both glans in frame", haende: 0, axes: ["macro", "cam_third_low", "cam_third_nah", "pov_nah", "sie_nah"], depthDefault: 2, neg: ["no full bodies"] },
    ],
  },

  anal_ihn: {
    label: "Anal beim Mann",
    personen: [1, 3],
    braucht: ["er", "sie"],
    ziel: "his anus",
    werkzeuge: ["finger", "dildo", "strap", "zunge"],

    finger: {
      label: "Finger",
      braucht: ["er", "sie"],
      ziel: "his anus",
      depthDefault: 1,
      tiefe: D_FINGER_HIM,
      neg: ["no whole hand, no fist", "no finger in the wrong opening", "no dry finger, rim must look lubricated", "no extra hands"],
      stellungen: [
        { id: "af_vier", label: "Er auf allen vieren, sie kniet hinter ihm", orte: LIEG, text: "he on all fours, chest low, back arched, she kneels behind him, one hand on his hip, the other with the lubricated index finger at his anus, his cock hanging", haende: 2, axes: ["hinten", "hinten_tief", "seitlich", "seitlich_tief", "oben", ...DRITT, ...SIE_HINTEN], depthDefault: 1, neg: ["no thumb"] },
        { id: "af_ruecken", label: "Er auf dem Rücken, Bein angehoben, sie kniet neben ihm", orte: LIEG, text: "he lies on his back, one knee pulled up and held open by her, hips slightly raised, she kneels beside his hip turned towards him, one finger working him, his cock soft on his belly", haende: 0, axes: ["pov", "pov_ueber", "pov_seitlich", "pov_senkrecht", ...D_NAH, "seitlich", "seitlich_tief", "oben", ...DRITT, ...SIE], depthDefault: 1, neg: ["no second hand on his cock", "no flat hips"] },
        { id: "af_bauch", label: "Er auf dem Bauch, sie liegt seitlich über ihm", orte: LIEG, text: "he lies on his stomach, cheek turned to the side, she lies half over him from the side, one hand lifting his cheek, the other reaching between his cheeks", haende: 0, axes: ["pov_ueber", "pov_seitlich", ...D_NAH, "seitlich", "oben", "seitlich_tief", ...DRITT, "sie_seitlich", "sie_oben", "sie_arm", "sie_nah"], depthDefault: 1, neg: ["no lifting both hips off the surface"] },
        { id: "af_wand", label: "Er steht vorgebeugt an der Wand, sie steht hinter ihm", orte: WAND, text: "he stands bent forward, one palm on the wall, legs apart, she stands behind him and reaches around with one lubricated finger, her chest at his back", haende: 1, axes: ["pov_ueber", "pov_seitlich", ...D_NAH, "seitlich", "seitlich_tief", "hinten_tief", ...DRITT, ...SIE_HINTEN], depthDefault: 1, neg: ["no straight legs", "no reaching from the front"] },
        { id: "af_kante", label: "Er sitzt auf der Kante, sie kniet davor", orte: KANTE, text: "he sits on the edge leaning back on one arm, legs spread, she kneels on the floor between his knees and reaches under him with one finger", haende: 1, axes: ["pov", "pov_low", "pov_seitlich", "pov_knie", ...D_NAH, "seitlich", "seitlich_tief", "vorn_tief", ...DRITT, ...SIE], depthDefault: 1, neg: ["no straight back", "no finger visible above his cock"] },
        { id: "af_macro", label: "Makro, Finger am Anus", orte: LIEG, text: "tight close-up on his anus and her lubricated index finger, his scrotum below in frame, nothing else visible", haende: 0, axes: ["macro", "seitlich_tief", "pov_nah", "cam_third_nah", "sie_nah"], depthDefault: 1, neg: ["no full body", "no face", "no blur"] },
      ],
    },

    dildo: {
      label: "Dildo",
      braucht: ["er", "sie"],
      ziel: "his anus",
      depthDefault: 2,
      tiefe: D_DILDO_HIM,
      neg: ["dildo inserted base first", "no suction cup inside him", "no second toy", "no extra hands"],
      stellungen: [
        { id: "ad_vier", label: "Er auf allen vieren, sie führt von hinten ein", orte: LIEG, text: "he on all fours, back arched, she kneels behind him holding the dildo by the base, the rounded tip towards him, the suction cup pointing at the camera, one hand on his hip", haende: 2, axes: ["hinten", "hinten_tief", "seitlich", "seitlich_tief", "oben", ...DRITT, ...SIE_HINTEN], depthDefault: 2, neg: ["no dildo turned around", "no hand covering the base"] },
        { id: "ad_ruecken", label: "Er auf dem Rücken, Beine hoch, sie kniet zwischen seinen Beinen", orte: LIEG, text: "he lies on his back, both knees pulled up and open, she kneels between his legs with the dildo tip towards him, base in her fist, his cock on his belly", haende: 0, axes: ["pov_ruecken", "pov_low", "pov_senkrecht", "pov_zwischen", ...D_NAH, "seitlich", "seitlich_tief", "oben", ...DRITT, ...SIE], depthDefault: 2, neg: ["no dildo upside down"] },
        { id: "ad_bauch", label: "Er auf dem Bauch, sie kniet hinter seinen Schenkeln", orte: LIEG, text: "he lies on his stomach, hips slightly lifted, she kneels behind his thighs with the dildo tip towards him, base still visible in her fist", haende: 0, axes: ["pov_ueber", "pov_seitlich", ...D_NAH, "seitlich", "oben", "hinten_tief", ...DRITT, "sie_seitlich", "sie_oben", "sie_arm", "sie_nah"], depthDefault: 2, neg: ["no flat hips", "no base hidden"] },
        { id: "ad_wand", label: "Er steht vorgebeugt an der Wand, sie steht hinter ihm", orte: WAND, text: "he stands bent forward with both palms on the wall, legs apart, she stands behind him with the dildo tip towards him, her other hand flat on his lower back", haende: 2, axes: ["seitlich", "seitlich_tief", "hinten_tief", ...DRITT, ...SIE_HINTEN], depthDefault: 2, neg: ["no straight legs", "no toy from the front"] },
        { id: "ad_kante", label: "Er sitzt auf der Kante, sie kniet davor", orte: KANTE, text: "he sits on the edge leaning back on both hands, legs wide, she kneels on the floor and holds the dildo tip towards him, base in her fist", haende: 2, axes: ["seitlich", "seitlich_tief", "vorn_tief", ...DRITT, ...SIE], depthDefault: 2, neg: ["no straight torso", "no dildo above his cock"] },
        { id: "ad_macro", label: "Makro, Dildo am Anus", orte: LIEG, text: "tight close-up on his anus and the dildo shaft, her fingers on the base, lubricant at the rim", haende: 0, axes: ["macro", "seitlich_tief", "pov_nah", "cam_third_nah", "sie_nah"], depthDefault: 2, neg: ["no base first", "no full body", "no dry rim"] },
      ],
    },

    strap: {
      label: "Umschnallgürtel",
      braucht: ["er", "sie"],
      ziel: "his anus",
      depthDefault: 3,
      tiefe: D_STRAP,
      neg: ["no strap-on floating, harness must sit on her hips", "no second toy", "no rubber look on the harness"],
      stellungen: [
        { id: "as_vier", label: "Er auf allen vieren, sie steht hinter ihm", orte: LIEG, text: "he on all fours, chest low, she stands behind him with the harness on her hips, both hands on his hips, her pelvis against his, her thighs at his", haende: 2, axes: ["hinten", "hinten_tief", "seitlich", "seitlich_tief", "oben", ...DRITT, ...SIE_HINTEN], depthDefault: 3, neg: ["no strap-on in front of the harness", "no straight arms"] },
        { id: "as_ruecken", label: "Er auf dem Rücken, Beine über ihren Hüften", orte: LIEG, text: "he lies on his back, both legs up over her hips, she kneels between his thighs bent over him, harness straps visible on her hips, her hands beside his chest", haende: 0, axes: ["pov_ruecken", "pov_low", "pov_senkrecht", "pov_zwischen", ...D_NAH, "seitlich", "seitlich_tief", "oben", ...DRITT, ...SIE], depthDefault: 3, neg: ["no legs lying flat", "no harness hidden"] },
        { id: "as_bauch", label: "Er auf dem Bauch, sie liegt auf ihm", orte: LIEG, text: "he lies on his stomach, she lies over his back with her chest on his shoulders, hips between his legs, her hands braced beside his head", haende: 0, axes: ["pov_ueber", "pov_seitlich", ...D_NAH, "seitlich", "oben", "seitlich_tief", ...DRITT, "sie_seitlich", "sie_oben", "sie_arm", "sie_nah"], depthDefault: 3, neg: ["no gap between their bodies", "no harness hidden"] },
        { id: "as_wand", label: "Er steht vorgebeugt an der Wand, sie steht dicht hinter ihm", orte: WAND, text: "he stands bent forward, forearms on the wall, she stands behind him pressed close, one hand on his hip, her hair on his shoulder", haende: 2, axes: ["seitlich", "seitlich_tief", "hinten_tief", ...DRITT, ...SIE_HINTEN], depthDefault: 3, neg: ["no straight legs", "no distance between hips"] },
        { id: "as_loeffel", label: "Ihr liegt beide auf der Seite, sie hinter ihm", orte: LIEG, text: "both lie on their sides, he in front with the upper knee pulled forward, she behind him with her pelvis against his, one arm under his head", haende: 0, axes: ["seitlich", "oben", "seitlich_tief", ...DRITT, "sie_hinten", "sie_hinten_tief", "sie_arm"], depthDefault: 2, neg: ["no lying on the back", "no harness hidden"] },
        { id: "as_macro", label: "Makro, Übergang Gürtel und Körper", orte: LIEG, text: "tight close-up on the point where the strap-on enters his anus, the base of the toy against her pelvis, harness strap across her hip, her skin against his cheeks", haende: 0, axes: ["macro", "seitlich_tief", "pov_nah", "cam_third_nah", "sie_nah"], depthDefault: 3, neg: ["no full bodies", "no gap between base and pelvis"] },
      ],
    },

    zunge: {
      label: "Zunge (Rimjob)",
      braucht: ["er", "sie"],
      ziel: "his anus",
      depthDefault: 2,
      tiefe: D_ZUNGE_HIM,
      neg: ["no licking the scrotum instead of the anus", "no tongue sticking far out like a spoon", "no extra hands, no third arm", "no gaping anus, no penetration beyond the tongue"],
      stellungen: [
        { id: "rim_vier", label: "Er auf allen vieren, sie kniet hinter ihm", orte: LIEG, text: "he on all fours, chest lowered, back arched down, she kneels behind him between his calves, both hands pulling his cheeks wide apart, her face between them, eyes closed, hair falling forward", haende: 2, axes: ["hinten", "hinten_tief", "seitlich", "seitlich_tief", "oben", ...DRITT, ...SIE_HINTEN], depthDefault: 2, neg: ["no penetration", "no hands of his in frame"] },
        { id: "rim_ruecken", label: "Er auf dem Rücken, Becken hoch, Beine über ihren Schultern", orte: LIEG, text: "he lies on his back, hips lifted, both knees pulled up over her shoulders, she kneels between his legs bent forward, one hand spreading him, his cock resting soft on his belly", haende: 0, axes: ["pov_ruecken", "pov_low", "pov_senkrecht", "pov_zwischen", ...D_NAH, "seitlich", "seitlich_tief", "oben", ...DRITT, ...SIE], depthDefault: 2, neg: ["no raised hips without support", "no feet in frame"] },
        { id: "rim_wand", label: "Er steht vorgebeugt an der Wand, sie kniet hinter ihm", orte: WAND, text: "he stands bent forward, forehead and one palm against the wall, legs apart, she kneels behind him, both hands on his cheeks, his cock hanging down", haende: 1, axes: ["pov_ueber", "pov_seitlich", ...D_NAH, "seitlich", "seitlich_tief", "hinten_tief", ...DRITT, ...SIE_HINTEN], depthDefault: 2, neg: ["no straight standing legs", "no wall without contact"] },
        { id: "rim_bauch", label: "Er auf dem Bauch, sie liegt seitlich über ihm", orte: LIEG, text: "he lies flat on his stomach, face turned to the side, one arm folded under his head, she lies half over him from the side, elbow propped, one hand lifting his cheek, her hair falling on his back", haende: 0, axes: ["pov_ueber", "pov_seitlich", ...D_NAH, "seitlich", "oben", "seitlich_tief", ...DRITT, "sie_seitlich", "sie_oben", "sie_arm", "sie_nah"], depthDefault: 1, neg: ["no lifting the whole hip off the surface", "no second person"] },
        { id: "rim_kante", label: "Er sitzt auf der Kante, sie kniet auf dem Boden", orte: KANTE, text: "he sits on the edge leaning back on one straight arm, legs spread wide, she kneels on the floor between his knees, head low, one hand on his thigh, his cock hanging between his legs", haende: 1, axes: ["pov", "pov_low", "pov_seitlich", "pov_knie", ...D_NAH, "seitlich", "seitlich_tief", "vorn_tief", ...DRITT, ...SIE], depthDefault: 1, neg: ["no straight back", "no feet dangling"] },
        { id: "rim_macro", label: "Makro, Zunge am Anus", orte: LIEG, text: "tight close-up on his anus and her tongue, cheeks held apart by her fingers, her chin and upper lip in frame, nothing else visible", haende: 0, axes: ["macro", "seitlich_tief", "pov_nah", "cam_third_nah", "sie_nah"], depthDefault: 2, neg: ["no full bodies", "no face above the nose", "no blur"] },
      ],
    },
  },
};