// src/lib/promptNeu.js
// Datenmodell und Promptbau. Die Haltung fuehrt: sie traegt ihre Akte und die
// Orte, an denen sie ueberhaupt geht. Der Ort ist ein harter Filter.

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
];

const ORT_MAP = new Map(ORTE.map((o) => [o.id, o]));

export function ortLabel(ort) {
  return ORT_MAP.get(txt(ort))?.label ?? txt(ort);
}

const ORT_AUSSEN = new Set(["wald", "wiese", "strand", "see"]);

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
};

/* -------------------------------------------------------------- Spielart */

const S = (id, label) => ({ id, label });

export const SPIELARTEN = [
  S("beide", "Wir beide"),
  S("bei_mir", "Sie bei mir"),
  S("bei_ihr", "Ich bei ihr"),
  S("allein", "Sie alleine"),
];

const SPIEL_MAP = new Map(SPIELARTEN.map((s) => [s.id, s]));

export function spielartLabel(id) {
  return SPIEL_MAP.get(txt(id))?.label ?? txt(id);
}

export const GRUPPEN = ["beide", "bei_mir", "bei_ihr", "allein"];

export function gruppenFuer(spielart) {
  const s = txt(spielart);
  if (s === "beide") return liste(["beide", "bei_mir", "bei_ihr"]);
  if (s === "allein") return liste(["allein"]);
  if (s === "bei_mir" || s === "bei_ihr") return liste([s]);
  return liste([]);
}

export const gruppeLabel = spielartLabel;

export function allein(wahl) {
  return txt(wahl?.spielart) === "allein";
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
  C("rim", "Detail", "Rimming nah"),
  C("rim_hand", "Detail", "Rimming mit Hand"),
  C("rim_blasen", "Detail", "Rimming und Blasen"),
  C("prost", "Detail", "Prostata nah"),
  C("prost_blasen", "Detail", "Prostata und Blasen"),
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
  dritter: "dritte Person filmt aus kurzer Distanz, leichte Handbewegung",
  hinten: "Kamera hinter ihm, Blick ueber seinen Ruecken auf ihren Koerper",
  seite: "strenge Seitenansicht, beide Koerper als Silhouette lesbar",
  oben: "Aufsicht von schraeg oben, Koerper liegen im Bild",
  unten: "Untersicht von der Matratze her, Blick nach oben",
  rim: "Kamera tief auf Hoehe des Anus, Zunge und Ringmuskel scharf",
  rim_hand: "Kamera tief, Zunge am Anus, eine Hand greift daneben",
  rim_blasen: "Kamera tief, Zunge am Anus, das Glied haengt seitlich ins Bild",
  prost: "Kamera tief, Finger am Anus, Druckrichtung sichtbar",
  prost_blasen: "Kamera tief, Finger am Anus, das Glied im Vordergrund",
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
  if (id === "seite" || id === "hinten" || id === "over_shoulder") return "quer";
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
  a: ["rim", "rim_hand", "rim_blasen", "prost", "prost_blasen", "hinten", "over_shoulder", "nah", "detail", "oben"],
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
  flach: "nur die Eichel ist eingefuehrt, der Schaft liegt frei",
  mittel: "etwa zur Haelfte eingefuehrt, der Rest bleibt sichtbar",
  tief: "bis zum Anschlag eingefuehrt, die Schambehaarung liegt an",
};

export const ANAL_ANKER = "die Zungenspitze liegt am Anus an und schiebt den Ringmuskel leicht auf";
export const PO_ANKER = "die Fingerkuppe kreist am Anus, der Ringmuskel gibt nach";
export const PROST_ANKER = "der Finger gleitet in den Anus und drueckt nach vorn zur Prostata";
export const PO_DILDO_ANKER = "der Dildo sitzt im Anus, der Ringmuskel liegt straff an";
export const PO_STRAP_ANKER = "der Strap sitzt im Anus, der Gurt liegt an ihren Hueften an";

