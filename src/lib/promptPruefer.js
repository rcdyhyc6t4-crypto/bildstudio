// src/lib/promptPruefer.js
// Prüft einen Prompt vor dem Senden. Ergänzt nur, formuliert nicht um,
// sortiert die Abschnitte und kürzt notfalls am Ende. Nie in der Mitte.

import { ART, NEGREF } from "@/lib/promptBaukasten";

const GRENZE = 1000;

const SPUREN = [
  ["solo", /\bwoman alone\b|\bshe alone\b|\bher own (?:hand|fingers)\b|\bhis hand instead of hers\b/i],
  ["handjob", /\bhandjob\b|\bher (?:fist|fingers|hand) (?:closed|wrapped)\b|\bfist closed\b|\bpre-cum\b/i],
  ["fingering", /\bfingering\b|\bhis\b[^.,]{0,12}\b(?:fingers|hand|palm)\b/i],
  ["anal", /\banal\b|\banus\b|\banilingus\b/i],
  ["oral", /\boral\b|\bmouth\b|\blips\b|\btongue\b|\bthroat\b|\bcorona\b/i],
  ["vag", /\bvaginal\b|\bvulva\b|\blabia\b|\bclitoris\b|\bvagina\b|\bcunnilingus\b/i],
];

// Woran das Werkzeug zu erkennen ist. Ohne Treffer bleibt das erste der Spielart.
const WERKZEUG_SPUREN = [
  ["zunge", /\btongue\b|\bcunnilingus\b|\banilingus\b/i],
  ["dildo", /\bdildo\b/i],
  ["finger", /\bher own (?:hand|fingers)\b|\bhis (?:fingers|hand|palm)\b|\bfingertips\b|\bknuckles\b/i],
  ["hand", /\bher (?:fist|hand) (?:closed|wrapped)\b|\bfist closed\b/i],
];

const TIEFE_MARKEN = {
  vag: { half: [/at least half buried/i], deep: [/buried to the base/i], tip: [/only the tip inside/i] },
  anal: { half: [/at least half buried/i], deep: [/buried to the base/i], tip: [/only the glans inside/i] },
  oral: { half: [/at least half the shaft inside|at least half inside/i], deep: [/in to the root/i], tip: [/only the glans inside her mouth|only the tip inside her mouth/i] },
  solo: { outer: [/outside at the opening|fingers outside, spreading/i], one: [/one finger inside/i], deep: [/two fingers buried deep|pushed in to the base/i] },
  handjob: { base: [/hand at the lower shaft/i], fist: [/fist closed around the middle/i], glans: [/fist at the base, glans free/i] },
  fingering: { rim: [/fingertips at her opening/i], inside: [/two fingers inside her/i], palm: [/his palm flat on her, fingers deep/i] },
};

const PERSONEN = /^(?:a man and a woman|a woman alone)\b/i;
const KAMERA = /\bphoto\b|\bsnapshot\b|\bframe grab\b|\bmacro detail\b|\bphotograph\b/i;
const SCHAERFE = /\bsharpest\b|\bout of focus\b|\bdepth of field\b/i;
const LOOK = /\bblack falloff\b|\bflat contrast\b|\bceiling lamp\b|\bmorning light\b|\bdark edges\b/i;
const REFERENZ = /^\s*references:/i;
const ANATOMIE = /\banatomically correct\b/i;
const NEGATIV = /^-?\s*(?:negative|negativ):/i;

const KLEIN = (text) => text.toLowerCase();

export function spielartFinden(text) {
  for (const [art, spuren] of SPUREN) {
    if (spuren.test(text)) return art;
  }
  return null;
}

function spielartUeberPose(text) {
  const klein = KLEIN(text);
  for (const [art, tabelle] of Object.entries(ART)) {
    if (tabelle.poses.some((pose) => klein.includes(KLEIN(pose.text)))) return art;
  }
  return null;
}

function werkzeugFinden(art, text) {
  for (const [id, spuren] of WERKZEUG_SPUREN) {
    if (ART[art].werkzeuge.some((eintrag) => eintrag.id === id) && spuren.test(text)) return id;
  }
  return null;
}

function stufeFinden(art, absaetze) {
  const marken = TIEFE_MARKEN[art] ?? {};
  for (const [key, liste] of Object.entries(marken)) {
    if (absaetze.some((absatz) => liste.some((muster) => muster.test(absatz)))) return key;
  }
  for (const absatz of absaetze) {
    const klein = KLEIN(absatz);
    const treffer = ART[art].depths.find((depth) => klein.includes(KLEIN(ART[art].anat[depth.key]?.slice(0, 55) ?? "")));
    if (treffer) return treffer.key;
  }
  return null;
}

function einordnen(absatz, art) {
  if (PERSONEN.test(absatz)) return -1;
  if (ANATOMIE.test(absatz)) return 4;
  const marken = TIEFE_MARKEN[art] ?? {};
  if (Object.values(marken).some((liste) => liste.some((muster) => muster.test(absatz)))) return 3;
  if (REFERENZ.test(absatz)) return 1;
  if (SCHAERFE.test(absatz)) return 5;
  if (LOOK.test(absatz)) return 6;
  if (KAMERA.test(absatz)) return 0;
  return 2;
}

