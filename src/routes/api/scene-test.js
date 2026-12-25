import { createFileRoute } from "@tanstack/react-router";
import * as fns from "@/lib/server-fns";

export const Route = createFileRoute("/api/scene-test")({
  server: {
    handlers: {
      GET: async () => Response.json({ exports: Object.keys(fns).length, hasRunScene: typeof fns.runScene === "function" }),
    },
  },
});