/* ----------------------------------------------------------------- Akte */

const A = (id, label, spielart, loch, werkzeug, tiefe, gut, toys, text) => ({
  id, label, spielart, loch, werkzeug, tiefe, gut, toys, text,
  toString() { return this.id; },
});

export const AKTE = [
  A("ficken", "Missionar stossen", "beide", "v", "glied", true, ["pov", "seite", "nah", "total", "oben", "dritter", "over_shoulder"], ["vibrator"], "er liegt zwischen ihren Beinen und stoesst in sie"),
  A("ficken_langsam", "Missionar langsam", "beide", "v", "glied", true, ["pov", "seite", "nah", "total"], ["vibrator"], "er schiebt sich langsam und tief in sie"),
  A("ficken_tief", "Missionar tief", "beide", "v", "glied", true, ["pov", "nah", "seite", "unten"], [], "er stoesst hart und tief, ihre Hueften heben sich"),
  A("halten_still", "nur halten", "beide", "v", "glied", false, ["nah", "seite", "detail", "total"], [], "er bleibt tief in ihr und haelt still, beide atmen"),
  A("doggy", "Doggy", "beide", "v", "glied", true, ["hinten", "over_shoulder", "pov", "seite", "total", "oben"], ["vibrator"], "er kniet hinter ihr und stoesst zu, ihre Hueften schwingen"),
  A("doggy_haare", "Doggy mit Haaren", "beide", "v", "glied", true, ["hinten", "over_shoulder", "total"], [], "er haelt ihr Haar und zieht den Kopf leicht zurueck"),
  A("doggy_tief", "Doggy tief", "beide", "v", "glied", true, ["hinten", "nah", "over_shoulder"], [], "er zieht sie an den Hueften heran und stoesst tief"),
  A("loeffel", "Loeffelchen", "beide", "v", "glied", true, ["seite", "oben", "nah", "total"], [], "beide liegen seitlich, er dringt von hinten in sie"),
  A("reiten", "sie reitet", "beide", "v", "glied", true, ["pov", "seite", "nah", "total", "oben"], ["vibrator"], "sie sitzt auf ihm und bewegt sich auf und ab"),
  A("reiten_rueck", "sie reitet rueckwaerts", "beide", "v", "glied", true, ["seite", "pov", "total"], [], "sie sitzt mit dem Ruecken zu ihm und fuehrt ihn ein"),
  A("stehen_hinten", "stehend von hinten", "beide", "v", "glied", true, ["hinten", "over_shoulder", "seite", "total"], [], "er steht hinter ihr und dringt im Stand in sie"),
  A("rimmen", "Rimming", "bei_mir", "a", "zunge", false, ["rim", "pov", "nah", "seite"], [], "sie leckt mit der Zunge an seinem Anus"),
  A("rimmen_hand", "Rimming mit Hand", "bei_mir", "a", "zunge", false, ["rim_hand", "nah", "seite"], [], "ihre Zunge arbeitet am Anus, ihre Hand umfasst das Glied"),
  A("blasen", "Blasen", "bei_mir", "keins", "zunge", false, ["pov", "nah", "seite", "detail"], [], "sie nimmt ihn in den Mund und arbeitet am Schaft"),
  A("blasen_tief", "Blasen tief", "bei_mir", "keins", "zunge", false, ["pov", "nah", "detail"], [], "sie nimmt ihn bis zum Anschlag in den Mund"),
  A("handarbeit", "Handarbeit", "bei_mir", "keins", "finger", false, ["detail", "nah", "pov"], [], "sie umfasst den Schaft und arbeitet mit der Hand"),
  A("facesitting", "sie sitzt auf seinem Gesicht", "bei_mir", "v", "zunge", false, ["unten", "pov", "total", "nah"], [], "sie sitzt auf ihm, seine Zunge arbeitet an ihr"),
  A("lecken_p", "Lecken", "bei_ihr", "v", "zunge", false, ["pov", "nah", "oben", "seite"], [], "er leckt mit der Zunge ueber ihre Scham"),
  A("lecken_a", "Anilingus an ihr", "bei_ihr", "a", "zunge", false, ["rim", "pov", "nah", "oben"], [], "seine Zunge arbeitet an ihrem Anus"),
  A("fingern", "Fingern", "bei_ihr", "v", "finger", true, ["detail", "nah", "pov", "seite"], ["vibrator"], "seine Finger gleiten in sie"),
  A("fingern_anal", "Anal fingern", "bei_ihr", "a", "finger", true, ["detail", "rim", "nah"], ["plug"], "sein Finger gleitet in ihren Anus"),
  A("anal", "Anal", "bei_ihr", "a", "glied", true, ["hinten", "over_shoulder", "nah", "seite", "pov"], ["vibrator"], "er dringt von hinten in ihren Anus ein"),
  A("anal_tief", "Anal tief", "bei_ihr", "a", "glied", true, ["hinten", "nah", "over_shoulder"], [], "er stoesst tief in ihren Anus"),
  A("dildo", "Dildo", "bei_ihr", "v", "toy", true, ["detail", "nah", "pov", "seite"], ["plug", "dildo"], "er fuehrt den Dildo in sie ein"),
  A("plug", "Plug", "bei_ihr", "a", "toy", true, ["detail", "hinten", "nah"], ["plug", "dildo"], "er schiebt den Plug in ihren Anus"),
  A("gurt", "Pegging", "bei_ihr", "a", "toy", true, ["seite", "hinten", "total", "nah"], ["strap"], "sie dringt mit dem Strap in ihn ein"),
  A("liegen_spreizen", "liegen, Beine offen", "allein", "v", "selbst", false, ["allein", "oben", "allein_seite", "detail"], ["vibrator", "dildo"], "sie liegt mit geoeffneten Beinen da"),
  A("sitzen_spreizen", "sitzen, Beine offen", "allein", "v", "selbst", false, ["allein", "allein_seite", "nah", "spiegel"], ["vibrator"], "sie sitzt breitbeinig und lehnt sich zurueck"),
  A("stehen_spiegel", "stehen am Spiegel", "allein", "keins", "selbst", false, ["spiegel", "allein", "total"], [], "sie steht vor dem Spiegel und mustert sich"),
  A("knien_toy", "knien mit Toy", "allein", "v", "toy", true, ["allein_seite", "detail", "nah"], ["dildo", "plug"], "sie kniet und fuehrt das Toy ein"),
  A("liegen_toy", "liegen mit Toy", "allein", "v", "toy", true, ["allein", "detail", "oben"], ["dildo", "plug", "vibrator"], "sie liegt und arbeitet mit dem Toy"),
];

