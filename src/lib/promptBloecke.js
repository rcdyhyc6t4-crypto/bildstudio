export const ART = {
  vag: { label: 'Vaginal', text: 'he penetrates her vagina', schnitt: 'vag' },
  rei: { label: 'Sie reitet', text: 'she rides him', schnitt: 'vag' },
  an: { label: 'Anal an ihr', text: 'he penetrates her anus', schnitt: 'an' },
  dga: { label: 'Anal von hinten', text: 'he takes her anally from behind', schnitt: 'an' },
  dg: { label: 'Von hinten', text: 'he takes her from behind', schnitt: 'vag' },
  rim: { label: 'Rimming an ihm', text: 'she licks his anus', schnitt: 'tongue_him' },
  rim_ihr: { label: 'Rimming an ihr', text: 'he licks her anus', schnitt: 'tongue' },
  af: { label: 'Fingern an ihr', text: 'he fingers her', schnitt: 'finger' },
  ad: { label: 'Dildo an ihr', text: 'he works a dildo into her', schnitt: 'dildo' },
  as: { label: 'Strap-on', text: 'she pegs him with a strap-on', schnitt: 'strap' },
  hand: { label: 'Handjob', text: 'she strokes his penis with her fist', schnitt: 'hand' },
  oral: { label: 'Blasen', text: 'she takes his penis in her mouth', schnitt: 'oral' },
  lecken: { label: 'Lecken', text: 'he licks her vulva', schnitt: 'tongue' },
  brueste: { label: 'Brueste', text: 'he kneads her breasts', schnitt: 'breast' },
  schenkel: { label: 'Schenkelverkehr', text: 'he thrusts between her closed thighs', schnitt: 'thigh' },
  solo: { label: 'Solo', text: 'she touches herself', schnitt: 'finger' },
  zwei: { label: 'Zwei Maenner', text: 'two men take her at once', schnitt: 'vag' },
  fahrer: { label: 'Sie faehrt', text: 'she drives the car', schnitt: 'hand' },
  beifa: { label: 'Sie als Beifahrerin', text: 'she sits in the passenger seat', schnitt: 'hand' }
};
export const LEER_ART = { label: 'ohne Angabe', text: '', schnitt: 'vag' };
export const ART_SAFE = new Proxy(ART, { get: (t, k) => (typeof k === 'string' ? t[k] : undefined) || LEER_ART });
export const ART_ORDER = Object.keys(ART);
export function alsListe(map) { return Object.keys(map).map((k) => ({ id: k, label: map[k].label })); }

export const CAMS_ROH = {
  pov: { label: 'POV, Handy in seiner Hand', text: 'POV from his right hand', anker: 'his thighs along the bottom edge', nah: true },
  pov_bauch: { label: 'POV ueber den Bauch', text: 'POV over his own belly', anker: 'his belly and chest along the bottom edge', nah: true },
  macro: { label: 'Makro', text: 'macro shot, very close on the contact', anker: 'no faces in frame', nah: true },
  cam_third: { label: 'Dritte Person', text: 'a third person holds the phone beside them', anker: 'both bodies fully in frame', nah: false },
  fern: { label: 'Stativ', text: 'the phone stands on a tripod with remote shutter', anker: 'both bodies fully in frame, room visible', nah: false }
};
export const LEER_CAM = { label: 'frei', text: '', anker: '', nah: false };
export const CAMS = new Proxy(CAMS_ROH, { get: (t, k) => (typeof k === 'string' ? t[k] : undefined) || LEER_CAM });
export const QUELLEN = Object.keys(CAMS_ROH).map((id) => ({ id, label: CAMS_ROH[id].label }));
export function quelleIndex(id) { const i = QUELLEN.findIndex((q) => q.id === id); return i < 0 ? 0 : i; }
export const SELF_CAMERAS = ['pov', 'pov_bauch'];
export const POV_ACHSEN = ['pov', 'pov_bauch'];
export const OHNE_FERN = ['pov', 'pov_bauch', 'macro', 'cam_third'];
export const NAH_CAMS = ['macro'];
export const WEIT_CAMS = ['fern'];
export const THIRD_CAMERAS = ['cam_third'];
export const FERN_CAMERAS = ['fern'];
export const SOURCE_CAMERAS = ['pov', 'pov_bauch', 'macro', 'cam_third', 'fern'];

export const WINKEL = {
  normal: { label: 'normal', text: '', grad: 0, neg: '' },
  leicht_oben: { label: 'leicht von oben', text: 'tilted 15 degrees down', grad: 15, neg: '' },
  oben: { label: 'von oben', text: 'high, tilted 45 degrees down', grad: 45, neg: 'no low angle' },
  unten: { label: 'von unten', text: 'low, tilted 20 degrees up', grad: -20, neg: 'no view from above' },
  seitlich: { label: 'seitlich', text: 'at a right angle to them', grad: 0, neg: '' },
  rueck: { label: 'von hinten', text: 'from behind her shoulder', grad: 10, neg: '' },
  nah: { label: 'nah', text: 'close to the contact', grad: 10, neg: '' },
  weit: { label: 'weit', text: 'further back, room visible', grad: 5, neg: '' }
};
export const WEIT_FERN = ['weit', 'oben'];
export const VON_OBEN = ['oben'];
export const NUR_NAH = 2;
export const GRENZE = 1000;
export const NEG_MAX = 600;

