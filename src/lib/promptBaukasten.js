// promptBaukasten.js
import {
  ART, ART_ORDER, ANSCHNITT, BLICK, BLOECKE, CAMS, EN, ENG, FOCUS, GRENZE,
  LEER, LOOKS, NEG_MAX, NEGFLUID, NEGHEIMLICH, NEGERWISCHT, NEGPOV, NEGREF,
  ORTE, POV_ACHSEN, TIE, STUHL, QUELLEN, REFS, SELF_CAMERAS, SOURCE_CAMERAS,
  THIRD_CAMERAS, KLEIDUNG, FESSELN, FESSELN_OHNE_HALT, FLUESSIG,
  FLUESSIG_OHNE_SIE, FLUESSIG_OHNE_VULVA, MENGE, NEBEN, AUFNAHME, AUSDRUCK,
  POSITIONEN, SCHAERFE, STELLUNGEN, ZWEI_MANN,
} from "./promptBloecke";

export * from "./promptBloecke";

const LEER_ART = { label: "", werkzeuge: null, stellungen: [], tiefe: [], neg: [], ziel: "her opening" };

const ART_SAFE = new Proxy(ART, {
  get(ziel, key) {
    if (typeof key === "symbol") return undefined;
    return key in ziel ? ziel[key] : LEER_ART;
  },
});

export { ART_SAFE as ART };

const HANDFESSELN = [
  "Hände über dem Kopf", "Hände festgebunden", "Hände auf dem Rücken",
  "an den Stuhl", "gespreizt",
];

// Handlungen ohne sichtbare Vulva: kein Squirt.
const OHNE_VULVA = ["oral", "hand", "brueste", "schenkel"];

function en(wert) {
  if (!wert) return "";
  return EN[wert] ?? String(wert).toLowerCase();
}

function feld(key) {
  return BLOECKE.find((b) => b.key === key) ?? { nr: 0, label: key, hilfe: "" };
}

export function leereWahl() {
  return { ...LEER, prompt: "", negativ: "" };
}

export function kurz(text, max = 90) {
  if (!text) return "";
  const s = String(text);
  return s.length > max ? s.slice(0, max - 1).trimEnd() + "…" : s;
}

function artVon(wahl) {
  if (!wahl) return null;
  if (typeof wahl === "string") return ART[wahl] ?? null;
  return wahl.art ? ART[wahl.art] ?? null : null;
}

function allePosen(art) {
  if (!art) return [];
  if (art.werkzeuge) {
    return art.werkzeuge.flatMap((w) => art[w]?.stellungen ?? []);
  }
  return art.stellungen ?? [];
}

function poseVon(wahl) {
  const art = artVon(wahl);
  if (!art) return null;
  const liste = wahl?.werkzeug ? art[wahl.werkzeug]?.stellungen : art.stellungen;
  if (!liste) return null;
  return liste.find((p) => p.id === wahl.stellung) ?? null;
}

function haendeBelegt(wahl) {
  const pose = poseVon(wahl);
  if ((pose?.haende ?? 0) >= 2) return true;
  return Boolean(wahl?.fesseln && HANDFESSELN.includes(wahl.fesseln));
}

function zielVon(wahl) {
  const art = artVon(wahl);
  if (!art) return "her opening";
  if (wahl?.werkzeug && art?.[wahl.werkzeug]?.ziel) return art[wahl.werkzeug].ziel;
  return art.ziel ?? "her opening";
}

function mitZiel(satz, wahl) {
  return String(satz ?? "").replace(/\{Z\}/g, zielVon(wahl));
}

export function aktionenFuer(wahl) {
  const r = wahl?.refs;
  const alle = ART_ORDER.filter((id) => ART[id]);
  if (r === null || r === undefined) return alle;
  if (r === 2) return ["zwei_maenner"];
  if (r === 3) return ["anal_ihn"];
  if (r === 0 || r === 4) return ["solo", "fingern", "dildo", "lecken"];
  return alle.filter((id) => id !== "zwei_maenner");
}

export function werkzeugeFuer(wahl) {
  return artVon(wahl)?.werkzeuge ?? null;
}

export function posesFuer(wahl) {
  const art = artVon(wahl);
  if (!art) return [];
  const liste = art.werkzeuge
    ? wahl.werkzeug
      ? art[wahl.werkzeug]?.stellungen ?? []
      : []
    : art.stellungen ?? [];
  if (!wahl.ort) return liste;
  return liste.filter((p) => (p.orte ?? []).includes(wahl.ort));
}