const AKT_MAP = new Map(AKTE.map((a) => [a.id, a]));

export const GUT = Object.fromEntries(AKTE.map((a) => [a.id, a.gut]));

export const REQ = Object.fromEntries(AKTE.map((a) => [a.id, a.loch === "a" ? ["anker"] : []]));

export const VORRANG = Object.fromEntries(AKTE.map((a) => [a.id, a.gut]));

export function aktPasst(akt, spielart) {
  const rec = AKT_MAP.get(txt(akt));
  if (!rec) return false;
  const s = txt(spielart);
  if (s === "beide") return rec.spielart !== "allein";
  if (s === "allein") return rec.spielart === "allein";
  return rec.spielart === s;
}

export const werPasstAkt = aktPasst;

export function akteFuerSpielart(spielart) {
  return liste(AKTE.filter((a) => aktPasst(a.id, spielart)));
}

/* -------------------------------------------------------------- Haltungen */

const H = (id, label, spielart, orte, cams, akt) => ({
  id, label, spielart, orte, cams, akt,
  toString() { return this.id; },
});

const CAMS_WIR = ["pov", "total", "nah", "dritter", "seite", "oben", "over_shoulder", "hinten", "unten", "detail"];
const CAMS_ORAL = ["pov", "nah", "detail", "seite", "unten", "total"];
const CAMS_RIM = ["rim", "rim_hand", "rim_blasen", "pov", "nah", "seite", "oben", "detail"];
const CAMS_ALLEIN = ["allein", "allein_seite", "oben", "detail", "spiegel", "total", "nah"];

