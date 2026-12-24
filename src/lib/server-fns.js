import { Buffer } from "node:buffer";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { improveText } from "@/lib/improve.server";
import { apiKey, callSeedream } from "@/lib/seedream.server";
import { MAX_SOURCES, RATIOS, RESOLUTIONS, VENICE_MODELS } from "@/lib/tools";
import { callVenice, veniceKey } from "@/lib/venice.server";
import { editWithVenice, getEditModelInfo as readEditModelInfo } from "@/lib/veniceEdit.server";
import { writePrompt } from "@/lib/veniceVision.server";

const Source = z.union([
  z.object({ dataUrl: z.string().max(9_000_000).regex(/^data:image\/(jpeg|png);base64,/) }),
  z.object({ imageId: z.string().max(64) }),
]);

const GenerateInput = z.object({
  prompt: z.string().trim().min(1).max(4000),
  note: z.string().max(4000),
  tool: z.string().max(30),
  aspect: z.enum(["auto", ...RATIOS]),
  resolution: z.enum(Object.keys(RESOLUTIONS)),
  provider: z.enum(["openrouter", "venice"]),
  model: z.string().max(60),
  editModel: z.string().max(60),
  transparent: z.boolean(),
  sources: z.array(Source).max(MAX_SOURCES),
});

export const getStatus = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const now = new Date();
    const since = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();
    // The cost line is a nice-to-have: a failed sum must not hide the missing-key notice.
    const totals = await context.getBase44().entities.StudioImage
      .aggregate({ query: { created_date: { $gte: since } }, sum: ["cost"] }).catch(() => null);
    return {
      hasKey: Boolean(apiKey()),
      hasVeniceKey: Boolean(veniceKey()),
      monthCost: totals ? (totals.rows?.[0]?.sum_cost ?? 0) : null,
    };
  });

export const listImages = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ cursor: z.string().max(2000).optional() }))
  .handler(({ data, context }) =>
    context.getBase44().entities.StudioImage.list({ sort: "-created_date", limit: 24, ...(data.cursor && { cursor: data.cursor }) }));

export const getImage = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().max(64) }))
  .handler(({ data, context }) =>
    context.getBase44().entities.StudioImage.get(data.id).catch((error) => {
      if (error.status === 404) return null;
      throw error;
    }));

export const deleteImage = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().max(64) }))
  .handler(async ({ data, context }) => {
    await context.getBase44().entities.StudioImage.delete(data.id);
    return { ok: true };
  });

export const generateImage = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(GenerateInput)
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const references = await Promise.all(data.sources.map(async (source) => {
      if (source.dataUrl) return source.dataUrl;
      const image = await base44.entities.StudioImage.get(source.imageId);
      const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: image.file_uri, expires_in: 900 });
      return signed_url;
    }));

    const result = data.provider === "venice"
      ? await callVenice({ ...data, model: VENICE_MODELS[data.model] ? data.model : "seedream-v5-5", references })
      : await callSeedream({ ...data, references });
    if (result.error) return { error: result.error };

    const extension = result.mediaType === "image/png" ? "png" : result.mediaType === "image/webp" ? "webp" : "jpg";
    const file = new File([result.bytes], `bild-${Date.now()}.${extension}`, { type: result.mediaType });
    const upload = () => base44.integrations.Core.UploadPrivateFile({ file });
    // The image is already paid for: try the upload a second time before giving up.
    const { file_uri } = await upload().catch(upload);
    const image = await base44.entities.StudioImage.create({
      file_uri, prompt: data.note, tool: data.tool, aspect_ratio: data.aspect, resolution: data.resolution,
      media_type: result.mediaType, ...(result.cost != null && { cost: result.cost }),
    });
    return { image };
  });

export const improvePrompt = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ text: z.string().trim().min(1).max(3500), tool: z.enum(["create", "edit", "background"]) }))
  .handler(({ data }) => improveText(data));

const Picture = z.string().max(12_000_000).regex(/^(data:image\/(png|jpe?g|webp);base64,|https:\/\/)/);

export const getEditModel = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ model: z.string().max(60) }))
  .handler(({ data }) => readEditModelInfo(data.model));

export const editImage = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({
    model: z.string().max(60),
    prompt: z.string().max(33000),
    base: Picture,
    mask: Picture.nullish(),
    references: z.array(Picture).max(12),
    aspect: z.string().max(10),
    resolution: z.enum(["1K", "2K", "4K"]),
  }))
  .handler(async ({ data }) => {
    // The text reaches Venice exactly as typed, only outer whitespace is trimmed.
    const prompt = data.prompt.trim();
    const result = await editWithVenice({ ...data, prompt });
    return result.error ? result : { image: result.image, mediaType: result.mediaType };
  });

export const writeEditPrompt = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({
    targetModel: z.string().max(60),
    text: z.string().max(33000),
    assetId: z.string().max(64).nullish(),
    mode: z.enum(["prompt", "anatomy"]).default("prompt"),
  }))
  .handler(async ({ data, context }) => {
    let image = null;
    if (data.assetId) {
      const base44 = context.getBase44();
      // Access rules keep this to the caller's own assets.
      const asset = await base44.entities.ImageAsset.get(data.assetId);
      const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: asset.file_url, expires_in: 600 });
      const response = await fetch(signed_url);
      if (!response.ok) return { error: "Das Bild konnte nicht geladen werden." };
      const bytes = Buffer.from(await response.arrayBuffer());
      const type = response.headers.get("content-type")?.split(";")[0] ?? "image/jpeg";
      image = `data:${type};base64,${bytes.toString("base64")}`;
    }
    return writePrompt({ targetModel: data.targetModel, text: data.text, image, mode: data.mode });
  });