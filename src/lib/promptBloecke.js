// promptBloecke.js – Daten und Texte
export const ART = {
  vag: { label: 'Vaginal', text: 'he penetrates her vagina' },
  rei: { label: 'Sie reitet', text: 'she rides him, he lies beneath her' },
  an: { label: 'Anal an ihr', text: 'he penetrates her anus' },
  dga: { label: 'Anal von hinten', text: 'he takes her from behind, anal' },
  dg: { label: 'Von hinten', text: 'he takes her from behind' },
  rim: { label: 'Rimming an ihm', text: 'she licks his anus' },
  rim_ihr: { label: 'Rimming an ihr', text: 'he licks her anus' },
  af: { label: 'Fingern an ihr', text: 'he fingers her' },
  ad: { label: 'Dildo an ihr', text: 'he works a dildo into her' },
  as: { label: 'Strap-on', text: 'she pegs him with a strap-on' },
  hand: { label: 'Handjob', text: 'she strokes his penis with her hand' },
  oral: { label: 'Blasen', text: 'she takes his penis in her mouth' },
  lecken: { label: 'Lecken', text: 'he licks her vulva' },
  brueste: { label: 'Brueste', text: 'he plays with her breasts' },
  schenkel: { label: 'Schenkelverkehr', text: 'he thrusts between her closed thighs' },
  solo: { label: 'Solo', text: 'she touches herself' },
  zwei: { label: 'Zwei Maenner', text: 'two men take her at once' },
  fahrer: { label: 'Sie faehrt', text: 'she drives the car' },
  beifa: { label: 'Sie als Beifahrerin', text: 'she sits in the passenger seat' }
};
export const LEER_ART = { label: 'ohne Angabe', text: '' };
export const ART_SAFE = new Proxy(ART, { get: (t, k) => (typeof k === 'string' ? t[k] : undefined) || LEER_ART });
export const ART_ORDER = Object.keys(ART);
export function alsListe(map) { return Object.keys(map).map((k) => ({ id: k, label: map[k].label })); }

export const CAMS_ROH = {
  pov: { label: 'POV, Handy in seiner Hand', text: 'shot from his own point of view, the phone held in his hand', eigen: true, nah: true },
  pov_bauch: { label: 'POV ueber den Bauch', text: 'POV down over his own belly, his torso along the lower edge', eigen: true, nah: true },
  pov_tief: { label: 'POV tief an der Huefte', text: 'POV from low at his hip, tilted slightly down onto the contact point', eigen: true, nah: true },
  pov_hinten: { label: 'POV von hinten', text: 'POV from behind, looking over her back', eigen: true, nah: true },
  pov_zurueck: { label: 'POV zurueckgelehnt', text: 'POV from a leaned back seat, looking down along his own body', eigen: true, nah: true },
  pov_nah: { label: 'POV ganz nah', text: 'POV held tight on the contact point', eigen: true, nah: true },
  macro: { label: 'Makro', text: 'macro shot, extreme close up on the contact point', eigen: false, nah: true },
  cam_third: { label: 'Dritte Person', text: 'a third person holds the camera beside them', eigen: false, nah: false },
  cam_third_tief: { label: 'Dritte Person von unten', text: 'a third person films from low at the mattress edge', eigen: false, nah: false },
  cam_third_hoch: { label: 'Dritte Person von oben', text: 'a third person films from standing height looking down', eigen: false, nah: false },
  cam_rueck: { label: 'Dritte Person von hinten', text: 'a third person films from behind her shoulder', eigen: false, nah: false },
  fern: { label: 'Fernausloeser', text: 'the phone stands on a tripod, triggered by remote', eigen: false, nah: false },
  fern_seitlich: { label: 'Stativ seitlich', text: 'the phone stands on a tripod to the side', eigen: false, nah: false }
};
export const LEER_CAM = { label: 'frei', text: '', eigen: false, nah: false };
export const CAMS = new Proxy(CAMS_ROH, { get: (t, k) => (typeof k === 'string' ? t[k] : undefined) || LEER_CAM });
export const QUELLEN = Object.keys(CAMS_ROH).map((id) => ({ id, label: CAMS_ROH[id].label }));
export function quelleIndex(id) { const i = QUELLEN.findIndex((q) => q.id === id); return i < 0 ? 0 : i; }
export const SELF_CAMERAS = ['pov', 'pov_bauch', 'pov_tief', 'pov_hinten', 'pov_zurueck', 'pov_nah'];
export const THIRD_CAMERAS = ['cam_third', 'cam_third_tief', 'cam_third_hoch', 'cam_rueck'];
export const FERN_CAMERAS = ['fern', 'fern_seitlich'];
export const SOURCE_CAMERAS = SELF_CAMERAS.concat(THIRD_CAMERAS, FERN_CAMERAS);

