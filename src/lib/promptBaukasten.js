import {
  ART, LEER_ART, ART_SAFE, ART_ORDER, CAMS_ROH, LEER_CAM, CAMS, QUELLEN, quelleIndex, SELF_CAMERAS,
  POV_ACHSEN, OHNE_FERN, NAH_CAMS, WEIT_CAMS, WINKEL, WEIT_FERN, NUR_NAH, GRENZE, NEG_MAX, BILD,
  ANSCHNITT, AUFNAHME, LOOKS, KOERPER, KOERPER_SATZ, GESICHT_SIE, GESICHT_ER, TRENN, HANDFESSELN,
  GRIFF, HAENDE, FESSELN, KLEIDUNG, WERKZEUGE, ORTE, STIL, FLUESSIG, NEG_BASIS, NEGREF, NEGPOV,
  NEGFERN, NEGPENIS, NEGACHSE, NEGDILDO, NEGFLUID, NEGHEIMLICH, D_PENIS, D_FINGER, D_DILDO, D_ZUNGE,
  D_ZUNGE_HIM, D_ORAL, D_HAND, D_BRUST, D_SCHENKEL, D_STRAP, D_FINGER_HIM, POSEN, POSE, BLOECKE, LEER
} from './promptBloecke';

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
export function kamerasFuer(w) { return quellenFuer(w); }
export function winkelFuer(w) {
  const p = zielVon(w);
  const ti = tiefeIndex(w);
  return p.winkel.filter((k) => {
    if (ti >= NUR_NAH && WEIT_FERN.indexOf(k) >= 0) return false;
    if (w.quelle === 'macro' && k === 'weit') return false;
    return true;
  });
}
export function gesichtFuer(w) {
  const g = GRIFF[w.griff];
  if (g && g.gesichtSperre) return false;
  return zielVon(w).gesichtPflicht;
}
export function bildFuer(w) {
  let liste = ids(BILD);
  if (zielVon(w).art === 'zwei') liste = liste.filter((k) => k !== 'nur_er');
  if (zielVon(w).art === 'solo') liste = liste.filter((k) => BILD[k].personen === 1);
  if (gesichtFuer(w)) liste = liste.filter((k) => BILD[k].gesicht);
  if (SELF_CAMERAS.indexOf(w.quelle) >= 0) liste = liste.filter((k) => k !== 'nur_er' && k !== 'sie_er');
  return liste;
}
export function griffFuer(w) {
  const liste = ids(GRIFF);
  if (gesichtFuer(w)) return liste.filter((k) => !GRIFF[k].gesichtSperre);
  return liste;
}
export function haendeFuer(w) { return griffFuer(w).filter((k) => !GRIFF[k].fessel); }
export function fesselnFuer(w) {
  const liste = ['keine'].concat(ids(GRIFF).filter((k) => GRIFF[k].fessel));
  if (gesichtFuer(w)) return liste.filter((k) => !GRIFF[k] || !GRIFF[k].gesichtSperre);
  return liste;
}
export function haendeBelegt(w) {
  if (w.griff !== 'frei' && GRIFF[w.griff] && GRIFF[w.griff].fessel) return 2;
  if (w.griff !== 'frei') return 1;
  return 0;
}
export function anschnittFuer(w) {
  let liste = ids(ANSCHNITT);
  if (gesichtFuer(w)) liste = liste.filter((k) => k !== 'kontakt');
  if (w.bild === 'sie_gesicht') liste = liste.filter((k) => k === 'gesicht' || k === 'oberkoerper');
  return liste;
}
export function aufnahmeFuer() { return ids(AUFNAHME); }
export function lookFuer() { return ids(LOOKS); }
export function koerperFuer() { return ids(KOERPER); }
export function koerperSatz() { return KOERPER_SATZ; }
export function kleidungFuer() { return ids(KLEIDUNG); }
export function werkzeugeFuer(w) {
  const p = zielVon(w);
  return ids(WERKZEUGE).filter((k) => {
    if (k === 'dildo' && p.art === 'ad') return false;
    return true;
  });
}
export function orteFuer() { return ids(ORTE); }
export function stilFuer() { return ids(STIL); }
export function fluessigFuer() { return ids(FLUESSIG); }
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
  if (o.fesseln && o.fesseln !== 'keine' && GRIFF[o.fesseln]) o.griff = o.fesseln;
  else if (o.haende && GRIFF[o.haende]) o.griff = o.haende;
  const gr = griffFuer(o);
  if (gr.indexOf(o.griff) < 0) o.griff = gr[0] || 'frei';
  o.haende = GRIFF[o.griff] && GRIFF[o.griff].fessel ? 'frei' : o.griff;
  o.fesseln = GRIFF[o.griff] && GRIFF[o.griff].fessel ? o.griff : 'keine';
  const an = anschnittFuer(o);
  if (an.indexOf(o.anschnitt) < 0) o.anschnitt = an[0] || 'ganz';
  if (!AUFNAHME[o.aufnahme]) o.aufnahme = 'handy_hoch';
  if (!LOOKS[o.look]) o.look = 'amateur_handy';
  if (!KOERPER[o.koerper]) o.koerper = 'normal';
  if (werkzeugeFuer(o).indexOf(o.werkzeuge) < 0) o.werkzeuge = 'keine';
  if (!KLEIDUNG[o.kleidung]) o.kleidung = 'nackt';
  if (!ORTE[o.ort]) o.ort = 'bett';
  if (!STIL[o.stil]) o.stil = 'amateur_handy';
  if (!FLUESSIG[o.fluessig]) o.fluessig = 'nichts';
  return o;
}
export function mannImBild(w) { return BILD[w.bild].personen > 1 && w.bild !== 'sie_ohne_ihn' && zielVon(w).art !== 'solo'; }
export function seinImBild(w) {
  if (SELF_CAMERAS.indexOf(w.quelle) >= 0) return false;
  return BILD[w.bild].personen > 1 && zielVon(w).art !== 'solo';
}
export function vulvaImBild(w) {
  if (['vag', 'af', 'lecken', 'ad', 'solo', 'zwei', 'schenkel'].indexOf(zielVon(w).art) >= 0) return true;
  return ['kontakt', 'gesicht'].indexOf(w.bild) < 0;
}
export function kameraSatz(w) {
  const c = CAMS[w.quelle];
  const g = WINKEL[w.winkel];
  const teile = [c.text];
  if (g && g.text) teile.push(g.text);
  if (c.anker) teile.push(c.anker);
  if (SELF_CAMERAS.indexOf(w.quelle) >= 0) teile.push('his head never in frame');
  return teile.filter(Boolean).join(', ');
}
export function achsenSatz(w) {
  const p = zielVon(w);
  if (p.art === 'solo') return 'She ' + p.sie + ', her weight on ' + p.auflage + '.';
  if (p.art === 'zwei') return 'She ' + p.sie + ', ' + p.er + ', her weight on ' + p.auflage + '.';
  return 'She ' + p.sie + ' beneath him, he ' + p.er + ', her weight on ' + p.auflage + '.';
}
export function kontaktSatz(w) {
  const a = ART_SAFE[w.handlung];
  const liste = tiefenListe(a.schnitt);
  const d = liste[w.tiefe] || liste.wenig;
  const art = a.schnitt;
  let griff = '';
  if (art === 'vag' || art === 'an') griff = 'his hips press on hers and ' + a.text + ', ' + d.text;
  else if (art === 'oral') griff = 'her mouth closes on his glans, ' + a.text + ', ' + d.text;
  else if (art === 'hand') griff = 'her fist wraps his shaft, ' + a.text + ', ' + d.text;
  else if (art === 'tongue') griff = 'his mouth on her vulva, ' + a.text + ', ' + d.text;
  else if (art === 'tongue_him') griff = 'her face against him, ' + a.text + ', ' + d.text;
  else if (art === 'dildo') griff = 'the dildo points in, ' + a.text + ', ' + d.text;
  else if (art === 'strap') griff = 'the harness is flush on her, ' + a.text + ', ' + d.text;
  else if (art === 'finger') griff = 'his hand between her thighs, ' + a.text + ', ' + d.text;
  else if (art === 'breast') griff = 'his hands on her chest, ' + a.text + ', ' + d.text;
  else griff = 'her thighs clamp his shaft, ' + a.text + ', ' + d.text;
  if (tiefeIndex(w) >= NUR_NAH) {
    if (art === 'vag' || art === 'an' || art === 'dildo') griff += ', nothing of the shaft in front of her belly';
    if (art === 'strap') griff += ', nothing of the shaft outside him';
  }
  return schliesse(griff);
}
export function personenSatz(w) {
  const teile = [BILD[w.bild].text];
  if (mannImBild(w)) teile.push(KOERPER_SATZ);
  if (seinImBild(w)) teile.push(GESICHT_ER);
  if (gesichtFuer(w)) teile.push(GESICHT_SIE);
  return teile.filter(Boolean).join(', ');
}
export function refsText(w) {
  const teile = [];
  if (mannImBild(w)) teile.push(KOERPER_SATZ);
  if (seinImBild(w)) teile.push(GESICHT_ER);
  if (gesichtFuer(w)) teile.push(GESICHT_SIE);
  return teile;
}
export function camText(w) { return kameraSatz(w); }
export function anschnittText(w) { return ANSCHNITT[w.anschnitt].text; }
export function buildPrompt(wahl) {
  const w = bereinige(wahl);
  const g = GRIFF[w.griff];
  const teile = [
    kameraSatz(w),
    achsenSatz(w),
    kontaktSatz(w),
    TRENN,
    personenSatz(w),
    g.text,
    KLEIDUNG[w.kleidung].text,
    WERKZEUGE[w.werkzeuge].text,
    ORTE[w.ort].text,
    STIL[w.stil].text,
    FLUESSIG[w.fluessig].text
  ];
  if (w.zusatz) teile.push(w.zusatz);
  let out = schneideListe(teile, GRENZE).join(' ');
  if (out.length > GRENZE) out = schneide(out, GRENZE);
  return schliesse(out);
}
export function buildNegative(wahl) {
  const w = bereinige(wahl);
  const p = zielVon(w);
  const d = tiefenListe(p.art)[w.tiefe] || {};
  const liste = [NEG_BASIS];
  if (w.negativ) liste.push(w.negativ);
  liste.push(NEGREF);
  if (mannImBild(w)) liste.push(NEGPENIS);
  if (vulvaImBild(w)) liste.push('no pubic hair on her');
  if (SELF_CAMERAS.indexOf(w.quelle) >= 0) liste.push(NEGPOV);
  if (w.quelle === 'fern') liste.push(NEGFERN);
  if (tiefeIndex(w) >= NUR_NAH) liste.push(NEGACHSE);
  if (d.neg) liste.push(d.neg);
  if (WINKEL[w.winkel] && WINKEL[w.winkel].neg) liste.push(WINKEL[w.winkel].neg);
  if (ANSCHNITT[w.anschnitt] && ANSCHNITT[w.anschnitt].neg) liste.push(ANSCHNITT[w.anschnitt].neg);
  if (w.werkzeuge === 'dildo' || p.art === 'ad') liste.push(NEGDILDO);
  if (w.fluessig === 'sperma' || w.fluessig === 'nass') liste.push(NEGFLUID);
  if (['wald', 'strand', 'wiese', 'garten', 'balkon', 'terrasse', 'pool'].indexOf(w.ort) >= 0) liste.push(NEGHEIMLICH);
  if (gesichtFuer(w)) liste.push('no chin cut off');
  const einmalig = [];
  liste.forEach((n) => { const t = String(n || '').trim(); if (t && einmalig.indexOf(t) < 0) einmalig.push(t); });
  let text = einmalig.join(', ');
  if (text.length > NEG_MAX) text = schneide(text, NEG_MAX);
  return text.replace(/[ ,;.]+$/, '');
}
export function compiliere(wahl) {
  const w = bereinige(wahl);
  return 'POS: ' + buildPrompt(w) + '\nNEG: ' + buildNegative(w);
}
export function nurNegativ(w) { return buildNegative(w); }
export function pruefen(wahl) {
  const w = bereinige(wahl);
  const p = zielVon(w);
  const fehler = [];
  const prompt = buildPrompt(w);
  const neg = buildNegative(w);
  const kopf = prompt.split(' ').slice(0, 40).join(' ');
  if (prompt.length > GRENZE) fehler.push('POS ueber ' + GRENZE);
  if (neg.length > NEG_MAX) fehler.push('NEG ueber ' + NEG_MAX);
  if (!/[.!?]$/.test(prompt)) fehler.push('POS ohne Abschluss');
  if (!/POV|macro|third person|tripod/.test(kopf)) fehler.push('Kamera nicht vorn');
  if (!/lies|kneels|stands|sits|bends|straddles|braces|is lifted/.test(kopf)) fehler.push('Achse nicht vorn');
  if (!/inside|anus|in her mouth|between her thighs|on her vulva|glans|nipple|entrance|clitoris|on her chest/.test(kopf)) fehler.push('Kontakt nicht vorn');
  if (!/occlusion failure/.test(neg)) fehler.push('Okklusions-Negativ fehlt');
  if (quellenFuer(w).indexOf(w.quelle) < 0) fehler.push('Kamera gesperrt');
  if (gesichtFuer(w) && !BILD[w.bild].gesicht) fehler.push('Gesicht fehlt');
  if (SELF_CAMERAS.indexOf(w.quelle) >= 0 && seinImBild(w)) fehler.push('sein Kopf im Bild');
  if (tiefeIndex(w) >= NUR_NAH && WEIT_FERN.indexOf(w.winkel) >= 0) fehler.push('weiter Winkel bei Tiefe');
  if (p.povSperre && SELF_CAMERAS.indexOf(w.quelle) >= 0) fehler.push('POV gesperrt');
  return { fehler: fehler, prompt: prompt, neg: neg, laenge: prompt.length, negLaenge: neg.length };
}
export function kurz(s, n) { const t = String(s || ''); return t.length > n ? t.slice(0, n - 1) + '…' : t; }
export function plan(wahl) {
  const w = bereinige(wahl);
  return BLOECKE.map((b) => ({ nr: b.nr, feld: b.label, wert: w[b.key] }));
}
export function mitZiel(w, z) { return Object.assign({}, w, { stellung: z }); }
export function grund() { return ''; }
export function startTiefe() { return 'wenig'; }
export function startOrt() { return 'bett'; }
export function startBild(w) { return bildFuer(w)[0] || 'sie_er'; }
export function raumWeit(w) { return w.quelle === 'fern'; }
export function uebersicht() {
  return { stellungen: ids(POSEN).length, quellen: ids(CAMS_ROH).length, winkel: ids(WINKEL).length, felder: BLOECKE.length };
}
export * from './promptBloecke';