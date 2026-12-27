import { useMemo, useState } from 'react';
import { Copy, Check, X, RotateCcw, ClipboardCheck } from 'lucide-react';
import {
  BLOECKE, ART_SAFE, POSEN, WINKEL, BILD, ANSCHNITT, HAENDE, FESSELN, KLEIDUNG,
  WERKZEUGE, ORTE, LOOKS, LICHT, FLUESSIG, AUFNAHME, HANDFESSELN, leereWahl, bereinige,
  buildPrompt, buildNegative, pruefen, aktionenFuer, posesFuer, tiefeFuer, quellenFuer,
  winkelFuer, bildFuer, anschnittFuer, haendeFuer, fesselnFuer, kleidungFuer, werkzeugeFuer,
  orteFuer, lookFuer, lichtFuer, fluessigFuer, aufnahmeFuer, gesichtFuer, uebersicht
} from '../../lib/promptBaukasten';

const SCHLUESSEL = 'baukasten_wahl_v30';

function laden() {
  try {
    const roh = localStorage.getItem(SCHLUESSEL);
    return roh ? bereinige(JSON.parse(roh)) : leereWahl();
  } catch (e) {
    return leereWahl();
  }
}

const LISTEN = {
  handlung: { quelle: ART_SAFE, fuer: aktionenFuer },
  stellung: { quelle: null, fuer: posesFuer },
  tiefe: { quelle: null, fuer: tiefeFuer },
  quelle: { quelle: null, fuer: quellenFuer },
  winkel: { quelle: WINKEL, fuer: winkelFuer },
  bild: { quelle: BILD, fuer: bildFuer },
  anschnitt: { quelle: ANSCHNITT, fuer: anschnittFuer },
  haende: { quelle: HAENDE, fuer: haendeFuer },
  fesseln: { quelle: FESSELN, fuer: fesselnFuer },
  kleidung: { quelle: KLEIDUNG, fuer: kleidungFuer },
  werkzeuge: { quelle: WERKZEUGE, fuer: werkzeugeFuer },
  ort: { quelle: ORTE, fuer: orteFuer },
  look: { quelle: LOOKS, fuer: lookFuer },
  licht: { quelle: LICHT, fuer: lichtFuer },
  fluessig: { quelle: FLUESSIG, fuer: fluessigFuer },
  aufnahme: { quelle: AUFNAHME, fuer: aufnahmeFuer }
};

function label(feld, id) {
  if (feld === 'stellung') return POSEN[id] ? POSEN[id].label : id;
  if (feld === 'quelle') {
    const q = LISTEN.quelle && null;
    return q;
  }
  const l = LISTEN[feld] && LISTEN[feld].quelle ? LISTEN[feld].quelle[id] : null;
  return l && l.label ? l.label : id;
}

