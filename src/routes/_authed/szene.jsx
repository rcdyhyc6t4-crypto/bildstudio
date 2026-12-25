import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import ActDetails from "@/components/scene/ActDetails";
import AssetPickDialog from "@/components/scene/AssetPickDialog";
import AssetSlot from "@/components/scene/AssetSlot";
import ExtrasPanel from "@/components/scene/ExtrasPanel";
import IdentityFeatures from "@/components/scene/IdentityFeatures";
import IdentityNameField from "@/components/scene/IdentityNameField";
import ReferenceRows from "@/components/scene/ReferenceRows";
import ScenePicker from "@/components/scene/ScenePicker";
import PromptImages from "@/components/scene/PromptImages";
import PromptStudio from "@/components/scene/PromptStudio";
import ScenePromptFields from "@/components/scene/ScenePromptFields";
import BackgroundResult from "@/components/scene/BackgroundResult";
import SceneResult from "@/components/scene/SceneResult";
import SceneSelection from "@/components/scene/SceneSelection";
import OptionSelect from "@/components/studio/OptionSelect";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { assetForEditor, uploadAsset } from "@/lib/assets";
import { checkBeforeSend } from "@/lib/checkBeforeSend";
import { fluidMask, headMask, imageSize, protectHeadMask } from "@/lib/editorUtils";
import { AMOUNTS, BLOCKS, CAMERAS, DETAIL_CAMERAS, ENVIRONMENTS, IDENTITY_MARKER, LIGHTS, SOURCES, TOYS, himFrame, penContactOf, withSlug } from "@/lib/sceneCatalog";
import { markPending } from "@/lib/pendingPrompt";
import { physicsCheck } from "@/lib/physicsRules";
import { cameraPool, computeAvailability, referencePlan, repeatedFindings, resolveSelection, sceneAssertions } from "@/lib/rules";
import { loadSceneState, saveSceneState } from "@/lib/sceneState";
import { loadRecentRefs, rememberRef } from "@/lib/sceneRefs";
import {
  analyzeImageAsset, checkAnatomy, checkBackgroundMode, checkBody, checkFace, editImage, getBalance,
  prepareBackground, prepareScene, runBackground, runScene, writeEditPrompt,
} from "@/lib/server-fns";
import {
  MODE_TITLES, countFail, cutOutMask, errorText, readBaseId, readFails, retryable, sleep, thrownError, writeBaseId,
} from "@/lib/scenePageUtils";
import { DEFAULT_EDIT_MODEL, RESOLUTION_TIERS, VENICE_EDIT_MODEL_OPTIONS } from "@/lib/tools";

// Eigener Prompt: true = der Text geht unverändert raus, ohne Prüfung und ohne Zusätze.
const RAW_PROMPT = true;

export const Route = createFileRoute("/_authed/szene")({
  head: () => ({ meta: [{ title: "Bildgenerierung – Bildstudio" }] }),
  component: ScenePage,
});

// W1: jeder Abschnitt der Navigation setzt seinen Modus über die Route.
function ScenePage() {
  return <SceneStudio mode="mode_scene" />;
}

const RESOLVED_KEYS = ["sceneId", "source", "cameraId", "envId", "lightId", "toyId", "holderId", "penState", "toyState", "amount", "outfit", "hisHeadMode", "hisPose", "himPose", "feet", "squirt"];
// Bei 0 anfangen: nichts ist voreingestellt, nur die Referenzbilder kommen mit.
const DEFAULTS = {
  sceneId: "", source: "", cameraId: "", envId: "", lightId: "", toyId: "", holderId: "",
  penState: "", toyState: "", amount: "", squirt: "off", resolution: "1K", extras: "",
  outfit: "", outfitColor: "black", sourceClothed: false, hisHeadMode: "", hisPose: "", himPose: "", feet: "", compact: false,
  faceProtect: true, mode: "mode_scene",
};

