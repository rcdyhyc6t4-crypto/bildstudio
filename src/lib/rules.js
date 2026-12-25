// Availability engine and prompt checks. Used unchanged by the page and by the server.
import {
  ACCESS_SCENES, AMOUNTS, ANATOMY_ITEMS, ASSERTIONS, CAMERAS, DETAIL_CAMERAS, ENVIRONMENTS, HOLDERS,
  IDENTITY_MARKER, KEEP_LOCKED, LIGHTS, OUTFIT_ACCESS, OUTFITS, PEN_STATES, SOURCES, TOYS, TOY_STATES,
  allowedSources,
} from "@/lib/sceneCatalog";

// R81
export const FORBIDDEN = [
  "photorealistic", "8k", "cinematic", "hyperdetailed", "explosive", "massive", "fountain",
  "jet", "spray", "gush", "huge load", "thick white", "bokeh", "studio light", "shallow depth of field",
];

// Risiko als Enum risk_low | risk_mid | risk_high; alte Werte bleiben lesbar.
export function riskOf(scene) {
  const raw = String(scene?.risk ?? "").replace("risk_", "");
  if (raw === "hoch") return "high";
  if (raw === "mittel") return "mid";
  if (raw === "niedrig") return "low";
  return raw || "mid";
}

// toy_forced_id ist der neue Feldname, toy_forced bleibt als Altbestand lesbar.
const forcedToy = (scene) => scene?.toy_forced_id || scene?.toy_forced || "";

const FIXED_PEN_REASON = {
  at_entrance: "Diese Szene zeigt den Moment davor.",
  half: "Diese Szene zeigt nur die Eichel.",
  inside: "Er hält sie, die Einführung liegt fest.",
  just_out: "Diese Szene zeigt den Moment nach dem Herausziehen.",
  outside: "Sie liegen danach, nichts ist eingeführt.",
};

const FIELD_OPTIONS = {
  cameraId: CAMERAS, lightId: LIGHTS, envId: ENVIRONMENTS, toyId: TOYS, holderId: HOLDERS,
  penState: PEN_STATES, toyState: TOY_STATES, amount: AMOUNTS, outfit: OUTFITS, source: SOURCES,
};

// Block 1: die Quelle steht vor der Kamera, sie bestimmt den Ausschnitt.
const FIELD_KEYS = {
  source: "source",
  cameraId: "camera", lightId: "light", envId: "env", toyId: "toy",
  holderId: "holder", penState: "pen", toyState: "toyState", amount: "amount", outfit: "outfit",
};

const DAYLIGHT_ENVS = ["env_balcony", "env_car"];
// R39: Detailaufnahmen mit ihm im Bild sind gesperrt, Ausnahme guide_in.
const HIM_DETAIL_OK = ["guide_in"];

// Q11/Q12: wie viele Referenzen gebraucht werden und ob ein Gesicht Pflicht ist.
export function minReferences(scene, { himIdentified = false, baseUsable = true, baseFrontal = true } = {}) {
  // Szenen ohne Gesicht: eine untere Referenz, Gesichtsregel aus.
  if (scene?.her_face_in_frame === false) return 1;
  if (!baseUsable || !baseFrontal) return 2;
  return himIdentified || riskOf(scene) === "high" ? 2 : 1;
}

// Q9–Q12: Ampel, Bedarf und Sperre aus der Abdeckung der gewählten Referenzen.
export function referencePlan({ scene, mode, himIdentified = false, baseUsable = true, baseFrontal = true, refs = [] }) {
  if (mode === "mode_background") return { need: 0, faceRequired: false, blocked: false, warn: "" };
  const faceRule = scene?.her_face_in_frame !== false;
  const tags = new Set((refs ?? []).flatMap((ref) => ref?.coverage ?? []));
  const need = minReferences(scene, { himIdentified, baseUsable, baseFrontal });
  const hasFace = tags.has("face") || tags.has("full");
  return {
    need,
    hasFace,
    lights: {
      face: hasFace,
      torso: tags.has("torso") || tags.has("full") || tags.has("detail"),
      lower: tags.has("lower") || tags.has("detail") || tags.has("full"),
    },
    faceRequired: faceRule && !baseUsable,
    blocked: faceRule && !baseUsable && !hasFace,
    warn: faceRule && !baseFrontal ? "Basisbild ist seitlich oder abgewandt: zwei Referenzen, eine frontal, eine Dreiviertel." : "",
  };
}

