// Assembles the prompt from the fixed blocks. Pure: the page shows it, the server sends it.
import {
  AMOUNTS, BLOCKS, CAMERAS, ENVIRONMENTS, HOLDERS, LIGHTS, OUTFIT_COLORS, OUTFIT_MODIFIERS,
  OUTFITS, PEN_STATES, TOYS, TOY_STATES,
} from "@/lib/sceneCatalog";

const words = (text) => (String(text ?? "").trim() ? String(text).trim().split(/\s+/).length : 0);
const cap = (text) => {
  const value = String(text ?? "").trim();
  return value ? `${value.charAt(0).toUpperCase()}${value.slice(1)}` : "";
};
const sentence = (text) => {
  const value = cap(text);
  return value && !/[.!?]$/.test(value) ? `${value}.` : value;
};

const SHEET_ENVS = ["env_bed", "env_sofa", "env_hotel"];
const VAGINAL_PEN = [
  "vag_sex", "missionary", "legs_shoulders", "pile_driver", "edge_of_bed", "bent_over_furniture",
  "cowgirl", "reverse_cowgirl", "grinding_pov", "standing_behind", "wall_fuck", "carry_fuck",
  "spooning", "pronebone", "face_down_ass_up", "anal_fingers", "both", "squirt_fuck", "squirt_riding", "double_stim",
];
const VAGINAL_OPEN = [
  "vag_sex", "missionary", "legs_shoulders", "pile_driver", "edge_of_bed", "bent_over_furniture",
  "standing_behind", "squirt_fuck", "anal_fingers", "both",
];
const ORAL_BLOW = ["oral_giving", "oral_kneeling", "deepthroat", "deepthroat_edge"];
const SUPINE = ["cum_belly", "cum_breasts", "cum_face", "cum_mouth", "after_sex"];

export const aspectOf = (cameraId) => CAMERAS.find((camera) => camera.id === cameraId)?.aspect ?? "9:16";
export const camerasFor = (scene) => (scene?.cameras ?? []).filter((id) => CAMERAS.some((camera) => camera.id === id));
const find = (list, id) => list.find((entry) => entry.id === id) ?? null;

function penPhrase(scene, penState) {
  if (!penState) return null;
  if (scene.id === "spooning" && penState === "outside") {
    return { en: "rubbing between her thighs", de: "reibt zwischen ihren Oberschenkeln" };
  }
  return find(PEN_STATES, penState);
}

