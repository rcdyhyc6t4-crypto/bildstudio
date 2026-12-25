// Prüfregeln für eingefügte Prompts: lokal, ohne Modell, für Client und Server.
import { contactProblems, personsNeeded } from "@/lib/contactRules";
import { BLOCKS, IDENTITY_MARKER } from "@/lib/sceneCatalog";

export const ASPECTS = ["1:1", "4:3", "3:4", "3:2", "2:3", "16:9", "9:16", "2:1", "1:2", "21:9", "9:21", "5:4", "4:5"];

const escape = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Eine Szene pro Absatz, durch --- getrennt oder als nummerierte Liste.
export const splitPrompts = (text) => String(text ?? "")
  .split(/\n\s*(?:-{3,}|={3,})\s*\n|\n\s*\n|\n(?=\s*\d{1,3}[.)]\s+)/)
  .map((entry) => entry.replace(/^[-*•]\s+/, "").trim())
  .filter(Boolean);

// Platzhalter für Eingabebilder: @Image1, @Image2 … werden zu Worten.
export const takeReferences = (text) => {
  const numbers = new Set();
  const cleaned = String(text ?? "").replace(/@\s*(?:image|img|ref|bild)\s*(\d{1,2})/gi, (match, number) => {
    numbers.add(Number(number));
    // Bild 1 ist die Frau selbst: das sagt der Identitätsblock schon.
    return Number(number) === 1 ? " " : `the person from reference image ${number}`;
  });
  return { count: numbers.size, numbers: [...numbers].sort((a, b) => a - b), text: cleaned.replace(/\s{2,}/g, " ").trim() };
};

// Der feste Negativ-Teil: diese Punkte stehen in jedem Prompt.
export const FIXED_NEGATIVE = ["no extra limbs", "no deformed hands", "no text", "no watermark", "no additional people"];

// Zwei Einträge mit gleichem Kern sind derselbe Eintrag.
const keyOf = (value) => String(value ?? "")
  .toLowerCase()
  .replace(/\b(?:no|without|not|kein|keine|keinen|ohne)\b/g, " ")
  .replace(/[^a-z0-9äöüß ]+/g, " ")
  .replace(/\s+/g, " ")
  .trim();

const unique = (list) => {
  const seen = new Set();
  const out = [];
  for (const entry of list) {
    const key = keyOf(entry);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(entry);
  }
  return out;
};

// Eine EXCLUDE-Liste ist der Negativ-Teil, kein Bildinhalt.
// Stehen mehrere Listen im Text, werden sie zu einer zusammengefasst.
export const takeNegative = (text) => {
  const raw = String(text ?? "");
  const pattern = /\b(?:negative|exclude|excluded|avoid)\s*:\s*/gi;
  const cuts = [];
  let match;
  while ((match = pattern.exec(raw))) cuts.push({ start: match.index, end: match.index + match[0].length });
  if (!cuts.length) return { body: raw.trim(), negative: [] };
  const collected = [];
  cuts.forEach((cut, index) => {
    const end = cuts[index + 1]?.start ?? raw.length;
    collected.push(...raw.slice(cut.end, end).split(/[,;\n]/));
  });
  const negative = unique(collected
    .map((item) => item.replace(/^[-•*\s]+/, "").replace(/[.;\s]+$/, "").trim())
    .filter(Boolean));
  return { body: raw.slice(0, cuts[0].start).trim(), negative };
};

