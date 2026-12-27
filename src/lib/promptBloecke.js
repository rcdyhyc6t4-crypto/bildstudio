// promptBloecke.js
// Datenblöcke für den Baukasten. IDs sind Strings, Tiefen sind Zahlen.

const o = (id, label) => ({ id, label });
const NEU = (id) => o(id, "—");

export const alsListe = (roh, leer) =>
  new Proxy(roh, {
    get(z, s, r) {
      if (s === "find") return (fn, ctx) => z.find(fn, ctx) || leer;
      if (s === "findIndex") return (fn, ctx) => {
        const i = z.findIndex(fn, ctx);
        return i < 0 ? 0 : i;
      };
      if (s === "at") return (i) => z.at(i) || leer;
      if (s in z) return Reflect.get(z, s, r);
      if (typeof s === "string" && /^\d+$/.test(s)) return leer;
      return undefined;
    },
  });

export const GRENZE = 1000;
export const NEG_MAX = 600;

/* ---------- Feldreihenfolge ---------- */
export const BLOECKE = [
  { key: "art", nr: 1, label: "Was passiert", hilfe: "Erst die Handlung, dann alles andere." },
  { key: "werkzeug", nr: 2, label: "Womit", hilfe: "Nur was zur Handlung passt." },
  { key: "tiefe", nr: 3, label: "Wie tief", hilfe: "Von oben sind die tiefen Stufen nicht zu sehen." },
  { key: "bild", nr: 4, label: "Was zeigt das Bild", hilfe: "Wer ist im Bild, wer nicht." },
  { key: "ort", nr: 5, label: "Wo", hilfe: "" },
  { key: "stellung", nr: 6, label: "Haltung", hilfe: "Bestimmt den Winkel vor." },
  { key: "haende", nr: 7, label: "Hände", hilfe: "Was die Hände tun." },
  { key: "quelle", nr: 8, label: "Wer filmt", hilfe: "Bestimmt die möglichen Winkel." },
  { key: "kamera", nr: 9, label: "Kamerawinkel", hilfe: "" },
  { key: "aufnahme", nr: 10, label: "Aufnahme", hilfe: "" },
  { key: "gesicht", nr: 11, label: "Gesicht", hilfe: "" },
  { key: "kleidung", nr: 12, label: "Kleidung", hilfe: "" },
  { key: "fluessigkeit", nr: 13, label: "Flüssigkeit", hilfe: "" },
  { key: "licht", nr: 14, label: "Licht", hilfe: "" },
  { key: "zusatz", nr: 15, label: "Freitext", hilfe: "Wird unverändert angehängt." },
];

/* ---------- Werkzeuge ---------- */
export const WERKZEUGE = {
  keins: { label: "ohne" },
  finger: { label: "Finger" },
  dildo: { label: "Dildo" },
  vibrator: { label: "Vibrator" },
  plug: { label: "Plug" },
  strap: { label: "Strapon" },
  oel: { label: "Öl" },
};

/* ---------- Aktionen ---------- */
const art = (id, label, werkzeuge) => ({ id, label, werkzeuge });

const ART_ROH = [
  art("vag", "Vaginal", ["keins", "finger", "dildo", "oel"]),
  art("rei", "Reiten", ["keins", "oel"]),
  art("dg", "Doggy", ["keins", "finger", "dildo", "oel"]),
  art("dga", "Doggy anal", ["keins", "oel"]),
  art("anal", "Anal", ["keins", "oel"]),
  art("an", "Anal bei ihr", ["keins", "oel"]),
  art("anal_ihm", "Anal bei dir", ["keins", "oel"]),
  art("rim", "Rimming", ["keins"]),
  art("af", "Anal mit dem Finger", ["finger"]),
  art("ad", "Anal mit dem Toy", ["dildo", "vibrator", "plug"]),
  art("as", "Anal mit dem Strapon", ["strap"]),
  art("solo", "Solo", ["finger", "dildo", "vibrator"]),
  art("hand", "Mit der Hand", ["keins", "oel"]),
  art("oral", "Oral", ["keins"]),
  art("lecken", "Lecken", ["keins"]),
  art("fingern", "Fingern", ["finger"]),
  art("dildo", "Mit dem Toy", ["dildo", "vibrator", "plug"]),
  art("brueste", "Brüste", ["keins", "oel"]),
  art("schenkel", "Schenkel", ["keins", "oel"]),
  art("stehen_bett", "Stehend am Bett", ["keins", "oel"]),
  art("zwei_maenner", "Zwei Männer", ["keins", "oel"]),
];

