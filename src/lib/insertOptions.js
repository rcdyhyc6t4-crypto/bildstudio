// Etwas hinzufügen: welches Objekt, wo es liegt und wie groß es ist.
import { TOY_PRODUCTS } from "@/lib/sceneCatalog";

export const PRODUCTS = TOY_PRODUCTS;

export const productOf = (id) => PRODUCTS.find((entry) => entry.id === id) ?? PRODUCTS[0];

// Ansichten eines eigenen Toys: das ganze Objekt und die Seiten.
export const VIEWS = [
  { id: "full", label: "Ganzes" },
  { id: "front", label: "Vorne" },
  { id: "side", label: "Seite" },
  { id: "back", label: "Hinten" },
  { id: "top", label: "Oben" },
];

export const viewOf = (id) => VIEWS.find((entry) => entry.id === id) ?? VIEWS[0];

// Welche Ansichten das Toy wirklich hat.
export const viewsOf = (toy) => VIEWS.filter((view) => Boolean(toy?.[`${view.id}_asset_id`]));

// Das Bild, das als Vorlage mitreist: die gewählte Ansicht, sonst irgendeine vorhandene.
export const viewAssetId = (toy, view) => toy?.[`${view}_asset_id`]
  || toy?.side_asset_id || toy?.full_asset_id || toy?.front_asset_id || toy?.top_asset_id || toy?.back_asset_id || "";

const KIND_EN = { dildo: "dildo", plug: "butt plug", wand: "wand vibrator", bullet: "bullet vibrator", ring: "cock ring", other: "sex toy" };

// Maße als Satz für den Prompt: damit die Größe im Bild stimmt.
export const sizeTextOf = (toy) => {
  const parts = [];
  if (toy?.length_cm) parts.push(`about ${toy.length_cm} cm long`);
  if (toy?.diameter_cm) parts.push(`about ${toy.diameter_cm} cm thick`);
  return parts.length ? ` It is ${parts.join(" and ")}.` : "";
};

// Was das Objekt ist, auf Englisch, mit Farbe und Material.
export const descriptionOf = (toy) => {
  const look = [toy?.color, toy?.material].filter(Boolean).join(" ");
  return `${look ? `${look} ` : ""}${KIND_EN[toy?.kind] ?? "sex toy"}`.trim();
};

// Eingeführt oder aufgelegt, mit der einführbaren Länge.
export const usageTextOf = (toy) => {
  if (toy?.usage === "place") return " It is not inserted, it lies on the surface as marked.";
  if (toy?.insertable_cm) return ` Only about ${toy.insertable_cm} cm of it is inside, the rest stays outside.`;
  return "";
};

// Wo die Hand es hält: die Markierung sitzt am Bild des ganzen Toys.
export const gripTextOf = (toy) => {
  if (toy?.grip_y == null) return "";
  if (toy.grip_y < 0.34) return " The hand holds it near the tip end.";
  if (toy.grip_y > 0.66) return " The hand holds it near the base.";
  return " The hand holds it in the middle.";
};

// Wo das Objekt im Bild liegt: die Markierung zeigt die genaue Stelle.
export const PLACES = [
  { id: "hand", label: "In ihrer Hand", en: "held in her hand" },
  { id: "body", label: "Auf ihrem Körper", en: "resting on her body" },
  { id: "surface", label: "Auf der Unterlage", en: "lying on the surface next to her" },
  { id: "background", label: "Im Hintergrund", en: "standing in the background of the scene" },
];

export const placeOf = (id) => PLACES.find((entry) => entry.id === id) ?? PLACES[0];

export const SIZES = [
  { id: "match", label: "Passend zur Person", en: "Its size fits the person and the scene." },
  { id: "small", label: "Klein", en: "It is clearly smaller than the person's hand." },
  { id: "large", label: "Groß", en: "It is large but still plausible next to the person." },
];

export const sizeOf = (id) => SIZES.find((entry) => entry.id === id) ?? SIZES[0];

// toy: { description, sizeText } – aus dem Katalog oder aus einem eigenen Toy.
export function buildInsertPrompt({ toy, place, size, detail }) {
  const where = placeOf(place);
  const scale = sizeOf(size);
  const extra = detail?.trim() ? ` Exact position: ${detail.trim()}.` : "";
  return `Insert the object from image 2 into the marked area: ${toy.description}, ${where.en}.${extra}${toy.sizeText ?? ""}${toy.usageText ?? ""}${toy.gripText ?? ""} `
    + "It must be exactly the object from image 2: same shape, same colour, same material, same details. "
    + `Match the perspective, the scale and the light of the photo, and give it a realistic contact shadow. ${scale.en} `
    + "Change only the marked area. Keep everything else exactly as it is: same person, same face, same pose, same background, same colours, no text, no watermark.";
}