export const HALTUNGEN = [
  H("missio", "Missionar", "beide", ["bett", "sofa", "wiese", "strand", "hotel", "studio", "sauna", "fitness"], CAMS_WIR, ["ficken", "ficken_langsam", "ficken_tief", "halten_still"]),
  H("missio_beine_hoch", "Missionar, Beine hoch", "beide", ["bett", "sofa", "hotel"], CAMS_WIR, ["ficken", "ficken_tief", "halten_still"]),
  H("doggy", "Doggy", "beide", ["bett", "sofa", "wald", "kueche", "buero", "hotel", "studio", "fitness"], CAMS_WIR, ["doggy", "doggy_haare", "doggy_tief"]),
  H("doggy_stehend", "Doggy im Stand", "beide", ["dusche", "spiegel", "treppe", "wald", "buero", "auto"], CAMS_WIR, ["doggy", "doggy_tief", "stehen_hinten"]),
  H("loeffel", "Loeffelchen", "beide", ["bett", "sofa", "hotel"], CAMS_WIR, ["loeffel", "halten_still"]),
  H("reiten", "sie reitet", "beide", ["bett", "sofa", "hotel", "sauna"], CAMS_WIR, ["reiten", "reiten_rueck", "halten_still"]),
  H("stehen_vorn", "stehend von vorn", "beide", ["dusche", "spiegel", "treppe", "wald", "see"], CAMS_WIR, ["stehen_hinten", "ficken_langsam"]),
  H("rimmen", "Rimming", "bei_mir", ["bett", "sofa", "wiese", "hotel", "sauna"], CAMS_RIM, ["rimmen", "rimmen_hand"]),
  H("rimmen_knie", "Rimming, er kniend", "bei_mir", ["bett", "sofa", "wiese", "dusche"], CAMS_RIM, ["rimmen", "rimmen_hand"]),
  H("blasen", "Blasen", "bei_mir", ["bett", "sofa", "dusche", "auto", "buero", "hotel", "studio", "sauna"], CAMS_ORAL, ["blasen", "blasen_tief", "handarbeit"]),
  H("blasen_knie", "Blasen, sie kniend", "bei_mir", ["bett", "sofa", "dusche", "buero", "wald", "studio"], CAMS_ORAL, ["blasen", "blasen_tief"]),
  H("facesitting", "sie sitzt auf seinem Gesicht", "bei_mir", ["bett", "sofa", "wiese", "hotel", "sauna", "studio"], CAMS_ORAL, ["facesitting"]),
  H("handarbeit", "Handarbeit", "bei_mir", ["auto", "buero", "kueche", "bett", "sofa", "studio"], CAMS_ORAL, ["handarbeit"]),
  H("lecken", "Lecken", "bei_ihr", ["bett", "sofa", "wiese", "strand", "hotel", "sauna"], CAMS_ORAL, ["lecken_p"]),
  H("lecken_knie", "Lecken, er kniend", "bei_ihr", ["bett", "sofa", "wiese", "dusche", "hotel"], CAMS_ORAL, ["lecken_p"]),
  H("anilingus", "Anilingus an ihr", "bei_ihr", ["bett", "sofa", "wiese", "hotel", "sauna"], CAMS_RIM, ["lecken_a"]),
  H("fingern", "Fingern", "bei_ihr", ["auto", "buero", "kueche", "spiegel", "treppe", "bett", "sofa"], CAMS_ORAL, ["fingern", "fingern_anal"]),
  H("anal_doggy", "Anal von hinten", "bei_ihr", ["bett", "sofa", "hotel", "wiese", "studio"], CAMS_WIR, ["anal", "anal_tief"]),
  H("anal_missio", "Anal im Missionar", "bei_ihr", ["bett", "sofa", "hotel"], CAMS_WIR, ["anal", "anal_tief"]),
  H("toy", "Toy-Einsatz", "bei_ihr", ["bett", "sofa", "dusche", "hotel", "studio"], CAMS_ORAL, ["dildo", "plug"]),
  H("gurt", "Pegging", "bei_ihr", ["bett", "sofa", "hotel", "studio"], CAMS_WIR, ["gurt"]),
  H("allein_liegen", "liegen", "allein", ["bett", "sofa", "wiese", "strand"], CAMS_ALLEIN, ["liegen_spreizen", "liegen_toy"]),
  H("allein_sitzen", "sitzen", "allein", ["bett", "sofa", "buero", "auto", "sauna"], CAMS_ALLEIN, ["sitzen_spreizen"]),
  H("allein_stehen", "stehen", "allein", ["spiegel", "bad", "dusche", "studio"], CAMS_ALLEIN, ["stehen_spiegel"]),
  H("allein_knien", "knien", "allein", ["bett", "sofa", "studio"], CAMS_ALLEIN, ["knien_toy"]),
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

export function kamerasFuer(akt, ort, haltung, kopf, quelle, alleinWahl) {
  const h = haltungVon(haltung);
  const a = AKT_MAP.get(txt(akt));
  if (!h || !a) return liste([]);
  let cams = a.gut.filter((id) => h.cams.includes(id));
  if (alleinWahl) cams = cams.filter((id) => ALLEIN_KAMERA[id]);
  else cams = cams.filter((id) => !ALLEIN_KAMERA[id]);
  if (a.loch && a.loch !== "keins") cams = cams.filter((id) => zeigbar(id, a.loch));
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
];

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

export const NEGHAAR = ["kein Schamhaar"];
export const NEGHAAR_ALLEIN = ["kein Schamhaar", "kein Mann im Bild"];
export const NEGKETTE = ["keine Kette auf dem Ruecken"];
export const NEGALLEIN = ["keine zweite Person", "keine Haende eines Mannes"];

export function gesichtLage(wahl) {
  const k = txt(wahl?.kopf) || "verdeckt";
  if (k === "sichtbar") return "Kopf im Bild";
  if (k === "aus") return "Kopf ausserhalb";
  return "Kopf verdeckt";
}

export function spermaMoeglich(wahl) {
  if (allein(wahl)) return false;
  const a = AKT_MAP.get(txt(wahl?.akt));
  return Boolean(a) && a.werkzeug === "glied";
}

/* ---------------------------------------------------------------- Negativ */

export const NEGRIM = "Zunge am Gesicht";
export const NEGASS = "kein Analverkehr";
export const NEGRIM_HAND = "Zunge nur am Damm";
export const NEGLECK_A = "Zunge nur aussen";
export const NEGPROST = "Finger nur am Rand";
export const NEGPO = "kein Kontakt zum Anus";
export const NEGFS = "sie sitzt nicht auf ihm";
export const NEGHODEN = "Hoden verdeckt";
export const NEGTOY = "Toy ausserhalb";
export const NEGTOYALLEIN = "kein Toy im Bild";
export const NEGEINZEL = "keine zweite Person";
export const NEGGURT = "Gurt sichtbar";

export const AUSSCHLUSS =
  "kein Text, kein Wasserzeichen, keine Collage, kein Rahmen, keine Verzerrung, keine zusaetzlichen Gliedmassen, kein Doppelbild";

export const STIL_FEST =
  "fotorealistisch, 35mm, natuerliche Hautstruktur, feine Poren, realistischer Schweissglanz, kein Render-Look, kein CGI";

export const LICHT_INNEN = "weiches Seitenlicht aus einer Lampe, warme Schatten, dunkle Ecken";
export const LICHT_AUSSEN = "natuerliches Tageslicht, tief stehende Sonne, lange Schatten, Streulicht";
export const RAHMEN = "ein einzelnes fotografisches Bild, keine Collage, kein Text";
export const RAHMEN_TEXT = "der Bildrand schneidet knapp, die Koerper fuellen das Bild, keine leeren Zonen";

export const BINDUNG =
  "Die Gesichter folgen den Referenzbildern, beide Personen bleiben durchgehend dieselben.";

const GESICHT = {
  ruhig: "Blick gesenkt, Mund geschlossen",
  erregt: "Mund leicht offen, Wangen gerötet",
  konzentriert: "Brauen leicht gezogen, Lippen gepresst",
  selig: "Augen halb geschlossen, entspannte Zuege",
};

const HAENDE = {
  rimmen: "eine Hand liegt an seiner Huefte, die andere stuetzt sie ab",
  rimmen_hand: "eine Hand umfasst seinen Schaft, die andere liegt an seiner Huefte",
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
};

const FLUSS = {
  ficken: "Schweiss auf beiden Ruecken, Feuchtigkeit an der Verbindungsstelle",
  ficken_tief: "Schweissperlen, Feuchtigkeit laeuft an ihrer Innenseite herab",
  doggy: "Feuchtigkeit an ihren Schenkeln, Schweiss im Nacken",
  doggy_tief: "Feuchtigkeit tropft, Schweiss auf ihren Schulterblaettern",
  anal: "etwas Gleitmittel am Ringmuskel, glaenzend",
  anal_tief: "Gleitmittel laeuft herab, Ringmuskel glaenzt",
  gurt: "Gleitmittel am Strap, glaenzend",
  rimmen: "Speichel am Anus, glaenzend",
  rimmen_hand: "Speichel am Anus, Speichelfaden am Schaft",
  lecken_a: "Speichel am Anus, glaenzend",
  lecken_p: "Feuchtigkeit an ihren Schamlippen, glaenzend",
  blasen: "Speichel am Schaft, glaenzend",
  blasen_tief: "Speichel laeuft ihm ueber die Hoden",
  fingern: "Feuchtigkeit an ihren Fingern, glaenzend",
  facesitting: "Feuchtigkeit an seinem Kinn und Mund",
  reiten: "Feuchtigkeit an seinen Hueften",
};

/* --------------------------------------------------------------- Auswahl */

export const leereWahl = () => ({
  spielart: "beide",
  sieSet: null,
  erSet: null,
  bilder: [],
  meine: [],
  ort: null,
  haltung: null,
  akt: null,
  tiefe: 1,
  toy: null,
  ausdruck: null,
  squirt: null,
  sperma: null,
  kopf: "verdeckt",
  cam: null,
  quelle: null,
  negativ: "",
});

function ankerFuer(w) {
  const a = txt(w.akt);
  const t = ["flach", "mittel", "tief"][Number(w.tiefe) || 0] ?? "mittel";
  if (/rimm|lecken_a/.test(a)) return ANAL_ANKER;
  if (a === "gurt") return t === "tief" ? PO_STRAP_ANKER : PO_ANKER;
  if (/dildo|plug/.test(a)) return t === "tief" ? PO_DILDO_ANKER : PO_ANKER;
  if (/anal|fingern_anal/.test(a)) return ANAL_ANKER;
  if (/prost/.test(a)) return PROST_ANKER;
  return TIEFE_ANKER[t] ?? "";
}

export function nachziehen(wahl) {
  const w = { ...leereWahl(), ...(wahl ?? {}) };
  w.spielart = txt(w.spielart) || "beide";
  w.ort = txt(w.ort) || null;
  w.kopf = txt(w.kopf) || "verdeckt";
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
  }
  if (!spermaMoeglich(w)) w.sperma = null;
  return w;
}

