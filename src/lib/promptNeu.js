// src/lib/promptNeu.js
// Datenmodell und Promptbau. Die Stellung fuehrt: sie traegt ihre Akte und die
// Orte, an denen sie ueberhaupt geht. Der Ort ist ein harter Filter.
// Jede Stellung ist ein Paar aus zwei Lagen: Frau wo, Mann wo.
// Jede Handlung traegt, was man sieht, welche Winkel sie zeigen und was nicht
// im Bild stehen darf. Gesicht und Ausdruck sind fuer sie und ihn getrennt.
// Die Referenzbilder sind der Massstab: Koerper, Brustgroesse, Hautton, Tattoos
// und Gesicht bleiben genau wie auf den Bildern. Beide sind im Schritt rasiert.

export const GRENZE = 3000;
export const NEG_MAX = 1500;

class Liste extends Array {
  includes(x) {
    const k = typeof x === "string" ? x : x?.id;
    if (k == null) return super.includes(x);
    return this.some((v) => (typeof v === "string" ? v : v?.id) === k);
  }
}

const liste = (arr) => Liste.from(arr ?? []);
const txt = (v) => String(v ?? "").trim();

const SIE_KOPF_AKTE = new Set([
  "rimmen", "rimmen_hand", "blasen", "blasen_tief", "blasen_prost",
  "fremd_blasen", "sechzig_neun", "zwei_maenner", "spitroast", "gangbang",
  "handarbeit_zwei",
]);
const ER_KOPF_AKTE = new Set([
  "lecken_p", "lecken_a", "facesitting", "sechzig_neun", "fremd_lecken",
]);
const SIE_RIM_AKTE = new Set(["rimmen", "rimmen_hand"]);
const ER_RIM_AKTE = new Set(["lecken_a"]);
const rimmingAkt = (akt) => SIE_RIM_AKTE.has(txt(akt)) || ER_RIM_AKTE.has(txt(akt));
const detailKameraPflicht = (akt) => rimmingAkt(akt) || txt(akt) === "blasen_prost";

/* ------------------------------------------------------------------ Orte */

const O = (id, label) => ({ id, label });

export const ORTE = [
  O("bett", "Bett"),
  O("sofa", "Sofa"),
  O("wald", "Wald"),
  O("wiese", "Wiese"),
  O("strand", "Strand"),
  O("see", "See"),
  O("auto", "Auto"),
  O("dusche", "Dusche"),
  O("bad", "Badezimmer"),
  O("kueche", "Kueche"),
  O("buero", "Buero"),
  O("spiegel", "Spiegel"),
  O("treppe", "Treppe"),
  O("hotel", "Hotel"),
  O("sauna", "Sauna"),
  O("fitness", "Fitness"),
  O("studio", "Studio"),
  O("keller", "Keller / BDSM-Raum"),
  O("dachboden", "Dachboden"),
  O("aufzug", "Aufzug"),
  O("umkleide", "Umkleidekabine"),
  O("schwimmbad", "Schwimmbad"),
  O("parkhaus", "Parkhaus"),
  O("garten", "Garten / Terrasse"),
  O("balkon", "Balkon"),
  O("scheune", "Scheune"),
  O("zelt", "Zelt"),
  O("ruine", "Ruine"),
];

const ORT_MAP = new Map(ORTE.map((o) => [o.id, o]));

export function ortLabel(ort) {
  return ORT_MAP.get(txt(ort))?.label ?? txt(ort);
}

const ORT_AUSSEN = new Set(["wald", "wiese", "strand", "see", "garten", "balkon", "scheune", "zelt", "ruine"]);

const ORT_TEXT = {
  bett: "breites Bett mit zerknittertem Leintuch, Kopfteil aus hellem Holz",
  sofa: "tiefes Sofa mit grobem Webstoff, Kissen in Reichweite",
  wald: "Waldboden mit Nadeln und Moos, Staemme im Hintergrund, Licht in Streifen",
  wiese: "hohe Wiese mit Graesern, die sich im Wind neigen",
  strand: "feiner Sand, Duenen im Hintergrund, Gischt in der Ferne",
  see: "flaches Ufer, Kiesel und Wasser, das gegen Steine laeuft",
  auto: "Innenraum eines Wagens, umgelegte Sitze, beschlagene Scheiben",
  dusche: "geflieste Dusche, Glaswand, Wasser laeuft ueber Fliesen",
  bad: "Badezimmer mit Waschbecken und Spiegel, Handtuecher am Haken",
  kueche: "Kuechenzeile mit Arbeitsplatte, kuehles Licht auf Edelstahl",
  buero: "Schreibtisch mit Akten, Rollcontainer, Jalousien",
  spiegel: "grosser Standspiegel, darin die Szene doppelt sichtbar",
  treppe: "Holzstufen mit Gelaender, schmales Lichtband",
  hotel: "Hotelzimmer mit gemachten Betten, Vorhaengen und Teppich",
  sauna: "Holzbaenke in Stufen, aufsteigender Dampf, warmes Holzlicht",
  fitness: "Matte auf Gummiboden, Geraete an der Wand, Spiegelwand",
  studio: "neutraler Studioraum, grauer Papierhintergrund, weiches Licht",
  keller: "dunkler Kellerraum, nackte Steinwaende, eine Gluehbirne, Leder und Seile an der Wand",
  dachboden: "Dachboden mit Holzbalken, Staub im Licht, Kisten und eine Matratze",
  aufzug: "kleine Aufzugkabine, Spiegelwaende, Notlicht, Tuer geschlossen",
  umkleide: "Umkleidekabine mit Bank, Haken und Vorhang",
  schwimmbad: "Schwimmbad mit blauem Wasser, Kacheln, Hallenlicht",
  parkhaus: "Parkhaus mit Betonpfeilern, Neonlicht, parkenden Autos",
  garten: "Garten mit Rasen, Hecke und Gartenmoebeln, Abendlicht",
  balkon: "Balkon mit Gelaender, Blick auf die Stadt, warmes Licht",
  scheune: "Scheune mit Stroh, Holzwand und offenem Tor",
  zelt: "Zelt im Freien, Schlafsack, Licht von aussen",
  ruine: "alte Ruine mit offenen Mauern, Efeu, Tageslicht",
};

const ALLE_ORTE = ["bett", "sofa", "wald", "wiese", "strand", "see", "auto", "dusche", "bad", "kueche", "buero", "spiegel", "treppe", "hotel", "sauna", "fitness", "studio", "keller", "dachboden", "aufzug", "umkleide", "schwimmbad", "parkhaus", "garten", "balkon", "scheune", "zelt", "ruine"];
const OHNE_AUTO = ALLE_ORTE.filter((o) => o !== "auto");

/* -------------------------------------------------------------- Spielart */

const S = (id, label) => ({ id, label });

export const SPIELARTEN = [
  S("beide", "Wir beide"),
  S("bei_mir", "Sie bei mir"),
  S("bei_ihr", "Ich bei ihr"),
  S("allein", "Sie alleine"),
  S("andere", "Sie mit anderen"),
];

const SPIEL_MAP = new Map(SPIELARTEN.map((s) => [s.id, s]));

export function spielartLabel(id) {
  return SPIEL_MAP.get(txt(id))?.label ?? txt(id);
}

export const GRUPPEN = ["beide", "bei_mir", "bei_ihr", "allein", "andere"];

export function gruppenFuer(spielart) {
  const s = txt(spielart);
  if (s === "beide") return liste(["beide", "bei_mir", "bei_ihr"]);
  if (s === "allein") return liste(["allein"]);
  if (s === "andere") return liste(["andere"]);
  if (s === "bei_mir" || s === "bei_ihr") return liste([s]);
  return liste([]);
}

export const gruppeLabel = spielartLabel;

export function allein(wahl) {
  return txt(wahl?.spielart) === "allein";
}

export function andere(wahl) {
  return txt(wahl?.spielart) === "andere";
}

/* ---------------------------------------------------------------- Kameras */

const C = (id, gruppe, label) => ({ id, gruppe, label });

export const CAMS = [
  C("pov", "Nah", "POV"),
  C("total", "Weit", "Totale"),
  C("nah", "Nah", "Nah"),
  C("dritter", "Weit", "Dritter"),
  C("hinten", "Hinten", "Von hinten"),
  C("seite", "Seite", "Seite"),
  C("oben", "Oben", "Von oben"),
  C("unten", "Unten", "Von unten"),
  C("rim", "Detail", "Rimming bei ihm nah"),
  C("rim_hand", "Detail", "Rimming bei ihm mit Hand"),
  C("rim_ihr", "Detail", "Rimming bei ihr nah"),
  C("rim_blasen", "Detail", "Rimming und Blasen"),
  C("prost", "Detail", "Prostata nah"),
  C("prost_blasen", "Detail", "Blasen und Finger im Po"),
  C("allein", "Allein", "Allein frontal"),
  C("allein_seite", "Allein", "Allein seitlich"),
  C("spiegel", "Spiegel", "Spiegel"),
  C("detail", "Detail", "Detail"),
  C("over_shoulder", "Hinten", "Ueber die Schulter"),
];

const CAM_MAP = new Map(CAMS.map((c) => [c.id, c]));

export const KAMERA_TEXT = {
  pov: "POV, die Kamera sitzt auf Augenhoehe des Mannes und blickt an seinem Koerper vorbei",
  total: "Totale, beide Koerper vollstaendig im Bild, viel Umgebung",
  nah: "nahe Aufnahme, Schwerpunkt auf der Verbindungsstelle",
  dritter: "dritte Person nimmt die Szene spontan mit einem Smartphone auf, leichte Handbewegung, leicht verwackelter und unperfekter Bildausschnitt",  hinten: "Kamera hinter ihm, Blick ueber seinen Ruecken auf ihren Koerper",
  seite: "strenge Seitenansicht, beide Koerper als Silhouette lesbar",
  oben: "Aufsicht von schraeg oben, Koerper liegen im Bild",
  unten: "Untersicht von der Matratze her, Blick nach oben",
  rim: "Kamera hinter ihm und leicht seitlich auf Hoehe seines Anus, Blick zwischen seine gespreizten Pobacken auf ihren Mund und ihre ausgestreckte Zunge, sein Anus und ihre Zungenspitze gemeinsam scharf",
  rim_hand: "Kamera hinter ihm und leicht seitlich auf Hoehe seines Anus, sein Anus, ihre ausgestreckte Zungenspitze und ihre Hand an seinem Glied gemeinsam sichtbar und scharf",
  rim_ihr: "Kamera hinter ihr und leicht seitlich auf Hoehe ihres Anus, Blick zwischen ihre gespreizten Pobacken auf seinen Mund und seine ausgestreckte Zunge, ihr Anus und seine Zungenspitze gemeinsam scharf",
  rim_blasen: "Kamera tief hinter ihm, Zunge sichtbar an seinem Anus, das Glied haengt seitlich ins Bild",
  prost: "Kamera tief hinter ihm, ihr Finger sichtbar vollstaendig in seinem Anus, die Einfuehrstelle scharf",
  prost_blasen: "Kamera seitlich und tief zwischen seinen Beinen, ihr Mund an seinem Glied und ihr Finger vollstaendig in seinem Anus gleichzeitig sichtbar und scharf",
  allein: "frontale Kamera auf Augenhoehe, sie allein im Bild",
  allein_seite: "seitliche Kamera, sie allein, Koerperlinie betont",
  spiegel: "Kamera ueber den Spiegel gefuehrt, sie und ihr Spiegelbild",
  detail: "Detailaufnahme ohne Gesicht, nur die Verbindungsstelle",
  over_shoulder: "Kamera ueber ihre Schulter, Blick an ihrem Ruecken hinab",
};

export const ALLEIN_KAMERA = {
  allein: KAMERA_TEXT.allein,
  allein_seite: KAMERA_TEXT.allein_seite,
};

export const FORMAT = {
  hoch: "vertical 9:16",
  quer: "horizontal 4:3",
  weit: "horizontal 16:9",
  quadrat: "square 1:1",
};

export function camId(wahl) {
  const c = wahl?.cam;
  return typeof c === "string" ? c : txt(c?.id);
}

export function kameraText(wahl) {
  return KAMERA_TEXT[camId(wahl)] ?? "";
}

export function formatFuer(cam) {
  const id = txt(cam);
  if (id === "total" || id === "dritter") return "weit";
  if (["seite", "hinten", "over_shoulder", "rim", "rim_hand", "rim_ihr", "rim_blasen", "prost", "prost_blasen"].includes(id)) return "quer";
  return "hoch";
}

export function kameraNach(haltung) {
  return liste(haltungVon(haltung)?.cams ?? []);
}

export function kameraById(cam) {
  return CAM_MAP.get(txt(cam)) ?? null;
}

const LOCH_CAMS = {
  v: ["pov", "total", "nah", "dritter", "seite", "oben", "unten", "detail", "spiegel"],
  a: ["rim", "rim_hand", "rim_ihr", "rim_blasen", "prost", "prost_blasen", "hinten", "over_shoulder", "nah", "detail", "oben"],
  hinten: ["hinten", "over_shoulder", "total", "seite"],
  allein: ["allein", "allein_seite", "oben", "detail", "spiegel", "total"],
  keins: ["pov", "nah", "detail", "seite", "total", "unten"],
};

export function zeigbar(cam, loch) {
  const l = txt(loch);
  return (LOCH_CAMS[l] ?? []).includes(txt(cam));
}

