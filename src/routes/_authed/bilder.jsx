import { createFileRoute } from "@tanstack/react-router";
import ImageGrid from "@/components/studio/ImageGrid";

export const Route = createFileRoute("/_authed/bilder")({
  head: () => ({ meta: [{ title: "Meine Bilder – Bildstudio" }] }),
  component: () => (
    <div className="px-4 pb-8 md:h-full md:overflow-y-auto md:px-5">
      <h1 className="flex h-16 items-center text-xl md:text-2xl">Meine Bilder</h1>
      <ImageGrid />
    </div>
  ),
});