// Greyed-out options, their reason and the values the scene forces.
export function computeAvailability(input) {
  const { scene, scenes = [], cameraId, envId, lightId, toyId, holderId, penState, toyState, amount, resolution } = input;
  const { outfit = "nude", hasHimSet = false, sourceIsResult = false, hisHeadMode = "as_in_template" } = input;
  const { refCount = 0, faceProtect = true, source = "third", squirt = "off" } = input;
  const disabled = { camera: {}, light: {}, env: {}, toy: {}, holder: {}, pen: {}, toyState: {}, amount: {}, outfit: {}, resolution: {}, scene: {}, hisHead: {}, source: {}, squirt: {} };
  const autoSet = {};
  const warnings = [];
  const withMan = Boolean(scene?.with_man);
  const fluid = scene?.fluid ?? "none";
  const toyAllowed = Boolean(scene?.toy_allowed);
  const toyForced = forcedToy(scene);
  const group = scene?.group ?? "";
  const allowedCameras = scene?.cameras ?? [];
  const allowedEnvs = scene?.env_allowed ?? [];
  const risk = riskOf(scene);

  // Block 1: der Kopfmodus entscheidet, ob und wie du im Bild bist.
  const himPresent = hisHeadMode !== "as_in_template" && withMan;
  const himIdentified = hisHeadMode === "visible" && withMan;
  // Ein Objekt für Sperre und Meldung, damit Seite und Server dasselbe lesen.
  const hisHead = disabled.hisHead;

  // Cameras
  for (const camera of CAMERAS) {
    if (!allowedCameras.includes(camera.id)) disabled.camera[camera.id] = "Diese Perspektive gibt es in dieser Szene nicht.";
  }
  // cam_pov erfordert with_man = true; Soloszenen bleiben bei pov_low.
  if (!withMan && allowedCameras.includes("cam_pov")) disabled.camera.cam_pov = "POV braucht einen Mann im Bild.";
  if (envId === "env_shower") {
    for (const camera of CAMERAS) {
      if (camera.id !== "cam_pov_low") disabled.camera[camera.id] = "In der Dusche steht kein Dritter.";
    }
  }

  // Block 1: nur aufnehmbare Quellen, der Rest wird ausgeblendet.
  const sources = allowedSources(scene);
  for (const entry of SOURCES) {
    if (sources.includes(entry.id)) continue;
    disabled.source[entry.id] = scene?.with_man === false && entry.id === "him"
      ? "Soloszene, niemand filmt von aussen."
      : "Aus dieser Stellung nicht aufnehmbar.";
  }
  // Die Kamera muss zur Quelle passen, Detailaufnahmen bleiben frei wählbar.
  const sourceCameras = SOURCES.find((entry) => entry.id === source)?.cameras ?? [];
  if (cameraId && !DETAIL_CAMERAS.includes(cameraId) && !sourceCameras.includes(cameraId)) {
    const first = sourceCameras.find((id) => !disabled.camera[id]);
    if (first) autoSet.cameraId = first;
  }

  // Environments (env_allowed ist die einzige Quelle)
  for (const entry of ENVIRONMENTS) {
    if (!allowedEnvs.includes(entry.id)) disabled.env[entry.id] = "Dieses Umfeld passt nicht zur Szene.";
  }

  // Lights
  if (envId === "env_balcony") {
    disabled.light.light_tv = "Auf dem Balkon gibt es keinen Fernseher.";
    disabled.light.light_lamp = "Auf dem Balkon steht keine Lampe.";
    disabled.light.light_day = "In der Dämmerung gibt es kein Tageslicht.";
  }
  if (envId === "env_shower") disabled.light.light_flash = "In der Dusche blitzt niemand.";
  if (envId === "env_car") disabled.light.light_tv = "Im Auto gibt es keinen Fernseher.";
  if (envId === "env_bath") disabled.light.light_tv = "Im Badezimmer gibt es keinen Fernseher.";

  // Amount
  if (fluid === "none") {
    for (const entry of AMOUNTS) disabled.amount[entry.id] = "Diese Szene zeigt keine Flüssigkeit.";
  }
  if (scene?.id === "cum_face") {
    disabled.amount.mid = "Ins Gesicht passt nur wenig.";
    disabled.amount.high = "Ins Gesicht passt nur wenig.";
  }
  if (scene?.id === "cum_mouth") disabled.amount.high = "In den Mund passt nur wenig.";

  // Toys and holder
  if (!toyAllowed) {
    for (const toy of TOYS) disabled.toy[toy.id] = "Diese Szene nutzt kein Spielzeug.";
    for (const holder of HOLDERS) disabled.holder[holder.id] = "Kein Spielzeug im Bild.";
  }
  // hand_action gilt nur mit Mann, bei Soloszenen ohne Bedeutung.
  const handAction = withMan && (Boolean(scene?.hand_action) || (scene?.id === "both" && holderId === "he"));
  if (handAction) disabled.toy.toy_him = "Er hält sie, keine Hand frei.";
  if (toyForced === "wall") {
    autoSet.toyId = "toy_wall";
    for (const toy of TOYS) if (toy.id !== "toy_wall") disabled.toy[toy.id] = "Am Kopfteil ist das Spielzeug festgesaugt.";
  }
  if (toyForced === "clit") {
    autoSet.toyId = "toy_clit";
    for (const toy of TOYS) if (toy.id !== "toy_clit") disabled.toy[toy.id] = "Der Kitzler ist hier schon belegt.";
  }
  if (group === "anal" && toyAllowed && !toyForced && toyId) {
    autoSet.toyId = "toy_vag";
    disabled.toy.toy_anal = "Anal ist hier schon belegt.";
  }
  // Block 8: bei Anal mit Penetration liegt ihre Hand nicht am Dildo.
  if (group === "anal" && penState === "inside" && !toyForced) {
    disabled.holder.she = "Bei Anal liegen ihre Haende nicht am Dildo.";
    autoSet.holderId = "fixed";
    disabled.toy.toy_anal = "Der Anus ist durch den Penis belegt.";
  }
  if (scene?.id === "vag_sex" && toyAllowed) {
    autoSet.toyId = "toy_anal";
    disabled.toy.toy_vag = "Die Scheide ist schon belegt.";
  }
  // "both" hält das Spielzeug an der Wand, darf aber "Er hält" wählen: dann gilt die Handregel.
  if (toyForced && scene?.id !== "both") autoSet.holderId = "fixed";
  if (!withMan) disabled.holder.he = "Ohne Mann hält niemand anders.";
  // R48: in pair scenes the dildo needs a holder, she does not hold it.
  if (withMan && toyAllowed) disabled.holder.she = "Im Paarbild braucht der Dildo einen Halter.";

  // Pen and toy states
  if (!withMan) {
    for (const entry of PEN_STATES) disabled.pen[entry.id] = "Ohne Mann keine Einführung.";
  } else if (scene?.pen_state_fixed) {
    autoSet.penState = scene.pen_state_fixed;
    for (const entry of PEN_STATES) disabled.pen[entry.id] = FIXED_PEN_REASON[scene.pen_state_fixed] ?? "Diese Szene ist festgelegt.";
  }
  if (scene?.toy_state_fixed) {
    autoSet.toyState = scene.toy_state_fixed;
    for (const entry of TOY_STATES) disabled.toyState[entry.id] = "Diese Szene ist festgelegt.";
  }

  // Aussehen (R51–R61)
  if (ACCESS_SCENES.includes(scene?.id)) {
    for (const entry of OUTFITS) {
      if (OUTFIT_ACCESS.includes(entry.id)) continue;
      disabled.outfit[entry.id] = entry.keep ? "Zugang blockiert." : "Diese Szene braucht Zugang.";
    }
  }
  // keep ist gesperrt, wo Flüssigkeit oder Zugang nackte Haut braucht.
  if (KEEP_LOCKED.includes(scene?.id)) disabled.outfit.keep = "Hier muss die Stelle frei sein.";
  if (scene?.id === "cum_belly" || scene?.id === "cum_breasts") {
    disabled.outfit.bodysuit = "Bauch oder Brust muss frei sein.";
  }
  if (scene?.id === "cum_breasts") {
    disabled.outfit.dress_lifted = "Bauch oder Brust muss frei sein.";
  }

  // Du im Bild (R62–R72)
  if (hisHeadMode !== "as_in_template" && !withMan) warnings.push("Soloszene, du bist nicht im Bild.");
  if (himPresent && !hasHimSet) warnings.push("Referenzen von dir noetig.");
  if (himIdentified) {
    disabled.camera.cam_pov = "POV zeigt dein Gesicht nicht.";
    disabled.camera.cam_pov_low = "POV zeigt dein Gesicht nicht.";
    if (!HIM_DETAIL_OK.includes(scene?.id)) {
      disabled.camera.cam_detail = "Detailaufnahme zeigt dein Gesicht nicht.";
      disabled.camera.cam_face_detail = "Detailaufnahme zeigt dein Gesicht nicht.";
    }
    if (!scene?.his_face_possible) warnings.push("Dein Gesicht ist in dieser Position nicht sichtbar.");
    if (resolution === "1K") warnings.push("2K ist mit dir im Bild empfohlen.");
  }
  if (hisHeadMode === "anonymous" && (scene?.id === "cum_face" || scene?.id === "face_sitting")) {
    warnings.push("Torso meist ausserhalb, keine Wiedererkennung.");
  }
  if (himIdentified && source === "him" && DETAIL_CAMERAS.includes(cameraId)) {
    hisHead.visible = "Detailaufnahme aus deiner Hand: dein Gesicht ist hinter dem Handy.";
  }
  if (himIdentified && allowedCameras.length && !allowedCameras.some((id) => !disabled.camera[id])) {
    hisHead.visible = "Diese Szene bietet nur POV. Waehle 'Nur Koerper'.";
  }

  // Warnings
  if (resolution === "4K") warnings.push("12 Cent pro Lauf.");
  if (penState === "outside" || penState === "at_entrance") {
    if (cameraId === "cam_pov_low") warnings.push("Von unten sieht man die Einführung schlecht.");
    else if (cameraId !== "cam_detail") warnings.push("Detailaufnahme empfohlen.");
  }
  if (fluid !== "none" && resolution === "1K") warnings.push("2K ist bei Flüssigkeit empfohlen.");
  // R5: Blitz bei Flüssigkeit ist erlaubt, die Kantenphrase wandert in den Prompt.
  if (fluid !== "none" && lightId === "light_flash") warnings.push("Blitz bei Flüssigkeit: die Kanten können ausbrennen.");
  if (cameraId === "cam_pov" && scene?.id === "oral_receiving") warnings.push("POV zeigt ihr Gesicht nicht, Detailaufnahme empfohlen.");
  if (lightId === "light_flash" && DAYLIGHT_ENVS.includes(envId)) warnings.push("Blitz am Tag wirkt gestellt.");
  if (DETAIL_CAMERAS.includes(cameraId) && scene?.id === "cum_face") warnings.push("Augen können angeschnitten werden.");
  if (DETAIL_CAMERAS.includes(cameraId) && allowedCameras.length > 1) warnings.push("Ausschnitt prüfen: Detailaufnahme einer Ganzkörperszene.");
  if (risk === "high") warnings.push("Risikoszene: rechne mit Ausschuss und mehreren Anläufen.");

  // R68/R69: Gesichtsschutz ist Standard, sobald ihr Gesicht im Bild ist.
  const faceProtectOn = faceProtect && scene?.her_face_in_frame !== false;
  if (faceProtectOn) {
    if (resolution === "1K") autoSet.resolution = "2K";
    if (risk === "high" && resolution !== "4K") warnings.push("Risikoszene mit Gesicht: 4K empfohlen.");
  }
  // R67/R72/R73: Mindestzahl der Referenzen.
  const needed = minReferences(scene, { himIdentified });
  if (refCount < needed) {
    warnings.push(`${needed} Referenzen nötig${himIdentified ? " (du bist im Bild)" : risk === "high" ? " (Risikoszene)" : ""}.`);
  }
  if (outfit === "keep" && sourceIsResult) warnings.push("Drift: das Ergebnis als Vorlage verändert die Frau. Besser das Original als Referenz setzen.");

  // Scene list
  if (scene?.id === "pronebone") {
    for (const entry of scenes) {
      if ((entry.fluid ?? "none") !== "none") disabled.scene[entry.id] = "Auf dem Bauch fließt nichts.";
    }
  }
  for (const entry of scenes) {
    if ((entry.fluid ?? "none") === "squirt" && !entry.needs_visible_vulva) disabled.scene[entry.id] = "Squirt braucht eine sichtbare Vulva.";
  }

  // Block 8: Squirting ist zuschaltbar, nicht gesperrt.
  const vulvaVisible = Boolean(scene?.needs_visible_vulva) || /vulva/i.test(String(scene?.frame_anchor ?? ""));
  if (scene && !withMan) disabled.squirt.on = "Ohne Mann keine Szene zum Zuschalten.";
  else if (scene && !vulvaVisible) disabled.squirt.on = "Squirting braucht eine sichtbare Vulva.";
  else if ((scene?.fluid ?? "none") === "squirt") disabled.squirt.on = "Diese Szene squirten ohnehin.";

  // Prüfungen: Gesicht, wenn es im Bild ist, sonst der Körper gegen die Referenz.
  const faceCheck = Boolean(scene) && scene.her_face_in_frame !== false;
  const bodyCheck = Boolean(scene) && scene.her_face_in_frame === false;

  return {
    disabled, autoSet, warnings, risk, hisHead,
    handAction,
    suggestedResolution: risk === "high" || fluid !== "none" ? "2K" : "1K",
    show: {
      pen: group !== "after" && withMan,
      toy: toyAllowed,
      // Block 8: Halter und Spielzeugzustand nur, wenn wirklich ein Spielzeug gewählt ist.
      holder: toyAllowed && Boolean(toyId),
      toyState: toyAllowed && Boolean(toyId),
      amount: fluid !== "none",
      fluidPass: fluid !== "none",
      clothingColor: Boolean(outfit && outfit !== "nude" && outfit !== "keep"),
    },
    faceCheck,
    bodyCheck,
    faceProtect: faceProtectOn,
    minRefs: needed,
  };
}

