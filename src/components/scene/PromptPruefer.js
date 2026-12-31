// src/components/scene/PromptPruefer.js
// Prueft einen fertigen Prompt gegen promptNeu: fehlende Angaben, Grenzen,
// und ob der Pruefer selbst etwas nachziehen wuerde.

import { GRENZE, NEG_MAX, buildNeg, buildPrompt, fehltListe, pruefe } from "@/lib/promptNeu";

// Was am Prompt nicht stimmt, als Liste von Saetzen. Leer heisst: in Ordnung.
export const pruefePrompt = (prompt, neg, wahl) => {
  const hinweise = [];
  const text = String(prompt ?? "");
  const negativ = String(neg ?? "");

  if (!text.trim()) hinweise.push("Der Prompt ist leer.");

  const fehlt = fehltListe(wahl);
  if (fehlt.length) hinweise.push(`Es fehlt: ${fehlt.join(", ")}.`);

  if (text.trim()) {
    const lauf = pruefe(wahl, text, negativ);
    if (lauf.hinweis) hinweise.push(lauf.hinweis);
    if (lauf.prompt !== text) hinweise.push("Der Prüfer würde den Prompt ergänzen.");
    if (lauf.negative !== negativ) hinweise.push("Der Prüfer würde das Negativ ergänzen.");
  }

  if (text.length > GRENZE) hinweise.push(`Prompt über der Grenze: ${text.length} von ${GRENZE} Zeichen.`);
  if (negativ.length > NEG_MAX) hinweise.push(`Negativ über der Grenze: ${negativ.length} von ${NEG_MAX} Zeichen.`);

  // Gegenprobe: was der Baukasten aus derselben Wahl bauen würde.
  const soll = buildPrompt(wahl);
  const sollNeg = buildNeg(wahl);
  if (text.trim() && soll && soll !== text) hinweise.push("Der Prompt weicht vom Baukasten ab.");
  if (negativ.trim() && sollNeg && sollNeg !== negativ) hinweise.push("Das Negativ weicht vom Baukasten ab.");

  return hinweise;
};

// Kurzfassung fuer die Anzeige: erster Satz oder "in Ordnung".
export const kurzPruefung = (prompt, neg, wahl) => {
  const hinweise = pruefePrompt(prompt, neg, wahl);
  return hinweise.length ? hinweise[0] : "in Ordnung";
};

export default pruefePrompt;