export function fehltListe(wahl) {
  const w = wahl ?? {};
  const fehlt = [];
  if (!txt(w.spielart)) fehlt.push("Spielart");
  if (!w.sieSet) fehlt.push("Sie");
  if (!allein(w) && !w.erSet) fehlt.push("Du");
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
  const base = sie[0] ?? null;
  const zweite = w.akt === "gurt" ? sie.slice(1, 2) : [];
  // Der Mann steht vorn, damit die Referenzreihenfolge ihn zuerst gewichtet.
  const maenner = allein(w) ? [] : er.slice(0, 2);
  const refs = [...maenner, ...zweite].filter((id) => id && id !== base);
  return { base, refs: [...new Set(refs)], er: maenner };
}

/* ------------------------------------------------------------- Promptbau */

function auftragSatz(w, h, a) {
  const f = FORMAT[formatFuer(w.cam)];
  return `${RAHMEN}, ${f}. Szene: ${h?.label ?? "Haltung"}, ${a?.label ?? "Akt"}.`;
}

function personenSatz(w) {
  const sie = "sie, schlank, lange braune Haare, helle Haut";
  const er = "er, Mitte dreissig, breite Schultern, kurzes dunkles Haar";
  if (allein(w)) return `${sie}, allein im Bild.`;
  if (w.spielart === "bei_mir") return `${sie} ist aktiv, ${er} liegt. ${sie}. ${er}.`;
  if (w.spielart === "bei_ihr") return `${er} ist aktiv, ${sie} liegt. ${sie}. ${er}.`;
  return `${sie}. ${er}.`;
}

