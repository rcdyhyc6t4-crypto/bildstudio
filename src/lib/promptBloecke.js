// src/lib/promptBloecke.js
// Konfiguration des Baukastens: Spielarten mit Werkzeug, Anatomie, Tiefen, Negativ, Posen, Handlungen.
// Jedes Werkzeug hat eigene Tiefenstufen, eigenen Anatomie- und Negativ-Text.
// Jeder Anatomie-Block verankert die Wurzel: ohne sie schwebt das Objekt vor der Vulva.
// {L} in den Tiefentexten wird durch contact der gewählten Pose ersetzt.
// axes: welche Kameraachse die Pose zulässt. hands: die Handlung belegt beide Hände, also kein POV.

const D_PENIS = [
  { label: "nur die Eichel", key: "tip", text: "only the tip inside, {L}, his hips still back, most of it visible" },
  { label: "mindestens halb", key: "half", text: "at least half buried, {L}, but not flush yet — a short piece still visible" },
  { label: "komplett, Anschlag", key: "deep", text: "buried to the base, {L}, flush, bottomed out" },
];

const D_DILDO = [
  { label: "nur die Spitze", key: "tip", text: "only the tip inside, {L}, the rest outside, a hand on the base" },
  { label: "halb drin", key: "half", text: "pushed in halfway, {L}, the rear part still visible" },
  { label: "ganz drin", key: "deep", text: "pushed in to the base, {L}, flush, nothing visible between the base and the skin" },
];

const D_FINGER = [
  { label: "Finger außen", key: "outer", text: "fingertips outside at the opening, spreading her open, {L}" },
  { label: "ein Finger", key: "one", text: "one finger inside her to the second knuckle, {L}" },
  { label: "zwei Finger tief", key: "deep", text: "two fingers buried to the knuckles, {L}, nothing visible between the hand and the skin" },
];

const D_ZUNGE = [
  { label: "nur die Zungenspitze", key: "tip", text: "only the tip of his tongue at the opening, {L}" },
  { label: "Zunge halb drin", key: "half", text: "his tongue pushed halfway in, {L}, his mouth over her" },
  { label: "Zunge ganz drin", key: "deep", text: "his tongue in as deep as it goes, {L}, nose pressed against her" },
];

const D_MUND_PENIS = [
  { label: "Eichel im Mund", key: "tip", text: "only the glans inside her mouth, {L}, lips just behind the corona" },
  { label: "halb im Mund", key: "half", text: "at least half the shaft inside her mouth, {L}, lips sealed at the middle" },
  { label: "tief, Anschlag", key: "deep", text: "in to the root, {L}, nose against his pubic bone" },
];

const D_MUND_DILDO = [
  { label: "Spitze im Mund", key: "tip", text: "only the tip inside her mouth, {L}, lips just behind it" },
  { label: "halb im Mund", key: "half", text: "half of it inside her mouth, {L}, lips sealed at the middle" },
  { label: "tief, Anschlag", key: "deep", text: "in to the base, {L}, nose pressed to it" },
];

const D_HAND = [
  { label: "Hand am Schaft", key: "base", text: "hand at the lower shaft, {L}" },
  { label: "Faust geschlossen", key: "fist", text: "fist closed around the middle, {L}" },
  { label: "Hand an der Eichel", key: "glans", text: "fist at the base, glans free, {L}" },
];

