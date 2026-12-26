// src/lib/promptPruefer.js
// Prüft einen gebauten Prompt vor dem Übernehmen. Ergänzt nur, formuliert nicht um,
// sortiert die Abschnitte in die feste Reihenfolge und kürzt notfalls am Ende.
// Gekürzt wird nie in der Mitte: erst der Look, dann die Schärfe, dann der Zusatz.

import { ART, NEGREF } from "@/lib/promptBaukasten";

const GRENZE = 1000;

const IDENTITAET = "SAME WOMAN as in the reference images: identical face, identical hair, identical body, same moles. Do not beautify.";
const MARKE = /SAME WOMAN/i;

const KAMERA = /\b(?:POV smartphone|Amateur phone|Macro detail|Frame grab|Camera (?:above|from|straight|low|in profile|behind|very close))\b/i;
const TIEFE = /\bInsertion depth\s*:/i;
const ANATOMIE = /\bAnatomically correct\b/i;
const SCHAERFE = /\b(?:Sharpest area|Junction sharpest|Shallow depth of field)\b/i;
const LOOK = /\b(?:Harsh flash|Flat contrast|Warm ceiling lamp|Morning light through|Single warm lamp)\b/i;
const REFERENZ = /\bReferences\s*:/i;
const NEGATIV = /\b(?:Negative|Negativ|Exclude|Excluded|Avoid)\s*:/i;

const sorte = (absatz) => {
  if (NEGATIV.test(absatz)) return "negativ";
  if (TIEFE.test(absatz)) return "tiefe";
  if (ANATOMIE.test(absatz)) return "anatomie";
  if (SCHAERFE.test(absatz)) return "schaerfe";
  if (LOOK.test(absatz)) return "look";
  if (REFERENZ.test(absatz)) return "referenz";
  if (KAMERA.test(absatz)) return "kamera";
  return "rest";
};

const NEGATIV_ZEICHEN = /[,;\n]/;

// Nur Kopffehler fallen bei Makro weg: dort ist kein Kopf im Bild.
const KOPF = /duplicate head|two faces|second head|hair across the face|changed face|swapped people/i;

const aufraeumen = (text) => String(text ?? "")
  .replace(/```[a-z]*/gi, " ")
  .replace(/[""]/g, "\"")
  .replace(/[–—]/g, "-")
  .replace(/[ \t]{2,}/g, " ")
  .replace(/\s+([.,;:])/g, "$1")
  .replace(/\.{2,}/g, ".")
  .trim();

const saeubern = (liste) => {
  const gesehen = new Set();
  const raus = [];
  for (const roh of liste) {
    const eintrag = String(roh ?? "").replace(/^[-•*\s]+/, "").replace(/[.;\s]+$/, "").trim();
    if (!eintrag) continue;
    const schluessel = eintrag.toLowerCase();
    if (gesehen.has(schluessel)) continue;
    gesehen.add(schluessel);
    raus.push(eintrag);
  }
  return raus;
};

export function pruefen(roh, { spielart = "", womit = "" } = {}) {
  const probleme = [];
  let text = aufraeumen(roh);
  if (!text) return { prompt: "", negative: "", probleme: ["Der Prompt ist leer."] };

  // 1. Negativ abschneiden: eigenes Feld, nicht Teil des Bildtextes.
  const negativ = [];
  const geschnitten = [];
  for (const absatz of text.split(/\n{2,}/)) {
    if (NEGATIV.test(absatz)) {
      const [kopf, ...rest] = absatz.split(NEGATIV);
      if (kopf.trim()) geschnitten.push(kopf.trim());
      negativ.push(...rest.join(" ").split(NEGATIV_ZEICHEN));
      probleme.push("Der Negativ-Teil stand im Prompt und wurde getrennt.");
    } else {
      geschnitten.push(absatz.trim());
    }
  }
  text = geschnitten.join("\n\n");

  // 2. Sortieren. Was auf kein Muster passt, ist Pose, Handlung oder Zusatz.
  const eimer = { rest: [], kamera: [], referenz: [], tiefe: [], anatomie: [], schaerfe: [], look: [], negativ: [] };
  for (const absatz of text.split(/\n{2,}/)) {
    const sauber = absatz.trim();
    if (!sauber) continue;
    eimer[sorte(sauber)].push(sauber);
  }
  // Etikett aus liegengebliebenen Negativ-Absätzen entfernen.
  negativ.push(...eimer.negativ.map((absatz) => absatz.replace(NEGATIV, "")));

  // 3. Identitätsblock nur, wenn keiner da ist. Ein vorhandener bleibt stehen.
  const alle = [...eimer.rest, ...eimer.kamera, ...eimer.referenz, ...eimer.tiefe, ...eimer.anatomie, ...eimer.schaerfe, ...eimer.look];
  const hatIdentitaet = alle.some((absatz) => MARKE.test(absatz));
  if (!hatIdentitaet) probleme.push("Der Identitätsblock fehlte und wurde vorangestellt.");
  const kopf = hatIdentitaet ? [] : [IDENTITAET];

  // 4. Tiefensatz mit genau einem Punkt.
  eimer.tiefe = eimer.tiefe.map((absatz) => {
    const satz = absatz.trim();
    if (/[.!?]$/.test(satz)) return satz;
    probleme.push("Der Tiefensatz endete ohne Punkt.");
    return `${satz}.`;
  });

  // 5. Negativ: Werkzeug-Block aus der Auswahl, allgemeine Fehler, keine Doppelungen.
  const art = ART[spielart];
  const werkzeug = art?.werkzeuge?.find((eintrag) => eintrag.id === womit) ?? art?.werkzeuge?.[0];
  if (werkzeug?.neg) negativ.unshift(werkzeug.neg);
  const makro = /\bno faces\b|\bMacro detail\b/i.test(text);
  negativ.push(...(makro ? NEGREF.split(/,\s*/).filter((eintrag) => !KOPF.test(eintrag)) : NEGREF.split(/,\s*/)));

  let negativText = saeubern(negativ).join(", ");
  if (negativText.length > 600) {
    negativText = negativText.slice(0, 600).replace(/,\s*[^,]*$/, "");
    probleme.push("Das Negativ war zu lang und wurde auf 600 Zeichen gekürzt.");
  }

  // 6. Zusammensetzen in fester Reihenfolge. Der letzte Rest-Absatz ist der Zusatz.
  const bauen = ({ ohneLook = false, ohneSchaerfe = false, ohneZusatz = false } = {}) => [
    ...kopf,
    ...eimer.kamera,
    ...eimer.referenz,
    ...(ohneZusatz ? eimer.rest.slice(0, -1) : eimer.rest),
    ...eimer.tiefe,
    ...eimer.anatomie,
    ...(ohneSchaerfe ? [] : eimer.schaerfe),
    ...(ohneLook ? [] : eimer.look),
  ].filter(Boolean).join("\n\n");

  let prompt = bauen();

  // 7. Kürzen am Ende, nie in der Mitte.
  if (prompt.length > GRENZE) {
    prompt = bauen({ ohneLook: true });
    probleme.push("Zu lang: der Look fiel weg.");
  }
  if (prompt.length > GRENZE) {
    prompt = bauen({ ohneLook: true, ohneSchaerfe: true });
    probleme.push("Zu lang: auch die Schärfe fiel weg.");
  }
  if (prompt.length > GRENZE && eimer.rest.length > 1) {
    prompt = bauen({ ohneLook: true, ohneSchaerfe: true, ohneZusatz: true });
    probleme.push("Zu lang: auch der Zusatz fiel weg.");
  }

  return { prompt: prompt.trim(), negative: negativText, probleme };
}