// Doppelungen fliegen raus: ein Satz, ein Identitätsblock, ein Negativ-Teil.
export const normalizePrompt = (text, { negative = null } = {}) => {
  const problems = [];
  const split = negative === null ? takeNegative(text) : { body: String(text ?? "").trim(), negative };
  if (split.negative.length) problems.push("Die EXCLUDE-Liste wurde als Negativ-Teil übernommen.");

  const sentences = split.body.split(/(?<=[.!?])\s+/).map((entry) => entry.trim()).filter(Boolean);
  const seen = new Set();
  const kept = [];
  const fromBody = [];
  let hasIdentity = false;
  for (const sentence of sentences) {
    // Verneinungen gehören in den Negativ-Teil, nicht in den Bildtext.
    const parts = sentence.split(/\s*,\s*/).filter(Boolean);
    const content = [];
    for (const part of parts) {
      const trimmed = part.trim().replace(/[.;\s]+$/, "");
      if (/^(?:no|not|without|kein|keine|keinen|ohne)\b/i.test(trimmed)) {
        fromBody.push(trimmed.charAt(0).toLowerCase() + trimmed.slice(1));
      } else {
        content.push(part);
      }
    }
    // Auch doppelte Teilstücke innerhalb eines Satzes bleiben einmal stehen.
    const partKeys = new Set();
    const partsKept = content.filter((part) => {
      const key = keyOf(part);
      if (!key || partKeys.has(key)) return false;
      partKeys.add(key);
      return true;
    });
    if (partsKept.length < content.length) problems.push("Ein doppelter Teilsatz wurde entfernt.");
    const clean = partsKept.join(", ").trim();
    const key = keyOf(clean);
    if (!key) continue;
    if (seen.has(key)) {
      problems.push("Ein doppelter Satz wurde entfernt.");
      continue;
    }
    seen.add(key);
    if (new RegExp(IDENTITY_MARKER, "i").test(clean)) hasIdentity = true;
    kept.push(clean);
  }

  let prompt = kept.join(" ");
  // Ein Satz endet mit Punkt, sonst klebt der Negativ-Teil daran.
  if (prompt && !/[.!?]$/.test(prompt)) prompt = `${prompt}.`;
  if (!hasIdentity) {
    prompt = `${BLOCKS.identityCompact.en} ${prompt}`;
    problems.push("Der Identitätsblock fehlte und wurde vorangestellt.");
  }
  // Bei zwei Personen wäre "no additional people" ein Widerspruch: dort heißt es "no third person".
  const swap = (list) => (personsNeeded(prompt).needsHim
    ? list.map((entry) => (/^no additional people$/i.test(entry) ? "no third person" : entry))
    : list);
  // Die festen Punkte gehören dazu, doppelt steht keiner.
  const negativeList = unique([...swap(split.negative), ...swap(fromBody), ...swap(FIXED_NEGATIVE)]);
  if (fromBody.length) problems.push("Verneinungen aus dem Text wurden in den Negativ-Teil verschoben.");
  if (negativeList.length) prompt = `${prompt} Negative: ${negativeList.join(", ")}.`;
  return { prompt: prompt.replace(/\s{2,}/g, " ").trim(), negative: negativeList, problems };
};

// Das Seitenverhältnis ist eine Einstellung, kein Inhalt: es wird aus dem Text gelöst.
export const takeAspect = (text) => {
  let rest = String(text ?? "");
  let aspect = "";
  for (const token of ASPECTS) {
    const hit = new RegExp(`(?:^|[\\s,;(])${escape(token)}(?=[\\s,;.)]|$)`).test(rest);
    if (!hit) continue;
    aspect = token;
    rest = rest
      .replace(new RegExp(`\\s*(?:(?:--)?(?:ar|aspect[_ ]?ratio)\\s*[:=]?\\s*)?${escape(token)}\\s*`, "gi"), " ")
      .replace(/\s{2,}/g, " ")
      .trim();
    break;
  }
  return { aspect, text: rest };
};

// Was nicht in den Prompt gehört, weil es eine Einstellung oder ein Modellname ist.
const NOISE = [
  [/\s--(?:ar|v|s|q|n|seed|style|stylize|chaos|version)\s+\S+/gi, "Startparameter entfernt."],
  [/\b(?:seedream|flux|venice(?:\.ai)?|nano[ -]?banana|qwen|grok|firered)\b/gi, "Modellname entfernt (das Modell ist eine Einstellung)."],
  [/\b(?:1k|2k|4k|8k|1080p|2160p|uhd)\b/gi, "Auflösungsangabe entfernt (das ist eine Einstellung)."],
  [/^(?:prompt|szene|scene|beschreibung|description|text|bild)\s*:\s*/i, "Feldname entfernt."],
];

// Hoch, quer oder quadratisch – daraus ergibt sich, ob der Prompt zur Einstellung passt.
export const orientationOf = (aspect) => {
  if (!aspect || aspect === "auto") return "";
  const [width, height] = String(aspect).split(":").map(Number);
  if (!width || !height) return "";
  return width === height ? "square" : width > height ? "landscape" : "portrait";
};

// Nur eindeutige Formatangaben: "landscape" oder "portrait" können auch Inhalt sein.
const ORIENTATION_WORDS = {
  portrait: /\b(?:vertical|hochformat|tall format)\b/i,
  landscape: /\b(?:horizontal|querformat|wide format)\b/i,
  square: /\b(?:square format|quadratisch)\b/i,
};