export const BILD = {
  sie_ganz: { label: 'sie, ganze Figur', text: 'her whole body in frame', personen: 1, gesicht: false },
  sie_oberkoerper: { label: 'sie, Oberkoerper', text: 'her upper body and face in frame', personen: 1, gesicht: true },
  sie_gesicht: { label: 'ihr Gesicht', text: 'her face fills the frame', personen: 1, gesicht: true },
  sie_er: { label: 'beide', text: 'both of them in frame', personen: 2, gesicht: false },
  sie_er_kopf: { label: 'beide, ihr Gesicht', text: 'both in frame, her full face visible with chin', personen: 2, gesicht: true },
  sie_er_ohne: { label: 'beide, ohne sein Gesicht', text: 'both in frame, his head out of frame', personen: 2, gesicht: false },
  sie_kontakt: { label: 'Kontaktstelle', text: 'tight on the contact, bodies cropped around it', personen: 2, gesicht: false },
  nur_er: { label: 'nur er', text: 'only him in frame', personen: 1, gesicht: false },
  sie_ohne_ihn: { label: 'nur sie', text: 'only her in frame', personen: 1, gesicht: false },
  zwei_maenner: { label: 'sie und zwei Maenner', text: 'her and two men in frame', personen: 3, gesicht: false }
};

export const ANSCHNITT = {
  ganz: { label: 'ganze Figur', text: 'full figure from head to toe', neg: '' },
  oberkoerper: { label: 'Oberkoerper', text: 'from the hips up', neg: 'no lower legs in frame' },
  gesicht: { label: 'Gesicht', text: 'her face and shoulders, chin included', neg: 'no chin cut off' },
  kontakt: { label: 'Kontakt', text: 'cropped tight around the contact point', neg: '' }
};
export const ANSCHNITT_TEXT = Object.keys(ANSCHNITT).reduce((o, k) => { o[k] = ANSCHNITT[k].text; return o; }, {});
export const ANSCHNITT_NEG = Object.keys(ANSCHNITT).reduce((o, k) => { o[k] = ANSCHNITT[k].neg; return o; }, {});

export const GESICHT_SIE = 'her full face visible with chin, eyes toward the lens';
export const GESICHT_ER = 'his full face visible with chin';
export const GESICHT = { sie: GESICHT_SIE, er: GESICHT_ER };
export const KOERPER = {
  normal: { label: 'normal', text: 'her normal build' },
  schlank: { label: 'schlank', text: 'her slim build' },
  sportlich: { label: 'sportlich', text: 'her firm athletic build' },
  kurvig: { label: 'kurvig', text: 'her curvy build' },
  kraeftig: { label: 'kraeftig', text: 'her strong full build' },
  weich: { label: 'weich', text: 'her soft build' }
};
export const KOERPER_SATZ = 'his body is the body from the reference photos, same build and skin';
export const TRENN = 'clear light edge and contact shadow where skin meets skin, limbs stay separate';

export const HANDFESSELN = 'handfesseln';
export const GRIFF = {
  frei: { label: 'frei', text: 'her hands free' },
  haare: { label: 'in den Haaren', text: 'his hand in her hair' },
  huefte: { label: 'an der Huefte', text: 'his hand gripping her hip' },
  halsband: { label: 'am Halsband', text: 'his hand on her collar' },
  handfesseln: { label: 'Handfesseln vorn', text: 'her wrists bound in front with a soft strap', fessel: true },
  haende_hinten: { label: 'Haende hinten', text: 'her wrists bound behind her back', fessel: true },
  spreizstab: { label: 'Spreizstab', text: 'a spreader bar holds her ankles apart', fessel: true },
  augenbinde: { label: 'Augenbinde', text: 'a blindfold over her eyes', fessel: true, gesichtSperre: true }
};
export const HAENDE = { frei: GRIFF.frei, haare: GRIFF.haare, huefte: GRIFF.huefte, halsband: GRIFF.halsband, handfesseln: GRIFF.handfesseln };
export const FESSELN = { keine: { label: 'keine', text: '' }, handfesseln: GRIFF.handfesseln, haende_hinten: GRIFF.haende_hinten, spreizstab: GRIFF.spreizstab, augenbinde: GRIFF.augenbinde };

export const KLEIDUNG = {
  nackt: { label: 'nackt', text: 'both fully naked' },
  oben_an: { label: 'oben an', text: 'her top still on, pulled up' },
  unten_an: { label: 'unten an', text: 'her panties still on, pulled aside' },
  oben_und_unten_an: { label: 'oben und unten an', text: 'top and panties on, both pulled aside' },
  handschuhe: { label: 'Handschuhe', text: 'she wears thin gloves' },
  socken: { label: 'Socken', text: 'she wears socks' },
  schuhe: { label: 'Schuhe', text: 'she still wears her shoes' }
};

export const WERKZEUGE = {
  keine: { label: 'keins', text: '' },
  dildo: { label: 'Dildo', text: 'a realistic dildo, round tip first, base pointing away' },
  vibrator: { label: 'Vibrator', text: 'a small vibrator pressed on her' },
  plug: { label: 'Plug', text: 'a metal plug in her anus, round base outside' },
  eis: { label: 'Eiswuerfel', text: 'an ice cube melting on her skin' }
};

export const ORTE = {
  bett: { label: 'Bett', text: 'on the bed, crumpled sheet' },
  sofa: { label: 'Sofa', text: 'on the sofa' },
  boden: { label: 'Boden', text: 'on the floor' },
  teppich: { label: 'Teppich', text: 'on a thick rug' },
  tisch: { label: 'Tisch', text: 'on the kitchen table' },
  kueche: { label: 'Kueche', text: 'in the kitchen' },
  dusche: { label: 'Dusche', text: 'in the running shower, water on the tiles' },
  badewanne: { label: 'Badewanne', text: 'in the bathtub' },
  wasch: { label: 'Waschmaschine', text: 'on top of the washing machine' },
  treppe: { label: 'Treppe', text: 'on the stairs' },
  fenster: { label: 'Fenster', text: 'at the window, backlight behind' },
  balkon: { label: 'Balkon', text: 'on the balcony' },
  terrasse: { label: 'Terrasse', text: 'on the terrace' },
  garten: { label: 'Garten', text: 'in the garden between plants' },
  wald: { label: 'Wald', text: 'in the forest on a mossy floor' },
  strand: { label: 'Strand', text: 'on the beach sand near the water' },
  wiese: { label: 'Wiese', text: 'on a meadow in tall grass' },
  pool: { label: 'Poolrand', text: 'at the pool edge' },
  auto: { label: 'Auto', text: 'inside the car' },
  buero: { label: 'Buero', text: 'in a small office' }
};

