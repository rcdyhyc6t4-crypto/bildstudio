// src/components/scene/PromptBaukasten.jsx
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ART, ART_ORDER, LEER, buildNegative, buildPrompt, plan, startTiefe } from "@/lib/promptBaukasten";

const KEY = "prompt_baukasten_v1";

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
    <p className="mb-1 text-[11px] font-medium">
      <span className="mr-1 text-muted-foreground">{nummer}</span>
      {label}
    </p>
    {children}
    {hilfe && <p className="mt-1 text-[11px] leading-snug text-muted-foreground">{hilfe}</p>}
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

// Baut Prompt und Negativ aus Auswahlfeldern. Was zur Pose nicht passt,
// wird nicht ausgegraut, sondern gar nicht erst angeboten.
// Spielart, Werkzeug, Tiefe und Personenzahl reisen mit, damit die Prüfung sie kennt.
export default function PromptBaukasten({ onTake, onClose }) {
  const [state, setState] = useState(laden);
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

  const uebernehmen = (nurNegativ) => {
    const lage = { art: p.artId, womit: p.werkzeug.id, tiefe: p.depths[p.depth].key, personen: p.art.personen };
    onTake(nurNegativ ? { negative, ...lage } : { prompt, negative, ...lage });
    if (onClose) onClose();
  };

  return (
    <div className="space-y-3 rounded-xl border bg-secondary/30 p-3">
      <p className="text-[11px] leading-snug text-muted-foreground">
        Von oben nach unten: erst was passiert, dann womit, dann wie es aufgenommen wird.
        Unter jeder Zeile steht, was sie im Prompt ändert.
      </p>

      <Feld
        nummer="1"
        label="Was passiert?"
        hilfe="Der Ort. Bestimmt die Handlungen und den Negativ-Block."
      >
        <Auswahl
          value={p.artId}
          onChange={(value) => setze({
            art: value,
            pose: 0,
            action: 0,
            womit: ART[value].werkzeuge[0].id,
            depth: startTiefe(value, ART[value].werkzeuge[0].id),
          })}
        >
          {ART_ORDER.map((id) => <option key={id} value={id}>{ART[id].label}</option>)}
        </Auswahl>
      </Feld>

      {p.werkzeuge.length > 1 ? (
        <Feld
          nummer="2"
          label="Womit?"
          hilfe="Penis, Dildo, Finger oder Zunge. Jedes Werkzeug hat eigene Tiefenstufen, einen eigenen Anatomie-Block und ein eigenes Negativ: beim Dildo steht kein Penis im Negativ, bei der Zunge kein Schaft."
        >
          <Auswahl
            value={p.werkzeug.id}
            onChange={(value) => setze({ womit: value, depth: startTiefe(p.artId, value) })}
          >
            {p.werkzeuge.map((eintrag) => <option key={eintrag.id} value={eintrag.id}>{eintrag.label}</option>)}
          </Auswahl>
        </Feld>
      ) : (
        <div>
          <p className="mb-1 text-[11px] font-medium"><span className="mr-1 text-muted-foreground">2</span>Womit?</p>
          <p className="text-[12px]">{p.werkzeuge[0].label}</p>
          <p className="mt-1 text-[11px] leading-snug text-muted-foreground">Hier gibt es nur eine Möglichkeit, deshalb keine Wahl.</p>
        </div>
      )}

      {p.quellen.length > 1 ? (
        <div>
          <p className="mb-1 text-[11px] font-medium"><span className="mr-1 text-muted-foreground">3</span>Wer hält die Kamera?</p>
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
          <p className="mt-1 text-[11px] leading-snug text-muted-foreground">
            POV heißt: er hält das Handy selbst, du siehst seinen Arm und seine Hände.
            Ein Dritter heißt: jemand steht daneben und filmt, beide Körper sind ganz im Bild.
          </p>
        </div>
      ) : (
        <div>
          <p className="mb-1 text-[11px] font-medium"><span className="mr-1 text-muted-foreground">3</span>Wer hält die Kamera?</p>
          <p className="text-[12px]">{p.quellen[0].label}</p>
          <p className="mt-1 text-[11px] leading-snug text-muted-foreground">
            Hier gibt es nur eine Möglichkeit: niemand hält das Handy, es steht oder liegt.
          </p>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <Feld
          nummer="4"
          label="Welche Kamera?"
          hilfe="Wie das Handy gehalten wird und wie schief das Bild ist. Was zur Pose nicht passt, fehlt in dieser Liste."
        >
          <Auswahl value={p.cam.id} onChange={(value) => setze({ cam: value })}>
            {p.cams.map((cam) => <option key={cam.id} value={cam.id}>{cam.label}</option>)}
          </Auswahl>
        </Feld>
        <Feld
          nummer="5"
          label="Wen schickst du mit?"
          hilfe="Bestimmt, ob Gesicht und Körper aus deinen Bildern übernommen werden. Mit Referenz kommt zusätzlich der Schutz gegen doppelte Köpfe ins Negativ."
        >
          <Auswahl value={p.ref.id} onChange={(value) => setze({ ref: value })}>
            {p.refs.map((ref) => <option key={ref.id} value={ref.id}>{ref.label}</option>)}
          </Auswahl>
        </Feld>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Feld
          nummer="6"
          label="Wie liegen oder stehen sie?"
          hilfe="Die Grundhaltung. Sie legt fest, welcher Kontaktpunkt im Tiefensatz steht."
        >
          <Auswahl value={p.poseIdx} onChange={(value) => setze({ pose: Number(value) })}>
            {p.art.poses.map((pose, index) => <option key={pose.label} value={index}>{pose.label}</option>)}
          </Auswahl>
        </Feld>
        <Feld
          nummer="7"
          label="Was tut er dabei?"
          hilfe="Eine Zusatzbewegung obendrauf. Handlungen, bei denen er beide Hände braucht, nehmen POV aus der Kameraliste."
        >
          <Auswahl value={p.actIdx} onChange={(value) => setze({ action: Number(value) })}>
            {p.art.actions.map((action, index) => <option key={action.label} value={index}>{action.label}</option>)}
          </Auswahl>
        </Feld>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Feld
          nummer="8"
          label="Wie weit drin?"
          hilfe="Wie viel drin ist. Die Stufen richten sich nach dem Werkzeug: beim Dildo steht Spitze, beim Penis Eichel, bei der Zunge Zungenspitze."
        >
          <Auswahl value={p.depth} onChange={(value) => setze({ depth: Number(value) })}>
            {p.depths.map((depth, index) => <option key={depth.key} value={index}>{depth.label}</option>)}
          </Auswahl>
        </Feld>
        <Feld
          nummer="9"
          label="Worauf scharf?"
          hilfe="Was die Schärfe trifft. Bei Makro fällt Gesicht unscharf weg, weil kein Gesicht im Bild ist."
        >
          <Auswahl value={p.focus.id} onChange={(value) => setze({ focus: value })}>
            {p.focusList.map((focus) => <option key={focus.id} value={focus.id}>{focus.label}</option>)}
          </Auswahl>
        </Feld>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Feld
          nummer="10"
          label="Wie sieht das Licht aus?"
          hilfe="Licht und Bildcharakter. Steht am Ende des Prompts und fällt beim Kürzen zuerst weg."
        >
          <Auswahl value={p.look.id} onChange={(value) => setze({ look: value })}>
            {p.looks.map((look) => <option key={look.id} value={look.id}>{look.label}</option>)}
          </Auswahl>
        </Feld>
        <Feld
          nummer="11"
          label="Was noch?"
          hilfe="Freiwillig, auf Englisch. Wird wörtlich an die Pose gehängt, zum Beispiel a pillow under her hips."
        >
          <Input value={p.extra} onChange={(event) => setze({ extra: event.target.value })} placeholder="a pillow under her hips" className="h-10" />
        </Feld>
      </div>

      <div>
        <p className="mb-1 text-[11px] font-medium">Das kommt dabei heraus · {prompt.length} Zeichen</p>
        <pre className="max-h-48 overflow-auto whitespace-pre-wrap rounded-lg border bg-background p-3 font-mono text-[11px] leading-relaxed">{prompt}</pre>
      </div>

      <div>
        <p className="mb-1 text-[11px] font-medium">Negativ · {negative.length} Zeichen</p>
        <p className="mb-1 text-[11px] leading-snug text-muted-foreground">Was nicht ins Bild soll. Wird getrennt gesendet und nie in den Prompt geschrieben.</p>
        <pre className="max-h-32 overflow-auto whitespace-pre-wrap rounded-lg border bg-background p-3 font-mono text-[11px] leading-relaxed">{negative}</pre>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button type="button" size="sm" onClick={() => uebernehmen(false)}>Beides übernehmen</Button>
        <Button type="button" size="sm" variant="outline" onClick={() => uebernehmen(true)}>Nur Negativ</Button>
        <Button type="button" size="sm" variant="outline" onClick={() => setState(LEER)}>Zurücksetzen</Button>
      </div>
    </div>
  );
}
