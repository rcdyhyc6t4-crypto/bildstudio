import {
  ART, LEER_ART, ART_SAFE, ART_ORDER, alsListe, CAMS_ROH, LEER_CAM, CAMS, QUELLEN, quelleIndex,
  SELF_CAMERAS, THIRD_CAMERAS, FERN_CAMERAS, SOURCE_CAMERAS, WINKEL, NAH_CAMS, NUR_NAH, WEIT_CAMS,
  WEIT_FERN, VON_OBEN, BILD, ANSCHNITT, ANSCHNITT_TEXT, ANSCHNITT_NEG, GESICHT, KOERPER, KLEIDUNG,
  HANDFESSELN, HAENDE, FESSELN, WERKZEUGE, ORTE, LOOKS, LICHT, FLUESSIG, AUFNAHME, NEGREF, NEGPOV,
  NEGFERN, NEGPENIS, NEGACHSE, NEGDILDO, NEGFLUID, NEGHEIMLICH, D_PENIS, D_FINGER, D_DILDO, D_ZUNGE,
  D_ZUNGE_HIM, D_ORAL, D_HAND, D_BRUST, D_SCHENKEL, D_STRAP, D_FINGER_HIM, D_DILDO_HIM, POSEN, POSE,
  BLOECKE, LEER
} from './promptBloecke';

export const GRENZE = 1000;
export const NEG_MAX = 600;
const ids = (o) => Object.keys(o);