const ALT_CAM = {
  koerper: "pov",
  v_steh: "pov",
  v_lieg: "oben",
  v_sitz: "pov",
  h_steh: "hinten",
  h_tief: "hinten",
  nah_detail: "detail",
  total_weit: "total",
  gesicht: "nah",
};

export function migriereCam(cam) {
  const c = txt(cam);
  return CAM_MAP.has(c) ? c : ALT_CAM[c] ?? "pov";
}

/* ---------------------------------------------------------------- Anker */

export const TIEFE_ANKER = {
  flach: "sein Glied ist vollstaendig in ihrer Scheide eingefuehrt, sein Becken liegt an ihrem Becken",
  mittel: "sein Glied ist vollstaendig in ihrer Scheide eingefuehrt, sein Becken liegt an ihrem Becken",
  tief: "sein Glied ist vollstaendig in ihrer Scheide eingefuehrt, sein Becken liegt an ihrem Becken",
};

export const ANAL_ANKER = "ihre Zunge ist ausgestreckt, ihre Zungenspitze beruehrt sichtbar direkt seinen Anus, kein Abstand zwischen Zungenspitze und Anus";
export const LECK_A_ANKER = "seine Zunge ist ausgestreckt, seine Zungenspitze beruehrt sichtbar direkt ihren Anus, kein Abstand zwischen Zungenspitze und Anus";
export const PO_ANKER = "der Finger ist vollstaendig in ihrem Anus eingefuehrt, die Hand liegt aussen an ihrem Po";
export const PROST_ANKER = "ihr Finger ist vollstaendig in seinem Anus eingefuehrt, ihre Hand liegt aussen an seinem Po";
export const PO_DILDO_ANKER = "das Toy ist vollstaendig in ihrem Anus eingefuehrt, nur der Griff oder Stopfen bleibt aussen sichtbar";
export const PO_STRAP_ANKER = "der Strap ist vollstaendig in seinem Anus eingefuehrt, ihre Hueften liegen an seinem Po";
export const PENIS_ANKER = "sein Glied ist vollstaendig in ihrem Anus eingefuehrt, sein Becken liegt an ihrem Po";
export const TOY_ANKER_V = "das Toy ist vollstaendig in ihrer Scheide eingefuehrt, nur der Griff bleibt aussen sichtbar";
export const TOY_ANKER_A = "das Toy ist vollstaendig in ihrem Anus eingefuehrt, nur der Griff oder Stopfen bleibt aussen sichtbar";
export const FINGER_ANKER_V = "die Finger sind vollstaendig in ihrer Scheide eingefuehrt, die Hand liegt aussen";
export const VIB_ANKER = "der Vibrator liegt direkt an der Klitoris an";
export const EINDRINGEN = "sein Glied ist vollstaendig in ihrer Scheide eingefuehrt, nicht davor und nicht daneben";
export const DOPPEL_ANKER = "sein Glied ist vollstaendig in ihrer Scheide und das Toy vollstaendig in ihrem Anus eingefuehrt";

/* ----------------------------------------------------------------- Akte */

const A = (id, label, spielart, loch, werkzeug, tiefe, gut, toys, text, sichtbar, neg) => ({
  id, label, spielart, loch, werkzeug, tiefe, gut, toys, text, sichtbar, neg,
  toString() { return this.id; },
});