const D_HAND_FINGER = [
  { label: "Finger am Eingang", key: "rim", text: "fingertips at her opening, {L}" },
  { label: "Finger eingedrungen", key: "inside", text: "two fingers inside her, {L}" },
  { label: "Handfläche an der Vulva", key: "palm", text: "his palm flat on her, fingers deep, {L}" },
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
          half: "Anatomically correct insertion: his shaft enters at a shallow upward angle toward her lower back and disappears behind her labia. The base of the shaft is still outside at her opening, his body right behind it, nothing floating. The labia majora are pushed aside, the labia minora wrap around the shaft, stretched and drawn inward, the glans hidden behind the labia. Wet and slick along the contact line, contact shadow where the bodies meet — no gap, no air.",
          deep: "Anatomically correct insertion: he is buried to the base, the base of the shaft flat at her opening, his pubic bone against her, nothing visible between the bodies. The labia majora pushed aside, the labia minora stretched wide around the shaft, her vulva pulled taut. Wet and slick, contact shadow — no gap, no air, no visible shaft section.",
          tip: "Anatomically correct insertion: only the tip inside, the glans just behind her labia, the rest of the shaft outside at a shallow upward angle, the base at his body, nothing floating. The labia minora pulled tight around the glans. Wet and slick at the opening, contact shadow — no gap, no air.",
        },
        neg: "cock floating in front of the vulva, tip only touching, shaft lying on top, penis rendered as a separate object, no root, gap between bodies, labia drawn as two symmetric wings, penetration shown as a hole in a flat surface, glans fully visible outside, foreskin bunched over the glans, dry matte contact point, pubic hair drawn across the junction, hair merging into the shaft, kinked or bent shaft, hand covering the junction, toy-like anatomy, cartoon, limp shaft, static pose",
      },
      {
        id: "dildo",
        label: "mit einem Dildo",
        depthDefault: "half",
        depths: D_DILDO,
        anat: {
          half: "Anatomically correct insertion of a dildo: the dildo enters at a shallow upward angle toward her lower back and disappears behind her labia. The base of the dildo is still outside at her opening, a hand on it, nothing floating. The labia majora are pushed aside, the labia minora wrap around it, stretched and drawn inward. Wet and slick along the contact line, contact shadow where the dildo meets her — no gap, no air.",
          deep: "Anatomically correct insertion of a dildo: it is pushed in to the base, the flat base at her opening, her vulva stretched wide, skin pulled taut. The labia majora pushed aside, the labia minora stretched around it. Wet and slick, contact shadow — no gap, no air, no visible section between the labia.",
          tip: "Anatomically correct insertion of a dildo: only the tip inside, the tip just behind her labia, the rest outside at a shallow upward angle, a hand holding the base, nothing floating. Wet and slick at the opening, contact shadow — no gap, no air.",
        },
        neg: "penis instead of a dildo, cock with foreskin and glans, dildo floating, handless dildo, dildo lying on top, gap between dildo and skin, dildo bent, plastic shine, neon colors, toy packaging, labia drawn as two symmetric wings, dry matte contact point, hand covering the junction, cartoon, static pose",
      },
      {
        id: "finger",
        label: "mit seinen Fingern",
        depthDefault: "one",
        depths: D_FINGER,
        anat: {
          outer: "Anatomically correct fingering: two fingertips at her opening, the labia parted, the rim stretched, the clitoris exposed above. His hand sits right at her, nothing floating. Wetness shining on the fingertips, contact shadow — no gap, no floating hand.",
          one: "Anatomically correct fingering: one finger inside her to the second knuckle, the labia closed around it, the clitoris exposed above. His knuckle at her opening, nothing floating. Wet along the finger, contact shadow — no gap, no floating hand.",
          deep: "Anatomically correct fingering: two fingers buried to the knuckles, the knuckles flat at her opening, his palm against her, nothing visible between the hand and the skin. The labia stretched around the fingers, the clitoris exposed. Wet, contact shadow — no gap, no floating hand.",
        },
        neg: "penis inserted, cock, dildo, fingers floating, hand floating above her, fingers not touching, fingers merged, six fingers, blob hand, stiff wrist, dry skin, gap between fingers and skin, clitoris hidden, hand covering the opening, cartoon, static pose",
      },
      {
        id: "zunge",
        label: "mit seiner Zunge",
        depthDefault: "half",
        depths: D_ZUNGE,
        anat: {
          half: "Anatomically correct cunnilingus: his tongue enters her opening, the flat of the tongue inside, his mouth sealed over her vulva, his chin against her. The labia minora parted around his tongue, the clitoris exposed above and licked. Wet with saliva, contact shadow where his mouth meets her — no gap, no air.",
          deep: "Anatomically correct cunnilingus: his tongue pushed in as deep as it goes, his mouth pressed flat over her vulva, nose against her mound, chin wet. The opening stretched around the tongue, the clitoris exposed above. Wet with saliva running down, contact shadow — no gap, no air.",
          tip: "Anatomically correct cunnilingus: only the tip of his tongue at her opening, the tongue just between her labia, his mouth over her vulva, nothing floating. Wet with saliva, contact shadow where the mouth meets her — no gap, no air.",
        },
        neg: "penis, cock, dildo, fingers inserted, tongue not touching, mouth closed, mouth above her, tongue on the clitoris only, gap between mouth and skin, dry, labia closed, clitoris hidden, cartoon, static pose",
      },
    ],
    poses: [
      { label: "Rückenlage, Sohlen Bettkante", text: "She lies on her back beneath him, both soles flat on the bed edge, knees pulled back toward her chest, legs wide, flushed chest, sweat on her breasts.", contact: "his pubic bone pressed against her vulva", axes: ["pov", "top", "third"] },
      { label: "Bäuchlings über Bettkante", text: "She lies face down over the bed edge, cheek on the mattress, back arched, legs spread and hanging, sweat along her spine.", contact: "her ass pressed flush against his hips", axes: ["pov", "third"] },
      { label: "Seitlage, Bein angewinkelt", text: "Both lie on their sides, he behind her, her top leg pulled forward, damp hair on her neck.", contact: "her hips pressed back against him", axes: ["pov", "third"] },
      { label: "Sie sitzt auf der Bettkante", text: "She sits on the bed edge, leaning back on both hands, chest open, legs spread wide, soles on the floor, head tipped back.", contact: "his pubic bone against her vulva", axes: ["pov", "top", "third"] },
      { label: "Bein über seiner Schulter", text: "She lies on her back, one leg hooked over his shoulder, the other spread wide, hips rolled open, mouth open.", contact: "her hips rolled open, no space between the bodies", axes: ["pov", "top", "third"] },
      { label: "Beide Beine über den Schultern", text: "She lies folded double, both legs over his shoulders, ankles crossed behind his neck, hips rolled up off the mattress, eyes shut tight.", contact: "his hips flush against her, folded deep", axes: ["pov", "top", "third"] },
      { label: "Auf allen Vieren", text: "She is on all fours, face turned into the pillow, back deeply arched, hips high, knees apart.", contact: "her ass flush against his hips", axes: ["pov", "third"] },
      { label: "Auf allen Vieren, aufrecht", text: "She kneels upright on the mattress, back arched against him, head tipped back on his shoulder, knees wide.", contact: "her hips pulled back onto him", axes: ["pov", "third"] },
      { label: "Prone bone", text: "She lies flat on her stomach, legs together and slightly apart, arms above her head, cheek turned sideways, his weight on her back.", contact: "her ass flush against his hips, his chest on her", axes: ["pov", "top", "third"] },
      { label: "Oberkörper auf dem Bett, sie kniet", text: "She kneels on the floor, chest and forearms flat on the mattress, back low and arched, face in the duvet.", contact: "her hips against his, back arched low", axes: ["pov", "third"] },
      { label: "An der Wand, ein Bein hoch", text: "She stands against the wall, one leg lifted and held up at his hip, the other on tiptoe, head back against the plaster.", contact: "her hips pulled onto him", axes: ["pov", "third"] },
      { label: "Am Bettrand, Kopf über der Kante", text: "She lies at the very edge of the bed, head and shoulders hanging over the side, hair falling, throat stretched, legs up.", contact: "her hips at the edge, his pubic bone against her", axes: ["pov", "top", "third"] },
      { label: "Sie reitet, Rücken zu ihm", text: "She sits on him facing away, leaning back with her hands on his thighs, spine curved, head rolled back onto his shoulder.", contact: "she sinks down onto him, flush", axes: ["pov", "third"] },
      { label: "Sie reitet, vorgebeugt", text: "She rides him facing away, chest low over his legs, hips up, hands braced on his knees, hair hanging down.", contact: "she is seated flush, his hips against her ass", axes: ["pov", "third"] },
      { label: "Beide stehend", text: "Both stand, she bent forward with her forearms on a dresser, legs apart, he behind her, sweat on her lower back.", contact: "her ass pressed flush against his hips", axes: ["pov", "third"] },
      { label: "Becken auf einem Kissen", text: "She lies on her back with a pillow under her hips, tilted up, legs wide and pulled back, stomach taut.", contact: "hips tilted up, his pubic bone against her vulva", axes: ["pov", "top", "third"] },
      { label: "Sie liegt, Beine gespreizt gehalten", text: "She lies on her back, both thighs held open wide by his hands, feet off the bed, back arched.", contact: "his hips pressed in, no space left", axes: ["third"] },
    ],
    actions: [
      { label: "keine", text: "" },
      { label: "hart und schnell", text: "He thrusts hard and fast, her body jolting with each push, hips a blur." },
      { label: "langsam und tief", text: "Slow, deep strokes, sinking in fully before drawing back." },
      { label: "bis zum Anschlag", text: "He bottoms out and stays, pubic bone flat against her, nothing visible between the bodies." },
      { label: "zurückgezogen bis zur Eichel", text: "He has pulled back to the tip, only the glans still inside her." },
      { label: "Haare gehalten", text: "His fist twisted in her hair, head pulled back, throat stretched.", hands: true },
      { label: "Hand an der Kehle", text: "His hand flat on her throat, light pressure, chin lifted.", hands: true },
      { label: "Hände auf den Rücken", text: "Both her wrists pinned at the small of her back.", hands: true },
      { label: "er hält ihre Hüften", text: "Both his hands clamped on her hips, holding her in place.", hands: true },
      { label: "sie drückt dagegen", text: "She pushes her hips back against him, meeting every thrust." },
      { label: "Beine gehalten", text: "He holds both her thighs open, spread wide, feet off the bed.", hands: true },
      { label: "sie spielt sich selbst", text: "Her own hand between her legs, fingers working, wrist bent." },
      { label: "Gewicht auf ihr", text: "His chest lowered onto her back, weight pressing her into the mattress.", hands: true },
      { label: "Handabdruck", text: "A red handprint on her ass cheek, skin still flushed." },
      { label: "zitternd, außer Atem", text: "Her thighs trembling, breath ragged, sweat running at the temple." },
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
          half: "Anatomically correct anal insertion: his shaft enters her from behind at a slight downward angle and disappears behind the ring. The base of the shaft is still outside at her opening, his body right behind it, nothing floating. The ring is stretched around the shaft and drawn inward, the rim taut and pale, the skin pulled smooth. Slick with lube, contact shadow — no gap, no air.",
          deep: "Anatomically correct anal insertion: he is buried to the base, the base of the shaft flat at her ring, his hips flush, nothing visible between the bodies. The ring stretched wide and pale, the skin pulled smooth. Slick with lube, contact shadow — no gap, no air, no visible shaft section.",
          tip: "Anatomically correct anal insertion: only the glans inside, the ring stretched around the tip, the rest of the shaft outside, the base at his body, nothing floating. Slick with lube at the ring, contact shadow — no gap, no air.",
        },
        neg: "cock floating behind her, tip only touching, shaft lying on her back, anus drawn as a small dot, anus closed around nothing, dry ring, gap between bodies, penis rendered as a separate object, no root, glans fully visible outside, kinked or bent shaft, hand covering the junction, toy-like anatomy, cartoon, limp shaft, static pose",
      },
      {
        id: "dildo",
        label: "mit einem Dildo",
        depthDefault: "half",
        depths: D_DILDO,
        anat: {
          half: "Anatomically correct anal insertion of a dildo: it enters her from behind at a slight downward angle and disappears behind the ring. The base of the dildo is still outside, a hand on it, nothing floating. The ring is stretched around it and drawn inward, the rim taut and pale. Slick with lube, contact shadow — no gap, no air.",
          deep: "Anatomically correct anal insertion of a dildo: it is pushed in to the base, the flat base at her ring, nothing visible between the base and the skin. The ring stretched wide and pale. Slick with lube, contact shadow — no gap, no air.",
          tip: "Anatomically correct anal insertion of a dildo: only the tip inside, the ring stretched around it, the rest outside, a hand holding the base, nothing floating. Slick with lube, contact shadow — no gap, no air.",
        },
        neg: "penis instead of a dildo, cock with foreskin and glans, dildo floating, handless dildo, gap between dildo and skin, dildo bent, plastic shine, neon colors, dry ring, anus drawn as a small dot, cartoon, static pose",
      },
      {
        id: "finger",
        label: "mit seinen Fingern",
        depthDefault: "one",
        depths: D_FINGER,
        anat: {
          outer: "Anatomically correct anal fingering: two fingertips at her ring, the ring parted around them, the rim pale. His hand right at her, nothing floating. Slick with lube, contact shadow — no gap, no floating hand.",
          one: "Anatomically correct anal fingering: one finger inside her to the second knuckle, the ring closed around it, the rim pale. His knuckle at her ring, nothing floating. Slick with lube, contact shadow — no gap, no floating hand.",
          deep: "Anatomically correct anal fingering: two fingers buried to the knuckles, the knuckles flat at her ring, his palm against her, nothing visible between hand and skin. The ring stretched wide and pale. Slick with lube, contact shadow — no gap, no floating hand.",
        },
        neg: "penis inserted, cock, dildo, fingers floating, hand floating, fingers not touching, fingers merged, six fingers, blob hand, stiff wrist, dry ring, anus drawn as a small dot, gap between fingers and skin, cartoon, static pose",
      },
      {
        id: "zunge",
        label: "mit seiner Zunge",
        depthDefault: "half",
        depths: D_ZUNGE,
        anat: {
          half: "Anatomically correct anilingus: his tongue at her anus, the tip pushed just past the ring, his mouth over her, his nose between her cheeks. The ring parted around the tongue, wet with saliva, contact shadow where the mouth meets her — no gap, no air.",
          deep: "Anatomically correct anilingus: his tongue pushed in as deep as it goes, his mouth pressed flat against her, chin and cheeks wet, her back arched. The ring stretched around the tongue, contact shadow — no gap, no air.",
          tip: "Anatomically correct anilingus: only the tip of his tongue at the ring, the tongue just touching, his mouth over her, nothing floating. Wet with saliva, contact shadow — no gap, no air.",
        },
        neg: "penis, cock, dildo, fingers inserted, tongue not touching, mouth closed, tongue beside the anus, gap between mouth and skin, dry, anus drawn as a small dot, cartoon, static pose",
      },
    ],
    poses: [
      { label: "Auf allen Vieren", text: "She is on all fours, face turned into the pillow, back deeply arched, hips high, knees apart, lube shining.", contact: "her ass flush against his hips", axes: ["pov", "third"] },
      { label: "Auf allen Vieren, aufrecht", text: "She kneels upright on the mattress, back arched against him, head tipped back on his shoulder, knees wide.", contact: "her hips pulled back onto him", axes: ["pov", "third"] },
      { label: "Prone bone", text: "She lies flat on her stomach, legs together and slightly apart, arms above her head, cheek turned sideways, his weight on her back.", contact: "her ass flush against his hips, his chest on her", axes: ["pov", "top", "third"] },
      { label: "Seitlage, Bein angewinkelt", text: "Both lie on their sides, he behind her, her top leg pulled forward and up, damp hair on her neck.", contact: "her hips pressed back against him", axes: ["pov", "third"] },
      { label: "Bäuchlings über Bettkante", text: "She lies face down over the bed edge, cheek on the mattress, back arched, legs spread and hanging.", contact: "her ass pressed flush against his hips", axes: ["pov", "third"] },
      { label: "Beide stehend", text: "Both stand, she bent forward with her forearms on a dresser, legs apart, he behind her, sweat on her lower back.", contact: "her ass pressed flush against his hips", axes: ["pov", "third"] },
      { label: "Becken auf einem Kissen", text: "She lies on her back with a pillow under her hips, tilted up, legs pulled back, stomach taut, one hand on his chest.", contact: "hips tilted up, his hips against her ass", axes: ["pov", "top", "third"] },
      { label: "Beine über seinen Schultern", text: "She lies folded double, both legs over his shoulders, hips rolled up, eyes shut tight.", contact: "his hips flush against her, folded deep", axes: ["pov", "top", "third"] },
      { label: "Sie reitet, Rücken zu ihm", text: "She sits on him facing away, leaning back with her hands on his thighs, spine curved, head rolled back.", contact: "she sinks down onto him, flush", axes: ["pov", "third"] },
      { label: "Am Bettrand, Kopf über der Kante", text: "She lies at the very edge of the bed, head and shoulders hanging over the side, hair falling, legs up.", contact: "her hips at the edge, his hips against her", axes: ["pov", "top", "third"] },
    ],
    actions: [
      { label: "keine", text: "" },
      { label: "hart und schnell", text: "He thrusts hard and fast, her body jolting with each push, hips a blur." },
      { label: "langsam und tief", text: "Slow, deep strokes, sinking in fully before drawing back." },
      { label: "bis zum Anschlag", text: "He bottoms out and stays, hips flat against her, nothing visible between the bodies." },
      { label: "zurückgezogen bis zur Eichel", text: "He has pulled back to the tip, only the glans still inside her." },
      { label: "Haare gehalten", text: "His fist twisted in her hair, head pulled back, throat stretched.", hands: true },
      { label: "Hände auf den Rücken", text: "Both her wrists pinned at the small of her back.", hands: true },
      { label: "er hält ihre Hüften", text: "Both his hands clamped on her hips, holding her in place.", hands: true },
      { label: "er zieht sie auf sich", text: "He pulls her hips back onto him with both hands.", hands: true },
      { label: "sie drückt dagegen", text: "She pushes her hips back against him, meeting every thrust." },
      { label: "sie spielt sich selbst", text: "Her own hand between her legs, fingers working, wrist bent." },
      { label: "Gewicht auf ihr", text: "His chest lowered onto her back, weight pressing her into the mattress.", hands: true },
      { label: "Handabdruck", text: "A red handprint on her ass cheek, skin still flushed." },
      { label: "Lube läuft", text: "Lube running down, shining on her inner thigh." },
      { label: "zitternd, außer Atem", text: "Her thighs trembling, breath ragged, sweat running at the temple." },
    ],
  },
  oral: {
    label: "Oral",
    personen: "both",
    werkzeuge: [
      {
        id: "penis",
        label: "mit seinem Penis",
        depthDefault: "half",
        depths: D_MUND_PENIS,
        anat: {
          half: "Anatomically correct oral: the shaft lies over the flat of her tongue and disappears into her mouth, her lips sealed flat at the middle of it, teeth covered, cheeks slightly hollow, jaw wide. The base of the shaft is at his body below her chin, nothing floating. Wet with saliva, contact shadow where the lips meet the shaft — no gap, no air.",
          deep: "Anatomically correct oral: the shaft is in to the root, her lips at the base, nose pressed to his pubic bone, throat stretched, teeth covered, jaw wide. Nothing visible between her lips and his body. Wet with saliva, thin strands at the corner of her mouth — no gap, no air.",
          tip: "Anatomically correct oral: only the glans inside her mouth, her lips just behind the corona, stretched and sealed around it, teeth covered, tongue under the glans, the rest of the shaft outside, the base at his body, nothing floating. Wet with saliva — no gap, no air.",
        },
        neg: "mouth closed, mouth not touching the shaft, cock floating in front of the lips, tip only at the lips, teeth bared over the shaft, tongue covering the shaft, gap between lips and shaft, shaft lying on the chin, loose lips, glans fully visible outside, no root, hand covering the mouth, toy-like anatomy, cartoon, limp shaft, static pose",
      },
      {
        id: "dildo",
        label: "mit einem Dildo",
        depthDefault: "half",
        depths: D_MUND_DILDO,
        anat: {
          half: "Anatomically correct oral with a dildo: the dildo lies over the flat of her tongue and disappears into her mouth, her lips sealed flat at the middle of it, teeth covered, cheeks hollow, jaw wide. The base is at her chin, a hand on it, nothing floating. Wet with saliva, contact shadow where the lips meet it — no gap, no air.",
          deep: "Anatomically correct oral with a dildo: it is in to the base, her lips at the flat base, nose pressed to it, throat stretched, jaw wide. Nothing visible between her lips and the base. Wet with saliva, thin strands at the corner of her mouth — no gap, no air.",
          tip: "Anatomically correct oral with a dildo: only the tip inside her mouth, her lips just behind it, sealed around it, teeth covered, tongue under it, the rest outside, a hand holding the base, nothing floating. Wet with saliva — no gap, no air.",
        },
        neg: "penis, cock with foreskin and glans, mouth closed, mouth not touching, dildo floating, handless dildo, gap between lips and dildo, dildo lying on the chin, plastic shine, neon colors, loose lips, hand covering the mouth, cartoon, static pose",
      },
    ],
    poses: [
      { label: "Sie kniet vor ihm, er steht", text: "She kneels in front of him, back straight, head tipped up, hands on his thighs, eyes up at him.", contact: "her lips sealed around the shaft", axes: ["pov", "top", "third"] },
      { label: "Sie kniet zwischen seinen Beinen, er sitzt", text: "He sits on the bed edge, she kneels between his knees, hands on his thighs, head lowered.", contact: "her lips sealed around the shaft", axes: ["pov", "top", "third"] },
      { label: "Sie liegt am Bettrand, Kopf über der Kante", text: "She lies on her back at the bed edge, head and shoulders over the side, throat stretched, hair falling, his hands at her jaw.", contact: "her lips sealed around the shaft", axes: ["pov", "top", "third"] },
      { label: "Sie kniet auf dem Bett, er kniet über ihr", text: "She kneels upright on the mattress, he kneels over her chest, one hand at the back of her head.", contact: "her lips sealed around the shaft", axes: ["pov", "top", "third"] },
      { label: "Sie liegt auf dem Rücken, er über ihrem Kopf", text: "She lies on her back, head tipped back over the pillow, mouth open, his hips above her face, hands braced beside her head.", contact: "her lips sealed around the shaft", axes: ["pov", "top", "third"] },
      { label: "Sie sitzt auf der Bettkante, er steht", text: "She sits on the bed edge, leaning slightly forward, hands on his hips, chin up.", contact: "her lips sealed around the shaft", axes: ["pov", "top", "third"] },
    ],
    actions: [
      { label: "keine", text: "" },
      { label: "langsam", text: "Slow, steady rhythm, head moving in small strokes." },
      { label: "schnell", text: "Fast, short strokes, hand pumping in time with her mouth." },
      { label: "tief bis zum Anschlag", text: "She takes it to the root, nose against his pubic bone, throat working." },
      { label: "zurück bis zur Eichel", text: "She pulls back to the tip, lips just behind the corona." },
      { label: "Hand am Schaft", text: "Her hand wrapped around the shaft, moving with her mouth." },
      { label: "Zunge am Schaft", text: "Her tongue flat along the underside of the shaft." },
      { label: "saugt", text: "Her cheeks hollowed, pulling, a soft wet sound." },
      { label: "Blick nach oben", text: "Her eyes up at him the whole time, brows drawn." },
      { label: "Speichel läuft", text: "Saliva running from the corner of her mouth down her chin." },
      { label: "er hält ihren Kopf", text: "Both his hands at the sides of her head, holding her steady.", hands: true },
      { label: "er stößt in den Mund", text: "He thrusts into her mouth, her jaw loose, eyes watering." },
      { label: "Hand am Sack", text: "Her free hand cupping and working him below." },
      { label: "Wimperntusche verschmiert", text: "Mascara smeared under her eyes, a tear track on her cheek." },
    ],
  },
  solo: {
    label: "Selbstbefriedigung",
    personen: "her",
    werkzeuge: [
      {
        id: "finger",
        label: "mit ihren eigenen Fingern",
        depthDefault: "one",
        depths: D_FINGER,
        anat: {
          outer: "Anatomically correct masturbation, she alone: two fingertips at her opening, the labia parted, the clitoris exposed and slick. Her own hand right at her, nothing floating. No penis in frame. Wetness shining on the fingertips, contact shadow — no gap, no floating hand.",
          one: "Anatomically correct masturbation, she alone: one finger inside her to the second knuckle, the labia closed around it, the clitoris exposed above. Her knuckle at her opening, nothing floating. No penis in frame. Wet along the finger, contact shadow — no gap, no floating hand.",
          deep: "Anatomically correct masturbation, she alone: two fingers buried to the knuckles, the labia stretched around them, the wrist bent, palm turned up, wet running down. Her knuckles at her opening, nothing floating. No penis in frame. Contact shadow — no gap, no floating hand.",
        },
        neg: "hand floating above her, fingers not touching, his hand instead of hers, cock inside her, cock in frame, two pairs of hands, dry skin, clitoris hidden, clitoris covered by the hood, labia glued shut, fingers merged, six fingers, blob hand, wrist broken, hand at the wrong angle, gap between fingers and skin, toy-like anatomy, cartoon, static pose",
      },
      {
        id: "dildo",
        label: "mit einem Dildo",
        depthDefault: "half",
        depths: D_DILDO,
        anat: {
          half: "Anatomically correct masturbation with a dildo, she alone: the dildo is pushed in halfway, her labia closed around it, the clitoris exposed above. Her own hand on the base, nothing floating. No penis in frame. Wet along it, contact shadow at the opening — no gap.",
          deep: "Anatomically correct masturbation with a dildo, she alone: the dildo is pushed in to the base, the flat base at her opening, her vulva stretched, wrist bent. Her own hand on it, nothing floating. No penis in frame. Wet running down, contact shadow — no gap.",
          tip: "Anatomically correct masturbation with a dildo, she alone: only the tip at her opening, the labia parted around it, the clitoris exposed and slick. Her own hand on the base, nothing floating. No penis in frame. Contact shadow where the tip meets her — no gap.",
        },
        neg: "penis, cock with foreskin and glans, his hand instead of hers, dildo floating, handless dildo, gap between dildo and skin, dildo bent, plastic shine, neon colors, clitoris hidden, labia glued shut, wrist broken, cartoon, static pose",
      },
    ],
    poses: [
      { label: "Rückenlage, Beine gespreizt", text: "She lies on her back, both legs spread wide, knees fallen outward, one hand between her legs, the other on her stomach, eyes closed.", contact: "her own hand between her legs", axes: ["third"] },
      { label: "Rückenlage, Knie aufgestellt", text: "She lies on her back, one knee up and fallen outward, the other leg stretched, head turned into the pillow.", contact: "her own hand between her thighs", axes: ["third"] },
      { label: "Auf dem Bauch, Hand darunter", text: "She lies on her stomach, hips slightly lifted, one hand pushed underneath her body, cheek on the mattress.", contact: "her hand trapped under her hips", axes: ["third"] },
      { label: "Sitzen an der Bettkante", text: "She sits on the bed edge, leaning back on one hand, legs spread, feet on the floor, chin down against her chest.", contact: "her own hand between her legs", axes: ["third"] },
      { label: "Becken auf einem Kissen", text: "She lies on her back with a pillow under her hips, tilted up, legs wide and pulled back, stomach taut.", contact: "her hand at her opening", axes: ["third"] },
      { label: "Blick in die Kamera", text: "She lies on her back, legs spread, looking up into the lens, mouth slightly open, hair fanned out on the pillow.", contact: "her own hand between her legs", axes: ["third"] },
    ],
    actions: [
      { label: "keine", text: "" },
      { label: "langsam", text: "Slow circles, the hand barely moving." },
      { label: "schnell", text: "Fast, short strokes, wrist blurring." },
      { label: "auf der Klitoris", text: "Two fingertips circling the clitoris, small and precise." },
      { label: "eingedrungen", text: "Pushing in, curling forward." },
      { label: "Beine zitternd", text: "Her thighs trembling, one heel digging into the mattress." },
      { label: "andere Hand an der Brust", text: "Her free hand kneading her own breast, fingers at the nipple." },
      { label: "Mund offen", text: "Mouth open, breath shallow, eyes half shut." },
      { label: "Blick in die Kamera", text: "Her eyes on the lens the whole time." },
      { label: "Handrücken glänzt", text: "Her hand shining wet, knuckles slick." },
    ],
  },
  handjob: {
    label: "Handjob",
    personen: "both",
    werkzeuge: [
      {
        id: "hand",
        label: "mit ihrer Hand",
        depthDefault: "fist",
        depths: D_HAND,
        anat: {
          base: "Anatomically correct handjob: her fingers closed around the lower shaft, the glans free above, the foreskin pushed back a little, pre-cum shining at the tip. The base of the shaft disappears into his body below her fist, nothing floating. Contact shadow where her fingers meet the shaft — no gap.",
          fist: "Anatomically correct handjob: her fist closed tight around the middle of the shaft, the foreskin sliding with it, the glans exposed and slick, thumb over the top. The base of the shaft goes into his body below her hand, nothing floating. Contact shadow along her fingers — no gap.",
          glans: "Anatomically correct handjob: her fist at the base, the whole shaft free, the glans swollen and shining, her thumb smearing pre-cum over it. Her fist sits where the shaft leaves his body, nothing floating. Contact shadow — no gap.",
        },
        neg: "hand not touching, hand sliding off, fist open, cock visible through the fingers, fingers not wrapping, thumb off the shaft, glans hidden by foreskin, dry friction, hand at the wrong height, two hands where one, fingers merged, six fingers, blob hand, wrist broken, cock bent, no root, gap between hand and skin, hand floating, toy-like anatomy, cartoon, limp shaft",
      },
    ],
    poses: [
      { label: "Sie kniet vor ihm", text: "She kneels in front of him, back straight, one hand wrapped around him, the other on his thigh, eyes up.", contact: "her hand closed around the shaft", axes: ["pov", "top", "third"] },
      { label: "Sie sitzt auf der Bettkante", text: "She sits on the bed edge, leaning forward, both hands on him, chin up.", contact: "her hands on the shaft", axes: ["pov", "top", "third"] },
      { label: "Sie liegt neben ihm", text: "She lies beside him, propped on one elbow, head near his hip, one hand working him.", contact: "her hand closed around the shaft", axes: ["pov", "top", "third"] },
      { label: "Sie kniet auf dem Bett, Kopf über seinem Schoß", text: "She kneels over his lap, head lowered close to the glans, one hand around him, hair falling forward.", contact: "her hand closed around the shaft", axes: ["pov", "top", "third"] },
      { label: "Sie hält ihn mit beiden Händen", text: "She kneels between his legs, both hands wrapped one above the other, shoulders drawn up.", contact: "both her hands stacked on the shaft", axes: ["pov", "top", "third"] },
    ],
    actions: [
      { label: "keine", text: "" },
      { label: "langsam", text: "Slow strokes, wrist loose, the foreskin dragging." },
      { label: "schnell", text: "Fast, tight strokes, the hand a blur." },
      { label: "Daumen über die Eichel", text: "Her thumb sliding over the glans, smearing pre-cum." },
      { label: "Hand dreht", text: "Her wrist twisting on the upstroke." },
      { label: "enger Griff", text: "Her grip tight, knuckles pale." },
      { label: "zweite Hand dazu", text: "Her other hand joining, both working him." },
      { label: "Blick nach oben", text: "Her eyes up at him, watching his face." },
      { label: "pre-cum glänzt", text: "Pre-cum shining at the tip, a thin thread breaking." },
      { label: "er stöhnt", text: "His stomach tight, a low sound from his chest." },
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
        depths: D_HAND_FINGER,
        anat: {
          rim: "Anatomically correct fingering: two fingertips at her opening, the labia parted, the rim of the entrance stretched, wetness shining on the fingertips. His hand sits right at her, nothing floating. His cock is out of frame. Contact shadow where the fingers meet her — no gap.",
          inside: "Anatomically correct fingering: two fingers inside her to the second knuckle, the labia closed around them, palm up, thumb resting on the clitoris. His knuckles at her opening, nothing floating. His cock is out of frame. Wet along the fingers, contact shadow — no gap.",
          palm: "Anatomically correct fingering: his whole hand flat against her vulva, two fingers deep, the heel of his palm grinding, thumb circling the clitoris, wet running over his knuckles. Nothing floating. His cock is out of frame. Contact shadow between palm and skin — no gap.",
        },
        neg: "hand floating above her, fingers not touching, fingers too short, thumb inside instead of on the clitoris, fingers dry, labia glued shut, clitoris hidden, wrist broken, hand at the wrong angle, fingers merged, six fingers, blob hand, cock inserted, cock in frame, gap between fingers and skin, toy-like anatomy, cartoon, stiff wrist",
      },
    ],
    poses: [
      { label: "Rückenlage, Beine gespreizt", text: "She lies on her back, both legs spread wide, knees fallen outward, his hand between her thighs, her own hand on his wrist.", contact: "his fingers between her legs", axes: ["pov", "top", "third"] },
      { label: "Sie sitzt auf der Bettkante", text: "She sits on the bed edge, legs spread, feet on the floor, leaning back on one hand, chin down.", contact: "his fingers between her legs", axes: ["pov", "top", "third"] },
      { label: "Sie liegt, ein Bein angezogen", text: "She lies on her back, one knee pulled up and out, the other leg stretched, head turned away.", contact: "his hand between her thighs", axes: ["pov", "top", "third"] },
      { label: "An die Wand gelehnt, sie steht", text: "She stands with her back to the wall, one leg lifted over his forearm, hips pushed forward.", contact: "his hand between her legs", axes: ["third"] },
      { label: "Becken auf einem Kissen", text: "She lies on her back with a pillow under her hips, tilted up, legs wide, stomach taut, his forearm across her thigh.", contact: "his fingers at her opening", axes: ["pov", "top", "third"] },
    ],
    actions: [
      { label: "keine", text: "" },
      { label: "langsam", text: "Slow, curling strokes, fingertips forward." },
      { label: "schnell", text: "Fast, short thrusts of the hand." },
      { label: "Daumen an der Klitoris", text: "His thumb circling her clitoris, small and steady." },
      { label: "zwei Finger", text: "Two fingers spread inside her, opening her." },
      { label: "Handfläche drückt", text: "The heel of his palm pressing down, grinding." },
      { label: "sie drückt dagegen", text: "She pushes her hips up into his hand." },
      { label: "Beine gehalten", text: "His forearm pinning one thigh open.", hands: true },
      { label: "Handrücken glänzt", text: "His knuckles shining wet." },
      { label: "zitternd, außer Atem", text: "Her thighs trembling, breath ragged." },
    ],
  },
};

export const ART_ORDER = ["vag", "anal", "oral", "solo", "handjob", "fingering"];
