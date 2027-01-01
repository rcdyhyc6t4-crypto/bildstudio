// src/lib/promptNeu.js
// Datenmodell und Promptbau. Die Haltung führt: sie trägt ihre Akte und die
// Orte, an denen sie überhaupt geht. Der Ort ist ein harter Filter.

/* ------------------------------------------------------------- Grenzen */

export const GRENZE = 3000;
export const NEG_MAX = 1500;

/* --------------------------------------------------------------- Listen */

// Array, dessen includes() auch Objekte gegen ihre id prüft. Damit laufen
// Prüfer (Strings) und Oberfläche (Objekte) gegen dieselbe Funktion.
class Liste extends Array {
  includes(x) {
    const k = typeof x === "string" ? x : x?.id;
    if (k == null) return super.includes(x);
    return this.some((v) => (typeof v === "string" ? v : v?.id) === k);
  }
}

const liste = (arr) => Liste.from(arr ?? []);

/* ------------------------------------------------------------------ Orte */

export const ORTE = [
  "bett",
  "sofa",
  "wald",
  "wiese",
  "strand",
  "see",
  "auto",
  "dusche",
  "bad",
  "kueche",
  "buero",
  "spiegel",
  "treppe",
  "hotel",
  "sauna",
  "fitness",
  "studio",
];

const ORT_LABEL = {
  bett: "Bett",
  sofa: "Sofa",
  wald: "Wald",
  wiese: "Wiese",
  strand: "Strand",
  see: "See",
  auto: "Auto",
  dusche: "Dusche",
  bad: "Badezimmer",
  kueche: "Küche",
  buero: "Büro",
  spiegel: "Spiegel",
  treppe: "Treppe",
  hotel: "Hotel",
  sauna: "Sauna",
  fitness: "Fitnessstudio",
  studio: "Studio",
};

export function ortLabel(ort) {
  const k = typeof ort === "string" ? ort.trim() : String(ort?.id ?? "").trim();
  if (!k) return "";
  if (ORT_LABEL[k]) return ORT_LABEL[k];
  return k.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());
}

const ORT_AUSSEN = new Set(["wald", "wiese", "strand", "see"]);

const ORT_TEXT = {
  bett: "breites Bett mit zerknittertem Leintuch, Kopfteil aus hellem Holz",
  sofa: "tiefes Sofa mit grobem Webstoff, Kissen in Reichweite",
  wald: "Waldboden mit Nadeln und Moos, Stämme im Hintergrund, Licht fällt in Streifen",
  wiese: "hohe Wiese mit Gräsern, die sich im Wind neigen",
  strand: "feiner Sand, Dünen im Hintergrund, Gischt in der Ferne",
  see: "flaches Ufer, Kiesel und Wasser, das gegen Steine läuft",
  auto: "Innenraum eines Wagens, umgelegte Sitze, beschlagene Scheiben",
  dusche: "geflieste Dusche, Glaswand, Wasser läuft über Fliesen",
  bad: "Badezimmer mit Waschbecken und Spiegel, Handtücher am Haken",
  kueche: "Küchenzeile mit Arbeitsplatte, kühles Licht auf Edelstahl",
  buero: "Schreibtisch mit Akten, Rollcontainer, Jalousien",
  spiegel: "großer Standspiegel, darin die Szene doppelt sichtbar",
  treppe: "Holzstufen mit Geländer, schmales Lichtband",
  hotel: "Hotelzimmer mit gemachten Betten, Vorhängen und Teppich",
  sauna: "Holzbänke in Stufen, aufsteigender Dampf, warmes Holzlicht",
  fitness: "Matte auf Gummiboden, Geräte an der Wand, Spiegelwand",
  studio: "neutraler Studioraum, grauer Papierhintergrund, weiches Licht",
};

export function orteFuerPosition(position) {
  const p = HALTUNGEN.find((h) => h.id === String(position ?? ""));
  return liste(p?.orte ?? []);
}

export function posturPasst(position, ort) {
  return orteFuerPosition(position).includes(String(ort ?? ""));
}

/* -------------------------------------------------------------- Gruppen */

export const GRUPPEN = ["wir", "bei_mir", "bei_ihr", "allein"];

const GRUPPE_LABEL = {
  wir: "Wir beide",
  bei_mir: "Sie bei mir",
  bei_ihr: "Ich bei ihr",
  allein: "Sie alleine",
};

export function gruppeLabel(g) {
  return GRUPPE_LABEL[String(g ?? "")] ?? String(g ?? "");
}

export const SPIELARTEN = ["beide", "bei_mir", "bei_ihr", "allein"];

export const WER_VON_SPIELART = {
  beide: "beide",
  bei_mir: "bei_mir",
  bei_ihr: "bei_ihr",
  allein: "allein",
};