export const STIL = {
  amateur_handy: { label: 'Amateur Handy', text: 'amateur phone photo, slight noise, honest skin, no retouching' },
  tageslicht: { label: 'Tageslicht', text: 'flat daylight' },
  fensterlicht: { label: 'Fensterlicht', text: 'soft window light from the side' },
  abendlicht: { label: 'Abendlicht', text: 'warm low evening light' },
  kerze: { label: 'Kerzenlicht', text: 'candle light, deep shadows' },
  blitz: { label: 'Blitz', text: 'direct on camera flash, hard shadow behind' },
  golden_hour: { label: 'Goldene Stunde', text: 'low golden sun, long shadows' }
};
export const LOOKS = STIL;
export const LICHT = { tageslicht: STIL.tageslicht, fensterlicht: STIL.fensterlicht, abendlicht: STIL.abendlicht, kerze: STIL.kerze, blitz: STIL.blitz };
export const AUFNAHME = { handy_hoch: { label: 'Handy hochkant', text: 'vertical phone framing' }, handy_quer: { label: 'Handy quer', text: 'horizontal phone framing' }, selfie: { label: 'Selfie', text: 'held out at arms length' }, stativ: { label: 'Stativ', text: 'steady tripod framing' }, freund: { label: 'Freund filmt', text: 'filmed by a friend, slightly shaky' } };

export const FLUESSIG = {
  nichts: { label: 'nichts', text: '' },
  feucht: { label: 'feucht', text: 'she is wet, soft sheen' },
  nass: { label: 'nass', text: 'wet enough to glisten' },
  oel: { label: 'Oel', text: 'oil sheen on skin' },
  creme: { label: 'Creme', text: 'white cream at the contact' },
  sperma: { label: 'Sperma', text: 'fresh thick white semen' }
};

export const NEG_BASIS = 'wrong perspective, eye-level shot, side by side, reversed roles, merged limbs, extra limbs, floating, occlusion failure, next to instead of inside';
export const NEGREF = 'no 3d render, no cartoon, no plastic skin, no airbrushing';
export const NEGPOV = 'no his own head in frame, no arm across the lens';
export const NEGFERN = 'no visible phone, no hand on a camera';
export const NEGPENIS = 'no pubic hair, no hair on shaft or scrotum';
export const NEGACHSE = 'no shaft in front of her belly, no gap between bodies, no floating penis';
export const NEGDILDO = 'no second dildo, no suction cup in view';
export const NEGFLUID = 'no exaggerated puddle';
export const NEGHEIMLICH = 'no studio backdrop';

