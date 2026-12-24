// Assembles the prompt from the fixed blocks. Pure: the page shows it, the server sends it.
import {
  AMOUNTS, BLOCKS, CAMERAS, ENVIRONMENTS, FEET_OK, HOLDERS, LIGHTS, OUTFIT_COLORS,
  OUTFIT_MODIFIERS, OUTFITS, PEN_STATES, TOYS, TOY_STATES,
} from "@/lib/sceneCatalog";

// Abschnitt 2: gezählt wird in Zeichen, nie in Wörtern.
export const TARGET_CHARS = 1250;
export const hardLimit = (charLimit) => Math.floor((charLimit ?? 1500) * 0.9);

// Abschnitt 3: harte Obergrenzen je Block, gekürzt wird beim Erzeugen.
export const BUDGETS = {
  identity: 190, identityCompact: 140,
  maleAnon: 130, maleAnonCompact: 100,
  maleIdentity: 160, maleIdentityCompact: 125,
  penis: 200, penisCompact: 110,
  action: 80, intro: 60, anatomy: 80, outfit: 80, env: 100, camera: 80, light: 60,
  amateurCore: 140, amateurDetails: 200, negativeCore: 90, negativeDetails: 180,
};

const LABELS = {
  identity: "IDENTITY", male: "MALE", penis: "PENIS", action: "action", intro: "Einführungsphrase",
  anatomy: "anatomy", outfit: "outfit", env: "env", camera: "camera", light: "light",
  extras: "Extras", amateurCore: "AMATEUR", amateurDetails: "AMATEUR_DETAILS",
  negativeCore: "NEGATIVE", negativeDetails: "NEGATIVE_DETAILS",
};

const cap = (text) => {
  const value = String(text ?? "").trim();
  return value ? `${value.charAt(0).toUpperCase()}${value.slice(1)}` : "";
};
const sentence = (text) => {
  const value = cap(text);
  return value && !/[.!?]$/.test(value) ? `${value}.` : value;
};

// Cuts a block to its budget on a word boundary, without a dangling comma.
const cut = (text, max) => {
  const value = String(text ?? "").trim();
  if (!max || value.length <= max) return value;
  const head = value.slice(0, max);
  const atWord = head.slice(0, head.lastIndexOf(" "));
  return (atWord.length > max * 0.5 ? atWord : head).replace(/[\s,;:.]+$/, "");
};

const SHEET_ENVS = ["env_bed", "env_sofa", "env_hotel"];
const WET_ENVS = ["env_bath", "env_shower"];
const ORAL_BLOW = ["oral_giving", "oral_kneeling", "deepthroat", "deepthroat_edge"];
const STANDING = ["wall_fuck", "carry_fuck"];
const BODIES = ["carry_fuck", "wall_fuck", "both", "spooning"];
const VAGINAL_PEN = [
  "vag_sex", "missionary", "legs_shoulders", "pile_driver", "edge_of_bed", "bent_over_furniture",
  "cowgirl", "reverse_cowgirl", "grinding_pov", "standing_behind", "wall_fuck", "carry_fuck",
  "spooning", "pronebone", "face_down_ass_up", "anal_fingers", "both", "squirt_fuck", "squirt_riding", "double_stim",
];
const VAGINAL_OPEN = [
  "vag_sex", "missionary", "legs_shoulders", "pile_driver", "edge_of_bed", "bent_over_furniture",
  "standing_behind", "squirt_fuck", "anal_fingers", "both",
];

export const aspectOf = (cameraId) => CAMERAS.find((camera) => camera.id === cameraId)?.aspect ?? "9:16";
export const camerasFor = (scene) => (scene?.cameras ?? []).filter((id) => CAMERAS.some((camera) => camera.id === id));
const find = (list, id) => list.find((entry) => entry.id === id) ?? null;

// R6: the way the fluid runs depends on the posture.
export function fluidDirection(scene, actionEn = "") {
  if (scene?.id === "cum_back") return "running down her side"; // R14
  if (STANDING.includes(scene?.id)) return "running down his thighs";
  if (/on (her|their) back|collapsed on their backs/.test(actionEn)) return "running sideways onto the sheet";
  return "running down her legs";
}

// R7: the surface depends on the room.
export function fluidSurface(envId) {
  if (SHEET_ENVS.includes(envId)) return "wet stain spreading in the sheet";
  if (WET_ENVS.includes(envId)) return "running down her legs onto the tiles";
  if (envId === "env_car") return "on the seat";
  return "";
}

