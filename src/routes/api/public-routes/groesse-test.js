import { createFileRoute } from "@tanstack/react-router";

// Temporär: prüft, wie groß eine Antwort der Serverfunktionen sein darf.
export const Route = createFileRoute("/api/public-routes/groesse-test")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const mb = Number(new URL(request.url).searchParams.get("mb") ?? "1");
        const chunk = "A".repeat(1024 * 1024);
        return Response.json({ bytes: mb, image: chunk.repeat(Math.max(1, mb)) });
      },
    },
  },
});