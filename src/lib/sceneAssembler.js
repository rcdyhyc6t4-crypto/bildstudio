import { BLOCKS, CAMERAS, ENVIRONMENTS, HOLDERS, TOYS } from "@/lib/sceneCatalog";

const sentence = (value) => {
  const text = String(value ?? "").trim();
  return text ? `${text.charAt(0).toUpperCase()}${text.slice(1)}` : "";
};

const join = (parts) => parts.map((part) => String(part ?? "").trim()).filter(Boolean).join(" ");

export const aspectOf = (cameraId) => CAMERAS.find((camera) => camera.id === cameraId)?.aspect ?? "9:16";

// cam_detail needs a man in frame; everything else comes from the scene.
export const camerasFor = (scene) => (scene?.cameras ?? []).filter((id) => CAMERAS.some((camera) => camera.id === id) && (id !== "cam_detail" || scene.with_man));

// Order is fixed by the brief: identity, male, penis, action, anatomy, pose, toy, env, camera, extras, phone, negative.
export function buildScenePrompt({ scene, cameraId, envId, toyId, holderId, envAssetId, toyAssetId, poseAssetId, extras }) {
  if (!scene) return { prompt_en: "", prompt_de: "", aspect_ratio: "9:16" };

  const camera = CAMERAS.find((entry) => entry.id === cameraId);
  const env = ENVIRONMENTS.find((entry) => entry.id === envId);
  const toy = TOYS.find((entry) => entry.id === toyId);
  const holder = HOLDERS.find((entry) => entry.id === holderId);
  const withMan = Boolean(scene.with_man);
  const toyOn = Boolean(scene.toy_allowed) && Boolean(toy);

  const en = [BLOCKS.identity.en];
  const de = [BLOCKS.identity.de];

  if (withMan) {
    en.push(BLOCKS.maleAnon.en, BLOCKS.penis.en);
    de.push(BLOCKS.maleAnon.de, BLOCKS.penis.de);
  }

  en.push(scene.action_en);
  de.push(scene.action_de);
  en.push(scene.anatomy_en);
  de.push(scene.anatomy_de);

  if (poseAssetId) {
    en.push(BLOCKS.poseRef.en);
    de.push(BLOCKS.poseRef.de);
  }

  if (toyOn) {
    const prepositional = /^(in|against)\b/i.test(toy.en);
    const toyEn = toyAssetId ? `${BLOCKS.toyRef.en}, ${toy.en}` : prepositional ? `a dildo ${toy.en}` : `a dildo, ${toy.en}`;
    const toyDe = toyAssetId ? `${BLOCKS.toyRef.de} ${toy.de}` : `ein Dildo ${toy.de}`;
    en.push(holder?.en ? `${sentence(toyEn)}. ${sentence(holder.en)}.` : `${sentence(toyEn)}.`);
    de.push(holder?.de ? `${sentence(toyDe)}. ${sentence(holder.de)}.` : `${sentence(toyDe)}.`);
  }

  if (envAssetId) {
    en.push(BLOCKS.envRef.en);
    de.push(BLOCKS.envRef.de);
  } else if (env) {
    en.push(`${sentence(env.en)}, ${env.light_en}.`);
    de.push(`${sentence(env.de)}, ${env.light_de}.`);
  }

  if (camera) {
    en.push(`${sentence(camera.en)}.`);
    de.push(`${sentence(camera.de)}.`);
  }

  if (extras?.trim()) en.push(extras.trim());

  en.push(BLOCKS.phone.en);
  de.push(BLOCKS.phone.de);
  en.push(withMan ? `${BLOCKS.negative.en} no male face.` : BLOCKS.negative.en);
  de.push(BLOCKS.negative.de);

  return { prompt_en: join(en), prompt_de: join(de), aspect_ratio: aspectOf(cameraId) };
}