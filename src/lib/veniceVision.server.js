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

// The vision model is read from Venice's catalog instead of being hard-wired.
async function visionModel() {
  const { models, error } = await veniceModels("text");
  if (error) return { error };
  const found = (models ?? []).find((entry) => entry.model_spec?.capabilities?.supportsVision === true);
  return found ? { id: found.id } : { error: "Venice meldet gerade kein Vision-Modell." };
}

async function ask({ system, text, images }) {
  const { id, error } = await visionModel();
  if (error) return { error };
  const content = [{ type: "text", text }];
  for (const url of images ?? []) content.push({ type: "image_url", image_url: { url } });
  const result = await venicePost("/chat/completions", {
    model: id,
    max_tokens: 600,
    messages: [{ role: "system", content: system }, { role: "user", content }],
  });
  if (!result.response) return result;
  const body = await result.response.json().catch(() => null);
  const answer = body?.choices?.[0]?.message?.content?.trim();
  return answer ? { text: answer } : { error: "Das Modell hat keinen Text geliefert." };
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