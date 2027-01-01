// src/lib/promptPruefer.js
// Nimmt einen fertigen Prompt, zieht ihn auf die Wahl und sortiert ihn.
// Grundsatz: nur ergaenzen und ordnen, nie umformulieren.
// Gekuerzt wird ausschliesslich am Ende.

import {
  AKTE, ALLEIN_KAMERA, FORMAT, GRENZE, KAMERA_TEXT, NEG_MAX,
  allein, buildNeg, buildPrompt, camId, formatFuer, kameraNach,
  migriereCam, nachziehen, pruefe, schneide, schneideListe, zeigbar,
} from "@/lib/promptNeu";

const VERBOTEN = [
  "photorealistic", "8k", "cinematic", "hyperdetailed", "explosive", "massive",
  "fountain", "jet", "spray", "gush", "huge load", "thick white", "bokeh",
  "studio light", "shallow depth of field",
];

const NEGATIV = /(^|\n|\s-\s*)(negative|negativ)\s*:/i;

const OHNE_PUNKT = (text) => String(text).replace(/[.\s]+$/, "");
const KERN = (satz) => OHNE_PUNKT(satz).toLowerCase().slice(0, 30);

const zerlegen = (text) =>
  String(text)
    .replace(/\.\.+/g, ".")
    .replace(/\.(\s|$)/g, ", ")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

// Rueckfall fuer eigene Saetze, die im Ziel nicht vorkommen.
const RUECKFALL = [
  [/^(camera|shot|view from)/i, 1],
  [/^(horizontal|vertical|square) \d+:\d+/i, 2],
  [/^his lower body stays in frame/i, 3],
  [/^(exactly one|one woman|a man and|a woman alone|two women)/i, 4],
  [/^his head (in|out of) frame/i, 5],
  [/^(on|at|over|in|against) (a|an|the) /i, 6],
  [/^\d+ cm\b|^his penis about/i, 9],
  [/^(her face|her eyes)/i, 11],
  [/^(his|her) (free )?hand|^both her hands|^his hands/i, 13],
  [/^(her body|her skin)/i, 14],
  [/^(amateur photo|natural light)/i, 15],
  [/^(a thin squirt|a strong squirt|his cum)/i, 16],
  [/^off-centre/i, 17],
];

const rueckfall = (satz) => RUECKFALL.find(([muster]) => muster.test(satz))?.[1] ?? 8;

// Kamera aus dem Text erkennen: die Kamera-Saetze sind eindeutig.
function camSpur(text) {
  for (const [id, satz] of Object.entries(KAMERA_TEXT)) {
    if (text.includes(satz)) return migriereCam(id);
  }
  return null;
}

// Die Wahl auf einen vollstaendigen, stimmigen Stand bringen.
function ausrichten(wahl, text, ergaenzt) {
  const roh = nachziehen(wahl);

  const spur = camSpur(text);
  if (!roh.cam || !wahl?.cam) roh.cam = spur ?? roh.cam;

  const akt = AKTE.find((a) => a.id === roh.akt);
  if (akt?.loch && akt.loch !== "keins" && roh.cam && !zeigbar(roh.cam, akt.loch)) {
    const ersatz = kameraNach(roh.haltung).find((id) => zeigbar(id, akt.loch));
    if (ersatz) {
      ergaenzt.push(`Standpunkt kann "${akt.loch}" nicht zeigen, auf ${ersatz} gewechselt`);
      roh.cam = ersatz;
    }
  }
  return nachziehen(roh);
}

export function pruefen(text, wahl = {}) {
  const ergaenzt = [];
  let negEigen = String(wahl?.negativ ?? "").trim();
  let roh = String(text ?? "").trim();

  // Ein mitgeschriebenes Negativ wird abgetrennt.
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
  const camText = KAMERA_TEXT[zielCam] || "";
  const fremdeCams = new Set([...Object.values(KAMERA_TEXT), ...Object.values(ALLEIN_KAMERA)]);

  // Vorhandenes uebernehmen, Verbotenes raus, fremde Kamera und fremdes Format raus.
  const behalten = [];
  for (const satz of zerlegen(roh)) {
    let sauber = satz;
    for (const wort of VERBOTEN) {
      const re = new RegExp(`\\b${wort}\\b,?\\s*`, "gi");
      if (re.test(sauber)) {
        sauber = sauber.replace(re, "").replace(/\s{2,}/g, " ").trim();
        ergaenzt.push(`"${wort}" entfernt.`);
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
    ergaenzt.push(`Ergaenzt: ${satz.slice(0, 50)}`);
  }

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
  if (camText && !prompt.startsWith(camText)) {
    prompt = `${camText}, ${prompt}`;
    ergaenzt.push("Kamera-Satz vorangestellt.");
  }

  // Negativ vollstaendig aus der Wahl, das mitgegebene bleibt.
  let neg = [negEigen, buildNeg(wahlFest)].filter(Boolean).join(", ").replace(/(,\s*){2,}/g, ", ");
  if (allein(wahlFest) && !/no man\b|keine zweite person/i.test(neg)) {
    neg = [neg, "keine zweite Person", "keine Haende eines Mannes"].filter(Boolean).join(", ");
    ergaenzt.push("Allein-Negative ergaenzt");
  }

  // Letzter Durchgang: Anker, Grenzen.
  const geprueft = pruefe(wahlFest, prompt, neg);

  // Durch den Anker erneut ordnen, damit er an seinem Platz steht.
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

  // Kuerzen ausschliesslich am Ende.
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

export default pruefen;