export const WINKEL = {
  normal: { label: 'normal', text: '', neg: '' },
  leicht_oben: { label: 'leicht von oben', text: 'camera slightly above eye level', neg: '' },
  oben: { label: 'von oben', text: 'camera above, looking down', neg: 'no low angle' },
  von_oben: { label: 'steil von oben', text: 'camera high above, looking straight down', neg: 'no eye level view' },
  schraeg_oben: { label: 'schraeg von oben', text: 'camera high on a diagonal', neg: '' },
  augenhoehe: { label: 'auf Augenhoehe', text: 'camera at eye level', neg: '' },
  leicht_unten: { label: 'leicht von unten', text: 'camera slightly below the action', neg: '' },
  unten: { label: 'von unten', text: 'camera low, looking up', neg: 'no view from above' },
  low: { label: 'tief am Boden', text: 'camera resting very low at the surface', neg: 'no view from above' },
  seitlich: { label: 'seitlich', text: 'camera at a right angle to them', neg: '' },
  rueck: { label: 'von hinten', text: 'camera behind her', neg: '' },
  ueber_schulter: { label: 'ueber die Schulter', text: 'camera over her shoulder toward the contact', neg: '' },
  nah: { label: 'nah dran', text: 'camera close to the contact point', neg: '' },
  weit: { label: 'weit', text: 'camera further back, room visible', neg: '' },
  total: { label: 'total', text: 'wide total shot of the whole scene', neg: '' }
};
export const NAH_CAMS = ['nah', 'seitlich', 'unten'];
export const NUR_NAH = 2;
export const WEIT_CAMS = ['fern', 'fern_seitlich', 'cam_third', 'cam_third_hoch'];
export const WEIT_FERN = ['weit', 'total', 'oben', 'von_oben'];
export const VON_OBEN = ['oben', 'von_oben', 'schraeg_oben'];

export const BILD = {
  sie_ganz: { label: 'sie, ganze Figur', text: 'her whole body in frame', personen: 1, gesicht: false },
  sie_oberkoerper: { label: 'sie, Oberkoerper', text: 'her upper body and face in frame', personen: 1, gesicht: true },
  sie_gesicht: { label: 'ihr Gesicht', text: 'her face fills the frame', personen: 1, gesicht: true },
  sie_er: { label: 'beide', text: 'both of them in frame', personen: 2, gesicht: false },
  sie_er_kopf: { label: 'beide, ihr Gesicht', text: 'both of them, her full face clearly visible', personen: 2, gesicht: true },
  sie_er_ohne: { label: 'beide, ohne sein Gesicht', text: 'both of them, his head out of frame', personen: 2, gesicht: false },
  sie_kontakt: { label: 'Kontaktstelle', text: 'tight on the point where they connect', personen: 2, gesicht: false },
  nur_er: { label: 'nur er', text: 'only him in frame', personen: 1, gesicht: false },
  sie_ohne_ihn: { label: 'nur sie', text: 'only her in frame', personen: 1, gesicht: false },
  zwei_maenner: { label: 'sie und zwei Maenner', text: 'her and two men in frame', personen: 3, gesicht: false }
};

export const ANSCHNITT = {
  ganz: { label: 'ganze Figur', text: 'full figure from head to toe', neg: '' },
  oberkoerper: { label: 'Oberkoerper', text: 'from the hips up', neg: 'no lower legs in frame' },
  gesicht: { label: 'Gesicht', text: 'her face and shoulders, chin included', neg: 'no chin cut off at the bottom edge' },
  kontakt: { label: 'Kontakt', text: 'cropped tight around the contact point', neg: '' }
};
export const ANSCHNITT_TEXT = Object.keys(ANSCHNITT).reduce((o, k) => { o[k] = ANSCHNITT[k].text; return o; }, {});
export const ANSCHNITT_NEG = Object.keys(ANSCHNITT).reduce((o, k) => { o[k] = ANSCHNITT[k].neg; return o; }, {});