export function orteFuer(wahl) {
  const art = artVon(wahl);
  if (!art) return ORTE;
  const posen = art.werkzeuge
    ? wahl.werkzeug
      ? art[wahl.werkzeug]?.stellungen ?? []
      : allePosen(art)
    : art.stellungen ?? [];
  const moeglich = new Set(posen.flatMap((p) => p.orte ?? []));
  return ORTE.filter((o) => moeglich.has(o));
}

// Ein Dritter braucht Platz. In engen Orten bleibt nur die eigene Hand oder sie.
export function quellenFuer(wahl) {
  if (wahl?.ort && ENG.includes(wahl.ort)) return [0, 1];
  return [0, 1, 2];
}

export function kamerasFuer(wahl) {
  const pose = poseVon(wahl);
  if (!pose) return [];
  const q = quellenFuer(wahl).includes(wahl?.quelle ?? 0) ? wahl?.quelle ?? 0 : 0;
  const erlaubt = SOURCE_CAMERAS[q] ?? SELF_CAMERAS;
  let list = (pose.axes ?? []).filter((a) => erlaubt.includes(a));
  if (haendeBelegt(wahl)) list = list.filter((a) => !POV_ACHSEN.includes(a));
  return list;
}

export function kleidungFuer() {
  return KLEIDUNG;
}

export function fesselnFuer(wahl) {
  const ohneHalt = !wahl?.ort || !TIE.includes(wahl.ort);
  const basis = ohneHalt ? FESSELN_OHNE_HALT : FESSELN;
  if (wahl?.ort && !STUHL.includes(wahl.ort)) {
    return basis.filter((f) => f !== "an den Stuhl");
  }
  return basis;
}

export function fluessigFuer(wahl) {
  if (wahl?.refs === 3) return FLUESSIG_OHNE_SIE;
  if (wahl?.art && OHNE_VULVA.includes(wahl.art)) return FLUESSIG_OHNE_VULVA;
  return FLUESSIG;
}

export function positionenFuer(wahl) {
  const pose = poseVon(wahl);
  if (!pose || !POV_ACHSEN.includes(wahl?.kamera)) return [];
  return POSITIONEN;
}

export function nebenFuer(wahl) {
  if (haendeBelegt(wahl)) return NEBEN.filter((n) => n !== "Hand frei");
  return NEBEN;
}

export function schaerfeFuer() {
  return SCHAERFE;
}

export function anschnittFuer() {
  return ANSCHNITT;
}

export function blickFuer(wahl) {
  if (wahl?.aufnahme === "erwischt") return BLICK;
  if (wahl?.aufnahme && wahl.aufnahme !== "normal") {
    return BLICK.filter((b) => b.id !== "kamera");
  }
  return BLICK;
}

export function startWerkzeug(artId) {
  const art = ART[artId];
  if (!art?.werkzeuge) return null;
  return art.werkzeuge[0] ?? null;
}

export function startPose(artId, werkzeug, ort) {
  const art = ART[artId];
  if (!art) return null;
  const liste = werkzeug ? art[werkzeug]?.stellungen : art.stellungen;
  if (!liste) return null;
  if (!ort) return liste[0]?.id ?? null;
  return liste.find((p) => (p.orte ?? []).includes(ort))?.id ?? null;
}

export function startTiefe(wahl) {
  const pose = poseVon(wahl);
  if (pose?.depthDefault !== undefined) return pose.depthDefault;
  return artVon(wahl)?.depthDefault ?? 0;
}

export function startOrt(wahl) {
  return orteFuer(wahl)[0] ?? null;
}

function tiefeSatz(wahl) {
  const art = artVon(wahl);
  if (!art) return null;
  const liste = (wahl?.werkzeug ? art[wahl.werkzeug]?.tiefe : art.tiefe) ?? art.tiefe;
  if (!liste) return null;
  const idx = wahl?.tiefe ?? startTiefe(wahl);
  return liste[idx] ?? null;
}

function anschnittSatz(wahl) {
  const pose = poseVon(wahl);
  if (wahl?.kamera === "macro" || pose?.axes?.length === 1) {
    return ANSCHNITT.find((a) => a.id === "kontakt") ?? null;
  }
  return ANSCHNITT.find((a) => a.id === wahl?.anschnitt) ?? null;
}

function blickSatz(wahl) {
  return BLICK.find((b) => b.id === wahl?.blick) ?? null;
}

