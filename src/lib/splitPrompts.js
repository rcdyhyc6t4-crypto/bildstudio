const MARKER = /^\s*\(?(\d{1,3})[.)\]:-]\s+/;

const titleOf = (body, index) => {
  const first = body.split("\n")[0].replace(/\s+/g, " ").trim();
  if (!first) return `Prompt ${index + 1}`;
  return first.length > 60 ? `${first.slice(0, 57)}…` : first;
};

// Splits numbered text ("1. ...", "2) ...") into one prompt per number.
// Without any numbering the whole text counts as a single prompt.
export function splitPrompts(raw) {
  const text = String(raw ?? "").replace(/\r\n/g, "\n").trim();
  if (!text) return [];

  const blocks = [];
  let current = null;
  for (const line of text.split("\n")) {
    if (MARKER.test(line)) {
      if (current) blocks.push(current);
      current = [line.replace(MARKER, "")];
    } else if (current) {
      current.push(line);
    } else {
      current = [line];
    }
  }
  if (current) blocks.push(current);

  return blocks
    .map((lines) => lines.join("\n").trim())
    .filter(Boolean)
    .map((body, index) => ({ title: titleOf(body, index), text: body }));
}