export function pruefen(text, { art, womit, tiefe, negativ } = {}) {
  const roh = String(text ?? "").trim();
  if (!roh) return { prompt: "", negative: String(negativ ?? ""), ergaenzt: [] };

  const erkannt = (ART[art] ? art : null) ?? spielartFinden(roh) ?? spielartUeberPose(roh);
  if (!erkannt) {
    return { prompt: roh, negative: String(negativ ?? ""), ergaenzt: [], hinweis: "Spielart nicht erkannt, nichts ergänzt." };
  }

  const werkzeug = ART[erkannt].werkzeuge.find((eintrag) => eintrag.id === womit)
    ?? ART[erkannt].werkzeuge.find((eintrag) => eintrag.id === werkzeugFinden(erkannt, roh))
    ?? ART[erkannt].werkzeuge[0];

  // Ein Negativ im Text gehört nicht in den Prompt, sondern ins eigene Feld.
  const negativTeile = [];
  const absaetze = roh
    .replace(/\s+-?\s*(?:Negative|Negativ):\s*/gi, "\n\nNegative: ")
    .split(/\n{2,}/).map((teil) => teil.trim()).filter(Boolean).filter((absatz) => {
      if (NEGATIV.test(absatz)) {
        negativTeile.push(absatz.replace(NEGATIV, "").trim());
        return false;
      }
      return true;
    });

  const stufeKey = (ART[erkannt].depths.some((depth) => depth.key === tiefe) ? tiefe : null)
    ?? stufeFinden(erkannt, absaetze)
    ?? ART[erkannt].depthDefault;
  const stufe = ART[erkannt].depths.find((depth) => depth.key === stufeKey) ?? ART[erkannt].depths[0];

  const ergaenzt = [];
  const nach = (platz) => absaetze.filter((absatz) => einordnen(absatz, erkannt) === platz);

  let personen = nach(-1).join(" ");
  if (!personen) {
    personen = ART[erkannt].personen === "her" ? "A woman alone." : "A man and a woman.";
    ergaenzt.push("Personenzeile ergänzt");
  }

  const kamera = nach(0).join(" ");
  const referenz = nach(1).join(" ");
  const pose = nach(2).join(" ");
  const schaerfe = nach(5).join(" ");
  const look = nach(6).join(" ");

  const poseTreffer = ART[erkannt].poses.find((eintrag) => KLEIN(pose).includes(KLEIN(eintrag.text)));
  const anker = poseTreffer?.contact ?? ART[erkannt].poses[0].contact;

  let tiefenSatz = nach(3).join(" ");
  if (!tiefenSatz) {
    const fuehrung = ["vag", "anal", "oral"].includes(erkannt) ? "Insertion depth: " : "Depth: ";
    tiefenSatz = fuehrung + stufe.text.replace("{L}", anker).replace(/\.+$/, "") + ".";
    ergaenzt.push("Tiefensatz ergänzt");
  }

  let anatomie = nach(4).join("\n\n");
  if (!anatomie) {
    anatomie = werkzeug.anat[stufe.key] ?? werkzeug.anat[ART[erkannt].depthDefault];
    ergaenzt.push("Anatomie-Block ergänzt");
  }

  let teile = [
    { platz: -1, wert: personen },
    { platz: 0, wert: kamera },
    { platz: 1, wert: referenz },
    { platz: 2, wert: pose },
    { platz: 3, wert: tiefenSatz },
    { platz: 4, wert: anatomie },
    { platz: 5, wert: schaerfe },
    { platz: 6, wert: look },
  ].filter((teil) => teil.wert);

  const zusammen = () => teile.map((teil) => teil.wert).join("\n\n");
  let ausgabe = zusammen();

  if (ausgabe.length > GRENZE && teile.some((teil) => teil.platz === 6)) {
    teile = teile.filter((teil) => teil.platz !== 6);
    ergaenzt.push("Look gekürzt");
    ausgabe = zusammen();
  }
  if (ausgabe.length > GRENZE && teile.some((teil) => teil.platz === 5)) {
    teile = teile.filter((teil) => teil.platz !== 5);
    ergaenzt.push("Schärfe gekürzt");
    ausgabe = zusammen();
  }

  let negativText = [String(negativ ?? "").trim(), negativTeile.join(", ")].filter(Boolean).join(", ");
  if (negativTeile.length) ergaenzt.push("Negativ aus dem Prompt übernommen");
  if (!negativText) {
    negativText = werkzeug.neg + (referenz ? ", " + NEGREF : "");
    ergaenzt.push("Negativ gestellt");
  }

  const hinweis = ausgabe.length > GRENZE
    ? `Noch ${ausgabe.length} Zeichen: Anatomie und Tiefensatz bleiben, es wird nicht weiter gekürzt.`
    : undefined;

  return { prompt: ausgabe, negative: negativText, ergaenzt, hinweis, art: erkannt, womit: werkzeug.id, tiefe: stufe.key };
}