export function buildPrompt(wahl, opt = {}) {
  const w = nachziehen(wahl);
  const an = {
    auftrag: true, personen: true, bindung: true, haltung: true, akt: true, koerper: true,
    umgebung: true, licht: true, kamera: true, rahmen: true, gesicht: true, haende: true,
    fluss: true, stil: true, ausschluss: true, ...opt,
  };
  const h = haltungVon(w.haltung);
  const a = AKT_MAP.get(txt(w.akt));
  const teile = [];

  if (an.auftrag) teile.push(auftragSatz(w, h, a));
  if (an.personen) teile.push(personenSatz(w));
  if (an.bindung && !allein(w)) teile.push(BINDUNG);
  if (an.haltung && h) teile.push(`${h.label}, ${a?.text ?? ""}.`);
  if (an.akt && a) teile.push(`Aktion: ${a.text}.`);
  if (an.koerper) teile.push(allein(w) ? "schlanker Koerper, sichtbare Wirbelsaeule, weiche Rundungen" : "Koerper dicht aneinander, Haut an Haut, sichtbare Muskelspannung");
  if (an.umgebung) teile.push(`Umgebung: ${ORT_TEXT[w.ort] ?? ortLabel(w.ort)}.`);
  if (an.licht) teile.push(ORT_AUSSEN.has(w.ort) ? LICHT_AUSSEN : LICHT_INNEN);

  if (an.kamera) {
    const cam = KAMERA_TEXT[w.cam] ?? "";
    const hinten = ["hinten", "over_shoulder"].includes(w.cam) ? "ihr Ruecken und ihr Becken im Vordergrund" : "";
    const anker = ankerFuer(w);
    teile.push([cam, hinten, anker].filter(Boolean).join(", ") + ".");
  }

  if (an.rahmen) teile.push(RAHMEN_TEXT + ".");
  if (an.gesicht) {
    const ausdruck = GESICHT[txt(w.ausdruck)] ?? "";
    if (w.kopf === "aus") teile.push("Kopf ausserhalb des Bildes.");
    else if (ausdruck) teile.push(`Gesicht: ${ausdruck}.`);
    else teile.push("Gesicht: ruhig, Mund leicht offen.");
  }
  if (an.haende) {
    const hd = [HAENDE[txt(w.akt)], txt(w.haende)].filter(Boolean).join(", ");
    if (hd) teile.push(`Haende: ${hd}.`);
  }
  if (an.fluss) {
    const f = FLUSS[txt(w.akt)];
    if (f) teile.push(`${f}.`);
  }
  if (w.squirt && SQUIRT.some((s) => s.id === w.squirt)) teile.push(`Squirt, ${w.squirt}.`);
  if (w.sperma && SPERMA.some((s) => s.id === w.sperma)) {
    const satz = { bauch: "er kommt auf ihren Bauch", ruecken: "er kommt auf ihren Ruecken", gesicht: "er kommt auf ihr Gesicht", mund: "er kommt in ihren Mund", drin: "er bleibt in ihr und kommt" }[w.sperma];
    if (satz) teile.push(`${satz}, sichtbar.`);
  }
  if (w.toy) {
    const t = TOYS.find((x) => x.id === w.toy)?.label ?? w.toy;
    const stufe = ["flach", "mittel", "tief"][Number(w.tiefe) || 0] ?? "mittel";
    teile.push(`Toy: ${t}, ${stufe} eingefuehrt, vollstaendig innen.`);
  }
  if (an.stil) teile.push(STIL_FEST + ".");
  if (an.ausschluss) teile.push(`Ausschluss: ${AUSSCHLUSS}.`);

  return teile.filter(Boolean).join(" ").replace(/\s+/g, " ").replace(/\s+\./g, ".").trim();
}