export const D_PENIS = {
  spitze: { label: 'Spitze', text: 'only the glans at her entrance', neg: 'no shaft inside yet' },
  wenig: { label: 'wenig', text: 'the first third of his shaft inside her', neg: '' },
  haelfte: { label: 'haelfte', text: 'half of his shaft inside her, her vulva on the lower half', neg: 'no shaft in front of her belly' },
  weit: { label: 'weit', text: 'most of his shaft inside her, her vulva near his base', neg: 'no shaft in front of her belly' },
  ganz: { label: 'ganz', text: 'his shaft buried to the base, her vulva on his base', neg: 'no shaft visible outside her' },
  anschlag: { label: 'Anschlag', text: 'pressed in to the hilt, his pelvis flat on her, her labia around the base', neg: 'no shaft visible outside her' }
};
export const D_FINGER = {
  spitze: { label: 'Spitze', text: 'one fingertip at her entrance', neg: '' },
  wenig: { label: 'wenig', text: 'one finger to the first knuckle inside her', neg: '' },
  haelfte: { label: 'haelfte', text: 'one finger halfway inside her', neg: '' },
  weit: { label: 'weit', text: 'two fingers deep inside her', neg: '' },
  ganz: { label: 'ganz', text: 'two fingers buried to the knuckles, palm flat on her', neg: 'no fingers outside' },
  anschlag: { label: 'Anschlag', text: 'three fingers to the knuckles, her vulva on his palm', neg: 'no fingers outside' }
};
export const D_DILDO = {
  spitze: { label: 'Spitze', text: 'the round tip at her entrance', neg: 'no base in view' },
  wenig: { label: 'wenig', text: 'the tip and first third inside her', neg: '' },
  haelfte: { label: 'haelfte', text: 'half of the dildo inside her', neg: '' },
  weit: { label: 'weit', text: 'most of the dildo inside her', neg: '' },
  ganz: { label: 'ganz', text: 'the dildo buried to its base', neg: 'no shaft outside her' },
  anschlag: { label: 'Anschlag', text: 'pressed in to the base, his knuckles on her', neg: 'no shaft outside her' }
};
export const D_ZUNGE = {
  spitze: { label: 'Spitze', text: 'tongue tip on her clitoris', neg: '' },
  wenig: { label: 'wenig', text: 'his flat tongue on her vulva', neg: '' },
  haelfte: { label: 'haelfte', text: 'his tongue pressed into her entrance', neg: '' },
  weit: { label: 'weit', text: 'his tongue deep inside her', neg: '' },
  ganz: { label: 'ganz', text: 'his mouth sealed on her, tongue deep, chin wet', neg: 'no gap between mouth and her' },
  anschlag: { label: 'Anschlag', text: 'his whole mouth on her, nose against her mound', neg: 'no gap between mouth and her' }
};
export const D_ZUNGE_HIM = {
  spitze: { label: 'Spitze', text: 'tongue tip on his anus', neg: '' },
  wenig: { label: 'wenig', text: 'her flat tongue on his anus', neg: '' },
  haelfte: { label: 'haelfte', text: 'her tongue pressed on his anus, lips close', neg: '' },
  weit: { label: 'weit', text: 'her tongue just inside him', neg: '' },
  ganz: { label: 'ganz', text: 'her mouth sealed on him, tongue inside', neg: 'no gap between mouth and him' },
  anschlag: { label: 'Anschlag', text: 'her face pressed into him, nose on his skin', neg: 'no gap between mouth and him' }
};
export const D_ORAL = {
  spitze: { label: 'Spitze', text: 'her lips only on the glans', neg: '' },
  wenig: { label: 'wenig', text: 'glans and a little shaft in her mouth', neg: '' },
  haelfte: { label: 'haelfte', text: 'half of his shaft in her mouth', neg: '' },
  weit: { label: 'weit', text: 'most of his shaft in her mouth', neg: '' },
  ganz: { label: 'ganz', text: 'his shaft to the base in her mouth, nose on his skin', neg: 'no shaft outside her mouth' },
  anschlag: { label: 'Anschlag', text: 'pressed to the base, lips at his pubic bone', neg: 'no shaft outside her mouth' }
};
export const D_HAND = {
  spitze: { label: 'Spitze', text: 'her fingers loose around the glans', neg: '' },
  wenig: { label: 'wenig', text: 'her fist on the upper third', neg: '' },
  haelfte: { label: 'haelfte', text: 'her fist on the middle of the shaft', neg: '' },
  weit: { label: 'weit', text: 'her fist low on the shaft, thumb over the glans', neg: '' },
  ganz: { label: 'ganz', text: 'her fist at his base, glans exposed', neg: '' },
  anschlag: { label: 'Anschlag', text: 'her fist tight at the base, other hand cupping his scrotum', neg: '' }
};
export const D_BRUST = {
  spitze: { label: 'Spitze', text: 'fingertips on her nipple', neg: '' },
  wenig: { label: 'wenig', text: 'his palm on one breast', neg: '' },
  haelfte: { label: 'haelfte', text: 'he squeezes both breasts', neg: '' },
  weit: { label: 'weit', text: 'he kneads them, nipples hard', neg: '' },
  ganz: { label: 'ganz', text: 'he pulls her to his chest by the breasts', neg: '' },
  anschlag: { label: 'Anschlag', text: 'his mouth on one nipple, hand on the other breast', neg: '' }
};
export const D_SCHENKEL = {
  spitze: { label: 'Spitze', text: 'the shaft at the top between her thighs', neg: '' },
  wenig: { label: 'wenig', text: 'the first way between her thighs', neg: '' },
  haelfte: { label: 'haelfte', text: 'half his shaft between her pressed thighs', neg: '' },
  weit: { label: 'weit', text: 'deep between her thighs, glans showing in front', neg: '' },
  ganz: { label: 'ganz', text: 'pressed against her from behind, shaft fully between her thighs', neg: '' },
  anschlag: { label: 'Anschlag', text: 'pressed in to the hilt between her thighs, legs clamped', neg: '' }
};
export const D_STRAP = {
  spitze: { label: 'Spitze', text: 'the tip at his anus', neg: 'no harness straps in front' },
  wenig: { label: 'wenig', text: 'the tip just inside him', neg: '' },
  haelfte: { label: 'haelfte', text: 'half of the strap-on inside him', neg: '' },
  weit: { label: 'weit', text: 'most of it inside him', neg: '' },
  ganz: { label: 'ganz', text: 'buried to the harness', neg: 'no shaft outside him' },
  anschlag: { label: 'Anschlag', text: 'she is pressed on him, harness flat on his skin', neg: 'no shaft outside him' }
};
export const D_FINGER_HIM = {
  spitze: { label: 'Spitze', text: 'one fingertip at his anus', neg: '' },
  wenig: { label: 'wenig', text: 'one finger to the first knuckle inside him', neg: '' },
  haelfte: { label: 'haelfte', text: 'one finger halfway inside him', neg: '' },
  weit: { label: 'weit', text: 'two fingers inside him', neg: '' },
  ganz: { label: 'ganz', text: 'two fingers buried, palm on him', neg: '' },
  anschlag: { label: 'Anschlag', text: 'two fingers to the knuckles', neg: '' }
};
export const D_DILDO_HIM = D_FINGER_HIM;

const W_VAG = ['normal', 'leicht_oben', 'oben', 'unten', 'seitlich', 'nah', 'weit'];
const W_REI = ['normal', 'leicht_oben', 'unten', 'seitlich', 'nah'];
const W_AN = ['normal', 'leicht_oben', 'seitlich', 'rueck', 'nah', 'unten'];
const W_DG = ['normal', 'leicht_oben', 'seitlich', 'rueck', 'nah'];
const W_RIM = ['normal', 'seitlich', 'leicht_oben', 'rueck', 'nah'];
const W_RIM_IHR = ['normal', 'seitlich', 'leicht_oben', 'nah'];
const W_AF = ['normal', 'leicht_oben', 'seitlich', 'nah', 'unten'];
const W_AD = ['normal', 'leicht_oben', 'seitlich', 'nah'];
const W_AS = ['normal', 'seitlich', 'leicht_oben', 'rueck', 'nah'];
const W_HAND = ['normal', 'leicht_oben', 'seitlich', 'nah'];
const W_ORAL = ['normal', 'leicht_oben', 'seitlich', 'nah', 'unten'];
const W_LECK = ['normal', 'seitlich', 'leicht_oben', 'nah'];
const W_SOLO = ['normal', 'leicht_oben', 'seitlich', 'nah'];
const W_ZWEI = ['normal', 'leicht_oben', 'seitlich', 'weit'];
const W_AUTO = ['normal', 'seitlich', 'leicht_oben', 'nah'];