export function gruppenFuer(wer) {
  const w = String(wer ?? "");
  if (w === "beide") return liste(["wir", "bei_mir", "bei_ihr"]);
  if (w === "allein") return liste(["allein"]);
  if (w === "bei_mir" || w === "bei_ihr") return liste([w]);
  return liste([]);
}

/* --------------------------------------------------------------- Kameras */

export const CAMS = [
  { id: "pov", label: "POV" },
  { id: "total", label: "Totale" },
  { id: "nah", label: "Nah" },
  { id: "dritter", label: "Dritter" },
  { id: "hinten", label: "Von hinten" },
  { id: "seite", label: "Seite" },
  { id: "oben", label: "Von oben" },
  { id: "unten", label: "Von unten" },
  { id: "rim", label: "Rimming nah" },
  { id: "rim_hand", label: "Rimming mit Hand" },
  { id: "rim_blasen", label: "Rimming und Blasen" },
  { id: "prost", label: "Prostata nah" },
  { id: "prost_blasen", label: "Prostata und Blasen" },
  { id: "allein", label: "Allein frontal" },
  { id: "allein_seite", label: "Allein seitlich" },
  { id: "spiegel", label: "Spiegel" },
  { id: "detail", label: "Detail" },
  { id: "over_shoulder", label: "Über die Schulter" },
];

export const HINTEN_KAMERA = ["hinten", "over_shoulder"];
export const RIM_KAMERA = ["rim"];
export const RIM_HAND_KAMERA = ["rim_hand"];
export const RIM_BLASEN_KAMERA = ["rim_blasen"];
export const PROST_KAMERA = ["prost"];
export const PROST_BLASEN_KAMERA = ["prost_blasen"];
export const ALLEIN_KAMERA = ["allein", "allein_seite"];

export const KAMERA_TEXT = {
  pov: "POV, die Kamera sitzt auf Augenhöhe des Mannes und blickt an seinem Körper vorbei",
  total: "Totale, beide Körper vollständig im Bild, viel Umgebung",
  nah: "nahe Aufnahme, Schwerpunkt auf der Verbindungsstelle",
  dritter: "dritte Person filmt aus kurzer Distanz, leichte Handbewegung",
  hinten: "Kamera hinter ihm, Blick über seinen Rücken auf ihren Körper",
  seite: "strenge Seitenansicht, beide Körper als Silhouette lesbar",
  oben: "Aufsicht von schräg oben, Körper liegen im Bild",
  unten: "Untersicht von der Matratze her, Blick nach oben",
  rim: "Kamera tief auf Höhe des Anus, Zunge und Ringmuskel scharf",
  rim_hand: "Kamera tief, Zunge am Anus, eine Hand greift daneben",
  rim_blasen: "Kamera tief, Zunge am Anus, das Glied hängt seitlich ins Bild",
  prost: "Kamera tief, Finger am Anus, Druckrichtung sichtbar",
  prost_blasen: "Kamera tief, Finger am Anus, das Glied im Vordergrund",
  allein: "frontale Kamera auf Augenhöhe, sie allein im Bild",
  allein_seite: "seitliche Kamera, sie allein, Körperlinie betont",
  spiegel: "Kamera über den Spiegel geführt, sie und ihr Spiegelbild",
  detail: "Detailaufnahme ohne Gesicht, nur die Verbindungsstelle",
  over_shoulder: "Kamera über ihre Schulter, Blick an ihrem Rücken hinab",
};

/* ---------------------------------------------------------------- Anker */

export const TIEFE_ANKER = {
  flach: "nur die Eichel ist eingeführt, der Schaft liegt frei",
  mittel: "etwa zur Hälfte eingeführt, der Rest bleibt sichtbar",
  tief: "bis zum Anschlag eingeführt, die Schambehaarung liegt an",
};

export const ANAL_ANKER =
  "die Zungenspitze liegt am Anus an und schiebt den Ringmuskel leicht auf";

export const PO_ANKER = "die Fingerkuppe kreist am Anus, der Ringmuskel gibt nach";

export const PROST_ANKER = "der Finger gleitet in den Anus und drückt nach vorn zur Prostata";

export const PO_DILDO_ANKER = "der Dildo sitzt im Anus, der Ringmuskel liegt straff an";

export const PO_STRAP_ANKER = "der Strap sitzt im Anus, der Gurt liegt an ihren Hüften an";

export const D_ZUNGE = "zungen";
export const D_PROST = "finger";
export const D_STRAP = "strap";

/* ----------------------------------------------------------------- Akte */

const AKT = (id, label, wer, text, gut, toys = []) => ({
  id,
  label,
  wer,
  text,
  gut,
  toys,
  toString() {
    return this.id;
  },
});

