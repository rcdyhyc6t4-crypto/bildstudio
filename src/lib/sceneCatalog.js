// Fixed prompt blocks, verbatim from the brief. English goes to Venice, German is display only.
export const BLOCKS = {
  identity: {
    en: "SAME WOMAN as in all reference images. Identical face, identical hair in color, length and texture, identical body proportions, identical breast shape and size, identical hips, same skin tone, same moles and tattoos, same pubic hair. Do not beautify, do not slim, do not enlarge the breasts, keep her exact body.",
    de: "Dieselbe Frau wie auf dem Referenzbild. Gesicht, Haare, Proportionen, Brüste, Hüften, Muttermale und Schamhaar identisch. Nicht verschönern, nicht schlanker.",
  },
  maleAnon: {
    en: "The man is anonymous: only his torso, arms, thighs and hips visible, his head out of frame. Hands with short nails. No male face visible.",
    de: "Der Mann bleibt anonym: nur Torso, Arme, Oberschenkel und Hüften, Kopf außerhalb des Bildes. Kein Männergesicht.",
  },
  penis: {
    en: "His penis is cleanly shaved, erect, anatomically correct, one to one and a half hand widths long, glans and shaft clearly visible, natural veins, foreskin retracted behind the glans.",
    de: "Penis rasiert, erigiert, anatomisch korrekt, ein bis eineinhalb Handbreit, Eichel und Schaft sichtbar, Vorhaut zurückgezogen.",
  },
  phone: {
    en: "Shot on a smartphone, vertical, wide-angle phone lens, slight handheld tilt, imperfect framing, hard on-camera flash, visible sensor noise, slightly soft focus, JPEG look, natural muted colors. No bokeh, no studio light, no film grain.",
    de: "Mit dem Handy fotografiert, Weitwinkel, leichte Verwacklung, Blitz, Bildrauschen, JPEG-Look, kein Studiolicht.",
  },
  negative: {
    en: "No text, no watermark, no collage, exactly one woman, no extra people, no professional lighting.",
    de: "Kein Text, kein Wasserzeichen, genau eine Frau, kein Studiolicht.",
  },
  envRef: {
    en: "Background completely replaced by the room in the environment reference image: same furniture, same walls, same objects, same light.",
    de: "Hintergrund vollständig durch den Raum im Umfeldbild ersetzt.",
  },
  toyRef: {
    en: "the same toy as in the toy reference image, same color, same size, same shape",
    de: "Dasselbe Spielzeug wie im Referenzbild.",
  },
  poseRef: {
    en: "Body position exactly as in the pose reference image.",
    de: "Körperhaltung exakt wie im Posereferenzbild.",
  },
};

export const TOYS = [
  { id: "toy_vag", label: "in der Scheide", en: "in her vagina", de: "in ihrer Scheide" },
  { id: "toy_anal", label: "im Anus", en: "in her anus", de: "in ihrem Anus" },
  { id: "toy_clit", label: "am Kitzler", en: "against her clit", de: "an ihrem Kitzler" },
  { id: "toy_mouth", label: "im Mund", en: "in her mouth", de: "in ihrem Mund" },
  { id: "toy_hand", label: "in der Hand", en: "she holds it in her hand", de: "sie hält es in der Hand" },
  { id: "toy_next", label: "neben ihr", en: "lying beside her", de: "liegt neben ihr" },
  { id: "toy_wall", label: "am Kopfteil", en: "suction-cupped to the headboard", de: "am Kopfteil festgesaugt" },
  { id: "toy_him", label: "er führt es ein", en: "he pushes it in", de: "er führt es ein" },
];

export const HOLDERS = [
  { id: "she", label: "Sie hält", en: "she holds it", de: "sie hält es" },
  { id: "he", label: "Er hält", en: "he holds it", de: "er hält es" },
  { id: "fixed", label: "Fest montiert", en: "", de: "" },
];

