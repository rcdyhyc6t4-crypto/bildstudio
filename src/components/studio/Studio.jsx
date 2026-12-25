import { useRef, useState } from "react";
import { Images } from "lucide-react";
import GenerateBar from "@/components/studio/GenerateBar";
import ImageGrid from "@/components/studio/ImageGrid";
import InfoButton from "@/components/studio/InfoButton";
import KeyNotice from "@/components/studio/KeyNotice";
import OptionSelect from "@/components/studio/OptionSelect";
import PromptField from "@/components/studio/PromptField";
import SourcePicker from "@/components/studio/SourcePicker";
import {
  DEFAULT_EDIT_MODEL, estimateCostSimple, GENERATION_RESOLUTIONS, MAX_SOURCES, nearestRatio, PROVIDERS, RATIO_LABELS, RATIOS, STYLES,
  TOOLS, VENICE_EDIT_MODEL_OPTIONS, VENICE_MODEL_OPTIONS, withStyle,
} from "@/lib/tools";
import { useGenerate } from "@/lib/useGenerate";

const COUNTS = ["1", "2", "3", "4"].map((n) => [n, n]);

export default function Studio({ toolId, initialSources = [] }) {
  const tool = TOOLS[toolId];
  const [text, setText] = useState("");
  const [sources, setSources] = useState(initialSources);
  const [background, setBackground] = useState([]);
  const [aspect, setAspect] = useState(tool.needsImage ? "original" : "1:1");
  const [resolution, setResolution] = useState("1.5K");
  const [count, setCount] = useState("1");
  const [provider, setProvider] = useState("openrouter");
  const [model, setModel] = useState("seedream-v5-5");
  const [editModel, setEditModel] = useState(DEFAULT_EDIT_MODEL);
  const [style, setStyle] = useState("none");
  const { pending, generate } = useGenerate();
  const resultsRef = useRef(null);

  const hasBackground = toolId === "background" && background.length > 0;
  const hint = (tool.needsImage && !sources.length && "Erst ein Bild auswählen") || (tool.promptLabel && !text.trim() && !hasBackground && "Erst Text eingeben") || "";
  const ratios = [...(tool.needsImage ? [["original", "Wie Original"]] : []), ...RATIOS.map((ratio) => [ratio, RATIO_LABELS[ratio] ?? ratio])];
  // Tools that start from a photo use Venice's edit models, "Bild erstellen" its generation models.
  const editMode = tool.needsImage && !tool.transparent;

  // A picked background image replaces the typed description.
  const buildText = () => {
    if (hasBackground) {
      const extra = text.trim() ? ` ${text.trim()}` : "";
      return `Replace only the background with the background of the second reference image.${extra} Match light and shadows to the subject. Do not change the subject.`;
    }
    return tool.build(text.trim());
  };

  const start = () => {
    generate({
      prompt: withStyle(buildText(), tool.style ? style : "none"),
      note: text.trim() || tool.title, tool: toolId, resolution, provider, model, editModel,
      aspect: aspect === "original" ? nearestRatio(sources[0].width, sources[0].height) : aspect,
      transparent: Boolean(tool.transparent),
      sources: [...sources, ...background].map(({ imageId, dataUrl }) => (imageId ? { imageId } : { dataUrl })),
    }, Number(count));
    if (window.matchMedia("(max-width: 1023px)").matches) resultsRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const picker = <SourcePicker label={tool.needsImage ? "Dein Bild" : "Vorlagen (freiwillig)"} max={tool.single ? 1 : MAX_SOURCES} sources={sources} onChange={setSources} />;
  return (
    <div className="flex flex-col md:h-full md:overflow-y-auto lg:overflow-hidden">
      <div className="flex h-16 shrink-0 items-center gap-1 px-4 md:px-5"><h1 className="text-xl md:text-2xl">{tool.title}</h1><InfoButton text={tool.info} /></div>
      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(340px,2fr)_3fr] lg:divide-x">
        <section className="flex min-h-0 flex-col px-4 md:px-5 lg:overflow-y-auto">
          <div className="flex-1 space-y-4 pb-4">
            <KeyNotice provider={provider} />
            {tool.needsImage && picker}
            {toolId === "background" && (
              <SourcePicker
                label="Hintergrund aus der Bibliothek (optional)"
                max={1}
                sources={background}
                onChange={setBackground}
                libraryKind="environment"
              />
            )}
            {tool.promptLabel && <PromptField tool={tool} toolId={toolId} value={text} onChange={setText} />}
            <div className={provider === "venice" ? "grid grid-cols-2 gap-2 md:gap-3" : ""}>
              <OptionSelect label="Anbieter" value={provider} onChange={setProvider} options={PROVIDERS} />
              {provider === "venice" && editMode && <OptionSelect label="Modell" value={editModel} onChange={setEditModel} options={VENICE_EDIT_MODEL_OPTIONS} />}
              {provider === "venice" && !editMode && !tool.needsImage && <OptionSelect label="Modell" value={model} onChange={setModel} options={VENICE_MODEL_OPTIONS} />}
            </div>
            <div className="grid grid-cols-3 gap-2 md:gap-3">
              <OptionSelect label="Qualität" value={resolution} onChange={setResolution} options={Object.entries(GENERATION_RESOLUTIONS)} />
              <OptionSelect label="Format" value={aspect} onChange={setAspect} options={ratios} />
              <OptionSelect label="Anzahl" value={count} onChange={setCount} options={COUNTS} />
            </div>
            {tool.style && <OptionSelect label="Stil" value={style} onChange={setStyle} options={STYLES} />}
            {!tool.needsImage && picker}
          </div>
          <GenerateBar hint={hint} price={estimateCostSimple({ provider, model, resolution, sources: sources.length, count: Number(count) })} onClick={start} />
        </section>
        <section ref={resultsRef} className="min-h-0 scroll-mt-14 px-4 pb-8 pt-4 md:px-5 lg:overflow-y-auto lg:pt-0">
          <h2 className="mb-4 inline-flex items-center gap-2 rounded-full bg-secondary px-4 py-2 text-sm text-primary"><Images className="h-4 w-4" /> Meine Ergebnisse</h2>
          <ImageGrid pending={pending} />
        </section>
      </div>
    </div>
  );
}