// R45: knees and support follow the room.
export function supportPhrase(envId) {
  if (SHEET_ENVS.includes(envId)) return "knees on the mattress, mattress sinks under her weight";
  if (WET_ENVS.includes(envId)) return "knees on the wet tiles";
  if (envId === "env_car") return "on the seat";
  if (envId === "env_kitchen") return "on the counter edge";
  if (envId === "env_balcony") return "on the floor";
  return "";
}

function penPhrase(scene, penState) {
  if (!penState) return null;
  if (scene.id === "spooning" && penState === "outside") {
    return { en: "rubbing between her thighs", de: "reibt zwischen ihren Oberschenkeln" };
  }
  return find(PEN_STATES, penState);
}

export function buildScenePrompt(input) {
  const { scene, cameraId, envId, lightId, toyId, holderId, penState, toyState, amount, extras } = input;
  const { envAssetId, toyAssetId, poseAssetId, identityFeatures = [], charLimit = 1500, compact = false } = input;
  const { outfit = "nude", outfitColor = "black", sourceClothed = false, himVisible = false } = input;

  const hard = hardLimit(charLimit);
  if (!scene) {
    return {
      prompt_en: "", prompt_de: "", short_de: "", aspect_ratio: "9:16", warnings: [], dropped_roles: [],
      chars: 0, limit: charLimit, hard, target: TARGET_CHARS, compact, over: null,
    };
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
  const his = Boolean(himVisible && withMan);
  const pov = cameraId === "cam_pov" || cameraId === "cam_pov_low";
  const supine = /on (her|their) back|collapsed on their backs/.test(scene.action_en);
  const warnings = [];
  const dropped = [];
  const parts = [];

  const push = (role, en, de, options = {}) => {
    const { raw = false, budget } = options;
    const textEn = raw ? String(en ?? "").trim() : sentence(en);
    if (!textEn) return null;
    const entry = { role, en: budget ? cut(textEn, budget) : textEn, de: raw ? String(de ?? "").trim() : sentence(de) };
    parts.push(entry);
    return entry;
  };
  const part = (role) => parts.find((entry) => entry.role === role) ?? null;
  const drop = (role) => {
    const index = parts.findIndex((entry) => entry.role === role);
    if (index < 0) return false;
    parts.splice(index, 1);
    return true;
  };
  const length = () => parts.map((entry) => entry.en).join(" ").length;

  // 1 IDENTITY — never dropped, at most set to COMPACT (section 6).
  const features = identityFeatures.filter((entry) => entry?.visible && entry.label?.trim()).map((entry) => entry.label.trim());
  const identityText = compact ? BLOCKS.identityCompact.en : BLOCKS.identity.en;
  const identityBudget = compact ? BUDGETS.identityCompact : BUDGETS.identity;
  const featureTail = features.length ? ` Keep visible: ${features.join(", ")}.` : "";
  push("identity",
    `${cut(identityText, Math.max(60, identityBudget - featureTail.length))}${featureTail}`,
    `${compact ? BLOCKS.identityCompact.de : BLOCKS.identity.de}${features.length ? ` Sichtbar und zu erhalten: ${features.join(", ")}.` : ""}`);

  // 2 MALE_ANON oder MALE_IDENTITY (R63)
  if (withMan) {
    if (his) {
      push("male", compact ? BLOCKS.maleIdentityCompact.en : BLOCKS.maleIdentity.en,
        compact ? BLOCKS.maleIdentityCompact.de : BLOCKS.maleIdentity.de,
        { budget: compact ? BUDGETS.maleIdentityCompact : BUDGETS.maleIdentity });
      push("maleHands", "his hands and arms visible, one arm visible, at most one hand fully in frame", "seine Hände und Arme sichtbar, ein Arm sichtbar, höchstens eine Hand vollständig im Bild"); // R66
    } else {
      push("male", compact ? BLOCKS.maleAnonCompact.en : BLOCKS.maleAnon.en,
        compact ? BLOCKS.maleAnonCompact.de : BLOCKS.maleAnon.de,
        { budget: compact ? BUDGETS.maleAnonCompact : BUDGETS.maleAnon });
    }
    push("bodies", compact ? "two clearly separate bodies" : "two clearly separate bodies, camera slightly to the side", "zwei klar getrennte Körper, Kamera leicht seitlich"); // R44, R90
    if (pov) push("povFrame", "his thighs and one hand in frame", "seine Oberschenkel und eine Hand im Bild"); // R47
  }

  // 3 PENIS (not for the after group, R38)
  if (withMan && group !== "after") {
    push("penis", compact ? BLOCKS.penisCompact.en : BLOCKS.penis.en,
      compact ? BLOCKS.penisCompact.de : BLOCKS.penis.de,
      { budget: compact ? BUDGETS.penisCompact : BUDGETS.penis });
  }

  // 4 R56: a clothed source becomes nude before anything else happens.
  const outfitEntry = find(OUTFITS, outfit);
  const clothing = Boolean(outfitEntry && !outfitEntry.keep && outfitEntry.id !== "nude");
  if (outfitEntry?.id === "nude" && sourceClothed) push("undress", "remove all clothing", "alle Kleidung entfernen");

  // 5 action
  push("action", scene.action_en, scene.action_de, { budget: BUDGETS.action });

  // 6 introduction phrase
  const pen = withMan && group !== "after" ? penPhrase(scene, penState) : null;
  if (pen) push("intro", pen.en, pen.de, { budget: BUDGETS.intro });

  // 7 anatomy — every penetration names its opening first (R76–R79), then the scene's anatomy.
  const opening = [];
  if (ORAL_BLOW.includes(scene.id)) opening.push("lips stretched around the shaft, no vulva around the shaft"); // R11, R77
  if (scene.id === "anal_sex" && penState !== "just_out") opening.push("anus stretched around the shaft, labia clearly separate below"); // R78
  if (group === "anal" && penState === "half") opening.push("anus stretched around the tip"); // R12
  if (penState === "inside" && VAGINAL_OPEN.includes(scene.id)) opening.push("labia around the shaft, anus visible below"); // R79
  if (penState === "inside" && VAGINAL_PEN.includes(scene.id)) opening.push("penis in her vagina");

  const showsOpenings = /vulva|genitals|openings|labia|anus/.test(scene.anatomy_en);
  const anatomyBits = [...opening, scene.anatomy_en];
  if (showsOpenings) anatomyBits.push(withMan
    ? "vulva below the pubic hair, above the anus, testicles below the shaft" // R41
    : "vulva below the pubic hair, above the anus");
  if (supine) anatomyBits.push("breasts falling to the sides, not round"); // R19
  if (showsOpenings || supine) anatomyBits.push("both breasts visible, nipples visible"); // R42
  if (!FEET_OK.includes(scene.id)) anatomyBits.push("feet out of frame"); // R39
  anatomyBits.push("at most one hand fully in frame"); // R38
  anatomyBits.push(withMan
    ? `${ORAL_BLOW.includes(scene.id) ? "his hand gripping the back of her head" : "his hand gripping her hip, fingers wrapped around it"}, one penis, one torso per person` // R37, R40, R42
    : "one torso per person");
  if (BODIES.includes(scene.id)) anatomyBits.push("bodies clearly separate, limbs not merging"); // R50
  if (cameraId === "cam_detail" && scene.id !== "guide_in") anatomyBits.push("hands not the main motif"); // R49
  push("anatomy", anatomyBits.join(", "), scene.anatomy_de, { budget: BUDGETS.anatomy });

  // 8 OUTFIT (R51–R61)
  if (clothing) {
    const color = find(OUTFIT_COLORS, outfitColor) ?? OUTFIT_COLORS[0];
    const fill = (text, word) => String(text).replaceAll("{c}", word);
    push("outfit", fill(outfitEntry.en, color.en), fill(outfitEntry.de, color.de), { budget: BUDGETS.outfit });
    if (!compact) {
      push("fabric", "fabric folds, one strap slipping, twisted hem, red elastic marks on the skin",
        "Stofffalten, ein Träger rutscht, verdrehter Saum, rote Gummispuren auf der Haut"); // R54
      push("modifier", OUTFIT_MODIFIERS[Math.floor(Math.random() * OUTFIT_MODIFIERS.length)], "");
    }
    if (supine) push("pushed", "fabric pushed up", "Stoff hochgeschoben"); // R58
    if (!sourceClothed) push("fit", "natural fit, fabric follows her body", "natürlicher Sitz, der Stoff folgt ihrem Körper"); // R57
    if (outfitEntry.id === "bra_down") push("braFit", "bra under the breasts, not over them", "BH unter den Brüsten, nicht darüber"); // R59
    if (outfitEntry.id === "panties_aside") push("pantyFit", "panties around the hips, not on the leg", "Slip um die Hüften, nicht am Bein"); // R60
  } else if (outfitEntry?.id === "nude") {
    push("outfit", outfitEntry.en, outfitEntry.de, { budget: BUDGETS.outfit });
  }

  // 9 POSE_REF
  if (poseAssetId) push("pose", BLOCKS.poseRef.en, BLOCKS.poseRef.de);

  // 10 toy — the dildo's colour comes from the toy reference, never guessed.
  if (scene.toy_allowed && toy) {
    if (toyAssetId) push("toyRef", BLOCKS.toyRef.en, BLOCKS.toyRef.de);
    if (toyStateEntry?.id === "toy_outside") {
      push("toy", toyStateEntry.en, toyStateEntry.de); // R50 (alt)
    } else {
      push("toy", `a dildo ${toy.en}`, `ein Dildo ${toy.de}`);
      if (toyStateEntry && toyStateEntry.id !== "toy_inserted") push("toyState", toyStateEntry.en, toyStateEntry.de);
    }
    if (holder?.en) push("holder", holder.en, holder.de);
  }

  // 11 SQUIRT | SEMEN (R2, R3, R6, R7, R14)
  if (fluid === "squirt") {
    push("fluid", compact ? BLOCKS.squirtCompact.en : `${BLOCKS.squirt.en}, moderate amount, while she comes`,
      compact ? BLOCKS.squirtCompact.de : BLOCKS.squirt.de);
    push("direction", fluidDirection(scene, scene.action_en), "läuft ab");
  } else if (fluid === "semen") {
    if ((penState === "outside" || penState === "at_entrance") && group !== "after") {
      push("fluid", "semen on her vulva and belly", "Sperma auf ihrer Vulva und ihrem Bauch");
    } else if (penState === "just_out" && group !== "cum") {
      dropped.push("SEMEN");
    } else {
      const semenEn = compact
        ? BLOCKS.semenCompact.en
        : scene.id === "anal_creampie" ? `${BLOCKS.semen.en}, thicker and whiter than vaginal` : BLOCKS.semen.en; // R39 (alt)
      push("fluid", semenEn, compact ? BLOCKS.semenCompact.de : BLOCKS.semen.de);
      push("direction", fluidDirection(scene, scene.action_en), "läuft ab");
    }
  }

  // 12 environment
  if (envAssetId) push("env", BLOCKS.envRef.en, BLOCKS.envRef.de, { budget: BUDGETS.env });
  else if (env) push("env", env.en, env.de, { budget: BUDGETS.env });

  // 13 camera
  if (camera) {
    const cameraEn = envId === "env_car" && cameraId === "cam_third" // R28
      ? "shot from outside through the open window"
      : camera.en;
    push("camera", cameraEn, camera.de, { budget: BUDGETS.camera });
    if (his) push("framing", "camera from the side, both faces in frame", "Kamera von der Seite, beide Gesichter im Bild");
    if (pov && group === "after") push("phoneEdge", "phone edge in frame", "Handykante im Bild"); // test 14
  }

  // 14 light and shadow (R29)
  if (light) push("light", compact ? light.en : `${light.en}, ${light.shadow_en}`, compact ? light.de : `${light.de}, ${light.shadow_de}`, { budget: BUDGETS.light });

  // 15 Menge (R7)
  if (fluid !== "none") {
    const surface = fluidSurface(envId);
    if (surface) push("amount", surface, surface);
    else if (amountEntry) push("amount", amountEntry.en, amountEntry.de);
  }

  // 16 Knie und Auflage (R45)
  if (/kneel|lies|lie |bends|sits|sit /i.test(scene.action_en)) {
    const support = supportPhrase(envId);
    if (support) push("support", support, support);
  }

  // 17 extras
  if (String(extras ?? "").trim()) push("extras", String(extras).trim(), String(extras).trim(), { raw: true });

  // 18 AMATEUR in CORE und DETAILS, 19 NEGATIVE in CORE und DETAILS (section 5).
  push("amateurCore", BLOCKS.amateurCore.en, BLOCKS.amateurCore.de, { raw: true, budget: BUDGETS.amateurCore });
  if (!compact && TARGET_CHARS - length() > 300) {
    push("amateurDetails", BLOCKS.amateurDetails.en, BLOCKS.amateurDetails.de, { raw: true, budget: BUDGETS.amateurDetails });
  }

  push("negativeCore", BLOCKS.negativeCore.en, BLOCKS.negativeCore.de, { raw: true, budget: BUDGETS.negativeCore });
  const negativeBits = [];
  if (withMan && his) negativeBits.push("no stranger's face, no model look"); // R67
  else if (withMan) negativeBits.push("no male face");
  if (fluid !== "none") negativeBits.push("no fountain, no jet, no spray, no thick gel, no paint-like semen, no oversized amount");
  negativeBits.push(withMan ? "one man" : "no man in frame"); // R84
  if (pov && group !== "after") negativeBits.push("no phone in frame"); // R87 with the after exception
  push("negativeExtra", negativeBits.join(", "), "", { raw: true });

  if (!compact && TARGET_CHARS - length() > 300) {
    push("negativeDetails", BLOCKS.negativeDetails.en, BLOCKS.negativeDetails.de, { raw: true, budget: BUDGETS.negativeDetails });
  }

  // Section 6: the trimming ladder, in this order, until under the target.
  const trimmed = [];
  const note = (label) => {
    if (!trimmed.includes(label)) trimmed.push(label);
    return true;
  };
  const ladder = [
    { label: "Extras", run: () => {
      const entry = part("extras");
      if (!entry) return false;
      const next = cut(entry.en, 100);
      if (next === entry.en) return false;
      entry.en = next;
      return true;
    } },
    { label: "AMATEUR_DETAILS", run: () => drop("amateurDetails") },
    { label: "NEGATIVE_DETAILS", run: () => drop("negativeDetails") },
    { label: "POSE_REF", run: () => drop("pose") },
    { label: "TOY_REF", run: () => drop("toyRef") },
    { label: "Menge", run: () => drop("amount") },
    { label: "Knie/Auflage", run: () => drop("support") },
    { label: "AMATEUR", run: () => {
      const entry = part("amateurCore");
      if (!entry || entry.en === BLOCKS.amateurCore.en) return false;
      entry.en = BLOCKS.amateurCore.en;
      return true;
    } },
    { label: "NEGATIVE", run: () => {
      const entry = part("negativeCore");
      if (!entry || entry.en === BLOCKS.negativeCore.en) return false;
      entry.en = BLOCKS.negativeCore.en;
      return true;
    } },
    { label: "IDENTITY", run: () => {
      const entry = part("identity");
      if (!entry || entry.en === BLOCKS.identityCompact.en) return false;
      entry.en = BLOCKS.identityCompact.en;
      return true;
    } },
    { label: "PENIS", run: () => {
      const entry = part("penis");
      if (!entry || entry.en === BLOCKS.penisCompact.en) return false;
      entry.en = BLOCKS.penisCompact.en;
      return true;
    } },
    { label: his ? "MALE_IDENTITY" : "MALE_ANON", run: () => {
      const entry = part("male");
      if (!entry) return false;
      const next = his ? BLOCKS.maleIdentityCompact.en : BLOCKS.maleAnonCompact.en;
      if (entry.en === next) return false;
      entry.en = next;
      return true;
    } },
  ];

  for (const step of ladder) {
    if (length() <= TARGET_CHARS) break;
    if (step.run()) note(step.label);
  }

  const promptEn = parts.map((entry) => entry.en).join(" ");
  const promptDe = parts.map((entry) => entry.de).filter(Boolean).join(" ");
  const chars = promptEn.length;
  const largest = parts.reduce((best, entry) => (entry.en.length > (best?.en.length ?? 0) ? entry : best), null);
  const over = chars > hard ? { label: LABELS[largest?.role] ?? "Prompt", chars: largest?.en.length ?? 0 } : null;
  if (over) warnings.push(`Nach dem Kürzen noch ${chars} Zeichen, erlaubt sind ${hard}. Längster Block: ${over.label} (${over.chars}).`);
  else if (chars > TARGET_CHARS) warnings.push(`Der Prompt ist ${chars} Zeichen lang, Ziel sind ${TARGET_CHARS}.`);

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
    warnings: [...new Set(warnings)],
    dropped_roles: [...new Set([...dropped, ...trimmed])],
    chars,
    limit: charLimit,
    hard,
    target: TARGET_CHARS,
    compact,
    over,
  };
}