export function buildNeg(wahl) {
  const w = nachziehen(wahl);
  const a = txt(w.akt);
  const teile = [];
  if (/rimm|lecken_a/.test(a)) teile.push(NEGRIM, NEGRIM_HAND, NEGLECK_A);
  if (/anal|plug|fingern_anal|gurt/.test(a)) teile.push(NEGASS, NEGPO);
  if (/fingern_anal|gurt/.test(a)) teile.push(NEGPROST);
  if (/reiten|facesitting/.test(a)) teile.push(NEGFS);
  if (/blasen|handarbeit|rimmen_hand/.test(a)) teile.push(NEGHODEN);
  if (w.toy) teile.push(NEGTOY);
  else if (!allein(w)) teile.push(NEGTOYALLEIN);
  if (allein(w)) teile.push(...NEGALLEIN);
  else teile.push(NEGEINZEL);
  if (a !== "gurt") teile.push(NEGGURT);
  teile.push(...(allein(w) ? NEGHAAR_ALLEIN : NEGHAAR));
  if (w.toy === "kette") teile.push(...NEGKETTE);
  return teile.join(", ");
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
  "stil", "kamera", "rahmen", "licht", "umgebung", "haende", "fluss", "gesicht",
  "koerper", "haltung", "akt", "personen", "auftrag",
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
  for (const h of HALTUNGEN) {
    if (ids.has(h.id)) maengel.push("Haltung doppelt: " + h.id);
    ids.add(h.id);
    if (!h.orte.length) maengel.push("Haltung ohne Ort: " + h.id);
    if (!h.akt.length) maengel.push("Haltung ohne Akt: " + h.id);
    if (!h.cams.length) maengel.push("Haltung ohne Kamera: " + h.id);
    for (const a of h.akt) if (!AKT_MAP.has(a)) maengel.push("Unbekannter Akt " + a + " in " + h.id);
  }
  for (const a of AKTE) {
    if (!a.gut.length) maengel.push("Akt ohne Kamera: " + a.id);
    for (const c of a.gut) if (!CAM_MAP.has(c)) maengel.push("Unbekannte Kamera " + c);
  }
  for (const o of ORTE) {
    if (!positionenFuer(o.id, "beide").length && !positionenFuer(o.id, "allein").length) maengel.push("Ort ohne Haltung: " + o.id);
  }
  return maengel;
}

export default {
  GRENZE, NEG_MAX, ORTE, SPIELARTEN, CAMS, HALTUNGEN, AKTE, TOYS,
  buildPrompt, buildNeg, nachziehen, leereWahl, baueAlles, pruefeWahl,
  haltungVon, positionenFuer, akteFuerPosition, kamerasFuer, kamerasSortiert,
  ortLabel, camId, kameraText, formatFuer, allein, refPlan, PRUEFUNG,
};