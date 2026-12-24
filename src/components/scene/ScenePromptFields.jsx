import { Textarea } from "@/components/ui/textarea";

export default function ScenePromptFields({ promptEn, promptDe, onChangeEn }) {
  return (
    <div className="space-y-3">
      <div>
        <label htmlFor="scene-prompt" className="mb-1.5 block text-[13px] text-muted-foreground">Prompt (englisch, editierbar)</label>
        <Textarea
          id="scene-prompt"
          value={promptEn}
          onChange={(event) => onChangeEn(event.target.value)}
          className="min-h-40 text-base md:text-sm"
          placeholder="Erst Szene und Optionen wählen, dann Prompt bauen."
        />
      </div>
      <div>
        <label htmlFor="scene-prompt-de" className="mb-1.5 block text-[13px] text-muted-foreground">Kurzfassung (wird nicht gesendet)</label>
        <Textarea id="scene-prompt-de" value={promptDe} readOnly className="min-h-24 bg-secondary/40 text-[13px] md:text-sm" />
      </div>
    </div>
  );
}