export const AKTE = [
  // wir beide
  AKT("ficken", "Missionar stoßen", "beide", "er liegt zwischen ihren Beinen und stößt in sie", ["pov", "seite", "nah", "total", "oben", "dritter", "over_shoulder"], ["vibrator"]),
  AKT("ficken_langsam", "Missionar langsam", "beide", "er schiebt sich langsam und tief in sie", ["pov", "seite", "nah", "total"], ["vibrator"]),
  AKT("ficken_tief", "Missionar tief", "beide", "er stößt hart und tief, ihre Hüften heben sich", ["pov", "nah", "seite", "unten"], []),
  AKT("halten_still", "nur halten", "beide", "er bleibt tief in ihr und hält still, beide atmen", ["nah", "seite", "detail", "total"], []),
  AKT("doggy", "Doggy", "beide", "er kniet hinter ihr und stößt zu, ihre Hüften schwingen", ["hinten", "over_shoulder", "pov", "seite", "total", "oben"], ["vibrator"]),
  AKT("doggy_haare", "Doggy mit Haaren", "beide", "er hält ihr Haar und zieht den Kopf leicht zurück", ["hinten", "over_shoulder", "total"], []),
  AKT("doggy_tief", "Doggy tief", "beide", "er zieht sie an den Hüften heran und stößt tief", ["hinten", "nah", "over_shoulder"], []),
  AKT("loeffel", "Löffelchen", "beide", "beide liegen seitlich, er dringt von hinten in sie", ["seite", "oben", "nah", "total"], []),
  AKT("reiten", "sie reitet", "beide", "sie sitzt auf ihm und bewegt sich auf und ab", ["pov", "seite", "nah", "total", "oben"], ["vibrator"]),
  AKT("reiten_rueck", "sie reitet rückwärts", "beide", "sie sitzt mit dem Rücken zu ihm und führt ihn ein", ["seite", "pov", "total"], []),
  AKT("stehen_hinten", "stehend von hinten", "beide", "er steht hinter ihr und dringt im Stand in sie", ["hinten", "over_shoulder", "seite", "total"], []),
  // sie bei mir
  AKT("rimmen", "Rimming", "bei_mir", "sie leckt mit der Zunge an seinem Anus", ["rim", "pov", "nah", "seite"], []),
  AKT("rimmen_hand", "Rimming mit Hand", "bei_mir", "ihre Zunge arbeitet am Anus, ihre Hand umfasst das Glied", ["rim_hand", "nah", "seite"], []),
  AKT("blasen", "Blasen", "bei_mir", "sie nimmt ihn in den Mund und arbeitet am Schaft", ["pov", "nah", "seite", "detail"], []),
  AKT("blasen_tief", "Blasen tief", "bei_mir", "sie nimmt ihn bis zum Anschlag in den Mund", ["pov", "nah", "detail"], []),
  AKT("handarbeit", "Handarbeit", "bei_mir", "sie umfasst den Schaft und arbeitet mit der Hand", ["detail", "nah", "pov"], []),
  AKT("facesitting", "sie sitzt auf seinem Gesicht", "bei_mir", "sie sitzt auf ihm, seine Zunge arbeitet an ihr", ["unten", "pov", "total", "nah"], []),
  // ich bei ihr
  AKT("lecken_p", "Lecken", "bei_ihr", "er leckt mit der Zunge über ihre Scham", ["pov", "nah", "oben", "seite"], []),
  AKT("lecken_a", "Anilingus an ihr", "bei_ihr", "seine Zunge arbeitet an ihrem Anus", ["rim", "pov", "nah", "oben"], []),
  AKT("fingern", "Fingern", "bei_ihr", "seine Finger gleiten in sie", ["detail", "nah", "pov", "seite"], ["vibrator"]),
  AKT("fingern_anal", "Anal fingern", "bei_ihr", "sein Finger gleitet in ihren Anus", ["detail", "rim", "nah"], ["plug"]),
  AKT("anal", "Anal", "bei_ihr", "er dringt von hinten in ihren Anus ein", ["hinten", "over_shoulder", "nah", "seite", "pov"], ["vibrator"]),
  AKT("anal_tief", "Anal tief", "bei_ihr", "er stößt tief in ihren Anus", ["hinten", "nah", "over_shoulder"], []),
  AKT("dildo", "Dildo", "bei_ihr", "er führt den Dildo in sie ein", ["detail", "nah", "pov", "seite"], ["plug", "dildo"]),
  AKT("plug", "Plug", "bei_ihr", "er schiebt den Plug in ihren Anus", ["detail", "hinten", "nah"], ["plug", "dildo"]),
  AKT("pegging", "Pegging", "bei_ihr", "sie dringt mit dem Strap in ihn ein", ["seite", "hinten", "total", "nah"], ["strap"]),
  // sie allein
  AKT("liegen_spreizen", "liegen, Beine offen", "allein", "sie liegt mit geöffneten Beinen da", ["allein", "oben", "allein_seite", "detail"], ["vibrator", "dildo"]),
  AKT("sitzen_spreizen", "sitzen, Beine offen", "allein", "sie sitzt breitbeinig und lehnt sich zurück", ["allein", "allein_seite", "nah", "spiegel"], ["vibrator"]),
  AKT("stehen_spiegel", "stehen am Spiegel", "allein", "sie steht vor dem Spiegel und mustert sich", ["spiegel", "allein", "total"], []),
  AKT("knien_toy", "knien mit Toy", "allein", "sie kniet und führt das Toy ein", ["allein_seite", "detail", "nah"], ["dildo", "plug"]),
  AKT("liegen_toy", "liegen mit Toy", "allein", "sie liegt und arbeitet mit dem Toy", ["allein", "detail", "oben"], ["dildo", "plug", "vibrator"]),
];

