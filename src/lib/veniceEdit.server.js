import { Buffer } from "node:buffer";
import { veniceModels, venicePost } from "@/lib/veniceApi.server";
import { VENICE_EDIT_MODELS as EDIT_MODELS } from "@/lib/tools";

// Venice refuses a request body over 32 MiB.
const MAX_BODY = 32 * 1024 * 1024;

const FALLBACK = { maxInputImages: 3, promptCharacterLimit: 1500, aspectRatios: ["auto"], resolutions: [] };

// Reads the limits Venice publishes for a model, so the editor can bound its slots.
export async function getEditModelInfo(model) {
  if (!EDIT_MODELS[model]) return { status: 400, error: `Unbekanntes Modell: ${model}` };
  const { models } = await veniceModels("inpaint");
  const constraints = (models ?? []).find((entry) => entry.id === model)?.model_spec?.constraints ?? {};
  return {
    model,
    label: EDIT_MODELS[model],
    maxInputImages: constraints.maxInputImages ?? (constraints.combineImages === false ? 1 : FALLBACK.maxInputImages),
    promptCharacterLimit: constraints.promptCharacterLimit ?? FALLBACK.promptCharacterLimit,
    aspectRatios: constraints.aspectRatios ?? FALLBACK.aspectRatios,
    resolutions: constraints.resolutions ?? FALLBACK.resolutions,
  };
}

// One image goes to /image/edit, base plus mask plus references to /image/multi-edit.
export async function editWithVenice({ model, prompt, base, mask, references, aspect, resolution }) {
  if (!EDIT_MODELS[model]) return { status: 400, error: `Unbekanntes Modell: ${model}` };
  const info = await getEditModelInfo(model);
  const images = [base, ...(mask ? [mask] : []), ...references];
  if (images.length > info.maxInputImages) {
    return { status: 413, error: `Dieses Modell nimmt höchstens ${info.maxInputImages} Bilder. Bitte Referenzbilder reduzieren.` };
  }

  const params = {
    prompt,
    aspect_ratio: aspect || "auto",
    output_format: "png",
    safe_mode: false,
    enhance_prompt: false,
    disable_prompt_optimization_thinking: true,
    // Venice answers 400 when a model does not offer the resolution tier.
    ...(info.resolutions.includes(resolution) && { resolution }),
  };
  const body = images.length === 1 ? { model, image: images[0], ...params } : { modelId: model, images, ...params };
  if (JSON.stringify(body).length > MAX_BODY) {
    return { status: 413, error: "Die Bilder sind zusammen zu groß. Bitte Referenzbilder reduzieren." };
  }

  const result = await venicePost(images.length === 1 ? "/image/edit" : "/image/multi-edit", body);
  if (!result.response) return result;

  const mediaType = result.response.headers.get("content-type")?.split(";")[0] ?? "image/png";
  const bytes = Buffer.from(await result.response.arrayBuffer());
  return { mediaType, bytes, image: `data:${mediaType};base64,${bytes.toString("base64")}` };
}