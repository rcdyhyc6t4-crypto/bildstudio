// Logische Fragen für "Etwas entfernen": erst was weg soll, dann womit die Lücke gefüllt wird.
export const SUBJECTS = [
  { id: "object", label: "Gegenstand", en: "object", fills: ["background", "surface", "skin"] },
  { id: "person", label: "Person", en: "person", fills: ["background"] },
  { id: "text", label: "Text oder Schrift", en: "text and lettering", fills: ["background", "surface", "fabric", "skin"] },
  { id: "stain", label: "Fleck", en: "stain", fills: ["skin", "fabric", "background"] },
  { id: "body", label: "Makel oder Körperteil", en: "small mark on the skin", fills: ["skin"] },
  { id: "other", label: "Etwas anderes", en: "detail", fills: ["background", "skin", "fabric", "surface"] },
];

export const FILLS = {
  background: { label: "Passend zum Hintergrund", en: "Fill the gap with the surrounding background, matching texture, color and light" },
  surface: { label: "Wand oder Boden", en: "Fill the gap with the surrounding wall or floor" },
  skin: { label: "Haut", en: "Fill the gap with natural skin, same tone and texture" },
  fabric: { label: "Stoff oder Kleidung", en: "Fill the gap with the surrounding fabric, same weave and folds" },
};

export const SCOPES = [
  { id: "exact", label: "Nur die markierte Stelle", en: "Change only the marked area" },
  { id: "wide", label: "Mit etwas Umfeld", en: "Blend the area into its surroundings so no edge stays visible" },
];

export const subjectOf = (id) => SUBJECTS.find((entry) => entry.id === id) ?? SUBJECTS[0];

// Nur die Füllungen, die zu dem passen, was entfernt wird.
export const fillOptionsOf = (subjectId) => subjectOf(subjectId).fills
  .map((id) => ({ id, ...FILLS[id] }));

export function buildRemovePrompt({ subjectId, fillId, scopeId, detail }) {
  const subject = subjectOf(subjectId);
  const fill = FILLS[fillId] ?? FILLS[subject.fills[0]];
  const scope = SCOPES.find((entry) => entry.id === scopeId) ?? SCOPES[0];
  const detailText = detail?.trim() ? ` What goes: ${detail.trim()}.` : "";
  return `Remove the ${subject.en} inside the marked area completely.${detailText} ${fill.en}. ${scope.en}. Keep everything else exactly as it is: same person, same face, same pose, same light, same colors, no new objects, no text, no watermark.`;
}