const AKT_MAP = new Map(AKTE.map((a) => [a.id, a]));

export const GUT = Object.fromEntries(AKTE.map((a) => [a.id, a.gut]));

export const REQ = Object.fromEntries(
  AKTE.map((a) => {
    const r = [];
    if (/rimm|lecken_a|anal|plug|pegging|fingern_anal/.test(a.id)) r.push("anker");
    if (a.wer === "allein") r.push("allein");
    return [a.id, r];
  }),
);

export const VORRANG = Object.fromEntries(AKTE.map((a) => [a.id, a.gut]));

export function aktLabel(akt) {
  return AKT_MAP.get(String(akt ?? ""))?.label ?? "";
}

export function aktText(akt) {
  return AKT_MAP.get(String(akt ?? ""))?.text ?? "";
}

export function aktPasst(akt, wer) {
  const rec = AKT_MAP.get(String(akt ?? ""));
  if (!rec) return false;
  const w = String(wer ?? "");
  if (w === "beide") return rec.wer !== "allein";
  if (w === "allein") return rec.wer === "allein";
  return rec.wer === w;
}

export const werPasstAkt = aktPasst;

export function akteFuerSpielart(wer) {
  return liste(AKTE.filter((a) => aktPasst(a.id, wer)));
}

/* ------------------------------------------------------------ Haltungen */

const ST = (id, label, gruppe, orte, akt) => ({
  id,
  label,
  gruppe,
  orte,
  akt,
  toString() {
    return this.id;
  },
});

export const HALTUNGEN = [
  // wir beide
  ST("missio", "Missionar", "wir", ["bett", "sofa", "wiese", "strand", "hotel", "studio", "sauna", "fitness"], ["ficken", "ficken_langsam", "ficken_tief", "halten_still"]),
  ST("missio_beine_hoch", "Missionar, Beine hoch", "wir", ["bett", "sofa", "hotel"], ["ficken", "ficken_tief", "halten_still"]),
  ST("doggy", "Doggy", "wir", ["bett", "sofa", "wald", "kueche", "buero", "hotel", "studio", "fitness"], ["doggy", "doggy_haare", "doggy_tief"]),
  ST("doggy_stehend", "Doggy im Stand", "wir", ["dusche", "spiegel", "treppe", "wald", "buero", "auto"], ["doggy", "doggy_tief", "stehen_hinten"]),
  ST("loeffel", "Löffelchen", "wir", ["bett", "sofa", "hotel"], ["loeffel", "halten_still"]),
  ST("reiten", "sie reitet", "wir", ["bett", "sofa", "hotel", "sauna"], ["reiten", "reiten_rueck", "halten_still"]),
  ST("stehen_vorn", "stehend von vorn", "wir", ["dusche", "spiegel", "treppe", "wald", "see"], ["stehen_hinten", "ficken_langsam"]),
  // sie bei mir
  ST("rimmen", "Rimming", "bei_mir", ["bett", "sofa", "wiese", "hotel", "sauna"], ["rimmen", "rimmen_hand"]),
  ST("rimmen_knie", "Rimming, er kniend", "bei_mir", ["bett", "sofa", "wiese", "dusche"], ["rimmen", "rimmen_hand"]),
  ST("blasen", "Blasen", "bei_mir", ["bett", "sofa", "dusche", "auto", "buero", "hotel", "studio", "sauna"], ["blasen", "blasen_tief", "handarbeit"]),
  ST("blasen_knie", "Blasen, sie kniend", "bei_mir", ["bett", "sofa", "dusche", "buero", "wald", "studio"], ["blasen", "blasen_tief"]),
  ST("facesitting", "sie sitzt auf seinem Gesicht", "bei_mir", ["bett", "sofa", "wiese", "hotel", "sauna", "studio"], ["facesitting"]),
  ST("handarbeit", "Handarbeit", "bei_mir", ["auto", "buero", "kueche", "bett", "sofa", "studio"], ["handarbeit"]),
  // ich bei ihr
  ST("lecken", "Lecken", "bei_ihr", ["bett", "sofa", "wiese", "strand", "hotel", "sauna"], ["lecken_p"]),
  ST("lecken_knie", "Lecken, er kniend", "bei_ihr", ["bett", "sofa", "wiese", "dusche", "hotel"], ["lecken_p"]),
  ST("anilingus", "Anilingus an ihr", "bei_ihr", ["bett", "sofa", "wiese", "hotel", "sauna"], ["lecken_a"]),
  ST("fingern", "Fingern", "bei_ihr", ["auto", "buero", "kueche", "spiegel", "treppe", "bett", "sofa"], ["fingern", "fingern_anal"]),
  ST("anal_doggy", "Anal von hinten", "bei_ihr", ["bett", "sofa", "hotel", "wiese", "studio"], ["anal", "anal_tief"]),
  ST("anal_missio", "Anal im Missionar", "bei_ihr", ["bett", "sofa", "hotel"], ["anal", "anal_tief"]),
  ST("toy", "Toy-Einsatz", "bei_ihr", ["bett", "sofa", "dusche", "hotel", "studio"], ["dildo", "plug"]),
  ST("pegging", "Pegging", "bei_ihr", ["bett", "sofa", "hotel", "studio"], ["pegging"]),
  // sie allein
  ST("allein_liegen", "liegen", "allein", ["bett", "sofa", "wiese", "strand"], ["liegen_spreizen", "liegen_toy"]),
  ST("allein_sitzen", "sitzen", "allein", ["bett", "sofa", "buero", "auto", "sauna"], ["sitzen_spreizen"]),
  ST("allein_stehen", "stehen", "allein", ["spiegel", "bad", "dusche", "studio"], ["stehen_spiegel"]),
  ST("allein_knien", "knien", "allein", ["bett", "sofa", "studio"], ["knien_toy"]),
];

