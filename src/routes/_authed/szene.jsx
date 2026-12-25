import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Dices, Loader2, Save, Send, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import AssetPickDialog from "@/components/scene/AssetPickDialog";
import AssetSlot from "@/components/scene/AssetSlot";
import GatedChips from "@/components/scene/GatedChips";
import IdentityFeatures from "@/components/scene/IdentityFeatures";
import OutfitChips from "@/components/scene/OutfitChips";
import ReferenceRows from "@/components/scene/ReferenceRows";
import ScenePicker from "@/components/scene/ScenePicker";
import ScenePromptFields from "@/components/scene/ScenePromptFields";
import BackgroundResult from "@/components/scene/BackgroundResult";
import SceneResult from "@/components/scene/SceneResult";
import SceneSlots from "@/components/scene/SceneSlots";
import OptionSelect from "@/components/studio/OptionSelect";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { assetForEditor, uploadAsset } from "@/lib/assets";
import { fluidMask, headMask, imageSize, protectHeadMask } from "@/lib/editorUtils";
import { AMOUNTS, BLOCKS, CAMERAS, DETAIL_CAMERAS, ENVIRONMENTS, HIS_HEAD_MODES, HOLDERS, IDENTITY_MARKER, LIGHTS, OUTFITS, PEN_STATES, SOURCES, SQUIRT_MODES, TOYS, TOY_STATES, withSlug } from "@/lib/sceneCatalog";
import { markPending } from "@/lib/pendingPrompt";
import { cameraPool, computeAvailability, referencePlan, repeatedFindings, resolveSelection, sceneAssertions } from "@/lib/rules";
import { loadSceneState, saveSceneState } from "@/lib/sceneState";
import { loadRecentRefs, rememberRef } from "@/lib/sceneRefs";
import {
  analyzeImageAsset, checkAnatomy, checkBackgroundMode, checkBody, checkFace, cutOutPerson, editImage, getBalance,
  prepareBackground, prepareScene, runBackground, runScene, writeEditPrompt,
} from "@/lib/server-fns";
import { DEFAULT_EDIT_MODEL, RESOLUTION_TIERS, VENICE_EDIT_MODEL_OPTIONS } from "@/lib/tools";

export const Route = createFileRoute("/_authed/szene")({
  head: () => ({ meta: [{ title: "Bildgenerierung – Bildstudio" }] }),
  component: ScenePage,
});

// W1: jeder Abschnitt der Navigation setzt seinen Modus über die Route.
function ScenePage() {
  return <SceneStudio mode="mode_scene" />;
}

const RESOLVED_KEYS = ["sceneId", "source", "cameraId", "envId", "lightId", "toyId", "holderId", "penState", "toyState", "amount", "outfit", "hisHeadMode", "squirt"];
const DEFAULTS = {
  sceneId: "", source: "third", cameraId: "", envId: "env_bed", lightId: "light_lamp", toyId: "", holderId: "she",
  penState: "inside", toyState: "toy_inserted", amount: "low", squirt: "off", resolution: "1K", extras: "",
  outfit: "nude", outfitColor: "black", sourceClothed: false, hisHeadMode: "anonymous", compact: false,
  faceProtect: true, mode: "mode_scene",
};

// W3: der Modus steht als Titel und Badge im Kopfbereich.
const MODE_TITLES = {
  mode_scene: "Bildgenerierung",
  mode_background: "Hintergrund ändern",
  mode_recreate: "Vorlage nachstellen",
};

// N2: im Hintergrundmodus sind diese Panels gesperrt.
const BLOCKED = "im Hintergrundmodus nicht anwendbar";
const blockAll = (list = []) => Object.fromEntries(list.map((entry) => [entry.id, BLOCKED]));

// N6/N15: freistellen, dann alles außer der Person als Maskenfläche.
async function cutOutMask(asset) {
  const cut = await cutOutPerson({ data: { assetId: asset.id } });
  if (cut.error) return null;
  const image = new Image();
  image.src = cut.image;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.globalCompositeOperation = "destination-out";
  ctx.drawImage(image, 0, 0);
  ctx.globalCompositeOperation = "destination-over";
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/png");
}

// R120: zwei Anatomie-FAILs machen die Szene dauerhaft risikoreich.
const FAILS_KEY = "scene-fails";
const readFails = () => {
  try { return JSON.parse(localStorage.getItem(FAILS_KEY)) ?? {}; } catch { return {}; }
};
const countFail = (sceneId) => {
  if (!sceneId) return 0;
  const all = readFails();
  all[sceneId] = (all[sceneId] ?? 0) + 1;
  try { localStorage.setItem(FAILS_KEY, JSON.stringify(all)); } catch { /* Speicher gesperrt */ }
  return all[sceneId];
};

// Das Basisbild bleibt über das Neuladen hinweg gesetzt.
const BASE_KEY = "scene-base-id";
const readBaseId = () => {
  try { return localStorage.getItem(BASE_KEY) ?? ""; } catch { return ""; }
};
const writeBaseId = (id) => {
  try { if (id) localStorage.setItem(BASE_KEY, id); else localStorage.removeItem(BASE_KEY); } catch { /* Speicher gesperrt */ }
};

const errorText = (error) => {
  if (error.status === 402) return "Dein Venice-Guthaben ist leer. Bitte im Venice-Dashboard aufladen.";
  if (error.status === 429) return "Gerade zu viele Anfragen. Bitte kurz warten und nochmal versuchen.";
  if (error.status === 413) return "Zu viele Referenzen. Bitte Umfeld, Spielzeug oder Pose weglassen.";
  if (error.status === 409) return error.error;
  if (error.status === 422) return error.error || "Das Bild wurde abgelehnt. Bitte Prompt oder Referenzen ändern.";
  if (error.status >= 500) return "Der Bilddienst hat einen Fehler gemeldet. Bitte nochmal versuchen.";
  return error.error;
};

