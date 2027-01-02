// src/lib/kontaktPrompt.js
// Kurze Aktionsprompts, reale Posenvorlagen und optionale Fremdmaenner.

import { BINDUNG, REFERENZ, nachziehen } from "@/lib/promptNeu";

export const KONTAKT_AKTE = new Set([
  "rimmen",
  "rimmen_hand",
  "lecken_a",
  "blasen_prost",
]);

// Diese Bilder liefern nur Koerperposition, Handlung und Kamera.
// Sie werden immer hinter Basis und persoenlicher Referenz als @Image3 gesendet.
const KONTAKT_BILDER = {
  rimmen: "https://pix-egi.phncdn.com/c6371/videos/202511/10/29287125/original_29287125.mp4/plain/rs:fit:1280:720/vts:453?validfrom=1754352000&validto=2227737600&hash=AtI6BsuQUvtQEF4P9SUew1pideM%3D",
  rimmen_hand: "https://fi1-ph.ypncdn.com/videos/202405/06/452067081/original/(m=eaSaaTbWx)(mh=gAAvjnnTNF0jiXK-)8.jpg",
};

const POSE_TEXT =
  "@Image3 ist nur eine Posenvorlage: Koerpergeometrie, Kontaktpunkt und Handhaltung daraus uebernehmen, aber nicht Personen, Gesichter, Koerper, Tattoos, Raum, Licht, Bildqualitaet oder Fotostil. Der Bildausschnitt von @Image3 ist nur fuer den Kontaktpunkt verbindlich; ob Gesicht und Koerper im Bild sind, richtet sich nach den Angaben zur Sichtbarkeit.";

const POSE_TEXT_EN =
  "@Image3 is only an action and camera reference. Copy its exact mouth-to-anus contact geometry and hand placement, but never copy its people, identities, bodies, tattoos, room, lighting, image quality, color grading or photographic style. The framing of @Image3 is only binding for the contact point; whether faces and bodies are in the frame follows the visibility instructions below. Use only the amateur smartphone appearance defined below.";

export function kontaktReferenzen(wahl) {
  const w = nachziehen(wahl);
  const akt = String(w.akt ?? wahl?.akt ?? "");
  const eigen = w.poseBild?.[akt];
  if (eigen) return [eigen];
  const bild = KONTAKT_BILDER[akt];
  return bild ? [bild] : [];
}

const IDENTITAET =
  "Use @Image1 exclusively for the woman and @Image2 exclusively for the man. Preserve their exact real faces, hair, body shapes, breast size, skin tone, tattoos, scars and identifying details. Neither person has pubic hair.";

const STIL =
  "Casual amateur smartphone or iPhone snapshot taken spontaneously by me or another private person, slightly shaky handheld framing, tilted imperfect composition, uneven exposure, mild motion blur, digital noise, light JPEG compression and natural skin texture. No professional photography, studio lighting, DSLR look, cinematic grading, beauty retouching or polished editorial appearance.";
const NEGATIV = {
  rimmen:
    "woman underneath the man, woman lying below him, tongue on penis, tongue on perineum, tongue on scrotum, tongue on outer buttock cheek, tongue below the anus, tongue beside the anus, gap between tongue and anus, blowjob, face turned away from his buttocks",
  rimmen_hand:
    "woman underneath the man, woman lying below him, tongue on penis, tongue on perineum, tongue on scrotum, tongue on outer buttock cheek, tongue below the anus, tongue beside the anus, gap between tongue and anus, blowjob only, hand missing",
  lecken_a:
    "man underneath the woman, man lying below her, tongue on vulva, tongue on perineum, tongue on outer buttock cheek, tongue below the anus, tongue beside the anus, gap between tongue and anus",
  blasen_prost:
    "finger outside anus, finger next to buttock, finger only touching buttock, rimming only, blowjob without anal finger, missing finger, missing mouth contact, two separate actions not visible together",
};

const ANDERE_BINDUNG =
  "@Image1 ist ausschliesslich sie. Der andere Mann und alle weiteren Maenner werden vom Modell neu gestaltet und benoetigen keine Referenzbilder.";

const ANDERE_REFERENZ =
  "Nur @Image1 ist der verbindliche Massstab: ihr Koerper, ihre Brustgroesse, Hueften, Hautton, Tattoos, Narben, Haare und Gesicht bleiben exakt erhalten. Die anderen Maenner werden frei und nicht nach einer vorhandenen Person gestaltet. Alle dargestellten Personen sind im Schritt rasiert.";

const KURZE_BINDUNG =
  "@Image1 ist sie, @Image2 ist er. Koerper, Hautton und Statur kommen ausschliesslich aus dem jeweiligen Bild, beide Personen bleiben durchgehend dieselben.";

function ohneFremdmannReferenz(w, text) {
  const hatFremdbild = Array.isArray(w.andereMann) && w.andereMann.length > 0;
  if (w.spielart !== "andere" || hatFremdbild) return String(text ?? "");

  return String(text ?? "")
    .replaceAll("er, Figur und Gesicht wie @Image2", "die vom Modell neu gestalteten anderen Maenner")
    .replaceAll("er, Figur wie @Image2", "die vom Modell neu gestalteten anderen Maenner")
    .replaceAll(BINDUNG, ANDERE_BINDUNG)
    .replaceAll(KURZE_BINDUNG, ANDERE_BINDUNG)
    .replaceAll("@Image2 ist ein anderer Mann, nicht du.", "")
    .replaceAll(REFERENZ, ANDERE_REFERENZ);
}