const ST_MAP = new Map(HALTUNGEN.map((h) => [h.id, h]));

export function positionLabel(position) {
  return ST_MAP.get(String(position ?? ""))?.label ?? "";
}

export function positionenFuer(ort, wer) {
  const o = String(ort ?? "");
  const gruppen = gruppenFuer(wer);
  if (!o || !gruppen.length) return liste([]);
  return liste(HALTUNGEN.filter((h) => h.orte.includes(o) && gruppen.includes(h.gruppe)));
}

export function positionenFuerAkt(akt) {
  const a = String(akt ?? "");
  return liste(HALTUNGEN.filter((h) => h.akt.includes(a)));
}

export function haltungenFuer(gruppe, ort) {
  const g = String(gruppe ?? "");
  const o = String(ort ?? "");
  if (!g) return liste([]);
  return liste(HALTUNGEN.filter((h) => h.gruppe === g && (!o || h.orte.includes(o))));
}

export function akteFuerPosition(position) {
  const st = ST_MAP.get(String(position ?? ""));
  if (!st) return liste([]);
  return liste(st.akt.map((id) => AKT_MAP.get(id)).filter(Boolean));
}

/* -------------------------------------------------------------- Kameras */

export function kamerasSortiert(akt) {
  const a = String(akt ?? "");
  return liste((GUT[a] ?? []).map((id) => CAMS.find((c) => c.id === id)).filter(Boolean));
}

export function kamerasFuer(position, akt) {
  const st = ST_MAP.get(String(position ?? ""));
  if (!st) return liste([]);
  if (!st.akt.includes(String(akt ?? ""))) return liste([]);
  return kamerasSortiert(akt);
}

export function kameraTauglich(kamera, position, akt) {
  return kamerasFuer(position, akt).includes(String(kamera ?? ""));
}

export function kameraNach(kamera) {
  return CAMS.find((c) => c.id === String(kamera ?? "")) ?? null;
}

export const SICHTBAR = Object.fromEntries(
  CAMS.map((c) => {
    const a = [];
    if (RIM_KAMERA.includes(c.id) || RIM_HAND_KAMERA.includes(c.id)) a.push("loch_a");
    if (HINTEN_KAMERA.includes(c.id)) a.push("hinten");
    if (ALLEIN_KAMERA.includes(c.id)) a.push("allein");
    return [c.id, a];
  }),
);

export function zeigbar(kamera, akt) {
  return (GUT[String(akt ?? "")] ?? []).includes(String(kamera ?? ""));
}

export function beispiel(kamera) {
  return "/cams/" + String(kamera ?? "") + ".jpg";
}

/* ----------------------------------------------------------------- Toys */

export const TOYS = [
  { id: "vibrator", label: "Vibrator" },
  { id: "plug", label: "Plug" },
  { id: "dildo", label: "Dildo" },
  { id: "kette", label: "Liebeskugeln" },
  { id: "strap", label: "Strap" },
];

export function toysFuer(position, akt) {
  const a = String(akt ?? "");
  const erlaubt = AKT_MAP.get(a)?.toys ?? [];
  if (!erlaubt.length) return liste([]);
  return liste(
    TOYS.filter((t) => {
      if (!erlaubt.includes(t.id)) return false;
      if (t.id === "vibrator" && /anal|plug|fingern_anal|pegging/.test(a)) return false;
      if (t.id === "strap" && a !== "pegging") return false;
      return true;
    }),
  );
}