// Replaces invalid selections with the first valid option; reports every change.
export function resolveSelection({ scene, scenes = [], selection }) {
  let current = { ...selection };
  const changes = [];

  const sceneReason = scene ? computeAvailability({ ...current, scene, scenes }).disabled.scene[scene.id] : null;
  if (scene && sceneReason) {
    const allowed = scenes.filter((entry) => !computeAvailability({ ...current, scene, scenes }).disabled.scene[entry.id]);
    if (allowed.length) {
      changes.push({ field: "Szene", reason: sceneReason });
      current.sceneId = allowed[0].id;
    }
  }

  for (let pass = 0; pass < 3; pass += 1) {
    const availability = computeAvailability({ ...current, scene, scenes });
    let changed = false;

    for (const [field, value] of Object.entries(availability.autoSet)) {
      if (current[field] !== value) {
        current[field] = value;
        changed = true;
      }
    }

    for (const [field, key] of Object.entries(FIELD_KEYS)) {
      const reason = availability.disabled[key][current[field]];
      if (!reason) continue;
      const options = FIELD_OPTIONS[field].filter((option) => !availability.disabled[key][option.id]);
      if (options.length) {
        current[field] = options[0].id;
        changes.push({ field, reason });
        changed = true;
      } else if (field === "cameraId") {
        // Block 1: erst die Kameras der gewählten Quelle, dann die Detailaufnahmen.
        const pool = [...(SOURCES.find((entry) => entry.id === current.source)?.cameras ?? []), ...DETAIL_CAMERAS];
        const fallback = pool.find((id) => !availability.disabled.camera[id] && (scene?.cameras ?? []).includes(id));
        current.cameraId = fallback ?? "";
        changes.push({ field, reason: fallback ? "Perspektive gewechselt." : "Keine Perspektive moeglich." });
        changed = true;
      } else if (current[field]) {
        current[field] = "";
        changes.push({ field, reason });
        changed = true;
      }
    }

    if (!changed) break;
  }

  // Fields that only exist for some scenes fall back to their default when they come back.
  const finalRules = computeAvailability({ ...current, scene, scenes });
  if (!current.outfit) current.outfit = "nude";
  if (!current.amount && finalRules.show.amount) current.amount = "low";
  if (!current.penState && finalRules.show.pen) current.penState = scene?.pen_state_fixed || "inside";
  if (!current.toyState && scene?.toy_allowed) current.toyState = scene?.toy_state_fixed || "toy_inserted";
  if (!current.holderId && scene?.toy_allowed) current.holderId = "she";

  const seen = new Set();
  const unique = changes.filter((change) => {
    if (seen.has(change.field)) return false;
    seen.add(change.field);
    return true;
  });
  return { selection: current, changes: unique };
}

