import { createFileRoute } from "@tanstack/react-router";
import { Buffer } from "node:buffer";
import { venicePost } from "@/lib/veniceApi.server";
import { getEditModelInfo } from "@/lib/veniceEdit.server";

// Temporär: prüft, ob Venice mehrere Bilder per signiertem Link annimmt.
export const Route = createFileRoute("/api/public-routes/lauf-test")({
  server: {
    handlers: {
      GET: async ({ request, context }) => {
        const url = new URL(request.url);
        const ids = (url.searchParams.get("ids") ?? "").split(",").filter(Boolean);
        const model = url.searchParams.get("model") ?? "seedream-v5-pro-edit";
        const base44 = context.getBase44().asServiceRole;
        const started = Date.now();
        try {
          const links = [];
          for (const id of ids) {
            const asset = await base44.entities.ImageAsset.get(id);
            const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: asset.file_url, expires_in: 600 });
            links.push(signed_url);
          }
          const info = await getEditModelInfo(model);
          const result = await venicePost("/image/multi-edit", {
            modelId: model,
            images: links,
            prompt: "Put the woman from the second image next to the person in the first image, same faces, same bodies, bedroom background.",
            aspect_ratio: "auto",
            output_format: "png",
            safe_mode: false,
            enhance_prompt: false,
            disable_prompt_optimization_thinking: true,
            ...(info.resolutions?.includes("2K") && { resolution: "2K" }),
          });
          if (!result.response) return Response.json({ step: "venice", error: result.error, status: result.status, ms: Date.now() - started });
          const type = result.response.headers.get("content-type") ?? "";
          if (type.includes("json")) {
            const body = await result.response.json().catch(() => null);
            return Response.json({ json: true, ms: Date.now() - started, body: JSON.stringify(body).slice(0, 300) });
          }
          const bytes = Buffer.from(await result.response.arrayBuffer());
          return Response.json({ ok: true, ms: Date.now() - started, bytes: bytes.length });
        } catch (error) {
          return Response.json({ step: "throw", error: String(error?.message ?? error), ms: Date.now() - started });
        }
      },
    },
  },
});