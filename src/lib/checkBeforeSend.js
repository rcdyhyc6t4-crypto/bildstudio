import { checkPrompts } from "@/lib/server-fns";

// Vor dem Absenden: der fertige Prompt geht durch die Prüfung und wird ersetzt.
// Ist der geprüfte Text länger als erlaubt, bleibt der gebaute Prompt stehen.
export async function checkBeforeSend({ model, prompt, aspect = "auto", maxChars = 0 }) {
  const checked = await checkPrompts({ data: { model, aspect, prompts: [prompt] } }).catch(() => null);
  const hit = checked?.items?.[0];
  if (!hit?.prompt) {
    return { prompt, problems: ["Die Prüfung hat nicht geantwortet. Der Prompt ging ungeprüft raus."] };
  }
  if (maxChars && hit.prompt.length > maxChars) {
    return {
      prompt,
      problems: [...(hit.problems ?? []), "Die Prüfung hätte den Prompt verlängert: er ging in der gebauten Fassung raus."],
    };
  }
  return { prompt: hit.prompt, problems: hit.problems ?? [] };
}