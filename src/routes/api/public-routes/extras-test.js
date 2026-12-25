import { createFileRoute } from "@tanstack/react-router";
import { createPerson, ensureToy } from "@/lib/promptExtras.server";

// Temporär: prüft das Anlegen fehlender Toys und Personen.
export const Route = createFileRoute("/api/public-routes/extras-test")({
  server: {
    handlers: {
      GET: async ({ request, context }) => {
        const url = new URL(request.url);
        const what = url.searchParams.get("what") ?? "toy";
        const base44 = context.getBase44().asServiceRole;
        try {
          if (what === "toy") return Response.json(await ensureToy(base44, url.searchParams.get("name") ?? "Satisfyer"));
          const person = await createPerson(base44, {
            name: url.searchParams.get("name") ?? "Testperson",
            description: "woman in her thirties, long dark hair, slim, natural body",
            kind: "her",
          });
          return Response.json({ error: person.error, anatomy: person.anatomy, asset: person.asset?.name, set: person.set?.name, id: person.asset?.id });
        } catch (error) {
          return Response.json({ step: "throw", error: String(error?.message ?? error) });
        }
      },
    },
  },
});