export function tiefenFuer(toy) {
  const t = String(toy ?? "");
  if (t === "strap") return liste([{ id: "mittel", label: "mittel" }, { id: "tief", label: "tief" }]);
  if (t === "plug" || t === "dildo") {
    return liste([
      { id: "flach", label: "flach" },
      { id: "mittel", label: "mittel" },
      { id: "tief", label: "tief" },
    ]);
  }
  if (t === "vibrator" || t === "kette") {
    return liste([{ id: "flach", label: "flach" }, { id: "mittel", label: "mittel" }]);
  }
  return liste([]);
}

/* ------------------------------------------------------------- Personen */

export const ER_LABEL = "der Mann";
export const SIE_LABEL = "die Frau";

export const ER_PHRASE = "er, Mitte dreißig, breite Schultern, kurzes dunkles Haar";
export const SIE_PHRASE = "sie, schlank, lange braune Haare, helle Haut";

export const PAAR = {
  missio: "missio_beine_hoch",
  missio_beine_hoch: "missio",
  doggy: "doggy_stehend",
  doggy_stehend: "doggy",
  loeffel: "reiten",
  reiten: "loeffel",
  stehen_vorn: "doggy_stehend",
  rimmen: "rimmen_knie",
  rimmen_knie: "rimmen",
  blasen: "blasen_knie",
  blasen_knie: "blasen",
  facesitting: "handarbeit",
  handarbeit: "facesitting",
  lecken: "lecken_knie",
  lecken_knie: "lecken",
  anilingus: "lecken",
  fingern: "anilingus",
  anal_doggy: "anal_missio",
  anal_missio: "anal_doggy",
  toy: "pegging",
  pegging: "toy",
  allein_liegen: "allein_sitzen",
  allein_sitzen: "allein_liegen",
  allein_stehen: "allein_knien",
  allein_knien: "allein_stehen",
};

export const PAAR_REV = Object.fromEntries(Object.entries(PAAR).map(([a, b]) => [b, a]));

/* ------------------------------------------------------------- Negativ */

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
export const NEGALLEIN = "zweite Person im Bild";
export const NEGGURT = "Gurt sichtbar";

export const AUSSCHLUSS =
  "kein Text, kein Wasserzeichen, keine Collage, kein Rahmen, keine Verzerrung, keine zusätzlichen Gliedmaßen, kein Doppelbild, keine Überschärfung";

export const STIL_FEST =
  "fotorealistisch, 35mm, natürliche Hautstruktur, feine Poren, realistischer Schweißglanz, kein Render-Look, kein CGI";

export const LICHT_INNEN =
  "weiches Seitenlicht aus einer Lampe, warme Schatten, dunkle Ecken";

export const LICHT_AUSSEN =
  "natürliches Tageslicht, tief stehende Sonne, lange Schatten, Streulicht";

export const RAHMEN = "ein einzelnes fotografisches Bild, keine Collage, kein Text";

export const RAHMEN_TEXT =
  "der Bildrand schneidet knapp, die Körper füllen das Bild, keine leeren Zonen";

const GESICHT = "ihr Blick gesenkt, Mund leicht offen, errötete Wangen";

const HAENDE = {
  rimmen: "eine Hand liegt an seiner Hüfte, die andere stützt sie ab",
  rimmen_hand: "eine Hand umfasst seinen Schaft, die andere liegt an seiner Hüfte",
  lecken_a: "beide Hände spreizen ihre Backen",
  lecken_p: "seine Hände liegen an ihren Oberschenkeln",
  fingern: "eine Hand liegt flach auf ihrem Bauch",
  fingern_anal: "eine Hand spreizt ihre Backe",
  plug: "eine Hand hält den Plug",
  dildo: "eine Hand führt den Dildo",
  pegging: "seine Hände stützen sich auf dem Boden ab",
  ficken: "seine Hände liegen neben ihren Schultern",
  doggy: "seine Hände liegen an ihren Hüften",
  doggy_haare: "eine Hand hält ihr Haar, die andere liegt an ihrer Hüfte",
  facesitting: "seine Hände liegen an ihren Oberschenkeln",
  blasen: "eine Hand liegt an seinem Schaft",
  handarbeit: "eine Hand liegt an seiner Hüfte",
  reiten: "seine Hände liegen an ihren Hüften",
  liegen_toy: "eine Hand hält das Toy",
  knien_toy: "eine Hand stützt sie ab",
};