export const AKTE = [
  A("ficken", "Missionar stossen", "beide", "v", "glied", true,
    ["pov", "seite", "nah", "total", "oben", "dritter", "unten"], ["vibrator"],
    "er liegt zwischen ihren Beinen und stoesst in sie",
    "sein Ruecken und seine Hueften zwischen ihren Beinen, ihre Beine um seine Hueften, die Verbindungsstelle sichtbar",
    "kein Analverkehr, kein Kontakt zum Anus"),
  A("ficken_langsam", "Missionar langsam", "beide", "v", "glied", true,
    ["pov", "seite", "nah", "total"], ["vibrator"],
    "er schiebt sich langsam und tief in sie",
    "sein Koerper dicht auf ihr, ihre Beine angehoben, langsame Bewegung sichtbar",
    "kein Analverkehr, kein Kontakt zum Anus"),
  A("ficken_tief", "Missionar tief", "beide", "v", "glied", true,
    ["pov", "nah", "seite", "unten"], [],
    "er stoesst hart und tief, ihre Hueften heben sich",
    "seine Hueften pressen gegen ihre, ihre Beine zittern, Verbindungsstelle sichtbar",
    "kein Analverkehr, kein Kontakt zum Anus"),
  A("halten_still", "nur halten", "beide", "v", "glied", false,
    ["nah", "seite", "detail", "total"], [],
    "er bleibt tief in ihr und haelt still, beide atmen",
    "beide Koerper still verbunden, seine Arme neben ihr, ihr Gesicht angespannt",
    "kein Analverkehr, kein Kontakt zum Anus"),
  A("doggy", "Doggy", "beide", "v", "glied", true,
    ["hinten", "over_shoulder", "pov", "seite", "total", "oben"], ["vibrator"],
    "er kniet hinter ihr und stoesst zu, ihre Hueften schwingen",
    "ihr Ruecken und ihre Hueften, seine Haende an ihren Hueften, sein Koerper hinter ihr",
    "kein Analverkehr, kein Kontakt zum Anus"),
  A("doggy_haare", "Doggy mit Haaren", "beide", "v", "glied", true,
    ["hinten", "over_shoulder", "total", "seite", "oben"], [],
    "er haelt ihr Haar und zieht den Kopf leicht zurueck",
    "ihr Kopf zurueckgezogen, ihre Haare in seiner Hand, ihr Ruecken gebogen",
    "kein Analverkehr, kein Kontakt zum Anus"),
  A("doggy_tief", "Doggy tief", "beide", "v", "glied", true,
    ["hinten", "nah", "over_shoulder", "seite", "total"], [],
    "er zieht sie an den Hueften heran und stoesst tief",
    "seine Hueften an ihren, ihre Huefte schwingt, Verbindungsstelle sichtbar",
    "kein Analverkehr, kein Kontakt zum Anus"),
  A("loeffel", "Loeffelchen", "beide", "v", "glied", true,
    ["seite", "oben", "nah", "total"], [],
    "beide liegen seitlich, er dringt von hinten in sie",
    "beide auf der Seite, sein Koerper an ihrem Ruecken, seine Hand auf ihrer Huefte",
    "kein Analverkehr, kein Kontakt zum Anus"),
  A("reiten", "sie reitet", "beide", "v", "glied", true,
    ["pov", "seite", "nah", "total", "oben"], ["vibrator"],
    "sie sitzt auf ihm und bewegt sich auf und ab",
    "sie aufrecht auf ihm, ihre Brueste, seine Haende an ihren Hueften",
    "kein Analverkehr, kein Kontakt zum Anus"),
  A("reiten_rueck", "sie reitet rueckwaerts", "beide", "v", "glied", true,
    ["seite", "pov", "total", "hinten"], [],
    "sie sitzt mit dem Ruecken zu ihm und fuehrt ihn ein",
    "ihr Ruecken zu ihm, ihre Huefte auf ihm, seine Haende an ihrer Taille",
    "kein Analverkehr, kein Kontakt zum Anus"),
  A("stehen_hinten", "stehend von hinten", "beide", "v", "glied", true,
    ["hinten", "over_shoulder", "seite", "total"], [],
    "er steht hinter ihr und dringt im Stand in sie",
    "ihr Ruecken vorgebeugt, seine Haende an ihren Hueften, sein Koerper hinter ihr",
    "kein Analverkehr, kein Kontakt zum Anus"),
  A("stehen_vorn", "stehend von vorn", "beide", "v", "glied", true,
    ["pov", "seite", "total", "nah", "unten"], ["vibrator"],
    "er steht vor ihr und dringt im Stand von vorn in sie",
    "beide aufrecht, ihr Gesicht zu ihm, ein Bein angehoben, seine Haende an ihr",
    "kein Analverkehr, kein Kontakt zum Anus"),
  A("rimmen", "Rimming", "bei_mir", "a", "zunge", false,
    ["rim"], [],
    "sie leckt mit ausgestreckter Zunge direkt seinen Anus",
    "ihr Kopf hinter seinem Po, ihr Gesicht zwischen seinen Pobacken, ihre Zungenspitze sichtbar auf seinem Anus, sein Becken angehoben",
    "Kopf vom Po abgewandt, Zunge am Penis"),
  A("rimmen_hand", "Rimming mit Hand", "bei_mir", "a", "zunge", false,
    ["rim_hand"], [],
    "ihre ausgestreckte Zunge beruehrt direkt seinen Anus, gleichzeitig umfasst ihre Hand sein Glied",
    "ihre Zungenspitze sichtbar auf seinem Anus, ihre Hand um seinen Schaft, ihr Kopf hinter seinem Po, sein Becken angehoben",
    "Kopf vom Po abgewandt, Zunge am Penis"),
  A("blasen", "Blasen", "bei_mir", "keins", "zunge", false,
    ["pov", "nah", "seite", "detail", "oben"], [],
    "sie nimmt ihn in den Mund und arbeitet am Schaft",
    "ihr Mund um seinen Schaft, ihre Augen nach oben, seine Hand an ihrem Kopf",
    "Zaehne am Schaft"),
  A("blasen_tief", "Blasen tief", "bei_mir", "keins", "zunge", false,
    ["pov", "nah", "detail", "seite"], [],
    "sie nimmt ihn bis zum Anschlag in den Mund",
    "ihr Mund bis zum Schaft, ihre Lippen gespannt, sein Koerper angespannt",
    "Zaehne am Schaft"),
  A("blasen_prost", "Blasen mit Finger in seinem Po", "bei_mir", "a", "finger", false,
    ["prost_blasen"], [],
    "sie hat sein Glied im Mund und gleichzeitig einen Finger vollstaendig in seinem Anus",
    "ihr Mund um seinen Schaft, ihre andere Hand hinter seinem Po, ihr Finger vollstaendig in seinem Anus, beide Kontakte gleichzeitig sichtbar",
    "Finger nur am Rand, Mund nicht am Glied"),
  A("handarbeit", "Handarbeit", "bei_mir", "keins", "finger", false,
    ["detail", "nah", "pov", "seite"], [],
    "sie umfasst den Schaft und arbeitet mit der Hand",
    "ihre Hand um seinen Schaft, seine Hueften, ihre Augen auf ihn",
    "Zaehne am Schaft"),
  A("facesitting", "sie sitzt auf seinem Gesicht", "bei_mir", "v", "zunge", false,
    ["unten", "total", "nah", "seite"], [],
    "sie sitzt auf ihm, seine Zunge arbeitet an ihr",
    "ihre Oberschenkel um seinen Kopf, sein Mund an ihr, ihre Haende an seinen Haaren",
    "sie schwebt ueber ihm, kein Koerperkontakt"),
  A("lecken_p", "Lecken", "bei_ihr", "v", "zunge", false,
    ["oben", "nah", "seite", "detail", "total"], [],
    "er leckt mit der Zunge ueber ihre Scham",
    "sein Kopf zwischen ihren Beinen, seine Zunge an ihrer Scham, ihre Haende an seinen Haaren",
    "Zunge am Mund, Zunge nur am Damm"),
  A("lecken_a", "Anilingus an ihr", "bei_ihr", "a", "zunge", false,
    ["rim_ihr"], [],
    "er leckt mit ausgestreckter Zunge direkt ihren Anus",
    "sein Kopf hinter ihrem Po, sein Gesicht zwischen ihren Pobacken, seine Zungenspitze sichtbar auf ihrem Anus, ihr Becken angehoben",
    "Kopf vom Po abgewandt, Zunge an der Scheide"),
  A("fingern", "Fingern", "bei_ihr", "v", "finger", true,
    ["detail", "nah", "seite", "oben", "pov"], ["vibrator"],
    "seine Finger gleiten in sie",
    "seine Hand zwischen ihren Beinen, ihre Hueften angehoben, ihre Hand an seinem Arm",
    "kein Analverkehr, kein Kontakt zum Anus"),
  A("fingern_anal", "Anal fingern", "bei_ihr", "a", "finger", true,
    ["detail", "rim", "nah", "seite"], ["plug"],
    "sein Finger gleitet in ihren Anus",
    "sein Finger komplett in ihrem Anus, ihre Backe gespreizt, ihr Koerper angespannt",
    "Finger nur am Rand"),
  A("anal", "Anal", "bei_ihr", "a", "glied", true,
    ["hinten", "over_shoulder", "nah", "seite", "total", "oben"], ["vibrator"],
    "er dringt von hinten in ihren Anus ein",
    "sein Koerper hinter ihr, ihre Hueften angehoben, Verbindungsstelle sichtbar",
    "kein Kontakt zur Scheide"),
  A("anal_tief", "Anal tief", "bei_ihr", "a", "glied", true,
    ["hinten", "nah", "over_shoulder", "seite"], [],
    "er stoesst tief in ihren Anus",
    "seine Hueften an ihren, ihr Ruecken gebogen, Verbindungsstelle sichtbar",
    "kein Kontakt zur Scheide"),
  A("anal_missio", "Anal im Missionar", "bei_ihr", "a", "glied", true,
    ["pov", "nah", "seite", "oben", "unten", "detail"], ["vibrator"],
    "er liegt zwischen ihren Beinen und dringt in ihren Anus ein",
    "sein Koerper zwischen ihren Beinen, ihre Beine angehoben, Verbindungsstelle sichtbar",
    "kein Kontakt zur Scheide"),
  A("dildo", "Dildo", "bei_ihr", "v", "toy", true,
    ["detail", "nah", "seite", "oben", "pov"], ["plug", "dildo"],
    "er fuehrt den Dildo in sie ein",
    "seine Hand am Dildo, der Dildo komplett in ihr, ihre Hueften angehoben",
    "kein Analverkehr, kein Kontakt zum Anus"),
  A("plug", "Plug", "bei_ihr", "a", "toy", true,
    ["detail", "hinten", "nah", "seite"], ["plug", "dildo"],
    "er schiebt den Plug in ihren Anus",
    "seine Hand am Plug, der Plug komplett in ihrem Anus, ihre Backe gespreizt",
    "kein Kontakt zur Scheide"),
  A("gurt", "Pegging", "bei_mir", "a", "toy", true,
    ["seite", "hinten", "total", "nah", "over_shoulder"], ["strap"],
    "sie dringt mit dem Strap in ihn ein",
    "ihre Hueften mit Gurt, der Strap komplett in seinem Anus, sein Ruecken",
    "kein Kontakt zur Scheide"),
  A("sechzig_neun", "69", "beide", "v", "zunge", false,
    ["pov", "nah", "seite", "oben", "total"], [],
    "beide lecken sich gegenseitig",
    "ihr Mund an seinem Schaft, sein Mund an ihrer Scham, ihre Koerper uebereinander",
    "Zunge am Mund"),
  A("spanking", "Spanking", "beide", "keins", "hand", false,
    ["pov", "nah", "seite", "total", "hinten"], [],
    "er schlaegt ihr mit der Hand auf den Po",
    "seine Hand auf ihrem Po, rote Stelle, ihr Koerper vorgebeugt",
    "keine rote Stelle"),
  A("wuergen", "Wuergen", "beide", "keins", "hand", false,
    ["pov", "nah", "seite", "total", "oben"], [],
    "seine Hand liegt an ihrem Hals",
    "seine Hand an ihrem Hals, ihr Kopf leicht zurueck",
    "Wuergezeichen, blaue Flecken"),
  A("augenbinde", "Augenbinde", "beide", "keins", "selbst", false,
    ["pov", "nah", "seite", "total", "oben"], [],
    "sie traegt eine Augenbinde",
    "eine schwarze Augenbinde ueber ihren Augen",
    "Augen sichtbar"),
  A("knebel", "Knebel", "beide", "keins", "selbst", false,
    ["pov", "nah", "seite", "total", "oben"], [],
    "sie traegt einen Knebel im Mund",
    "ein Knebel zwischen ihren Lippen",
    "Mund frei"),
  A("halsband", "Halsband und Leine", "beide", "keins", "selbst", false,
    ["pov", "nah", "seite", "total", "oben"], [],
    "sie traegt ein Halsband, er haelt die Leine",
    "ein Halsband um ihren Hals, die Leine in seiner Hand",
    "kein Halsband"),
  A("handschellen", "Handschellen", "beide", "keins", "selbst", false,
    ["pov", "nah", "seite", "total", "oben"], [],
    "ihre Haende sind mit Handschellen gefesselt",
    "Handschellen um ihre Handgelenke",
    "Haende frei"),
  A("doppelpenetration", "Doppelpenetration", "bei_ihr", "v", "toy", true,
    ["detail", "nah", "seite", "oben", "pov"], ["plug", "dildo"],
    "er dringt in sie ein, waehrend ein Toy in ihrem Anus sitzt",
    "sein Glied in ihrer Scheide, das Toy komplett in ihrem Anus",
    "kein Kontakt zum Mund"),
  A("femdom", "Femdom", "bei_mir", "keins", "selbst", false,
    ["pov", "nah", "seite", "total", "oben"], [],
    "sie dominiert ihn, er liegt unter ihr",
    "sie ueber ihm, seine Haende gefesselt, ihr Blick auf ihn",
    "er dominiert"),
  A("oel_massage", "Oel-Massage", "beide", "keins", "hand", false,
    ["pov", "nah", "seite", "total", "oben"], [],
    "seine Haende massieren ihren Koerper mit Oel",
    "Oel auf ihrer Haut, seine Haende auf ihrem Ruecken",
    "kein Oel"),
  A("rollenspiel", "Rollenspiel", "beide", "keins", "selbst", false,
    ["pov", "nah", "seite", "total", "oben"], [],
    "Rollenspiel: sie in Uniform, er in Anzug",
    "ihre Uniform, sein Anzug",
    "keine Uniform"),
  A("oeffentlich", "Oeffentlichkeit", "beide", "keins", "selbst", false,
    ["pov", "nah", "seite", "total", "oben"], [],
    "die Szene spielt an einem oeffentlichen Ort",
    "oeffentlicher Ort, Passanten in der Ferne",
    "keine Passanten"),
  A("masturbieren", "Selbstbefriedigung", "allein", "v", "finger", false,
    ["allein", "allein_seite", "oben", "detail", "nah"], ["vibrator", "dildo", "kette"],
    "sie streichelt sich mit den Fingern zwischen den Beinen",
    "ihre Hand zwischen ihren Beinen, ihre Finger an der Klitoris, ihre Beine geoeffnet",
    "kein Mann im Bild"),
  A("masturbieren_sitz", "Selbstbefriedigung, sitzend", "allein", "v", "finger", false,
    ["allein", "allein_seite", "nah", "spiegel", "total"], ["vibrator", "dildo", "kette"],
    "sie sitzt und streichelt sich mit den Fingern",
    "ihre Hand zwischen ihren Beinen, ihre Finger an der Klitoris, ihre Schenkel geoeffnet",
    "kein Mann im Bild"),
  A("masturbieren_stehen", "Selbstbefriedigung, stehend", "allein", "v", "finger", false,
    ["allein", "allein_seite", "spiegel", "total"], ["vibrator", "dildo"],
    "sie steht und streichelt sich mit der Hand",
    "ihre Hand zwischen ihren Beinen, ihre Finger an der Klitoris, ein Bein angehoben",
    "kein Mann im Bild"),
  A("vibrator_klit", "Vibrator an der Klitoris", "allein", "v", "toy", false,
    ["allein", "allein_seite", "detail", "nah", "oben"], ["vibrator"],
    "sie haelt den Vibrator an ihre Klitoris",
    "der Vibrator an ihrer Klitoris, ihre Hand am Griff, ihre Beine geoeffnet",
    "kein Mann im Bild"),
  A("dildo_allein", "Dildo einfuehren", "allein", "v", "toy", true,
    ["allein", "allein_seite", "detail", "nah", "oben"], ["dildo", "plug"],
    "sie fuehrt sich den Dildo ein",
    "ihre Hand am Dildo, der Dildo komplett in ihr, ihre Hueften angehoben",
    "kein Mann im Bild"),
  A("finger_anal_allein", "Anal fingern", "allein", "a", "finger", true,
    ["allein", "allein_seite", "detail", "nah"], ["plug", "dildo"],
    "sie fuehrt sich einen Finger in den Anus",
    "ihre Hand zwischen ihren Backen, ihr Finger komplett in ihrem Anus, ihre Hueften angehoben",
    "kein Mann im Bild"),
  A("kette_allein", "Liebeskugeln", "allein", "v", "toy", true,
    ["allein", "allein_seite", "detail", "nah"], ["kette"],
    "sie traegt die Liebeskugeln in sich",
    "die Kette zwischen ihren Beinen, ihre Hand am Zugband, ihre Schenkel geoeffnet",
    "kein Mann im Bild"),
  A("liegen_spreizen", "liegen, Beine offen", "allein", "v", "selbst", false,
    ["allein", "allein_seite", "oben", "detail", "nah"], ["vibrator", "dildo"],
    "sie liegt mit geoeffneten Beinen da",
    "sie auf dem Ruecken, Beine geoeffnet, ihre Scham sichtbar",
    "kein Mann im Bild"),
  A("sitzen_spreizen", "sitzen, Beine offen", "allein", "v", "selbst", false,
    ["allein", "allein_seite", "nah", "spiegel", "total"], ["vibrator"],
    "sie sitzt breitbeinig und lehnt sich zurueck",
    "sie sitzend, Beine geoeffnet, ihre Scham sichtbar",
    "kein Mann im Bild"),
  A("stehen_spiegel", "stehen", "allein", "keins", "selbst", false,
    ["allein", "allein_seite", "spiegel", "total"], [],
    "sie steht aufrecht, das Gewicht auf einem Bein, die Arme locker",
    "sie aufrecht, ihr Koerper ganz im Bild",
    "kein Mann im Bild"),
  A("knien_toy", "knien mit Toy", "allein", "v", "toy", true,
    ["allein", "allein_seite", "detail", "nah"], ["dildo", "plug"],
    "sie kniet und fuehrt das Toy ein",
    "sie kniend, das Toy komplett in ihr, ihre Hueften angehoben",
    "kein Mann im Bild"),
  A("liegen_toy", "liegen mit Toy", "allein", "v", "toy", true,
    ["allein", "allein_seite", "detail", "oben", "nah"], ["dildo", "plug", "vibrator"],
    "sie liegt und arbeitet mit dem Toy",
    "sie auf dem Ruecken, das Toy komplett in ihr, ihre Beine geoeffnet",
    "kein Mann im Bild"),
  A("buecken", "sie beugt sich vor", "allein", "v", "selbst", false,
    ["allein_seite", "hinten", "detail", "nah", "allein"], ["vibrator", "dildo"],
    "sie beugt sich vor und zeigt ihren Po",
    "sie vorgebeugt, ihr Po zur Kamera, ihre Beine leicht gespreizt",
    "kein Mann im Bild"),
  A("knie_spreizen", "sie kniet, Beine offen", "allein", "v", "selbst", false,
    ["allein", "allein_seite", "nah", "detail", "oben"], ["vibrator", "dildo"],
    "sie kniet mit gespreizten Beinen",
    "sie kniend, Schenkel geoeffnet, ihre Scham sichtbar",
    "kein Mann im Bild"),
  A("oel_allein", "sie oelt sich ein", "allein", "keins", "hand", false,
    ["allein", "allein_seite", "nah", "total", "oben"], [],
    "sie oelt ihren Koerper ein",
    "Oel auf ihrer Haut, glaenzend, ihre Haende auf ihrer Brust",
    "kein Mann im Bild"),
  A("duschen", "sie unter der Dusche", "allein", "keins", "selbst", false,
    ["allein", "allein_seite", "nah", "total", "detail"], [],
    "sie steht unter der Dusche, Wasser laeuft ueber sie",
    "Wasser laeuft ueber ihren Koerper, ihre Haare nass, Dampf",
    "kein Mann im Bild"),
  A("arch", "sie liegt, Ruecken durchgedrueckt", "allein", "v", "selbst", false,
    ["allein", "allein_seite", "oben", "detail", "nah"], ["vibrator", "dildo"],
    "sie liegt auf dem Ruecken und draengt ihr Becken nach oben",
    "ihr Ruecken gebogen, ihr Becken angehoben, ihre Beine geoeffnet",
    "kein Mann im Bild"),
  A("fremd_ficken", "Mit einem anderen Mann", "andere", "v", "glied", true,
    ["pov", "seite", "nah", "total", "oben", "dritter", "unten"], ["vibrator"],
    "ein anderer Mann dringt in sie ein",
    "der andere Mann zwischen ihren Beinen, ihr Koerper, die Verbindungsstelle sichtbar",
    "kein Analverkehr, kein Kontakt zum Anus"),
  A("fremd_anal", "Anal mit einem anderen Mann", "andere", "a", "glied", true,
    ["hinten", "over_shoulder", "nah", "seite", "total", "oben"], ["vibrator"],
    "ein anderer Mann dringt in ihren Anus ein",
    "der andere Mann hinter ihr, ihre Hueften angehoben, Verbindungsstelle sichtbar",
    "kein Kontakt zur Scheide"),
  A("fremd_blasen", "Sie blaest einen anderen", "andere", "keins", "zunge", false,
    ["pov", "nah", "seite", "detail", "oben"], [],
    "sie nimmt einen anderen Mann in den Mund",
    "ihr Mund um seinen Schaft, ihre Augen nach oben, seine Hand an ihrem Kopf",
    "Zaehne am Schaft"),
  A("fremd_lecken", "Ein anderer leckt sie", "andere", "v", "zunge", false,
    ["oben", "nah", "seite", "detail", "total"], [],
    "ein anderer Mann leckt sie",
    "sein Kopf zwischen ihren Beinen, seine Zunge an ihrer Scham, ihre Haende an seinen Haaren",
    "Zunge am Mund, Zunge nur am Damm"),
  A("zwei_maenner", "Mit zwei Maennern", "andere", "v", "glied", true,
    ["pov", "seite", "nah", "total", "oben", "dritter"], ["vibrator"],
    "zwei Maenner sind bei ihr, einer in ihr, der andere an ihrem Mund",
    "zwei Maenner um sie, einer zwischen ihren Beinen, der andere an ihrem Kopf",
    "kein Analverkehr, kein Kontakt zum Anus"),
  A("handarbeit_zwei", "Handarbeit mit zwei Maennern", "andere", "keins", "glied", false,
    ["pov", "nah", "dritter", "oben", "seite"], [],
    "sie liegt auf dem Ruecken und umfasst mit einer Hand das Glied des einen Mannes, das Glied des anderen liegt an ihrer Wange",
    "sie auf dem Ruecken, ihre Hand um einen Schaft, der andere Schaft an ihrer Wange, beide Maenner stehen neben ihr",
    "Zaehne am Schaft, Glied im Mund"),
  A("spitroast", "Spitroast", "andere", "v", "glied", true,
    ["seite", "nah", "total", "oben", "pov"], ["vibrator"],
    "ein Mann in ihr, ein anderer an ihrem Mund",
    "ein Mann hinter ihr, ein Mann vor ihr, ihr Koerper zwischen beiden",
    "kein Analverkehr, kein Kontakt zum Anus"),
  A("gangbang", "Gangbang", "andere", "v", "glied", true,
    ["total", "seite", "nah", "oben", "dritter"], ["vibrator"],
    "mehrere Maenner sind um sie",
    "mehrere Maenner um sie, ihre Haende an zwei Schwaenzen, einer in ihr",
    "kein Analverkehr, kein Kontakt zum Anus"),
  A("cuckold", "Er schaut zu", "andere", "v", "glied", true,
    ["total", "seite", "nah", "dritter", "oben"], ["vibrator"],
    "ein anderer Mann ist in ihr, er schaut zu",
    "ein anderer Mann in ihr, er sitzt daneben und schaut zu",
    "kein Analverkehr, kein Kontakt zum Anus"),
];
const AKT_MAP = new Map(AKTE.map((a) => [a.id, a]));