// Block 6: alles, was ein zweiter Anlauf heilen kann.
const retryable = (error) => Boolean(error?.retryable) || error?.status === 429 || (error?.status ?? 0) >= 500;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function SceneStudio({ mode = "mode_scene" }) {
  const [state, setState] = useState(() => ({ ...DEFAULTS, ...loadSceneState(), mode }));
  const [base, setBase] = useState([]);
  const [envAsset, setEnvAsset] = useState([]);
  const [toyAsset, setToyAsset] = useState([]);
  const [poseAsset, setPoseAsset] = useState([]);
  const [herRefs, setHerRefs] = useState([]);
  const [himRef, setHimRef] = useState(null);
  // Optionales Nahbild deines Gesichts, zusätzlich zur Ganzkörper-Referenz.
  const [himFaceRef, setHimFaceRef] = useState(null);
  const [fails, setFails] = useState({});
  const [bgFails, setBgFails] = useState(0);
  const [baseInfo, setBaseInfo] = useState(null);
  const [recentIds, setRecentIds] = useState(() => loadRecentRefs());
  const [refsChanged, setRefsChanged] = useState(false);
  const [model, setModel] = useState("");
  const [promptEn, setPromptEn] = useState("");
  const [promptDe, setPromptDe] = useState("");
  const [aspect, setAspect] = useState("9:16");
  const [cost, setCost] = useState(null);
  const [credits, setCredits] = useState(null);
  const [creditsAttempts, setCreditsAttempts] = useState(null);
  const [limit, setLimit] = useState(1500);
  const [builtWarnings, setBuiltWarnings] = useState([]);
  const [dropped, setDropped] = useState([]);
  const [trimmed, setTrimmed] = useState([]);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [runs, setRuns] = useState(0);
  const [spent, setSpent] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const [picking, setPicking] = useState(null);
  const [repeatHint, setRepeatHint] = useState([]);
  const lock = useRef(false);
  const previousFindings = useRef([]);
  const queryClient = useQueryClient();

  const { data: sceneData } = useQuery({ queryKey: ["scenes"], queryFn: () => base44.entities.Scene.list({ sort: "sort", limit: 100 }) });
  const scenes = useMemo(() => withSlug(sceneData?.items), [sceneData]);
  const scene = scenes.find((entry) => entry.id === state.sceneId) ?? null;
  // N1: zwei Modi, Standard ist die Szene.
  const background = state.mode === "mode_background";

  const { data: identityData } = useQuery({ queryKey: ["identity-sets"], queryFn: () => base44.entities.IdentitySet.list({ limit: 20 }) });
  const herSets = (identityData?.items ?? []).filter((set) => (set.kind ?? "her") !== "him");
  const defaultSet = herSets.find((set) => set.is_default) ?? herSets[0] ?? null;
  const himSet = (identityData?.items ?? []).find((set) => set.kind === "him") ?? null;
  // Ein Gesichtsbild allein genügt, um dich erkennbar zu machen.
  const hasHimSet = Boolean(himRef || himFaceRef);

  const { data: presetData } = useQuery({ queryKey: ["scene-presets"], queryFn: () => base44.entities.ScenePreset.list({ sort: "-created_date", limit: 30 }) });
  const presets = presetData?.items ?? [];
  const { data: balance } = useQuery({ queryKey: ["balance"], queryFn: () => getBalance() });

  // Zuletzt verwendete Referenzen, neueste zuerst.
  const { data: recentData } = useQuery({
    queryKey: ["scene-recent", recentIds.join(",")],
    enabled: recentIds.length > 0,
    queryFn: async () => {
      const list = await Promise.all(recentIds.map((id) => base44.entities.ImageAsset.get(id).catch(() => null)));
      return list.filter(Boolean);
    },
  });
  const recent = recentData ?? [];

  useEffect(() => { saveSceneState(state); }, [state]);

  // Basisbild zurückholen, damit es nicht bei jedem Neuladen fehlt.
  useEffect(() => {
    const id = readBaseId();
    if (!id) return;
    let active = true;
    base44.entities.ImageAsset.get(id)
      .then((asset) => assetForEditor(asset))
      .then((source) => { if (active) setBase([source]); })
      .catch(() => writeBaseId(""));
    return () => { active = false; };
  }, []);

  const baseSeen = useRef(false);
  useEffect(() => {
    if (!baseSeen.current) { baseSeen.current = true; return; }
    writeBaseId(base[0]?.id ?? "");
  }, [base]);

  // W2: der Modus kommt ausschließlich aus der Route.
  useEffect(() => {
    setState((current) => (current.mode === mode ? current : { ...current, mode }));
  }, [mode]);

  // Beim Moduswechsel gehören Prompt und Ergebnis zum alten Modus.
  useEffect(() => {
    setPromptEn("");
    setPromptDe("");
    setResult(null);
    setError(null);
    setBuiltWarnings([]);
    setDropped([]);
    setTrimmed([]);
    setBgFails(0);
  }, [state.mode]);

  useEffect(() => { setFails(readFails()); }, []);

  // Sets sind nur Komfort: beim Öffnen wird die letzte Wahl daraus geladen.
  useEffect(() => {
    const list = (defaultSet?.asset_ids ?? []).filter(Boolean).slice(0, 3);
    if (!list.length || herRefs.length) return;
    let active = true;
    Promise.all(list.map((id) => base44.entities.ImageAsset.get(id).catch(() => null)))
      .then((assets) => { if (active) setHerRefs(assets.filter(Boolean)); });
    return () => { active = false; };
  }, [defaultSet?.id, herRefs.length]);

  useEffect(() => {
    const ids = (himSet?.asset_ids ?? []).filter(Boolean).slice(0, 2);
    if (!ids.length || himRef) return;
    let active = true;
    Promise.all(ids.map((id) => base44.entities.ImageAsset.get(id).catch(() => null)))
      .then(([first, face]) => {
        if (!active) return;
        if (first) setHimRef(first);
        if (face) setHimFaceRef(face);
      });
    return () => { active = false; };
  }, [himSet?.id, himRef]);

  // Ihre Auswahl bleibt verankert: zwei Bilder sind Pflicht, sie sollen nicht neu gewählt werden.
  const herAnchored = useRef("");
  useEffect(() => {
    if (!herRefs.length) return;
    const signature = herRefs.map((asset) => asset.id).join(",");
    if (herAnchored.current === signature) return;
    herAnchored.current = signature;
    anchorHerRefs(herRefs);
  }, [herRefs, defaultSet?.id]);

  useEffect(() => {
    if (scene || !scenes.length) return;
    setState((current) => ({ ...current, sceneId: scenes[0].id }));
  }, [scenes, scene]);

  const availability = useMemo(
    () => computeAvailability({ ...state, hasHimSet, refCount: herRefs.length, scene, scenes }),
    [state, hasHimSet, herRefs.length, scene, scenes],
  );

  // R69: der Gesichtsschutz hebt 1K auf 2K an und sagt es.
  useEffect(() => {
    const next = availability.autoSet.resolution;
    if (!next || next === state.resolution) return;
    setState((current) => ({ ...current, resolution: next }));
    toast(`Auflösung auf ${next} angehoben: ihr Gesicht ist im Bild.`);
  }, [availability.autoSet.resolution, state.resolution]);

  // R68: der Gesichtsschutz reist als Maske mit, alles außer dem Kopf darf sich ändern.
  const faceMaskOn = Boolean(state.faceProtect) && scene?.her_face_in_frame !== false;

  // Greyed selections fall back to the first valid option, and say why.
  useEffect(() => {
    if (!scene) return;
    const { selection: resolved, changes } = resolveSelection({ scene, scenes, selection: state, hasHimSet });
    // Scene-fixed values land here too, not only the ones that had to be replaced.
    if (!RESOLVED_KEYS.some((key) => (resolved[key] ?? "") !== (state[key] ?? ""))) return;
    setState((current) => ({ ...current, ...resolved }));
    changes.forEach((change) => toast(change.reason));
  }, [scene, scenes, state]);

  const features = (herRefs[0]?.feature_list ?? []).filter((entry) => entry?.visible && entry.label).slice(0, 3).map((entry) => ({ label: entry.label, visible: true }));
  const ids = {
    baseAssetId: base[0]?.id ?? "",
    identityAssetIds: herRefs.map((asset) => asset.id),
    envAssetId: envAsset[0]?.id ?? null,
    toyAssetId: toyAsset[0]?.id ?? null,
    poseAssetId: poseAsset[0]?.id ?? null,
  };
  const selection = {
    sceneId: state.sceneId, source: state.source, cameraId: state.cameraId, envId: state.envId, lightId: state.lightId,
    toyId: state.toyId || null, holderId: state.holderId || null, penState: state.penState || null,
    toyState: state.toyState || null, amount: state.amount || null, squirt: state.squirt || "off",
    outfit: state.outfit, outfitColor: state.outfitColor, sourceClothed: state.sourceClothed,
    hisHeadMode: hasHimSet && state.hisHeadMode ? state.hisHeadMode : "as_in_template", himAssetId: himRef?.id ?? null,
    himFaceAssetId: himFaceRef?.id ?? null,
    faceProtect: state.faceProtect !== false,
  };

  // Block 1: die Quelle wechselt nur die Szene, wenn diese Quelle dort nicht aufnehmbar ist.
  const pickSource = (source) => {
    setState((current) => {
      const next = { ...current, source };
      if (scene && !availability.hidden.source[source]) return next;
      const fallback = scenes.find((entry) => !computeAvailability({ ...current, source, scene: entry, scenes, hasHimSet }).hidden.scene[entry.id]);
      return fallback ? { ...next, sceneId: fallback.id, envId: fallback.default_env ?? current.envId } : next;
    });
  };

  const pickScene = (id) => {
    const next = scenes.find((entry) => entry.id === id);
    const suggestion = computeAvailability({ ...state, hasHimSet, scene: next, scenes }).suggestedResolution;
    setState((current) => ({ ...current, sceneId: id, envId: next?.default_env ?? current.envId, resolution: suggestion }));
  };

  const roll = () => {
    const pool = scenes.filter((entry) => !availability.hidden.scene[entry.id]);
    if (!pool.length) return;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    const seed = { ...state, sceneId: pick.id, envId: pick.default_env ?? "env_bed", toyId: "", holderId: "she", penState: "inside", toyState: "toy_inserted" };
    const { selection: resolved } = resolveSelection({ scene: pick, scenes, selection: seed, hasHimSet });
    const rules = computeAvailability({ ...resolved, scene: pick, scenes, hasHimSet });
    const random = (list, key) => {
      const valid = list.filter((option) => !rules.hidden[key][option.id]);
      return valid.length ? valid[Math.floor(Math.random() * valid.length)].id : resolved[key];
    };
    // Block 1: die Quelle wird mitgewürfelt, die Kamera folgt ihr.
    const sourcePool = SOURCES.filter((entry) => !rules.hidden.source[entry.id]).map((entry) => entry.id);
    const pickedSource = sourcePool.length ? sourcePool[Math.floor(Math.random() * sourcePool.length)] : resolved.source;
    const pickedCamera = cameraPool(pick, pickedSource).find((id) => !rules.hidden.camera[id]) ?? resolved.cameraId;
    setState({
      ...resolved,
      source: pickedSource,
      cameraId: pickedCamera,
      envId: random(ENVIRONMENTS, "env"),
      lightId: random(LIGHTS, "light"),
      toyId: resolved.toyId ? resolved.toyId : random(TOYS, "toy"),
      amount: rules.show.amount ? random(AMOUNTS, "amount") : resolved.amount,
      resolution: rules.suggestedResolution,
    });
  };

  // ---- Modus "Nur Hintergrund" (N1–N16) ----
  const buildBackground = async () => {
    if (!base[0]) return toast.error("Bitte erst ein Basisbild wählen.");
    if (!envAsset[0]) return toast.error("Bitte erst ein Umfeldbild wählen.");
    if (!model) return toast.error("Bitte erst ein Modell wählen.");
    setBusy(true);
    setError(null);
    try {
      const built = await prepareBackground({
        data: {
          model, resolution: state.resolution, baseAssetId: base[0].id, envAssetId: envAsset[0].id,
          lightId: state.lightId || null, extras: state.extras,
        },
      });
      if (built.limit) setLimit(built.limit);
      if (built.error) return setError(built);
      setPromptEn(built.prompt_en);
      setPromptDe(built.prompt_de);
      setAspect(built.aspect_ratio ?? "auto");
      setCost(built.cost_estimate);
      setCredits(built.credits_estimate);
      setCreditsAttempts(null);
      setBuiltWarnings(built.warnings ?? []);
      setTrimmed([]);
      if (built.resolution && built.resolution !== state.resolution) {
        setState((current) => ({ ...current, resolution: built.resolution }));
      }
    } catch {
      setError({ status: 0, error: "Prompt bauen hat nicht geklappt." });
    } finally {
      setBusy(false);
    }
  };

  const runBackgroundOnce = async (promptText) => {
    lock.current = true;
    setBusy(true);
    setError(null);
    try {
      // N6: Maske invertiert, alles außer der Person.
      const mask = await cutOutMask(base[0]).catch(() => null);
      const payload = {
        model, prompt: promptText, resolution: state.resolution,
        baseAssetId: base[0].id, envAssetId: envAsset[0].id, ...(mask ? { mask } : {}),
      };
      let response = await runBackground({ data: payload });
      setRuns((value) => value + 1);
      setSpent((value) => value + (response.credits_estimate ?? credits ?? 0));
      if (retryable(response)) {
        await sleep(5000);
        response = await runBackground({ data: payload });
      }
      if (response.error) return setError(response);

      const { width, height } = await imageSize(response.image);
      const asset = await uploadAsset({
        dataUrl: response.image, width, height, kind: "result",
        extra: { prompt: promptText, model, resolution: state.resolution },
      });
      const run = await base44.entities.Run.create({
        scene_id: "mode_background", mode: "mode_background", prompt_en: promptText, model,
        resolution: state.resolution, asset_id: asset.id, parent_asset_id: base[0].id,
        env_asset_id: envAsset[0].id, credits_estimate: response.credits_estimate ?? null,
        created_at: new Date().toISOString(),
      });
      setResult({
        image: response.image, assetId: asset.id, width, height,
        credits: response.credits_estimate ?? null, mode: "mode_background", masked: Boolean(mask),
      });
      queryClient.invalidateQueries({ queryKey: ["assets"] });

      // N12: nur zwei Assertions, verglichen mit dem Basisbild.
      const check = await checkBackgroundMode({
        data: { resultAssetId: asset.id, baseAssetId: base[0].id, envAssetId: envAsset[0].id },
      }).catch(() => null);
      if (check && !check.error) {
        const changed = (check.findings ?? []).find((finding) => finding.assertion === "background_changed");
        const subject = (check.findings ?? []).find((finding) => finding.assertion === "subject_unchanged");
        const verdictBackground = changed ? (changed.result === "ok" ? "ok" : "fail") : "none";
        const verdictSubject = subject ? (subject.result === "ok" ? "ok" : "fail") : "none";
        await base44.entities.Run.update(run.id, { verdict_background: verdictBackground, findings: check.findings }).catch(() => {});
        setResult((current) => (current ? { ...current, verdictBackground, verdictSubject, findings: check.findings } : current));
        if (verdictSubject === "fail") setBgFails((value) => value + 1);
      }
    } catch {
      setError({ status: 0, error: "Der Lauf hat nicht geklappt. Bitte nochmal versuchen.", retryable: true });
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };

  const sendBackground = async () => {
    if (lock.current) return;
    if (!base[0] || !envAsset[0]) return toast.error("Basisbild und Umfeldbild sind Pflicht.");
    if (!model) return toast.error("Bitte erst ein Modell wählen.");
    if (!promptEn.trim()) return toast.error("Bitte erst den Prompt bauen.");
    if (runs >= 5 && !confirming) {
      setConfirming(true);
      return;
    }
    setConfirming(false);
    await runBackgroundOnce(promptEn.trim());
  };

  // N14: "erneut, kürzer" baut den Prompt ohne Extras neu.
  const retryShorter = async () => {
    if (busy || !base[0] || !envAsset[0]) return;
    const built = await prepareBackground({
      data: {
        model, resolution: state.resolution, baseAssetId: base[0].id, envAssetId: envAsset[0].id,
        lightId: state.lightId || null, extras: "",
      },
    }).catch(() => null);
    if (!built || built.error) return setError(built ?? { status: 0, error: "Kürzen hat nicht geklappt." });
    setState((current) => ({ ...current, extras: "" }));
    setPromptEn(built.prompt_en);
    setPromptDe(built.prompt_de);
    await runBackgroundOnce(built.prompt_en);
  };

  // Q10: Verwertbarkeit des Basisbildes schätzen.
  const checkBase = async () => {
    if (!base[0]) return toast.error("Bitte erst ein Basisbild wählen.");
    setBusy(true);
    try {
      const seen = await analyzeImageAsset({ data: { assetId: base[0].id } });
      if (seen.error) return toast.error(seen.error);
      setBaseInfo({ frontal: seen.frontal, usable: seen.sharp, reason: seen.reason });
    } catch {
      toast.error("Die Prüfung hat nicht geantwortet.");
    } finally {
      setBusy(false);
    }
  };

  // Q8: Abdeckung der Referenzen schätzen und am Bild speichern.
  const checkCoverage = async () => {
    if (!herRefs.length) return toast.error("Bitte erst eine Referenz wählen.");
    setBusy(true);
    try {
      const updated = [];
      for (const asset of herRefs) {
        const seen = await analyzeImageAsset({ data: { assetId: asset.id } });
        if (seen.error) continue;
        updated.push({ ...asset, coverage: seen.coverage });
        await base44.entities.ImageAsset.update(asset.id, { coverage: seen.coverage }).catch(() => {});
      }
      if (updated.length) setHerRefs(updated);
      toast(updated.length ? "Abdeckung geschätzt." : "Die Schätzung hat nicht geantwortet.");
    } finally {
      setBusy(false);
    }
  };

  const build = async (compactOverride = state.compact) => {
    if (background) return buildBackground();
    if (!scene) return toast.error("Bitte erst eine Szene wählen.");
    if (!model) return toast.error("Bitte erst ein Modell wählen.");
    setBusy(true);
    setError(null);
    try {
      const built = await prepareScene({ data: { model, resolution: state.resolution, extras: state.extras, compact: compactOverride, sourceIsResult: base[0]?.kind === "result", faceMask: faceMaskOn, ...selection, ...ids, features } });
      if (built.limit) setLimit(built.limit);
      if (built.resolution && built.resolution !== state.resolution) {
        setState((current) => ({ ...current, resolution: built.resolution }));
      }
      if (built.error) return setError(built);
      setPromptEn(built.prompt_en);
      setPromptDe(built.prompt_de);
      setAspect(built.aspect_ratio);
      setCost(built.cost_estimate);
      setCredits(built.credits_estimate);
      setCreditsAttempts(built.credits_attempts ?? null);
      setBuiltWarnings(built.warnings ?? []);
      setTrimmed(built.dropped_roles ?? []);
      // W4: ein ungesendeter Prompt wird beim Wechsel abgefragt.
      markPending(true);
    } catch {
      setError({ status: 0, error: "Prompt bauen hat nicht geklappt." });
    } finally {
      setBusy(false);
    }
  };

  // Section 7: the 409 offers this button, and the assembly restarts in short mode.
  const autoTrim = () => {
    setState((current) => ({ ...current, compact: true }));
    build(true);
  };

  const send = async () => {
    if (background) return sendBackground();
    if (lock.current) return;
    if (!scene) return toast.error("Bitte erst eine Szene wählen.");
    if (!base[0]) return toast.error("Bitte erst ein Basisbild wählen.");
    if (!model) return toast.error("Bitte erst ein Modell wählen.");
    if (!promptEn.trim()) return toast.error("Bitte erst den Prompt bauen.");
    if (promptEn.length > hardChars) return toast.error(`Der Prompt ist zu lang (${promptEn.length} Zeichen, erlaubt ${hardChars}).`);
    // Block 10: fehlt der Identitätsblock, wird er vorangestellt.
    let prompt = promptEn.trim();
    if (!new RegExp(IDENTITY_MARKER, "i").test(prompt)) {
      prompt = `${BLOCKS.identityCompact.en} ${prompt}`;
      setPromptEn(prompt);
      toast("Der Identitätsblock fehlte und wurde eingesetzt.");
    }
    if (runs >= 5 && !confirming) {
      setConfirming(true);
      return;
    }
    setConfirming(false);
    lock.current = true;
    setBusy(true);
    setError(null);
    // Block 5: Detailaufnahmen brauchen eine größere Kopfmaske.
    const mask = faceMaskOn && base[0]?.width
      ? protectHeadMask(base[0].width, base[0].height, { detail: DETAIL_CAMERAS.includes(state.cameraId) })
      : null;
    const payload = {
      model, prompt, aspect, resolution: state.resolution, faceMask: Boolean(mask),
      ...(mask ? { mask } : {}), ...selection, ...ids,
    };
    try {
      let response = await runScene({ data: payload });
      setRuns((value) => value + 1);
      setSpent((value) => value + (response.credits_estimate ?? credits ?? 0));
      if (retryable(response)) {
        await sleep(5000);
        response = await runScene({ data: payload });
      }
      if (response.error) return setError(response);
      setDropped(response.dropped_roles ?? []);

      const { width, height } = await imageSize(response.image);
      const asset = await uploadAsset({
        dataUrl: response.image, width, height, kind: "result",
        extra: { prompt: payload.prompt, model, resolution: state.resolution, scene_id: scene.id, reference_ids: [base[0]?.id, ...herRefs.map((asset) => asset.id), himRef?.id].filter(Boolean) },
      });
      const run = await base44.entities.Run.create({
        scene_id: scene.id, prompt_en: payload.prompt, model, resolution: state.resolution,
        asset_id: asset.id, parent_asset_id: base[0]?.id ?? "",
        source: state.source,
        identity_asset_id: herRefs[0]?.id ?? "", identity_asset_id_him: himRef?.id ?? "",
        env_asset_id: envAsset[0]?.id ?? "",
        credits_estimate: response.credits_estimate ?? null, created_at: new Date().toISOString(),
      });
      setResult({ image: response.image, assetId: asset.id, width, height, credits: response.credits_estimate ?? null });
      setRefsChanged(false);
      markPending(false);
      queryClient.invalidateQueries({ queryKey: ["assets"] });

      // Gesichts-, Körper- und Anatomieprüfung laufen zusammen (C5).
      const identityRef = herRefs[0]?.id;
      const envRef = envAsset[0]?.id ?? null;
      const wantFace = availability.faceCheck && Boolean(identityRef);
      const wantBody = availability.bodyCheck && Boolean(identityRef);
      const wantHim = availability.faceCheck && state.hisHeadMode === "visible" && Boolean(himRef?.id);
      const wantAnatomy = sceneAssertions(scene, state.cameraId, { envRef: Boolean(envRef), squirt: state.squirt, toyId: state.toyId }).length > 0;
      const [face, body, him, anatomy] = await Promise.all([
        wantFace ? checkFace({ data: { resultAssetId: asset.id, identityAssetId: identityRef } }).catch(() => null) : null,
        wantBody ? checkBody({ data: { resultAssetId: asset.id, identityAssetId: identityRef } }).catch(() => null) : null,
        wantHim ? checkFace({ data: { resultAssetId: asset.id, identityAssetId: himRef.id } }).catch(() => null) : null,
        wantAnatomy ? checkAnatomy({ data: { resultAssetId: asset.id, sceneId: scene.id, cameraId: state.cameraId, envAssetId: envRef, squirt: state.squirt, toyId: state.toyId } }).catch(() => null) : null,
      ]);
      const identity = face && !face.error ? face : body && !body.error ? body : null;

      if (identity) {
        await base44.entities.ImageAsset.update(asset.id, { verdict: identity.verdict }).catch(() => {});
        await base44.entities.Run.update(run.id, { verdict: identity.verdict }).catch(() => {});
        setResult((current) => (current ? { ...current, verdict: identity.verdict, score: identity.score, verdictKind: face ? "Gesicht" : "Körper" } : current));
      }
      if (him && !him.error) {
        const verdictKindHim = state.hisHeadMode === "visible" ? "Gesicht" : "Körper";
        await base44.entities.Run.update(run.id, { verdict_him: him.verdict, verdictKindHim }).catch(() => {});
        // Block 1: das Badge nennt die Art der Prüfung.
        setResult((current) => (current ? { ...current, verdictHim: him.verdict, verdictKindHim } : current));
      }
      if (anatomy && !anatomy.error) {
        const repeated = repeatedFindings(previousFindings.current, anatomy.findings ?? []);
        previousFindings.current = anatomy.findings ?? [];
        // R88: der Hintergrund steckt als eigener Fakt in derselben Prüfung.
        const background = (anatomy.findings ?? []).find((finding) => finding.assertion === "background_matches_env_ref");
        const verdictBackground = background ? (background.result === "ok" ? "ok" : "fail") : "none";
        await base44.entities.Run.update(run.id, {
          verdict_anatomy: anatomy.verdict_anatomy, findings: anatomy.findings, verdict_background: verdictBackground,
        }).catch(() => {});
        setResult((current) => (current ? { ...current, verdictAnatomy: anatomy.verdict_anatomy, findings: anatomy.findings, verdictBackground } : current));
        setRepeatHint(repeated);
        // R120: zwei Fehlschläge machen die Szene dauerhaft risikoreich.
        if (anatomy.verdict_anatomy === "fail") setFails((current) => ({ ...current, [scene.id]: countFail(scene.id) }));
      }
    } catch {
      setError({ status: 0, error: "Der Lauf hat nicht geklappt. Bitte nochmal versuchen.", retryable: true });
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };

  const fluidPass = async () => {
    if (!result || busy) return;
    setBusy(true);
    setError(null);
    try {
      const prompt = scene?.fluid === "semen"
        ? "a small amount of semen, thin, slightly milky and translucent, irregular strands and small clumps, slowly running, partly absorbed, thin, natural"
        : "out of her urethra between the labia, thin and water-like, moderate amount, while she comes, thin, natural";
      const response = await editImage({
        data: { model: model || DEFAULT_EDIT_MODEL, prompt, base: result.image, mask: fluidMask(result.width, result.height), references: [], aspect: "auto", resolution: "2K" },
      });
      if (response.error) return setError(response);
      const { width, height } = await imageSize(response.image);
      const asset = await uploadAsset({ dataUrl: response.image, width, height, kind: "result", extra: { prompt, model: model || DEFAULT_EDIT_MODEL, resolution: "2K", scene_id: scene?.id } });
      await base44.entities.Run.create({
        scene_id: scene?.id ?? "", prompt_en: prompt, model: model || DEFAULT_EDIT_MODEL, resolution: "2K",
        asset_id: asset.id, parent_asset_id: result.assetId ?? "", created_at: new Date().toISOString(),
      });
      setResult({ image: response.image, assetId: asset.id, width, height });
      queryClient.invalidateQueries({ queryKey: ["assets"] });
    } catch {
      setError({ status: 0, error: "Flüssigkeit nachsetzen hat nicht geklappt." });
    } finally {
      setBusy(false);
    }
  };

  const faceRedraw = async () => {
    const identityRef = herRefs[0];
    if (!result || busy || !identityRef) return;
    setBusy(true);
    setError(null);
    try {
      const reference = await assetForEditor(identityRef);
      const response = await editImage({
        data: {
          model: "firered-image-edit",
          prompt: "face identical to reference, keep the phone photo look, do not change hair",
          base: result.image, mask: headMask(result.width, result.height), references: [reference.dataUrl],
          aspect: "auto", resolution: "1K",
        },
      });
      if (response.error) return setError(response);
      const { width, height } = await imageSize(response.image);
      const asset = await uploadAsset({ dataUrl: response.image, width, height, kind: "result", extra: { prompt: "face redraw", model: "firered-image-edit", resolution: "1K", scene_id: scene?.id } });
      setResult({ image: response.image, assetId: asset.id, width, height });
      queryClient.invalidateQueries({ queryKey: ["assets"] });
      const verdict = await checkFace({ data: { resultAssetId: asset.id, identityAssetId: identityRef.id } }).catch(() => null);
      if (verdict && !verdict.error) {
        await base44.entities.ImageAsset.update(asset.id, { verdict: verdict.verdict }).catch(() => {});
        setResult((current) => (current ? { ...current, verdict: verdict.verdict, score: verdict.score } : current));
      }
    } catch {
      setError({ status: 0, error: "Gesicht nachziehen hat nicht geklappt." });
    } finally {
      setBusy(false);
    }
  };

  // R86: mask on the spot, correction only, everything else untouched.
  const fixPass = async () => {
    if (!result || busy) return;
    const failed = (result.findings ?? []).filter((finding) => finding.result === "fail");
    if (!failed.length) return;
    setBusy(true);
    setError(null);
    try {
      const prompt = `fix only this: ${failed.map((finding) => finding.assertion.replaceAll("_", " ")).join(", ")}; keep everything else unchanged`;
      const usedModel = model || DEFAULT_EDIT_MODEL;
      // R71: der Fix-Pass übergibt die Identitätsreferenz als echtes Eingabebild.
      const reference = herRefs[0] ? await assetForEditor(herRefs[0]) : null;
      // Die Maske deckt nur die Flüssigkeit ab: betrifft der Fehler etwas anderes,
      // darf sie nicht im Weg stehen.
      const fluidIssue = failed.some((finding) => /fluid|semen|squirt|urethra|vulva/i.test(finding.assertion));
      const response = await editImage({
        data: {
          model: usedModel, prompt, base: result.image,
          ...(fluidIssue ? { mask: fluidMask(result.width, result.height) } : {}),
          references: reference ? [reference.dataUrl] : [], aspect: "auto", resolution: "2K",
        },
      });
      if (response.error) return setError(response);
      const { width, height } = await imageSize(response.image);
      const asset = await uploadAsset({ dataUrl: response.image, width, height, kind: "result", extra: { prompt, model: usedModel, resolution: "2K", scene_id: scene?.id } });
      const run = await base44.entities.Run.create({
        scene_id: scene?.id ?? "", prompt_en: prompt, model: usedModel, resolution: "2K",
        asset_id: asset.id, parent_asset_id: result.assetId ?? "", created_at: new Date().toISOString(),
      });
      setResult({ image: response.image, assetId: asset.id, width, height });
      queryClient.invalidateQueries({ queryKey: ["assets"] });

      const anatomy = await checkAnatomy({ data: { resultAssetId: asset.id, sceneId: scene.id, cameraId: state.cameraId, envAssetId: envAsset[0]?.id ?? null, squirt: state.squirt, toyId: state.toyId } }).catch(() => null);
      if (anatomy && !anatomy.error) {
        const repeated = repeatedFindings(previousFindings.current, anatomy.findings ?? []);
        previousFindings.current = anatomy.findings ?? [];
        await base44.entities.Run.update(run.id, { verdict_anatomy: anatomy.verdict_anatomy, findings: anatomy.findings }).catch(() => {});
        setResult((current) => (current ? { ...current, verdictAnatomy: anatomy.verdict_anatomy, findings: anatomy.findings } : current));
        setRepeatHint(repeated);
      }
    } catch {
      setError({ status: 0, error: "Nachbessern hat nicht geklappt." });
    } finally {
      setBusy(false);
    }
  };

  const useAsBase = async () => {
    if (!result?.assetId) return;
    if (result.verdictAnatomy === "fail" && !window.confirm("Die Anatomieprüfung ist fehlgeschlagen. Trotzdem als Referenz verwenden?")) return;
    const asset = await base44.entities.ImageAsset.get(result.assetId).catch(() => null);
    if (!asset) return;
    setBase([await assetForEditor(asset)]);
    toast.success("Ergebnis ist jetzt das Basisbild.");
  };

  const savePreset = async () => {
    if (!scene) return toast.error("Bitte erst eine Szene wählen.");
    const camera = CAMERAS.find((entry) => entry.id === state.cameraId);
    try {
      await base44.entities.ScenePreset.create({
        name: `${scene.label_de}${camera ? ` · ${camera.label}` : ""}`,
        scene_id: scene.id, pen_state: state.penState || "", toy_id: state.toyId || "", toy_state: state.toyState || "",
        toy_holder: state.holderId || "", env_id: state.envId, env_asset_id: envAsset[0]?.id ?? "",
        outfit_id: state.outfit, outfit_color: state.outfitColor,
        mode: state.mode, his_head_mode: hasHimSet && state.hisHeadMode ? state.hisHeadMode : "as_in_template",
        source: state.source, squirt: state.squirt || "off",
        camera_id: state.cameraId, light_id: state.lightId || "", fluid_amount: state.amount || "",
        model: model || "", resolution: state.resolution, extras: state.extras, usage_count: 0,
      });
      queryClient.invalidateQueries({ queryKey: ["scene-presets"] });
      toast.success("Preset gespeichert.");
    } catch {
      toast.error("Preset speichern hat nicht geklappt.");
    }
  };

  const loadPreset = async (preset) => {
    const next = {
      ...state,
      sceneId: preset.scene_id ?? state.sceneId,
      cameraId: preset.camera_id ?? state.cameraId,
      envId: preset.env_id ?? state.envId,
      lightId: preset.light_id || state.lightId,
      toyId: preset.toy_id ?? "",
      toyState: preset.toy_state || state.toyState,
      holderId: preset.toy_holder || "she",
      penState: preset.pen_state || state.penState,
      amount: preset.fluid_amount || state.amount,
      outfit: preset.outfit_id || state.outfit,
      outfitColor: preset.outfit_color || state.outfitColor,
      // Block 3: alte Presets wandern auf den neuen Kopfmodus.
      hisHeadMode: preset.his_head_mode === "visible" || preset.him_visible ? "visible" : "anonymous",
      source: preset.source ?? state.source,
      squirt: preset.squirt ?? "off",
      resolution: preset.resolution || "1K",
      extras: preset.extras ?? "",
    };
    // Jede Änderung, die die Regeln erzwingen, wird gemeldet.
    const presetScene = scenes.find((entry) => entry.id === next.sceneId) ?? null;
    const { selection: resolved, changes } = resolveSelection({ scene: presetScene, scenes, selection: next, hasHimSet });
    setState((current) => ({ ...current, ...resolved }));
    changes.forEach((change) => toast(change.reason));
    if (preset.model) setModel(preset.model);
    if (preset.env_asset_id) {
      const asset = await base44.entities.ImageAsset.get(preset.env_asset_id).catch(() => null);
      if (asset) setEnvAsset([await assetForEditor(asset)]);
      else toast("Das Umfeldbild des Presets gibt es nicht mehr.");
    } else {
      toast("Preset ohne Umfeldbild: das Textumfeld tritt an seine Stelle.");
    }
    await base44.entities.ScenePreset.update(preset.id, { usage_count: (preset.usage_count ?? 0) + 1 }).catch(() => {});
    queryClient.invalidateQueries({ queryKey: ["scene-presets"] });
    toast.success("Preset geladen.");
  };

  const writeExtras = async () => {
    if (!base[0]) return toast.error("Bitte erst ein Basisbild wählen.");
    setBusy(true);
    try {
      const suggestion = await writeEditPrompt({
        data: { targetModel: model || DEFAULT_EDIT_MODEL, text: state.extras, assetId: base[0].id, mode: "extras" },
      });
      if (suggestion.error) return toast.error(suggestion.error);
      setState((current) => ({ ...current, extras: suggestion.text }));
      toast.success("Vorschlag im Extras-Feld.");
    } catch {
      toast.error("Der Prompt-Schreiber hat nicht geantwortet.");
    } finally {
      setBusy(false);
    }
  };

  // Ihre Referenzen bleiben verankert: jede Änderung wandert ins Set und
  // wird beim nächsten Öffnen wieder gesetzt.
  async function anchorHerRefs(refs) {
    const assetIds = refs.map((asset) => asset.id);
    try {
      if (defaultSet) await base44.entities.IdentitySet.update(defaultSet.id, { asset_ids: assetIds, is_default: true });
      else await base44.entities.IdentitySet.create({ name: "Sie", kind: "her", asset_ids: assetIds, is_default: true });
      queryClient.invalidateQueries({ queryKey: ["identity-sets"] });
    } catch {
      toast.error("Die Referenzen konnten nicht verankert werden.");
    }
  }

  // Die Du-Referenz bleibt verankert: Ganzkörper und Gesicht landen im Set
  // und werden beim nächsten Öffnen wieder gesetzt.
  const anchorHimRef = async (asset, face) => {
    const assetIds = [asset?.id, face?.id].filter(Boolean);
    try {
      if (himSet) await base44.entities.IdentitySet.update(himSet.id, { asset_ids: assetIds, is_default: true });
      else if (assetIds.length) await base44.entities.IdentitySet.create({ name: "Du", kind: "him", asset_ids: assetIds, is_default: true });
      queryClient.invalidateQueries({ queryKey: ["identity-sets"] });
    } catch {
      toast.error("Die Du-Referenz konnte nicht gespeichert werden.");
    }
  };

  const swapRef = (row, asset) => {
    if (busy) return toast("Ein Lauf ist gesperrt. Bitte warten.");
    if (!["upload", "result"].includes(asset.kind)) return toast.error("Umfeld- und Spielzeugbilder sind nicht als Referenz wählbar.");
    if (base[0]?.hash && asset.hash && base[0].hash === asset.hash) toast("Das ist dasselbe Bild wie das Basisbild.");
    if (asset.kind === "upload" && Math.min(asset.width ?? 0, asset.height ?? 0) < 700) toast("Die Referenz ist klein, das Gesicht wird unscharf.");
    if (asset.kind === "result") toast("Ergebnisbild als Referenz: Drift möglich, besser das Original nehmen.");
    if (row === "her") {
      setHerRefs((current) => (current.some((entry) => entry.id === asset.id) ? current : [...current, asset].slice(0, 3)));
    } else if (row === "himFace") {
      setHimFaceRef(asset);
      anchorHimRef(himRef, asset);
    } else {
      setHimRef(asset);
      anchorHimRef(asset, himFaceRef);
    }
    setRecentIds(rememberRef(asset.id));
    if (result) setRefsChanged(true);
  };

  const removeRef = (id) => {
    if (busy) return toast("Ein Lauf ist gesperrt. Bitte warten.");
    if (id === "him") {
      setHimRef(null);
      anchorHimRef(null, himFaceRef);
    } else if (id === "himFace") {
      setHimFaceRef(null);
      anchorHimRef(himRef, null);
    } else setHerRefs((current) => current.filter((entry) => entry.id !== id));
    if (result) setRefsChanged(true);
  };

  // Der Ausschnitt hängt an Quelle, Szene und Kopfmodus: was wegfällt, wird benannt.
  const cameraEntry = CAMERAS.find((entry) => entry.id === state.cameraId) ?? null;
  const cameraHidden = CAMERAS.filter((entry) => availability.hidden.camera[entry.id]);
  const cameraHint = [
    cameraEntry ? `Gewählt: ${cameraEntry.de}.` : "Bitte eine Perspektive wählen.",
    cameraHidden.length
      ? `Fällt weg: ${cameraHidden.map((entry) => entry.label).join(", ")}. Quelle, Szene oder Kopfmodus lassen sie nicht zu.`
      : "",
  ].filter(Boolean).join(" ");

  // Q9–Q12: Ampel, Bedarf und Sperre aus der Abdeckung der Referenzen.
  const plan = referencePlan({
    scene, mode: state.mode, himIdentified: hasHimSet && state.hisHeadMode === "visible",
    baseUsable: baseInfo?.usable !== false, baseFrontal: baseInfo?.frontal !== false, refs: herRefs,
  });

  // R86: die Bildliste steht vor dem Senden als Chips.
  const slotChips = background ? [
    { label: "Basisbild", ok: Boolean(base[0]), reason: "Pflicht" },
    { label: "Umfeld", ok: Boolean(envAsset[0]), reason: "Pflicht" },
  ] : [
    { label: "Basisbild", ok: Boolean(base[0]), reason: "Pflicht" },
    ...herRefs.map((asset, index) => ({ label: `Sie ${index + 1}`, ok: true })),
    ...(herRefs.length < plan.need ? [{ label: "Sie", ok: false, reason: `${plan.need} Pflicht` }] : []),
    ...(himRef ? [{ label: "Du", ok: true }] : []),
    ...(envAsset[0] ? [{ label: "Umfeld", ok: true }] : []),
    ...(toyAsset[0] ? [{ label: "Spielzeug", ok: true }] : []),
    ...(poseAsset[0] ? [{ label: "Pose", ok: true }] : []),
  ];

  const takeAsset = async (record) => {
    const row = picking;
    setPicking(null);
    if (row === "her" || row === "him" || row === "himFace") return swapRef(row, record);
    const source = await assetForEditor(record);
    if (row === "base") setBase([source]);
    if (row === "env") setEnvAsset([source]);
    if (row === "toy") setToyAsset([source]);
    if (row === "pose") setPoseAsset([source]);
  };

  const hashClash = herRefs.some((asset) => Boolean(base[0]?.hash) && asset.hash === base[0].hash);
  const hardChars = Math.floor(limit * 0.9);
  const hardFail = (result?.findings ?? []).some((finding) => finding.result === "fail" && finding.severity === "hart");
  const baseArea = (base[0]?.width ?? 0) * (base[0]?.height ?? 0);
  const baseRatio = base[0]?.width && base[0]?.height ? base[0].width / base[0].height : 0;
  const cameraRatio = (() => { const [w, h] = String(aspect ?? "").split(":").map(Number); return w && h ? w / h : 0; })();
  // N16: ein Umfeldbild, das dem Basisbild gleicht, ändert nichts.
  const envSame = Boolean(envAsset[0]?.hash && base[0]?.hash && envAsset[0].hash === base[0].hash);
  const backgroundWarnings = [...new Set([
    ...(envAsset[0] ? [] : ["Umfeldbild fehlt: im Hintergrundmodus sind Basisbild und Umfeldbild Pflicht."]),
    ...(envSame ? ["Das Umfeldbild ist das Basisbild: kaum Unterschied, anderes Bild wählen."] : []),
    ...builtWarnings,
  ])];
  // Section 10: jede Warnung genau einmal.
  const sceneWarnings = [...new Set([
    ...(hashClash ? ["Basisbild und Referenz sind dasselbe Bild. Die Referenz braucht ein eigenes Foto."] : []),
    ...(scene?.with_man && !hasHimSet
      ? ["Ohne Referenz bei Du bleibt dein Gesicht außen vor. Für „Gesicht sichtbar“ zuerst dort ein Bild verankern."]
      : []),
    ...(plan.warn ? [plan.warn] : []),
    ...(plan.blocked ? ["Basisbild unbrauchbar: eine Gesichtsreferenz ist Pflicht, sonst bleibt das Gesicht zufällig."] : []),
    ...(baseArea && baseArea < 16384 ? ["Das Basisbild ist zu klein: mindestens 16.384 Pixel Fläche."] : []),
    ...(state.resolution === "4K" && baseArea && baseArea < 2000000
      ? ["Basisbild ist unter 2 Megapixel. Für 4K bitte erst hochskalieren."] : []),
    ...(baseRatio && cameraRatio && Math.abs(Math.log(baseRatio / cameraRatio)) > 0.2
      ? ["Das Basisbild hat ein anderes Seitenverhältnis als die Perspektive: es wird beschnitten."] : []),
    ...((fails[state.sceneId] ?? 0) >= 2 ? ["Diese Szene ist dauerhaft risikoreich: zwei Anatomieprüfungen sind gescheitert."] : []),
    ...(spent >= 200 ? [`In dieser Sitzung sind schon ≈ ${spent} Credits verbraucht.`] : []),
    ...availability.warnings,
    ...builtWarnings,
  ])];
  const warnings = background ? backgroundWarnings : sceneWarnings;
  // N2: im Hintergrundmodus sind Flüssigkeits-Pass und Fix-Pass gesperrt.
  const canFluid = Boolean(result && availability.show.fluidPass) && !background;

  return (
    <div className="flex flex-col md:h-full md:overflow-y-auto lg:overflow-hidden">
      <div className="flex h-16 shrink-0 items-center gap-3 px-4 md:px-5">
        <h1 className="text-xl md:text-2xl">{MODE_TITLES[mode] ?? "Bildgenerierung"}</h1>
        <span className="rounded-full bg-primary/10 px-3 py-1 text-[13px] text-primary">{mode}</span>
        {balance?.available && balance.credits < 200 && (
          <span className="rounded-full bg-destructive/10 px-3 py-1 text-[13px] text-destructive">Nur noch {balance.credits} Credits</span>
        )}
      </div>

      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(340px,2fr)_3fr] lg:divide-x">
        <section className="flex min-h-0 flex-col px-4 md:px-5 lg:overflow-y-auto">
          <div className="flex-1 space-y-4 pb-4">
            {/* N1: zwei Modi, Standard ist die Szene. */}
            <div className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2">
              <div>
                <p className="text-[13px]">Nur Hintergrund</p>
                <p className="text-[12px] text-muted-foreground">Person bleibt, nur der Raum wird getauscht</p>
              </div>
              <Switch
                aria-label="Nur Hintergrund"
                checked={background}
                onCheckedChange={(on) => {
                  // N7: im Hintergrundmodus steht Firered fest, es ändert nur die angewiesene Fläche.
                  if (on) setModel("firered-image-edit");
                  setState((current) => ({ ...current, mode: on ? "mode_background" : "mode_scene" }));
                }}
              />
            </div>

            <AssetSlot label="Basisbild (Pflicht)" value={base} onChange={setBase} onPick={() => setPicking("base")} />

            {!background && (
              <div className="flex flex-wrap items-center gap-2">
                <Button type="button" size="sm" variant="ghost" disabled={busy || !base[0]} onClick={checkBase}>Basisbild prüfen</Button>
                <Button type="button" size="sm" variant="ghost" disabled={busy || !herRefs.length} onClick={checkCoverage}>Abdeckung schätzen</Button>
                {baseInfo && (
                  <span className="text-[12px] text-muted-foreground">
                    {baseInfo.frontal ? "frontal" : "seitlich"}, {baseInfo.usable ? "scharf" : "unscharf"}
                  </span>
                )}
                {/* Q9: drei Ampeln aus der Abdeckung der Referenzen. */}
                {[["face", "Gesicht"], ["torso", "Oberkörper"], ["lower", "Unterkörper"]].map(([key, label]) => (
                  <span
                    key={key}
                    className={`rounded-full px-2 py-0.5 text-[11px] ${plan.lights[key] ? "bg-green-600 text-white" : "bg-amber-500/20 text-amber-700"}`}
                  >
                    {label}
                  </span>
                ))}
              </div>
            )}

            {/* N4/N6: im Hintergrundmodus reisen keine Referenzen mit, der Schutz deckt die Maske ab. */}
            {!background && (<>
              <ReferenceRows
                her={herRefs}
                him={himRef}
                himFace={himFaceRef}
                recent={recent}
                showHim
                disabled={busy}
                minRefs={plan.need}
                onPick={(row) => setPicking(row)}
                onRecent={(row, asset) => swapRef(row, asset)}
                onRemove={removeRef}
              />
              <IdentityFeatures asset={herRefs[0]} onChanged={() => queryClient.invalidateQueries({ queryKey: ["scene-recent"] })} />

              {/* R68: Gesichtsschutz ist Standard, sobald ihr Gesicht im Bild ist. */}
              {availability.show.faceProtect && (
                <div className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2">
                  <div>
                    <p className="text-[13px]">Gesicht schützen</p>
                    <p className="text-[12px] text-muted-foreground">Kopf bleibt unverändert, mindestens 2K</p>
                  </div>
                  <Switch
                    aria-label="Gesicht schützen"
                    checked={state.faceProtect !== false}
                    onCheckedChange={(checked) => setState((current) => ({ ...current, faceProtect: checked }))}
                  />
                </div>
              )}
            </>)}

            {/* Block 1: Quelle, Ausschnitt, Kopfmodus, dann die Szene. */}
            {!background && (<>
              <GatedChips
                label="Quelle"
                value={state.source}
                onChange={pickSource}
                options={SOURCES}
                hidden={availability.hidden.source}
                hint="Wer das Handy hält. Das bestimmt, welche Ausschnitte darunter übrig bleiben."
              />
              <GatedChips
                label="Ausschnitt"
                value={state.cameraId}
                onChange={(cameraId) => setState((current) => ({ ...current, cameraId }))}
                options={CAMERAS}
                hidden={availability.hidden.camera}
                hint={cameraHint}
              />
              {availability.show.headMode && (
                <>
                  <GatedChips
                    label="Kopfmodus"
                    value={state.hisHeadMode}
                    onChange={(hisHeadMode) => setState((current) => ({ ...current, hisHeadMode }))}
                    options={HIS_HEAD_MODES}
                    hidden={availability.hidden.headMode}
                    hint="Nur Körper: dein Gesicht bleibt außen vor. Gesicht sichtbar: dein Gesicht ist im Bild, dann fällt POV weg."
                  />
                  {state.hisHeadMode === "visible" && scene?.his_face_possible === false && (
                    <p className="-mt-2 text-[12px] text-amber-700">Dein Gesicht ist in dieser Position kaum sichtbar.</p>
                  )}
                </>
              )}
            </>)}

            {!background && (
              <ScenePicker
                scenes={scenes}
                value={state.sceneId}
                onChange={pickScene}
                hidden={availability.hidden.scene}
                source={state.source}
              />
            )}

            {!background && hasHimSet && Boolean(himRef) && (
              <IdentityFeatures asset={himRef} onChanged={() => queryClient.invalidateQueries({ queryKey: ["scene-recent"] })} />
            )}

            {availability.show.pen && (
              <GatedChips
                label="Einführung"
                value={state.penState}
                onChange={(penState) => setState((current) => ({ ...current, penState }))}
                options={PEN_STATES}
                hidden={background ? blockAll(PEN_STATES) : availability.hidden.pen}
                hint={scene?.pen_state_fixed ? "Diese Szene legt die Einführung fest." : undefined}
              />
            )}

            <OutfitChips
              value={state.outfit}
              onChange={(outfit) => setState((current) => ({ ...current, outfit }))}
              color={state.outfitColor}
              onColor={(outfitColor) => setState((current) => ({ ...current, outfitColor }))}
              hidden={background ? blockAll(OUTFITS) : availability.hidden.outfit}
              showColor={availability.show.clothingColor && !background}
            />
            {!background && state.outfit !== "keep" && (
              <label className="flex items-center gap-2 text-[12px] text-muted-foreground">
                <input
                  type="checkbox"
                  checked={state.sourceClothed}
                  onChange={(event) => setState((current) => ({ ...current, sourceClothed: event.target.checked }))}
                />
                Quellbild zeigt Kleidung
              </label>
            )}

            <GatedChips
              label="Menge"
              value={state.amount}
              onChange={(amount) => setState((current) => ({ ...current, amount }))}
              options={AMOUNTS}
              hidden={background ? blockAll(AMOUNTS) : availability.hidden.amount}
            />

            {availability.show.toy && (
              <>
                <GatedChips label="Spielzeug" value={state.toyId} onChange={(toyId) => setState((current) => ({ ...current, toyId }))} options={TOYS} hidden={background ? blockAll(TOYS) : availability.hidden.toy} />
                {availability.show.toyState && (
                  <GatedChips label="Einführung Spielzeug" value={state.toyState} onChange={(toyState) => setState((current) => ({ ...current, toyState }))} options={TOY_STATES} hidden={background ? blockAll(TOY_STATES) : availability.hidden.toyState} />
                )}
                {!background && <AssetSlot label="Spielzeugbild (optional)" value={toyAsset} onChange={setToyAsset} onPick={() => setPicking("toy")} />}
                {availability.show.holder && (
                  <GatedChips label="Halter" value={state.holderId} onChange={(holderId) => setState((current) => ({ ...current, holderId }))} options={HOLDERS} hidden={background ? blockAll(HOLDERS) : availability.hidden.holder} />
                )}
              </>
            )}

            <GatedChips label="Umfeld" value={state.envId} onChange={(envId) => setState((current) => ({ ...current, envId }))} options={ENVIRONMENTS} hidden={background ? blockAll(ENVIRONMENTS) : availability.hidden.env} />
            <AssetSlot label={background ? "Umfeldbild (Pflicht)" : "Umfeldbild (optional)"} value={envAsset} onChange={setEnvAsset} onPick={() => setPicking("env")} />
            <GatedChips label="Licht" value={state.lightId} onChange={(lightId) => setState((current) => ({ ...current, lightId }))} options={LIGHTS} hidden={availability.hidden.light} />

            <div className="grid grid-cols-2 gap-2 md:gap-3">
              <OptionSelect label="Modell (Pflicht)" value={model} onChange={setModel} options={VENICE_EDIT_MODEL_OPTIONS} placeholder="Bitte wählen" />
              <OptionSelect label="Auflösung" value={state.resolution} onChange={(resolution) => setState((current) => ({ ...current, resolution }))} options={RESOLUTION_TIERS} />
            </div>

            {/* Block 8: Squirting ist zuschaltbar, nur mit sichtbarer Vulva. */}
            {!background && availability.show.squirt && (
              <GatedChips
                label="Squirting"
                value={state.squirt}
                onChange={(squirt) => setState((current) => ({ ...current, squirt }))}
                options={SQUIRT_MODES}
                hidden={availability.hidden.squirt}
              />
            )}
            {!background && <AssetSlot label="Posereferenz (optional)" value={poseAsset} onChange={setPoseAsset} onPick={() => setPicking("pose")} />}
            {background && (
              <p className="text-[12px] text-muted-foreground">
                Firered ändert nur die angewiesene Fläche. Flux und Nano Banana können sie verändern.
              </p>
            )}

            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label htmlFor="scene-extras" className="text-[13px] text-muted-foreground">Extras</label>
                <Button type="button" size="sm" variant="ghost" disabled={busy || !base[0]} onClick={writeExtras}><Wand2 /> Vorschlag</Button>
              </div>
              <Textarea
                id="scene-extras"
                value={state.extras}
                onChange={(event) => setState((current) => ({ ...current, extras: event.target.value }))}
                className="min-h-20 text-base md:text-sm"
                maxLength={background ? 50 : undefined}
                placeholder={background ? "Höchstens 50 Zeichen, z. B. Replace the background only." : "Zusätze, werden vor dem Handy-Block angehängt."}
              />
              <p className="mt-1 text-[12px] text-muted-foreground">
                {background ? "Höchstens 50 Zeichen Zusatz zum Hintergrund." : "Deutsch erlaubt, zählt voll ins Zeichenbudget."}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button type="button" size="sm" variant="secondary" disabled={busy || !base[0]} onClick={() => build()}>Prompt bauen</Button>
              {!background && (<>
                <Button type="button" size="sm" variant="outline" disabled={busy} onClick={roll}><Dices /> Würfeln</Button>
                <Button type="button" size="sm" variant="outline" disabled={busy} onClick={savePreset}><Save /> Als Preset speichern</Button>
              </>)}
            </div>

            <ScenePromptFields
              promptEn={promptEn}
              promptDe={promptDe}
              onChangeEn={setPromptEn}
              limit={limit}
              compact={state.compact}
              onCompact={(compact) => setState((current) => ({ ...current, compact }))}
              locked={!background && !scene}
            />

            <SceneSlots slots={slotChips} />

            {(cost != null || credits != null || trimmed.length > 0 || dropped.length > 0) && (
              <p className="text-[13px] text-muted-foreground">
                {credits != null && `Geschätzt: ≈ ${credits} Credits`}
                {cost != null && ` (${cost.toFixed(2)} $)`}
                {creditsAttempts != null && ` · Risikoszene, 3 Anläufe ≈ ${creditsAttempts} Credits`}
                {trimmed.length > 0 && ` · Gestrichen: ${trimmed.join(", ")}`}
                {dropped.length > 0 && ` · Verdrängte Bildrollen: ${dropped.join(", ")}`}
              </p>
            )}
            <p className="text-[13px] text-muted-foreground">
              Läufe in dieser Sitzung: {runs}{spent ? ` · ≈ ${spent} Credits` : ""}{balance?.available ? ` · Guthaben ${balance.credits}` : ""}
            </p>

            {warnings.length > 0 && (
              <div className="rounded-xl border border-amber-500/40 bg-amber-500/5 p-3 text-[13px]">
                {warnings.map((warning) => <p key={warning}>{warning}</p>)}
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-3 text-sm">
                <p className="font-medium">{errorText(error)}</p>
                {error.status && !error.error ? <p className="mt-1 text-[13px] text-muted-foreground">Status {error.status}</p> : null}
                {error.creditsRefunded === false && <p className="mt-1 text-[13px]">Hinweis: Dieser Lauf wurde trotz Fehler berechnet.</p>}
                {error.autoTrim && <Button type="button" size="sm" variant="outline" className="mt-2 mr-2" disabled={busy} onClick={autoTrim}>Automatisch kürzen</Button>}
                {retryable(error) && <Button type="button" size="sm" variant="outline" className="mt-2" disabled={busy} onClick={send}>Wiederholen</Button>}
              </div>
            )}

            {!background && presets.length > 0 && (
              <div>
                <p className="mb-1.5 text-[13px] text-muted-foreground">Presets</p>
                <div className="flex flex-wrap gap-1.5">
                  {presets.map((preset) => (
                    <button key={preset.id} type="button" onClick={() => loadPreset(preset)} className="rounded-full border px-3 py-1.5 text-[13px] hover:border-primary">
                      {preset.name} · {preset.usage_count ?? 0}×
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="sticky bottom-0 border-t bg-background py-3">
            <Button type="button" className="h-12 w-full gap-2 text-base md:h-11 md:text-[15px]" disabled={busy || !base[0] || (!background && !scene) || promptEn.length > hardChars || (background && !envAsset[0]) || plan.blocked || (balance?.available && credits != null && balance.credits < credits)} onClick={send}>
              {busy ? <Loader2 className="animate-spin" /> : <Send />}
              {busy ? "Läuft …" : !base[0] ? "Basisbild fehlt" : confirming ? "Wirklich noch einen Lauf senden?" : promptEn.length > hardChars ? "Prompt zu lang" : "Senden"}
            </Button>          </div>
        </section>

        <section className="min-h-0 px-4 pb-8 pt-4 md:px-5 lg:overflow-y-auto lg:pt-6">
          {background ? (
            <BackgroundResult result={result} busy={busy} fails={bgFails} onRetryShorter={retryShorter} onUseAsBase={useAsBase} />
          ) : (
            <SceneResult result={result} busy={busy} onFace={faceRedraw} onFluid={fluidPass} canFluid={canFluid} onUseAsBase={useAsBase} onFix={fixPass} locked={hardFail} staleRefs={refsChanged} />
          )}
          {!background && repeatHint.length > 0 && (
            <p className="mt-3 rounded-xl border border-destructive/40 bg-destructive/5 p-3 text-[13px]">
              {repeatHint.join(", ")} ist zweimal hintereinander gescheitert. Prompt oder Modell passt für diese Szene nicht.
            </p>
          )}
        </section>
      </div>

      {picking && (
        <AssetPickDialog
          title={picking === "her" ? "Referenz Sie" : picking === "him" ? "Referenz Du" : picking === "himFace" ? "Referenz Du (Gesicht)" : "Aus Bibliothek"}
          only={["her", "him", "himFace"].includes(picking) ? ["upload", "result"] : undefined}
          kind={picking === "env" ? "environment" : picking === "toy" ? "toy" : undefined}
          onClose={() => setPicking(null)}
          onPick={takeAsset}
        />
      )}
    </div>
  );
}