import { createFileRoute } from "@tanstack/react-router";
import Studio from "@/components/studio/Studio";

export const Route = createFileRoute("/_authed/entfernen")({
  head: () => ({ meta: [{ title: "Gegenstand entfernen – Bildstudio" }] }),
  component: () => <Studio key="remove" toolId="remove" />,
});