const FLUSS = {
  ficken: "Schweiß auf beiden Rücken, Feuchtigkeit an der Verbindungsstelle",
  ficken_tief: "Schweißperlen, Feuchtigkeit läuft an ihrer Innenseite herab",
  doggy: "Feuchtigkeit an ihren Schenkeln, Schweiß im Nacken",
  doggy_tief: "Feuchtigkeit tropft, Schweiß auf ihren Schulterblättern",
  anal: "etwas Gleitmittel am Ringmuskel, glänzend",
  anal_tief: "Gleitmittel läuft herab, Ringmuskel glänzt",
  pegging: "Gleitmittel am Strap, glänzend",
  rimmen: "Speichel am Anus, glänzend",
  rimmen_hand: "Speichel am Anus, Speichelfaden am Schaft",
  lecken_a: "Speichel am Anus, glänzend",
  lecken_p: "Feuchtigkeit an ihren Schamlippen, glänzend",
  blasen: "Speichel am Schaft, glänzend",
  blasen_tief: "Speichel läuft ihm über die Hoden",
  fingern: "Feuchtigkeit an ihren Fingern, glänzend",
  facesitting: "Feuchtigkeit an seinem Kinn und Mund",
  reiten: "Feuchtigkeit an seinen Hüften",
};

const handText = (akt) => HAENDE[String(akt ?? "")] ?? "";

/* ------------------------------------------------------------ Promptbau */

function auftragSatz(w, st, a) {
  const format =
    w.aspekt === "16:9" ? "Querformat" : w.aspekt === "4:3" ? "leichtes Querformat" : "Hochformat";
  const pos = st?.label ?? "Haltung";
  const akt = a?.label ?? "Akt";
  return RAHMEN + ", " + format + ". Szene: " + pos + ", " + akt + ".";
}

function personenSatz(w) {
  if (w.wer === "allein") return SIE_PHRASE + ", allein im Bild.";
  if (w.gruppe === "bei_mir") {
    return SIE_PHRASE + " ist aktiv, " + ER_PHRASE + " liegt. " + SIE_PHRASE + ". " + ER_PHRASE + ".";
  }
  if (w.gruppe === "bei_ihr") {
    return ER_PHRASE + " ist aktiv, " + SIE_PHRASE + " liegt. " + SIE_PHRASE + ". " + ER_PHRASE + ".";
  }
  return SIE_PHRASE + ". " + ER_PHRASE + ".";
}

export function buildPrompt(wahl, opt = {}) {
  const w = wahl ?? {};
  const an = {
    auftrag: true,
    personen: true,
    haltung: true,
    akt: true,
    koerper: true,
    umgebung: true,
    licht: true,
    kamera: true,
    rahmen: true,
    gesicht: true,
    haende: true,
    fluss: true,
    stil: true,
    ausschluss: true,
    ...opt,
  };

  const st = ST_MAP.get(String(w.position ?? ""));
  const a = AKT_MAP.get(String(w.akt ?? ""));
  const ort = String(w.ort ?? "");
  const teile = [];

  if (an.auftrag) teile.push(auftragSatz(w, st, a));
  if (an.personen) teile.push(personenSatz(w));
  if (an.haltung && st) teile.push(st.label + ", " + (a?.text ?? "") + ".");
  if (an.akt && a) teile.push("Aktion: " + a.text + ".");

  if (an.koerper) {
    teile.push(
      w.wer === "allein"
        ? "schlanker Körper, sichtbare Wirbelsäule, weiche Rundungen"
        : "Körper dicht aneinander, Haut an Haut, sichtbare Muskelspannung",
    );
  }

  if (an.umgebung) teile.push("Umgebung: " + (ORT_TEXT[ort] ?? ortLabel(ort)) + ".");

  if (an.licht) teile.push(ORT_AUSSEN.has(ort) ? LICHT_AUSSEN : LICHT_INNEN);

  if (an.kamera) {
    const aktId = String(w.akt ?? "");
    const anker = /rimm|lecken_a/.test(aktId)
      ? ANAL_ANKER
      : /pegging/.test(aktId)
        ? PO_STRAP_ANKER
        : /plug|dildo/.test(aktId)
          ? PO_DILDO_ANKER
          : /anal|fingern_anal/.test(aktId)
            ? ANAL_ANKER
            : (TIEFE_ANKER[String(w.tiefe ?? "")] ?? "");
    const cam = KAMERA_TEXT[String(w.kamera ?? "")] ?? "";
    const hinten = HINTEN_KAMERA.includes(String(w.kamera ?? ""))
      ? "ihr Rücken und ihr Becken im Vordergrund"
      : "";
    teile.push([cam, hinten, anker].filter(Boolean).join(", ") + ".");
  }

  if (an.rahmen) teile.push(RAHMEN_TEXT + ".");

  if (an.gesicht) {
    teile.push(
      w.wer === "allein"
        ? "Gesicht: Blick in die Kamera, Lippen leicht geöffnet."
        : "Gesicht: " + GESICHT + ".",
    );
  }

  if (an.haende) {
    const h = [handText(w.akt), String(w.haende ?? "").trim()].filter(Boolean).join(", ");
    if (h) teile.push("Hände: " + h + ".");
  }

  if (an.fluss) {
    const f = FLUSS[String(w.akt ?? "")];
    if (f) teile.push(f + ".");
  }

  if (an.stil) teile.push(STIL_FEST + ".");

  if (w.toy) {
    const toyLabel = TOYS.find((t) => t.id === String(w.toy))?.label ?? String(w.toy);
    teile.push(
      "Toy: " + toyLabel + (w.tiefe ? ", " + w.tiefe + " eingeführt" : "") + ", vollständig eingeführt.",
    );
  }

  if (an.ausschluss) teile.push("Ausschluss: " + AUSSCHLUSS + ".");

  return teile
    .filter(Boolean)
    .join(" ")
    .replace(/\s+/g, " ")
    .replace(/\s+\./g, ".")
    .trim();
}