export const POSEN = {
  vag: { label: 'Rueckenlage', sie: 'lies on her back', er: 'kneels above her between her thighs', auflage: 'the mattress', art: 'vag', bild: 'sie_er', gesicht: false, winkel: W_VAG },
  vag_loeffel: { label: 'Loeeffelchen', sie: 'lies on her side', er: 'lies behind her, her top leg lifted', auflage: 'the mattress', art: 'vag', bild: 'sie_er', gesicht: false, winkel: W_VAG },
  vag_bauch: { label: 'Sie auf dem Bauch', sie: 'lies face down', er: 'lies on top of her between her legs', auflage: 'the mattress', art: 'vag', bild: 'sie_er', gesicht: false, winkel: W_VAG },
  vag_kante: { label: 'Bettkante', sie: 'lies on her back at the bed edge', er: 'stands in front of her, feet on the floor', auflage: 'the mattress edge', art: 'vag', bild: 'sie_er', gesicht: false, winkel: W_VAG },
  vag_sessel: { label: 'Im Sessel', sie: 'sits deep in an armchair', er: 'kneels over her on the seat', auflage: 'the chair seat', art: 'vag', bild: 'sie_er', gesicht: false, winkel: W_VAG },
  vag_treppe: { label: 'Auf der Treppe', sie: 'sits on a stair', er: 'kneels between her knees', auflage: 'the step', art: 'vag', bild: 'sie_er', gesicht: false, winkel: W_VAG },
  vag_wasch: { label: 'Auf der Waschmaschine', sie: 'sits on the washer', er: 'stands between her thighs', auflage: 'the washer lid', art: 'vag', bild: 'sie_er', gesicht: false, winkel: W_VAG },
  vag_rueckbank: { label: 'Auf der Rueckbank', sie: 'lies on the back seat', er: 'lies over her', auflage: 'the seat', art: 'vag', bild: 'sie_er', gesicht: false, winkel: W_VAG },
  vag_wand: { label: 'An der Wand', sie: 'stands at the wall, one leg up', er: 'stands pressed against her', auflage: 'the wall', art: 'vag', bild: 'sie_er', gesicht: false, winkel: W_VAG },
  vag_eng: { label: 'Eng aneinander', sie: 'kneels upright facing him', er: 'kneels upright, chest to chest with her', auflage: 'her knees on the mattress', art: 'vag', bild: 'sie_er', gesicht: false, winkel: W_VAG },
  vag_sitz: { label: 'Sie sitzt auf ihm', sie: 'sits in his lap facing him', er: 'sits with his back against the headboard', auflage: 'his lap', art: 'vag', bild: 'sie_er', gesicht: false, winkel: W_VAG },
  vag_stehen_bett: { label: 'Im Stehen am Bett', sie: 'bends over the bed', er: 'stands behind her', auflage: 'her forearms on the mattress', art: 'vag', bild: 'sie_er', gesicht: false, winkel: W_VAG },
  vag_stehen_wand: { label: 'Im Stehen an der Wand', sie: 'is lifted at the wall, legs around him', er: 'stands holding her up', auflage: 'her back on the wall', art: 'vag', bild: 'sie_er', gesicht: false, winkel: W_VAG },
  vag_fenster: { label: 'Am Fenster', sie: 'braces on the window sill', er: 'stands behind her', auflage: 'her hands on the sill', art: 'vag', bild: 'sie_er', gesicht: false, winkel: W_VAG },
  vag_auto: { label: 'Eng im Auto', sie: 'straddles him in the driver seat', er: 'sits in the driver seat', auflage: 'the seat', art: 'vag', bild: 'sie_er', gesicht: false, winkel: W_VAG },
  vag_dusche: { label: 'Eng in der Dusche', sie: 'is lifted in the shower, legs around him', er: 'stands holding her', auflage: 'her back on the tiles', art: 'vag', bild: 'sie_er', gesicht: false, winkel: W_VAG },
  reiten: { label: 'Sie reitet', sie: 'sits upright on him, hands on his chest', er: 'lies beneath her', auflage: 'her knees on the mattress', art: 'rei', bild: 'sie_er_kopf', gesicht: true, winkel: W_REI },
  rei_vorgebeugt: { label: 'Reiten, vorgebeugt', sie: 'rides leaning forward on his chest', er: 'lies beneath her', auflage: 'the mattress', art: 'rei', bild: 'sie_er_kopf', gesicht: true, winkel: W_REI },
  rei_zurueck: { label: 'Reiten, zurueckgelehnt', sie: 'rides leaned back, hands behind her', er: 'lies beneath her', auflage: 'the mattress', art: 'rei', bild: 'sie_er_kopf', gesicht: true, winkel: W_REI },
  rei_sitz_vorn: { label: 'Reiten im Sitzen', sie: 'rides him sitting up, foreheads close', er: 'sits up, back free', auflage: 'her knees on the mattress', art: 'rei', bild: 'sie_er_kopf', gesicht: true, winkel: W_REI },
  rei_sitz_hinten: { label: 'Reiten, er zurueckgelehnt', sie: 'rides him facing him', er: 'sits leaned back on his hands', auflage: 'the mattress', art: 'rei', bild: 'sie_er_kopf', gesicht: true, winkel: W_REI },
  rei_kante: { label: 'Reiten an der Kante', sie: 'rides him at the bed edge, feet on the floor', er: 'lies at the bed edge', auflage: 'her feet on the floor', art: 'rei', bild: 'sie_er_kopf', gesicht: true, winkel: W_REI },
  rei_stuhl: { label: 'Reiten auf dem Stuhl', sie: 'straddles him on a chair', er: 'sits on the chair', auflage: 'her knees on the chair', art: 'rei', bild: 'sie_er_kopf', gesicht: true, winkel: W_REI },
  anal: { label: 'Anal auf dem Ruecken', sie: 'lies on her back, knees high', er: 'kneels above her', auflage: 'the mattress', art: 'an', bild: 'sie_er', gesicht: false, winkel: W_AN },
  an_vier: { label: 'Anal, Vierfuessler', sie: 'is on all fours', er: 'kneels behind her', auflage: 'her forearms and knees', art: 'an', bild: 'sie_er', gesicht: false, winkel: W_AN },
  an_ruecken: { label: 'Anal, Beine hoch', sie: 'lies on her back, legs over his shoulders', er: 'kneels above her', auflage: 'the mattress', art: 'an', bild: 'sie_er', gesicht: false, winkel: W_AN },
  an_bauch: { label: 'Anal, sie flach', sie: 'lies face down, hips on a pillow', er: 'lies over her', auflage: 'her hips on the pillow', art: 'an', bild: 'sie_er', gesicht: false, winkel: W_AN },
  an_loeffel: { label: 'Anal im Loeeffelchen', sie: 'lies on her side', er: 'lies behind her', auflage: 'the mattress', art: 'an', bild: 'sie_er', gesicht: false, winkel: W_AN },
  an_kante: { label: 'Anal an der Kante', sie: 'lies at the bed edge', er: 'stands in front of her', auflage: 'the mattress edge', art: 'an', bild: 'sie_er', gesicht: false, winkel: W_AN },
  dga: { label: 'Anal von hinten', sie: 'is on all fours', er: 'kneels behind her, hands on her hips', auflage: 'her forearms and knees', art: 'dga', bild: 'sie_er', gesicht: false, winkel: W_DG },
  dga_kniend: { label: 'Anal von hinten, kniend', sie: 'kneels low on her elbows', er: 'kneels behind her', auflage: 'her elbows and knees', art: 'dga', bild: 'sie_er', gesicht: false, winkel: W_DG },
  dga_stehen: { label: 'Anal im Stehen', sie: 'bends forward, hands on the table', er: 'stands behind her', auflage: 'her hands on the table', art: 'dga', bild: 'sie_er', gesicht: false, winkel: W_DG },
  dga_bauch: { label: 'Anal, sie flach', sie: 'lies flat, hips raised', er: 'lies over her', auflage: 'the mattress', art: 'dga', bild: 'sie_er', gesicht: false, winkel: W_DG },
  dga_wand: { label: 'Anal an der Wand', sie: 'braces on the wall', er: 'stands behind her', auflage: 'her hands on the wall', art: 'dga', bild: 'sie_er', gesicht: false, winkel: W_DG },
  doggy: { label: 'Doggy', sie: 'is on all fours', er: 'kneels behind her', auflage: 'her forearms and knees', art: 'dg', bild: 'sie_er', gesicht: false, winkel: W_DG },
  dg_kniend: { label: 'Doggy, beide kniend', sie: 'kneels on her elbows', er: 'kneels behind her', auflage: 'her elbows and knees', art: 'dg', bild: 'sie_er', gesicht: false, winkel: W_DG },
  dg_stehen: { label: 'Von hinten im Stehen', sie: 'bends over the table', er: 'stands behind her', auflage: 'her forearms on the table', art: 'dg', bild: 'sie_er', gesicht: false, winkel: W_DG },
  dg_bauch: { label: 'Von hinten, sie flach', sie: 'lies flat on her stomach', er: 'lies over her', auflage: 'the mattress', art: 'dg', bild: 'sie_er', gesicht: false, winkel: W_DG },
  dg_kante: { label: 'Von hinten an der Kante', sie: 'bends over the bed edge', er: 'stands behind her', auflage: 'her chest on the mattress', art: 'dg', bild: 'sie_er', gesicht: false, winkel: W_DG },
  rim: { label: 'Rimming an ihm', sie: 'kneels behind him, head low', er: 'is on all fours, hips raised', auflage: 'his forearms and knees', art: 'rim', bild: 'sie_er_kopf', gesicht: true, winkel: W_RIM },
  rim_vier: { label: 'Rimming, er auf den Ellbogen', sie: 'kneels behind him', er: 'braces on his elbows', auflage: 'his elbows and knees', art: 'rim', bild: 'sie_er_kopf', gesicht: true, winkel: W_RIM },
  rim_kante: { label: 'Rimming an der Kante', sie: 'kneels on the floor behind him', er: 'kneels at the bed edge, hips up', auflage: 'his knees on the mattress', art: 'rim', bild: 'sie_er_kopf', gesicht: true, winkel: W_RIM },
  rim_bauch: { label: 'Rimming, er flach', sie: 'kneels behind him', er: 'lies flat, hips raised on a pillow', auflage: 'his hips on the pillow', art: 'rim', bild: 'sie_er_kopf', gesicht: true, winkel: W_RIM },
  rim_ihr: { label: 'Rimming an ihr', sie: 'is on all fours', er: 'kneels behind her, head low', auflage: 'her forearms and knees', art: 'rim_ihr', bild: 'sie_er', gesicht: false, winkel: W_RIM_IHR },
  rim_ihr_kante: { label: 'Rimming an ihr, Kante', sie: 'bends over the bed edge', er: 'kneels on the floor behind her', auflage: 'her chest on the mattress', art: 'rim_ihr', bild: 'sie_er', gesicht: false, winkel: W_RIM_IHR },
  fingern: { label: 'Fingern auf dem Ruecken', sie: 'lies on her back', er: 'sits beside her hip', auflage: 'the mattress', art: 'af', bild: 'sie_er', gesicht: false, winkel: W_AF },
  af_vier: { label: 'Fingern von hinten', sie: 'is on all fours', er: 'kneels behind her', auflage: 'her forearms and knees', art: 'af', bild: 'sie_er', gesicht: false, winkel: W_AF },
  af_ruecken: { label: 'Fingern, Knie hoch', sie: 'lies on her back, knees up', er: 'kneels beside her', auflage: 'the mattress', art: 'af', bild: 'sie_er', gesicht: false, winkel: W_AF },
  af_kante: { label: 'Fingern an der Kante', sie: 'sits at the bed edge', er: 'kneels in front of her', auflage: 'the mattress edge', art: 'af', bild: 'sie_er', gesicht: false, winkel: W_AF },
  af_sitz: { label: 'Fingern im Sitzen', sie: 'sits between his legs, leaning back', er: 'sits behind her, back to the wall', auflage: 'his chest', art: 'af', bild: 'sie_er', gesicht: false, winkel: W_AF },
  dildo: { label: 'Dildo auf dem Ruecken', sie: 'lies on her back', er: 'kneels between her thighs', auflage: 'the mattress', art: 'ad', bild: 'sie_er', gesicht: false, winkel: W_AD },
  ad_vier: { label: 'Dildo von hinten', sie: 'is on all fours', er: 'kneels behind her', auflage: 'her forearms and knees', art: 'ad', bild: 'sie_er', gesicht: false, winkel: W_AD },
  ad_ruecken: { label: 'Dildo, Knie hoch', sie: 'lies on her back, knees up', er: 'kneels between her thighs', auflage: 'the mattress', art: 'ad', bild: 'sie_er', gesicht: false, winkel: W_AD },
  ad_kante: { label: 'Dildo an der Kante', sie: 'lies at the bed edge', er: 'stands in front of her', auflage: 'the mattress edge', art: 'ad', bild: 'sie_er', gesicht: false, winkel: W_AD },
  strap: { label: 'Strap-on', sie: 'kneels behind him, harness on', er: 'is on all fours', auflage: 'his forearms and knees', art: 'as', bild: 'sie_er_kopf', gesicht: true, winkel: W_AS },
  as_vier: { label: 'Strap-on, er tief', sie: 'kneels behind him', er: 'braces low on his elbows', auflage: 'his elbows and knees', art: 'as', bild: 'sie_er_kopf', gesicht: true, winkel: W_AS },
  as_ruecken: { label: 'Strap-on, er auf dem Ruecken', sie: 'kneels over him', er: 'lies on his back, legs up', auflage: 'the mattress', art: 'as', bild: 'sie_er_kopf', gesicht: true, winkel: W_AS },
  as_kante: { label: 'Strap-on an der Kante', sie: 'stands behind him', er: 'kneels at the bed edge', auflage: 'his knees on the mattress', art: 'as', bild: 'sie_er_kopf', gesicht: true, winkel: W_AS },
  hand: { label: 'Handjob im Sitzen', sie: 'sits beside his hip', er: 'lies on his back', auflage: 'the mattress', art: 'hand', bild: 'sie_er', gesicht: false, winkel: W_HAND },
  hand_du_stehst: { label: 'Handjob, er steht', sie: 'kneels in front of him', er: 'stands', auflage: 'his feet on the floor', art: 'hand', bild: 'sie_er', gesicht: false, winkel: W_HAND },
  hand_du_liegst: { label: 'Handjob, er liegt', sie: 'sits beside him', er: 'lies on his back', auflage: 'the mattress', art: 'hand', bild: 'sie_er', gesicht: false, winkel: W_HAND },
  hand_beide: { label: 'Handjob, beide Haende', sie: 'sits beside him, both hands on him', er: 'lies on his back', auflage: 'the mattress', art: 'hand', bild: 'sie_er', gesicht: false, winkel: W_HAND },
  fahrer: { label: 'Handjob beim Fahren', sie: 'reaches over from the passenger seat', er: 'sits driving, one hand on the wheel', auflage: 'the passenger seat', art: 'fahrer', bild: 'sie_er', gesicht: false, winkel: W_AUTO },
  beifa: { label: 'Handjob als Beifahrerin', sie: 'sits in the passenger seat, turned to him', er: 'sits driving', auflage: 'the passenger seat', art: 'beifa', bild: 'sie_er', gesicht: false, winkel: W_AUTO },
  oral: { label: 'Blasen im Knien', sie: 'kneels between his legs', er: 'sits on the bed edge', auflage: 'her knees on the floor', art: 'oral', bild: 'sie_er_kopf', gesicht: true, winkel: W_ORAL },
  oral_kniend: { label: 'Blasen, er steht', sie: 'kneels in front of him', er: 'stands', auflage: 'her knees on the floor', art: 'oral', bild: 'sie_er_kopf', gesicht: true, winkel: W_ORAL },
  oral_sitz: { label: 'Blasen im Sitzen', sie: 'kneels between his knees', er: 'sits on the bed edge', auflage: 'her knees on the mattress', art: 'oral', bild: 'sie_er_kopf', gesicht: true, winkel: W_ORAL },
  oral_liegend: { label: 'Blasen, er liegt', sie: 'lies beside his hip, head down', er: 'lies on his back', auflage: 'the mattress', art: 'oral', bild: 'sie_er_kopf', gesicht: true, winkel: W_ORAL },
  lecken: { label: 'Lecken auf dem Ruecken', sie: 'lies on her back, knees apart', er: 'lies between her thighs, head down', auflage: 'the mattress', art: 'lecken', bild: 'sie_er', gesicht: false, winkel: W_LECK },
  lecken_sitz: { label: 'Lecken im Sitzen', sie: 'sits at the bed edge, leaning back', er: 'kneels in front of her', auflage: 'the mattress edge', art: 'lecken', bild: 'sie_er', gesicht: false, winkel: W_LECK },
  lecken_kante: { label: 'Lecken an der Kante', sie: 'lies at the bed edge', er: 'kneels on the floor in front of her', auflage: 'the mattress edge', art: 'lecken', bild: 'sie_er', gesicht: false, winkel: W_LECK },
  brueste: { label: 'Brueste im Sitzen', sie: 'sits in his lap, back to his chest', er: 'sits behind her', auflage: 'his chest', art: 'brueste', bild: 'sie_er', gesicht: false, winkel: W_HAND },
  brueste_sitz: { label: 'Brueste, sie sitzt vor ihm', sie: 'sits between his legs', er: 'sits behind her, back to the wall', auflage: 'his chest', art: 'brueste', bild: 'sie_er', gesicht: false, winkel: W_HAND },
  brueste_wand: { label: 'Brueste an der Wand', sie: 'stands at the wall', er: 'stands behind her', auflage: 'the wall', art: 'brueste', bild: 'sie_er', gesicht: false, winkel: W_HAND },
  schenkel: { label: 'Schenkelverkehr im Liegen', sie: 'lies on her side, thighs closed', er: 'lies behind her', auflage: 'the mattress', art: 'schenkel', bild: 'sie_er', gesicht: false, winkel: W_HAND },
  schenkel_sitz: { label: 'Schenkelverkehr im Sitzen', sie: 'sits in his lap, thighs closed', er: 'sits behind her', auflage: 'his lap', art: 'schenkel', bild: 'sie_er', gesicht: false, winkel: W_HAND },
  schenkel_wand: { label: 'Schenkelverkehr an der Wand', sie: 'stands at the wall, thighs closed', er: 'stands behind her', auflage: 'the wall', art: 'schenkel', bild: 'sie_er', gesicht: false, winkel: W_HAND },
  solo: { label: 'Solo auf dem Bett', sie: 'lies on the bed, one hand between her thighs', er: 'is not in frame', auflage: 'the mattress', art: 'solo', bild: 'sie_ganz', gesicht: false, winkel: W_SOLO },
  solo_sitz: { label: 'Solo im Sitzen', sie: 'sits with her back to the headboard', er: 'is not in frame', auflage: 'the headboard', art: 'solo', bild: 'sie_ganz', gesicht: false, winkel: W_SOLO },
  solo_bauch: { label: 'Solo auf dem Bauch', sie: 'lies on her stomach, hand beneath her', er: 'is not in frame', auflage: 'the mattress', art: 'solo', bild: 'sie_ganz', gesicht: false, winkel: W_SOLO },
  zwei_maenner: { label: 'Zwei Maenner', sie: 'is between them', er: 'one lies beneath her, one kneels behind her', auflage: 'the mattress', art: 'zwei', bild: 'zwei_maenner', gesicht: false, winkel: W_ZWEI },
  zwei_maenner_sitz: { label: 'Zwei Maenner im Sitzen', sie: 'sits on one, leaning back on the other', er: 'one sits beneath her, one stands in front', auflage: 'the lap of the lower man', art: 'zwei', bild: 'zwei_maenner', gesicht: false, winkel: W_ZWEI },
  zwei_maenner_kante: { label: 'Zwei Maenner an der Kante', sie: 'lies at the bed edge between them', er: 'one stands in front, one kneels behind', auflage: 'the mattress edge', art: 'zwei', bild: 'zwei_maenner', gesicht: false, winkel: W_ZWEI }
};
export const POSE = new Proxy(POSEN, { get: (t, k) => (typeof k === 'string' ? t[k] : undefined) || POSEN.vag });
['rim', 'rim_vier', 'rim_kante', 'rim_bauch', 'rim_ihr', 'rim_ihr_kante', 'as', 'as_vier', 'as_ruecken', 'as_kante', 'fahrer'].forEach(function (k) { POSEN[k].povSperre = true; });
export const STUHL = ['vag_sessel', 'rei_stuhl'];
export const TIE = ['vag_eng', 'vag_sitz'];

