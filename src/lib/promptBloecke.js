// src/lib/promptBloecke.js
// Daten des Baukastens: Spielarten, Werkzeuge, Anatomie, Tiefen, Negativ, Orte, Kleidung, Fesseln, Flüssigkeit, Aufnahme, Ausdruck, Posen, Handlungen.
//
// Fünf Schichten, strikt getrennt:
//   1. Ort — steht in ORTE, bestimmt Fläche und Umgebung.
//   2. Geometrie — steht hier, kamerfrei. Gilt aus jedem Winkel.
//   3. Blickwinkel — steht an der Kamera in promptBaukasten.js.
//   4. Länge — als Maß in Handbreiten, ebenfalls in der Geometrie.
//   5. Beiwerk — Kleidung, Fesseln, Flüssigkeit, Aufnahmeart, Ausdruck.
//
// Pose: id, label (deutsch, nur für die Auswahl), gruppe, text (englisch, für den Prompt), contact, axes, neg.
// Aktion: id, label (deutsch), text (englisch), hands (seine Hände), ihreHaende, blick, braucht.
// Tiefe: [Label, id, Geometrie, Maßsatz, Negativ]. Der Maßsatz steht am Promptende.
// artig: "contact" heißt Fläche oder Grip statt Eindringen, die Kontrollzeile heißt dort Coverage.
// {L} in den Tiefentexten wird durch contact der Pose ersetzt, {O} durch den Ort.

export const ART_ORDER = ["vag", "anal", "oral", "solo", "handjob", "fingering", "brust", "schenkel", "anal_ihn"];

export const STELLUNGEN = [
  "Rückenlage",
  "Seitlage",
  "Bäuchlings",
  "Kniend",
  "Sitzend",
  "Reitend",
  "Stehend",
  "Vornüber",
];

export const ORTE = [
  { id: "bett", label: "Bett", noun: "bed", passt: /bed|mattress|pillow|headboard|sheet/i, generisch: true, text: "The scene is on a bed, the sheet pushed aside, the headboard close behind her, mattress sagging under the weight.", neg: "hotel lobby, studio backdrop, sofa" },
  { id: "hotel", label: "Hotelzimmer", noun: "hotel bed", passt: /bed|mattress|pillow|headboard/i, generisch: true, text: "The scene is in a hotel room, white bedding, a lamp on the nightstand, curtains drawn.", neg: "home clutter, daylight through curtains" },
  { id: "couch", label: "Couch", noun: "couch", passt: /sofa|armrest|cushion/i, text: "The scene is on a couch, cushions pushed back, the armrest within reach, the fabric creased.", neg: "bed frame, headboard, studio" },
  { id: "sessel", label: "Sessel", noun: "armchair", passt: /chair|armchair/i, text: "The scene is in an armchair, the seat deep, one armrest beside her, upholstery worn.", neg: "bed, mattress, wide room" },
  { id: "waschmaschine", label: "Waschmaschine", noun: "washer", passt: /washer|appliance/i, text: "The scene is on top of a washing machine, the metal edge cold under her, the room small and tiled.", neg: "bedroom, soft furniture" },
  { id: "kommode", label: "Kommode", noun: "dresser", passt: /dresser|wood/i, text: "The scene is at a wooden dresser, the top edge at her hips, the room behind her dark.", neg: "bed, sofa, upholstery" },
  { id: "kueche", label: "Küche, Arbeitsplatte", noun: "counter", passt: /washer|appliance|dresser|wood|bed|edge/i, text: "The scene is in a kitchen, the worktop edge where a bed edge would be, the counter cold, one lamp on, dishes pushed aside.", neg: "bedroom, carpet, soft furniture" },
  { id: "schreibtisch", label: "Schreibtisch", noun: "desk", passt: /dresser|wood|bed|edge/i, text: "The scene is at a desk, the desk edge where a bed edge would be, the monitor pushed aside, chair tipped over.", neg: "bedroom, bed sheets, upholstery" },
  { id: "treppe", label: "Treppe", noun: "step", passt: /bed|edge|wall/i, text: "The scene is on a staircase, the step edge where a bed edge would be, the handrail cold, light falling from above.", neg: "flat floor, bedroom, wide space" },
  { id: "bad", label: "Badewanne", noun: "tub", passt: /wall|floor|tile|bed|edge/i, text: "The scene is on the edge of a bathtub, the porcelain rim where a bed edge would be, tiles behind her.", neg: "bedroom, carpet, soft light" },
  { id: "dusche", label: "Dusche", noun: "shower wall", passt: /wall|floor|tile/i, text: "The scene is in a shower, tiles behind her, water running, steam on the lens.", neg: "bedroom, dry tiles, soft light" },
  { id: "wand", label: "An der Wand", noun: "wall", passt: /wall|plaster|skirting/i, text: "The scene is against a wall, the plaster cool on her skin, feet apart on the floor.", neg: "bed, sofa, furniture behind her" },
  { id: "flur", label: "Flur", noun: "hallway wall", passt: /wall|plaster|skirting|floor/i, text: "The scene is in a narrow hallway, the wall at her back, a door frame beside her, the ceiling lamp on.", neg: "bedroom, wide room, daylight" },
  { id: "keller", label: "Keller", noun: "cellar wall", passt: /wall|plaster|skirting|floor/i, text: "The scene is in a cellar, bare wall at her back, a single bulb above, the air cool.", neg: "bedroom, daylight, soft furniture" },
  { id: "balkon", label: "Balkon", noun: "railing", passt: /wall|bed|mattress|pillow|sofa|cushion|floor/i, text: "The scene is on a balcony at dusk, the railing at her back, the street below, cool air on the skin.", neg: "bedroom, ceiling lamp, indoor wall" },
  { id: "draussen", label: "Draußen, Decke", noun: "blanket", passt: /bed|mattress|pillow|sofa|cushion|floor/i, generisch: true, text: "The scene is outdoors on a blanket on the ground, grass at the edges, open sky above, daylight.", neg: "indoor ceiling, wallpaper, bedroom" },
  { id: "park", label: "Park, Decke", noun: "blanket", passt: /bed|mattress|pillow|sofa|cushion|floor/i, text: "The scene is in a park on a blanket, grass around it, daylight through leaves, a path in the background.", neg: "indoor ceiling, wallpaper, bedroom" },
  { id: "strand", label: "Strand, Handtuch", noun: "towel", passt: /bed|mattress|pillow|sofa|cushion|floor/i, text: "The scene is on a beach on a towel, sand at the edges, low evening light, water in the background.", neg: "indoor ceiling, wallpaper, bedroom" },
  { id: "boden", label: "Boden", noun: "floor", passt: /floor|rug|bed|mattress|pillow/i, generisch: true, text: "The scene is on the floor, a rug under her, the room around it dark.", neg: "bed frame, headboard, mattress on a frame" },
  { id: "auto", label: "Auto, Rückbank", noun: "back seat", passt: /bed|mattress|pillow|sofa|cushion|seat/i, generisch: true, text: "The scene is on the back seat of a car, one door open, the seat edge where a bed edge would be, street light from outside, seat fabric under her.", neg: "room, wide space, ceiling" },
  { id: "pornokino", label: "Pornokino", noun: "cinema seat", passt: /sofa|cushion|seat|chair|armrest/i, text: "The scene is in a dark porn cinema, the screen flickering from the side, worn velvet seats, someone sitting two rows behind.", neg: "empty bright room, daylight, home furniture" },
  { id: "swingerclub", label: "Swingerclub", noun: "leather bench", passt: /sofa|cushion|bed|mattress|seat|bench/i, text: "The scene is in a dim swinger club, a black leather bench, red light from a single lamp, other couples blurred in the background.", neg: "empty room, daylight, home furniture" },
  { id: "sauna", label: "Sauna", noun: "sauna bench", passt: /wall|floor|wood|bench/i, text: "The scene is in a sauna, warm wooden slats under her, steam in the air, sweat on the skin, dim warm light.", neg: "cold light, clothing, textile, large room" },
];

export const KLEIDUNG = [
  { id: "nackt", label: "nackt", text: "", neg: "" },
  { id: "dessous", label: "Dessous", text: "She is still in black lingerie, the bra cups pulled down under her breasts, the slip thin and damp.", neg: "fully naked, plain underwear, sportswear" },
  { id: "halb", label: "halb ausgezogen", text: "She is half undressed: the dress bunched at her waist, one strap off the shoulder, the slip pulled to one side.", neg: "fully dressed, fully naked, tidy clothes" },
  { id: "bh", label: "BH verrutscht", text: "Her bra is pushed up over her breasts, the straps still on her shoulders, the cups under her arms.", neg: "bra in place, naked chest" },
  { id: "slip", label: "Slip zur Seite", text: "Her slip is pulled to one side, the thin fabric stretched across one thigh, the elastic cutting in.", neg: "slip removed, plain naked" },
  { id: "kleid", label: "Kleid hochgeschoben", text: "Her dress is pushed up to her waist and held there, the fabric bunched, the rest still on.", neg: "dress off, fully naked" },
  { id: "strapse", label: "Strapse", text: "She wears stockings and a suspender belt, the straps taut, the tops of the stockings pressing into her thighs.", neg: "bare legs, socks, tights" },
  { id: "hose", label: "seine Hand in der Hose", text: "His hand is pushed into her slip from the front, the fabric stretched around his wrist, only his forearm outside.", neg: "hand outside the slip, open clothing", braucht: "beide" },
];

export const FESSELN = [
  { id: "keine", label: "nichts gefesselt", text: "", neg: "" },
  { id: "handgelenke", label: "Handgelenke gefesselt", text: "The wrists bound together in front with a soft scarf, the knot visible, the fabric creased.", neg: "free hands, loose arms", orte: ["bett", "hotel", "couch", "sessel", "treppe", "schreibtisch", "kommode", "kueche", "bad", "auto", "draussen", "park", "strand", "balkon", "sauna", "swingerclub"] },
  { id: "hinten", label: "Hände auf dem Rücken", text: "The wrists bound together behind the back, the forearms crossed, the shoulders pulled back, the chest pushed out.", neg: "hands in front, arms loose", gruppen: ["Bäuchlings", "Kniend", "Stehend", "Vornüber"] },
  { id: "ueber", label: "Arme über Kopf gefesselt", text: "The wrists bound overhead to the headboard, arms stretched long, the scarf pulled tight, shoulders lifted.", neg: "arms at the body, loose hands", gruppen: ["Rückenlage", "Bäuchlings"], orte: ["bett", "hotel", "treppe", "schreibtisch", "kommode", "sauna", "swingerclub"] },
  { id: "fuesse", label: "Fußfesseln", text: "The ankles bound together with a short length of scarf, the feet pulled close, the calves taut.", neg: "feet apart, loose ankles", gruppen: ["Rückenlage", "Bäuchlings", "Sitzend", "Kniend"] },
  { id: "weit", label: "gefesselt und gespreizt", text: "Wrists bound overhead, the ankles tied apart to the corners, legs spread wide, the whole body open.", neg: "legs together, loose ankles", gruppen: ["Rückenlage"], orte: ["bett", "hotel", "swingerclub"] },
  { id: "augenbinde", label: "Augenbinde", text: "A folded cloth over the eyes, tied at the back of the head, mouth open, breath audible.", neg: "eyes visible, no blindfold" },
  { id: "leine", label: "Halsband und Leine", text: "A narrow leather collar around the neck, a short leash running out of frame, the ring cold at the throat.", neg: "bare neck, no collar" },
];