// Masken, Speicher und Fehlertexte liegen in scenePageUtils.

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
  // Das beste Modell ist vorausgewählt und steht oben in der Liste.
  const [model, setModel] = useState(DEFAULT_EDIT_MODEL);
  const [promptEn, setPromptEn] = useState("");
  const [promptDe, setPromptDe] = useState("");
  // Negativ-Prompt: steht getrennt und wird beim Senden angehängt.
  const [negative, setNegative] = useState("");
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
  // Selbst generieren oder aus einem gespeicherten Prompt erstellen.
  const [flow, setFlow] = useState("self");
  // Bilder, die nicht mitgehen sollen: alles andere reist mit.
  const [excluded, setExcluded] = useState([]);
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
  // Ein neu erstellter Satz gilt, sobald er als Standard markiert ist.
  const himSets = (identityData?.items ?? []).filter((set) => set.kind === "him");
  const himSet = himSets.find((set) => set.is_default) ?? himSets[0] ?? null;
  // Ein Gesichtsbild allein genügt, um dich erkennbar zu machen.
  const hasHimSet = Boolean(himRef || himFaceRef);
  // Namen der gespeicherten Sets: darüber werden die Referenzen eingesetzt.
  const herNames = herSets.map((set) => set.name).filter(Boolean);
  const himNames = himSets.map((set) => set.name).filter(Boolean);
  const [herName, setHerName] = useState("");
  const [himName, setHimName] = useState("");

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

  // Die verankerten Referenzen werden einmal beim Öffnen geladen. Danach gehört
  // die Auswahl dem Nutzer: wer etwas entfernt, bekommt es nicht zurück.
  const refsLoaded = useRef(false);
  useEffect(() => {
    if (refsLoaded.current) return;
    const herIds = (defaultSet?.asset_ids ?? []).filter(Boolean).slice(0, 3);
    const himIds = (himSet?.asset_ids ?? []).slice(0, 2);
    if (!herIds.length && !himIds.some(Boolean)) return;
    refsLoaded.current = true;
    let active = true;
    Promise.all([
      Promise.all(herIds.map((id) => base44.entities.ImageAsset.get(id).catch(() => null))),
      ...himIds.map((id) => (id ? base44.entities.ImageAsset.get(id).catch(() => null) : null)),
    ]).then(([her, first, face]) => {
      if (!active) return;
      if (her?.length) setHerRefs(her.filter(Boolean));
      if (first) setHimRef(first);
      if (face) setHimFaceRef(face);
    });
    return () => { active = false; };
  }, [defaultSet?.id, himSet?.id]);

  // Der Name des aktiven Sets steht im Feld, sobald es geladen ist.
  useEffect(() => {
    if (defaultSet?.name) setHerName((current) => current || defaultSet.name);
  }, [defaultSet?.id, defaultSet?.name]);
  useEffect(() => {
    if (himSet?.name) setHimName((current) => current || himSet.name);
  }, [himSet?.id, himSet?.name]);

  // Ihre Auswahl bleibt verankert: zwei Bilder sind Pflicht, sie sollen nicht neu gewählt werden.
  const herAnchored = useRef("");
  useEffect(() => {
    if (!herRefs.length) return;
    const signature = herRefs.map((asset) => asset.id).join(",");
    if (herAnchored.current === signature) return;
    herAnchored.current = signature;
    anchorHerRefs(herRefs);
  }, [herRefs, defaultSet?.id]);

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
    // Was abgewählt ist, reist nicht mit und kostet nichts.
    identityAssetIds: herRefs.filter((asset) => !excluded.includes(asset.id)).map((asset) => asset.id),
    envAssetId: excluded.includes("env") ? null : envAsset[0]?.id ?? null,
    toyAssetId: excluded.includes("toy") ? null : toyAsset[0]?.id ?? null,
    poseAssetId: excluded.includes("pose") ? null : poseAsset[0]?.id ?? null,
  };
  const selection = {
    sceneId: state.sceneId, source: state.source, cameraId: state.cameraId, envId: state.envId, lightId: state.lightId,
    toyId: state.toyId || null, holderId: state.holderId || null, penState: state.penState || null,
    toyState: state.toyState || null, amount: state.amount || null, squirt: state.squirt || "off",
    outfit: state.outfit,