export const BLOECKE = [
  { key: 'handlung', nr: 1, label: 'Handlung' },
  { key: 'stellung', nr: 2, label: 'Stellung' },
  { key: 'tiefe', nr: 3, label: 'Tiefe' },
  { key: 'quelle', nr: 4, label: 'Kamera' },
  { key: 'winkel', nr: 5, label: 'Winkel' },
  { key: 'bild', nr: 6, label: 'Personen' },
  { key: 'griff', nr: 7, label: 'Haende und Fesseln' },
  { key: 'kleidung', nr: 8, label: 'Kleidung' },
  { key: 'werkzeuge', nr: 9, label: 'Werkzeug' },
  { key: 'ort', nr: 10, label: 'Ort' },
  { key: 'stil', nr: 11, label: 'Licht und Stil' },
  { key: 'fluessig', nr: 12, label: 'Fluessigkeit' },
  { key: 'zusatz', nr: 13, label: 'Zusatz' },
  { key: 'negativ', nr: 14, label: 'Negativ' }
];
export const LEER = {
  handlung: 'vag', stellung: 'vag', tiefe: 'wenig', quelle: 'pov', winkel: 'normal',
  bild: 'sie_er', griff: 'frei', kleidung: 'nackt', werkzeuge: 'keine', ort: 'bett',
  stil: 'amateur_handy', fluessig: 'nichts', zusatz: '', negativ: '',
  haende: 'frei', fesseln: 'keine', anschnitt: 'ganz', aufnahme: 'handy_hoch', look: 'amateur_handy', koerper: 'normal'
};

// ---- Kompatibilitaet fuer aeltere Import-Zeilen ----
export const EN = Object.keys(ART).reduce((o, k) => { o[k] = ART[k].text; return o; }, {});
export const ENG = EN;
export const KAMERA_MAP = {
  pov_nah: 'pov', pov_tief: 'pov', pov_hinten: 'pov', pov_zurueck: 'pov',
  cam_third_tief: 'cam_third', cam_third_hoch: 'cam_third', cam_rueck: 'cam_third',
  fern_seitlich: 'fern', macro: 'macro', pov: 'pov', pov_bauch: 'pov_bauch',
  cam_third: 'cam_third', fern: 'fern'
};