const ORIENTATION_LABEL = { portrait: "Hochformat", landscape: "Querformat", square: "Quadrat" };

// Ein Prompt wird lesbar gemacht und auf die Vorgaben geprüft.
export const localFix = (raw, { limit = 1500, hard = null, setting = "auto" } = {}) => {
  const problems = [];
  let text = String(raw ?? "").replace(/```[a-z]*/gi, "").trim();
  text = text.replace(/^["'„“]([\s\S]*)["'“”]$/, "$1").trim();

  // Viele Listen beginnen mit einer deutschen Bezeichnung: die gehört in den Titel.
  let suggested = "";
  // Der Name ist genau der Teil vor @Image1.
  const marker = text.search(/@\s*(?:image|img|ref|bild)\s*1\b/i);
  if (marker > 0) {
    const name = text.slice(0, marker)
      .replace(/\s*[–-]\s*\d{1,2}\s*:\s*\d{1,2}\s*$/, "")
      .replace(/[\s:–-]+$/, "")
      .trim();
    if (name) {
      suggested = name.slice(0, 60);
      text = text.slice(marker);
      problems.push("Der Name ist der Teil vor @Image1.");
    }
  }
  const head = text.match(/^([^\n\u2028]{3,80})[\n\u2028]\s*([\s\S]{120,})$/);
  if (!suggested && head && !/\.\s*$/.test(head[1])) {
    suggested = head[1].replace(/\s*[–-]\s*\d{1,2}\s*:\s*\d{1,2}\s*$/, "").trim();
    text = head[2].trim();
    if (suggested) problems.push("Die Bezeichnung aus der ersten Zeile wurde als Titel übernommen.");
  }

  const taken = takeAspect(text);
  text = taken.text;
  // Das eingestellte Format gewinnt; nur eine Abweichung wird gemeldet.
  const aspect = setting && setting !== "auto" ? setting : taken.aspect;
  if (taken.aspect && setting !== "auto" && taken.aspect !== setting) {
    problems.push(`Im Prompt stand ${taken.aspect}, eingestellt ist ${setting}. Es gilt die Einstellung.`);
  } else if (taken.aspect) {
    problems.push(`Seitenverhältnis ${taken.aspect} stand im Text und wird als Einstellung übernommen.`);
  }

  // Die EXCLUDE-Liste gehört nicht in den Bildtext, sie wird zum Negativ-Teil.
  const excluded = takeNegative(text);
  text = excluded.body;

  // @Image1 und @Image2 werden zu Worten: die Bilder reisen als Referenzen mit.
  const references = takeReferences(text);
  text = references.text;
  if (references.count) {
    problems.push(`Der Prompt nennt ${references.count} Referenzbild(er) – dafür werden Basisbild und Referenzen mitgesendet.`);
  }

  // Beschreibt der Text eine andere Lage als das Format, wird das angemerkt.
  const wanted = orientationOf(aspect);
  if (wanted) {
    const other = Object.keys(ORIENTATION_WORDS).find((key) => key !== wanted && ORIENTATION_WORDS[key].test(text));
    if (other) problems.push(`Der Prompt beschreibt ${ORIENTATION_LABEL[other]}, eingestellt ist ${ORIENTATION_LABEL[wanted]}. Es gilt die Einstellung.`);
  }

  for (const [pattern, note] of NOISE) {
    if (text.search(pattern) < 0) continue;
    text = text.replace(pattern, " ");
    problems.push(note);
  }
  text = text.replace(/\s{2,}/g, " ").replace(/\s+([.,;:])/g, "$1").trim();

  // Einführung und Halten müssen eindeutig sein.
  problems.push(...contactProblems(`${text} ${excluded.negative.join(", ")}`));
  // Identität und Negativ-Teil: genau einmal, ohne Doppelungen.
  const normalized = normalizePrompt(text, { negative: excluded.negative });
  text = normalized.prompt;
  problems.push(...normalized.problems);
  const border = hard ?? Math.floor(limit * 0.9);
  if (text.length > border) problems.push(`Der Prompt ist ${text.length} Zeichen lang, erlaubt sind ${border}.`);
  return { original: String(raw ?? "").trim(), prompt: text, aspect, problems, title: suggested };
};