import { createFileRoute } from "@tanstack/react-router";
import Studio from "@/components/studio/Studio";
import { getImage } from "@/lib/server-fns";
import { signedUrl } from "@/lib/signedUrl";

export const Route = createFileRoute("/_authed/bearbeiten")({
  validateSearch: (search) => (typeof search.bild === "string" ? { bild: search.bild } : {}),
  loaderDeps: ({ search }) => ({ bild: search.bild }),
  loader: async ({ deps }) => {
    const image = deps.bild ? await getImage({ data: { id: deps.bild } }) : null;
    return image ? [{ key: image.id, imageId: image.id, url: await signedUrl(image.file_uri) }] : [];
  },
  head: () => ({ meta: [{ title: "Bild bearbeiten – Bildstudio" }] }),
  component: EditPage,
});

function EditPage() {
  const sources = Route.useLoaderData();
  return <Studio key={sources[0]?.key ?? "new"} toolId="edit" initialSources={sources} />;
}