export const LEER_ART = { id: "leer_art", label: "—", werkzeuge: [] };

export const ART = alsListe(ART_ROH, LEER_ART);
export const ART_ORDER = ART_ROH.map((a) => a.id);
export const ART_LISTE = ART_ROH;

/* ---------- Tiefen (Zahlen) ---------- */
const stufe = (index, label) => ({ index, label });

const LEITER = {
  penis: [stufe(0, "nur die Spitze"), stufe(1, "Eichelkranz"), stufe(2, "halb"), stufe(3, "tief"), stufe(4, "ganz")],
  finger: [stufe(0, "Fingerspitze"), stufe(1, "erster Finger bis zum ersten Glied"), stufe(2, "zwei Finger halb"), stufe(3, "zwei Finger tief"), stufe(4, "zwei Finger ganz")],
  dildo: [stufe(0, "runde Spitze an"), stufe(1, "runde Spitze drin"), stufe(2, "halb"), stufe(3, "tief"), stufe(4, "ganz, Saugfuß außen")],
  strap: [stufe(0, "Spitze an"), stufe(1, "Spitze drin"), stufe(2, "halb"), stufe(3, "tief"), stufe(4, "ganz, Becken anliegend")],
  oral: [stufe(0, "nur die Eichel"), stufe(1, "halb im Mund"), stufe(2, "ganz im Mund")],
  hand: [stufe(0, "Hand locker um den Schaft"), stufe(1, "feste Faust"), stufe(2, "Faust mit Daumen über der Eichel")],
  zunge: [stufe(0, "Zungenspitze"), stufe(1, "Zunge flach"), stufe(2, "Zunge tief")],
  brust: [stufe(0, "Brustwarze"), stufe(1, "Brust"), stufe(2, "beide Brüste")],
  schenkel: [stufe(0, "Innenschenkel"), stufe(1, "Schenkel"), stufe(2, "hochgenommener Schenkel")],
  finger_him: [stufe(0, "Fingerspitze am After"), stufe(1, "erster Finger im After"), stufe(2, "zwei Finger halb"), stufe(3, "zwei Finger tief")],
  dildo_him: [stufe(0, "runde Spitze am After"), stufe(1, "runde Spitze im After"), stufe(2, "halb im After"), stufe(3, "tief im After")],
};

export const LEITERN = LEITER;

/* ---------- Bildwerte ---------- */
const BILD_ROH = [
  o("sie_ganz", "sie ganz"),
  o("sie_er", "sie und du"),
  o("sie_er_kopf", "sie und du, Köpfe"),
  o("sie_er_ohne", "sie und du, ohne dein Gesicht"),
  o("nur_er", "nur du"),
  o("nur_er_ohne", "nur du, ohne Gesicht"),
  o("kontakt", "Kontakt"),
];
export const LEER_BILD = NEU("leer_bild");
export const BILD = alsListe(BILD_ROH, LEER_BILD);

/* ---------- Gesicht ---------- */
const GESICHT_ROH = [
  o("ihr_gesicht", "ihr Gesicht"),
  o("sein_gesicht", "dein Gesicht"),
  o("beide", "beide Gesichter"),
  o("keins", "kein Gesicht"),
];
export const LEER_GESICHT = NEU("leer_gesicht");
export const GESICHT = alsListe(GESICHT_ROH, LEER_GESICHT);

/* ---------- Anschnitt ---------- */
export const ANSCHNITT = ["ganz", "halb", "nah", "detail"];
export const ANSCHNITT_NEG = {
  ganz: ["angeschnitten", "nur Oberkörper im Bild"],
  halb: ["ganze Figur klein im Bild", "Füße abgeschnitten"],
  nah: ["zu weit weg"],
  detail: ["zu weit weg", "Umgebung dominant"],
};

