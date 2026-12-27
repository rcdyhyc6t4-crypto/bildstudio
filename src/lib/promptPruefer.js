// src/lib/promptPruefer.js
// Prüft einen fertigen Prompt gegen die Wahl aus dem Baukasten.
// Grundsatz: nur ergänzen und sortieren, nie umformulieren.
// Gekürzt wird ausschließlich am Ende — erst Look, dann Schärfe, dann Extras.

import {
  GRENZE, NEG_MAX, bereinige, buildNegative, leereWahl, mitZiel, stufen,
} from "@/lib/promptBaukasten";

const OHNE_PUNKT = (text) => text.replace(/[.\s]+$/, "");

const MARKE = /^(a man and a woman|a woman alone|a man alone|exactly one)/i;
const NEGATIV = /(^|\n|\s-\s*)(negative|negativ)\s*:/i;

const TEILEN = (roh) => roh.replace(/\s+-\s*(?:Negative|Negativ)\s*:\s*/gi, "\n\nNegative: ");

export function pruefen(text, { art, werkzeug, tiefe, refs, negativ } = {}) {
  const ergaenzt = [];
  let prompt = TEILEN(String(text ?? "")).trim();
  let neg = String(negativ ?? "").trim();

  const wahl = bereinige({
    ...leereWahl(),
    art: art ?? null,
    werkzeug: werkzeug ?? null,
    tiefe: tiefe ?? null,
    refs: refs ?? null,
  });

  // Ein Negativ, das im Prompt steht, wird abgetrennt.
  const treffer = prompt.match(NEGATIV);
  if (treffer && treffer.index > 0) {
    const ab = prompt.slice(treffer.index + treffer[0].length).trim();
    prompt = prompt.slice(0, treffer.index).trim();
    neg = [neg, ab].filter(Boolean).join(", ");
  }
  prompt = prompt.replace(/^(?:negative|negativ)\s*:\s*/i, "").trim();

  // Fehlender Identitätsblock wird vorangestellt, aber nur einmal.
  if (!MARKE.test(prompt)) {
    const block = wahl.refs === 3
      ? "A man alone."
      : wahl.refs === 0 || wahl.refs === 4
        ? "A woman alone."
        : "A man and a woman.";
    prompt = `${block}\n\n${prompt}`;
    ergaenzt.push("Identitätsblock vorangestellt.");
  }

  // Fehlender Tiefensatz wird wortwörtlich aus der Stufe gesetzt.
  const liste = stufen(wahl);
  const index = wahl.tiefe ?? 0;
  const stufe = liste[index] ?? liste[0] ?? null;
  const kern = stufe ? OHNE_PUNKT(stufe[2]).replace(/\{Z\}/g, "").toLowerCase() : "";
  if (stufe && kern && !prompt.toLowerCase().includes(kern.slice(0, 24))) {
    prompt = `${prompt}\n\n${OHNE_PUNKT(mitZiel(stufe[2], wahl))}.`;
    ergaenzt.push(`Tiefenstufe „${stufe[0]}“ ergänzt.`);
  }

  // Harte Geometrie gehört immer ans Ende.
  if (stufe && !prompt.includes("critical geometry")) {
    prompt = `${prompt}\n\ncritical geometry, do not change: ${OHNE_PUNKT(mitZiel(stufe[2], wahl))}.`;
    ergaenzt.push("Harte Geometrie gesetzt.");
  }

  // Negativ kommt vollständig aus dem Baukasten.
  neg = [neg, buildNegative(wahl)].filter(Boolean).join(", ");
  if (neg.length > NEG_MAX) neg = neg.slice(0, NEG_MAX).replace(/,\s*[^,]*$/, "");

  // Kürzen nur am Ende.
  const absaetze = prompt.split(/\n\n/).filter(Boolean);
  const stufenWorte = ["light:", "focus", "critical geometry"];
  while (prompt.length > GRENZE && absaetze.length > 3) {
    const stelle = absaetze.findIndex((absatz) => stufenWorte.some((wort) => absatz.toLowerCase().startsWith(wort)));
    absaetze.splice(stelle >= 0 ? stelle : absaetze.length - 1, 1);
    prompt = absaetze.join("\n\n");
    ergaenzt.push("Am Ende gekürzt.");
  }

  const hinweis = prompt.length > GRENZE
    ? `Der Prompt ist ${prompt.length} Zeichen lang, die Grenze liegt bei ${GRENZE}.`
    : "";

  return { prompt: prompt.trim(), negative: neg, ergaenzt: [...new Set(ergaenzt)], hinweis };
}