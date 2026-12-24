import { veniceModels, venicePost } from "@/lib/veniceApi.server";
import { getEditModelInfo } from "@/lib/veniceEdit.server";

const SHARED = "Übernimm die Formulierungen des Nutzers wörtlich, ergänze nur. Antworte ausschließlich mit dem Prompt.";

const SYSTEM = {
  "seedream-v5-5-edit": "Du schreibst Edit-Prompts für Seedream. Sehr literal, räumlich, konkrete Objekte und Positionen. KEINE Schönheitswörter. Max 60 Wörter.",
  "qwen-edit-uncensored": "Benenne Anatomie und konkrete Kleidungsstücke explizit, beschreibe den Zielzustand positiv, keine Schönheitswörter.",
  "firered-image-edit": "Minimaler Prompt: nur die Änderung, keine Bildbeschreibung.",
  "flux-2-max-edit": "Natürliche Sprache, präzise Pose, Objekt, Position, Licht. Keine Schönheitswörter.",
  "nano-banana-pro-edit": "Natürliche Sprache, präzise Pose, Objekt, Position, Licht. Keine Schönheitswörter.",
  default: "Du schreibst Prompts für einen Bild-Editor. Natürliche Sprache, präzise Objekte, Positionen und Licht. Keine Schönheitswörter.",
};

async function once(id, { system, text, images }) {
  const content = [{ type: "text", text }];
  for (const url of images ?? []) content.push({ type: "image_url", image_url: { url } });
  const result = await venicePost("/chat/completions", {
    model: id,
    max_tokens: 2000,
    messages: [{ role: "system", content: system }, { role: "user", content }],
  });
  if (!result.response) return { error: result.error };
  const body = await result.response.json().catch(() => null);
  const answer = body?.choices?.[0]?.message?.content?.trim().replace(/^"([\s\S]*)"$/, "$1").trim();
  return answer ? { text: answer } : { error: "Das Modell hat keinen Text geliefert." };
}

// The vision model comes from Venice's catalog, never a hard-wired id.
async function ask(payload) {
  const { models, error } = await veniceModels("text");
  if (error) return { error };
  const candidates = (models ?? []).filter((entry) => entry.model_spec?.capabilities?.supportsVision === true).slice(0, 2);
  if (!candidates.length) return { error: "Venice meldet gerade kein Vision-Modell." };
  let last = null;
  for (const candidate of candidates) {
    const answer = await once(candidate.id, payload);
    if (answer.text) return answer;
    last = answer.error;
  }
  return { error: last ?? "Das Modell hat keinen Text geliefert." };
}

export async function writePrompt({ targetModel, text, images }) {
  const system = `${SYSTEM[targetModel] ?? SYSTEM.default}\n${SHARED}`;
  const result = await ask({ system, text: text?.trim() || "Beschreibe die gewünschte Änderung.", images });
  if (result.error) return result;
  const info = await getEditModelInfo(targetModel);
  return { text: result.text, limit: info.promptCharacterLimit, overLimit: result.text.length > info.promptCharacterLimit };
}

export async function describeImage({ image }) {
  return ask({
    system: "Beschreibe das Bild als Startprompt für einen Bild-Editor: Motiv, Pose, Licht, Kleidung, Ausschnitt und Perspektive. Antworte ausschließlich mit dem Prompt, ohne Einleitung.",
    text: "Beschreibe dieses Bild als Startprompt.",
    images: [image],
  });
}