export function buildScenePrompt(input) {
  const { scene, cameraId, envId, lightId, toyId, holderId, penState, toyState, amount, extras } = input;
  const { envAssetId, toyAssetId, poseAssetId, identityFeatures = [], charLimit = 3000 } = input;
  const { outfit = "nude", outfitColor = "black", sourceClothed = false, himVisible = false } = input;
  if (!scene) {
    return { prompt_en: "", prompt_de: "", short_de: "", aspect_ratio: "9:16", warnings: [], dropped_roles: [], words: 0 };
  }

  const camera = find(CAMERAS, cameraId);
  const env = find(ENVIRONMENTS, envId);
  const light = find(LIGHTS, lightId);
  const toy = find(TOYS, toyId);
  const holder = find(HOLDERS, holderId);
  const amountEntry = find(AMOUNTS, amount);
  const toyStateEntry = find(TOY_STATES, toyState);
  const withMan = Boolean(scene.with_man);
  const group = scene.group;
  const fluid = scene.fluid ?? "none";
  const sheet = SHEET_ENVS.includes(envId);
  const warnings = [];
  const dropped = [];
  const parts = [];

  const push = (role, en, de, raw = false) => {
    const textEn = raw ? String(en ?? "").trim() : sentence(en);
    if (!textEn) return;
    parts.push({ role, en: textEn, de: raw ? String(de ?? "").trim() : sentence(de) });
  };

  // 1 IDENTITY
  const features = identityFeatures.filter((entry) => entry?.visible && entry.label?.trim()).map((entry) => entry.label.trim());
  push("identity",
    features.length ? `${BLOCKS.identity.en} Visible and to be kept: ${features.join(", ")}.` : BLOCKS.identity.en,
    features.length ? `${BLOCKS.identity.de} Sichtbar und zu erhalten: ${features.join(", ")}.` : BLOCKS.identity.de);

  // R62: a clothed source becomes nude before anything else happens.
  const outfitEntry = find(OUTFITS, outfit);
  const clothing = Boolean(outfitEntry && !outfitEntry.keep && outfitEntry.id !== "nude");
  if (outfitEntry?.id === "nude" && sourceClothed) push("undress", "remove all clothing", "alle Kleidung entfernen");

  // 2 MALE_ANON oder MALE_IDENTITY (R66)
  if (withMan) {
    if (himVisible) {
      push("male", BLOCKS.maleIdentity.en, BLOCKS.maleIdentity.de);
      push("maleHands", "His hands and arms are visible, he is actively involved", "Seine Hände und Arme sind sichtbar, er ist aktiv dabei"); // R72
    } else {
      push("male", BLOCKS.maleAnon.en, BLOCKS.maleAnon.de);
    }
    push("bodies", "two clearly separate bodies", "zwei klar getrennte Körper"); // R90
    if (cameraId === "cam_pov" || cameraId === "cam_pov_low") {
      push("povFrame", "his thighs and one hand in frame", "seine Oberschenkel und eine Hand im Bild"); // R88
    }
  }

  // 3 PENIS (not for the after group, R38)
  if (withMan && group !== "after") push("penis", BLOCKS.penis.en, BLOCKS.penis.de);

  // 4 action
  push("action", scene.action_en, scene.action_de);

  // 5 introduction phrase
  const pen = withMan && group !== "after" ? penPhrase(scene, penState) : null;
  if (pen) push("intro", pen.en, pen.de);

  // 6 anatomy — every penetration names its opening (R76–R79)
  const showsOpenings = /vulva|genitals|openings|labia|anus/.test(scene.anatomy_en);
  let anatomy = scene.anatomy_en;
  if (ORAL_BLOW.includes(scene.id)) anatomy += ", lips stretched around the shaft, no vulva around the shaft"; // R11, R77
  if (scene.id === "anal_sex" && penState !== "just_out") anatomy += ", anus stretched around the shaft, labia clearly separate below"; // R78
  if (group === "anal" && penState === "half") anatomy += ", anus stretched around the tip"; // R12
  if (penState === "inside" && VAGINAL_PEN.includes(scene.id)) anatomy += ", penis in her vagina";
  if (penState === "inside" && VAGINAL_OPEN.includes(scene.id)) anatomy += ", labia around the shaft, anus visible below"; // R79
  if (showsOpenings) anatomy += ", vulva below the pubic hair, above the anus"; // R83
  if (/kneel/i.test(scene.action_en)) anatomy += ", knees on the mattress"; // R89
  push("anatomy", anatomy, scene.anatomy_de);

  // OUTFIT (R57–R65)
  if (clothing) {
    const color = find(OUTFIT_COLORS, outfitColor) ?? OUTFIT_COLORS[0];
    const fill = (text, word) => String(text).replaceAll("{c}", word);
    push("outfit", fill(outfitEntry.en, color.en), fill(outfitEntry.de, color.de));
    push("fabric", "fabric folds, one strap slipping, twisted hem, red elastic marks on the skin",
      "Stofffalten, ein Träger rutscht, verdrehter Saum, rote Gummispuren auf der Haut"); // R60
    push("modifier", OUTFIT_MODIFIERS[Math.floor(Math.random() * OUTFIT_MODIFIERS.length)], ""); // A4
    if (/on her back|collapsed on their backs/.test(scene.action_en)) push("pushed", "fabric pushed up", "Stoff hochgeschoben"); // R64
    if (!sourceClothed) push("fit", "natural fit, fabric follows her body", "natürlicher Sitz, der Stoff folgt ihrem Körper"); // R63
    if (outfitEntry.id === "bra_down") push("braFit", "bra under the breasts, not over them", "BH unter den Brüsten, nicht darüber"); // R91
    if (outfitEntry.id === "panties_aside") push("pantyFit", "panties around the hips, not on the leg", "Slip um die Hüften, nicht am Bein"); // R92
  } else if (outfitEntry?.id === "nude") {
    push("outfit", outfitEntry.en, outfitEntry.de);
  }

  // 7 POSE_REF
  if (poseAssetId) push("pose", BLOCKS.poseRef.en, BLOCKS.poseRef.de);

  // 8 toy
  if (scene.toy_allowed && toy) {
    const toyRef = toyAssetId ? `${BLOCKS.toyRef.en}, ` : "";
    if (toyStateEntry?.id === "toy_outside") {
      push("toy", toyAssetId ? `${toyRef}${toyStateEntry.en}` : toyStateEntry.en, toyStateEntry.de); // R50
    } else {
      push("toy", `${toyRef}a dildo ${toy.en}`, `ein Dildo ${toy.de}`);
      if (toyStateEntry && toyStateEntry.id !== "toy_inserted") push("toyState", toyStateEntry.en, toyStateEntry.de);
    }
    if (holder?.en) push("holder", holder.en, holder.de);
  }

  // 9 SQUIRT | SEMEN
  if (fluid === "squirt") {
    push("fluid", `${BLOCKS.squirt.en}, moderate amount, while she comes`, BLOCKS.squirt.de); // R3
  } else if (fluid === "semen") {
    if ((penState === "outside" || penState === "at_entrance") && group !== "after") {
      push("fluid", "semen on her vulva and belly", "Sperma auf ihrer Vulva und ihrem Bauch"); // R46
    } else if (penState === "just_out" && group !== "cum") {
      dropped.push("SEMEN"); // R48
    } else {
      let block = BLOCKS.semen.en;
      if (scene.id === "anal_creampie") block += ", thicker and whiter than vaginal"; // R39
      push("fluid", block, BLOCKS.semen.de);
      if (SUPINE.includes(scene.id)) push("run", "running sideways onto the sheet", "läuft seitlich auf das Laken"); // R9
    }
  }

  // 10 environment
  if (envAssetId) push("env", BLOCKS.envRef.en, BLOCKS.envRef.de);
  else if (env) push("env", env.en, env.de);

  // 11 camera
  if (camera) {
    const cameraEn = envId === "env_car" && cameraId === "cam_third" // R27
      ? "shot from outside through the open window"
      : camera.en;
    push("camera", cameraEn, camera.de);
    if (himVisible) push("framing", "camera from the side, both faces in frame", "Kamera von der Seite, beide Gesichter im Bild"); // B8
  }

  // 12 light and shadow (R28)
  if (light) push("light", `${light.en}, ${light.shadow_en}`, `${light.de}, ${light.shadow_de}`);

  // 13 amount (R6)
  if (fluid !== "none") {
    if (!sheet) push("amount", "running down her legs onto the tiles", "läuft an ihren Beinen auf die Fliesen");
    else if (amountEntry) push("amount", amountEntry.en, amountEntry.de);
  }

  // 14 extras
  if (String(extras ?? "").trim()) push("extras", String(extras).trim(), String(extras).trim(), true);

  // 15 AMATEUR, 16 NEGATIVE
  push("amateur", `${BLOCKS.amateur.en} Two legs, two arms, five fingers per hand.`, BLOCKS.amateur.de, true); // R86
  let negative = BLOCKS.negative.en;
  if (withMan && himVisible) negative += " no stranger's face, no model look."; // R75
  else if (withMan) negative += " no male face.";
  if (fluid !== "none") negative += " no fountain, no jet, no spray, no thick gel, no paint-like semen, no oversized amount.";
  negative += " exactly one woman, no extra limbs, no floating objects, no mirrored text."; // R85, R86
  negative += withMan ? " one man." : " no man in frame."; // R84
  if (cameraId === "cam_pov" || cameraId === "cam_pov_low") negative += " no phone in frame."; // R87
  push("negative", negative, BLOCKS.negative.de, true);

  // R34: over the model's character limit, AMATEUR goes first, then NEGATIVE, then Extras.
  const compose = (skip) => parts.filter((part) => !skip.includes(part.role));
  const skip = [];
  const length = () => compose(skip).map((part) => part.en).join(" ").length;
  for (const role of ["amateur", "negative", "extras"]) {
    if (length() <= charLimit) break;
    if (!parts.some((part) => part.role === role)) continue;
    skip.push(role);
    dropped.push(role === "extras" ? "Extras" : role.toUpperCase());
    warnings.push(`${role === "extras" ? "Extras" : role.toUpperCase()} gekürzt: der Prompt ist für dieses Modell zu lang (${charLimit} Zeichen).`);
  }

  const kept = compose(skip);
  const promptEn = kept.map((part) => part.en).join(" ");
  const promptDe = kept.map((part) => part.de).filter(Boolean).join(" ");
  const total = words(promptEn);
  if (total > 120) {
    warnings.push(`Der Prompt hat ${total} Wörter. AMATEUR und NEGATIVE bleiben als Pflichtblöcke stehen.`);
  }

  const stateBits = [
    outfitEntry && !outfitEntry.keep ? outfitEntry.label : "",
    pen ? PEN_STATES.find((entry) => entry.id === penState)?.label ?? pen.de : "",
    scene.toy_allowed && toyStateEntry ? toyStateEntry.label : "",
    amountEntry && fluid !== "none" ? `Menge ${amountEntry.label}` : "",
  ].filter(Boolean);

  return {
    prompt_en: promptEn,
    prompt_de: promptDe,
    short_de: [scene.label_de, ...stateBits].join(" · "),
    aspect_ratio: aspectOf(cameraId),
    warnings,
    dropped_roles: dropped,
    words: total,
  };
}