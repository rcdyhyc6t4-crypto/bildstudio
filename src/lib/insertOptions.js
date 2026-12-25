// Etwas hinzufügen: welches Objekt, wo es liegt und wie groß es ist.
import { TOY_PRODUCTS } from "@/lib/sceneCatalog";

export const PRODUCTS = TOY_PRODUCTS;

export const productOf = (id) => PRODUCTS.find((entry) => entry.id === id) ?? PRODUCTS[0];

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

export function buildInsertPrompt({ product, place, size, detail }) {
  const entry = productOf(product);
  const where = placeOf(place);
  const scale = sizeOf(size);
  const extra = detail?.trim() ? ` Exact position: ${detail.trim()}.` : "";
  return `Insert the object from image 2 into the marked area: ${entry.label.toLowerCase()}, ${where.en}.${extra} `
    + `It must be exactly the object from image 2: same shape, same colour, same material, same details. `
    + `Match the perspective, the scale and the light of the photo, and give it a realistic contact shadow. ${scale.en} `
    + "Change only the marked area. Keep everything else exactly as it is: same person, same face, same pose, same background, same colours, no text, no watermark.";
}