/* ---------- Kleidung ---------- */
export const KLEIDUNG = ["nackt", "BH", "Slip", "BH und Slip", "Hemd", "Kleid", "hochgeschoben", "halb ausgezogen", "Strapsen", "nur Schuhe"];

/* ---------- Hände ---------- */
export const HAENDE = ["frei", "eine Hand beschäftigt", "beide Hände beschäftigt", "hält ihre Hände", "hält ihre Hüfte", "stützt sich ab", "hält ihre Schenkel", "Hand um ihren Hals", "hält ihr Handgelenk"];

/* ---------- Fesseln ---------- */
export const FESSELN = ["keine", "Handgelenke vorn", "Handgelenke hinten", "Handgelenk an Knöchel", "Spreizstab", "an den Bettpfosten"];

/* ---------- Orte ---------- */
export const ORTE = ["Bett", "Bettkante", "Sessel", "Treppe", "Waschbecken", "Rückbank", "Auto", "Wand", "Boden", "Tisch", "Dusche"];

/* ---------- Aufnahme ---------- */
export const AUFNAHME = ["normal", "näher", "weiter", "quer", "hochkant", "Selfie", "Stativ"];

/* ---------- Flüssigkeit ---------- */
export const FLUESSIG = ["kein", "feucht", "Glanz", "Tropfen", "läuft"];

/* ---------- Licht ---------- */
export const LOOKS = ["Kunstlicht", "Tageslicht", "Abendlicht", "weiches Licht", "hartes Licht", "Lampenschein"];

/* ---------- Quellen (Index) ---------- */
export const QUELLEN = ["du filmst", "sie filmt", "dritte Person"];

/* ---------- Kamera ---------- */
export const LEER_CAM = { id: "cam_leer", label: "—" };

const CAMS_ROH = [
  o("pov", "POV über deinen Bauch"),
  o("pov_bauch", "POV auf deinen Bauch"),
  o("pov_tief", "POV tief"),
  o("pov_hinten", "POV von hinten"),
  o("pov_eigen", "POV über dich selbst"),
  o("pov_nah", "POV nah"),
  o("macro", "Makro"),
  o("cam_third", "dritte Person"),
  o("cam_third_tief", "dritte Person tief"),
  o("cam_third_hoch", "dritte Person hoch"),
  o("fern", "fern"),
  o("fern_seitlich", "fern seitlich"),
];
export const CAMS = alsListe(CAMS_ROH, LEER_CAM);
export { CAMS_ROH };

export const POV_ACHSEN = ["pov", "pov_bauch", "pov_tief", "pov_hinten", "pov_eigen", "pov_nah"];
export const SELF_CAMERAS = [...POV_ACHSEN, "macro"];
export const THIRD_CAMERAS = ["cam_third", "cam_third_tief", "cam_third_hoch"];
export const FERN_CAMERAS = ["fern", "fern_seitlich", "cam_third_hoch", "cam_third_tief"];
export const NAH_CAMS = ["pov_nah", "macro", "pov_tief"];
export const WEIT_CAMS = ["cam_third", "cam_third_tief", "cam_third_hoch", "fern", "fern_seitlich"];
export const WEIT_FERN = ["fern", "fern_seitlich"];
export const VON_OBEN = ["pov", "pov_bauch"];

export const SOURCE_CAMERAS = {
  0: SELF_CAMERAS,
  1: [...THIRD_CAMERAS, "pov"],
  2: [...THIRD_CAMERAS, ...WEIT_FERN],
};

export const KAMERA_MAP = {
  pov: "pov", pov_bauch: "pov_bauch", pov_tief: "pov_tief", pov_hinten: "pov_hinten",
  pov_eigen: "pov_eigen", pov_nah: "pov_nah", macro: "macro", cam_third: "cam_third",
  cam_third_tief: "cam_third_tief", cam_third_hoch: "cam_third_hoch", fern: "fern",
  fern_seitlich: "fern_seitlich",
  sie_vorn: "cam_third", sie_seitlich: "cam_third", sie_hinten: "cam_third",
  sie_vorn_tief: "cam_third_tief", sie_seitlich_tief: "cam_third_tief",
  sie_hinten_tief: "cam_third_tief", sie_unten: "cam_third_tief",
  sie_hoch: "cam_third_hoch", fern_hoch: "cam_third_hoch",
};