export const GUT = Object.fromEntries(AKTE.map((a) => [a.id, a.gut]));
export const REQ = Object.fromEntries(AKTE.map((a) => [a.id, a.loch === "a" ? ["anker"] : []]));
export const VORRANG = Object.fromEntries(AKTE.map((a) => [a.id, a.gut]));

export function aktPasst(akt, spielart) {
  const rec = AKT_MAP.get(txt(akt));
  if (!rec) return false;
  const s = txt(spielart);
  if (s === "beide") return rec.spielart === "beide" || rec.spielart === "bei_mir" || rec.spielart === "bei_ihr";
  if (s === "allein") return rec.spielart === "allein";
  if (s === "andere") return rec.spielart === "andere";
  return rec.spielart === s;
}

export const werPasstAkt = aktPasst;

export function akteFuerSpielart(spielart) {
  return liste(AKTE.filter((a) => aktPasst(a.id, spielart)));
}

/* ---------------------------------------------------------------- Lagen */

export const SIE_LAGEN = [
  { id: "ruecken", label: "auf dem Ruecken" },
  { id: "ruecken_beine_hoch", label: "auf dem Ruecken, Beine hoch" },
  { id: "ruecken_beine_brust", label: "auf dem Ruecken, Beine auf seiner Brust" },
  { id: "ruecken_ein_bein_hoch", label: "auf dem Ruecken, ein Bein hoch" },
  { id: "ruecken_arme_hoch", label: "auf dem Ruecken, Arme ueber Kopf gefesselt" },
  { id: "ruecken_gespreizt", label: "auf dem Ruecken, Arme und Beine gespreizt gefesselt" },
  { id: "bauch", label: "auf dem Bauch" },
  { id: "bauch_gefesselt", label: "auf dem Bauch, Haende und Fuesse gefesselt" },
  { id: "vierfuessler", label: "auf Haenden und Knien" },
  { id: "knie", label: "kniend" },
  { id: "knie_haende_hinten", label: "kniend, Haende hinter dem Ruecken gefesselt" },
  { id: "hinter_ihm_kniend", label: "hinter ihm kniend" },
  { id: "vor_ihm_kniend", label: "vor ihm kniend" },
  { id: "neben_ihm_sitzend", label: "neben ihm sitzend" },
  { id: "sitzen_kante", label: "auf einer Kante sitzend" },
  { id: "sitzen", label: "sitzend" },
  { id: "sitzen_auf_schoss", label: "auf seinem Schoss sitzend" },
  { id: "stehen", label: "stehend" },
  { id: "stehen_vorgebeugt", label: "vorgebeugt stehend" },
  { id: "stehen_arme_hinten", label: "stehend, Arme nach hinten hoch gefesselt" },
  { id: "stehen_wand_arme_hoch", label: "an der Wand, Arme ueber Kopf gefesselt" },
  { id: "reiten", label: "ueber ihm reitend" },
  { id: "reiten_rueck", label: "mit dem Ruecken zu ihm reitend" },
  { id: "seitlich", label: "auf der Seite liegend" },
  { id: "ueber_gesicht", label: "ueber seinem Gesicht hockend" },
  { id: "ueber_ihm_verkehrt", label: "verkehrt herum ueber ihm" },
];

export const ER_LAGEN = [
  { id: "zwischen_beinen", label: "zwischen ihren Beinen" },
  { id: "hinter_kniend", label: "hinter ihr kniend" },
  { id: "hinter_stehend", label: "hinter ihr stehend" },
  { id: "unter", label: "unter ihr liegend" },
  { id: "ueber_ihr", label: "ueber ihr" },
  { id: "vor_stehend", label: "vor ihr stehend" },
  { id: "sitzen", label: "sitzend" },
  { id: "hinter_liegend", label: "hinter ihr liegend" },
  { id: "seitlich_gegenueber", label: "seitlich vor ihr" },
  { id: "knie", label: "vor ihr kniend" },
  { id: "vierfuessler", label: "auf Haenden und Knien" },
  { id: "bauch", label: "auf dem Bauch liegend" },
  { id: "bauch_becken_hoch", label: "auf dem Bauch, Becken angehoben" },
  { id: "ruecken", label: "auf dem Ruecken liegend" },
];

export function lageLabel(lagen, id) {
  return (lagen ?? []).find((l) => l.id === txt(id))?.label ?? txt(id);
}

export function lageText(h) {
  if (!h) return "";
  if (h.id === "rimmen") {
    return "sie kniet hinter ihm, er auf Haenden und Knien mit gespreizten Knien und angehobenem Becken, sein Po zu ihr";
  }
  if (h.id === "rimmen_bauch") {
    return "sie kniet hinter ihm, er auf dem Bauch mit gespreizten Beinen und durch ein Kissen angehobenem Becken, sein Po zu ihr";
  }
  if (h.id === "anilingus") {
    return "sie auf Haenden und Knien mit gespreizten Knien und angehobenem Becken, er kniet hinter ihr, sein Gesicht an ihrem Po";
  }
  const s = lageLabel(SIE_LAGEN, h.sie);
  if (!h.er) return `sie ${s}, allein`;
  return `sie ${s}, er ${lageLabel(ER_LAGEN, h.er)}`;
}

/* -------------------------------------------------------------- Haltungen */

const H = (id, label, spielart, sie, er, orte, cams, akt) => ({
  id, label, spielart, sie, er, orte, cams, akt,
  toString() { return this.id; },
});

const CAMS_WIR = ["pov", "total", "nah", "dritter", "seite", "oben", "over_shoulder", "hinten", "unten", "detail"];
const CAMS_ORAL = ["pov", "nah", "detail", "seite", "unten", "total", "oben", "prost_blasen"];
const CAMS_RIM = ["rim", "rim_hand", "rim_ihr", "rim_blasen", "pov", "nah", "seite", "oben", "detail"];
const CAMS_ALLEIN = ["allein", "allein_seite", "oben", "detail", "spiegel", "total", "nah"];

export const HALTUNGEN = [
  H("missio", "Missionar", "beide", "ruecken", "zwischen_beinen", ALLE_ORTE, CAMS_WIR, ["ficken", "ficken_langsam", "ficken_tief", "halten_still", "spanking", "wuergen", "augenbinde", "knebel", "halsband", "oel_massage", "rollenspiel", "oeffentlich"]),
  H("missio_beine_hoch", "Missionar, Beine hoch", "beide", "ruecken_beine_hoch", "zwischen_beinen", ALLE_ORTE, CAMS_WIR, ["ficken", "ficken_tief", "halten_still"]),
  H("doggy", "Doggy", "beide", "vierfuessler", "hinter_kniend", ALLE_ORTE, CAMS_WIR, ["doggy", "doggy_haare", "doggy_tief", "spanking", "wuergen", "augenbinde", "knebel", "halsband", "rollenspiel", "oeffentlich"]),
  H("doggy_stehend", "Doggy im Stand", "beide", "stehen_vorgebeugt", "hinter_stehend", OHNE_AUTO, CAMS_WIR, ["doggy", "doggy_tief", "stehen_hinten"]),
  H("loeffel", "Loeffelchen", "beide", "seitlich", "hinter_liegend", ALLE_ORTE, CAMS_WIR, ["loeffel", "halten_still", "oel_massage"]),
  H("reiten", "sie reitet", "beide", "reiten", "unter", ALLE_ORTE, CAMS_WIR, ["reiten", "halten_still", "wuergen", "femdom", "rollenspiel"]),
  H("reiten_rueck", "sie reitet rueckwaerts", "beide", "reiten_rueck", "unter", ALLE_ORTE, CAMS_WIR, ["reiten_rueck"]),
  H("stehen_vorn", "stehend von vorn", "beide", "stehen", "vor_stehend", OHNE_AUTO, CAMS_WIR, ["stehen_vorn", "ficken_langsam", "oeffentlich"]),
  H("rimmen", "Rimming", "bei_mir", "hinter_ihm_kniend", "vierfuessler", ALLE_ORTE, CAMS_RIM, ["rimmen", "rimmen_hand"]),
  H("rimmen_bauch", "Rimming, er auf dem Bauch", "bei_mir", "hinter_ihm_kniend", "bauch_becken_hoch", ALLE_ORTE, CAMS_RIM, ["rimmen", "rimmen_hand"]),
  H("blasen", "Blasen", "bei_mir", "vor_ihm_kniend", "stehen", ALLE_ORTE, CAMS_ORAL, ["blasen", "blasen_tief", "blasen_prost", "rollenspiel", "oeffentlich"]),
  H("blasen_sitz", "Blasen, er sitzt", "bei_mir", "vor_ihm_kniend", "sitzen", ALLE_ORTE, CAMS_ORAL, ["blasen", "blasen_tief", "blasen_prost"]),
  H("handarbeit", "Handarbeit", "bei_mir", "neben_ihm_sitzend", "sitzen", ALLE_ORTE, CAMS_ORAL, ["handarbeit"]),
  H("facesitting", "sie sitzt auf seinem Gesicht", "bei_mir", "ueber_gesicht", "ruecken", ALLE_ORTE, CAMS_ORAL, ["facesitting", "femdom"]),
  H("gurt", "Pegging", "bei_mir", "hinter_ihm_kniend", "vierfuessler", ALLE_ORTE, CAMS_WIR, ["gurt"]),
  H("lecken", "Lecken", "bei_ihr", "ruecken", "zwischen_beinen", ALLE_ORTE, CAMS_ORAL, ["lecken_p", "oeffentlich"]),
  H("lecken_knie", "Lecken, sie auf der Kante", "bei_ihr", "sitzen_kante", "knie", ALLE_ORTE, CAMS_ORAL, ["lecken_p"]),
  H("anilingus", "Anilingus an ihr", "bei_ihr", "vierfuessler", "hinter_kniend", ALLE_ORTE, CAMS_RIM, ["lecken_a"]),
  H("fingern", "Fingern", "bei_ihr", "ruecken", "zwischen_beinen", ALLE_ORTE, CAMS_ORAL, ["fingern", "fingern_anal"]),
  H("anal_doggy", "Anal von hinten", "bei_ihr", "vierfuessler", "hinter_kniend", ALLE_ORTE, CAMS_WIR, ["anal", "anal_tief", "doppelpenetration"]),
  H("anal_missio", "Anal im Missionar", "bei_ihr", "ruecken", "zwischen_beinen", ALLE_ORTE, CAMS_WIR, ["anal_missio", "doppelpenetration"]),
  H("toy", "Toy-Einsatz", "bei_ihr", "ruecken", "zwischen_beinen", ALLE_ORTE, CAMS_ORAL, ["dildo", "plug", "doppelpenetration"]),
  H("sechzig_neun", "69", "beide", "ueber_ihm_verkehrt", "ruecken", ALLE_ORTE, CAMS_ORAL, ["sechzig_neun", "oel_massage"]),
  H("prone_bone", "Prone Bone", "beide", "bauch", "ueber_ihr", ALLE_ORTE, CAMS_WIR, ["doggy", "doggy_tief", "anal", "anal_tief", "spanking", "wuergen", "oel_massage"]),
  H("anvil", "Anvil", "beide", "ruecken_beine_hoch", "zwischen_beinen", ALLE_ORTE, CAMS_WIR, ["ficken", "ficken_tief", "anal_missio"]),
  H("butterfly", "Butterfly", "beide", "ruecken_beine_brust", "zwischen_beinen", ALLE_ORTE, CAMS_WIR, ["ficken", "ficken_tief"]),
  H("lotus", "Lotus", "beide", "sitzen_auf_schoss", "sitzen", ALLE_ORTE, CAMS_WIR, ["reiten", "halten_still"]),
  H("leg_up", "Leg Up", "beide", "ruecken_ein_bein_hoch", "zwischen_beinen", ALLE_ORTE, CAMS_WIR, ["ficken", "ficken_tief", "anal_missio"]),
  H("mating_press", "Mating Press", "beide", "ruecken_beine_hoch", "ueber_ihr", ALLE_ORTE, CAMS_WIR, ["ficken", "ficken_tief"]),
  H("schere", "Schere", "beide", "seitlich", "seitlich_gegenueber", ALLE_ORTE, CAMS_WIR, ["ficken", "halten_still"]),
  H("fesseln_arme_hoch", "Fesseln: Arme ueber Kopf", "beide", "ruecken_arme_hoch", "zwischen_beinen", ALLE_ORTE, CAMS_WIR, ["ficken", "ficken_tief", "anal_missio", "lecken_p", "fingern", "spanking", "augenbinde", "knebel", "handschellen"]),
  H("strappado", "Fesseln: Strappado", "beide", "stehen_arme_hinten", "hinter_stehend", OHNE_AUTO, CAMS_WIR, ["doggy", "stehen_hinten", "halsband", "handschellen"]),
  H("haende_hinten", "Fesseln: Haende hinter dem Ruecken", "beide", "knie_haende_hinten", "vor_stehend", ALLE_ORTE, CAMS_ORAL, ["blasen", "blasen_tief", "halsband", "handschellen", "femdom"]),
  H("x_form", "Fesseln: gespreizt am Bett", "beide", "ruecken_gespreizt", "zwischen_beinen", ALLE_ORTE, CAMS_WIR, ["ficken", "ficken_tief", "lecken_p", "fingern", "spanking", "augenbinde", "knebel", "handschellen"]),
  H("wand_fessel", "Fesseln: an der Wand", "beide", "stehen_wand_arme_hoch", "vor_stehend", OHNE_AUTO, CAMS_WIR, ["ficken", "stehen_vorn", "halsband", "handschellen"]),
  H("hogties", "Fesseln: auf dem Bauch", "beide", "bauch_gefesselt", "hinter_kniend", ALLE_ORTE, CAMS_WIR, ["doggy", "anal", "anal_tief", "spanking"]),
  H("allein_liegen", "liegen", "allein", "ruecken", null, ALLE_ORTE, CAMS_ALLEIN, ["masturbieren", "vibrator_klit", "dildo_allein", "liegen_spreizen", "liegen_toy", "arch", "oel_allein"]),
  H("allein_sitzen", "sitzen", "allein", "sitzen", null, ALLE_ORTE, CAMS_ALLEIN, ["masturbieren_sitz", "vibrator_klit", "sitzen_spreizen", "knie_spreizen"]),
  H("allein_stehen", "stehen", "allein", "stehen", null, OHNE_AUTO, CAMS_ALLEIN, ["masturbieren_stehen", "stehen_spiegel", "oel_allein", "duschen"]),
  H("allein_knien", "knien", "allein", "knie", null, ALLE_ORTE, CAMS_ALLEIN, ["masturbieren", "knien_toy", "finger_anal_allein", "kette_allein", "knie_spreizen"]),
  H("allein_buecken", "vorgebeugt", "allein", "stehen_vorgebeugt", null, ALLE_ORTE, CAMS_ALLEIN, ["buecken", "oel_allein"]),
  H("fremd_missio", "Mit einem anderen Mann, Missionar", "andere", "ruecken", "zwischen_beinen", ALLE_ORTE, CAMS_WIR, ["fremd_ficken", "fremd_anal", "fremd_lecken"]),
  H("fremd_doggy", "Mit einem anderen Mann, Doggy", "andere", "vierfuessler", "hinter_kniend", ALLE_ORTE, CAMS_WIR, ["fremd_ficken", "fremd_anal"]),
  H("fremd_reiten", "Mit einem anderen Mann, sie reitet", "andere", "reiten", "unter", ALLE_ORTE, CAMS_WIR, ["fremd_ficken"]),
  H("fremd_blasen", "Sie blaest einen anderen", "andere", "vor_ihm_kniend", "stehen", ALLE_ORTE, CAMS_ORAL, ["fremd_blasen"]),
  H("spitroast", "Spitroast", "andere", "vierfuessler", "hinter_kniend", ALLE_ORTE, CAMS_WIR, ["spitroast", "zwei_maenner"]),
  H("zwei_maenner", "Mit zwei Maennern", "andere", "ruecken", "zwischen_beinen", ALLE_ORTE, CAMS_WIR, ["zwei_maenner", "gangbang"]),
  H("handarbeit_zwei", "Zwei Maenner, Hand und Gesicht", "andere", "ruecken", "seitlich_gegenueber", ALLE_ORTE, ["pov", "nah", "dritter", "oben", "seite"], ["handarbeit_zwei"]),
  H("gangbang", "Gangbang", "andere", "vierfuessler", "hinter_kniend", ALLE_ORTE, CAMS_WIR, ["gangbang"]),
  H("cuckold", "Er schaut zu", "andere", "ruecken", "zwischen_beinen", ALLE_ORTE, CAMS_WIR, ["cuckold"]),
];