export const FLUESSIG = [
  { id: "keine", label: "nichts", text: "", neg: "" },
  { id: "squirt", label: "sie squirtet", text: "She squirts a short, thin burst out of her urethra between the labia — no jet, no spray — mostly running down over her hand and onto the sheet, the stain spreading in the fabric, her thighs wet.", neg: "water jet, garden hose spray, foam, mist, cloudy milk, puddle under her, long arc", arten: ["vag", "solo", "fingering"] },
  { id: "creampie", label: "er kommt in ihr", text: "He has just come inside her, one thick strand of semen running out at her opening, slightly translucent, not a flood, the skin wet around it.", neg: "paint-like semen, thick blob, flood, huge amount, dry opening", arten: ["vag", "anal"] },
  { id: "bauch", label: "Sperma auf dem Bauch", text: "Two or three strands of semen across her belly, one running toward her navel, the rest already drying at the edges.", neg: "paint-like semen, huge amount, evenly spread, thick blobs, glossy shine" },
  { id: "brust", label: "Sperma auf den Brüsten", text: "Two strands of semen across her breasts, one at the nipple, the skin flushed, the rest drying.", neg: "paint-like semen, huge amount, mask-like coverage, evenly spread" },
  { id: "gesicht", label: "Sperma im Gesicht", text: "One strand of semen across her cheek, one at her lips, not a mask, her eyes still shut, lashes wet.", neg: "paint-like semen, mask-like coverage, huge amount, evenly spread, thick blobs" },
];

export const MENGE = [
  { id: "wenig", label: "wenig, natürlich", text: "Only a little, never more than the fabric can soak up, no pooling." },
  { id: "mehr", label: "etwas mehr", text: "A bit more than that, still running only a hand's width, nothing pooling." },
];

export const AUFNAHME = [
  { id: "normal", label: "normal, wie abgesprochen", text: "", neg: "" },
  { id: "fern", label: "heimlich, aus der Ferne", text: "Shot secretly from a distance with the phone zoomed in — she does not notice, the framing too tight, her body cropped at one edge, high ISO noise, soft edges.", neg: "posed, eye contact with the lens, studio sharpness, centered composition" },
  { id: "tief", label: "heimlich, Handy tief gehalten", text: "Shot secretly from the hand held low at hip height, the phone half hidden behind his forearm, tilted, the frame off, she does not notice.", neg: "posed, eye contact, level framing, clean composition" },
  { id: "rand", label: "heimlich, aus dem Augenwinkel", text: "Shot secretly from the side, she sits at the very edge of the frame, most of the picture is empty room, the framing careless, she does not notice.", neg: "posed, centered subject, eye contact" },
  { id: "schnell", label: "heimlich, schnell mitgezogen", text: "Shot secretly in passing, the phone pulled along with her movement — horizon tilted, motion softness at the edges, focus a little behind, she does not notice.", neg: "still camera, level horizon, posed, eye contact" },
  { id: "regal", label: "heimlich, versteckt aufgestellt", text: "The phone stands secretly propped on a shelf at hip height, tilted, a blurred object close in the foreground, the framing a little off, she does not notice.", neg: "held camera, level framing, eye contact, posed" },
  { id: "erwischt", label: "erwischt, sie merkt es", erwischt: true, text: "She has just noticed the camera — caught mid-motion, head turning to the lens, the frame still crooked, one shoulder pulled up, the moment not yet arranged.", neg: "posed portrait, calm expression, even studio light, tidy framing" },
];

export const AUSDRUCK = [
  { id: "ueberrascht", label: "überrascht", text: "Her eyes wide, eyebrows up, lips parted, caught mid-breath.", neg: "blank face, eyes closed, calm" },
  { id: "ertappt", label: "ertappt", text: "Caught out: lips pressed together, chin down, a quick guilty look up at the lens.", neg: "relaxed smile, blank face" },
  { id: "lachend", label: "lachend", text: "She laughs, caught, one hand coming up toward her face, eyes creased.", neg: "serious face, closed mouth" },
  { id: "weggedreht", label: "halb weggedreht", text: "She turns her face half away, caught, one hand at her cheek, eyes still sideways to the lens.", neg: "full frontal face, blank face" },
];

export const NEGHEIMLICH = "posed, looking into the lens, centered framing, even studio light, tripod sharpness, clean composition";
export const NEGERWISCHT = "posed portrait, calm expression, even studio light, tidy framing, tripod sharpness";

export const POSITIONEN = [
  { id: "neben", label: "neben ihr", text: "He is right beside her, the phone held out at arm's length at his eye level, his forearm entering the frame at the lower edge, her shoulder close to the lens.", gruppen: ["Rückenlage", "Seitlage", "Bäuchlings", "Kniend", "Sitzend", "Stehend", "Vornüber"] },
  { id: "vor", label: "vor ihr", text: "He is in front of her, the phone held low at chest height, his forearm and knee at the frame edge, her face toward the lens, the contact point below it.", gruppen: ["Rückenlage", "Seitlage", "Sitzend", "Kniend", "Stehend", "Vornüber", "Reitend"] },
  { id: "ueber", label: "über ihr, von oben", text: "He is above her, propped on one forearm, the phone in the other hand pointing straight down, his chest and shoulder at the frame edge, the contact point centered.", gruppen: ["Rückenlage", "Bäuchlings", "Vornüber"] },
  { id: "hinter", label: "hinter ihr", text: "He is behind her, the phone held over her shoulder, his forearm at the frame edge, her back and the contact point running away from the lens.", gruppen: ["Seitlage", "Bäuchlings", "Kniend", "Sitzend", "Stehend", "Vornüber", "Reitend"] },
  { id: "davor", label: "davor, stehend", text: "He stands on the floor in front of the {O}, the phone at chest height, the edge of it in the lower frame, her body from the front.", orte: ["bett", "hotel", "couch", "sessel", "waschmaschine", "kommode", "kueche", "schreibtisch", "treppe", "bad", "auto", "draussen", "park", "strand", "balkon", "pornokino", "swingerclub", "sauna"] },
  { id: "wand", label: "an der Wand, stehend", text: "He stands in front of her at the wall, the phone at chest height, her shoulders and the wall behind her in the frame.", orte: ["wand", "dusche", "flur", "keller"] },
];

export const POV_AUS = ["stand_haengend"];

export const ZWEI_MANN = {
  Kniend: "A second man kneels at her head, his penis in her mouth, one hand in her hair.",
  Bäuchlings: "A second man lies under her chest, she takes him in her mouth while she is pushed from behind.",
  Vornüber: "A second man stands at her head, she holds him in her mouth between thrusts.",
  Rückenlage: "A second man kneels beside her shoulder, she turns her head and takes him in her mouth.",
  Sitzend: "A second man stands in front of her, she leans forward and takes him in her mouth.",
  Seitlage: "A second man kneels at her head, her mouth on him, one hand on her jaw.",
  Stehend: "A second man stands in front of her, she leans over and takes him in her mouth.",
  Reitend: "A second man kneels beside her, she turns her head and takes him in her mouth.",
};

const D_PENIS = [
  ["nur die Eichel", "tip", "only the glans inside, {L}, the rest of the shaft outside at a shallow angle", "only the glans inside, the shaft fully visible outside", "shaft buried while claimed tip only, half the shaft inside"],
  ["halb", "half", "halfway in, {L}, the rear half of the shaft still outside, no more than a hand's width visible", "at least half the shaft inside, only a hand's width of shaft outside", "only the glans inside while claimed half, full shaft visible"],
  ["komplett, Anschlag", "deep", "buried to the base, {L}, the base flat against her, no shaft section visible", "buried to the base, nothing of the shaft visible outside", "shaft still visible while claimed buried"],
];

const D_DILDO = [
  ["nur die Spitze", "tip", "only the rounded tip inside, {L}, the whole shaft outside, the flat base with the suction cup away from her", "only the rounded tip inside, the base far outside", "dildo half inserted while claimed tip only, base at the opening"],
  ["halb", "half", "halfway in, {L}, the rear half of the shaft still outside, the flat base with the suction cup away from her", "at least half the toy inside, the base outside", "only the tip inside while claimed half, base inside her"],
  ["komplett", "deep", "pushed in to the base, {L}, the flat base with the suction cup flat at her opening, nothing of the shaft visible", "pushed to the base, the flat base at her opening", "toy still visible outside while claimed deep, base first inside"],
];

const D_FINGER = [
  ["Fingerspitzen am Eingang", "rim", "fingertips at her opening, {L}, the hand outside", "fingertips at the opening, the hand outside", "fingers buried while claimed fingertips only"],
  ["zwei Finger drin", "inside", "two fingers inside to the second knuckle, {L}, the palm outside", "two fingers inside to the second knuckle", "fingertips only while claimed two fingers inside"],
  ["Handfläche an der Vulva", "palm", "his palm flat on her, fingers buried, {L}", "palm flat on her, fingers buried", "palm away from her while claimed flat on her"],
];

const D_ZUNGE = [
  ["Zungenspitze", "rim", "the tip of his tongue at her opening, {L}, his mouth just outside", "the tip of his tongue at the opening, his mouth outside", "tongue deep while claimed tip only"],
  ["Zunge drin", "inside", "his tongue inside her, {L}, his mouth against her", "his tongue inside her, his mouth on her", "tongue outside while claimed inside"],
  ["Zunge tief", "deep", "his tongue pushed in as far as it reaches, {L}, his mouth pressed flat on her", "his tongue as deep as it reaches, his mouth pressed flat", "tongue only at the rim while claimed deep"],
];

const D_ORAL = [
  ["Lippen", "lips", "only the glans between her lips, {L}, the shaft outside", "only the glans between her lips, the shaft outside", "half the shaft in her mouth while claimed lips only"],
  ["Eichel", "head", "the glans in her mouth, {L}, no more than a hand's width of shaft outside her lips", "the glans in her mouth, no more than a hand's width of shaft outside her lips", "shaft fully visible while claimed in her mouth"],
  ["halb", "half", "halfway in her mouth, {L}, the hand's width mark at her lips", "at least half the shaft in her mouth, only a hand's width outside her lips", "only the glans in her mouth while claimed half"],
  ["komplett, Anschlag", "deep", "buried to the base, {L}, her nose at his body, nothing of the shaft visible", "buried to the base, her nose at his body, no shaft visible outside her lips", "shaft visible outside her lips while claimed deep"],
];

const D_HAND = [
  ["nur die Eichel", "tip", "only the glans held between her fingers, {L}, the shaft free below", "only the glans held, the shaft free below her hand", "fist closed around the whole shaft while claimed glans only"],
  ["halb", "half", "her fist closed around the lower half of the shaft, {L}, the glans free above her hand", "her fist around half the shaft, the glans free", "fist at the glans only while claimed half"],
  ["ganz in der Faust", "deep", "her fist closed at his body, {L}, the whole shaft in her hand, only the glans free above her thumb", "her fist at his body, only the glans free", "shaft half free while claimed fully gripped"],
];

const D_BRUST = [
  ["Schaft zwischen den Brüsten", "press", "the shaft pressed flat in the fold between her breasts, {L}, the glans just above them", "the shaft in the fold, the glans just above her breasts", "shaft above her chest while claimed in the fold"],
  ["Eichel zwischen den Lippen", "lips", "the glans pushed up between her breasts to her lips, {L}, her mouth on it", "the glans at her lips, her mouth on it", "glans above her breasts while claimed at her lips"],
];

const D_SCHENKEL = [
  ["Schaft zwischen den Schenkeln", "press", "the shaft flat in the fold of her closed thighs, {L}, the glans just in front", "the shaft in the fold of her thighs, the glans just in front", "shaft outside the thighs while claimed in the fold"],
  ["Eichel an der Vulva", "slip", "the shaft between her thighs, the glans slipping at her opening, {L}", "the shaft between her thighs, the glans at her opening", "glans away from her opening while claimed at it"],
  ["Eichel zwischen den Lippen", "lips", "the shaft between her thighs, the glans held between her labia, {L}", "the glans held between her labia", "glans outside her labia while claimed held"],
];

const D_FINGER_HIM = [
  ["Fingerspitze am Ring", "rim", "his fingertip at his ring, {L}, the hand outside", "one fingertip at the ring, the hand outside", "fingers buried while claimed fingertip only"],
  ["zwei Finger drin", "inside", "two fingers inside to the second knuckle, {L}, the palm at his sacrum", "two fingers inside to the second knuckle", "fingertips only while claimed two fingers inside"],
  ["Handfläche am Damm", "palm", "his palm pressed at his perineum, fingers buried, {L}", "palm at the perineum, fingers buried", "palm away while claimed pressed on"],
];

