// src/lib/kontaktPrompt.js
// Kurze Aktionsprompts fuer Rimming und Blasen mit Finger im Po.

import { nachziehen } from "@/lib/promptNeu";

export const KONTAKT_AKTE = new Set([
  "rimmen",
  "rimmen_hand",
  "lecken_a",
  "blasen_prost",
]);

const IDENTITAET =
  "Use @Image1 exclusively for the woman and @Image2 exclusively for the man. Preserve their exact real faces, hair, body shapes, breast size, skin tone, tattoos, scars and identifying details. Neither person has pubic hair.";

const STIL =
  "Photorealistic explicit documentary photograph, natural skin texture, realistic anatomy, one coherent image.";

const NEGATIV = {
  rimmen:
    "woman underneath the man, woman lying below him, woman lying on her back beneath him, tongue on penis, tongue near anus but not touching, gap between tongue and anus, blowjob, face turned away from his buttocks",
  rimmen_hand:
    "woman underneath the man, woman lying below him, tongue on penis, tongue near anus but not touching, gap between tongue and anus, blowjob only, hand missing, face turned away from his buttocks",
  lecken_a:
    "man underneath the woman, man lying below her, tongue on vulva, tongue near anus but not touching, gap between tongue and anus, face turned away from her buttocks",
  blasen_prost:
    "finger outside anus, finger next to buttock, finger only touching buttock, rimming only, blowjob without anal finger, missing finger, missing mouth contact, two separate actions not visible together",
};

function teilAusBasis(fallback, name) {
  const treffer = String(fallback ?? "").match(new RegExp(`${name}: [^.]+\\.`));
  return treffer?.[0] ?? "";
}

function kuerzeNegativ(text, grenze = 1450) {
  const s = String(text ?? "").trim();
  if (s.length <= grenze) return s;
  const ab = s.slice(0, grenze);
  const komma = ab.lastIndexOf(", ");
  return (komma > grenze * 0.55 ? ab.slice(0, komma) : ab).trim();
}

export function kontaktPrompt(wahl, fallback = "") {
  const w = nachziehen(wahl);
  const akt = String(w.akt ?? wahl?.akt ?? "");

  if (!KONTAKT_AKTE.has(akt)) return String(fallback ?? "");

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
      "She performs anilingus: her extended tongue and the visible tip of her tongue are in direct physical contact with his anus.",
      "Rear three-quarter close-up at anus level. His anus, her mouth, her extended tongue and her head behind him are all visible together in sharp focus.",
      "The tongue must touch the anus itself, not his penis, perineum or empty space.",
    ].join(" ");
  }

  if (akt === "lecken_a") {
    aktion = [
      "The woman is on hands and knees with her knees apart and her hips raised, her bare buttocks directed toward the rear camera.",
      "The man kneels behind her, never underneath her, with his head directly behind her buttocks and his face turned into them.",
      "He uses both hands to spread her buttocks so her anus is unobstructed.",
      "He performs anilingus: his extended tongue and the visible tip of his tongue are in direct physical contact with her anus.",
      "Rear three-quarter close-up at anus level. Her anus, his mouth, his extended tongue and his head behind her are all visible together in sharp focus.",
      "The tongue must touch the anus itself, not her vulva, perineum or empty space.",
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

  const kleidung = teilAusBasis(fallback, "Kleidung");
  const umgebung = teilAusBasis(fallback, "Umgebung");

  return [
    `Create exactly this explicit composition: ${aktion}`,
    IDENTITAET,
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