const H_MAP = new Map(HALTUNGEN.map((h) => [h.id, h]));

export function haltungVon(haltung) {
  return H_MAP.get(txt(haltung)) ?? null;
}

export function positionenFuer(ort, spielart) {
  const o = txt(ort);
  const g = gruppenFuer(spielart);
  if (!o || !g.length) return liste([]);
  return liste(HALTUNGEN.filter((h) => h.orte.includes(o) && g.includes(h.spielart)));
}

export function haltungenFuer(ort, akt) {
  const o = txt(ort);
  const a = txt(akt);
  return liste(HALTUNGEN.filter((h) => (!o || h.orte.includes(o)) && (!a || h.akt.includes(a))));
}

export function orteFuerPosition(haltung) {
  return liste((haltungVon(haltung)?.orte ?? []).map((id) => ORT_MAP.get(id)).filter(Boolean));
}

export function akteFuerPosition(haltung, spielart) {
  const h = haltungVon(haltung);
  if (!h) return liste([]);
  return liste(h.akt.map((id) => AKT_MAP.get(id)).filter(Boolean).filter((a) => aktPasst(a.id, spielart)));
}

/* --------------------------------------------------- Auswahl Frau / Mann */

export function sieLagenFuer(ort, spielart) {
  const ids = [...new Set(positionenFuer(ort, spielart).map((h) => h.sie))];
  return liste(SIE_LAGEN.filter((l) => ids.includes(l.id)));
}

export function erLagenFuer(ort, spielart, sie) {
  const s = txt(sie);
  const ids = [...new Set(positionenFuer(ort, spielart).filter((h) => !s || h.sie === s).map((h) => h.er).filter(Boolean))];
  return liste(ER_LAGEN.filter((l) => ids.includes(l.id)));
}

export function haltungenFuerLagen(ort, spielart, sie, er) {
  const s = txt(sie);
  const e = txt(er);
  return liste(positionenFuer(ort, spielart).filter((h) => (!s || h.sie === s) && (!e || h.er === e)));
}

/* --------------------------------------------------------------- Gesicht */

export const GESICHT_WAHL = [
  { id: "sichtbar", label: "sichtbar" },
  { id: "verdeckt", label: "nicht sichtbar" },
  { id: "aus", label: "ausserhalb" },
];

const GESICHT_CAM = {
  pov: { sie: true, er: false },
  total: { sie: true, er: true },
  nah: { sie: true, er: true },
  dritter: { sie: true, er: true },
  hinten: { sie: false, er: false },
  seite: { sie: true, er: true },
  oben: { sie: true, er: true },
  unten: { sie: true, er: false },
  rim: { sie: true, er: false },
  rim_hand: { sie: true, er: false },
  rim_ihr: { sie: false, er: true },
  rim_blasen: { sie: true, er: false },
  prost: { sie: true, er: false },
  prost_blasen: { sie: true, er: false },
  allein: { sie: true, er: false },
  allein_seite: { sie: true, er: false },
  spiegel: { sie: true, er: true },
  detail: { sie: false, er: false },
  over_shoulder: { sie: false, er: false },
};

export function gesichtErlaubt(cam, wer) {
  const c = GESICHT_CAM[txt(cam)];
  if (!c) return true;
  return wer === "er" ? c.er : c.sie;
}

export function gesichtOptionen(wahl, wer) {
  const w = wahl ?? {};
  if (wer === "er" && allein(w)) return liste([GESICHT_WAHL[2]]);
  const kopfPflicht = wer === "er" ? ER_KOPF_AKTE.has(txt(w.akt)) : SIE_KOPF_AKTE.has(txt(w.akt));
  const erlaubt = gesichtErlaubt(camId(w), wer);
  return liste(GESICHT_WAHL.filter((g) => {
    if (g.id === "sichtbar" && !erlaubt) return false;
    if (g.id === "aus" && kopfPflicht) return false;
    return true;
  }));
}

export function gesichtLage(wahl) {
  const w = wahl ?? {};
  const s = txt(w.gesichtSie) || txt(w.kopf) || "verdeckt";
  const teile = [s === "sichtbar" ? "ihr Gesicht sichtbar" : s === "aus" ? "ihr Kopf ausserhalb" : "ihr Gesicht verdeckt"];
  if (!allein(w)) {
    const e = txt(w.gesichtEr) || "verdeckt";
    teile.push(e === "sichtbar" ? "sein Gesicht sichtbar" : e === "aus" ? "sein Kopf ausserhalb" : "sein Gesicht verdeckt");
  }
  return teile.join(" · ");
}

/* ---------------------------------------------------------------- Kameras */
export function kamerasFuer(akt, ort, haltung, kopf, quelle, alleinWahl) {
  const h = haltungVon(haltung);
  const a = AKT_MAP.get(txt(akt));
  if (!h || !a) return liste([]);
  let cams = a.gut.filter((id) => h.cams.includes(id));
  if (alleinWahl) {
    cams = cams.filter((id) => ALLEIN_KAMERA[id]);
    cams = cams.filter((id) => zeigbar(id, "allein"));
  } else {
    cams = cams.filter((id) => !ALLEIN_KAMERA[id]);
    if (a.loch && a.loch !== "keins") cams = cams.filter((id) => zeigbar(id, a.loch));
  }
  if (kopf === "aus") cams = cams.filter((id) => id !== "pov");
  return liste(cams.map((id) => CAM_MAP.get(id)).filter(Boolean));
}

export function kamerasSortiert(kameras, haltung) {
  const h = haltungVon(haltung);
  const rang = h ? h.cams : [];
  return liste([...(kameras ?? [])].sort((a, b) => rang.indexOf(a.id) - rang.indexOf(b.id)));
}

/* ----------------------------------------------------------------- Toys */

export const TOYS = [
  { id: "vibrator", label: "Vibrator" },
  { id: "plug", label: "Plug" },
  { id: "dildo", label: "Dildo" },
  { id: "kette", label: "Liebeskugeln" },
  { id: "strap", label: "Strap" },
];

export function toysFuer(loch, akt) {
  const a = AKT_MAP.get(txt(akt));
  if (!a || !a.toys.length) return liste([]);
  return liste(
    a.toys
      .map((id) => TOYS.find((t) => t.id === id))
      .filter(Boolean)
      .filter((t) => !(t.id === "vibrator" && txt(loch) === "a"))
      .filter((t) => !(t.id === "strap" && txt(akt) !== "gurt")),
  );
}

export function tiefenFuer(akt, toy) {
  const a = AKT_MAP.get(txt(akt));
  if (!a || !a.tiefe) return liste([]);
  const t = txt(toy);
  if (t === "strap") return liste([{ id: "mittel", label: "mittel" }, { id: "tief", label: "tief" }]);
  if (t === "plug" || t === "dildo") {
    return liste([{ id: "flach", label: "flach" }, { id: "mittel", label: "mittel" }, { id: "tief", label: "tief" }]);
  }
  return liste([{ id: "flach", label: "flach" }, { id: "mittel", label: "mittel" }, { id: "tief", label: "tief" }]);
}

/* ------------------------------------------------------------ Feinschliff */

export const AUSDRUCK = [
  { id: "ruhig", label: "ruhig" },
  { id: "erregt", label: "erregt" },
  { id: "konzentriert", label: "konzentriert" },
  { id: "selig", label: "selig" },
  { id: "lustvoll", label: "lustvoll" },
  { id: "vertraeumt", label: "vertraeumt" },
  { id: "ueberrascht", label: "ueberrascht" },
  { id: "ernst", label: "ernst" },
  { id: "orgasmus", label: "Orgasmus" },
  { id: "mund_offen", label: "Mund offen" },
  { id: "blick_gesenkt", label: "Blick gesenkt" },
  { id: "augen_zu", label: "Augen zu" },
  { id: "biss_lippe", label: "Lippe gebissen" },
  { id: "lachen", label: "Laecheln" },
];

const AUSDRUCK_TEXT = {
  ruhig: "Blick gesenkt, Mund geschlossen",
  erregt: "Mund leicht offen, Wangen gerötet",
  konzentriert: "Brauen leicht gezogen, Lippen gepresst",
  selig: "Augen halb geschlossen, entspannte Zuege",
  lustvoll: "Lippen offen, Blick direkt in die Kamera",
  vertraeumt: "Blick ins Leere, leichtes Laecheln",
  ueberrascht: "Augen weit, Mund offen",
  ernst: "Blick fest, Kiefer angespannt",
  orgasmus: "Gesicht verzerrt im Hoehepunkt, Mund weit offen, Augen geschlossen",
  mund_offen: "Mund offen, Lippen feucht",
  blick_gesenkt: "Blick nach unten, Wimpern gesenkt",
  augen_zu: "Augen geschlossen, entspanntes Gesicht",
  biss_lippe: "Zaehne auf der Unterlippe",
  lachen: "Laecheln, Augen leicht zusammengekniffen",
};