const D_DILDO_HIM = [
  ["nur die Spitze", "tip", "only the rounded tip of the dildo inside, {L}, the whole shaft outside, the flat base away from him", "only the rounded tip inside, the base outside", "dildo half inserted while claimed tip only, base at the ring"],
  ["halb", "half", "halfway in, {L}, the rear half of the shaft outside, the flat base away from him", "at least half the toy inside", "only the tip inside while claimed half, base inside him"],
  ["komplett", "deep", "pushed in to the base, {L}, the flat base at his ring", "pushed to the base, the flat base at his ring", "toy still visible while claimed deep, base first inside"],
];

const D_STRAP = [
  ["nur die Spitze", "tip", "only the rounded tip of the strap-on inside, {L}, the shaft outside, her hips still away from him", "only the tip inside, the shaft outside", "strap-on half inside while claimed tip only"],
  ["halb", "half", "halfway in, {L}, her hips a hand's width behind his", "at least half inside, her hips close", "only the tip inside while claimed half"],
  ["komplett, Anschlag", "deep", "buried to the base, {L}, her hips flat against him, the base plate of the harness at his ring, nothing of the shaft visible", "buried to the base, her hips flush against him", "gap between the bodies while claimed deep"],
];

const D_ZUNGE_HIM = [
  ["Zungenspitze", "rim", "the tip of her tongue at his ring, {L}, her mouth outside", "the tip of her tongue at the ring", "tongue deep while claimed tip only"],
  ["Zunge drin", "inside", "her tongue inside him, {L}, her mouth against him", "her tongue inside him", "tongue outside while claimed inside"],
  ["Zunge tief", "deep", "her tongue as deep as it reaches, {L}, her mouth pressed flat", "her tongue as deep as it reaches", "tongue only at the ring while claimed deep"],
];

