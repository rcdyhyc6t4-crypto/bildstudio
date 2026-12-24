import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Dices, Loader2, Save, Send, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import AssetPickDialog from "@/components/scene/AssetPickDialog";
import AssetSlot from "@/components/scene/AssetSlot";
import ChoiceChips from "@/components/scene/ChoiceChips";
import ScenePromptFields from "@/components/scene/ScenePromptFields";
import SceneResult from "@/components/scene/SceneResult";
import OptionSelect from "@/components/studio/OptionSelect";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { assetForEditor, uploadAsset } from "@/lib/assets";
import { headMask, imageSize } from "@/lib/editorUtils";
import { camerasFor } from "@/lib/sceneAssembler";
import { CAMERAS, ENVIRONMENTS, HOLDERS, TOYS } from "@/lib/sceneCatalog";
import { loadSceneState, saveSceneState } from "@/lib/sceneState";
import { checkFace, editImage, getBalance, prepareScene, runScene, writeEditPrompt } from "@/lib/server-fns";
import { VENICE_EDIT_MODEL_OPTIONS } from "@/lib/tools";

export const Route = createFileRoute("/_authed/szene")({
  head: () => ({ meta: [{ title: "Szenen-Generator – Bildstudio" }] }),
  component: ScenePage,
});

const RESOLUTIONS = [["1K", "1K (Standard)"], ["2K", "2K"], ["4K", "4K"]];
const DEFAULTS = { sceneId: "", cameraId: "", envId: "env_bed", toyId: "", holderId: "she", resolution: "1K", extras: "" };

const errorText = (error) => {
  if (error.status === 402) return "Dein Venice-Guthaben ist leer. Bitte im Venice-Dashboard aufladen.";
  if (error.status === 429) return "Gerade zu viele Anfragen. Bitte kurz warten und nochmal versuchen.";
  if (error.status === 413) return "Zu viele Referenzen. Bitte Umfeld, Spielzeug oder Pose weglassen.";
  return error.error;
};

