// src/lib/promptPruefer.js
// Prueft einen fertigen Prompt gegen die Wahl aus dem Baukasten.
// Reihenfolge wie im Baukasten: erst die Stellung, dann die Handlung daraus,
// dann der Winkel. Grundsatz: nur ergaenzen und sortieren, nie umformulieren.
// Gekuerzt wird ausschliesslich am Ende: erst Bildecke, dann Fluessigkeit, dann Motiv.

import {
  AKTE, ALLEIN_KAMERA, ALT_CAM, ALT_POS, ER_PHRASE, FORMAT, GRENZE, HALTUNGEN,
  KAMERA_TEXT, NEGALLEIN, NEGHAAR, NEGHAAR_ALLEIN, NEGKETTE, NEG_MAX, ORTE,
  SIE_PHRASE, SPIELARTEN,
  allein, buildNeg, buildPrompt, camId, formatFuer, haltungVon, kameraNach,
  kameraText, kamerasFuer, leereWahl, migriereCam, migrierePos, nachziehen,
  positionenFuer, pruefe, schneide, schneideListe, zeigbar,
} from "@/lib/promptNeu";

const FORBIDDEN = [
  "photorealistic", "8k", "cinematic", "hyperdetailed", "explosive", "massive",
  "fountain", "jet", "spray", "gush", "huge load", "thick white", "bokeh",
  "studio light", "shallow depth of field",
];

const NEGATIV = /(^|\n|\s-\s*)(negative|negativ)\s*:/i;

// Alte Handlungs-Ids auf die neuen.
const ALT_ART = {
  anal_ihm: "rimming", doggy: "vaginal", oral: "blasen", lecken: "lecken",
  fingern: "fingern_v", dildo: "toy_v", reiten: "vaginal", anal: "anal",
  hand: "handjob", brueste: "handjob", schenkel: "handjob", solo: "selbst", vag: "vaginal",
};

// Woran eine Handlung im Text zu erkennen ist, wenn keine mitgegeben wurde.
const SPUREN = [
  ["creampie", /\bhis cum runs out\b|\bcum running out\b|\bcreampie\b/i],
  ["sperma_mund", /\bcum in her mouth\b|\bcomes into her mouth\b/i],
  ["sperma_gesicht", /\bcum on her face\b|\bcomes on her face\b/i],
  ["sperma_brust", /\bcum on her breasts\b|\bcomes on her breasts\b/i],
  ["sperma_bauch", /\bcum on her belly\b|\bcomes on her belly\b/i],
  ["gurt", /\bharness\b|\bstrap-on\b/i],
  ["pegging", /\benters his anus with the strap-on\b/i],
  ["prostata_blasen", /\bwhile two fingers work his prostate\b/i],
  ["prostata_fingern", /\bagainst his prostate\b/i],
  ["rimming_hand", /\blicks his ass while stroking\b/i],
  ["rimming_blasen", /\bstraight from his anus into her mouth\b/i],
  ["rimming_selbst", /\blicks his ass while he strokes\b/i],
  ["ass_lecken", /\blicks his buttocks\b/i],
  ["rimming", /\blicks his ass\b|\bhis anus\b|\brimmi?ng\b/i],
  ["po_fingern", /\bfinger inside his anus\b/i],
  ["dildo_po_blasen", /\bdildo sits in his anus\b/i],
  ["dildo_po_wichsen", /\bdildo in his anus and strokes\b/i],
  ["dildo_po", /\bdildo into his anus\b/i],
  ["hoden_lecken", /\bon his scrotum\b/i],
  ["facesitting_hand", /\bsits on his face and strokes\b/i],
  ["facesitting", /\bsits on his face\b/i],
  ["neunundsechzig", /\bshe lies on top of him\b|\bher mouth at his shaft\b/i],
  ["lecken_fingern", /\btongue on her clitoris while\b/i],
  ["lecken", /\bhis mouth on her vulva\b|\bcunnilingus\b/i],
  ["blasen", /\bin her mouth\b|\bblowjob\b/i],
  ["handjob", /\bher fist\b|\bhandjob\b/i],
  ["fingern_a", /\bfinger inside her anus\b|\bfingers in her anus\b/i],
  ["fingern_v", /\bfingers inside her vagina\b|\bfingering\b/i],
  ["anal", /\bher anus\b|\banal\b/i],
  ["plug", /\bwears a plug\b/i],
  ["toy_a", /\btoy inside her anus\b|\bplug fully seated\b/i],
  ["toy_v", /\btoy inside her vagina\b|\bvibrator\b|\bdildo\b/i],
  ["present", /\bpresents her vulva\b/i],
  ["selbst", /\bshe masturbates\b|\bher own (?:hand|fingers)\b/i],
  ["vaginal", /\bher vagina\b|\benters her\b|\bmissionary\b/i],
];

