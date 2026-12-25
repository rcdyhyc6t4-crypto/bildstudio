// Einführung und Halten: dieselben Regeln für Prüfung, Prompt und Bildkontrolle.

// Ein Spielzeug braucht ein Bild aus der Ansicht, in der es im Prompt steht.
export const TOY_VIEWS = [
  {
    id: "front",
    label: "von vorne",
    en: "straight frontal product view, the object upright, its front facing the viewer, the whole object inside the frame",
  },
  {
    id: "side",
    label: "von der Seite",
    en: "exact side profile product view, the object lying horizontally, its full length and its base visible",
  },
  {
    id: "top",
    label: "von oben",
    en: "product view from straight above, looking down on the object, its full shape visible",
  },
];

export const viewOf = (id) => TOY_VIEWS.find((view) => view.id === id) ?? TOY_VIEWS[0];

// "Dildo vaginal" ist eine Szene, das Produkt heißt "Dildo".
export const toyProductName = (label) => String(label ?? "")
  .replace(/\s+(?:vaginal|anal|am Kitzler|im Mund|in der Hand|neben ihr|am Kopfteil)$/i, "")
  .replace(/\s+/g, " ")
  .trim();

// Ein Prompt mit ihm braucht zwei Personen, alles andere eine.
export const personsNeeded = (text) => {
  const raw = String(text ?? "");
  // Jede Erwähnung eines Mannes – auch "sein Mund" oder "er leckt" – braucht seine Referenz.
  const needsHim = /\b(?:his|him|he|man|men|male|er|ihm|ihn|seine[mnrs]?)\b/i.test(raw)
    || /\b(?:penis|glans|shaft|cock|testicles|scrotum|balls)\b/i.test(raw)
    || /\b(?:two people|both of them|zwei personen)\b/i.test(raw);
  return { count: needsHim ? 2 : 1, needsHim };
};

const ZONES = [
  ["vagina", /\b(?:in (?:her|the) (?:vagina|pussy|cunt)|vaginal(?:ly)?)\b/i],
  ["anus", /\b(?:in (?:her|the) (?:ass|anus|butt)|anal(?:ly)?|rectal)\b/i],
  ["mouth", /\b(?:in (?:her|the) mouth|orally|between (?:her|the) lips)\b/i],
];

const TOY_WORD = /\b(?:dildo|plug|vibrator|bullet|cockring|satisfyer|toy|spielzeug)\b/i;
const PENETRATES = /\b(?:penetrat\w*|insert\w*|enter\w*|inside|deep|buried|dringt|einführt)\b/i;
const HAND = /\b(?:hand|hands|fist|fingers?)\b/i;
// Anilingus ist Mundarbeit an ihrem Anus.
const ORAL_ANAL = /\b(?:anilingus|rimming|rim ?job|licks? her (?:ass|anus|butt)|tongue (?:in|at|on) her (?:ass|anus))\b/i;

// "keine Hand am Spielzeug" ist kein Widerspruch, sondern eine Ansage.
const NEGATED = /\b(?:no|without|not|kein\w*|ohne)\b[^.,;]*/gi;

// Was der Prompt falsch festlegt, wird benannt: die Prüfung korrigiert es danach.
export const contactProblems = (text) => {
  const problems = [];
  const raw = String(text ?? "");
  if (!raw.trim()) return problems;
  const sentences = raw.split(/(?<=[.!?])\s+/).map((entry) => entry.trim()).filter(Boolean);
  // Für die Hand-Prüfung zählt nur, was die Hand tut, nicht was sie nicht tut.
  const positive = raw.replace(NEGATED, " ");

  // Anal: es dringt ein Penis oder ein Spielzeug ein, niemals eine Hand.
  if (/\b(?:anal|anus|rectal|arsch)\b/i.test(raw)) {
    const handPenetrates = positive.split(/(?<=[.!?])\s+/).some((sentence) => HAND.test(sentence) && PENETRATES.test(sentence)
      && !/\b(?:penis|glans|shaft|dildo|plug|vibrator|bullet|cockring|satisfyer|toy)\b/i.test(sentence));
    if (handPenetrates) {
      problems.push("Bei anal dringt ein Penis oder ein Spielzeug ein, keine Hand. Bitte das eindringende Objekt benennen.");
    }
  }

  // Anilingus ist Mundarbeit von ihm: zwei Personen, keine Hand.
  if (ORAL_ANAL.test(raw)) {
    if (!/\b(?:his|him|he|man|er|ihm|ihn)\b/i.test(raw)) {
      problems.push("Anilingus braucht zwei Personen: benenne ihn und seine Handlung.");
    }
    const handActs = sentences.some((sentence) => HAND.test(sentence) && /(?:ass|anus|anal|arsch)/i.test(sentence)
      && !/\b(?:mouth|tongue|lips|face|mund|zunge)\b/i.test(sentence));
    if (handActs) problems.push("Anilingus ist Mundarbeit: sein Mund oder seine Zunge, keine Hand.");
  }

  // Ein Spielzeug sitzt an genau einer Stelle.
  for (const sentence of sentences) {
    if (!TOY_WORD.test(sentence)) continue;
    const zones = ZONES.filter(([, pattern]) => pattern.test(sentence)).map(([zone]) => zone);
    if (zones.length > 1) {
      problems.push("Das Spielzeug sitzt an zwei Stellen gleichzeitig. Bitte genau eine Stelle benennen.");
      break;
    }
  }

  // "keine Hand am Spielzeug" und "Hand am Spielzeug" schließen sich aus.
  if (/\bno hand\b|\bwithout (?:a|his|her) hand\b|\bkeine hand\b/i.test(raw)
    && /\b(?:hand|hands) (?:on|around|holding|holds|grips|gripping)\b/i.test(positive)) {
    problems.push("Der Prompt sagt einmal „keine Hand“ und einmal „Hand am Spielzeug“. Bitte eine Fassung wählen.");
  }

  return problems;
};