function ScenePage() {
  const [state, setState] = useState(() => ({ ...DEFAULTS, ...loadSceneState() }));
  const [base, setBase] = useState([]);
  const [envAsset, setEnvAsset] = useState([]);
  const [toyAsset, setToyAsset] = useState([]);
  const [poseAsset, setPoseAsset] = useState([]);
  const [identity, setIdentity] = useState([]);
  const [model, setModel] = useState("");
  const [promptEn, setPromptEn] = useState("");
  const [promptDe, setPromptDe] = useState("");
  const [aspect, setAspect] = useState("9:16");
  const [cost, setCost] = useState(null);
  const [dropped, setDropped] = useState([]);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [runs, setRuns] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const [picking, setPicking] = useState(null);
  const queryClient = useQueryClient();

  const { data: sceneData } = useQuery({ queryKey: ["scenes"], queryFn: () => base44.entities.Scene.list({ sort: "sort", limit: 100 }) });
  const scenes = sceneData?.items ?? [];
  const scene = scenes.find((entry) => entry.id === state.sceneId) ?? null;

  const { data: identityData } = useQuery({ queryKey: ["identity-sets"], queryFn: () => base44.entities.IdentitySet.list({ limit: 20 }) });
  const defaultSet = (identityData?.items ?? []).find((set) => set.is_default) ?? (identityData?.items ?? [])[0] ?? null;

  const { data: presetData } = useQuery({ queryKey: ["scene-presets"], queryFn: () => base44.entities.ScenePreset.list({ sort: "-created_date", limit: 30 }) });
  const presets = presetData?.items ?? [];
  const { data: balance } = useQuery({ queryKey: ["balance"], queryFn: () => getBalance() });

  useEffect(() => { saveSceneState(state); }, [state]);

  useEffect(() => {
    const id = defaultSet?.asset_ids?.[0];
    if (!id || identity[0]?.id === id) return;
    let active = true;
    base44.entities.ImageAsset.get(id).then(assetForEditor).then((source) => active && setIdentity([source])).catch(() => {});
    return () => { active = false; };
  }, [defaultSet?.id, identity[0]?.id]);

  useEffect(() => {
    if (scene || !scenes.length) return;
    const first = scenes[0];
    setState((current) => ({ ...current, sceneId: first.id, cameraId: camerasFor(first)[0] ?? "", envId: first.default_env ?? "env_bed" }));
  }, [scenes, scene]);

  const cameras = camerasFor(scene).map((id) => CAMERAS.find((entry) => entry.id === id)).filter(Boolean);
  const toyOptions = scene?.toy_allowed ? TOYS : [];
  const holderOptions = state.toyId ? HOLDERS : [];

  const pickScene = (id) => {
    const next = scenes.find((entry) => entry.id === id);
    const allowed = camerasFor(next);
    setState((current) => ({
      ...current,
      sceneId: id,
      cameraId: allowed.includes(current.cameraId) ? current.cameraId : allowed[0] ?? "",
      envId: next?.default_env ?? current.envId,
      toyId: next?.toy_allowed ? current.toyId : "",
    }));
  };

  const roll = () => {
    if (!scenes.length) return;
    const next = scenes[Math.floor(Math.random() * scenes.length)];
    const allowed = camerasFor(next);
    setState((current) => ({
      ...current,
      sceneId: next.id,
      cameraId: allowed[Math.floor(Math.random() * allowed.length)] ?? "",
      envId: ENVIRONMENTS[Math.floor(Math.random() * ENVIRONMENTS.length)].id,
      toyId: next.toy_allowed ? TOYS[Math.floor(Math.random() * TOYS.length)].id : "",
      holderId: next.toy_allowed ? HOLDERS[Math.floor(Math.random() * 2)].id : "she",
    }));
  };

  const ids = {
    baseAssetId: base[0]?.id ?? "",
    identityAssetId: identity[0]?.id ?? null,
    envAssetId: envAsset[0]?.id ?? null,
    toyAssetId: toyAsset[0]?.id ?? null,
    poseAssetId: poseAsset[0]?.id ?? null,
  };

  const build = async () => {
    if (!scene) return toast.error("Bitte erst eine Szene wählen.");
    setBusy(true);
    setError(null);
    try {
      const built = await prepareScene({
        data: {
          model: model || VENICE_EDIT_MODEL_OPTIONS[0][0],
          sceneId: scene.id, cameraId: state.cameraId, envId: state.envId,
          toyId: state.toyId || null, holderId: state.holderId || null, extras: state.extras, ...ids,
        },
      });
      if (built.error) return setError(built);
      setPromptEn(built.prompt_en);
      setPromptDe(built.prompt_de);
      setAspect(built.aspect_ratio);
      setCost(built.cost_estimate);
      setDropped(built.dropped_roles ?? []);
    } catch {
      setError({ status: 0, error: "Prompt bauen hat nicht geklappt." });
    } finally {
      setBusy(false);
    }
  };

  const send = async () => {
    if (!base[0]) return toast.error("Bitte erst ein Basisbild wählen.");
    if (!model) return toast.error("Bitte erst ein Modell wählen.");
    if (!promptEn.trim()) return toast.error("Bitte erst den Prompt bauen.");
    if (runs >= 5 && !confirming) {
      setConfirming(true);
      return;
    }
    setConfirming(false);
    setBusy(true);
    setError(null);
    const payload = { model, prompt: promptEn.trim(), aspect, resolution: state.resolution, ...ids };
    try {
      let response = await runScene({ data: payload });
      if (response.status === 422 && response.retryable) {
        await new Promise((resolve) => setTimeout(resolve, 5000));
        response = await runScene({ data: payload });
      }
      if (response.error) return setError(response);
      setDropped(response.dropped_roles ?? []);

      const { width, height } = await imageSize(response.image);
      const asset = await uploadAsset({
        dataUrl: response.image, width, height, kind: "result",
        extra: { prompt: payload.prompt, model, resolution: state.resolution, scene_id: scene?.id, reference_ids: [base[0]?.id, identity[0]?.id].filter(Boolean) },
      });
      setRuns((value) => value + 1);
      setResult({ image: response.image, assetId: asset.id, width, height });
      queryClient.invalidateQueries({ queryKey: ["assets"] });

      if (identity[0]?.id) {
        const verdict = await checkFace({ data: { resultAssetId: asset.id, identityAssetId: identity[0].id } }).catch(() => null);
        if (verdict && !verdict.error) {
          await base44.entities.ImageAsset.update(asset.id, { verdict: verdict.verdict }).catch(() => {});
          setResult((current) => (current ? { ...current, verdict: verdict.verdict, score: verdict.score } : current));
        }
      }
    } catch {
      setError({ status: 0, error: "Der Lauf hat nicht geklappt. Bitte nochmal versuchen.", retryable: true });
    } finally {
      setBusy(false);
    }
  };

  const faceRedraw = async () => {
    if (!result || busy || !identity[0]) return;
    setBusy(true);
    setError(null);
    try {
      const response = await editImage({
        data: {
          model: "firered-image-edit",
          prompt: "face identical to reference, keep the phone photo look, do not change hair",
          base: result.image,
          mask: headMask(result.width, result.height),
          references: [identity[0].dataUrl],
          aspect: "auto",
          resolution: "1K",
        },
      });
      if (response.error) return setError(response);
      const { width, height } = await imageSize(response.image);
      const asset = await uploadAsset({ dataUrl: response.image, width, height, kind: "result", extra: { prompt: "face redraw", model: "firered-image-edit", resolution: "1K" } });
      setResult({ image: response.image, assetId: asset.id, width, height });
      queryClient.invalidateQueries({ queryKey: ["assets"] });
      const verdict = await checkFace({ data: { resultAssetId: asset.id, identityAssetId: identity[0].id } }).catch(() => null);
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

  const savePreset = async () => {
    if (!scene) return toast.error("Bitte erst eine Szene wählen.");
    const camera = CAMERAS.find((entry) => entry.id === state.cameraId);
    try {
      await base44.entities.ScenePreset.create({
        name: `${scene.label_de}${camera ? ` · ${camera.label}` : ""}`,
        scene_id: scene.id, toy_id: state.toyId || "", toy_holder: state.holderId || "",
        env_id: state.envId, env_asset_id: envAsset[0]?.id ?? "", camera_id: state.cameraId,
        model: model || "", resolution: state.resolution, extras: state.extras, usage_count: 0,
      });
      queryClient.invalidateQueries({ queryKey: ["scene-presets"] });
      toast.success("Preset gespeichert.");
    } catch {
      toast.error("Preset speichern hat nicht geklappt.");
    }
  };

  const loadPreset = async (preset) => {
    setState((current) => ({
      ...current,
      sceneId: preset.scene_id ?? current.sceneId,
      cameraId: preset.camera_id ?? current.cameraId,
      envId: preset.env_id ?? current.envId,
      toyId: preset.toy_id ?? "",
      holderId: preset.toy_holder || "she",
      resolution: preset.resolution || "1K",
      extras: preset.extras ?? "",
    }));
    if (preset.model) setModel(preset.model);
    if (preset.env_asset_id) {
      const asset = await base44.entities.ImageAsset.get(preset.env_asset_id).catch(() => null);
      if (asset) setEnvAsset([await assetForEditor(asset)]);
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
        data: { targetModel: model || VENICE_EDIT_MODEL_OPTIONS[0][0], text: state.extras, assetId: base[0].id, mode: "extras" },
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

  const ensureIdentitySet = async (next) => {
    const id = next[0]?.id;
    if (!id || defaultSet) return;
    try {
      await base44.entities.IdentitySet.create({ name: "Standard", asset_ids: [id], is_default: true });
      queryClient.invalidateQueries({ queryKey: ["identity-sets"] });
    } catch {
      // the picture still works for this session
    }
  };

  const takeAsset = async (record) => {
    const source = await assetForEditor(record);
    if (picking === "base") setBase([source]);
    if (picking === "env") setEnvAsset([source]);
    if (picking === "toy") setToyAsset([source]);
    if (picking === "pose") setPoseAsset([source]);
    if (picking === "identity") setIdentity([source]);
    setPicking(null);
  };

  return (
    <div className="flex flex-col md:h-full md:overflow-y-auto lg:overflow-hidden">
      <div className="flex h-16 shrink-0 items-center gap-3 px-4 md:px-5">
        <h1 className="text-xl md:text-2xl">Szenen-Generator</h1>
        {balance?.available && balance.balance < 200 && (
          <span className="rounded-full bg-destructive/10 px-3 py-1 text-[13px] text-destructive">Nur noch {balance.balance} Credits</span>
        )}
      </div>

      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(340px,2fr)_3fr] lg:divide-x">
        <section className="flex min-h-0 flex-col px-4 md:px-5 lg:overflow-y-auto">
          <div className="flex-1 space-y-4 pb-4">
            <AssetSlot label="Basisbild (Pflicht)" value={base} onChange={setBase} onPick={() => setPicking("base")} />
            <AssetSlot label="Identität (Referenz)" value={identity} onChange={(next) => { setIdentity(next); ensureIdentitySet(next); }} onPick={() => setPicking("identity")} hint="Kommt automatisch aus dem Standard-IdentitySet." />

            <ChoiceChips label="Szene" value={state.sceneId} onChange={pickScene} options={scenes.map((entry) => ({ id: entry.id, label: entry.label_de }))} empty="Szenen werden geladen …" />
            <ChoiceChips label="Perspektive" value={state.cameraId} onChange={(cameraId) => setState((current) => ({ ...current, cameraId }))} options={cameras} />
            <ChoiceChips label="Umfeld" value={state.envId} onChange={(envId) => setState((current) => ({ ...current, envId }))} options={ENVIRONMENTS.map((entry) => ({ id: entry.id, label: entry.label }))} />
            <AssetSlot label="Umfeldbild (optional)" value={envAsset} onChange={setEnvAsset} onPick={() => setPicking("env")} />
            <ChoiceChips label="Spielzeug" value={state.toyId} onChange={(toyId) => setState((current) => ({ ...current, toyId }))} options={toyOptions.map((entry) => ({ id: entry.id, label: entry.label }))} empty="Diese Szene nutzt kein Spielzeug." />
            <AssetSlot label="Spielzeugbild (optional)" value={toyAsset} onChange={setToyAsset} onPick={() => setPicking("toy")} />
            <ChoiceChips label="Halter" value={state.holderId} onChange={(holderId) => setState((current) => ({ ...current, holderId }))} options={holderOptions} empty="Erst ein Spielzeug wählen." />
            <AssetSlot label="Posereferenz (optional)" value={poseAsset} onChange={setPoseAsset} onPick={() => setPicking("pose")} />

            <div className="grid grid-cols-2 gap-2 md:gap-3">
              <OptionSelect label="Modell (Pflicht)" value={model} onChange={setModel} options={[["", "Bitte wählen"], ...VENICE_EDIT_MODEL_OPTIONS]} />
              <OptionSelect label="Auflösung" value={state.resolution} onChange={(resolution) => setState((current) => ({ ...current, resolution }))} options={RESOLUTIONS} />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label htmlFor="scene-extras" className="text-[13px] text-muted-foreground">Extras</label>
                <Button type="button" size="sm" variant="ghost" disabled={busy} onClick={writeExtras}><Wand2 /> Vorschlag</Button>
              </div>
              <Textarea
                id="scene-extras"
                value={state.extras}
                onChange={(event) => setState((current) => ({ ...current, extras: event.target.value }))}
                className="min-h-20 text-base md:text-sm"
                placeholder="Zusätze, werden vor dem Handy-Block angehängt."
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <Button type="button" size="sm" variant="secondary" disabled={busy} onClick={build}>Prompt bauen</Button>
              <Button type="button" size="sm" variant="outline" disabled={busy} onClick={roll}><Dices /> Würfeln</Button>
              <Button type="button" size="sm" variant="outline" disabled={busy} onClick={savePreset}><Save /> Als Preset speichern</Button>
            </div>

            <ScenePromptFields promptEn={promptEn} promptDe={promptDe} onChangeEn={setPromptEn} />

            {(cost != null || dropped.length > 0) && (
              <p className="text-[13px] text-muted-foreground">
                {cost != null && `Geschätzte Kosten: ${cost.toFixed(2)} $`}
                {dropped.length > 0 && ` · Verdrängt: ${dropped.join(", ")}`}
              </p>
            )}
            <p className="text-[13px] text-muted-foreground">Läufe in dieser Sitzung: {runs}{balance?.available ? ` · Guthaben ${balance.balance}` : balance?.reason ? ` · ${balance.reason}` : ""}</p>

            {error && (
              <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-3 text-sm">
                <p className="font-medium">{errorText(error)}</p>
                {error.status ? <p className="mt-1 text-[13px] text-muted-foreground">Status {error.status}</p> : null}
                {error.creditsRefunded === false && <p className="mt-1 text-[13px]">Hinweis: Dieser Lauf wurde trotz Fehler berechnet.</p>}
                {error.retryable && <Button type="button" size="sm" variant="outline" className="mt-2" disabled={busy} onClick={send}>Wiederholen</Button>}
              </div>
            )}

            {presets.length > 0 && (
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
            <Button type="button" className="h-12 w-full gap-2 text-base md:h-11 md:text-[15px]" disabled={busy} onClick={send}>
              {busy ? <Loader2 className="animate-spin" /> : <Send />}
              {busy ? "Läuft …" : confirming ? "Wirklich noch einen Lauf senden?" : "Senden"}
            </Button>
          </div>
        </section>

        <section className="min-h-0 px-4 pb-8 pt-4 md:px-5 lg:overflow-y-auto lg:pt-6">
          <SceneResult result={result} busy={busy} onFace={faceRedraw} />
        </section>
      </div>

      {picking && <AssetPickDialog onClose={() => setPicking(null)} onPick={takeAsset} />}
    </div>
  );
}