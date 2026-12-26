// src/components/scene/PromptBaukasten.jsx
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ART, ART_ORDER, LEER, buildNegative, buildPrompt, plan, startTiefe } from "@/lib/promptBaukasten";
import { pruefen } from "@/lib/promptPruefer";

const KEY = "prompt_baukasten_v1";
const NEG_MAX = 600;

function laden() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "null");
    if (saved && typeof saved === "object" && ART[saved.art]) return { ...LEER, ...saved };
  } catch {
    /* leer starten */
  }
  return LEER;
}

const Feld = ({ nummer, label, hilfe, children }) => (
  <div>
    <p className="mb-1 text-[11px] text-muted-foreground">
      <span className="mr-1 inline-block min-w-4 text-foreground/60">{nummer}</span>
      {label}
    </p>
    {children}
    {hilfe && <p className="mt-1 text-[11px] leading-snug text-muted-foreground/80">{hilfe}</p>}
  </div>
);

const Auswahl = ({ value, onChange, children }) => (
  <select
    value={value}
    onChange={(event) => onChange(event.target.value)}
    className="h-10 w-full rounded-lg border bg-background px-2 text-[13px]"
  >
    {children}
  </select>
);

export default function PromptBaukasten({ onTake }) {
  const [state, setState] = useState(() => {
    const start = laden();
    return { ...start, depth: startTiefe(start.art) };
  });
  const [hinweis, setHinweis] = useState([]);
  const p = useMemo(() => plan(state), [state]);
  const prompt = useMemo(() => buildPrompt(p), [p]);
  const negative = useMemo(() => buildNegative(p), [p]);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* ohne Zustand weiter */
    }
  }, [state]);

  const setze = (patch) => setState((current) => ({ ...current, ...patch }));
  const zuLang = prompt.length > 1000;

  // Der Baukasten bleibt offen, damit die Hinweise des Prüfers lesbar bleiben.
  const uebernehmen = (nurNegativ) => {
    const geprueft = pruefen(prompt, { spielart: p.artId, womit: p.werkzeug.id });
    setHinweis(geprueft.probleme);
    onTake(nurNegativ ? { negative: geprueft.negative } : { prompt: geprueft.prompt, negative: geprueft.negative });
  };

  return (
    <div className="space-y-3 rounded-xl border bg-secondary/30 p-3">
      <Feld nummer="1" label="Spielart" hilfe="Was passiert. Jede Spielart hat eigene Posen und eigene Werkzeuge.">
        <Auswahl
          value={p.artId}
          onChange={(value) => setze({ art: value, womit: "", pose: 0, action: 0, depth: startTiefe(value) })}
        >
          {ART_ORDER.map((id) => <option key={id} value={id}>{ART[id].label}</option>)}
        </Auswahl>
      </Feld>

      {p.quellen.length > 1 ? (
        <div>
          <p className="mb-1 text-[11px] text-muted-foreground">
            <span className="mr-1 inline-block min-w-4 text-foreground/60">2</span>
            Wer hält die Kamera
          </p>
          <div className="flex flex-wrap gap-1.5">
            {p.quellen.map((quelle) => (
              <Button
                key={quelle.id}
                type="button"
                size="sm"
                variant={p.quelle === quelle.id ? "secondary" : "outline"}
                onClick={() => setze({ quelle: quelle.id })}
              >
                {quelle.label}
              </Button>
            ))}
          </div>
          <p className="mt-1 text-[11px] leading-snug text-muted-foreground/80">
            POV heißt seine Hand am Handy. Ein Dritter steht daneben. Belegte Hände nehmen POV heraus.
          </p>
        </div>
      ) : (
        <p className="text-[11px] text-muted-foreground">
          <span className="mr-1 inline-block min-w-4 text-foreground/60">2</span>
          Kamera: {p.quellen[0].label}
        </p>
      )}

      <div className="grid gap-2 sm:grid-cols-2">
        <Feld nummer="3" label="Kamera" hilfe="Der Winkel entscheidet, wie lang das Objekt im Bild wirkt.">
          <Auswahl value={p.cam.id} onChange={(value) => setze({ cam: value })}>
            {p.cams.map((cam) => <option key={cam.id} value={cam.id}>{cam.label}</option>)}
          </Auswahl>
        </Feld>
        {p.werkzeuge.length > 1 ? (
          <Feld nummer="4" label="Womit" hilfe="Bestimmt Anatomie und Negativ. Ein Dildo verbietet keinen Penis im Bild, aber den Penis in ihr.">
            <Auswahl value={p.werkzeug.id} onChange={(value) => setze({ womit: value })}>
              {p.werkzeuge.map((eintrag) => <option key={eintrag.id} value={eintrag.id}>{eintrag.label}</option>)}
            </Auswahl>
          </Feld>
        ) : (
          <p className="self-end pb-2 text-[11px] text-muted-foreground">
            <span className="mr-1 inline-block min-w-4 text-foreground/60">4</span>
            Womit: {p.werkzeuge[0].label}
          </p>
        )}
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <Feld nummer="5" label="Referenz" hilfe="Ohne Referenz bleibt das Gesicht beliebig. @Image1 ist die Frau, @Image2 der Mann.">
          <Auswahl value={p.ref.id} onChange={(value) => setze({ ref: value })}>
            {p.refs.map((ref) => <option key={ref.id} value={ref.id}>{ref.label}</option>)}
          </Auswahl>
        </Feld>
        <Feld nummer="6" label="Pose" hilfe="Die Lage der Körper. Bestimmt, welche Kameras möglich sind.">
          <Auswahl value={p.poseIdx} onChange={(value) => setze({ pose: Number(value) })}>
            {p.art.poses.map((pose, index) => <option key={pose.label} value={index}>{pose.label}</option>)}
          </Auswahl>
        </Feld>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <Feld nummer="7" label="Handlung" hilfe="Was sich bewegt. Hände, die etwas halten, nehmen POV und Draufsicht heraus.">
          <Auswahl value={p.actIdx} onChange={(value) => setze({ action: Number(value) })}>
            {p.art.actions.map((action, index) => <option key={action.label} value={index}>{action.label}</option>)}
          </Auswahl>
        </Feld>
        <Feld nummer="8" label="Wie tief" hilfe="Nur die Stufen, die zu diesem Werkzeug passen. Die sichtbare Länge ist begrenzt.">
          <Auswahl value={p.depth} onChange={(value) => setze({ depth: Number(value) })}>
            {p.depths.map((depth, index) => <option key={depth.key} value={index}>{depth.label}</option>)}
          </Auswahl>
        </Feld>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <Feld nummer="9" label="Schärfe" hilfe="Wo die Schärfe liegt. Bei Makro fällt das Gesicht weg.">
          <Auswahl value={p.focus.id} onChange={(value) => setze({ focus: value })}>
            {p.focusList.map((focus) => <option key={focus.id} value={focus.id}>{focus.label}</option>)}
          </Auswahl>
        </Feld>
        <Feld nummer="10" label="Licht und Look" hilfe="Die Lichtsituation. Blitz heißt hart und schwarz abfallend.">
          <Auswahl value={p.look.id} onChange={(value) => setze({ look: value })}>
            {p.looks.map((look) => <option key={look.id} value={look.id}>{look.label}</option>)}
          </Auswahl>
        </Feld>
      </div>

      <Feld nummer="11" label="Zusatz" hilfe="Optional, auf Englisch. Steht als eigener Absatz und fällt beim Kürzen zuerst.">
        <Input
          value={p.extra}
          onChange={(event) => setze({ extra: event.target.value })}
          placeholder="a pillow under her hips"
          className="h-10"
        />
      </Feld>

      <div>
        <div className="mb-1 flex items-center justify-between">
          <p className="text-[11px] text-muted-foreground">Vorschau</p>
          <p className={`text-[11px] ${zuLang ? "text-amber-600" : "text-muted-foreground"}`}>{prompt.length} / 1000</p>
        </div>
        <pre className="max-h-56 overflow-auto whitespace-pre-wrap rounded-lg border bg-background p-3 font-mono text-[11px] leading-relaxed">{prompt}</pre>
        {zuLang && (
          <p className="mt-1 text-[11px] text-amber-600">
            Zu lang. Beim Übernehmen wird am Ende gekürzt: erst der Look, dann die Schärfe, dann der Zusatz.
          </p>
        )}
      </div>

      <div>
        <div className="mb-1 flex items-center justify-between">
          <p className="text-[11px] text-muted-foreground">Negativ</p>
          <p className={`text-[11px] ${negative.length > NEG_MAX ? "text-amber-600" : "text-muted-foreground"}`}>
            {negative.length} / {NEG_MAX}
          </p>
        </div>
        <Textarea value={negative} readOnly rows={3} className="font-mono text-[11px]" />
      </div>

      {hinweis.length > 0 && (
        <ul className="list-disc space-y-0.5 rounded-lg border bg-background p-2 pl-5 text-[11px] text-muted-foreground">
          {hinweis.map((eintrag, index) => <li key={`${index}-${eintrag}`}>{eintrag}</li>)}
        </ul>
      )}

      <div className="flex flex-wrap gap-2">
        <Button type="button" size="sm" onClick={() => uebernehmen(false)}>Beides übernehmen</Button>
        <Button type="button" size="sm" variant="outline" onClick={() => uebernehmen(true)}>Nur Negativ</Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => { setHinweis([]); setState({ ...LEER, depth: startTiefe(LEER.art) }); }}
        >
          Zurücksetzen
        </Button>
      </div>
    </div>
  );
}
