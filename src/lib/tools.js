import { Eraser, ImageOff, ImagePlus, Mountain, Pencil, Sparkles } from "lucide-react";

const KEEP = "Keep everything else in the photo exactly as it is.";

// One entry per tool in the sidebar. `build` turns the typed text into the instruction for Seedream.
export const TOOLS = {
  create: {
    path: "/", improve: true, title: "Bild erstellen", icon: ImagePlus, promptLabel: "Was soll zu sehen sein?",
    placeholder: "z. B. Ein Wohnmobil an einem See in Norwegen, Abendsonne, realistisches Foto",
    build: (text) => text,
    info: "Beschreibe das Bild einfach auf Deutsch. Je genauer, desto besser. Vorlagen sind freiwillig: Seedream orientiert sich dann daran.",
  },
  edit: {
    path: "/bearbeiten", improve: true, title: "Bild bearbeiten", icon: Pencil, needsImage: true, promptLabel: "Was soll geändert werden?",
    placeholder: "z. B. Mach den Himmel blau und die Hauswand weiß",
    build: (text) => text,
    info: "Bild auswählen und reinschreiben, was anders sein soll. Du kannst das Ergebnis danach immer weiter bearbeiten.",
  },
  cutout: {
    path: "/hintergrund-weg", title: "Hintergrund weg", icon: ImageOff, needsImage: true, single: true, transparent: true,
    build: () => `Remove the background completely and return only the main subject on a transparent background, with clean edges. Do not change the subject.`,
    info: "Das Motiv bleibt, der Hintergrund wird durchsichtig (PNG).",
  },
  background: {
    path: "/hintergrund-tauschen", improve: true, title: "Hintergrund tauschen", icon: Mountain, needsImage: true, single: true, promptLabel: "Neuer Hintergrund",
    placeholder: "z. B. Helles Studio, Holztisch, Strand",
    build: (text) => `Replace only the background with: ${text}. Match light and shadows to the subject. Do not change the subject.`,
    info: "Das Motiv bleibt, nur der Hintergrund wird ersetzt.",
  },
  remove: {
    path: "/entfernen", title: "Etwas entfernen", icon: Eraser, needsImage: true, single: true, promptLabel: "Was soll weg?",
    placeholder: "z. B. Die Mülltonne links",
    build: (text) => `Remove this from the photo: ${text}. Fill the gap naturally. ${KEEP}`,
    info: "Schreib, was verschwinden soll. Die Lücke wird passend aufgefüllt.",
  },
  enhance: {
    path: "/verbessern", title: "Foto verbessern", icon: Sparkles, needsImage: true, single: true,
    build: () => `Improve the technical quality of this photo: sharper, less noise, balanced exposure and natural colors. Do not add, remove or change any content.`,
    info: "Macht das Foto schärfer und heller, der Inhalt soll gleich bleiben. Feine Details kann die KI trotzdem neu erfinden.",
  },
};

export const RATIOS = ["1:1", "4:3", "3:4", "3:2", "2:3", "16:9", "9:16", "2:1", "1:2"];
export const RATIO_LABELS = { "1:1": "1:1 Quadrat", "4:3": "4:3 Quer", "3:4": "3:4 Hoch", "16:9": "16:9 Breitbild", "9:16": "9:16 Handy" };
export const RESOLUTIONS = { "1.5K": "Normal", "2K": "Hoch (2K)" };
export const MAX_SOURCES = 6;

export const nearestRatio = (w, h) => {
  if (!w || !h) return "auto";
  const distance = (ratio) => { const [a, b] = ratio.split(":").map(Number); return Math.abs(Math.log(w / h / (a / b))); };
  return [...RATIOS].sort((a, b) => distance(a) - distance(b))[0];
};

export const estimateCost = ({ resolution, sources, count }) => count * ((resolution === "2K" ? 0.035 : 0.02) + sources * 0.008);
export const formatUsd = (value) => `${value.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 3 })} $`;