/* ---------- Negative ---------- */
export const NEGREF = ["zweite Person im Bild", "fremde Person", "Spiegelung"];
export const NEGPOV = ["Kamera im Bild", "Handy im Bild", "dritte Person im Bild"];
export const NEGFERN = ["POV", "Kamera im Bild", "Weitwinkel-Verzerrung"];
export const NEGPENIS = ["beschnitten", "krumm", "verbogen", "zu lang", "zu dick"];
export const NEGACHSE = ["falsche Achse", "Kamera hinter dem Körper", "Kamera seitlich versetzt"];
export const NEGDILDO = ["Saugfuß im Körper", "falsches Ende voran", "Toy schwebt"];
export const NEGSICHT = ["Kontakt verdeckt", "Penis hinter dem Körper", "verdeckt"];
export const NEGFLUID = ["trocken", "künstlicher Glanz", "übertrieben nass"];
export const NEGHEIMLICH = ["gestellt", "Studio", "Blitzlicht"];

/* ---------- Posen ---------- */
export const LEER_POSE = {
  id: "leer_pose", label: "—", art: "vag", kamera: "pov", bild: "sie_ganz",
  personen: 2, ihrGesicht: false, sicht: "", neg: [], leiter: "penis",
};

const pose = (id, label, art_, kamera, bild, extra = {}) => ({
  id, label, art: art_, kamera, bild, personen: 2, ihrGesicht: false, sicht: "", neg: [], leiter: "penis", ...extra,
});