export const GESICHT = {
  sie: 'her full face visible including the chin, eyes open toward the lens',
  er: 'his full face visible including the chin'
};
export const KOERPER = 'his body is the real body from the reference photos, same build, same skin, no model look';
export const KLEIDUNG = {
  nackt: { label: 'nackt', text: 'both fully naked' },
  oben_an: { label: 'oben an', text: 'she still wears her top, pulled up' },
  unten_an: { label: 'unten an', text: 'she still wears her panties, pulled aside' },
  bh: { label: 'BH', text: 'she wears a bra, cups pulled down' },
  slip: { label: 'Slip', text: 'she wears a slip, pulled to one side' },
  hemd_offen: { label: 'Hemd offen', text: 'his shirt hangs open on her' },
  kleid_hoch: { label: 'Kleid hoch', text: 'her dress is pushed up to her waist' },
  handschuhe: { label: 'Handschuhe', text: 'she wears thin gloves' },
  socken: { label: 'Socken', text: 'she wears socks' },
  schuhe: { label: 'Schuhe', text: 'she still wears her shoes' }
};
export const HANDFESSELN = 'handfesseln';
export const HAENDE = {
  frei: { label: 'frei', text: 'her hands free' },
  haare: { label: 'in den Haaren', text: 'one of his hands in her hair' },
  huefte: { label: 'an der Huefte', text: 'his hand gripping her hip' },
  halsband: { label: 'am Halsband', text: 'his hand on her collar' },
  handfesseln: { label: 'Handfesseln', text: 'her wrists bound together in front' }
};
export const FESSELN = {
  keine: { label: 'keine', text: '' },
  handfesseln: { label: 'Handfesseln', text: 'her wrists bound together in front with a soft strap' },
  fesseln_hinten: { label: 'Haende hinten', text: 'her wrists bound behind her back' },
  spreizstab: { label: 'Spreizstab', text: 'a spreader bar holds her ankles apart' },
  augenbinde: { label: 'Augenbinde', text: 'a blindfold over her eyes' }
};
export const WERKZEUGE = {
  keine: { label: 'keins', text: '' },
  dildo: { label: 'Dildo', text: 'a realistic dildo, round tip first, suction base pointing away' },
  vibrator: { label: 'Vibrator', text: 'a small vibrator held against her' },
  plug: { label: 'Plug', text: 'a metal plug seated in her anus, round base outside' },
  strap: { label: 'Strap-on', text: 'a strap-on harness with a realistic dildo' },
  eis: { label: 'Eiswuerfel', text: 'an ice cube melting on her skin' },
  oel: { label: 'Oel', text: 'a bottle of oil on the sheet' }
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
  fenster: { label: 'Fenster', text: 'at the window, daylight behind' },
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
export const LOOKS = {
  amateur_handy: { label: 'Amateur Handy', text: 'amateur phone photo, slight noise, honest skin texture, no retouching' },
  tageslicht: { label: 'Tageslicht', text: 'flat daylight' },
  abendlicht: { label: 'Abendlicht', text: 'warm evening light' },
  kerze: { label: 'Kerzenlicht', text: 'candle light, deep shadows' },
  blitz: { label: 'Blitz', text: 'direct on camera flash, hard shadow behind' },
  golden_hour: { label: 'Goldene Stunde', text: 'low golden sun, long shadows' }
};
export const LICHT = {
  tageslicht: { label: 'Tageslicht', text: 'even daylight from the side' },
  fensterlicht: { label: 'Fensterlicht', text: 'soft window light' },
  lampe: { label: 'Lampe', text: 'single warm lamp' },
  kerze: { label: 'Kerze', text: 'flickering candle light' },
  blitz: { label: 'Blitz', text: 'on camera flash' }
};
export const FLUESSIG = {
  nichts: { label: 'nichts', text: '' },
  feucht: { label: 'feucht', text: 'she is visibly wet, a soft sheen' },
  nass: { label: 'nass', text: 'wet enough to glisten, thin strings' },
  oel: { label: 'Oel', text: 'oil sheen on skin' },
  creme: { label: 'Creme', text: 'white cream smeared at the contact' },
  sperma: { label: 'Sperma', text: 'fresh semen, thick and white' }
};
export const AUFNAHME = {
  handy_hoch: { label: 'Handy hochkant', text: 'vertical phone framing' },
  handy_quer: { label: 'Handy quer', text: 'horizontal phone framing' },
  selfie: { label: 'Selfie', text: 'held out at arms length' },
  stativ: { label: 'Stativ', text: 'steady tripod framing' },
  freund: { label: 'Freund filmt', text: 'filmed by a friend, slightly shaky' }
};

export const NEGREF = 'no 3d render, no cartoon, no plastic skin, no airbrushing';
export const NEGPOV = 'no his own head in frame, no arm across the lens';
export const NEGFERN = 'no visible phone in frame, no hands on a camera';
export const NEGPENIS = 'no pubic hair, no hair on shaft or scrotum';
export const NEGACHSE = 'no shaft standing in front of her belly, no gap between their bodies, no floating penis';
export const NEGDILDO = 'no second dildo, no suction cup in view';
export const NEGFLUID = 'no exaggerated puddle, no dripping everywhere';
export const NEGHEIMLICH = 'no studio backdrop, no seamless paper';

export const D_PENIS = {
  spitze: { label: 'Spitze', text: 'only the tip is at her entrance, the glans just touching her labia', neg: 'no shaft inside yet' },
  wenig: { label: 'wenig', text: 'the first third of his shaft is inside her', neg: '' },
  haelfte: { label: 'haelfte', text: 'half of his shaft is inside her, her vulva on the lower half', neg: 'no shaft in front of her belly' },
  weit: { label: 'weit', text: 'most of his shaft is inside her, her vulva close to his base', neg: 'no shaft in front of her belly' },
  ganz: { label: 'ganz', text: 'his shaft is buried to the base, her vulva sits on his base, only his scrotum touches her', neg: 'no visible shaft outside her' },
  anschlag: { label: 'Anschlag', text: 'he is pressed in to the hilt, his pelvis flat against her, her labia stretched around the base', neg: 'no visible shaft outside her' }
};
export const D_FINGER = {
  spitze: { label: 'Spitze', text: 'one fingertip at her entrance', neg: '' },
  wenig: { label: 'wenig', text: 'one finger up to the first knuckle inside her', neg: '' },
  haelfte: { label: 'haelfte', text: 'one finger halfway inside her', neg: '' },
  weit: { label: 'weit', text: 'two fingers deep inside her', neg: '' },
  ganz: { label: 'ganz', text: 'two fingers buried to the knuckles, palm flat on her', neg: 'no fingers outside' },
  anschlag: { label: 'Anschlag', text: 'three fingers pressed in to the knuckles, her vulva against his palm', neg: 'no fingers outside' }
};
export const D_DILDO = {
  spitze: { label: 'Spitze', text: 'the round tip rests at her entrance', neg: 'no suction base in view' },
  wenig: { label: 'wenig', text: 'the tip and first third of the dildo are inside her', neg: '' },
  haelfte: { label: 'haelfte', text: 'half of the dildo is inside her', neg: '' },
  weit: { label: 'weit', text: 'most of the dildo is inside her', neg: '' },
  ganz: { label: 'ganz', text: 'the dildo is buried to its base, her vulva around the shaft', neg: 'no shaft outside her' },
  anschlag: { label: 'Anschlag', text: 'the dildo is pressed in to its base, his knuckles against her', neg: 'no shaft outside her' }
};
export const D_ZUNGE = {
  spitze: { label: 'Spitze', text: 'the very tip of her tongue touches her clitoris', neg: '' },
  wenig: { label: 'wenig', text: 'his tongue lies flat on her vulva', neg: '' },
  haelfte: { label: 'haelfte', text: 'his tongue pressed into her entrance', neg: '' },
  weit: { label: 'weit', text: 'his tongue pushed deep into her', neg: '' },
  ganz: { label: 'ganz', text: 'his mouth sealed on her, tongue deep, chin wet', neg: 'no gap between mouth and her' },
  anschlag: { label: 'Anschlag', text: 'his whole mouth pressed on her, nose against her mound', neg: 'no gap between mouth and her' }
};
export const D_ZUNGE_HIM = {
  spitze: { label: 'Spitze', text: 'the tip of her tongue touches his anus', neg: '' },
  wenig: { label: 'wenig', text: 'her flat tongue lies on his anus', neg: '' },
  haelfte: { label: 'haelfte', text: 'her tongue pressed against his anus, lips close', neg: '' },
  weit: { label: 'weit', text: 'her tongue pushed just inside him', neg: '' },
  ganz: { label: 'ganz', text: 'her mouth sealed on him, tongue inside', neg: 'no gap between mouth and him' },
  anschlag: { label: 'Anschlag', text: 'her face pressed into him, nose against his skin', neg: 'no gap between mouth and him' }
};
export const D_ORAL = {
  spitze: { label: 'Spitze', text: 'her lips only on the glans', neg: '' },
  wenig: { label: 'wenig', text: 'the glans and a little of the shaft in her mouth', neg: '' },
  haelfte: { label: 'haelfte', text: 'half of his shaft in her mouth', neg: '' },
  weit: { label: 'weit', text: 'most of his shaft in her mouth', neg: '' },
  ganz: { label: 'ganz', text: 'his shaft down to the base in her mouth, her nose at his skin', neg: 'no shaft outside her mouth' },
  anschlag: { label: 'Anschlag', text: 'she is pressed down to the base, lips at his pubic bone', neg: 'no shaft outside her mouth' }
};
export const D_HAND = {
  spitze: { label: 'Spitze', text: 'her fingers closed loosely around the glans', neg: '' },
  wenig: { label: 'wenig', text: 'her fist around the upper third', neg: '' },
  haelfte: { label: 'haelfte', text: 'her fist around the middle of the shaft', neg: '' },
  weit: { label: 'weit', text: 'her fist low on the shaft, thumb over the glans', neg: '' },
  ganz: { label: 'ganz', text: 'her fist at his base, the glans fully exposed', neg: '' },
  anschlag: { label: 'Anschlag', text: 'her fist tight at the base, other hand cupping his scrotum', neg: '' }
};
export const D_BRUST = {
  spitze: { label: 'Spitze', text: 'his fingertips on her nipple', neg: '' },
  wenig: { label: 'wenig', text: 'his palm on one breast', neg: '' },
  haelfte: { label: 'haelfte', text: 'he squeezes both breasts', neg: '' },
  weit: { label: 'weit', text: 'he kneads them, nipples hard', neg: '' },
  ganz: { label: 'ganz', text: 'he pulls her against his chest by the breasts', neg: '' },
  anschlag: { label: 'Anschlag', text: 'his mouth on one nipple, hand on the other breast', neg: '' }
};
export const D_SCHENKEL = {
  spitze: { label: 'Spitze', text: 'the shaft lies between her thighs at the top', neg: '' },
  wenig: { label: 'wenig', text: 'he pushes the first way between her thighs', neg: '' },
  haelfte: { label: 'haelfte', text: 'half his shaft is between her pressed thighs', neg: '' },
  weit: { label: 'weit', text: 'he thrusts deep between her thighs, glans showing in front', neg: '' },
  ganz: { label: 'ganz', text: 'he is pressed against her from behind, shaft fully between her thighs', neg: '' },
  anschlag: { label: 'Anschlag', text: 'he is pressed in to the hilt between her thighs, her legs clamped', neg: '' }
};
export const D_STRAP = {
  spitze: { label: 'Spitze', text: 'the tip of the strap-on rests at his anus', neg: 'no harness straps in front' },
  wenig: { label: 'wenig', text: 'the tip is just inside him', neg: '' },
  haelfte: { label: 'haelfte', text: 'half of the strap-on is inside him', neg: '' },
  weit: { label: 'weit', text: 'most of it is inside him', neg: '' },
  ganz: { label: 'ganz', text: 'the strap-on is buried to the harness', neg: 'no shaft outside him' },
  anschlag: { label: 'Anschlag', text: 'she is pressed against him, harness flat on his skin', neg: 'no shaft outside him' }
};
export const D_FINGER_HIM = {
  spitze: { label: 'Spitze', text: 'one fingertip at his anus', neg: '' },
  wenig: { label: 'wenig', text: 'one finger to the first knuckle inside him', neg: '' },
  haelfte: { label: 'haelfte', text: 'one finger halfway inside him', neg: '' },
  weit: { label: 'weit', text: 'two fingers inside him', neg: '' },
  ganz: { label: 'ganz', text: 'two fingers buried, palm flat on him', neg: '' },
  anschlag: { label: 'Anschlag', text: 'two fingers pressed in to the knuckles', neg: '' }
};
export const D_DILDO_HIM = {
  spitze: { label: 'Spitze', text: 'the round tip at his anus', neg: '' },
  wenig: { label: 'wenig', text: 'the tip just inside him', neg: '' },
  haelfte: { label: 'haelfte', text: 'half the dildo inside him', neg: '' },
  weit: { label: 'weit', text: 'most of the dildo inside him', neg: '' },
  ganz: { label: 'ganz', text: 'the dildo buried to its base', neg: '' },
  anschlag: { label: 'Anschlag', text: 'the dildo pressed in to the base, his knuckles on his skin', neg: '' }
};

const ACHSEN = {
  vag: { art: 'vag', bild: 'sie_er', gesicht: false, winkel: ['normal', 'leicht_oben', 'augenhoehe', 'seitlich', 'nah', 'unten'], neg: [] },
  rei: { art: 'rei', bild: 'sie_er_kopf', gesicht: true, winkel: ['normal', 'leicht_oben', 'augenhoehe', 'unten', 'seitlich'], neg: ['no shaft standing in front of her belly'] },
  dg: { art: 'dg', bild: 'sie_er', gesicht: false, winkel: ['normal', 'leicht_oben', 'seitlich', 'rueck', 'nah', 'unten'], neg: [] },
  dga: { art: 'dga', bild: 'sie_er', gesicht: false, winkel: ['normal', 'leicht_oben', 'seitlich', 'rueck', 'nah'], neg: [] },
  an: { art: 'an', bild: 'sie_er', gesicht: false, winkel: ['normal', 'leicht_oben', 'seitlich', 'rueck', 'nah', 'unten'], neg: [] },
  rim: { art: 'rim', bild: 'sie_er_kopf', gesicht: true, winkel: ['normal', 'seitlich', 'leicht_oben', 'rueck', 'nah', 'low'], neg: ['no scrotum hanging over his anus'] },
  rim_ihr: { art: 'rim_ihr', bild: 'sie_er', gesicht: false, winkel: ['normal', 'seitlich', 'leicht_oben', 'nah', 'low'], neg: [] },
  af: { art: 'af', bild: 'sie_er', gesicht: false, winkel: ['normal', 'leicht_oben', 'seitlich', 'nah', 'unten'], neg: [] },
  ad: { art: 'ad', bild: 'sie_er', gesicht: false, winkel: ['normal', 'leicht_oben', 'seitlich', 'nah'], neg: [] },
  as: { art: 'as', bild: 'sie_er_kopf', gesicht: true, winkel: ['normal', 'seitlich', 'leicht_oben', 'rueck', 'nah'], neg: ['no harness straps across her face'] },
  hand: { art: 'hand', bild: 'sie_er', gesicht: false, winkel: ['normal', 'leicht_oben', 'seitlich', 'nah', 'augenhoehe'], neg: ['no bent glans, no swollen shaft under her fist'] },
  fahrer: { art: 'fahrer', bild: 'sie_er', gesicht: false, winkel: ['normal', 'seitlich', 'leicht_oben', 'nah'], neg: [] },
  beifa: { art: 'beifa', bild: 'sie_er', gesicht: false, winkel: ['normal', 'seitlich', 'leicht_oben', 'nah'], neg: [] },
  oral: { art: 'oral', bild: 'sie_er_kopf', gesicht: true, winkel: ['normal', 'leicht_oben', 'seitlich', 'nah', 'unten'], neg: [] },
  lecken: { art: 'lecken', bild: 'sie_er', gesicht: false, winkel: ['normal', 'seitlich', 'leicht_oben', 'nah', 'low'], neg: [] },
  brueste: { art: 'brueste', bild: 'sie_er', gesicht: false, winkel: ['normal', 'leicht_oben', 'augenhoehe', 'nah'], neg: [] },
  schenkel: { art: 'schenkel', bild: 'sie_er', gesicht: false, winkel: ['normal', 'leicht_oben', 'seitlich', 'nah'], neg: [] },
  solo: { art: 'solo', bild: 'sie_ganz', gesicht: false, winkel: ['normal', 'leicht_oben', 'augenhoehe', 'seitlich', 'nah'], neg: [] },
  zwei: { art: 'zwei', bild: 'zwei_maenner', gesicht: false, winkel: ['normal', 'leicht_oben', 'seitlich', 'weit'], neg: [] },
  stehen: { art: 'vag', bild: 'sie_er', gesicht: false, winkel: ['normal', 'augenhoehe', 'seitlich', 'leicht_unten'], neg: [] },
  tie: { art: 'vag', bild: 'sie_er_kopf', gesicht: true, winkel: ['normal', 'leicht_oben', 'nah', 'augenhoehe'], neg: [] },
  eng: { art: 'vag', bild: 'sie_er', gesicht: false, winkel: ['normal', 'leicht_oben', 'seitlich', 'nah'], neg: [] }
};

const ROH = [
  ['vag', 'Sie liegt auf dem Ruecken, er ueber ihr', 'she lies on her back, he kneels between her thighs', 'vag'],
  ['vag_missionar', 'Missionar', 'he lies on top of her, her legs around his hips', 'vag'],
  ['vag_loeffel', 'Loeeffelchen', 'both on their sides, he behind her, her top leg lifted', 'vag'],
  ['vag_bauch', 'Sie auf dem Bauch', 'she lies face down, he on top between her legs', 'vag'],
  ['vag_kante', 'Bettkante', 'she lies on her back at the bed edge, he stands in front', 'vag'],
  ['vag_sessel', 'Im Sessel', 'she sits deep in an armchair, he over her', 'vag'],
  ['vag_treppe', 'Auf der Treppe', 'she sits on a stair, he between her knees', 'vag'],
  ['vag_wasch', 'Auf der Waschmaschine', 'she sits on the washer, he stands between her thighs', 'vag'],
  ['vag_rueckbank', 'Auf der Rueckbank', 'she lies on the back seat, he over her', 'vag'],
  ['vag_macro', 'Makro Kontakt', 'only the contact point, no faces', 'vag'],
  ['vag_wand', 'An der Wand', 'she is pressed to the wall, one leg up', 'vag'],
  ['vag_bett_kante', 'Sie kniet an der Bettkante', 'she kneels at the edge of the bed, he behind', 'vag'],
  ['vag_eng', 'Eng aneinander', 'both kneeling upright, chest to chest, close', 'vag'],
  ['vag_sitz', 'Sie sitzt auf ihm', 'she sits in his lap facing him', 'vag'],
  ['reiten', 'Sie reitet', 'she rides him, upright, hands on his chest', 'rei'],
  ['rei_liegend_vorn', 'Reiten, vorgebeugt', 'she rides him leaning forward over his chest', 'rei'],
  ['rei_liegend_hinten', 'Reiten, zurueckgelehnt', 'she rides him leaned back, hands behind her', 'rei'],
  ['rei_sitzend_vorn', 'Reiten im Sitzen', 'she rides him while he sits up, foreheads close', 'rei'],
  ['rei_sitzend_hinten', 'Reiten, er sitzt zurueckgelehnt', 'he sits leaned back, she rides facing him', 'rei'],
  ['rei_kante_vorn', 'Reiten an der Kante', 'she rides him at the bed edge, feet on the floor', 'rei'],
  ['rei_macro', 'Reiten Makro', 'the contact point only, her hips over his', 'rei'],
  ['rei_stuhl', 'Reiten auf dem Stuhl', 'she straddles him on a chair', 'rei'],
  ['doggy', 'Doggy', 'she is on all fours, he behind her', 'dg'],
  ['dg_kniend', 'Doggy, beide kniend', 'both kneeling, she braced on her elbows', 'dg'],
  ['dg_stehen', 'Von hinten im Stehen', 'both standing, she braced on the table', 'dg'],
  ['dg_bauch', 'Von hinten, sie flach', 'she lies flat on her stomach, he over her', 'dg'],
  ['dg_kante', 'Von hinten an der Kante', 'she bent over the bed edge, he behind', 'dg'],
  ['dg_macro', 'Von hinten Makro', 'the contact point only', 'dg'],
  ['dga', 'Anal von hinten', 'she is on all fours, he enters her anus', 'dga'],
  ['dga_kniend', 'Anal von hinten, kniend', 'both kneeling, he holds her hip', 'dga'],
  ['dga_stehen', 'Anal im Stehen', 'both standing, she bent forward', 'dga'],
  ['dga_bauch', 'Anal, sie flach', 'she lies flat, he over her', 'dga'],
  ['dga_macro', 'Anal Makro', 'the contact point only', 'dga'],
  ['dga_wand', 'Anal an der Wand', 'she is braced on the wall, he behind', 'dga'],
  ['anal', 'Anal auf dem Ruecken', 'she lies on her back, legs high, he enters her anus', 'an'],
  ['an_vier', 'Anal, sie auf dem Vierfuessler', 'she is on all fours, he behind', 'an'],
  ['an_ruecken', 'Anal, sie auf dem Ruecken', 'her legs over his shoulders, he enters her anus', 'an'],
  ['an_bauch', 'Anal, sie auf dem Bauch', 'she lies face down, pillow under her hips', 'an'],
  ['an_loeffel', 'Anal im Loeeffelchen', 'both on their sides, he behind her', 'an'],
  ['an_kante', 'Anal an der Kante', 'she lies at the bed edge, he stands in front', 'an'],
  ['an_macro', 'Anal Makro', 'the contact point only', 'an'],
  ['rim', 'Rimming an ihm', 'he is on all fours, she kneels behind him and licks his anus', 'rim'],
  ['rim_vier', 'Rimming, er auf dem Vierfuessler', 'he braces on elbows, she kneels behind', 'rim'],
  ['rim_kante', 'Rimming an der Kante', 'he kneels at the bed edge, she behind on the floor', 'rim'],
  ['rim_bauch', 'Rimming, er flach', 'he lies flat, hips raised, she kneels behind', 'rim'],
  ['rim_macro', 'Rimming Makro', 'his anus and her tongue only', 'rim'],
  ['rim_ihr', 'Rimming an ihr', 'she is on all fours, he kneels behind and licks her anus', 'rim_ihr'],
  ['fingern', 'Fingern auf dem Ruecken', 'she lies on her back, he sits beside her, fingers in her', 'af'],
  ['af_vier', 'Fingern von hinten', 'she is on all fours, he fingers her from behind', 'af'],
  ['af_ruecken', 'Fingern, sie auf dem Ruecken', 'her knees up, his hand between her thighs', 'af'],
  ['af_kante', 'Fingern an der Kante', 'she sits at the bed edge, he kneels in front', 'af'],
  ['af_macro', 'Fingern Makro', 'his fingers and her vulva only', 'af'],
  ['af_sitz', 'Fingern im Sitzen', 'she sits between his legs, leaning back on him', 'af'],
  ['dildo', 'Dildo auf dem Ruecken', 'she lies on her back, he works the dildo into her', 'ad'],
  ['ad_vier', 'Dildo von hinten', 'she is on all fours, he pushes the dildo in', 'ad'],
  ['ad_ruecken', 'Dildo, sie auf dem Ruecken', 'her knees up, he kneels between', 'ad'],
  ['ad_kante', 'Dildo an der Kante', 'she lies at the edge, he stands in front', 'ad'],
  ['ad_macro', 'Dildo Makro', 'the dildo and her vulva only', 'ad'],
  ['strap', 'Strap-on', 'he is on all fours, she kneels behind with the harness', 'as'],
  ['as_vier', 'Strap-on, er auf dem Vierfuessler', 'he braces low, she behind', 'as'],
  ['as_ruecken', 'Strap-on, er auf dem Ruecken', 'he lies on his back, legs up, she kneels over him', 'as'],
  ['as_kante', 'Strap-on an der Kante', 'he kneels at the bed edge, she stands behind', 'as'],
  ['as_macro', 'Strap-on Makro', 'the harness base and his anus only', 'as'],
  ['as_bett', 'Strap-on im Bett', 'he lies flat, she over him', 'as'],
  ['hand', 'Handjob im Sitzen', 'she sits beside him, fist around his shaft', 'hand'],
  ['hand_du_stehst', 'Handjob, er steht', 'he stands, she kneels in front', 'hand'],
  ['hand_du_liegst', 'Handjob, er liegt', 'he lies on his back, she sits beside him', 'hand'],
  ['hand_beide', 'Handjob mit beiden Haenden', 'both her hands on him', 'hand'],
  ['hand_auto_fahrer', 'Handjob beim Fahren', 'he drives, she reaches over from the passenger seat', 'fahrer'],
  ['hand_auto_beifahrer', 'Handjob als Beifahrerin', 'she sits in the passenger seat and strokes him', 'beifa'],
  ['hand_macro', 'Handjob Makro', 'her fist and his glans only', 'hand'],
  ['oral', 'Blasen im Knien', 'she kneels between his legs and takes him in her mouth', 'oral'],
  ['oral_kniend', 'Blasen, er steht', 'he stands, she kneels in front', 'oral'],
  ['oral_sitz', 'Blasen im Sitzen', 'he sits on the bed edge, she between his knees', 'oral'],
  ['oral_kante', 'Blasen an der Kante', 'he sits at the edge, she on the floor', 'oral'],
  ['oral_macro', 'Blasen Makro', 'her lips and his glans only', 'oral'],
  ['oral_liegend', 'Blasen, er liegt', 'he lies on his back, she lies beside him', 'oral'],
  ['lecken', 'Lecken auf dem Ruecken', 'she lies on her back, he between her thighs, mouth on her', 'lecken'],
  ['lecken_sitz', 'Lecken im Sitzen', 'she sits at the edge, he kneels in front', 'lecken'],
  ['lecken_kante', 'Lecken an der Kante', 'she lies at the edge, he kneels on the floor', 'lecken'],
  ['lecken_macro', 'Lecken Makro', 'his mouth and her vulva only', 'lecken'],
  ['lecken_bett', 'Lecken, sie flach', 'she lies flat, he beside her head down', 'lecken'],
  ['brueste', 'Brueste im Sitzen', 'she sits in his lap, he holds her breasts', 'brueste'],
  ['brueste_sitz', 'Brueste, sie sitzt vor ihm', 'she sits between his legs, back to his chest', 'brueste'],
  ['brueste_wand', 'Brueste an der Wand', 'she stands at the wall, he behind', 'brueste'],
  ['brueste_macro', 'Brueste Makro', 'his hands and her breasts only', 'brueste'],
  ['brueste_liegend', 'Brueste im Liegen', 'she lies beside him, he reaches over', 'brueste'],
  ['schenkel', 'Schenkelverkehr im Liegen', 'both on their sides, his shaft between her thighs', 'schenkel'],
  ['schenkel_sitz', 'Schenkelverkehr im Sitzen', 'she sits in his lap, thighs closed', 'schenkel'],
  ['schenkel_macro', 'Schenkelverkehr Makro', 'the glans between her thighs only', 'schenkel'],
  ['schenkel_wand', 'Schenkelverkehr an der Wand', 'she stands at the wall, thighs closed, he behind', 'schenkel'],
  ['solo', 'Solo auf dem Bett', 'she lies on the bed and touches herself', 'solo'],
  ['solo_sitz', 'Solo im Sitzen', 'she sits with her back to the headboard', 'solo'],
  ['solo_macro', 'Solo Makro', 'her fingers and vulva only', 'solo'],
  ['solo_bett', 'Solo auf dem Bauch', 'she lies on her stomach, hand beneath her', 'solo'],
  ['zwei_maenner', 'Zwei Maenner', 'one man beneath her, one behind her', 'zwei'],
  ['zwei_maenner_sitz', 'Zwei Maenner im Sitzen', 'she sits on one, the other stands in front', 'zwei'],
  ['zwei_maenner_macro', 'Zwei Maenner Makro', 'the double contact only', 'zwei'],
  ['zwei_maenner_kante', 'Zwei Maenner an der Kante', 'she lies at the edge, one in front, one behind', 'zwei'],
  ['stehen_bett', 'Im Stehen am Bett', 'both standing at the bed, she bent over it', 'stehen'],
  ['stehen_wand', 'Im Stehen an der Wand', 'he lifts her at the wall', 'stehen'],
  ['stehen_fenster', 'Im Stehen am Fenster', 'she braced on the window sill', 'stehen'],
  ['tie_missionar', 'Tief im Missionar', 'he lies on her, pressed in to the base', 'tie'],
  ['tie_loeffel', 'Tief im Loeeffelchen', 'both on their sides, he pressed to her', 'tie'],
  ['tie_kante', 'Tief an der Kante', 'she lies at the edge, he pressed in', 'tie'],
  ['eng_auto', 'Eng im Auto', 'she straddles him in the driver seat', 'eng'],
  ['eng_dusche', 'Eng in der Dusche', 'he lifts her in the shower', 'eng']
];

export const POSEN = {};
ROH.forEach(function (r) {
  const key = r[0], label = r[1], text = r[2], a = ACHSEN[r[3]];
  POSEN[key] = {
    key: key, label: label, text: text, art: a.art, bild: a.bild,
    gesichtPflicht: a.gesicht, winkel: a.winkel.slice(), neg: a.neg.slice(),
    povSperre: false
  };
});
['rim', 'rim_vier', 'rim_kante', 'rim_bauch', 'rim_macro', 'rim_ihr', 'as', 'as_vier', 'as_ruecken', 'as_kante', 'as_macro', 'as_bett', 'hand_auto_fahrer'].forEach(function (k) { POSEN[k].povSperre = true; });
export const POSE = new Proxy(POSEN, { get: (t, k) => (typeof k === 'string' ? t[k] : undefined) || POSEN.vag });

export const BLOECKE = [
  { key: 'handlung', nr: 1, label: 'Handlung' },
  { key: 'stellung', nr: 2, label: 'Stellung' },
  { key: 'tiefe', nr: 3, label: 'Tiefe' },
  { key: 'quelle', nr: 4, label: 'Quelle' },
  { key: 'winkel', nr: 5, label: 'Winkel' },
  { key: 'bild', nr: 6, label: 'Bild' },
  { key: 'anschnitt', nr: 7, label: 'Ausschnitt' },
  { key: 'haende', nr: 8, label: 'Haende' },
  { key: 'fesseln', nr: 9, label: 'Fesselung' },
  { key: 'kleidung', nr: 10, label: 'Kleidung' },
  { key: 'werkzeuge', nr: 11, label: 'Werkzeug' },
  { key: 'ort', nr: 12, label: 'Ort' },
  { key: 'look', nr: 13, label: 'Look' },
  { key: 'licht', nr: 14, label: 'Licht' },
  { key: 'fluessig', nr: 15, label: 'Fluessigkeit' },
  { key: 'aufnahme', nr: 16, label: 'Aufnahme' },
  { key: 'zusatz', nr: 17, label: 'Zusatz' },
  { key: 'negativ', nr: 18, label: 'Negativ' }
];
export const LEER = {
  handlung: 'vag', stellung: 'vag', tiefe: 'wenig', quelle: 'pov', winkel: 'normal',
  bild: 'sie_er', anschnitt: 'ganz', haende: 'frei', fesseln: 'keine', kleidung: 'nackt',
  werkzeuge: 'keine', ort: 'bett', look: 'amateur_handy', licht: 'tageslicht',
  fluessig: 'nichts', aufnahme: 'handy_hoch', zusatz: '', negativ: ''
};