export const ENVIRONMENTS = [
  { id: "env_bed", label: "Schlafzimmer", en: "in a bedroom with a large bed and white sheets", de: "im Schlafzimmer mit großem Bett und weißen Laken", light_en: "soft daylight from the window", light_de: "weiches Tageslicht vom Fenster" },
  { id: "env_bath", label: "Badezimmer", en: "in a tiled bathroom next to a bathtub", de: "im gefliesten Badezimmer neben der Badewanne", light_en: "bright bathroom light", light_de: "helles Badezimmerlicht" },
  { id: "env_shower", label: "Dusche", en: "in a shower with running water", de: "in der Dusche mit laufendem Wasser", light_en: "wet light through steam", light_de: "nasses Licht durch Dampf" },
  { id: "env_sofa", label: "Sofa", en: "on a sofa in a living room", de: "auf dem Sofa im Wohnzimmer", light_en: "warm lamp light", light_de: "warmes Lampenlicht" },
  { id: "env_kitchen", label: "Küche", en: "on a kitchen counter", de: "auf der Küchenarbeitsplatte", light_en: "cool kitchen light", light_de: "kühles Küchenlicht" },
  { id: "env_hotel", label: "Hotelzimmer", en: "in a hotel room", de: "im Hotelzimmer", light_en: "warm dimmed hotel lamps", light_de: "warme gedimmte Hotellampen" },
  { id: "env_car", label: "Auto", en: "on the back seat of a car", de: "auf der Rückbank eines Autos", light_en: "daylight through the car windows", light_de: "Tageslicht durch die Scheiben" },
  { id: "env_balcony", label: "Balkon", en: "on a balcony at dusk", de: "auf dem Balkon in der Dämmerung", light_en: "blue hour light", light_de: "Licht der blauen Stunde" },
];

export const CAMERAS = [
  { id: "cam_pov", label: "POV", en: "POV shot, the camera is the man's viewpoint", de: "POV, die Kamera ist der Blick des Mannes", aspect: "9:16" },
  { id: "cam_selfie", label: "Selfie", en: "selfie, she holds the phone in her hand", de: "Selfie, sie hält das Handy in der Hand", aspect: "9:16" },
  { id: "cam_mirror", label: "Spiegel", en: "shot into a mirror", de: "in den Spiegel gefilmt", aspect: "9:16" },
  { id: "cam_third", label: "Dritte Person", en: "third-person view, phone placed next to the bed", de: "Dritte-Person-Ansicht, Handy liegt daneben", aspect: "9:16" },
  { id: "cam_tripod", label: "Stativ", en: "phone on a small tripod", de: "Handy auf einem kleinen Stativ", aspect: "9:16" },
  { id: "cam_detail", label: "Detail", en: "close-up detail shot", de: "Detailaufnahme", aspect: "4:3" },
];