const SPUR_FALLBACK = "vaginal";

// Zusatztext einer Stellung, ohne die beiden Haltungsphrasen davor.
const zusatz = (h) => String(h?.text || "").replace(`${ER_PHRASE[h?.er]}, ${SIE_PHRASE[h?.sie]}, `, "");

const entkomme = (s) => String(s || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Stellung aus dem Text: der Zusatz ist eindeutig.
const posSpur = (text) => {
  for (const h of HALTUNGEN) {
    const z = zusatz(h).slice(0, 45);
    if (z.length > 20 && new RegExp(entkomme(z), "i").test(text)) return h.id;
  }
  return null;
};

// Standpunkt aus dem Text: die Kamera-Saetze sind eindeutig.
const camSpur = (text) => {
  for (const [id, satz] of Object.entries(KAMERA_TEXT)) if (text.includes(satz)) return id;
  for (const [id, satz] of Object.entries(ALLEIN_KAMERA)) if (text.includes(satz)) return id;
  for (const [id, satz] of Object.entries(kameraText({ akt: "rimming" }))) {
    if (text.includes(satz)) return id;
  }
  const alt = Object.keys(ALT_CAM).find((id) => new RegExp(`\\b${id}\\b`).test(text));
  return alt ? migriereCam(alt) : null;
};

const OHNE_PUNKT = (text) => String(text).replace(/[.\s]+$/, "");
const KERN = (satz) => OHNE_PUNKT(satz).toLowerCase().slice(0, 30);

// In Bruchstuecke zerlegen, Punktketten und Satzpunkte werden zu Trennern.
const zerlegen = (text) =>
  String(text)
    .replace(/\.\.+/g, ".")
    .replace(/\.(\s|$)/g, ", ")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

// Rueckfall fuer eigene Saetze, die im Ziel nicht vorkommen.
const RUECKFALL = [
  [/^(camera|shot|view from|pov over|close on|extreme close)/i, 1],
  [/^(horizontal|vertical|square) \d+:\d+/i, 2],
  [/^his lower body stays in frame/i, 3],
  [/^(exactly one|one woman|a man and|a woman alone|two women)/i, 4],
  [/^his head (in|out of) frame/i, 5],
  [/^he is the near body|^his back arched/i, 6],
  [/^(on|at|over|in|against) (a|an|the) /i, 7],
  [/^he (stands|lies|sits|kneels|is on|crouches|leans)/i, 8],
  [/^\d+ cm\b|^his penis about/i, 9],
  [/^(at his place|at her place)/i, 10],
  [/^(her face|her eyes)/i, 11],
  [/^(his|her) (free )?hand|^both her hands|^his hands/i, 13],
  [/^(her body|her skin)/i, 14],
  [/^(amateur photo|natural light|both shaved|vulva hairless)/i, 15],
  [/^(a thin squirt|a strong squirt|his cum)/i, 16],
  [/^off-centre/i, 17],
];

const rueckfall = (satz) => RUECKFALL.find(([muster]) => muster.test(satz))?.[1] ?? 12;

// Die Wahl aus dem Baukasten auf einen vollstaendigen, stimmigen Stand bringen.
function ausrichten(wahl, text, ergaenzt) {
  const roh = { ...leereWahl(), ...wahl };
  roh.haltung = migrierePos(roh.haltung);
  roh.cam = migriereCam(roh.cam);
  if (!roh.spielart) roh.spielart = "beide";

  // 1. Stellung. Sie fuehrt, also zuerst bestimmen.
  let pos = haltungVon(roh.haltung);
  const erlaubtOrt = (h) => !roh.ort || h.orte.includes(roh.ort);
  if (pos && !erlaubtOrt(pos)) pos = null;
  if (!pos) {
    const ausText = posSpur(text);
    const treffer = ausText ? haltungVon(ausText) : null;
    if (treffer && erlaubtOrt(treffer)) pos = treffer;
  }
  if (!pos) {
    const liste = positionenFuer(roh.ort, roh.spielart);
    pos = liste[0] ?? null;
    if (pos) ergaenzt.push("Stellung ergaenzt");
  }
  if (!pos) {
    const alle = HALTUNGEN.filter((h) => erlaubtOrt(h));
    pos = alle[0] ?? null;
    if (pos) ergaenzt.push("Stellung aus dem Ort ergaenzt");
  }
  roh.haltung = pos?.id ?? null;

  // 2. Handlung, nur aus dieser Stellung.
  const moeglich = pos
    ? pos.akt.filter((id) => AKTE.find((a) => a.id === id)?.wer === (roh.spielart === "bei_mir" ? "sie" : roh.spielart === "bei_ihr" ? "er" : roh.spielart))
    : [];
  const ausWahl = roh.akt && moeglich.includes(roh.akt) ? roh.akt : null;
  const ausText = SPUREN.find(([, muster]) => muster.test(text))?.[0];
  const erkannt = ausText && moeglich.includes(ausText) ? ausText : null;
  roh.akt = ausWahl || erkannt || moeglich[0] || null;
  if (!roh.akt) {
    const alt = ALT_ART[wahl?.art];
    const alle = AKTE.filter((a) => a.wer === roh.spielart || (roh.spielart === "bei_mir" && a.wer === "sie") || (roh.spielart === "bei_ihr" && a.wer === "er"));
    roh.akt = alt && alle.some((a) => a.id === alt) ? alt : alle[0]?.id ?? null;
    if (roh.akt) ergaenzt.push("Handlung ergaenzt");
  }

  const akt = AKTE.find((a) => a.id === roh.akt);
  if (!akt) {
    roh.akt = SPUR_FALLBACK;
    ergaenzt.push("Handlung unbekannt, auf vaginal gesetzt");
  }

  if (roh.tiefe === null || roh.tiefe === undefined) roh.tiefe = 1;

  // 3. Standpunkt.
  const spur = camSpur(text);
  if (!roh.cam || wahl?.cam === undefined) roh.cam = spur || null;
  const cams = kamerasFuer(roh.akt, roh.ort, roh.haltung, roh.kopf, roh.quelle, roh.spielart === "allein");
  if (!cams.some((c) => c.id === camId(roh))) roh.cam = cams[0]?.id ?? "koerper";
  roh.cam = migriereCam(roh.cam);

  if (roh.cam === "koerper") roh.quelle = 1;
  if (!roh.quelle) roh.quelle = roh.cam === "koerper" ? 1 : 2;

  // Der Standpunkt muss das Loch zeigen koennen, sonst ist der Kontakt nicht im Bild.
  const loch = akt?.loch;
  if (loch && !zeigbar(camId(roh), loch)) {
    const ersatz = kameraNach(roh.haltung).find((id) => zeigbar(id, loch));
    const neu = ersatz || (loch === "v" ? "v_steh" : "h_steh");
    ergaenzt.push(`Standpunkt kann "${loch}" nicht zeigen, auf ${neu} gewechselt`);
    roh.cam = neu;
    if (neu === "koerper") roh.quelle = 1;
  }

  return nachziehen(roh);
}

export function pruefen(text, wahl = {}) {
  const ergaenzt = [];
  let negEigen = String(wahl?.negativ ?? "").trim();
  let roh = String(text ?? "").trim();

  // Ein Negativ, das im Prompt steht, wird abgetrennt.
  const treffer = roh.match(NEGATIV);
  if (treffer && treffer.index > 0) {
    const ab = roh.slice(treffer.index + treffer[0].length).trim();
    roh = roh.slice(0, treffer.index).trim();
    negEigen = [negEigen, ab].filter(Boolean).join(", ");
  }
  roh = roh.replace(/^(?:negative|negativ)\s*:\s*/i, "").trim();

  const wahlFest = ausrichten(wahl, roh, ergaenzt);
  const zielCam = camId(wahlFest);
  const zielFormat = FORMAT[formatFuer(zielCam)];
  const camText = kameraText(wahlFest);
  const fremdeCams = new Set([
    ...Object.values(KAMERA_TEXT),
    ...Object.values(ALLEIN_KAMERA),
  ]);

  // Vorhandenes uebernehmen, Verbotenes raus, fremde Kamera und fremdes Format raus.
  const behalten = [];
  for (const satz of zerlegen(roh)) {
    let sauber = satz;
    for (const wort of FORBIDDEN) {
      const re = new RegExp(`\\b${wort}\\b,?\\s*`, "gi");
      if (re.test(sauber)) {
        sauber = sauber.replace(re, "").replace(/\s{2,}/g, " ").trim();
        ergaenzt.push(`„${wort}" entfernt.`);
      }
    }
    if (!sauber) continue;
    if (fremdeCams.has(sauber) && sauber !== camText) {
      ergaenzt.push("fremder Kamera-Satz entfernt");
      continue;
    }
    if (/^(horizontal|vertical|square) \d+:\d+$/.test(sauber) && sauber !== zielFormat) {
      ergaenzt.push("Format auf den Standpunkt gezogen");
      continue;
    }
    behalten.push(sauber);
  }

  // Ziel aus der Wahl. Reihenfolge und Wortlaut kommen von dort.
  const zielTeile = zerlegen(buildPrompt(wahlFest));
  const rangVonZiel = new Map(zielTeile.map((satz, i) => [KERN(satz), i]));

  const vorhanden = new Set(behalten.map(KERN));
  const teile = [...behalten];
  for (const satz of zielTeile) {
    if (vorhanden.has(KERN(satz))) continue;
    teile.push(satz);
    vorhanden.add(KERN(satz));
    ergaenzt.push(`Ergaenzt: ${satz.slice(0, 50)}…`);
  }

  // Feste Reihenfolge, gleiche Raenge bleiben in ihrer Folge.
  const sortiert = teile
    .map((satz, i) => ({ satz, i, r: rangVonZiel.get(KERN(satz)) ?? rueckfall(satz) }))
    .sort((a, b) => a.r - b.r || a.i - b.i)
    .map((e) => e.satz);

  const gesehen = new Set();
  let prompt = sortiert
    .filter((satz) => {
      const k = KERN(satz);
      if (gesehen.has(k)) return false;
      gesehen.add(k);
      return true;
    })
    .join(", ");

  // Ohne Kamera-Satz vorne dran ist der Prompt nicht an den Standpunkt gebunden.
  if (!prompt.startsWith(camText)) {
    prompt = `${camText}, ${prompt}`;
    ergaenzt.push("Kamera-Satz vorangestellt.");
  }

  // Negativ vollstaendig aus der Wahl, das mitgegebene bleibt erhalten.
  let neg = [negEigen, buildNeg(wahlFest)].filter(Boolean).join(", ").replace(/(,\s*){2,}/g, ", ");

  if (wahlFest.akt === "toy_a" && /kette/i.test(wahlFest.toy || "") && !/no chain lying on her back/i.test(neg)) {
    neg = [neg, ...NEGKETTE].filter(Boolean).join(", ");
    ergaenzt.push("Ketten-Negative ergaenzt");
  }
  if (allein(wahlFest) && !/no man\b/i.test(neg)) {
    neg = [neg, ...NEGALLEIN].filter(Boolean).join(", ");
    ergaenzt.push("Allein-Negative ergaenzt");
  }
  if (!/no pubic hair/i.test(neg)) {
    neg = [neg, ...(allein(wahlFest) ? NEGHAAR_ALLEIN : NEGHAAR)].filter(Boolean).join(", ");
    ergaenzt.push("Schamhaar-Negative ergaenzt");
  }

  // Letzter Durchgang: Anker, Handzaehlung, Restnegative.
  const geprueft = pruefe(wahlFest, prompt, neg);
  ergaenzt.push(...geprueft.ergaenzt);

  // Durch die Zusaetze erneut sortieren, damit der Anker an seinem Platz steht.
  const nachher = zerlegen(geprueft.prompt)
    .map((satz, i) => ({ satz, i, r: rangVonZiel.get(KERN(satz)) ?? rueckfall(satz) }))
    .sort((a, b) => a.r - b.r || a.i - b.i)
    .map((e) => e.satz);

  const doppelt = new Set();
  prompt = nachher
    .filter((satz) => {
      const k = KERN(satz);
      if (doppelt.has(k)) return false;
      doppelt.add(k);
      return true;
    })
    .join(", ");

  // Kuerzen ausschliesslich am Ende, nie die Geometrie.
  const liste = zerlegen(prompt);
  const entbehrlich = () => {
    for (let i = liste.length - 1; i >= 0; i -= 1) {
      const r = rangVonZiel.get(KERN(liste[i])) ?? rueckfall(liste[i]);
      if (r >= 15) return i;
    }
    return -1;
  };
  while (liste.join(", ").length > GRENZE) {
    const i = entbehrlich();
    if (i < 0) break;
    liste.splice(i, 1);
    ergaenzt.push("Am Ende gekuerzt.");
  }

  prompt = liste.join(", ").trim();
  if (prompt.length > GRENZE) {
    prompt = schneide(prompt, GRENZE);
    ergaenzt.push("Hart auf die Grenze geschnitten.");
  }

  const hinweis = prompt.length > GRENZE - 80
    ? `Der Prompt ist ${prompt.length} Zeichen lang, die Grenze liegt bei ${GRENZE}.`
    : "";

  return {
    prompt: prompt.endsWith(".") ? prompt : `${prompt}.`,
    negative: schneideListe(geprueft.negative.split(", "), NEG_MAX).join(", "),
    ergaenzt: [...new Set(ergaenzt)],
    hinweis,
  };
}

export function nurNegativ(text, wahl) {
  return pruefen(text, wahl).negative;
}

export const ORTE_LISTE = ORTE;
export const SPIELARTEN_LISTE = SPIELARTEN;