export function buildNeg(wahl) {
  const w = wahl ?? {};
  const a = String(w.akt ?? "");
  const teile = [];

  if (/rimm|lecken_a/.test(a)) teile.push(NEGRIM, NEGRIM_HAND, NEGLECK_A);
  if (/anal|plug|fingern_anal|pegging/.test(a)) teile.push(NEGASS, NEGPO);
  if (/fingern_anal|pegging/.test(a)) teile.push(NEGPROST);
  if (/reiten|facesitting/.test(a)) teile.push(NEGFS);
  if (/blasen|handarbeit|rimmen_hand/.test(a)) teile.push(NEGHODEN);
  if (w.toy) teile.push(NEGTOY);
  else if (w.wer !== "allein") teile.push(NEGTOYALLEIN);
  if (w.wer === "allein") teile.push(NEGALLEIN);
  else teile.push(NEGEINZEL);
  if (!/pegging/.test(a)) teile.push(NEGGURT);

  return teile.join(", ");
}

/* ------------------------------------------------------------- Rückfall */

export const RUECKFALL = Object.freeze([
  "stil",
  "kamera",
  "rahmen",
  "licht",
  "umgebung",
  "haende",
  "fluss",
  "gesicht",
  "koerper",
  "haltung",
  "akt",
  "personen",
  "auftrag",
]);

/* ------------------------------------------------------------- Prüfung */

export function PRUEFUNG() {
  const maengel = [];
  const ids = new Set();

  if (GRENZE > 9000) maengel.push("GRENZE über dem Modelllimit");
  if (NEG_MAX >= GRENZE) maengel.push("NEG_MAX nicht kleiner als GRENZE");

  for (const h of HALTUNGEN) {
    if (ids.has(h.id)) maengel.push("Haltung doppelt: " + h.id);
    ids.add(h.id);
    if (!h.orte.length) maengel.push("Haltung ohne Ort: " + h.id);
    if (!h.akt.length) maengel.push("Haltung ohne Akt: " + h.id);
    if (!GRUPPEN.includes(h.gruppe)) maengel.push("Haltung ohne Gruppe: " + h.id);
    for (const a of h.akt) {
      if (!AKT_MAP.has(a)) maengel.push("Unbekannter Akt " + a + " in " + h.id);
      else if (AKT_MAP.get(a).wer !== h.gruppe && h.gruppe !== "wir") {
        maengel.push("Akt " + a + " gehört nicht zur Gruppe " + h.gruppe);
      }
    }
  }

  for (const a of AKTE) {
    if (!a.gut.length) maengel.push("Akt ohne Kamera: " + a.id);
    for (const c of a.gut) {
      if (!CAMS.some((x) => x.id === c)) maengel.push("Unbekannte Kamera " + c + " bei " + a.id);
    }
    if (a.wer !== "allein") {
      const erste = positionenFuerAkt(a.id)[0];
      if (erste && !PAAR[erste.id]) maengel.push("Akt ohne Paar: " + a.id);
    }
  }

  for (const [a, b] of Object.entries(PAAR)) {
    if (!ST_MAP.has(a)) maengel.push("Paar verweist auf unbekannte Haltung " + a);
    if (!ST_MAP.has(b)) maengel.push("Paar verweist auf unbekannte Haltung " + b);
    if (PAAR_REV[b] !== a) maengel.push("Paar nicht gegenseitig: " + a + " / " + b);
  }

  for (const o of ORTE) {
    if (!positionenFuer(o, "beide").length && !positionenFuer(o, "allein").length) {
      maengel.push("Ort ohne jede Haltung: " + o);
    }
  }

  return maengel;
}

export default {
  GRENZE,
  NEG_MAX,
  ORTE,
  GRUPPEN,
  SPIELARTEN,
  CAMS,
  HALTUNGEN,
  AKTE,
  TOYS,
  buildPrompt,
  buildNeg,
  positionenFuer,
  akteFuerPosition,
  kamerasFuer,
  haltungenFuer,
  ortLabel,
  PRUEFUNG,
};