function teilAusBasis(fallback, name) {
  const treffer = String(fallback ?? "").match(new RegExp(`${name}: [^.]+\\\\.`));
  return treffer?.[0] ?? "";
}

function kuerzeNegativ(text, grenze = 1450) {
  const s = String(text ?? "").trim();
  if (s.length <= grenze) return s;
  const ab = s.slice(0, grenze);
  const komma = ab.lastIndexOf(", ");
  return (komma > grenze * 0.55 ? ab.slice(0, komma) : ab).trim();
}

function sichtbarkeit(w) {
  const teile = [];
  if (w.gesichtSie === "sichtbar") teile.push("Her face is visible in the frame.");
  else if (w.gesichtSie === "aus") teile.push("Her head is outside the frame.");
  else teile.push("Her face is hidden by the angle, her head stays in the frame.");
  if (w.gesichtEr === "sichtbar") teile.push("His face is visible in the frame.");
  else if (w.gesichtEr === "aus") teile.push("His head is outside the frame.");
  else teile.push("His face is hidden by the angle, his head stays in the frame.");
  if (w.koerper === "ganz") teile.push("Both bodies are fully in the frame from head to toe, nothing is cropped.");
  else teile.push("The frame shows the contact area; body parts may be cropped.");
  return teile.join(" ");
}

export function kontaktPrompt(wahl, fallback = "") {
  const w = nachziehen(wahl);
  const akt = String(w.akt ?? wahl?.akt ?? "");
  const basis = ohneFremdmannReferenz(w, fallback);

  if (!KONTAKT_AKTE.has(akt)) {
    return [basis, w.poseBild?.[akt] ? POSE_TEXT : ""].filter(Boolean).join(" ");
  }

  let aktion = "";

  if (akt === "rimmen" || akt === "rimmen_hand") {
    const bauch = w.haltung === "rimmen_bauch";
    const mann = bauch
      ? "The man lies on his stomach with his legs apart and his hips raised by a pillow, offering his bare buttocks toward the rear camera."
      : "The man is on hands and knees with his knees apart and his hips raised, his bare buttocks directed toward the rear camera.";

    const hand = akt === "rimmen_hand"
      ? "One of her hands spreads his buttock while her other hand grips his penis."
      : "She uses both hands to spread his buttocks so his anus is unobstructed.";

    aktion = [
      mann,
      "The woman kneels behind him, never underneath him, with her head directly behind his buttocks and her face turned into them.",
      hand,
      "She performs anilingus: her mouth is level with the visible anal ring inside his buttock cleft, and the tip of her extended tongue touches that anal opening directly.",
      "The tongue must not touch the outer buttock cheek, perineum, scrotum or penis.",
      "Rear close-up at anus level, with the actual anal opening and tongue contact clearly visible together.",
    ].join(" ");
  }

  if (akt === "lecken_a") {
    aktion = [
      "The woman is on hands and knees with her knees apart and her hips raised, her bare buttocks directed toward the rear camera.",
      "The man kneels behind her, never underneath her, with his head directly behind her buttocks and his face turned into them.",
      "He uses both hands to spread her buttocks so her anus is unobstructed.",
      "His mouth is level with the visible anal ring inside her buttock cleft, and the tip of his extended tongue touches that anal opening directly.",
      "The tongue must not touch the outer buttock cheek, perineum or vulva.",
      "Rear close-up at anus level, with the actual anal opening and tongue contact clearly visible together.",
    ].join(" ");
  }

  if (akt === "blasen_prost") {
    aktion = [
      "The woman kneels in front of the man and takes his penis into her mouth.",
      "At the same time, one of her fingers is fully inserted into his anus while her hand remains outside against his buttock.",
      "This is one simultaneous blowjob-plus-anal-fingering action, not separate blowjob or rimming poses.",
      "Low side close-up between his legs. His penis in her mouth, her inserted finger and the anal entry point are visible together in the same frame and in sharp focus.",
      "Her head remains in the image and her mouth stays on his penis while her finger stays inside his anus.",
    ].join(" ");
  }

  const hatPose = Boolean(w.poseBild?.[akt] || KONTAKT_BILDER[akt]);
  const pose = hatPose ? POSE_TEXT_EN : "";

  const kleidung = teilAusBasis(basis, "Kleidung");
  const umgebung = teilAusBasis(basis, "Umgebung");

  return [
    `Create exactly this explicit composition: ${aktion}`,
    IDENTITAET,
    pose,
    sichtbarkeit(w),
    kleidung,
    umgebung,
    STIL,
  ].filter(Boolean).join(" ");
}

export function kontaktNegativ(wahl, bisher = "") {
  const w = nachziehen(wahl);
  const akt = String(w.akt ?? wahl?.akt ?? "");
  const extra = NEGATIV[akt] ?? "";
  if (!extra) return String(bisher ?? "");

  return kuerzeNegativ([
    extra,
    String(bisher ?? "").trim(),
  ].filter(Boolean).join(", "));
}