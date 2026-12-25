// Prüft einen eingefügten Prompt gegen die Vorgaben des Studios und gibt ihn korrigiert zurück.

const rules = (limit, format) => `Du prüfst Bild-Prompts für ein privates Bildstudio. Antworte ausschließlich im vorgegebenen JSON.

Feste Vorgaben (müssen im Prompt stehen, fehlendes ergänzen):
- Identität: "SAME WOMAN as in all reference images", identisches Gesicht, identische Haare und Körper, nicht verschönern.
- Anatomie: korrekt und vollständig, ein Kopf, zwei Arme, zwei Beine, fünf Finger je Hand, keine erfundenen oder doppelten Gliedmaßen.
- Schamhaar: komplett rasiert und glatt.
- Look: amateur photo, natural light, sharp focus, photorealistic, no text, no watermark.
- Negativ: no extra limbs, no deformed hands, no text, no watermark, no additional people.

Diese Angaben dürfen NICHT im Prompt-Text bleiben, sie sind Einstellungen:
- Seitenverhältnis (9:16, 3:4, 1:1, 16:9 …), Auflösung (1K, 2K, 4K, 1080p), Modellnamen (Seedream, Flux, Venice, Nano Banana, Qwen, FireRed), Dateinamen, "Prompt:", Anführungszeichen, Markdown.

Aufgaben:
1. Widersprüche auflösen (z. B. "shaved" und "full bush" → rasiert gewinnt; zwei Orte → den ersten behalten).
2. Fehlende Vorgaben ergänzen.
3. Inhalt des Nutzers wörtlich erhalten, nichts erfinden, keine Personen oder Handlungen hinzufügen.
4. Englisch, explizit, keine Euphemismen, keine Schönheitswörter.
5. Höchstens ${limit} Zeichen; wenn nötig zuerst Wiederholungen und Füllwörter kürzen.
6. Probleme kurz auf Deutsch auflisten (je ein Satz), leer lassen, wenn nichts zu ändern war.
7. Seitenverhältnis nur nennen, wenn es im Text stand.
8. Gib einen kurzen deutschen Titel (höchstens 6 Wörter), der die Szene benennt, z. B. "Hockend auf Dildo · Froschperspektive".
9. Gib 3 bis 6 Schlagwörter auf Deutsch, klein geschrieben, ohne Doppelte: Handlung (anal, vaginal, oral, solo, squirting, creampie), Spielzeug (dildo, vibrator, satisfyer), Haltung (doggy, reitend, liegend, hockend, stehend), Kamera (pov, nah, frontal, tief). Keine Zahlen, keine Formatangaben.
10. Nenne unter toys jedes Spielzeug, das im Prompt vorkommt, auf Deutsch und in der Einzahl (dildo, vibrator, satisfyer, plug, ei). Leer lassen, wenn keins vorkommt.
11. Nenne unter persons jede weitere Person, die nicht die Frau aus den Referenzbildern ist, mit kurzem Namen und einer englischen Beschreibung für ein Referenzfoto (Haare, Gesicht, Körperbau). kind ist "her" oder "him". Leer lassen, wenn nur die Frau aus den Referenzen vorkommt.
12. Der Prompt enthält keine Bezeichnung und keine Überschrift, nur den Bildinhalt.
13. Keine Doppelungen: kein Satz, kein Teilsatz und kein Merkmal steht zweimal im Prompt. Der Identitätsblock steht genau einmal am Anfang.
14. Der Negativ-Teil steht genau einmal am Ende, eingeleitet mit "Negative:", jeder Punkt nur einmal. Nichts aus dem Negativ-Teil steht als Bildinhalt im Prompt.

Das Bild wird im Format ${format} erzeugt. Steht im Text eine Formatangabe oder eine abweichende Lage (vertical, horizontal, Hochformat, Querformat, square), formuliere diese Stelle so um, dass sie zum eingestellten Format passt. Ändere dabei nur die Formatangabe, nicht beschriebene Inhalte wie Landschaft, Hintergrund oder Hochhaus. Das Format selbst gehört nicht in den Text.

Antworte nur mit dem JSON.`;

const SCHEMA = {
  type: "object",
  properties: {
    corrected: { type: "string", description: "Der korrigierte englische Prompt" },
    title: { type: "string", description: "Kurzer deutscher Name der Szene, höchstens 6 Wörter" },
    problems: { type: "array", items: { type: "string" }, description: "Was falsch war, auf Deutsch, je ein kurzer Satz" },
    aspect_ratio: { type: "string", description: "9:16, 3:4, 1:1, 16:9 oder leer" },
    tags: { type: "array", items: { type: "string" }, description: "3 bis 6 deutsche Schlagwörter, klein geschrieben" },
    toys: { type: "array", items: { type: "string" }, description: "Spielzeuge aus dem Prompt, deutsch, Einzahl" },
    persons: {
      type: "array",
      description: "Weitere Personen im Prompt, die nicht die Frau aus den Referenzen sind",
      items: {
        type: "object",
        properties: {
          name: { type: "string", description: "Kurzer Name, z. B. rothaarige Frau" },
          description: { type: "string", description: "Englische Beschreibung für ein Referenzfoto" },
          kind: { type: "string", description: "her oder him" },
        },
        required: ["name", "description", "kind"],
      },
    },
  },
  required: ["corrected", "problems", "title", "tags"],
};

export async function checkPrompt(base44, { prompt, limit, aspect, format }) {
  const answer = await base44.integrations.Core.InvokeLLM({
    prompt: `${rules(limit, format || aspect || "automatisch")}

Erkanntes Seitenverhältnis: ${aspect || "keins"}

PROMPT:
${prompt}`,
    response_json_schema: SCHEMA,
  }).catch(() => null);
  const corrected = String(answer?.corrected ?? "").trim();
  if (!corrected) return null;
  return {
    prompt: corrected.slice(0, limit),
    title: String(answer?.title ?? "").trim().slice(0, 60),
    problems: (answer.problems ?? []).map(String).slice(0, 6),
    aspect: String(answer.aspect_ratio ?? aspect ?? "").trim(),
    tags: [...new Set((answer.tags ?? []).map((tag) => String(tag).trim().toLowerCase()).filter(Boolean))].slice(0, 6),
    toys: [...new Set((answer.toys ?? []).map((toy) => String(toy).trim().toLowerCase()).filter(Boolean))].slice(0, 4),
    persons: (answer.persons ?? [])
      .map((person) => ({
        name: String(person?.name ?? "").trim().slice(0, 60),
        description: String(person?.description ?? "").trim().slice(0, 400),
        kind: person?.kind === "him" ? "him" : "her",
      }))
      .filter((person) => person.name)
      .slice(0, 3),
  };
}