export default function PromptBaukasten({ onTake, onClose }) {
  const [wahl, setWahl] = useState(laden);
  const [befund, setBefund] = useState(null);
  const [kopiert, setKopiert] = useState('');

  const prompt = useMemo(() => buildPrompt(wahl), [wahl]);
  const negativ = useMemo(() => buildNegative(wahl), [wahl]);

  function setze(feld, wert) {
    const neu = bereinige(Object.assign({}, wahl, { [feld]: wert }));
    setWahl(neu);
    setBefund(null);
    try { localStorage.setItem(SCHLUESSEL, JSON.stringify(neu)); } catch (e) {}
  }

  function zuruecksetzen() {
    const neu = leereWahl();
    setWahl(neu);
    setBefund(null);
    try { localStorage.setItem(SCHLUESSEL, JSON.stringify(neu)); } catch (e) {}
  }

  function kopiere(was, text) {
    if (navigator.clipboard) navigator.clipboard.writeText(text);
    setKopiert(was);
    setTimeout(() => setKopiert(''), 1500);
  }

  const felder = BLOECKE.filter((b) => b.key !== 'negativ' && b.key !== 'zusatz');
  const u = uebersicht();

  return (
    <div className='fixed inset-0 z-50 flex items-start justify-center bg-black/60 p-2'>
      <div className='max-h-[95vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white p-4 shadow-xl'>
        <div className='mb-3 flex items-center justify-between'>
          <div>
            <div className='text-lg font-semibold'>Promptbaukasten</div>
            <div className='text-xs text-gray-500'>
              {u.stellungen} Stellungen · {u.quellen} Quellen · {u.winkel} Winkel · {u.felder} Felder
            </div>
          </div>
          <div className='flex gap-2'>
            <button onClick={zuruecksetzen} className='rounded border p-2' title='Zuruecksetzen'><RotateCcw size={16} /></button>
            {onClose ? <button onClick={onClose} className='rounded border p-2' title='Schliessen'><X size={16} /></button> : null}
          </div>
        </div>

        <div className='grid grid-cols-1 gap-3 sm:grid-cols-2'>
          {felder.map((b) => {
            const cfg = LISTEN[b.key];
            const liste = cfg.fuer(wahl);
            const gesperrt = b.key === 'haende' && (wahl.fesseln !== 'keine' || wahl.haende === HANDFESSELN);
            return (
              <label key={b.key} className='block'>
                <span className='mb-1 block text-xs font-medium text-gray-600'>
                  {b.nr}. {b.label}
                  {b.key === 'bild' && gesichtFuer(wahl) ? ' (Gesicht Pflicht)' : ''}
                </span>
                <select
                  value={wahl[b.key]}
                  disabled={gesperrt}
                  onChange={(e) => setze(b.key, e.target.value)}
                  className='w-full rounded border px-2 py-1 text-sm disabled:bg-gray-100'
                >
                  {liste.map((id) => (
                    <option key={id} value={id}>{label(b.key, id)}</option>
                  ))}
                </select>
              </label>
            );
          })}
        </div>

        <div className='mt-3'>
          <span className='mb-1 block text-xs font-medium text-gray-600'>17. Zusatz</span>
          <textarea
            value={wahl.zusatz}
            onChange={(e) => setze('zusatz', e.target.value)}
            rows={2}
            className='w-full rounded border px-2 py-1 text-sm'
            placeholder='eigene Ergaenzung'
          />
        </div>

        <div className='mt-3'>
          <div className='mb-1 flex items-center justify-between'>
            <span className='text-xs font-medium text-gray-600'>Prompt</span>
            <span className={prompt.length > 1000 ? 'text-xs text-red-600' : 'text-xs text-gray-400'}>{prompt.length}/1000</span>
          </div>
          <textarea readOnly value={prompt} rows={6} className='w-full rounded border bg-gray-50 px-2 py-1 text-sm' />
          <button onClick={() => kopiere('prompt', prompt)} className='mt-1 flex items-center gap-1 rounded border px-2 py-1 text-sm'>
            {kopiert === 'prompt' ? <Check size={14} /> : <Copy size={14} />} Prompt kopieren
          </button>
        </div>

        <div className='mt-3'>
          <span className='mb-1 block text-xs font-medium text-gray-600'>18. Negativ</span>
          <textarea value={negativ} readOnly rows={4} className='w-full rounded border bg-gray-50 px-2 py-1 text-sm' />
          <button onClick={() => kopiere('neg', negativ)} className='mt-1 flex items-center gap-1 rounded border px-2 py-1 text-sm'>
            {kopiert === 'neg' ? <Check size={14} /> : <Copy size={14} />} Negativ kopieren
          </button>
        </div>

        <div className='mt-3'>
          <span className='mb-1 block text-xs font-medium text-gray-600'>eigener Negativtext</span>
          <textarea value={wahl.negativ} onChange={(e) => setze('negativ', e.target.value)} rows={2} className='w-full rounded border px-2 py-1 text-sm' />
        </div>

        <div className='mt-4 flex flex-wrap gap-2'>
          <button onClick={() => setBefund(pruefen(wahl))} className='flex items-center gap-1 rounded border px-3 py-1 text-sm'>
            <ClipboardCheck size={14} /> Pruefen
          </button>
          {onTake ? (
            <button onClick={() => onTake({ prompt: prompt, negativ: negativ })} className='rounded bg-black px-3 py-1 text-sm text-white'>
              Uebernehmen
            </button>
          ) : null}
        </div>

        {befund ? (
          <div className='mt-3 rounded border p-2 text-xs'>
            {befund.fehler.length === 0 ? (
              <div className='text-green-700'>Keine Fehler. {befund.laenge} Zeichen, Negativ {befund.negLaenge}.</div>
            ) : (
              <ul className='list-inside list-disc text-red-600'>
                {befund.fehler.map((f, i) => <li key={i}>{f}</li>)}
              </ul>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}