export function plan(wahl) {
  const zeilen = [];
  const art = artVon(wahl);
  const pose = poseVon(wahl);
  const tiefe = tiefeSatz(wahl);
  const anschnitt = anschnittSatz(wahl);
  const blick = blickSatz(wahl);
  if (art) zeilen.push({ label: feld("art").label, wert: art.label });
  if (wahl?.werkzeug && art?.werkzeuge) zeilen.push({ label: feld("werkzeug").label, wert: art[wahl.werkzeug]?.label ?? wahl.werkzeug });
  if (wahl?.ort) zeilen.push({ label: feld("ort").label, wert: wahl.ort });
  if (pose) zeilen.push({ label: feld("stellung").label, wert: pose.label });
  if (tiefe) zeilen.push({ label: feld("tiefe").label, wert: tiefe[0] });
  if (wahl?.kleidung) zeilen.push({ label: feld("kleidung").label, wert: wahl.kleidung });
  if (wahl?.fesseln) zeilen.push({ label: feld("fesseln").label, wert: wahl.fesseln });
  if (wahl?.fluessig) zeilen.push({ label: feld("fluessig").label, wert: wahl.fluessig });
  if (wahl?.menge) zeilen.push({ label: feld("menge").label, wert: wahl.menge });
  if (wahl?.quelle !== null && wahl?.quelle !== undefined) zeilen.push({ label: feld("quelle").label, wert: QUELLEN[wahl.quelle] });
  if (wahl?.kamera && CAMS[wahl.kamera]) zeilen.push({ label: feld("kamera").label, wert: CAMS[wahl.kamera].label });
  if (anschnitt) zeilen.push({ label: feld("anschnitt").label, wert: anschnitt.label });
  if (wahl?.aufnahme) zeilen.push({ label: feld("aufnahme").label, wert: wahl.aufnahme });
  if (blick) zeilen.push({ label: feld("blick").label, wert: blick.label });
  if (wahl?.ausdruck) zeilen.push({ label: feld("ausdruck").label, wert: wahl.ausdruck });
  if (wahl?.position) zeilen.push({ label: feld("position").label, wert: wahl.position });
  if (wahl?.neben) zeilen.push({ label: feld("neben").label, wert: wahl.neben });
  if (wahl?.refs !== null && wahl?.refs !== undefined) zeilen.push({ label: feld("refs").label, wert: REFS[wahl.refs] });
  if (wahl?.look) zeilen.push({ label: feld("look").label, wert: wahl.look });
  if (wahl?.focus) zeilen.push({ label: feld("focus").label, wert: wahl.focus });
  if (wahl?.zusatz) zeilen.push({ label: feld("zusatz").label, wert: wahl.zusatz });
  return zeilen;
}

export function uebersicht(wahl) {
  return plan(wahl).map((z) => z.wert).join(" · ");
}

// Wer im Bild ist. Bei Rimjob und Anal beim Mann ist sie mit Händen und Mund da.
function refsText(wahl) {
  const eng = wahl?.anschnitt && wahl.anschnitt !== "ganz" && wahl.kamera !== "macro";
  const beide = eng ? "one woman and one man" : "one woman and one man, both fully visible";
  switch (wahl?.refs) {
    case 0: return "exactly one woman in frame, nobody else visible";
    case 1: return beide;
    case 2: return eng ? "one woman and two men" : "one woman and two men, all three fully visible";
    case 3: return wahl?.art === "anal_ihn"
      ? "one man in frame, the woman only as her hands and mouth at his anus"
      : "exactly one man in frame, nobody else visible";
    case 4: return "exactly one woman in frame, nobody else visible";
    default: return "";
  }
}