export const SQUIRT = [
  { id: "leicht", label: "leicht" },
  { id: "stark", label: "stark" },
];

export const SPERMA = [
  { id: "bauch", label: "auf den Bauch" },
  { id: "ruecken", label: "auf den Ruecken" },
  { id: "gesicht", label: "ins Gesicht" },
  { id: "mund", label: "in den Mund" },
  { id: "drin", label: "drin lassen" },
];

export const KOPF = [
  { id: "verdeckt", label: "Kopf verdeckt" },
  { id: "sichtbar", label: "Kopf sichtbar" },
  { id: "aus", label: "Kopf ausserhalb" },
];

export const KLEIDUNG = [
  { id: "nackt", label: "nackt", text: "voellig nackt, keine Kleidung am Koerper", neg: "Kleidung, Stoff, Waesche" },
  { id: "dessous", label: "Dessous", text: "Dessous aus schwarzer Spitze, BH und Slip", neg: "voellig nackt" },
  { id: "bh", label: "BH und Slip", text: "BH und Slip, sonst nackt", neg: "voellig nackt" },
  { id: "kleid", label: "Kleid hochgeschoben", text: "hochgeschobenes Kleid, Rock ueber der Huefte", neg: "voellig nackt" },
  { id: "hemd", label: "offenes Hemd", text: "offenes Hemd, Knopfreihe offen", neg: "voellig nackt" },
  { id: "sport", label: "Sportkleidung", text: "Sport-BH und Leggings", neg: "voellig nackt" },
  { id: "schuhe", label: "nur Schuhe", text: "nur hochhackige Schuhe, sonst nackt", neg: "Kleidung am Koerper" },
  { id: "korsett", label: "Korsett", text: "enges schwarzes Korsett, Schnuerung sichtbar", neg: "voellig nackt" },
  { id: "bodysuit", label: "Bodysuit", text: "schwarzer Bodysuit aus Spitze, halbtransparent", neg: "voellig nackt" },
  { id: "straps", label: "Struempfe und Strapse", text: "Strapse und schwarze Struempfe, sonst nackt", neg: "voellig nackt" },
  { id: "latex", label: "Latex-Catsuit", text: "glänzender schwarzer Latex-Catsuit, eng anliegend", neg: "Stoff, Baumwolle" },
  { id: "leder", label: "Lederkleid", text: "enges schwarzes Lederkleid", neg: "voellig nackt" },
  { id: "harness", label: "Harness", text: "Lederharness ueber der Brust, sonst nackt", neg: "voellig nackt" },
  { id: "fishnet", label: "Fishnet", text: "schwarzes Netzoberteil und Netzstruempfe", neg: "voellig nackt" },
  { id: "schuluniform", label: "Schuluniform", text: "Schuluniform mit Rock, weissem Hemd und Krawatte", neg: "voellig nackt" },
  { id: "krankenschwester", label: "Krankenschwester", text: "Krankenschwester-Kostuem, weisse Schuerze, Haube", neg: "voellig nackt" },
  { id: "bikini", label: "Bikini", text: "kleiner Bikini", neg: "voellig nackt" },
  { id: "bademantel", label: "Bademantel", text: "offener Bademantel, sonst nackt", neg: "voellig nackt" },
  { id: "stiefel", label: "Stiefel", text: "hohe Stiefel, sonst nackt", neg: "Kleidung am Koerper" },
  { id: "halsband", label: "Halsband", text: "Halsband um den Hals, sonst nackt", neg: "kein Halsband" },
  { id: "augenbinde", label: "Augenbinde", text: "schwarze Augenbinde ueber den Augen, sonst nackt", neg: "Augen sichtbar" },
  { id: "knebel", label: "Knebel", text: "Knebel im Mund, sonst nackt", neg: "Mund frei" },
  { id: "handschellen", label: "Handschellen", text: "Handschellen an den Handgelenken, sonst nackt", neg: "Haende frei" },
  { id: "seil", label: "Seil", text: "Seil um Brust und Hueften, sonst nackt", neg: "kein Seil" },
  { id: "mantel", label: "offener Mantel", text: "offener Mantel, sonst nackt", neg: "voellig nackt" },
  { id: "handschuhe", label: "lange Handschuhe", text: "lange schwarze Handschuhe, sonst nackt", neg: "Kleidung am Koerper" },
  { id: "brille", label: "Brille", text: "Brille, sonst nackt", neg: "voellig nackt" },
  { id: "krawatte", label: "Krawatte", text: "Krawatte, sonst nackt", neg: "voellig nackt" },
];// Beide sind rasiert: Schamhaar wird ausdruecklich ausgeschlossen.
export const NEGHAAR = ["kein Schamhaar", "Schamhaare", "Haare im Schritt"];
export const NEGHAAR_ALLEIN = ["kein Schamhaar", "Schamhaare", "kein Mann im Bild"];
export const NEGKETTE = ["keine Kette auf dem Ruecken"];
export const NEGALLEIN = ["keine zweite Person", "keine Haende eines Mannes"];

export function spermaMoeglich(wahl) {
  if (allein(wahl)) return false;
  const a = AKT_MAP.get(txt(wahl?.akt));
  return Boolean(a) && a.werkzeug === "glied";
}

/* ---------------------------------------------------------------- Negativ */

export const NEGRIM = "Zunge am Penis statt am Anus";
export const NEGASS = "kein Analverkehr";
export const NEGRIM_HAND = "Zunge nur am Damm, Abstand zwischen Zunge und Anus";
export const NEGLECK_A = "Zunge ausserhalb, leckt nicht den Anus";
export const NEGPROST = "Finger nur am Rand, Finger ausserhalb des Anus";
export const NEGPO = "kein Kontakt zum Anus";
export const NEGFS = "sie schwebt ueber ihm, kein Koerperkontakt";
export const NEGHODEN = "Hoden verdeckt";
export const NEGTOY = "Toy ausserhalb, Toy daneben, Toy nur aufgelegt";
export const NEGTOYALLEIN = "kein Toy im Bild";
export const NEGEINZEL = "keine dritte Person";
export const NEGGURT = "Gurt sichtbar";
export const NEGZAHN = "Zaehne am Schaft";
export const NEGGLIED = "Glied ausserhalb der Scheide, Penis nicht eingefuehrt";

export const NEGREF = [
  "groessere Brueste",
  "kleinere Brueste",
  "anderer Koerper",
  "schmalerer Koerper",
  "breitere Hueften",
  "anderes Gesicht",
  "andere Haare",
  "andere Haarfarbe",
  "Tattoos veraendert",
  "Narben entfernt",
  "glattere Haut",
  "Model-Gesicht",
  "Retusche",
  "schoenere Frau",
  "schoenerer Mann",
];

export const AUSSCHLUSS =
  "kein Text, kein Wasserzeichen, keine Collage, kein Rahmen, keine Verzerrung, keine zusaetzlichen Gliedmassen, kein Doppelbild, kein professionelles Foto, kein Studiolicht, keine Studiobeleuchtung, kein DSLR-Look, kein Kinolook, keine Werbeae sthetik, keine Modefotografie, keine perfekte Bildkomposition, keine Hochglanzretusche";

export const STIL_FEST =
  "privates Amateur-Handyfoto mit einer Smartphone- oder iPhone-Kamera, spontaner Schnappschuss von mir oder einer anderen Privatperson, leicht verwackelt, leicht schiefer Bildausschnitt, unperfekte Komposition, ungleichmaessige Belichtung, etwas digitales Rauschen, leichte JPEG-Kompression, natuerliche Hautstruktur, keine professionelle Fotografie, kein Studiolicht, kein DSLR-Look, kein Kino-Look, keine Hochglanzretusche, kein CGI";

export const LICHT_INNEN = "vorhandenes Zimmerlicht oder direkter Handyblitz, ungleichmaessige Belichtung, harte Schatten, stellenweise zu helle oder zu dunkle Bereiche";
export const LICHT_AUSSEN = "ungefiltertes Tageslicht ohne Aufhellung, ungleichmaessige Belichtung, gelegentlich ueberbelichtete Stellen";
export const RAHMEN = "ein einzelnes fotografisches Bild, keine Collage, kein Text";
export const RAHMEN_TEXT = "spontaner Handy-Bildausschnitt, leicht schiefer Horizont, unperfekte Komposition, einzelne Koerperteile duerfen leicht angeschnitten sein";
const RIM_RAHMEN_SIE = "sein Po, sein Anus, ihr Kopf und ihre Zunge bleiben vollstaendig im Bild, keines dieser Koerperteile wird abgeschnitten";
const RIM_RAHMEN_ER = "ihr Po, ihr Anus, sein Kopf und seine Zunge bleiben vollstaendig im Bild, keines dieser Koerperteile wird abgeschnitten";
const PROST_RAHMEN = "sein Glied, ihr Mund, ihre Hand und sein Anus bleiben gleichzeitig im Bild, keiner dieser Kontakte wird abgeschnitten";

export const BINDUNG =
  "@Image1 ist sie, @Image2 ist er. Gesicht, Haare, Hautton und Statur kommen ausschliesslich aus dem jeweiligen Bild, beide Personen bleiben durchgehend dieselben.";

export const REFERENZ =
  "Die Referenzbilder sind der Massstab: Koerpergroesse, Brustgroesse, Hueften, Hautton, Tattoos, Narben, Haare und Gesicht bleiben genau wie auf den Bildern. Beide sind im Schritt rasiert, keine Schamhaare. Nichts wird groesser, kleiner, glatter oder behaarter gemacht.";

const HAENDE = {
  rimmen: "beide Haende spreizen seine Pobacken, damit ihr Zungenkontakt zu seinem Anus sichtbar bleibt",
  rimmen_hand: "eine Hand umfasst seinen Schaft, die andere spreizt seine Pobacke",
  blasen_prost: "eine Hand liegt an seiner Huefte, der andere Finger ist vollstaendig in seinem Anus",
  lecken_a: "beide Haende spreizen ihre Backen",
  lecken_p: "seine Haende liegen an ihren Oberschenkeln",
  fingern: "eine Hand liegt flach auf ihrem Bauch",
  fingern_anal: "eine Hand spreizt ihre Backe",
  plug: "eine Hand haelt den Plug",
  dildo: "eine Hand fuehrt den Dildo",
  gurt: "seine Haende stuetzen sich auf dem Boden ab",
  ficken: "seine Haende liegen neben ihren Schultern",
  doggy: "seine Haende liegen an ihren Hueften",
  doggy_haare: "eine Hand haelt ihr Haar, die andere liegt an ihrer Huefte",
  facesitting: "seine Haende liegen an ihren Oberschenkeln",
  blasen: "eine Hand liegt an seinem Schaft",
  handarbeit: "eine Hand liegt an seiner Huefte",
  reiten: "seine Haende liegen an ihren Hueften",
  spanking: "eine Hand auf ihrem Po, die andere an ihrer Huefte",
  wuergen: "eine Hand an ihrem Hals, die andere an ihrer Huefte",
  oel_massage: "beide Haende auf ihrem Ruecken, Oel auf der Haut",
  masturbieren: "eine Hand zwischen ihren Beinen, die andere auf ihrem Bauch",
  masturbieren_sitz: "eine Hand zwischen ihren Beinen, die andere stuetzt sie ab",
  masturbieren_stehen: "eine Hand zwischen ihren Beinen, die andere an der Wand",
  vibrator_klit: "eine Hand haelt den Vibrator, die andere liegt auf ihrem Schenkel",
  dildo_allein: "eine Hand fuehrt den Dildo, die andere liegt auf ihrem Bauch",
  finger_anal_allein: "eine Hand zwischen ihren Backen, die andere stuetzt sie ab",
  kette_allein: "eine Hand am Zugband, die andere auf ihrem Schenkel",
  oel_allein: "beide Haende auf ihrer Brust, Oel auf der Haut",
  buecken: "eine Hand auf ihrem Po, die andere stuetzt sie ab",
  knie_spreizen: "eine Hand zwischen ihren Beinen, die andere auf ihrem Schenkel",
  arch: "eine Hand auf ihrem Bauch, die andere zwischen ihren Beinen",
  fremd_ficken: "seine Haende liegen neben ihren Schultern",
  fremd_anal: "seine Haende liegen an ihren Hueften",
  fremd_blasen: "eine Hand liegt an seinem Schaft",
  fremd_lecken: "seine Haende liegen an ihren Oberschenkeln",
  zwei_maenner: "zwei Haende an ihren Hueften, eine an ihrem Kopf",
  spitroast: "eine Hand an ihrer Huefte, eine an ihrem Kopf",
  gangbang: "mehrere Haende an ihrem Koerper",
  cuckold: "seine Haende liegen auf seinem Schoss",
};