const POSEN_ROH = [
  pose("vag_missionar", "Missionar", "vag", "pov", "sie_er_kopf", { ihrGesicht: true, sicht: "dein Penis zwischen ihren Schenkeln sichtbar", neg: NEGSICHT }),
  pose("vag_loeffel", "Löffelchen", "vag", "pov_hinten", "sie_er", { ihrGesicht: true, sicht: "Penis von hinten zwischen ihren Schenkeln sichtbar", neg: NEGSICHT }),
  pose("vag_bauch", "von vorn auf dem Bauch", "vag", "pov", "sie_er", { sicht: "Penis von oben im Kontakt sichtbar", neg: NEGSICHT }),
  pose("vag_kante", "an der Bettkante", "vag", "cam_third_tief", "sie_er", { ihrGesicht: true, sicht: "Kontakt seitlich sichtbar" }),
  pose("vag_sessel", "im Sessel", "vag", "cam_third", "sie_er", { ihrGesicht: true, sicht: "Kontakt sichtbar" }),
  pose("vag_treppe", "auf der Treppe", "vag", "cam_third_tief", "sie_er", { ihrGesicht: true, sicht: "Kontakt sichtbar" }),
  pose("vag_wasch", "am Waschbecken", "vag", "cam_third", "sie_er", { ihrGesicht: true, sicht: "Kontakt sichtbar" }),
  pose("vag_rueckbank", "auf der Rückbank", "vag", "pov", "sie_er", { ihrGesicht: true, sicht: "Kontakt sichtbar" }),
  pose("vag_macro", "Makro vaginal", "vag", "macro", "kontakt", { neg: NEGSICHT }),
  pose("dg_kniend", "Doggy kniend", "dg", "pov_hinten", "sie_er", { sicht: "Penis von hinten im Kontakt sichtbar", neg: NEGSICHT }),
  pose("dg_stehen", "Doggy stehend", "dg", "pov_hinten", "sie_er", { sicht: "Penis von hinten sichtbar", neg: NEGSICHT }),
  pose("dg_wand", "Doggy an der Wand", "dg", "cam_third", "sie_er", { sicht: "Kontakt seitlich sichtbar" }),
  pose("dg_bauch", "Doggy flach auf dem Bauch", "dg", "pov", "sie_er", { sicht: "Penis von oben sichtbar", neg: NEGSICHT }),
  pose("dg_kante", "Doggy an der Kante", "dg", "cam_third_tief", "sie_er", { sicht: "Kontakt sichtbar" }),
  pose("dg_macro", "Makro Doggy", "dg", "macro", "kontakt", { neg: NEGSICHT }),
  pose("dga_kniend", "Doggy anal kniend", "dga", "pov_hinten", "sie_er", { ihrGesicht: true, sicht: "Penis im After von hinten sichtbar", neg: NEGSICHT }),
  pose("dga_stehen", "Doggy anal stehend", "dga", "pov_hinten", "sie_er", { ihrGesicht: true, sicht: "Penis im After sichtbar", neg: NEGSICHT }),
  pose("dga_wand", "Doggy anal an der Wand", "dga", "cam_third", "sie_er", { ihrGesicht: true, sicht: "Kontakt seitlich sichtbar" }),
  pose("dga_bauch", "Doggy anal flach", "dga", "pov", "sie_er", { ihrGesicht: true, sicht: "Penis im After von oben sichtbar", neg: NEGSICHT }),
  pose("dga_macro", "Makro Doggy anal", "dga", "macro", "kontakt", { neg: NEGSICHT }),
  pose("an_vier", "Anal auf allen Vieren", "an", "pov_eigen", "sie_er", { ihrGesicht: true, sicht: "Penis im After über deinem Körper sichtbar", neg: NEGSICHT }),
  pose("an_ruecken", "Anal auf dem Rücken", "an", "pov_eigen", "sie_er_kopf", { ihrGesicht: true, sicht: "Penis im After sichtbar", neg: NEGSICHT }),
  pose("an_bauch", "Anal auf dem Bauch", "an", "pov_eigen", "sie_er", { ihrGesicht: true, sicht: "Penis im After sichtbar", neg: NEGSICHT }),
  pose("an_loeffel", "Anal im Löffelchen", "an", "pov_eigen", "sie_er", { ihrGesicht: true, sicht: "Penis im After sichtbar", neg: NEGSICHT }),
  pose("aih_vier", "Anal bei dir, du auf allen Vieren", "anal_ihm", "pov_eigen", "nur_er_ohne", { sicht: "Penis im After sichtbar", neg: NEGSICHT }),
  pose("aih_ruecken", "Anal bei dir, du auf dem Rücken", "anal_ihm", "pov_eigen", "nur_er", { sicht: "Penis im After sichtbar", neg: NEGSICHT }),
  pose("aih_seitlich", "Anal bei dir, seitlich", "anal_ihm", "cam_third_tief", "nur_er_ohne", { sicht: "Kontakt sichtbar" }),
  pose("rim_vier", "Rimming auf allen Vieren", "rim", "pov_eigen", "nur_er_ohne", { sicht: "Zunge am After sichtbar", neg: NEGSICHT, leiter: "zunge" }),
  pose("rim_kante", "Rimming an der Kante", "rim", "cam_third_tief", "nur_er", { sicht: "Zunge am After sichtbar", leiter: "zunge" }),
  pose("rim_bauch", "Rimming auf dem Bauch", "rim", "pov_eigen", "nur_er_ohne", { sicht: "Zunge am After sichtbar", neg: NEGSICHT, leiter: "zunge" }),
  pose("rim_macro", "Makro Rimming", "rim", "macro", "kontakt", { neg: NEGSICHT, leiter: "zunge" }),
  pose("af_vier", "Finger anal, auf allen Vieren", "af", "pov_eigen", "sie_er", { ihrGesicht: true, sicht: "Finger im After sichtbar", neg: NEGSICHT, leiter: "finger" }),
  pose("af_ruecken", "Finger anal, auf dem Rücken", "af", "pov_eigen", "sie_er_kopf", { ihrGesicht: true, sicht: "Finger im After sichtbar", neg: NEGSICHT, leiter: "finger" }),
  pose("af_kante", "Finger anal, an der Kante", "af", "cam_third_tief", "sie_er", { ihrGesicht: true, sicht: "Finger im After sichtbar", leiter: "finger" }),
  pose("af_macro", "Makro Finger anal", "af", "macro", "kontakt", { neg: NEGSICHT, leiter: "finger" }),
  pose("ad_vier", "Toy anal, auf allen Vieren", "ad", "pov_eigen", "sie_er", { ihrGesicht: true, sicht: "Toy im After sichtbar, Saugfuß außen", neg: [...NEGSICHT, ...NEGDILDO], leiter: "dildo" }),
  pose("ad_ruecken", "Toy anal, auf dem Rücken", "ad", "pov_eigen", "sie_er_kopf", { ihrGesicht: true, sicht: "Toy im After sichtbar", neg: [...NEGSICHT, ...NEGDILDO], leiter: "dildo" }),
  pose("ad_kante", "Toy anal, an der Kante", "ad", "cam_third_tief", "sie_er", { ihrGesicht: true, sicht: "Toy im After sichtbar", neg: NEGDILDO, leiter: "dildo" }),
  pose("ad_macro", "Makro Toy anal", "ad", "macro", "kontakt", { neg: NEGDILDO, leiter: "dildo" }),
  pose("as_vier", "Strapon, auf allen Vieren", "as", "cam_third_tief", "sie_er", { ihrGesicht: true, sicht: "Strapon im After sichtbar", leiter: "strap" }),
  pose("as_ruecken", "Strapon, auf dem Rücken", "as", "cam_third_tief", "sie_er_kopf", { ihrGesicht: true, sicht: "Strapon im After sichtbar", leiter: "strap" }),
  pose("as_kante", "Strapon, an der Kante", "as", "cam_third_tief", "sie_er", { ihrGesicht: true, sicht: "Strapon im After sichtbar", leiter: "strap" }),
  pose("as_macro", "Makro Strapon", "as", "macro", "kontakt", { neg: NEGDILDO, leiter: "strap" }),
  pose("rei_liegend_vorn", "Reiten, er liegt, du vorn", "rei", "pov", "sie_er_kopf", { ihrGesicht: true, sicht: "Penis in ihr sichtbar", neg: NEGSICHT }),
  pose("rei_liegend_hinten", "Reiten, er liegt, Rücken zu dir", "rei", "pov", "sie_er", { sicht: "Penis in ihr von hinten sichtbar", neg: NEGSICHT }),
  pose("rei_sitzend_vorn", "Reiten, er sitzt, du vorn", "rei", "pov", "sie_er_kopf", { ihrGesicht: true, sicht: "Penis in ihr sichtbar", neg: NEGSICHT }),
  pose("rei_sitzend_hinten", "Reiten, er sitzt, Rücken zu dir", "rei", "pov", "sie_er", { sicht: "Penis in ihr sichtbar", neg: NEGSICHT }),
  pose("rei_kante_vorn", "Reiten an der Kante", "rei", "cam_third", "sie_er", { ihrGesicht: true, sicht: "Kontakt sichtbar" }),
  pose("rei_macro", "Makro Reiten", "rei", "macro", "kontakt", { neg: NEGSICHT }),
  pose("hand_du_stehst", "Handjob, du stehst", "hand", "pov_nah", "nur_er_ohne", { sicht: "Hand am Schaft sichtbar", leiter: "hand" }),
  pose("hand_du_liegst", "Handjob, du liegst", "hand", "pov_nah", "nur_er_ohne", { sicht: "Hand am Schaft sichtbar", leiter: "hand" }),
  pose("hand_beide", "Handjob, beide Hände", "hand", "pov_nah", "nur_er_ohne", { sicht: "beide Hände am Schaft sichtbar", leiter: "hand" }),
  pose("hand_auto_fahrer", "Handjob im Auto, du fährst", "hand", "pov", "sie_er", { ihrGesicht: true, sicht: "Hand am Schaft sichtbar", leiter: "hand" }),
  pose("hand_auto_beifahrer", "Handjob im Auto, du sitzt", "hand", "pov", "nur_er_ohne", { sicht: "Hand am Schaft sichtbar", leiter: "hand" }),
  pose("hand_macro", "Makro Handjob", "hand", "macro", "kontakt", { neg: ["Eichel verbogen", "Schaft geschwollen"], leiter: "hand" }),
  pose("oral_kniend", "Oral, sie kniet", "oral", "pov", "sie_er_kopf", { ihrGesicht: true, sicht: "Mund am Penis sichtbar", leiter: "oral" }),
  pose("oral_sitzend", "Oral, du sitzt", "oral", "pov", "sie_er_kopf", { ihrGesicht: true, sicht: "Mund am Penis sichtbar", leiter: "oral" }),
  pose("oral_hoch", "Oral, dritte Person", "oral", "cam_third_tief", "sie_er", { ihrGesicht: true, sicht: "Mund am Penis sichtbar", leiter: "oral" }),
  pose("lecken_kante", "Lecken an der Kante", "lecken", "pov_eigen", "sie_er", { sicht: "Zunge an ihr sichtbar", leiter: "zunge" }),
  pose("lecken_ruecken", "Lecken auf dem Rücken", "lecken", "pov_eigen", "sie_er_kopf", { ihrGesicht: true, sicht: "Zunge an ihr sichtbar", leiter: "zunge" }),
  pose("lecken_macro", "Makro Lecken", "lecken", "macro", "kontakt", { neg: NEGSICHT, leiter: "zunge" }),
  pose("fingern_ruecken", "Fingern auf dem Rücken", "fingern", "pov_eigen", "sie_er_kopf", { ihrGesicht: true, sicht: "Finger in ihr sichtbar", leiter: "finger" }),
  pose("fingern_vier", "Fingern auf allen Vieren", "fingern", "pov_eigen", "sie_er", { sicht: "Finger in ihr sichtbar", leiter: "finger" }),
  pose("fingern_macro", "Makro Fingern", "fingern", "macro", "kontakt", { neg: NEGSICHT, leiter: "finger" }),
  pose("dildo_ruecken", "Toy, auf dem Rücken", "dildo", "pov_eigen", "sie_er_kopf", { ihrGesicht: true, sicht: "Toy in ihr sichtbar, Saugfuß außen", neg: NEGDILDO, leiter: "dildo" }),
  pose("dildo_vier", "Toy, auf allen Vieren", "dildo", "pov_eigen", "sie_er", { sicht: "Toy in ihr sichtbar", neg: NEGDILDO, leiter: "dildo" }),
  pose("dildo_macro", "Makro Toy", "dildo", "macro", "kontakt", { neg: NEGDILDO, leiter: "dildo" }),
  pose("brueste_liegend", "Brüste, sie liegt", "brueste", "pov", "sie_ganz", { ihrGesicht: true, leiter: "brust" }),
  pose("brueste_kniend", "Brüste, sie kniet", "brueste", "pov", "sie_ganz", { ihrGesicht: true, leiter: "brust" }),
  pose("schenkel_sitzend", "Schenkel, sie sitzt", "schenkel", "pov", "sie_ganz", { ihrGesicht: true, leiter: "schenkel" }),
  pose("schenkel_liegend", "Schenkel, sie liegt", "schenkel", "pov", "sie_ganz", { ihrGesicht: true, leiter: "schenkel" }),
  pose("stehen_bett_vorn", "Stehen am Bett, vorn", "stehen_bett", "cam_third", "sie_er", { ihrGesicht: true, sicht: "Kontakt sichtbar" }),
  pose("stehen_bett_hinten", "Stehen am Bett, von hinten", "stehen_bett", "cam_third_tief", "sie_er", { sicht: "Kontakt sichtbar" }),
  pose("zwei_maenner_vorn", "Zwei Männer, vorn", "zwei_maenner", "cam_third", "sie_er", { ihrGesicht: true, personen: 3, sicht: "beide Kontakte sichtbar", neg: NEGREF }),
  pose("zwei_maenner_hinten", "Zwei Männer, hinten", "zwei_maenner", "cam_third_tief", "sie_er", { personen: 3, sicht: "Kontakt sichtbar", neg: NEGREF }),
  pose("solo_sitzend", "Solo, sie sitzt", "solo", "cam_third", "sie_ganz", { personen: 1, ihrGesicht: true, leiter: "finger" }),
  pose("solo_liegend", "Solo, sie liegt", "solo", "cam_third_tief", "sie_ganz", { personen: 1, ihrGesicht: true, leiter: "finger" }),
];

export const POSES = alsListe(POSEN_ROH, LEER_POSE);
export const POSE = POSES;
export const POSEN_LISTE = POSEN_ROH;