export function leereWahl() { return Object.assign({}, LEER); }
export function zielVon(w) { return POSE[w.stellung] || POSEN.vag; }
export function tiefenListe(art) {
  if (art === 'af' || art === 'solo') return D_FINGER;
  if (art === 'ad') return D_DILDO;
  if (art === 'as') return D_STRAP;
  if (art === 'rim') return D_ZUNGE_HIM;
  if (art === 'rim_ihr' || art === 'lecken') return D_ZUNGE;
  if (art === 'oral') return D_ORAL;
  if (art === 'hand' || art === 'fahrer' || art === 'beifa') return D_HAND;
  if (art === 'brueste') return D_BRUST;
  if (art === 'schenkel') return D_SCHENKEL;
  return D_PENIS;
}
export function tiefeFuer(w) { return ids(tiefenListe(zielVon(w).art)); }
export function tiefeIndex(w) { return tiefeFuer(w).indexOf(w.tiefe); }
export function aktionenFuer() { return ART_ORDER; }
export function posesFuer(w) { return ids(POSEN).filter((k) => POSEN[k].art === w.handlung); }
export function quellenFuer(w) {
  const p = zielVon(w);
  return ids(CAMS_ROH).filter((c) => !(p.povSperre && SELF_CAMERAS.indexOf(c) >= 0));
}
export function winkelFuer(w) {
  const p = zielVon(w);
  const ti = tiefeIndex(w);
  return p.winkel.filter((k) => {
    if (ti >= NUR_NAH && WEIT_FERN.indexOf(k) >= 0) return false;
    if (w.quelle === 'macro' && k === 'weit') return false;
    return true;
  });
}
export function gesichtFuer(w) { return zielVon(w).gesichtPflicht; }
export function bildFuer(w) {
  const p = zielVon(w);
  let liste = ids(BILD);
  if (p.art === 'zwei') liste = liste.filter((k) => k !== 'nur_er');
  if (gesichtFuer(w)) liste = liste.filter((k) => BILD[k].gesicht);
  if (SELF_CAMERAS.indexOf(w.quelle) >= 0) liste = liste.filter((k) => k !== 'nur_er' && k !== 'sie_er');
  return liste;
}
export function anschnittFuer(w) {
  let liste = ids(ANSCHNITT);
  if (gesichtFuer(w)) liste = liste.filter((k) => k !== 'kontakt');
  if (w.bild === 'sie_gesicht') liste = liste.filter((k) => k === 'gesicht' || k === 'oberkoerper');
  return liste;
}
export function haendeBelegt(w) {
  if (w.fesseln !== 'keine' || w.haende === HANDFESSELN) return 2;
  if (w.haende === 'haare' || w.haende === 'huefte' || w.haende === 'halsband') return 1;
  return 0;
}
export function haendeFuer(w) {
  const belegt = haendeBelegt(w);
  if (belegt >= 2) return [w.haende === HANDFESSELN ? HANDFESSELN : 'frei'];
  return ids(HAENDE).filter((k) => k !== HANDFESSELN || w.fesseln === 'keine');
}
export function fesselnFuer() { return ids(FESSELN); }
export function kleidungFuer() { return ids(KLEIDUNG); }
export function werkzeugeFuer(w) {
  const p = zielVon(w);
  return ids(WERKZEUGE).filter((k) => {
    if (k === 'strap' && p.art !== 'as') return false;
    if (k === 'dildo' && p.art === 'as') return false;
    return true;
  });
}
export function orteFuer() { return ids(ORTE); }
export function lookFuer() { return ids(LOOKS); }
export function lichtFuer() { return ids(LICHT); }
export function fluessigFuer() { return ids(FLUESSIG); }
export function aufnahmeFuer() { return ids(AUFNAHME); }
export function schliesse(s) { return String(s || '').replace(/\s+/g, ' ').trim().replace(/[ ,;.]+$/, '') + '.'; }
export function schneide(text, max) {
  const t = String(text || '').replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  let cut = t.slice(0, max);
  const sp = cut.lastIndexOf(' ');
  if (sp > max * 0.6) cut = cut.slice(0, sp);
  return cut.replace(/[ ,;.]+$/, '');
}
export function schneideListe(liste, max) {
  const out = [];
  for (let i = 0; i < liste.length; i++) {
    const teil = schliesse(liste[i]);
    if (!teil || teil === '.') continue;
    if (out.join(' ').length + teil.length + 1 > max) break;
    out.push(teil);
  }
  return out;
}
export function bereinige(w) {
  const o = Object.assign({}, LEER, w || {});
  if (!ART[o.handlung]) o.handlung = 'vag';
  let passe = posesFuer(o);
  if (passe.length === 0) { o.handlung = 'vag'; passe = posesFuer(o); }
  if (!POSE[o.stellung] || POSE[o.stellung].art !== o.handlung) o.stellung = passe[0] || 'vag';
  if (tiefeFuer(o).indexOf(o.tiefe) < 0) o.tiefe = tiefeFuer(o)[1] || 'wenig';
  const q = quellenFuer(o);
  if (q.indexOf(o.quelle) < 0) o.quelle = q[0] || 'cam_third';
  const wi = winkelFuer(o);
  if (wi.indexOf(o.winkel) < 0) o.winkel = wi[0] || 'normal';
  const bi = bildFuer(o);
  if (bi.indexOf(o.bild) < 0) o.bild = bi[0] || 'sie_er';
  const an = anschnittFuer(o);
  if (an.indexOf(o.anschnitt) < 0) o.anschnitt = an[0] || 'ganz';
  if (o.fesseln !== 'keine') o.haende = HANDFESSELN;
  const ha = haendeFuer(o);
  if (ha.indexOf(o.haende) < 0) o.haende = ha[0] || 'frei';
  if (werkzeugeFuer(o).indexOf(o.werkzeuge) < 0) o.werkzeuge = 'keine';
  if (!KLEIDUNG[o.kleidung]) o.kleidung = 'nackt';
  if (!ORTE[o.ort]) o.ort = 'bett';
  if (!LOOKS[o.look]) o.look = 'amateur_handy';
  if (!LICHT[o.licht]) o.licht = 'tageslicht';
  if (!FLUESSIG[o.fluessig]) o.fluessig = 'nichts';
  if (!AUFNAHME[o.aufnahme]) o.aufnahme = 'handy_hoch';
  return o;
}
export function mannImBild(w) { return BILD[w.bild].personen > 1 && w.bild !== 'sie_ohne_ihn'; }
export function vulvaImBild(w) {
  if (['vag', 'af', 'lecken', 'ad', 'solo', 'zwei', 'schenkel'].indexOf(zielVon(w).art) >= 0) return true;
  return ['kontakt', 'gesicht'].indexOf(w.bild) < 0;
}
export function seinImBild(w) {
  if (SELF_CAMERAS.indexOf(w.quelle) >= 0) return false;
  return BILD[w.bild].personen > 1;
}
export function camText(w) {
  const c = CAMS[w.quelle];
  const teile = [c.text];
  if (c.eigen) teile.push('his head never in frame');
  if (FERN_CAMERAS.indexOf(w.quelle) >= 0) teile.push('nobody holds the phone');
  return teile.filter(Boolean).join(', ');
}
export function anschnittText(w) { return ANSCHNITT[w.anschnitt].text; }
export function refsText(w) {
  const teile = [];
  if (mannImBild(w)) teile.push(KOERPER);
  if (seinImBild(w)) teile.push(GESICHT.er);
  if (gesichtFuer(w)) teile.push(GESICHT.sie);
  return teile;
}
export function buildPrompt(wahl) {
  const w = bereinige(wahl);
  const p = zielVon(w);
  const liste = tiefenListe(p.art);
  const d = liste[w.tiefe] || liste.wenig;
  const teile = [
    ART_SAFE[w.handlung].text,
    p.text,
    d.text,
    camText(w),
    WINKEL[w.winkel] ? WINKEL[w.winkel].text : '',
    BILD[w.bild].text,
    anschnittText(w),
    HAENDE[w.haende].text,
    FESSELN[w.fesseln].text,
    KLEIDUNG[w.kleidung].text,
    WERKZEUGE[w.werkzeuge].text,
    ORTE[w.ort].text,
    LOOKS[w.look].text,
    LICHT[w.licht].text,
    FLUESSIG[w.fluessig].text,
    AUFNAHME[w.aufnahme].text
  ].concat(refsText(w));
  if (w.zusatz) teile.push(w.zusatz);
  const satz = schneideListe(teile, GRENZE);
  let out = satz.join(' ');
  if (out.length > GRENZE) out = schneide(out, GRENZE);
  return schliesse(out);
}
export function buildNegative(wahl) {
  const w = bereinige(wahl);
  const p = zielVon(w);
  const d = tiefenListe(p.art)[w.tiefe] || {};
  const liste = [];
  if (w.negativ) liste.push(w.negativ);
  liste.push(NEGREF);
  if (mannImBild(w)) liste.push(NEGPENIS);
  if (vulvaImBild(w)) liste.push('no pubic hair on her');
  if (SELF_CAMERAS.indexOf(w.quelle) >= 0) liste.push(NEGPOV);
  if (FERN_CAMERAS.indexOf(w.quelle) >= 0) liste.push(NEGFERN);
  if (tiefeIndex(w) >= NUR_NAH) liste.push(NEGACHSE);
  if (d.neg) liste.push(d.neg);
  if (WINKEL[w.winkel] && WINKEL[w.winkel].neg) liste.push(WINKEL[w.winkel].neg);
  if (ANSCHNITT[w.anschnitt].neg) liste.push(ANSCHNITT[w.anschnitt].neg);
  if (w.werkzeuge === 'dildo' || w.werkzeuge === 'strap') liste.push(NEGDILDO);
  if (w.fluessig === 'sperma' || w.fluessig === 'nass') liste.push(NEGFLUID);
  if (['wald', 'strand', 'wiese', 'garten'].indexOf(w.ort) >= 0) liste.push(NEGHEIMLICH);
  p.neg.forEach((n) => liste.push(n));
  const einmalig = [];
  liste.forEach((n) => { const t = String(n || '').trim(); if (t && einmalig.indexOf(t) < 0) einmalig.push(t); });
  let text = einmalig.join(', ');
  if (text.length > NEG_MAX) text = schneide(text, NEG_MAX);
  return text.replace(/[ ,;.]+$/, '');
}
export function pruefen(wahl) {
  const w = bereinige(wahl);
  const p = zielVon(w);
  const fehler = [];
  const prompt = buildPrompt(w);
  const neg = buildNegative(w);
  if (prompt.length > GRENZE) fehler.push('Prompt ueber ' + GRENZE);
  if (neg.length > NEG_MAX) fehler.push('Negativ ueber ' + NEG_MAX);
  if (!/[.!?]$/.test(prompt)) fehler.push('Prompt ohne Abschluss');
  if (quellenFuer(w).indexOf(w.quelle) < 0) fehler.push('Quelle gesperrt');
  if (gesichtFuer(w) && !BILD[w.bild].gesicht) fehler.push('Gesicht fehlt');
  if (gesichtFuer(w) && w.anschnitt === 'kontakt') fehler.push('Kontakt-Ausschnitt bei Gesicht');
  if (SELF_CAMERAS.indexOf(w.quelle) >= 0 && seinImBild(w)) fehler.push('sein Kopf im Bild');
  if (tiefeIndex(w) >= NUR_NAH && WEIT_FERN.indexOf(w.winkel) >= 0) fehler.push('weiter Winkel bei Tiefe');
  if (p.povSperre && SELF_CAMERAS.indexOf(w.quelle) >= 0) fehler.push('POV gesperrt');
  if (w.fesseln !== 'keine' && w.haende !== HANDFESSELN) fehler.push('Fessel ohne Handwert');
  return { fehler: fehler, prompt: prompt, neg: neg, laenge: prompt.length, negLaenge: neg.length };
}
export function nurNegativ(w) { return buildNegative(w); }
export function kurz(s, n) { const t = String(s || ''); return t.length > n ? t.slice(0, n - 1) + '…' : t; }
export function plan(wahl) {
  const w = bereinige(wahl);
  return BLOECKE.map((b) => ({ nr: b.nr, feld: b.label, wert: w[b.key] }));
}
export function uebersicht() {
  return { stellungen: ids(POSEN).length, quellen: ids(CAMS_ROH).length, winkel: ids(WINKEL).length, felder: BLOECKE.length };
}
export * from './promptBloecke';