const FLUSS = {
  ficken: "Schweiss auf beiden Ruecken, Feuchtigkeit an der Verbindungsstelle",
  ficken_tief: "Schweissperlen, Feuchtigkeit laeuft an ihrer Innenseite herab",
  doggy: "Feuchtigkeit an ihren Schenkeln, Schweiss im Nacken",
  doggy_tief: "Feuchtigkeit tropft, Schweiss auf ihren Schulterblaettern",
  anal: "etwas Gleitmittel am Ringmuskel, glaenzend",
  anal_tief: "Gleitmittel laeuft herab, Ringmuskel glaenzt",
  anal_missio: "etwas Gleitmittel am Ringmuskel, glaenzend",
  gurt: "Gleitmittel am Strap, glaenzend",
  rimmen: "Speichel an seinem Anus und auf ihrer Zungenspitze, glaenzend",
  rimmen_hand: "Speichel an seinem Anus, Speichelfaden am Schaft",
  blasen_prost: "Speichel am Schaft, etwas Gleitmittel an seinem Anus",
  lecken_a: "Speichel an ihrem Anus und auf seiner Zungenspitze, glaenzend",
  lecken_p: "Feuchtigkeit an ihren Schamlippen, glaenzend",
  blasen: "Speichel am Schaft, glaenzend",
  blasen_tief: "Speichel laeuft ihm ueber die Hoden",
  fingern: "Feuchtigkeit an ihren Fingern, glaenzend",
  facesitting: "Feuchtigkeit an seinem Kinn und Mund",
  reiten: "Feuchtigkeit an seinen Hueften",
  oel_massage: "Oel auf ihrer Haut, glaenzend",
  masturbieren: "Feuchtigkeit an ihren Fingern, glaenzend",
  masturbieren_sitz: "Feuchtigkeit an ihren Fingern, glaenzend",
  masturbieren_stehen: "Feuchtigkeit an ihren Fingern, glaenzend",
  vibrator_klit: "Feuchtigkeit an ihren Schamlippen, glaenzend",
  dildo_allein: "Feuchtigkeit am Dildo, glaenzend",
  finger_anal_allein: "Gleitmittel am Anus, glaenzend",
  kette_allein: "Feuchtigkeit zwischen ihren Beinen, glaenzend",
  oel_allein: "Oel auf ihrer Haut, glaenzend",
  duschen: "Wasser laeuft ueber ihren Koerper, glaenzend",
  fremd_ficken: "Schweiss auf beiden Ruecken, Feuchtigkeit an der Verbindungsstelle",
  fremd_anal: "etwas Gleitmittel am Ringmuskel, glaenzend",
  fremd_blasen: "Speichel am Schaft, glaenzend",
  fremd_lecken: "Feuchtigkeit an ihren Schamlippen, glaenzend",
  zwei_maenner: "Schweiss auf ihrem Koerper, Feuchtigkeit an der Verbindungsstelle",
  spitroast: "Speichel am Schaft, Feuchtigkeit an der Verbindungsstelle",
  gangbang: "Schweiss auf ihrem Koerper, Feuchtigkeit an der Verbindungsstelle",
  cuckold: "Feuchtigkeit an der Verbindungsstelle",
};

/* --------------------------------------------------------------- Auswahl */
export const leereWahl = () => ({
  spielart: "beide",
  sieSet: null,
  erSet: null,
  andereMann: [],
  poseBild: {},
  bilder: [],
  meine: [],
  ort: null,
  haltung: null,
  akt: null,
  tiefe: 1,
  toy: null,
  ausdruck: null,
  ausdruckEr: null,
  squirt: null,
  sperma: null,
  kopf: "verdeckt",
  gesichtSie: "verdeckt",
  gesichtEr: "verdeckt",
  cam: null,
  quelle: null,
  negativ: "",
  kleidung: [],
  koerper: "ausschnitt",
});

function ankerFuer(w) {
  const a = txt(w.akt);
  const rec = AKT_MAP.get(a);
  if (!rec) return "";

  if (SIE_RIM_AKTE.has(a)) return ANAL_ANKER;
  if (ER_RIM_AKTE.has(a)) return LECK_A_ANKER;
  if (a === "blasen_prost") return PROST_ANKER;
  if (a === "doppelpenetration") return DOPPEL_ANKER;
  if (a === "gurt") return PO_STRAP_ANKER;
  if (a === "vibrator_klit") return VIB_ANKER;
  if (rec.werkzeug === "zunge") return "";

  if (rec.loch === "a") {
    if (rec.werkzeug === "finger") return PO_ANKER;
    if (rec.werkzeug === "toy") return PO_DILDO_ANKER;
    return PENIS_ANKER;
  }
  if (rec.loch === "v") {
    if (rec.werkzeug === "finger") return FINGER_ANKER_V;
    if (rec.werkzeug === "toy") return TOY_ANKER_V;
    if (rec.werkzeug === "selbst") return "";
    return TIEFE_ANKER.mittel;
  }
  return "";
}

export function nachziehen(wahl) {
  const roh = wahl ?? {};
  const w = { ...leereWahl(), ...roh };
  w.spielart = txt(w.spielart) || "beide";
  w.ort = txt(w.ort) || null;
  w.kleidung = Array.isArray(w.kleidung) ? w.kleidung : (w.kleidung ? [w.kleidung] : []);
  w.gesichtSie = txt(roh.gesichtSie) || txt(roh.kopf) || "verdeckt";
  w.gesichtEr = txt(roh.gesichtEr) || "verdeckt";
  w.andereMann = Array.isArray(w.andereMann) ? w.andereMann.filter(Boolean) : [];
  w.poseBild = w.poseBild && typeof w.poseBild === "object" && !Array.isArray(w.poseBild) ? w.poseBild : {};
  w.koerper = w.koerper === "ganz" ? "ganz" : "ausschnitt";
  w.tiefe = Number.isFinite(Number(w.tiefe)) ? Number(w.tiefe) : 1;

  const posListe = positionenFuer(w.ort, w.spielart);
  if (!posListe.length) {
    w.haltung = null;
    w.akt = null;
    w.cam = null;
    return w;
  }
  if (!posListe.includes(txt(w.haltung))) w.haltung = posListe[0].id;

  const aktListe = akteFuerPosition(w.haltung, w.spielart);
  if (!aktListe.length) {
    w.akt = null;
    w.cam = null;
    return w;
  }
  if (!aktListe.includes(txt(w.akt))) w.akt = aktListe[0].id;

  const akt = AKT_MAP.get(w.akt);
  const toys = toysFuer(akt?.loch, w.akt);
  if (w.toy && !toys.includes(txt(w.toy))) w.toy = null;

  if (akt?.werkzeug === "toy" && !w.toy && toys.length) {
    const bevorzugt = toys.find((t) => t.id === w.akt) ?? toys[0];
    w.toy = txt(bevorzugt?.id);
  }

  if (!akt?.tiefe) w.tiefe = 0;
  if (w.tiefe > 2) w.tiefe = 2;

  const cams = kamerasFuer(w.akt, w.ort, w.haltung, w.kopf, w.quelle, allein(w));
  if (!cams.length) {
    w.cam = null;
    return w;
  }
  if (!cams.includes(txt(w.cam))) w.cam = kamerasSortiert(cams, w.haltung)[0].id;

  if (allein(w)) {
    w.erSet = null;
    w.meine = [];
    w.sperma = null;
    w.gesichtEr = "aus";
  }
  if (andere(w)) {
    w.erSet = null;
    w.meine = [];
  }

  if (w.gesichtSie === "aus" && SIE_KOPF_AKTE.has(w.akt)) w.gesichtSie = "verdeckt";
  if (w.gesichtEr === "aus" && ER_KOPF_AKTE.has(w.akt)) w.gesichtEr = "verdeckt";

  if (w.gesichtSie === "sichtbar" && !gesichtErlaubt(w.cam, "sie")) w.gesichtSie = "verdeckt";
  if (!allein(w) && w.gesichtEr === "sichtbar" && !gesichtErlaubt(w.cam, "er")) w.gesichtEr = "verdeckt";
  w.kopf = w.gesichtSie;
  if (!spermaMoeglich(w)) w.sperma = null;
  return w;
}

export function fehltListe(wahl) {
  const w = wahl ?? {};
  const fehlt = [];
  if (!txt(w.spielart)) fehlt.push("Spielart");
  if (!w.sieSet) fehlt.push("Sie");
  if (!andere(w) && !allein(w) && !w.erSet) {
    fehlt.push("Du");
  }
  if (!txt(w.ort)) fehlt.push("Ort");
  if (!txt(w.haltung)) fehlt.push("Stellung");
  if (!txt(w.akt)) fehlt.push("Handlung");
  if (!txt(w.cam)) fehlt.push("Standpunkt");
  return fehlt;
}

export function pruefeWahl(wahl) {
  const w = nachziehen(wahl);
  const fehler = [];
  if (w.haltung && w.ort && !haltungVon(w.haltung)?.orte.includes(w.ort)) fehler.push("Diese Stellung geht an diesem Ort nicht.");
  if (w.akt && w.haltung && !akteFuerPosition(w.haltung, w.spielart).includes(w.akt)) fehler.push("Diese Handlung geht in dieser Stellung nicht.");
  if (w.cam && w.akt && !kamerasFuer(w.akt, w.ort, w.haltung, w.kopf, w.quelle, allein(w)).includes(w.cam)) fehler.push("Dieser Standpunkt zeigt die Handlung nicht.");
  return fehler;
}

/* ------------------------------------------------------------------ Plan */

export function refPlan(wahl) {
  const w = wahl ?? {};
  const sie = (Array.isArray(w.bilder) ? w.bilder : []).filter(Boolean);
  const er = (Array.isArray(w.meine) ? w.meine : []).filter(Boolean);
  const fremd = (Array.isArray(w.andereMann) ? w.andereMann : []).filter(Boolean);
  const base = sie[0] ?? null;
  const zweite = w.akt === "gurt" ? sie.slice(1, 2) : [];
  const maenner = allein(w) ? [] : (andere(w) ? fremd.slice(0, 2) : er.slice(0, 2));
  const refs = [...maenner, ...zweite].filter((id) => id && id !== base);
  return { base, refs: [...new Set(refs)], er: maenner };
}

/* ------------------------------------------------------------- Promptbau */

function auftragSatz(w, h, a) {
  const f = FORMAT[formatFuer(w.cam)];
  return `${RAHMEN}, ${f}. Szene: ${h?.label ?? "Haltung"}, ${a?.label ?? "Akt"}.`;
}

function personenSatz(w) {
  const sichtSie = w.gesichtSie === "sichtbar";
  const sichtEr = w.gesichtEr === "sichtbar";
  const sie = sichtSie ? "sie, Figur und Gesicht wie @Image1" : "sie, Figur wie @Image1";
  const er = sichtEr ? "er, Figur und Gesicht wie @Image2" : "er, Figur wie @Image2";
  if (allein(w)) return `${sie}, allein im Bild.`;
  if (andere(w)) return `${sie}. ${er}, ein anderer Mann.`;
  return `${sie}. ${er}.`;
}

function bindungSatz(w) {
  if (allein(w)) return "";
  const beide = w.gesichtSie === "sichtbar" && w.gesichtEr === "sichtbar";
  const teile = [beide
    ? BINDUNG
    : "@Image1 ist sie, @Image2 ist er. Koerper, Hautton und Statur kommen ausschliesslich aus dem jeweiligen Bild, beide Personen bleiben durchgehend dieselben."];
  if (andere(w)) teile.push("@Image2 ist ein anderer Mann, nicht du.");
  if (w.akt === "gurt") teile.push("@Image3 ist die zweite Frau, auch ihr Koerper kommt aus diesem Bild.");
  return teile.join(" ");
}

function kleidungText(w) {
  const ids = Array.isArray(w.kleidung) ? w.kleidung : [];
  const texte = ids.map((id) => KLEIDUNG.find((k) => k.id === id)?.text).filter(Boolean);
  return texte.length ? texte.join(", ") : "";
}