// R81 and R82 on the finished text.
export function scanPrompt(text) {
  const clean = String(text ?? "");
  const forbidden = FORBIDDEN.filter((term) => {
    const pattern = new RegExp(`(?<!no )\\b${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
    return pattern.test(clean);
  });
  const chars = clean.length;
  return { forbidden, chars };
}

// Section 9: the same checks on the server, answered with 409.
export function validateSceneRequest({ scene, scenes = [], selection, prompt = "" }) {
  if (!scene) return ["Szene nicht gefunden."];
  const availability = computeAvailability({ ...selection, scene, scenes });
  const disabled = availability.disabled;
  const problems = [];
  // Block 1: festgelegte Werte sind keine Fehler, auch wenn sie als gesperrt gelten.
  const forced = availability.autoSet;
  const isForced = (field, value) => forced[field] != null && forced[field] === value;

  if (disabled.camera[selection.cameraId]) problems.push(disabled.camera[selection.cameraId]);
  if (selection.source && disabled.source[selection.source]) problems.push(disabled.source[selection.source]);
  if (selection.envId && disabled.env[selection.envId]) problems.push(disabled.env[selection.envId]);
  if (selection.lightId && disabled.light[selection.lightId]) problems.push(disabled.light[selection.lightId]);
  if (selection.toyId && disabled.toy[selection.toyId]) problems.push(disabled.toy[selection.toyId]);
  if (selection.holderId && disabled.holder[selection.holderId]) problems.push(disabled.holder[selection.holderId]);
  if (selection.penState && disabled.pen[selection.penState] && !isForced("penState", selection.penState)) problems.push(disabled.pen[selection.penState]);
  if (selection.toyState && disabled.toyState[selection.toyState] && !isForced("toyState", selection.toyState)) problems.push(disabled.toyState[selection.toyState]);
  if (selection.amount && disabled.amount[selection.amount]) problems.push(disabled.amount[selection.amount]);
  if (selection.outfit && disabled.outfit[selection.outfit]) problems.push(disabled.outfit[selection.outfit]);
  if (selection.hisHeadMode !== "as_in_template" && selection.hisHeadMode && !selection.himAssetId) problems.push("Referenzen von dir noetig.");
  if (availability.disabled.hisHead?.[selection.hisHeadMode]) problems.push(availability.disabled.hisHead[selection.hisHeadMode]);
  if (!selection.cameraId) problems.push("Keine Perspektive moeglich.");

  // R67/R72/R73: ohne genug Referenzen startet kein Lauf.
  const refs = (selection.identityAssetIds ?? []).filter(Boolean).length;
  const needed = minReferences(scene, { himIdentified: selection.hisHeadMode === "visible" });
  if (refs < needed) {
    problems.push(scene.her_face_in_frame === false
      ? "Mindestens eine Referenz nötig."
      : `Mindestens ${needed} Referenzen nötig.`);
  }

  if (prompt) {
    const scan = scanPrompt(prompt);
    if (scan.forbidden.length) problems.push(`Verbotene Wörter: ${scan.forbidden.join(", ")}.`);
    if (!new RegExp(IDENTITY_MARKER, "i").test(prompt)) problems.push("Der Identitätsblock fehlt.");
  }

  return problems;
}

// R84: an assertion never demands a place the scene hides.
const PRESENCE_FACTS = [
  "penis_in_vulva", "labia_visible_below", "anus_visible_below", "both_openings_visible",
  "open_vulva", "semen_from_vulva", "vulva_on_mouth",
];

export function sceneAssertions(scene, cameraId, { envRef = false, squirt = "off", toyId = null } = {}) {
  if (!scene) return [];
  const base = ["exactly_one_woman", scene.with_man ? "one_man" : "no_man_in_frame", "fingers_counted"];
  if (cameraId === "cam_pov" || cameraId === "cam_pov_low") base.push("no_phone_in_frame");
  // R88: mit Umfeldbild wird der Hintergrund mitgeprüft.
  if (envRef) base.push("background_matches_env_ref");
  // Block 2: die Rasur ist ein harter Fakt, wo sie zu sehen ist.
  if (scene.her_face_in_frame === false || scene.needs_visible_vulva) base.push("pubic_hair_shaved");
  // Block 2: der Penis ist nur ein Fakt, wo er im Bild ist.
  if (/penis|glans|shaft/i.test(String(scene.anatomy_en ?? ""))) base.push("penis_shaved");
  // Block 2: ein Kopf pro Person nur, wenn ihr Gesicht im Bild ist.
  if (scene.her_face_in_frame !== false) base.push("one_head_per_person");
  // Section 9: a toy scene must show the toy, a vulva close-up must stay crisp.
  if (scene.toy_allowed && toyId) base.push("toy_visible");
  // Block 8: zugeschaltetes Squirting braucht die richtige Quelle.
  if (squirt === "on") base.push("fluid_from_urethra");
  if (cameraId === "cam_detail" && (scene.needs_visible_vulva || /vulva/.test(String(scene.anatomy_en ?? "")))) {
    base.push("vulva_not_smeared");
    // Block 6: die Detailaufnahme braucht eine scharfe Vulva.
    base.push("vulva_sharp");
  }

  const anatomy = String(scene.anatomy_en ?? "");
  const hidden = ["vulva", "labia", "anus"].filter((term) => new RegExp(`${term}[^,]*hidden`, "i").test(anatomy));
  const own = (scene.assertions ?? ASSERTIONS[scene.id] ?? []).filter((assertion) => {
    if (!PRESENCE_FACTS.includes(assertion)) return true;
    return !hidden.some((term) => assertion.includes(term));
  });

  return [...new Set([...base, ...own, ...ANATOMY_ITEMS])];
}

// R88: the same assertion failed twice in a row.
export function repeatedFindings(previous = [], current = []) {
  const before = new Set((previous ?? []).filter((finding) => finding.result === "fail").map((finding) => finding.assertion));
  return (current ?? []).filter((finding) => finding.result === "fail" && before.has(finding.assertion)).map((finding) => finding.assertion);
}