export function buildPrompt(wahl) {
  const fest = [];
  const weich = [];

  fest.push("amateur photo, shot handheld on a phone, natural skin texture");

  const refs = refsText(wahl);
  if (refs) fest.push(refs);

  const art = artVon(wahl);
  const pose = poseVon(wahl);
  if (art) fest.push(`action: ${en(art.label)}`);
  if (wahl?.werkzeug && art?.werkzeuge) {
    fest.push(`tool: ${en(art[wahl.werkzeug]?.label ?? wahl.werkzeug)}`);
  }
  if (wahl?.ort) fest.push(`place: ${en(wahl.ort)}`);
  if (pose) fest.push(pose.text);
  if (art && !pose) fest.push("no fixed position, the whole body stays in frame");

  const tiefe = tiefeSatz(wahl);
  if (tiefe) fest.push(`depth: ${mitZiel(tiefe[3], wahl)}`);

  if (wahl?.kleidung) fest.push(`clothing: ${en(wahl.kleidung)}`);
  if (wahl?.fesseln && wahl.fesseln !== "keine") fest.push(`restraint: ${en(wahl.fesseln)}`);

  if (wahl?.fluessig && wahl.fluessig !== "kein") {
    const menge = en(wahl?.menge ?? "wenig");
    fest.push(`${en(wahl.fluessig)} in small amount (${menge}), short strands only`);
  }

  // Kamera: die Quelle entscheidet, welcher Satz gilt.
  const solo = [0, 3, 4].includes(wahl?.refs);
  if (wahl?.kamera && CAMS[wahl.kamera]) {
    const cam = CAMS[wahl.kamera];
    fest.push(`camera: ${solo ? cam.solo : cam.winkel}`);
  }
  if (wahl?.position) fest.push(`his position: ${en(wahl.position)}`);
  if (wahl?.neben) fest.push(`his free hand: ${en(wahl.neben)}`);

  const anschnitt = anschnittSatz(wahl);
  if (anschnitt?.text) fest.push(`framing: ${anschnitt.text}`);

  if (wahl?.aufnahme && wahl.aufnahme !== "normal") {
    if (wahl.aufnahme === "erwischt") {
      fest.push("secretly photographed, caught in the moment, she just noticed the phone");
      if (wahl?.ausdruck) fest.push(`her expression: ${en(wahl.ausdruck)}`);
    } else {
      fest.push("secretly photographed, off-centre framing, slightly tilted, mild noise");
    }
  }

  const blick = blickSatz(wahl);
  if (blick) fest.push(`her eyes: ${blick.text}`);

  // Ab hier ist alles verzichtbar, wenn der Platz nicht reicht.
  if (wahl?.look) weich.push(`light: ${en(wahl.look)}`);
  if (wahl?.focus) weich.push(`sharp focus on: ${en(wahl.focus)}, the rest slightly softer`);
  if (wahl?.zusatz) weich.push(wahl.zusatz.trim());
  if (wahl?.prompt) weich.push(wahl.prompt.trim());

  const harte = tiefe ? `critical geometry, do not change: ${mitZiel(tiefe[2], wahl)}` : "";
  const baue = (weiche) => [...fest, ...weiche, harte].filter(Boolean).join(". ").replace(/\.\./g, ".");

  let text = baue(weich);
  const rest = [...weich];
  while (text.length > GRENZE && rest.length) {
    rest.pop();
    text = baue(rest);
  }
  if (text.length > GRENZE) text = text.slice(0, GRENZE).trimEnd();

  return text.endsWith(".") ? text : text.replace(/[,.]?\s*$/, "") + ".";
}

export function buildNegative(wahl) {
  const art = artVon(wahl);
  const pose = poseVon(wahl);
  const tiefe = tiefeSatz(wahl);
  const anschnitt = anschnittSatz(wahl);
  const blick = blickSatz(wahl);
  const teile = [...NEGREF];

  if (art?.neg) teile.push(...art.neg);
  if (wahl?.werkzeug && art?.[wahl.werkzeug]?.neg) teile.push(...art[wahl.werkzeug].neg);
  if (pose?.neg) teile.push(...pose.neg);
  if (tiefe?.[4]) teile.push(tiefe[4]);
  if (anschnitt?.neg) teile.push(...anschnitt.neg);
  if (blick?.neg) teile.push(...blick.neg);

  if (wahl?.kamera && POV_ACHSEN.includes(wahl.kamera)) teile.push(...NEGPOV);

  if (wahl?.fluessig && wahl.fluessig !== "kein") teile.push(...NEGFLUID);

  if (wahl?.aufnahme && wahl.aufnahme !== "normal") {
    if (wahl.aufnahme === "erwischt") {
      teile.push(...NEGERWISCHT);
    } else {
      // Wer in die Kamera schaut, darf keinen Augen-Kontakt ausgeschlossen bekommen.
      teile.push(...NEGHEIMLICH.filter((n) => !(blick?.id === "kamera" && n.includes("eye contact"))));
    }
  }

  if (wahl?.negativ) teile.push(wahl.negativ.trim());

  const text = [...new Set(teile.filter(Boolean))].join(", ");
  return text.length > NEG_MAX ? text.slice(0, NEG_MAX).trimEnd() : text;
}