export function buildPrompt(wahl, opt = {}) {
  const w = nachziehen(wahl);
  const an = {
    auftrag: true, personen: true, bindung: true, haltung: true, akt: true, sichtbar: true,
    koerper: true, kleidung: true, umgebung: true, licht: true, kamera: true, rahmen: true,
    gesicht: true, haende: true, fluss: true, stil: true, ausschluss: true, ...opt,
  };
  const h = haltungVon(w.haltung);
  const a = AKT_MAP.get(txt(w.akt));
  const kleidText = kleidungText(w);
  const teile = [];

  if (an.auftrag) teile.push(auftragSatz(w, h, a));
  if (an.personen) teile.push(personenSatz(w));
  if (an.bindung && !allein(w)) teile.push(bindungSatz(w));
  teile.push(REFERENZ);
  if (an.haltung && h) teile.push(`${h.label}: ${lageText(h)}.`);
  if (an.akt && a) teile.push(`Aktion: ${a.text}.`);
  if (an.sichtbar && a?.sichtbar) teile.push(`Sichtbar: ${a.sichtbar}.`);
  if (an.koerper) teile.push(allein(w) ? "schlanker Koerper, sichtbare Wirbelsaeule, weiche Rundungen" : "Koerper dicht aneinander, Haut an Haut, sichtbare Muskelspannung");
  if (an.kleidung && kleidText) teile.push(`Kleidung: ${kleidText}.`);
  if (an.umgebung) teile.push(`Umgebung: ${ORT_TEXT[w.ort] ?? ortLabel(w.ort)}.`);
  if (an.licht) teile.push(ORT_AUSSEN.has(w.ort) ? LICHT_AUSSEN : LICHT_INNEN);

  if (an.kamera) {
    const cam = KAMERA_TEXT[w.cam] ?? "";
    const hinten = ["hinten", "over_shoulder"].includes(w.cam) ? "ihr Ruecken und ihr Becken im Vordergrund" : "";
    const anker = ankerFuer(w);
    const drin = a?.werkzeug === "glied" && a?.loch === "v" ? EINDRINGEN : "";
    teile.push([cam, hinten, anker, drin].filter(Boolean).join(", ") + ".");
  }

  if (an.rahmen) {
    const rahmen = SIE_RIM_AKTE.has(txt(w.akt))
      ? RIM_RAHMEN_SIE
      : ER_RIM_AKTE.has(txt(w.akt))
        ? RIM_RAHMEN_ER
        : txt(w.akt) === "blasen_prost"
          ? PROST_RAHMEN
          : RAHMEN_TEXT;
    teile.push(rahmen + ".");
    if (w.koerper === "ganz") teile.push("Beide Koerper sind vollstaendig im Bild, von Kopf bis Fuss, nichts wird angeschnitten.");
  }

  if (an.gesicht) {
    if (SIE_RIM_AKTE.has(txt(w.akt))) {
      teile.push("Ihr Kopf bleibt hinter seinem Po, ihr Gesicht ist zwischen seinen Pobacken zu seinem Anus zugewandt, ihre ausgestreckte Zunge bleibt sichtbar.");
    } else if (w.gesichtSie === "aus") {
      teile.push("Ihr Kopf ausserhalb des Bildes.");
    } else if (w.gesichtSie === "sichtbar") {
      const t1 = AUSDRUCK_TEXT[txt(w.ausdruck)] ?? "";
      teile.push(t1 ? `Ihr Gesicht sichtbar: ${t1}.` : "Ihr Gesicht sichtbar, ruhig, Mund leicht offen.");
    } else if (SIE_KOPF_AKTE.has(txt(w.akt))) {
      teile.push("Ihr Gesicht ist durch die Handlung oder den Winkel verdeckt, ihr Kopf bleibt im Bild.");
    } else {
      teile.push("Ihr Gesicht nicht sichtbar, abgewandt.");
    }

    if (!allein(w)) {
      if (ER_RIM_AKTE.has(txt(w.akt))) {
        teile.push("Sein Kopf bleibt hinter ihrem Po, sein Gesicht ist zwischen ihren Pobacken zu ihrem Anus zugewandt, seine ausgestreckte Zunge bleibt sichtbar.");
      } else if (w.gesichtEr === "aus") {
        teile.push("Sein Kopf ausserhalb des Bildes.");
      } else if (w.gesichtEr === "sichtbar") {
        const t2 = AUSDRUCK_TEXT[txt(w.ausdruckEr)] ?? "";
        teile.push(t2 ? `Sein Gesicht sichtbar: ${t2}.` : "Sein Gesicht sichtbar, ruhig, Mund leicht offen.");
      } else if (ER_KOPF_AKTE.has(txt(w.akt))) {
        teile.push("Sein Gesicht ist durch die Handlung oder den Winkel verdeckt, sein Kopf bleibt im Bild.");
      } else {
        teile.push("Sein Gesicht nicht sichtbar, abgewandt.");
      }
    }
  }

  if (an.haende) {
    const hd = [HAENDE[txt(w.akt)], txt(w.haende)].filter(Boolean).join(", ");
    if (hd) teile.push(`Haende: ${hd}.`);
  }
  if (an.fluss) {
    const f = FLUSS[txt(w.akt)];
    if (f) teile.push(`${f}.`);
  }
  if (w.squirt && SQUIRT.some((s) => s.id === w.squirt)) {
    teile.push(w.squirt === "stark"
      ? "Squirt, stark: klare, waessrige Fluessigkeit spritzt sichtbar heraus"
      : "Squirt, leicht: klare, waessrige Fluessigkeit tritt sichtbar aus");
  }
  if (w.sperma && SPERMA.some((s) => s.id === w.sperma)) {
    const satz = { bauch: "er kommt auf ihren Bauch", ruecken: "er kommt auf ihren Ruecken", gesicht: "er kommt auf ihr Gesicht", mund: "er kommt in ihren Mund", drin: "er bleibt in ihr und kommt" }[w.sperma];
    if (satz) teile.push(`${satz}, sichtbar.`);
  }
  if (w.toy) {
    const t = TOYS.find((x) => x.id === w.toy)?.label ?? w.toy;
    teile.push(`Toy: ${t}, komplett innen.`);
  }
  if (an.stil) teile.push(STIL_FEST + ".");
  if (an.ausschluss) teile.push(`Ausschluss: ${AUSSCHLUSS}.`);

  return teile.filter(Boolean).join(" ").replace(/\s+/g, " ").replace(/\s+\./g, ".").trim();
}

export function buildNeg(wahl) {
  const w = nachziehen(wahl);
  const a = txt(w.akt);
  const rec = AKT_MAP.get(a);
  const loch = rec?.loch ?? "keins";
  const teile = [];
  if (rec?.neg) teile.push(...rec.neg.split(", ").map((s) => s.trim()).filter(Boolean));
  if (/rimm|lecken_a/.test(a)) teile.push(NEGRIM, NEGRIM_HAND, NEGLECK_A);
  if (loch !== "a") teile.push(NEGASS, NEGPO);
  if (rec?.werkzeug === "glied" && loch === "v") teile.push(NEGGLIED);
  if (/fingern_anal|gurt|blasen_prost/.test(a)) teile.push(NEGPROST);
  if (/reiten|facesitting/.test(a)) teile.push(NEGFS);
  if (/blasen|handarbeit|rimmen_hand/.test(a)) teile.push(NEGHODEN);
  if (w.toy) teile.push(NEGTOY);
  else if (!allein(w)) teile.push(NEGTOYALLEIN);
  if (allein(w)) teile.push(...NEGALLEIN);
  else if (!andere(w)) teile.push(NEGEINZEL);
  if (a !== "gurt") teile.push(NEGGURT);
  teile.push(...(allein(w) ? NEGHAAR_ALLEIN : NEGHAAR));
  if (w.toy === "kette") teile.push(...NEGKETTE);

  if (w.gesichtSie !== "sichtbar" && !SIE_KOPF_AKTE.has(a)) teile.push("Kopf der Frau im Bild");
  if (!allein(w) && w.gesichtEr !== "sichtbar" && !ER_KOPF_AKTE.has(a)) teile.push("Kopf des Mannes im Bild");

  const kleidText = kleidungText(w);
  if (kleidText) teile.push("voellig nackt");
  else teile.push("Kleidung, Stoff, Waesche");
  if (w.koerper === "ganz") teile.push("angeschnittene Koerper", "nur Ausschnitt");
  teile.push(...NEGREF);
  return [...new Set(teile)].join(", ");
}

export function schneide(text, grenze) {
  const s = String(text ?? "");
  if (s.length <= grenze) return s;
  const ab = s.slice(0, grenze);
  const letzte = Math.max(ab.lastIndexOf(", "), ab.lastIndexOf(". "));
  return (letzte > grenze * 0.6 ? ab.slice(0, letzte) : ab).trim();
}

export function schneideListe(liste_, grenze) {
  const out = [];
  for (const t of liste_ ?? []) {
    if ([...out, t].join(", ").length > grenze) break;
    out.push(t);
  }
  return out;
}

export const RUECKFALL = Object.freeze([
  "kamera", "rahmen", "licht", "umgebung", "kleidung", "haende", "fluss",
  "gesicht", "sichtbar", "koerper", "haltung", "akt", "personen", "stil", "auftrag",
]);

export function pruefe(wahl, prompt, negativ) {
  const w = nachziehen(wahl);
  const ergaenzt = [];
  const teile = String(prompt ?? "").split(", ").map((s) => s.trim()).filter(Boolean);
  const anker = ankerFuer(w);
  if (anker && !teile.some((t) => t.includes(anker))) {
    teile.push(anker);
    ergaenzt.push("Anker ergaenzt.");
  }
  let text = teile.join(", ");
  if (text.length > GRENZE) {
    text = schneide(text, GRENZE);
    ergaenzt.push("Auf die Grenze gekuerzt.");
  }
  const neg = schneideListe(String(negativ ?? "").split(", ").map((s) => s.trim()).filter(Boolean), NEG_MAX).join(", ");
  return { prompt: text, negative: neg, ergaenzt };
}

export function baueAlles(wahl) {
  const w = nachziehen(wahl);
  const fehler = pruefeWahl(w);
  const fehlt = fehltListe(w);
  if (fehlt.length || fehler.length) {
    return { prompt: "", negative: "", wahl: w, ergaenzt: [], hinweis: "", fehler, fehlt };
  }
  const opt = {};
  let prompt = buildPrompt(w, opt);
  const ergaenzt = [];
  for (const feld of RUECKFALL) {
    if (prompt.length <= GRENZE) break;
    if (detailKameraPflicht(w.akt) && ["kamera", "sichtbar", "haltung", "akt"].includes(feld)) continue;
    opt[feld] = false;
    prompt = buildPrompt(w, opt);
    ergaenzt.push(`${feld} gekuerzt`);
  }
  if (!opt.kamera) {
    const anker = ankerFuer(w);
    if (anker && !prompt.includes(anker)) prompt = `${prompt} ${anker}`.trim();
  }
  prompt = schneide(prompt, GRENZE);
  const eigene = txt(w.negativ);
  const negative = schneideListe([...buildNeg(w).split(", "), ...(eigene ? eigene.split(", ") : [])], NEG_MAX).join(", ");
  const hinweis = prompt.length > GRENZE - 80 ? `Der Prompt ist ${prompt.length} Zeichen lang, die Grenze liegt bei ${GRENZE}.` : "";
  return { prompt, negative, wahl: w, ergaenzt, hinweis, fehler: [], fehlt: [] };
}

export function PRUEFUNG() {
  const maengel = [];
  const ids = new Set();
  const sieIds = new Set(SIE_LAGEN.map((l) => l.id));
  const erIds = new Set(ER_LAGEN.map((l) => l.id));
  const gesichtIds = new Set(GESICHT_WAHL.map((g) => g.id));
  for (const h of HALTUNGEN) {
    if (ids.has(h.id)) maengel.push("Haltung doppelt: " + h.id);
    ids.add(h.id);
    if (!h.orte.length) maengel.push("Haltung ohne Ort: " + h.id);
    if (!h.akt.length) maengel.push("Haltung ohne Akt: " + h.id);
    if (!h.cams.length) maengel.push("Haltung ohne Kamera: " + h.id);
    if (!sieIds.has(h.sie)) maengel.push("Frau-Lage fehlt oder unbekannt: " + h.id);
    if (h.spielart === "allein") {
      if (h.er) maengel.push("Allein mit Mann-Lage: " + h.id);
    } else if (!erIds.has(h.er)) {
      maengel.push("Mann-Lage fehlt oder unbekannt: " + h.id);
    }
    for (const o of h.orte) if (!ORT_MAP.has(o)) maengel.push("Unbekannter Ort " + o + " in " + h.id);
    for (const a of h.akt) {
      if (!AKT_MAP.has(a)) maengel.push("Unbekannter Akt " + a + " in " + h.id);
      else if (!aktPasst(a, h.spielart)) maengel.push("Akt " + a + " passt nicht zur Spielart von " + h.id);
    }
  }
  for (const a of AKTE) {
    if (!a.gut.length) maengel.push("Akt ohne Kamera: " + a.id);
    if (!a.sichtbar) maengel.push("Akt ohne Sichtbarkeit: " + a.id);
    for (const c of a.gut) if (!CAM_MAP.has(c)) maengel.push("Unbekannte Kamera " + c);
    if (a.loch === "a" && a.werkzeug === "zunge" && !a.gut.some((c) => c.startsWith("rim"))) maengel.push("Zungenakt ohne Rimming-Winkel: " + a.id);
    if (a.loch === "a" && a.werkzeug === "zunge" && /gesicht/i.test(a.neg ?? "")) maengel.push("Zungenakt mit Gesicht im Negativ: " + a.id);
  }
  for (const o of ORTE) {
    for (const s of SPIELARTEN) {
      if (!positionenFuer(o.id, s.id).length) maengel.push(`Ort ohne Stellung: ${o.id}/${s.id}`);
    }
  }
  for (const h of HALTUNGEN) {
    for (const a of h.akt) {
      const rec = AKT_MAP.get(a);
      if (!rec) continue;
      const cams = kamerasFuer(a, h.orte[0], h.id, "verdeckt", null, h.spielart === "allein");
      if (!cams.length) maengel.push(`Kein Winkel: ${h.id}/${a}`);
    }
  }
  for (const g of GESICHT_WAHL) if (!gesichtIds.has(g.id)) maengel.push("Gesichtswahl unbekannt: " + g.id);
  return maengel;
}

export default {
  GRENZE, NEG_MAX, ORTE, SPIELARTEN, CAMS, HALTUNGEN, AKTE, TOYS, SIE_LAGEN, ER_LAGEN, KLEIDUNG, GESICHT_WAHL,
  buildPrompt, buildNeg, nachziehen, leereWahl, baueAlles, pruefeWahl,
  haltungVon, positionenFuer, akteFuerPosition, kamerasFuer, kamerasSortiert,
  ortLabel, camId, kameraText, formatFuer, allein, andere, refPlan, PRUEFUNG,
  lageText, sieLagenFuer, erLagenFuer, haltungenFuerLagen,
  gesichtErlaubt, gesichtOptionen, gesichtLage,
};