export const BLOECKE = {
  vag: {
    label: "Vaginal",
    personen: "both",
    werkzeuge: [
      {
        id: "penis",
        label: "mit seinem Penis",
        depthDefault: "half",
        depths: D_PENIS,
        anat: {
          half: "Anatomically correct insertion: the glans and the first third are inside, hidden behind her labia, the base of the shaft outside at her opening with his body right behind it, nothing floating. The labia majora pushed aside, the labia minora gripped around the shaft, the scrotum against her perineum. The free part of the shaft stays short, no more than a hand's width visible. Wet and slick at the opening, contact shadow — no gap, no air.",
          deep: "Anatomically correct insertion: he is buried to the base, the base of the shaft flat at her opening, his pubic bone against her, nothing visible between the bodies. The labia majora pushed aside, the labia minora stretched around the shaft, the scrotum pressed flat. Wet and slick, contact shadow — no gap, no air, no visible shaft section.",
          tip: "Anatomically correct insertion: only the glans inside, just behind her labia, the rest of the shaft outside at a shallow upward angle, the base at his body, nothing floating. The labia minora parted around the glans. Wet at the opening, contact shadow — no gap, no air.",
        },
        neg: "cock floating in front of her, shaft lying on her belly, gap between bodies, glans fully visible outside, anus drawn as a dot, kinked shaft, toy-like anatomy, cartoon, limp shaft, static pose",
      },
      {
        id: "dildo",
        label: "mit einem Dildo",
        depthDefault: "half",
        depths: D_DILDO,
        anat: {
          half: "Anatomically correct insertion with a dildo: the rounded tip goes in first, the flat base with the suction cup stays outside at her opening. The tip and the first third are inside, hidden behind her labia, her own hand at the base, her arm coming from below, nothing floating. The labia minora gripped around the toy. Wet and slick at the opening, contact shadow — no gap, no air.",
          deep: "Anatomically correct insertion with a dildo: the rounded tip goes in first, the flat base with the suction cup stays outside at her opening. Pushed in to the base, the base flat at her, her hand closed around it, her knuckles at her pubis. The labia minora stretched around the toy. Wet and slick, contact shadow — no gap, no air.",
          tip: "Anatomically correct insertion with a dildo: the rounded tip goes in first, the flat base with the suction cup stays outside at her opening. Only the tip inside, just behind her labia, the shaft outside at a shallow angle, her hand on the base, nothing floating. Wet at the opening, contact shadow — no gap, no air.",
        },
        neg: "dildo inserted base first, suction cup inside her, wide end inside, tip outside, penis instead of dildo, dildo floating, dildo without a hand, dildo bent, toy colors, plastic shine",
      },
      {
        id: "finger",
        label: "mit seinen Fingern",
        depthDefault: "inside",
        depths: D_FINGER,
        anat: {
          rim: "Anatomically correct touch: his fingertips at her opening, his palm just outside, his wrist running to his forearm, nothing floating. The labia minora parted by the fingertips. Wet, contact shadow — no gap, no air.",
          inside: "Anatomically correct insertion with fingers: two fingers inside to the second knuckle, his palm against her opening, his wrist outside. The labia minora wrapped around the fingers. Wet, contact shadow — no gap, no air.",
          palm: "Anatomically correct touch: his palm flat on her vulva, fingers buried, the heel of his hand at her perineum, his wrist outside. Wet, contact shadow — no gap, no air.",
        },
        neg: "penis inserted, dildo, fingers merged, six fingers, blob hand, floating hand, hand without forearm",
      },
      {
        id: "zunge",
        label: "mit seiner Zunge",
        depthDefault: "rim",
        depths: D_ZUNGE,
        anat: {
          rim: "Anatomically correct touch with the tongue: the tip of his tongue at her opening, his mouth just outside, her chin above, nothing floating. Wet, contact shadow — no gap, no air.",
          inside: "Anatomically correct insertion with the tongue: his tongue inside her, his mouth flat against her vulva, his nose at her pubis. Wet, contact shadow — no gap, no air.",
          deep: "Anatomically correct insertion with the tongue: his tongue pushed in as far as it reaches, his mouth pressed flat on her, his nose buried at her pubis. Wet, contact shadow — no gap, no air.",
        },
        neg: "penis, fingers, tongue not touching her, mouth closed, floating tongue, tongue too long",
      },
    ],
    poses: [
      { id: "ruecken_bettkante", label: "Sie liegt am Bettrand, Beine weit", gruppe: "Rückenlage", text: "She lies on her back beneath him, both soles flat on the bed edge, knees pulled back toward her chest, legs wide, flushed chest, sweat on her breasts.", contact: "his pubic bone pressed against her vulva", axes: ["pov", "side", "front", "macro"], neg: "flat lighting from the front, bodies in profile silhouette" },
      { id: "ruecken_kissen", label: "Sie liegt auf dem Kissen, Hüfte hoch", gruppe: "Rückenlage", text: "She lies on her back on a folded pillow, hips tilted up, legs wide and slack, one arm over her eyes.", contact: "his hips tilted into her, her pelvis raised", axes: ["pov", "side", "front", "macro"], neg: "pelvis flat on the mattress, no tilt visible" },
      { id: "ruecken_beine_hoch", label: "Sie liegt, Beine hochgehalten", gruppe: "Rückenlage", text: "She lies on her back, both legs lifted and held apart by the ankles, back flat, mouth open.", contact: "his hips against her, her legs held high", axes: ["side", "front", "macro"], neg: "legs on the mattress, knees bent to the sides" },
      { id: "seit_bettrand", label: "Sie liegt seitlich am Rand, er steht", gruppe: "Seitlage", text: "She lies on her side at the bed edge, he stands beside the bed, one knee on the mattress.", contact: "his hips at her from below, her top leg lifted", axes: ["side", "macro"], neg: "both bodies on the mattress, camera high" },
      { id: "seit_loeffelchen", label: "Löffelchen, seitlich", gruppe: "Seitlage", text: "Both lie on their sides, he behind her, her top leg pulled forward, damp hair on her neck.", contact: "her hips pressed back against him", axes: ["behind", "side", "macro"], neg: "both flat on the back, no leg lifted" },
      { id: "seit_sheet", label: "Seitlich unter dem Laken", gruppe: "Seitlage", text: "Both lie on their sides under the sheet, he pressed along her back, her hand over his on her hip.", contact: "his hips against her, her back to his chest", axes: ["behind", "side"], neg: "sheet over the heads, bodies hidden" },
      { id: "bauch_bettkante", label: "Sie liegt bäuchlings über der Kante", gruppe: "Bäuchlings", text: "She lies face down over the bed edge, cheek on the mattress, back arched, legs spread and hanging, sweat along her spine.", contact: "her ass pressed flush against his hips", axes: ["behind", "side", "macro"], neg: "legs on the mattress, hips flat" },
      { id: "bauch_prone", label: "Sie liegt flach auf dem Bauch", gruppe: "Bäuchlings", text: "She lies flat on her stomach, legs together and slightly apart, arms above her head, cheek turned sideways, his weight on her back.", contact: "her ass flush against his hips, his chest on her", axes: ["behind", "macro"], neg: "hips raised, back hollow" },
      { id: "knie_allfours", label: "Sie auf allen vieren", gruppe: "Kniend", text: "She is on all fours, face turned into the pillow, back deeply arched, hips high, knees apart.", contact: "her ass flush against his hips", axes: ["behind", "side", "macro"], neg: "back flat, hips low, elbows straight" },
      { id: "knie_allfours_aufrecht", label: "Sie kniet aufrecht, Rücken an ihm", gruppe: "Kniend", text: "She kneels upright on the mattress, back arched against him, head tipped back on his shoulder, knees wide.", contact: "her hips pulled back onto him", axes: ["behind", "side", "pov"], neg: "upper body bent forward, chest down" },
      { id: "sitz_bettkante", label: "Sie sitzt auf der Bettkante", gruppe: "Sitzend", text: "She sits on the bed edge, leaning back on both hands, chest open, legs spread wide, soles on the floor, head tipped back.", contact: "his pubic bone against her vulva", axes: ["pov", "front", "side"], neg: "feet on the bed, sitting far back" },
      { id: "sitz_schoss", label: "Sie sitzt auf seinem Schoß", gruppe: "Sitzend", text: "He sits on the bed edge, she on his lap facing him, arms around his neck, foreheads almost touching.", contact: "she sits down flush, chest to chest", axes: ["pov", "front", "side"], neg: "space between the chests, heads apart" },
      { id: "sitz_boden_wand", label: "Sie sitzt am Boden an der Wand", gruppe: "Sitzend", text: "She sits on the floor with her back to the wall, legs open, he kneels between them.", contact: "his hips between her thighs, deep against her", axes: ["front", "side", "pov"], neg: "she lies down, no wall behind her" },
      { id: "sitz_waschmaschine", label: "Sie sitzt auf der Waschmaschine", gruppe: "Sitzend", text: "She sits on the washer, he stands between her knees, her ankles crossed behind his thighs.", contact: "his hips between her knees, flush against her", axes: ["front", "side", "pov"], neg: "both standing, no appliance under her" },
      { id: "reit_aufrecht", label: "Sie reitet aufrecht", gruppe: "Reitend", text: "She straddles him, upright, both hands on his chest, back arched, hair falling forward, thighs wide.", contact: "she sits down onto him, hips flush", axes: ["pov", "front", "side"], neg: "she leans down on him, chest to chest" },
      { id: "reit_vorgebeugt", label: "Sie reitet vorgebeugt", gruppe: "Reitend", text: "She leans forward over him, forearms on the mattress beside his head, hair hanging, breasts swinging.", contact: "she rocks back onto him, hips flush", axes: ["pov", "side", "front"], neg: "upright, arms straight" },
      { id: "reit_ruecken", label: "Sie reitet mit dem Rücken zu ihm", gruppe: "Reitend", text: "She sits on him facing away, hands on his knees, back long and arched, head turned over her shoulder.", contact: "she sits back onto him, her ass against his hips", axes: ["behind", "side", "pov"], neg: "facing him, chest to chest" },
      { id: "stand_wand", label: "Sie steht an der Wand", gruppe: "Stehend", text: "She stands facing the wall, both palms flat on it, feet apart, cheek to the plaster.", contact: "her ass pressed back against his hips", axes: ["behind", "side", "macro"], neg: "lying down, wall not visible" },
      { id: "stand_haengend", label: "Er hält sie hoch, an der Wand", gruppe: "Stehend", text: "He stands holding her up, her arms around his neck, legs locked around his waist, her back at the wall.", contact: "his hips under her, her legs locked around him", axes: ["side", "front", "macro"], neg: "feet on the floor, no lift" },
      { id: "vornueber_schulter", label: "Ein Bein über seiner Schulter", gruppe: "Vornüber", text: "She lies on her back, one leg hooked over his shoulder, the other spread wide, hips rolled open, mouth open.", contact: "her hips rolled open, no space between the bodies", axes: ["side", "front", "macro"], neg: "both legs on the mattress, hips flat" },
      { id: "vornueber_beide_schultern", label: "Beide Beine über seinen Schultern", gruppe: "Vornüber", text: "She lies folded double, both legs over his shoulders, ankles crossed behind his neck, hips rolled up off the mattress, eyes shut tight.", contact: "his hips flush against her, folded deep", axes: ["side", "front"], neg: "legs hanging down, hips low" },
      { id: "vornueber_kommode", label: "Sie beugt sich über die Kommode", gruppe: "Vornüber", text: "She bends over the dresser, forearms on the wood, hair fallen forward, heels lifted.", contact: "her hips pushed back to him, arch in her back", axes: ["behind", "side"], neg: "upright, hands on the hips" },
      { id: "vornueber_sofa", label: "Sie liegt über der Sofalehne", gruppe: "Vornüber", text: "She lies bent over the sofa armrest, upper body hanging, toes off the floor, cushion under her hips.", contact: "her ass at his hips, hips over the edge", axes: ["behind", "side", "macro"], neg: "sitting on the sofa, back straight" },
    ],
    actions: [
      { id: "haende_frei", label: "Hände frei", text: "Both his hands on her hips, fingers denting the skin.", hands: false, braucht: "beide" },
      { id: "haare", label: "Haare gehalten", text: "His fist twisted in her hair, head pulled back, throat stretched.", hands: true, braucht: "beide", werkzeuge: ["penis", "dildo"] },
      { id: "hals", label: "Hand an der Kehle", text: "His hand flat on her throat, light pressure, chin lifted.", hands: true, braucht: "beide", werkzeuge: ["penis", "dildo"] },
      { id: "handgelenke", label: "Hände auf den Rücken", text: "Both her wrists pinned at the small of her back.", hands: false, ihreHaende: true, stellungen: ["Kniend", "Bäuchlings"] },
      { id: "hueften", label: "er hält ihre Hüften", text: "Both his hands clamped on her hips, holding her in place.", hands: true, beide: true, braucht: "beide" },
      { id: "dagegen", label: "sie drückt dagegen", text: "She pushes her hips back against him, meeting every thrust.", hands: false, stellungen: ["Kniend", "Bäuchlings", "Vornüber"] },
      { id: "beine", label: "Beine gehalten", text: "He holds both her thighs open, spread wide, feet off the bed.", hands: true, beide: true, braucht: "beide", werkzeuge: ["penis", "dildo"], stellungen: ["Rückenlage", "Sitzend"] },
      { id: "selbst", label: "sie spielt sich selbst", text: "Her own hand between her legs, fingers working, wrist bent.", hands: false, ihreHaende: true, werkzeuge: ["penis", "dildo"] },
      { id: "gewicht", label: "Gewicht auf ihr", text: "His chest lowered onto her back, weight pressing her into the mattress.", hands: false, braucht: "beide", stellungen: ["Bäuchlings"] },
      { id: "abdruck", label: "Handabdruck", text: "A red handprint on her ass cheek, skin still flushed.", hands: false, stellungen: ["Kniend", "Bäuchlings", "Vornüber"] },
      { id: "blick", label: "Blick in die Kamera", text: "Her eyes open, straight into the lens, mouth slack.", hands: false, blick: true, cam: ["front", "pov", "pov_low", "macro"] },
      { id: "zittern", label: "zitternd, außer Atem", text: "Her thighs trembling, breath ragged, sweat running at the temple.", hands: false },
      { id: "hand_haelt", label: "sie hält seine Hand", text: "Her hand over his, fingers laced, pressing it in.", hands: false, ihreHaende: true, braucht: "beide", werkzeuge: ["finger", "zunge"] },
      { id: "kopf_hebt", label: "Kopf gehoben", text: "She lifts her head off the mattress, chin up, throat long.", hands: false, stellungen: ["Bäuchlings", "Kniend", "Vornüber"] },
      { id: "oel", label: "Öl", text: "Oil on her skin, running down between her thighs, shining along the contact line.", hands: false },
    ],
  },

  anal: {
    label: "Anal",
    personen: "both",
    werkzeuge: [
      {
        id: "penis",
        label: "mit seinem Penis",
        depthDefault: "half",
        depths: D_PENIS,
        anat: {
          half: "Anatomically correct anal insertion: the glans and the first third are inside, the ring stretched around the shaft, pale and taut, the base of the shaft outside with his body right behind it, nothing floating. The free part of the shaft stays short, no more than a hand's width visible. Lube shining along the contact line, contact shadow — no gap, no air.",
          deep: "Anatomically correct anal insertion: he is buried to the base, the base of the shaft flat at her, his hips flush against her, nothing between the bodies. The ring stretched wide and pale around the shaft. Lube, contact shadow — no gap, no air.",
          tip: "Anatomically correct anal insertion: only the glans inside, her anus stretched around the tip, the rim pale and taut, the shaft outside at a shallow angle, the base at his body, nothing floating. Lube at the contact, contact shadow — no gap, no air.",
        },
        neg: "cock floating behind her, tip only touching, shaft lying on her back, anus drawn as a small dot, anus closed around nothing, dry ring, gap between bodies, glans fully visible outside, kinked shaft, toy-like anatomy",
      },
      {
        id: "dildo",
        label: "mit einem Dildo",
        depthDefault: "half",
        depths: D_DILDO,
        anat: {
          half: "Anatomically correct anal insertion with a dildo: the rounded tip goes in first, the flat base with the suction cup stays outside at her ring. The tip and the first third are inside, the ring stretched around the toy, her own hand at the base, her arm from below, nothing floating. Lube at the contact, contact shadow — no gap, no air.",
          deep: "Anatomically correct anal insertion with a dildo: the rounded tip goes in first, the flat base with the suction cup stays outside at her ring. Pushed in to the base, the base flat at her, her hand closed around it, her knuckles at her sacrum. The ring stretched wide. Lube, contact shadow — no gap, no air.",
          tip: "Anatomically correct anal insertion with a dildo: the rounded tip goes in first, the flat base with the suction cup stays outside at her ring. Only the tip inside, the ring taut around it, the shaft outside, her hand on the base, nothing floating. Lube, contact shadow — no gap, no air.",
        },
        neg: "dildo inserted base first, suction cup inside her, wide end inside, penis instead of dildo, dildo floating, dildo without a hand, anus closed around nothing, dry ring",
      },
      {
        id: "finger",
        label: "mit seinen Fingern",
        depthDefault: "inside",
        depths: D_FINGER,
        anat: {
          rim: "Anatomically correct touch: his fingertip at her anus, the ring taut, his palm outside, his forearm running down, nothing floating. Lube, contact shadow — no gap, no air.",
          inside: "Anatomically correct insertion with fingers: two fingers inside, his palm against her, his wrist outside. The ring stretched around the knuckles. Lube, contact shadow — no gap, no air.",
          palm: "Anatomically correct touch: his palm flat over her, fingers buried, the heel of his hand at her tailbone. Lube, contact shadow — no gap, no air.",
        },
        neg: "penis inserted, dildo, fingers merged, six fingers, blob hand, floating hand, dry ring",
      },
      {
        id: "zunge",
        label: "mit seiner Zunge",
        depthDefault: "rim",
        depths: D_ZUNGE,
        anat: {
          rim: "Anatomically correct touch with the tongue: the tip of his tongue at her anus, the ring taut, his mouth just outside, her chin above. Wet, contact shadow — no gap, no air.",
          inside: "Anatomically correct insertion with the tongue: his tongue inside her, his mouth flat on her, his nose at her tailbone. Wet, contact shadow — no gap, no air.",
          deep: "Anatomically correct insertion with the tongue: his tongue pushed in as far as it reaches, his mouth pressed flat, his nose buried. Wet, contact shadow — no gap, no air.",
        },
        neg: "penis, fingers, tongue not touching, mouth closed, floating tongue",
      },
    ],
    poses: [
      { id: "knie_allfours", label: "Sie auf allen vieren", gruppe: "Kniend", text: "She is on all fours, back deeply arched, hips high, face in the pillow, knees apart.", contact: "her ass flush against his hips", axes: ["behind", "side", "macro"], neg: "back flat, hips low, elbows straight" },
      { id: "knie_kopf_tief", label: "Auf allen vieren, Kopf tief", gruppe: "Kniend", text: "She is on all fours with her chest lowered to the mattress, forehead down, hips the highest point.", contact: "her ass pushed up to his hips", axes: ["behind", "side", "macro"], neg: "chest lifted, back hollow" },
      { id: "knie_oberkoerper_tief", label: "Sie kniet, Brust auf der Matratze", gruppe: "Kniend", text: "She kneels with her chest on the mattress, arms stretched forward, hips raised.", contact: "her ass up at his hips", axes: ["behind", "macro"], neg: "upright kneeling, arms bent" },
      { id: "bauch_prone", label: "Sie liegt flach auf dem Bauch", gruppe: "Bäuchlings", text: "She lies flat on her stomach, legs together, arms above her head, cheek sideways, his weight on her back.", contact: "her ass flush against his hips", axes: ["behind", "macro"], neg: "hips raised, back hollow" },
      { id: "bauch_bettkante", label: "Sie liegt über der Bettkante", gruppe: "Bäuchlings", text: "She lies over the bed edge, cheek on the mattress, legs hanging, back arched.", contact: "her ass pressed against his hips", axes: ["behind", "side"], neg: "legs on the mattress, hips flat" },
      { id: "seit_loeffelchen", label: "Löffelchen, seitlich", gruppe: "Seitlage", text: "Both on their sides, her top leg pulled far forward, her back against his chest.", contact: "her hips pressed back onto him", axes: ["behind", "side"], neg: "both on the back, no leg lifted" },
      { id: "seit_langsam", label: "Seitlich, kaum Bewegung", gruppe: "Seitlage", text: "Both lie on their sides, barely moving, his hand flat on her belly.", contact: "his hips held still against her", axes: ["behind", "side", "macro"], neg: "fast motion blur, dynamic pose" },
      { id: "seit_bettrand", label: "Sie liegt seitlich am Rand", gruppe: "Seitlage", text: "She lies on her side at the edge, he stands beside the bed, one knee up on the mattress.", contact: "his hips at her from below, her top leg lifted", axes: ["side", "macro"], neg: "both on the mattress, camera high" },
      { id: "ruecken_beine_hoch", label: "Sie liegt, Beine hoch", gruppe: "Rückenlage", text: "She lies on her back, legs pushed up and apart, hips tilted, cushion under her hips.", contact: "his hips against her, tilted up", axes: ["side", "front", "macro"], neg: "legs down, pelvis flat" },
      { id: "ruecken_kissen", label: "Sie liegt auf dem Kissen, Knie angezogen", gruppe: "Rückenlage", text: "She lies on her back on a folded pillow, knees to her chest, holding her own thighs.", contact: "his hips into her raised pelvis", axes: ["side", "front", "macro"], neg: "no pillow, hips low" },
      { id: "reit_ruecken", label: "Sie reitet mit dem Rücken zu ihm", gruppe: "Reitend", text: "She sits on him facing away, hands braced on his thighs, back arched, head down.", contact: "she sits back onto him, slow", axes: ["behind", "pov", "side"], neg: "facing him, chest to chest" },
      { id: "sitz_schoss_ruecken", label: "Sie sitzt auf seinem Schoß, Rücken an ihm", gruppe: "Sitzend", text: "He sits on the bed edge, she on his lap with her back to his chest, his arm around her waist.", contact: "she sits down onto him, her back against him", axes: ["behind", "pov", "side"], neg: "facing each other, space between" },
      { id: "stand_wand", label: "Sie steht an der Wand", gruppe: "Stehend", text: "She stands facing the wall, forearms against it, feet apart, forehead to the plaster.", contact: "her ass pressed back to his hips", axes: ["behind", "side", "macro"], neg: "lying down, wall not visible" },
      { id: "vornueber_sofa", label: "Sie liegt über der Sofalehne", gruppe: "Vornüber", text: "She lies bent over the sofa armrest, hips over the edge, toes off the floor.", contact: "her ass at his hips, hips over the edge", axes: ["behind", "side"], neg: "sitting upright on the sofa" },
    ],
    actions: [
      { id: "haende_frei", label: "Hände frei", text: "Both his hands on her hips.", hands: false, braucht: "beide" },
      { id: "haare", label: "Haare gehalten", text: "His fist in her hair, head pulled back.", hands: true, braucht: "beide", werkzeuge: ["penis", "dildo"] },
      { id: "dagegen", label: "sie drückt dagegen", text: "She pushes back against him, slow and deliberate.", hands: false, stellungen: ["Kniend", "Bäuchlings", "Vornüber"] },
      { id: "hueften", label: "er hält ihre Hüften", text: "Both his hands clamped on her hips, holding her still.", hands: true, beide: true, braucht: "beide" },
      { id: "selbst", label: "Spielzeug dazu", text: "Her own hand between her legs, fingers on her clit.", hands: false, ihreHaende: true, werkzeuge: ["penis", "dildo"] },
      { id: "ruecken_druck", label: "Hand auf dem Rücken", text: "His palm flat between her shoulder blades, pressing her down.", hands: true, braucht: "beide", werkzeuge: ["penis", "dildo"], stellungen: ["Bäuchlings", "Kniend"] },
      { id: "blick_schulter", label: "Blick über die Schulter", text: "Her face turned, eyes back to him or the lens.", hands: false, blick: true, cam: ["behind", "macro"] },
      { id: "zittern", label: "zitternd", text: "Her thighs trembling, knuckles white in the sheet.", hands: false },
      { id: "kopf_hebt", label: "Kopf gehoben", text: "She lifts her head off the mattress, chin up, throat long.", hands: false, stellungen: ["Bäuchlings", "Kniend", "Vornüber"] },
      { id: "hand_haelt", label: "sie hält seine Hand", text: "Her hand over his, fingers laced, pressing it in.", hands: false, ihreHaende: true, braucht: "beide", werkzeuge: ["finger", "zunge"] },
      { id: "oel", label: "Öl", text: "Lube running at the contact, shining, one strand pulling between the bodies.", hands: false },
    ],
  },

  oral: {
    label: "Oral",
    personen: "both",
    werkzeuge: [
      {
        id: "penis",
        label: "mit seinem Penis",
        depthDefault: "head",
        depths: D_ORAL,
        anat: {
          lips: "Anatomically correct oral contact: only the glans between her lips, her lips sealed behind the corona, the shaft outside at a slight downward angle, the base at his body below her chin, nothing floating. Wet, contact shadow — no gap, no air.",
          head: "Anatomically correct oral insertion: the glans in her mouth, her lips sealed behind the corona, no more than a hand's width of shaft outside her lips, the base at his body, nothing floating. Her cheeks slightly hollowed. Wet, contact shadow — no gap, no air.",
          half: "Anatomically correct oral insertion: halfway in her mouth, her lips stretched around the shaft at the hand's width mark, the base at his body, his hand at her jaw. Wet, contact shadow — no gap, no air.",
          deep: "Anatomically correct oral insertion: buried to the base, her nose at his body, her lips at his pubic bone, nothing of the shaft visible, his hand on the back of her head. Wet, contact shadow — no gap, no air.",
        },
        neg: "cock floating in front of her face, shaft not touching her lips, gap between lips and shaft, penis bent, glans outside her mouth while claimed deep, toy-like anatomy",
      },
      {
        id: "dildo",
        label: "mit einem Dildo",
        depthDefault: "head",
        depths: D_ORAL,
        anat: {
          lips: "Anatomically correct oral contact with a dildo: the rounded tip goes in first, the flat base stays outside at her chin. Only the tip between her lips, the shaft outside, her own hand on the base, nothing floating. Wet, contact shadow — no gap, no air.",
          head: "Anatomically correct oral insertion with a dildo: the rounded tip goes in first, the flat base stays outside at her chin. The tip in her mouth, her lips sealed behind it, her hand on the base. Wet, contact shadow — no gap, no air.",
          half: "Anatomically correct oral insertion with a dildo: the rounded tip goes in first, the flat base stays outside at her chin. Halfway in her mouth, her lips stretched, her hand on the base, her knuckles at her chin. Wet, contact shadow — no gap, no air.",
          deep: "Anatomically correct oral insertion with a dildo: the rounded tip goes in first, the flat base stays outside at her chin. Pushed to the base, her lips at her own fist, her nose near it, nothing of the shaft visible. Wet, contact shadow — no gap, no air.",
        },
        neg: "dildo inserted base first, suction cup in her mouth, wide end inside, penis instead of dildo, dildo floating, gap between lips and toy",
      },
      {
        id: "finger",
        label: "mit seinen Fingern",
        depthDefault: "inside",
        depths: D_FINGER,
        anat: {
          rim: "Anatomically correct touch: his fingertips at her lips, her mouth open, his palm below, nothing floating. Wet, contact shadow — no gap, no air.",
          inside: "Anatomically correct insertion with fingers: two fingers in her mouth, her lips around them, his palm at her chin. Wet, contact shadow — no gap, no air.",
          palm: "Anatomically correct touch: his palm over her mouth, fingers in, her lips pressed to his hand. Wet, contact shadow — no gap, no air.",
        },
        neg: "penis, dildo, fingers merged, six fingers, blob hand",
      },
      {
        id: "zunge",
        label: "mit seiner Zunge",
        depthDefault: "rim",
        depths: D_ZUNGE,
        anat: {
          rim: "Anatomically correct touch: the tip of his tongue at her lips, his mouth just outside, her chin below. Wet, contact shadow — no gap, no air.",
          inside: "Anatomically correct insertion with the tongue: his tongue between her lips, his mouth on hers, his nose at her cheek. Wet, contact shadow — no gap, no air.",
          deep: "Anatomically correct insertion with the tongue: his tongue as deep as it reaches, his mouth pressed flat on hers, his nose denting her cheek. Wet, contact shadow — no gap, no air.",
        },
        neg: "penis, fingers, tongue not touching, mouths apart, floating tongue",
      },
    ],
    poses: [
      { id: "knie_vor_ihm", label: "Sie kniet vor ihm", gruppe: "Kniend", text: "She kneels in front of him, thighs apart on her heels, hands on his hips, chin lifted.", contact: "her lips at the shaft, her nose near his body", axes: ["pov", "side", "front"], neg: "she stands, head level with his chest" },
      { id: "knie_haende_schenkel", label: "Sie kniet aufrecht, Hände an den Schenkeln", gruppe: "Kniend", text: "She kneels upright, hands flat on her own thighs, back straight, chin up.", contact: "her lips at the shaft, throat long", axes: ["pov", "side", "front"], neg: "she leans forward, back rounded" },
      { id: "knie_sofa", label: "Sie kniet auf dem Sofa", gruppe: "Kniend", text: "She kneels on the cushion, forearms on the backrest, he stands in front of her.", contact: "her lips at the shaft, head tipped back", axes: ["pov", "side"], neg: "she sits on the sofa, no cushion under the knees" },
      { id: "knie_ueber_ihm", label: "Er liegt, sie kniet über ihm", gruppe: "Kniend", povUnten: true, text: "He lies on his back, she kneels above his hips and leans down over him, hair falling on his stomach.", contact: "her lips at the shaft from above", axes: ["pov_low", "side", "front"], neg: "he sits, she kneels on the floor" },
      { id: "knie_seitlich_er_liegt", label: "Er liegt, sie kniet seitlich", gruppe: "Kniend", povUnten: true, text: "He lies on his back, she kneels beside his hip and bends over him, one hand flat on his thigh.", contact: "her lips at the shaft from the side", axes: ["pov_low", "side", "macro"], neg: "she kneels between his legs, both upright" },
      { id: "sitz_vor_ihm", label: "Sie sitzt vor ihm auf der Kante", gruppe: "Sitzend", text: "She sits on the bed edge in front of him, back straight, one hand around the base.", contact: "her mouth at the shaft, the base in her hand", axes: ["pov", "side", "front"], neg: "she kneels, hips low" },
      { id: "sitz_zwischen_beinen", label: "Sie sitzt zwischen seinen Knien", gruppe: "Sitzend", text: "He sits on the bed edge, she sits on the floor between his knees, hands on his thighs.", contact: "her lips at the shaft, looking up", axes: ["pov", "side", "front"], neg: "she kneels upright, head high" },
      { id: "sitz_zwischen_knien", label: "Er sitzt, sie kniet zwischen seinen Knien", gruppe: "Sitzend", text: "He sits leaning back on both hands, she kneels forward between his knees, back arched.", contact: "her mouth at the shaft, hands on his thighs", axes: ["pov", "side"], neg: "she sits back on her heels, chest down" },
      { id: "sitz_bettkante_er_steht", label: "Er steht, sie sitzt auf der Kante", gruppe: "Sitzend", text: "He stands, she sits on the bed edge, head tipped back, throat long.", contact: "her lips at the shaft, her throat stretched", axes: ["pov", "side"], neg: "he sits, she stands" },
      { id: "sitz_zwischen_beinen_er_liegt", label: "Er liegt, sie sitzt zwischen seinen Schenkeln", gruppe: "Sitzend", povUnten: true, text: "He lies on his back with his knees up and apart, she sits between his thighs and leans down over him, elbows beside his hips.", contact: "her lips at the shaft, her chin at his base", axes: ["pov_low", "front", "side"], neg: "she kneels upright, his legs flat" },
      { id: "ruecken_kante", label: "Sie liegt mit dem Kopf über der Kante", gruppe: "Rückenlage", text: "She lies on her back, head tipped back over the bed edge, throat open, hair hanging.", contact: "her lips at the shaft, upside down", axes: ["pov", "side", "front"], neg: "head propped on a pillow, throat closed" },
      { id: "seit_neben_ihm", label: "Sie liegt seitlich an seinem Kopf", gruppe: "Seitlage", text: "She lies on her side, head turned to him, he kneels at her head.", contact: "her lips at the shaft, cheek hollow", axes: ["side", "macro"], neg: "she sits, both upright" },
      { id: "seit_neben_ihm_er_liegt", label: "Er liegt, sie liegt neben ihm", gruppe: "Seitlage", povUnten: true, text: "He lies on his back, she lies on her side beside him at his hip, propped on one elbow, her free hand at the base.", contact: "her lips at the shaft, her cheek at his hip", axes: ["pov_low", "side", "macro"], neg: "she sits up, far from him" },
      { id: "seit_69_oben", label: "69, sie oben", gruppe: "Seitlage", text: "She lies over him the other way round, her hips above his face, elbows on the mattress.", contact: "her lips at the shaft, hips lowered over him", axes: ["behind", "side", "macro"], neg: "hips raised away from his face" },
      { id: "seit_69_unten", label: "69, er oben", gruppe: "Seitlage", text: "He lies over her the other way round, weight on his forearms, her hands at his hips.", contact: "her lips at the shaft from below, hips up", axes: ["side", "front"], neg: "hips lowered, no arch" },
      { id: "stand_vor_ihr", label: "Er steht vor ihr", gruppe: "Stehend", text: "He stands in front of her, one knee on the bed, her head tipped back.", contact: "her lips at the shaft, her chin up", axes: ["pov", "side", "front"], neg: "he sits or kneels, head low" },
      { id: "vornueber_ueber_ihm_er_liegt", label: "Er liegt, sie stützt sich über ihm", gruppe: "Vornüber", povUnten: true, text: "He lies on his back, she is propped over him on both forearms, hair falling, mouth on him.", contact: "her lips at the shaft, her hair on his stomach", axes: ["pov_low", "side", "front"], neg: "she sits back, arms straight" },
    ],
    actions: [
      { id: "haende_frei", label: "Hände frei", text: "Her hands on his thighs.", hands: false, braucht: "beide" },
      { id: "hand_schaft", label: "Hand am Schaft", text: "Her own hand wrapped around the base, moving with her mouth.", hands: false, ihreHaende: true, werkzeuge: ["penis", "dildo"] },
      { id: "kopf_gehalten", label: "er hält ihren Kopf", text: "Both his hands on the sides of her head, holding her steady.", hands: true, beide: true, braucht: "beide", werkzeuge: ["penis", "dildo"] },
      { id: "haare", label: "Haare gehalten", text: "His fist in her hair, head held at his hip.", hands: true, braucht: "beide", werkzeuge: ["penis", "dildo"] },
      { id: "blick_oben", label: "Blick nach oben", text: "Her eyes rolled up to the lens while her mouth works.", hands: false, blick: true, cam: ["pov", "pov_low", "front", "macro"] },
      { id: "speichel", label: "Speichel", text: "Saliva running at the corner of her mouth, chin wet.", hands: false },
      { id: "hand_haelt", label: "Hand in seiner", text: "Her free hand holding his, fingers laced.", hands: false, ihreHaende: true, braucht: "beide", stellungen: ["Stehend", "Sitzend"] },
      { id: "stirn_huefte", label: "Stirn an seiner Hüfte", text: "Her forehead resting at his hip, eyes down.", hands: false, stellungen: ["Kniend", "Seitlage"] },
    ],
  },

  solo: {
    label: "Selbstbefriedigung",
    personen: "her",
    werkzeuge: [
      {
        id: "finger",
        label: "mit ihren Fingern",
        depthDefault: "inside",
        depths: D_FINGER,
        anat: {
          rim: "Anatomically correct touch, one person only, no penis in frame: her own fingertips at her opening, her palm outside, her wrist running to her forearm, nothing floating. Wet, contact shadow — no gap, no air.",
          inside: "Anatomically correct insertion, one person only, no penis in frame: two of her fingers inside to the second knuckle, her palm against her opening, her wrist outside. Wet, contact shadow — no gap, no air.",
          palm: "Anatomically correct touch, one person only, no penis in frame: her palm flat on her vulva, fingers buried, the heel of her hand at her perineum. Wet, contact shadow — no gap, no air.",
        },
        neg: "penis inside her, penis in frame, second person's hand, fingers merged, six fingers, blob hand, floating hand",
      },
      {
        id: "dildo",
        label: "mit einem Dildo",
        depthDefault: "half",
        depths: D_DILDO,
        anat: {
          half: "Anatomically correct insertion with a dildo, one person only, no penis in frame: the rounded tip goes in first, the flat base with the suction cup stays outside at her opening. The tip and the first third inside, hidden behind her labia, her own hand at the base, nothing floating. The labia minora gripped around the toy. Wet, contact shadow — no gap, no air.",
          deep: "Anatomically correct insertion with a dildo, one person only, no penis in frame: the rounded tip goes in first, the flat base with the suction cup stays outside at her opening. Pushed to the base, the base flat at her, her hand closed around it, her knuckles at her pubis. Wet, contact shadow — no gap, no air.",
          tip: "Anatomically correct insertion with a dildo, one person only, no penis in frame: the rounded tip goes in first, the flat base with the suction cup stays outside at her opening. Only the tip inside, the shaft outside, her hand on the base, nothing floating. Wet, contact shadow — no gap, no air.",
        },
        neg: "dildo inserted base first, suction cup inside her, wide end inside, penis inside her, second person's hand, dildo floating, toy colors",
      },
    ],
    poses: [
      { id: "ruecken_bein_gestellt", label: "Sie liegt, ein Knie gestellt", gruppe: "Rückenlage", text: "She lies on her back, one knee up and fallen outward, the other leg long, free hand on her breast.", contact: "her hand between her legs, wrist at her thigh", axes: ["front", "side", "macro"], neg: "both legs flat, no knee up" },
      { id: "ruecken_beide_weit", label: "Sie liegt, beide Knie weit", gruppe: "Rückenlage", text: "She lies on her back, both knees up and wide, soles on the mattress, hips tilted.", contact: "her hand at her opening, wrist inside her thighs", axes: ["front", "macro"], neg: "legs closed, knees together" },
      { id: "ruecken_kissen", label: "Sie liegt auf dem Kissen", gruppe: "Rückenlage", text: "She lies on a folded pillow, hips raised, one leg hooked over the armrest of the bed.", contact: "her hand at her opening, wrist over her hip", axes: ["front", "side", "macro"], neg: "no pillow, hips low" },
      { id: "seit_oben", label: "Sie liegt seitlich, Bein hoch", gruppe: "Seitlage", text: "She lies on her side, top leg pulled high, head on her arm.", contact: "her hand between her thighs, wrist at the hip", axes: ["side", "macro"], neg: "on her back, both legs down" },
      { id: "bauch_becken_hoch", label: "Sie liegt bäuchlings, Becken hoch", gruppe: "Bäuchlings", text: "She lies on her stomach, hips lifted, one arm under her cheek, the other reaching back.", contact: "her hand from behind, wrist at her ass", axes: ["behind", "side", "macro"], neg: "hips flat, arm in front" },
      { id: "knie_weit", label: "Sie kniet, Knie weit", gruppe: "Kniend", text: "She kneels upright, knees wide, back arched, free hand in her hair.", contact: "her hand below her belly", axes: ["front", "macro"], neg: "she sits on her heels, back rounded" },
      { id: "knie_stirn_laken", label: "Sie kniet, Stirn auf dem Laken", gruppe: "Kniend", text: "She kneels with her forehead down on the mattress, hips high, arm reaching back.", contact: "her hand from behind, forearm along her thigh", axes: ["behind", "side", "macro"], neg: "upright, chest lifted" },
      { id: "sitz_angelehnt", label: "Sie sitzt angelehnt", gruppe: "Sitzend", text: "She sits leaning back against the headboard, knees up and apart, chin down.", contact: "her hand between her thighs", axes: ["front", "side", "macro"], neg: "lying down, no headboard" },
      { id: "sitz_boden_wand", label: "Sie sitzt am Boden an der Wand", gruppe: "Sitzend", text: "She sits on the floor with her back to the wall, legs open, one knee fallen out.", contact: "her hand low between her legs", axes: ["front", "macro"], neg: "on a bed, no wall" },
      { id: "sitz_sessel", label: "Sie sitzt im Sessel", gruppe: "Sitzend", text: "She sits deep in an armchair, one leg over the armrest, the other wide.", contact: "her hand between her legs, wrist at the seat", axes: ["front", "macro"], neg: "on the floor, no chair" },
      { id: "stand_fuss_bettkante", label: "Sie steht, Fuß auf der Kante", gruppe: "Stehend", text: "She stands with one foot up on the bed edge, back at the wall, hips pushed forward.", contact: "her hand from below, wrist at her thigh", axes: ["front", "side", "macro"], neg: "sitting, weight off the feet" },
      { id: "vornueber_bett", label: "Sie beugt sich über das Bett", gruppe: "Vornüber", text: "She bends forward at the waist, palms on the bed, hair hanging, feet apart.", contact: "her hand reaching back between her legs", axes: ["behind", "side", "macro"], neg: "upright, hands on the hips" },
    ],
    actions: [
      { id: "hand_frei", label: "Hand frei", text: "Her free hand flat on her stomach.", hands: false, ihreHaende: true },
      { id: "hand_brust", label: "Hand an der Brust", text: "Her free hand cupping her own breast, thumb at the nipple.", hands: false, ihreHaende: true },
      { id: "hand_haar", label: "Hand im Haar", text: "Her free hand twisted into her hair.", hands: false, ihreHaende: true, stellungen: ["Kniend", "Rückenlage", "Sitzend"] },
      { id: "hand_schenkel", label: "Hand am Oberschenkel", text: "Her free hand gripping her own thigh, fingers denting.", hands: false, ihreHaende: true },
      { id: "hand_hals", label: "Hand am Hals", text: "Her free hand flat on her own throat.", hands: false, ihreHaende: true, stellungen: ["Rückenlage", "Kniend", "Sitzend"] },
      { id: "blick", label: "Blick in die Kamera", text: "Her eyes open, straight into the lens.", hands: false, blick: true, cam: ["front", "macro", "pov"] },
      { id: "augen_zu", label: "Augen zu", text: "Her eyes shut, mouth open, breath caught.", hands: false },
      { id: "mund_offen", label: "Mund offen", text: "Her lips parted, breath visible, no sound.", hands: false, cam: ["front", "macro", "pov"] },
    ],
  },

  handjob: {
    label: "Handarbeit",
    personen: "both",
    werkzeuge: [
      {
        id: "hand",
        label: "mit seiner Hand",
        artig: "contact",
        depthDefault: "half",
        depths: D_HAND,
        anat: {
          tip: "Anatomically correct grip: only the glans held between her fingers, her hand just under the corona, the shaft free below, the base at his body, nothing floating. Pre-cum at the glans, contact shadow — no gap, no air.",
          half: "Anatomically correct grip: her fist closed around the lower half of the shaft, the glans free above her hand, no more than a hand's width of shaft visible, the base at his body, nothing floating. Lube shining on the shaft, contact shadow — no gap, no air.",
          deep: "Anatomically correct grip: her fist closed at his body, the whole shaft in her hand, only the glans free above her thumb and index, nothing floating. Lube or pre-cum at the glans, contact shadow — no gap, no air.",
        },
        neg: "cock floating, shaft not in her fist, hand without forearm, fingers merged, glans covered while claimed free, toy-like anatomy",
      },
    ],
    poses: [
      { id: "knie_vor_ihm", label: "Sie kniet vor ihm", gruppe: "Kniend", text: "She kneels in front of him, thighs on her heels, looking up.", contact: "her fist at the shaft, her wrist at his hip", axes: ["pov", "side", "front"], neg: "she stands, head at his chest" },
      { id: "knie_ueber_ihm", label: "Er liegt, sie kniet über ihm", gruppe: "Kniend", povUnten: true, text: "He lies on his back, she kneels above his thighs, weight back on her heels.", contact: "her fist at the shaft from above, wrist straight", axes: ["pov_low", "side", "front", "macro"], neg: "he sits, she kneels on the floor" },
      { id: "seit_neben_ihm", label: "Sie sitzt neben ihm", gruppe: "Seitlage", text: "She sits beside him, shoulder to shoulder, leaning in.", contact: "her fist at the shaft, her forearm across his thigh", axes: ["side", "front", "macro"], neg: "she kneels in front, far away" },
      { id: "seit_kopf_huefte", label: "Sie liegt an seiner Hüfte", gruppe: "Seitlage", povUnten: true, text: "She lies on her side beside him, head resting at his hip, one arm across his thigh.", contact: "her fist at the shaft, her cheek at his hip", axes: ["pov_low", "side", "macro"], neg: "she sits upright beside him" },
      { id: "sitz_zwischen_beinen", label: "Sie sitzt zwischen seinen Knien", gruppe: "Sitzend", text: "He sits leaning back, she sits between his knees, cheek near his thigh.", contact: "her fist at the shaft, looking up", axes: ["pov", "side"], neg: "she stands in front of him" },
      { id: "sitz_hinter_ihm", label: "Sie sitzt hinter ihm", gruppe: "Sitzend", text: "He sits on the floor between her knees, she sits on the sofa behind him, arms around him.", contact: "her fist at the shaft from behind, her chin at his shoulder", axes: ["front", "side"], neg: "she sits in front of him" },
      { id: "stand_vor_ihm", label: "Sie steht vor ihm", gruppe: "Stehend", text: "He sits on the bed edge, she stands between his knees, looking down.", contact: "her fist at the shaft, her wrist at his hip", axes: ["side", "front", "pov"], neg: "she kneels, head low" },
      { id: "vornueber_ueber_ihm", label: "Er liegt, sie stützt sich über ihm", gruppe: "Vornüber", povUnten: true, text: "He lies on his back, she is propped on one elbow above him, hair falling.", contact: "her fist at the shaft from above", axes: ["pov_low", "side", "front", "macro"], neg: "she sits back, arms straight" },
    ],
    actions: [
      { id: "blick_oben", label: "Blick nach oben", text: "Her eyes up to him or the lens while her hand moves.", hands: false, blick: true, cam: ["pov", "pov_low", "front", "macro"] },
      { id: "zweite_hand", label: "Hand am Schaft", text: "Her second hand on the base, both hands working.", hands: false, ihreHaende: true },
      { id: "speichel", label: "Speichel", text: "Saliva on the glans, wet shine.", hands: false },
      { id: "er_fuehrt", label: "er hält ihre Hand", text: "His hand over hers, guiding the pace.", hands: true, braucht: "beide" },
      { id: "hand_bauch", label: "Hand an seinem Bauch", text: "Her free hand flat on his stomach, fingers spread.", hands: true, ihreHaende: true, braucht: "beide" },
      { id: "stirn_huefte", label: "Stirn an seiner Hüfte", text: "Her forehead resting at his hip, eyes down.", hands: false, stellungen: ["Seitlage", "Kniend"] },
    ],
  },

  fingering: {
    label: "Fingern",
    personen: "both",
    werkzeuge: [
      {
        id: "finger",
        label: "mit seinen Fingern",
        depthDefault: "inside",
        depths: D_FINGER,
        anat: {
          rim: "Anatomically correct touch: his fingertips at her opening, his palm outside, his wrist running to his forearm, nothing floating. Her labia minora parted by the fingertips. Wet, contact shadow — no gap, no air.",
          inside: "Anatomically correct insertion with fingers: two fingers inside to the second knuckle, his palm against her opening, his wrist outside. Wet, contact shadow — no gap, no air.",
          palm: "Anatomically correct touch: his palm flat on her vulva, fingers buried, the heel of his hand at her perineum. Wet, contact shadow — no gap, no air.",
        },
        neg: "penis inserted, penis in frame, dildo, fingers merged, six fingers, blob hand, floating hand",
      },
    ],
    poses: [
      { id: "seit_neben_ihr", label: "Er liegt neben ihr", gruppe: "Seitlage", text: "She lies on her back, he propped on one elbow beside her, her near leg pulled over his.", contact: "his hand between her thighs", axes: ["side", "front", "macro"], neg: "he sits, far from her" },
      { id: "seit_beine_schulter", label: "Ihre Beine über seiner Schulter", gruppe: "Seitlage", text: "She lies on her back, both legs over his shoulder, he kneels beside the bed.", contact: "his hand between her thighs, wrist at her hip", axes: ["side", "macro"], neg: "legs down on the mattress" },
      { id: "bauch_neben_ihr", label: "Sie liegt bäuchlings, er neben ihr", gruppe: "Bäuchlings", text: "She lies on her stomach, hips lifted, cheek turned to him, one knee drawn up.", contact: "his hand from behind, wrist at her ass", axes: ["behind", "side", "macro"], neg: "on her back, hand from the front" },
      { id: "knie_hinter_ihr", label: "Sie kniet, er hinter ihr", gruppe: "Kniend", text: "She kneels upright, back arched, he kneels close behind, chin at her shoulder.", contact: "his hand from behind, over her hip", axes: ["behind", "side", "macro"], neg: "he kneels in front of her" },
      { id: "sitz_zwischen_seinen_beinen", label: "Sie sitzt zwischen seinen Beinen", gruppe: "Sitzend", text: "She sits back against his chest, both facing the same way, her legs over his.", contact: "his hand from behind, over her hip", axes: ["front", "side", "macro"], neg: "facing each other, chest to chest" },
      { id: "sitz_schoss", label: "Sie sitzt vor ihm auf der Kante", gruppe: "Sitzend", text: "He sits on the bed edge, she sits between his knees facing away, his chin at her shoulder.", contact: "his hand from behind, below her belly", axes: ["front", "side", "macro"], neg: "she faces him, his hand from the front" },
      { id: "sitz_bettkante", label: "Sie sitzt auf der Kante, er kniet", gruppe: "Sitzend", text: "She sits on the bed edge, knees apart, leaning back on both hands, he kneels in front.", contact: "his hand from below, wrist at the edge", axes: ["front", "side", "macro"], neg: "she lies down, no edge" },
      { id: "sitz_sessel", label: "Sie sitzt im Sessel", gruppe: "Sitzend", text: "She sits deep in an armchair, one leg over the armrest, he kneels in front of her.", contact: "his hand from below, her leg over his shoulder", axes: ["front", "macro"], neg: "on the bed, no chair" },
      { id: "stand_hinter_ihr", label: "Sie steht, er hinter ihr", gruppe: "Stehend", text: "She stands, he behind her, her back against his chest, one hand on her breast.", contact: "his hand from behind, below her belly", axes: ["front", "side", "macro"], neg: "lying down, no standing" },
      { id: "stand_wand", label: "Sie lehnt an der Wand", gruppe: "Stehend", text: "She leans back at the wall, one foot up on the skirting, he stands close in front.", contact: "his hand from below, her thigh over his wrist", axes: ["front", "side", "macro"], neg: "she sits, wall not visible" },
    ],
    actions: [
      { id: "hand_frei", label: "Hand frei", text: "His other hand loose on his own thigh, fingers relaxed.", hands: false, braucht: "beide" },
      { id: "hand_brust", label: "Hand an der Brust", text: "His other hand cupping her breast.", hands: true, braucht: "beide" },
      { id: "hand_hals", label: "Hand an der Kehle", text: "His other hand flat on her throat.", hands: true, braucht: "beide" },
      { id: "blick", label: "Blick in die Kamera", text: "Her eyes into the lens, mouth open.", hands: false, blick: true, cam: ["front", "macro", "pov"] },
      { id: "haelt_ihn", label: "sie hält seine Hand", text: "Her hand over his, pressing it in.", hands: true, ihreHaende: true, braucht: "beide" },
      { id: "stirn_schlaele", label: "Stirn an seiner Schläfe", text: "Her forehead against his temple, eyes shut.", hands: false, braucht: "beide", stellungen: ["Seitlage", "Kniend", "Sitzend"] },
    ],
  },

  brust: {
    label: "Brüste",
    personen: "both",
    werkzeuge: [
      {
        id: "penis",
        label: "mit seinem Penis zwischen den Brüsten",
        artig: "contact",
        depthDefault: "press",
        depths: D_BRUST,
        anat: {
          press: "Anatomically correct contact: the shaft pressed flat in the fold between her breasts, her hands pushing both breasts together around it, the glans just above them, the base of the shaft at his body below her ribs, nothing floating. No insertion. Lube shining on the shaft, contact shadow — no gap, no air.",
          lips: "Anatomically correct contact: the shaft in the fold between her breasts, the glans pushed up to her lips, her mouth open on it, her hands holding her breasts together, the base at his body below her ribs. Lube, contact shadow — no gap, no air.",
        },
        neg: "cock floating above her chest, shaft not between the breasts, breasts not held, gap between shaft and skin, penis rendered as a separate object, toy-like anatomy",
      },
      {
        id: "finger",
        label: "mit seinen Fingern an den Warzen",
        artig: "contact",
        depthDefault: "tip",
        depths: [
          ["Fingerspitzen", "tip", "his fingertips on her nipples, {L}, the hand outside", "fingertips on the nipples, the hand outside", "fingers buried while claimed fingertips"],
          ["gekniffen", "pinch", "her nipples pinched between thumb and index, {L}, the hand outside", "nipples pinched between thumb and index", "open hand while claimed pinched"],
        ],
        anat: {
          tip: "Anatomically correct touch: his fingertips on her nipples, the breast lifted slightly, his palm above, his wrist outside, nothing floating. The areola drawn tight. Contact shadow — no gap, no air.",
          pinch: "Anatomically correct touch: her nipple pinched between thumb and index, pulled a little, the areola drawn into a point, his hand outside. Contact shadow — no gap, no air.",
        },
        neg: "penis, third hand, fingers merged, six fingers, blob hand, floating hand",
      },
      {
        id: "zunge",
        label: "mit seiner Zunge an den Warzen",
        artig: "contact",
        depthDefault: "tip",
        depths: [
          ["Zungenspitze", "tip", "the tip of his tongue on her nipple, {L}, his mouth just outside", "the tongue tip on the nipple, his mouth outside", "mouth flat on her while claimed tip"],
          ["Zunge breit", "flat", "his tongue flat over the areola, {L}, his mouth pressed on", "the tongue flat over the areola, his mouth pressed on", "tongue tip only while claimed flat"],
        ],
        anat: {
          tip: "Anatomically correct touch with the tongue: the tip of his tongue on her nipple, the areola drawn tight, his mouth just outside, her chin below. Wet, contact shadow — no gap, no air.",
          flat: "Anatomically correct touch with the tongue: his tongue flat over the areola, the breast pushed up by his mouth, his nose at her skin. Wet, contact shadow — no gap, no air.",
        },
        neg: "penis, fingers, tongue not touching, mouth closed, floating tongue",
      },
    ],
    poses: [
      { id: "ruecken_arme_oben", label: "Sie liegt, Arme über Kopf", gruppe: "Rückenlage", text: "She lies on her back, both arms above her head, chest open, breasts fallen to the sides.", contact: "his body over her chest, her breasts lifted by his weight", axes: ["pov", "side", "front", "macro"], neg: "breasts flattened to the sides, chest caved in, arms at her body" },
      { id: "ruecken_kissen", label: "Sie liegt auf dem Kissen, Brust hoch", gruppe: "Rückenlage", text: "She lies on a folded pillow, shoulders raised, chest arched, hands in his hair.", contact: "his mouth at her chest, her breast lifted", axes: ["pov", "side", "macro"], neg: "shoulders flat, chest sunk, hands at her sides" },
      { id: "seit_oben", label: "Sie liegt seitlich, Brust fällt vor", gruppe: "Seitlage", text: "She lies on her side, the upper breast fallen forward, one arm above her head.", contact: "his mouth at the hanging breast", axes: ["side", "macro"], neg: "upper breast not falling forward, chest turned up" },
      { id: "knie_aufrecht", label: "Sie kniet aufrecht, Brust vor", gruppe: "Kniend", text: "She kneels upright, back arched, breasts pushed forward, hands behind her neck.", contact: "his hands on her breasts, lifting them", axes: ["pov", "front", "side"], neg: "slouched back, breasts fallen together, chest closed" },
      { id: "sitz_angelehnt", label: "Sie sitzt angelehnt", gruppe: "Sitzend", text: "She sits leaning back on both hands, chest open, head tipped back.", contact: "his mouth at her chest from above", axes: ["pov", "front", "side"], neg: "chest closed, shoulders rolled forward, head down" },
      { id: "sitz_auf_ihm", label: "Sie sitzt auf seinem Schoß", gruppe: "Sitzend", text: "He sits, she straddles his lap, breasts at his face, hands on his shoulders.", contact: "her breasts at his mouth, pressed to him", axes: ["pov", "front", "side", "macro"], neg: "space between her chest and his face" },
      { id: "vornueber_bett", label: "Sie beugt sich über das Bett", gruppe: "Vornüber", text: "She bends over the bed edge, breasts hanging, hair down, toes lifted.", contact: "his hands under her breasts, holding them up", axes: ["behind", "side", "macro"], neg: "breasts not hanging, chest lifted, standing upright" },
      { id: "vornueber_schoss", label: "Sie liegt über seinem Schoß", gruppe: "Vornüber", text: "She lies over his lap on the sofa, chest hanging, one arm on the floor.", contact: "his hand under her breast, the shaft against her chest", axes: ["side", "macro"], neg: "sitting upright on his lap, chest up" },
    ],
    actions: [
      { id: "haende_frei", label: "Hände frei", text: "Her hands in his hair.", hands: false, ihreHaende: true },
      { id: "sie_drueckt", label: "sie drückt zusammen", text: "Both her hands pushing her breasts together around it.", hands: false, ihreHaende: true, werkzeuge: ["penis"] },
      { id: "er_drueckt", label: "er drückt zusammen", text: "Both his hands pushing her breasts together, fingers spread.", hands: true, beide: true, braucht: "beide", werkzeuge: ["penis"] },
      { id: "blick", label: "Blick in die Kamera", text: "Her eyes into the lens, mouth open.", hands: false, blick: true, cam: ["front", "pov", "macro"] },
      { id: "haare", label: "Hand im Haar", text: "Her hand twisted into her own hair.", hands: false, ihreHaende: true },
      { id: "speichel", label: "Speichel", text: "Saliva on the glans, running down the shaft.", hands: false, werkzeuge: ["penis"] },
      { id: "stoehnen", label: "Mund offen", text: "Her lips parted, breath hard, eyes shut.", hands: false },
    ],
  },

  schenkel: {
    label: "Schenkel",
    personen: "both",
    werkzeuge: [
      {
        id: "penis",
        label: "mit seinem Penis zwischen den Schenkeln",
        artig: "contact",
        depthDefault: "press",
        depths: D_SCHENKEL,
        anat: {
          press: "Anatomically correct contact: the shaft pressed flat in the fold of her closed thighs, both legs together, the glans just in front of her, the base of the shaft at his body behind her, nothing floating. No insertion. Wet shine along the shaft, contact shadow — no gap, no air.",
          slip: "Anatomically correct contact: the shaft between her closed thighs, the glans slipping at her opening without entering, the labia parted by the tip, the base at his body behind her. Wet, contact shadow — no gap, no air.",
          lips: "Anatomically correct contact: the shaft between her thighs, the glans held between her labia without going deeper, the labia closed around the corona, the base at his body. Wet, contact shadow — no gap, no air.",
        },
        neg: "cock floating between the legs, shaft not between the thighs, thighs apart, gap between shaft and skin, penis rendered as a separate object, toy-like anatomy",
      },
    ],
    poses: [
      { id: "seit_beine_geschlossen", label: "Löffelchen, Beine geschlossen", gruppe: "Seitlage", text: "Both lie on their sides, he behind her, her legs pressed together and pulled back, his hand on her hip.", contact: "his hips at her ass, the shaft in the fold of her thighs", axes: ["behind", "side", "macro"], neg: "thighs apart, gap between the legs, top leg lifted high" },
      { id: "ruecken_beine_zu", label: "Sie liegt, Beine geschlossen hoch", gruppe: "Rückenlage", text: "She lies on her back, both legs closed and lifted, ankles together, he kneels over her thighs.", contact: "his hips above her closed thighs, the shaft in the fold", axes: ["side", "front", "macro"], neg: "legs falling open, knees apart, ankles crossed" },
      { id: "bauch_beine_zu", label: "Sie liegt bäuchlings, Beine zu", gruppe: "Bäuchlings", text: "She lies flat on her stomach, legs pressed together, hips lifted slightly, face in the pillow.", contact: "his hips on her closed thighs, weight low", axes: ["behind", "macro"], neg: "hips too high, thighs spread, back hollow" },
      { id: "knie_beine_zu", label: "Sie kniet, Knie zusammen", gruppe: "Kniend", text: "She kneels upright with her knees together, back arched against him, his arm across her chest.", contact: "her thighs closed around the shaft, his hips behind", axes: ["behind", "side", "pov"], neg: "knees apart, thighs open, back rounded" },
      { id: "vornueber_bettkante", label: "Sie beugt sich über die Kante", gruppe: "Vornüber", text: "She bends over the bed edge, legs straight and together, hair hanging, heels lifted.", contact: "her thighs closed, his hips behind her", axes: ["behind", "side", "macro"], neg: "legs apart, heels flat, standing upright" },
      { id: "stand_wand_beine_zu", label: "Sie steht an der Wand, Beine zu", gruppe: "Stehend", text: "She stands at the wall, legs together, cheek to the plaster, his hand on her belly.", contact: "his hips at her ass, her thighs closed", axes: ["behind", "side", "macro"], neg: "legs apart, feet wide, sitting down" },
    ],
    actions: [
      { id: "haende_frei", label: "Hände frei", text: "His hands on her hips.", hands: false, braucht: "beide" },
      { id: "hand_bauch", label: "Hand auf dem Bauch", text: "His palm flat on her belly, holding her back against him.", hands: true, braucht: "beide" },
      { id: "sie_drueckt", label: "sie presst die Beine", text: "She presses her thighs tighter together, muscles taut.", hands: false, ihreHaende: true },
      { id: "selbst", label: "sie spielt sich selbst", text: "Her own hand at her clit, fingers quick.", hands: false, ihreHaende: true },
      { id: "blick_schulter", label: "Blick über die Schulter", text: "Her face turned, eyes back to him or the lens.", hands: false, blick: true, cam: ["behind", "macro"] },
      { id: "haare", label: "Haare gehalten", text: "His fist in her hair, head pulled back.", hands: true, braucht: "beide", stellungen: ["Kniend", "Vornüber"] },
    ],
  },

  anal_ihn: {
    label: "Anal beim Mann",
    personen: "both",
    werkzeuge: [
      {
        id: "finger",
        label: "mit ihren Fingern",
        depthDefault: "inside",
        depths: D_FINGER_HIM,
        anat: {
          rim: "Anatomically correct touch on him: her fingertip at his ring, the skin pale and puckered, his balls hanging just below, his soft shaft between the legs, nothing floating. Lube shining, contact shadow — no gap, no air.",
          inside: "Anatomically correct insertion on him: two fingers inside to the second knuckle, her palm at his sacrum, his ring stretched around the knuckles, his balls hanging, the soft shaft untouched between the legs. Lube, contact shadow — no gap, no air.",
          palm: "Anatomically correct touch on him: her palm pressed at his perineum, fingers buried, his balls pushed up by the heel of her hand. Lube, contact shadow — no gap, no air.",
        },
        neg: "vulva instead of anus, anus closed around nothing, no balls, dry ring, fingers merged, floating hand",
      },
      {
        id: "dildo",
        label: "mit einem Dildo",
        depthDefault: "half",
        depths: D_DILDO_HIM,
        anat: {
          half: "Anatomically correct anal insertion on him: the rounded tip goes in first, the flat base with the suction cup stays outside at his ring. The tip and the first third inside, his ring stretched pale around the toy, her own hand at the base, his balls hanging below, nothing floating. Lube at the contact, contact shadow — no gap, no air.",
          deep: "Anatomically correct anal insertion on him: the rounded tip goes in first, the flat base with the suction cup stays outside at his ring. Pushed to the base, the base flat at his ring, her hand closed around it, his balls pushed aside. Lube, contact shadow — no gap, no air.",
          tip: "Anatomically correct anal insertion on him: the rounded tip goes in first, the flat base with the suction cup stays outside at his ring. Only the tip inside, the ring taut around it, the shaft outside, her hand on the base. Lube, contact shadow — no gap, no air.",
        },
        neg: "dildo inserted base first, suction cup inside him, wide end inside, vulva instead of anus, no balls, dildo floating",
      },
      {
        id: "strap",
        label: "mit dem Umschnallgürtel",
        depthDefault: "half",
        depths: D_STRAP,
        anat: {
          half: "Anatomically correct pegging: the strap-on half inside him, his ring stretched pale around it, the black harness straps over her hips, the shaft outside with her hips right behind it, nothing floating. Lube shining at the contact, contact shadow — no gap, no air.",
          deep: "Anatomically correct pegging: she is buried to the base, her hips flat against him, the base plate of the harness at his ring, nothing of the shaft visible, the straps creased against her skin. Lube, contact shadow — no gap, no air.",
          tip: "Anatomically correct pegging: only the tip inside, his ring taut around it, the shaft outside at a shallow angle, her hips still a hand's width away. Lube, contact shadow — no gap, no air.",
        },
        neg: "vulva instead of anus, toy floating, no harness, straps missing, no balls, gap between the hips, toy colors",
      },
      {
        id: "zunge",
        label: "mit ihrer Zunge",
        depthDefault: "rim",
        depths: D_ZUNGE_HIM,
        anat: {
          rim: "Anatomically correct touch with the tongue on him: the tip of her tongue at his ring, his balls hanging just above, her mouth outside. Wet, contact shadow — no gap, no air.",
          inside: "Anatomically correct insertion with the tongue on him: her tongue inside him, her mouth flat on his ring, her nose at his perineum. Wet, contact shadow — no gap, no air.",
          deep: "Anatomically correct insertion with the tongue on him: her tongue as deep as it reaches, her mouth pressed flat, her nose buried at his perineum. Wet, contact shadow — no gap, no air.",
        },
        neg: "vulva instead of anus, no balls, tongue not touching, mouth closed, floating tongue",
      },
    ],
    poses: [
      { id: "knie_allfours_er", label: "Er auf allen vieren", gruppe: "Kniend", text: "He is on all fours, knees apart, back hollowed, forehead down on the mattress, his soft shaft hanging.", contact: "his ass pushed back to her hips", axes: ["behind", "side", "pov", "macro"], neg: "back flat, hips low, elbows straight" },
      { id: "knie_brust_tief_er", label: "Er kniet, Brust tief", gruppe: "Kniend", text: "He kneels with his chest down on the mattress, hips high, arms stretched forward, cheek turned.", contact: "his hips raised to her", axes: ["behind", "macro", "pov"], neg: "upright kneeling, chest lifted" },
      { id: "bauch_flach_er", label: "Er liegt flach auf dem Bauch", gruppe: "Bäuchlings", text: "He lies flat on his stomach, a pillow under his hips, legs slightly apart, cheek turned sideways.", contact: "his ass lifted by the pillow", axes: ["behind", "macro"], neg: "hips flat, no pillow, legs together" },
      { id: "ruecken_beine_hoch_er", label: "Er liegt, Beine hoch", gruppe: "Rückenlage", povUnten: true, text: "He lies on his back, knees pulled up and apart, one hand under his thigh, she kneels between his legs.", contact: "his legs open, she between them", axes: ["front", "side", "pov_low", "macro"], neg: "legs down, knees together" },
      { id: "seit_loeffelchen_er", label: "Seitlich, er vorn", gruppe: "Seitlage", text: "Both lie on their sides, he in front, his top leg pulled forward, her arm over his hip.", contact: "his hips back against her", axes: ["side", "macro"], neg: "both on the back, no leg lifted" },
      { id: "sitz_schoss_er", label: "Er sitzt auf der Kante", gruppe: "Sitzend", text: "He sits on the bed edge leaning back on both hands, she stands between his knees.", contact: "she between his legs, at his ring", axes: ["front", "side", "pov"], neg: "he lies, she kneels" },
      { id: "reit_er", label: "Er sitzt auf ihr", gruppe: "Reitend", text: "He sits down on her, back to her chest, her hands on his hips, his knees wide.", contact: "he sits down onto her, his back against her", axes: ["front", "side", "pov", "macro"], neg: "facing her, chest to chest" },
      { id: "stand_vornueber_er", label: "Er beugt sich über die Kommode", gruppe: "Vornüber", text: "He stands bent over the dresser, forearms on the wood, legs apart, head down.", contact: "his hips pushed back to her", axes: ["behind", "side", "macro"], neg: "upright, hands on the hips" },
    ],
    actions: [
      { id: "haende_frei", label: "Hände frei", text: "Her hands on his hips, holding him still.", hands: false, ihreHaende: true, braucht: "beide" },
      { id: "haare", label: "Haare gehalten", text: "Her fist in his hair, head pulled back.", hands: true, ihreHaende: true, braucht: "beide", werkzeuge: ["strap", "dildo"] },
      { id: "selbst", label: "er spielt sich selbst", text: "His own hand around his shaft, stroking slowly, the glans wet.", hands: true, werkzeuge: ["strap", "dildo", "finger"] },
      { id: "ruecken_druck", label: "Hand auf dem Rücken", text: "Her palm flat between his shoulder blades, pressing him down.", hands: true, ihreHaende: true, braucht: "beide", stellungen: ["Bäuchlings", "Kniend", "Vornüber"] },
      { id: "blick_schulter", label: "Blick über die Schulter", text: "His face turned, eyes back to her or the lens, jaw slack.", hands: false, blick: true, cam: ["behind", "macro", "pov"] },
      { id: "zittern", label: "zitternd", text: "His thighs trembling, knuckles white in the sheet, breath ragged.", hands: false },
      { id: "kopf_hebt", label: "Kopf gehoben", text: "He lifts his head, chin up, throat long, eyes shut.", hands: false, stellungen: ["Bäuchlings", "Kniend", "Vornüber"] },
      { id: "oel", label: "Öl", text: "Lube running at the contact, shining, one strand pulling between the bodies.", hands: false },
    ],
  },
};