// Full scene catalog; also used to seed the Scene records.
export const SCENES = [
  { label_de: "Sie mit Dildo vaginal", label_en: "Her with dildo, vaginal", with_man: false, toy_allowed: true, toy_required: false, squirt: false, cameras: ["cam_selfie", "cam_mirror", "cam_third", "cam_tripod", "cam_detail"], action_en: "she lies on her back, legs apart, pushing a dildo into her vagina", action_de: "Sie liegt auf dem Rücken, Beine gespreizt, führt sich einen Dildo ein", anatomy_en: "her vulva and pubic hair visible, legs spread", anatomy_de: "Vulva sichtbar", default_env: "env_bed", sort: 1 },
  { label_de: "Sie mit Dildo anal", label_en: "Her with dildo, anal", with_man: false, toy_allowed: true, toy_required: false, squirt: false, cameras: ["cam_selfie", "cam_mirror", "cam_third", "cam_detail"], action_en: "she lies on her side, knees pulled up, pushing a dildo into her anus", action_de: "Sie liegt auf der Seite, Knie angezogen, Dildo im Anus", anatomy_en: "her anus visible from the side", anatomy_de: "Anus von der Seite sichtbar", default_env: "env_bed", sort: 2 },
  { label_de: "Sie mit Dildo squirten", label_en: "Her with dildo, squirting", with_man: false, toy_allowed: true, toy_required: false, squirt: true, cameras: ["cam_selfie", "cam_third", "cam_detail"], action_en: "she pushes a dildo into her vagina, liquid squirting out of her vulva, wet thighs and sheets, mouth open, toes curled", action_de: "Sie stößt sich den Dildo hinein und spritzt, nasse Oberschenkel und Laken", anatomy_en: "her vulva visible, wet skin", anatomy_de: "Vulva sichtbar, nasse Haut", default_env: "env_bed", sort: 3 },
  { label_de: "Dildo am Kitzler", label_en: "Dildo on her clit", with_man: false, toy_allowed: true, toy_required: false, squirt: false, cameras: ["cam_selfie", "cam_detail"], action_en: "she presses the dildo against her clit, hips twitching", action_de: "Sie drückt den Dildo an den Kitzler, Hüfte zuckt", anatomy_en: "close view of her vulva", anatomy_de: "Nahaufnahme der Vulva", default_env: "env_bed", sort: 4 },
  { label_de: "Sie mit Fingern", label_en: "Her with fingers", with_man: false, toy_allowed: false, toy_required: false, squirt: false, cameras: ["cam_selfie", "cam_third", "cam_detail"], action_en: "she fingers herself, two fingers inside her vagina", action_de: "Sie fingert sich, zwei Finger in der Scheide", anatomy_en: "her vulva visible", anatomy_de: "Vulva sichtbar", default_env: "env_bed", sort: 5 },
  { label_de: "Analsex", label_en: "Anal sex", with_man: true, toy_allowed: false, toy_required: false, squirt: false, cameras: ["cam_pov", "cam_selfie", "cam_third", "cam_tripod", "cam_detail"], action_en: "he takes her from behind, penis entering her anus, her back arched", action_de: "Er nimmt sie von hinten, Penis im Anus, Rücken durchgedrückt", anatomy_en: "her anus and penis visible", anatomy_de: "Anus und Penis sichtbar", default_env: "env_bed", sort: 6 },
  { label_de: "Vaginalsex", label_en: "Vaginal sex", with_man: true, toy_allowed: false, toy_required: false, squirt: false, cameras: ["cam_pov", "cam_selfie", "cam_third", "cam_tripod", "cam_detail"], action_en: "penis entering her vagina", action_de: "Penis dringt in die Scheide ein", anatomy_en: "genitals visible", anatomy_de: "Genitalien sichtbar", default_env: "env_bed", sort: 7 },
  { label_de: "Sie bläst ihm einen", label_en: "Blowjob", with_man: true, toy_allowed: false, toy_required: false, squirt: false, cameras: ["cam_pov", "cam_selfie", "cam_third", "cam_detail"], action_en: "she takes his penis in her mouth, shaft between her lips, eyes up", action_de: "Sie nimmt seinen Penis in den Mund, Schaft zwischen den Lippen, Blick nach oben", anatomy_en: "his shaft between her lips", anatomy_de: "Schaft zwischen den Lippen", default_env: "env_sofa", sort: 8 },
  { label_de: "Er leckt sie", label_en: "Cunnilingus", with_man: true, toy_allowed: false, toy_required: false, squirt: false, cameras: ["cam_pov", "cam_selfie", "cam_third", "cam_detail"], action_en: "his tongue on her vulva, her hand in his hair", action_de: "Seine Zunge an ihrer Vulva, ihre Hand in seinen Haaren", anatomy_en: "her vulva and his mouth", anatomy_de: "Vulva und sein Mund", default_env: "env_bed", sort: 9 },
  { label_de: "Sie reitet ihn", label_en: "Cowgirl", with_man: true, toy_allowed: false, toy_required: false, squirt: false, cameras: ["cam_pov", "cam_selfie", "cam_mirror", "cam_third", "cam_tripod"], action_en: "she straddles him and rides him, penis inside her", action_de: "Sie reitet ihn, Penis in ihr", anatomy_en: "penis inside her", anatomy_de: "Penis in ihr", default_env: "env_bed", sort: 10 },
  { label_de: "Missionar", label_en: "Missionary", with_man: true, toy_allowed: false, toy_required: false, squirt: false, cameras: ["cam_pov", "cam_selfie", "cam_third", "cam_tripod"], action_en: "she lies on her back, legs up, penis entering her", action_de: "Sie liegt auf dem Rücken, Beine hoch, Penis dringt ein", anatomy_en: "genitals visible", anatomy_de: "Genitalien sichtbar", default_env: "env_bed", sort: 11 },
  { label_de: "Dildo anal und Sex vaginal", label_en: "Dildo anal and vaginal sex", with_man: true, toy_allowed: true, toy_required: false, squirt: false, cameras: ["cam_selfie", "cam_third", "cam_detail"], action_en: "dildo in her anus while his penis enters her vagina", action_de: "Dildo im Anus, während sein Penis in die Scheide eindringt", anatomy_en: "both openings visible", anatomy_de: "beide Öffnungen sichtbar", default_env: "env_bed", sort: 12 },
];