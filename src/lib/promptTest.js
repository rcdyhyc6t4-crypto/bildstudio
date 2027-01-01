// src/lib/promptTest.js
// Selbsttest ueber die ganze Matrix. Jede Kombination Ort, Spielart, Stellung
// und Handlung wird gebaut und gegen die Regeln geprueft.
// kurzLauf: eine Handlung je Stellung, alle Orte und Spielarten.
// langLauf: zusaetzlich jeder Winkel einzeln.
// Rueckgabe ist immer eine Liste von Texten. Leer heisst gruen.

import {
  AKTE, GRENZE, HALTUNGEN, NEG_MAX, ORTE, PRUEFUNG, SPIELARTEN,
  akteFuerPosition, allein, baueAlles, haltungVon, handZahl, kameraText,
  kamerasFuer, leereWahl, nachziehen, positionenFuer, pruefeWahl, tiefenFuer,
  toysFuer, werPasstAkt,
} from "@/lib/promptNeu";

const SIE = { id: "s1", name: "Linda", asset_ids: ["a1"], ref_ids: ["a1"] };
const ER = { id: "m1", name: "Du", asset_ids: ["a2"], ref_ids: ["a2"] };

const MAX = 250;

const ortText = (ort) => ORTE.find((o) => o.id === ort)?.text || "";

const wahlBauen = (ort, spielart, pos, akt, cam) => {
  const h = haltungVon(pos);
  const wahl = {
    ...leereWahl(),
    spielart,
    ort,
    haltung: pos,
    akt,
    sieSet: SIE,
    erSet: spielart === "allein" ? null : ER,
    quelle: 2,
    kopf: "verdeckt",
  };
  if (!allein(wahl)) {
    const a = AKTE.find((x) => x.id === akt);
    if (a?.werkzeug === "toy") {
      const toys = toysFuer(a.loch, akt);
      if (toys.length) wahl.toy = toys[0].id;
    }
    if (a?.tiefe) wahl.tiefe = Math.min(1, Math.max(0, tiefenFuer(akt, wahl.toy).length - 1));
  }
  const cams = kamerasFuer(akt, ort, pos, "verdeckt", 2, allein(wahl));
  wahl.cam = cam || cams[0]?.id || "koerper";
  const fertig = nachziehen(wahl);
  if (!h) return fertig;
  return fertig;
};

const pruefeBau = (fehler, ort, spielart, pos, akt, cam) => {
  const marke = `${ort}/${spielart}/${pos}/${akt}${cam ? `/${cam}` : ""}`;
  const h = haltungVon(pos);
  if (!h) {
    fehler.push(`${marke}: Stellung unbekannt`);
    return;
  }
  const wahl = wahlBauen(ort, spielart, pos, akt, cam);
  if (wahl.akt !== akt) {
    fehler.push(`${marke}: Handlung fiel auf ${wahl.akt}`);
    return;
  }
  if (wahl.haltung !== pos) {
    fehler.push(`${marke}: Stellung fiel weg`);
    return;
  }
  const harte = pruefeWahl(wahl);
  if (harte.length) {
    fehler.push(`${marke}: ${harte.join(" ")}`);
    return;
  }
  const r = baueAlles(wahl);
  if (r.fehler.length) {
    fehler.push(`${marke}: Bau verweigert: ${r.fehler.join(" ")}`);
    return;
  }
  if (!r.prompt) {
    fehler.push(`${marke}: Prompt leer`);
    return;
  }
  if (r.prompt.length > GRENZE) fehler.push(`${marke}: Prompt ${r.prompt.length} ueber ${GRENZE}`);
  if (r.negative.length > NEG_MAX) fehler.push(`${marke}: Negativ ${r.negative.length} ueber ${NEG_MAX}`);
  if (!r.prompt.includes(kameraText(wahl))) fehler.push(`${marke}: Kamera-Satz fehlt`);
  if (!r.prompt.includes(ortText(ort))) fehler.push(`${marke}: Ort-Satz fehlt`);
  if (!r.prompt.includes(h.text)) fehler.push(`${marke}: Haltungs-Satz fehlt`);

  const a = AKTE.find((x) => x.id === akt);
  if (a?.loch === "r") {
    if (!/buttocks slightly apart/i.test(r.prompt)) fehler.push(`${marke}: Bildflaechen-Anker fehlt`);
    if (!/his anus/i.test(r.prompt)) fehler.push(`${marke}: After nicht im Text`);
    if (/no cropped face/i.test(r.negative)) fehler.push(`${marke}: Gesichts-Negativ bei Loch r`);
    if (/no face turned away/i.test(r.negative)) fehler.push(`${marke}: Gesichts-Negativ bei Loch r`);
  }
  if (a?.werkzeug === "zunge" && a.loch === "r") {
    if (!/tongue/i.test(r.prompt)) fehler.push(`${marke}: Zunge fehlt`);
    if (!/no closed buttocks/i.test(r.negative)) fehler.push(`${marke}: Backen-Negativ fehlt`);
    if (akt === "rimming_blasen" && /no shaft in her mouth/i.test(r.negative)) {
      fehler.push(`${marke}: Schaft-Negativ trotz Blasen`);
    }
  }
  if (a?.werkzeug === "zunge" && a.loch === "v") {
    if (!/vulva|clitoris|labia|entrance/i.test(r.prompt)) fehler.push(`${marke}: Vulva nicht im Text`);
  }
  if (akt === "facesitting" || akt === "facesitting_hand") {
    if (/his penis enters her vagina/i.test(r.prompt)) fehler.push(`${marke}: Penis im Text obwohl kein Fick");
  }
  if (akt === "vaginal" || akt === "anal") {
    if (!/inside her/i.test(r.prompt)) fehler.push(`${marke}: kein "inside her"`);
    if (akt === "anal" && !/no shaft in the vulva/i.test(r.negative)) fehler.push(`${marke}: Anal-Negativ fehlt`);
  }
  if (a?.werkzeug === "toy" && wahl.toy) {
    const t = wahl.toy;
    if (!r.prompt.includes(t === "analkette" ? "chain" : t === "gurt" ? "strap-on" : t === "vib_klein" ? "vibrator" : "dildo")) {
      fehler.push(`${marke}: Toy nicht im Text`);
    }
  }
  if (!allein(wahl)) {
    if (handZahl(r.prompt, "sie") > 2) fehler.push(`${marke}: zu viele Haende bei ihr`);
    if (handZahl(r.prompt, "er") > 2) fehler.push(`${marke}: zu viele Haende bei ihm`);
  }
  if (allein(wahl) && !/no man/i.test(r.negative)) fehler.push(`${marke}: Allein-Negativ fehlt`);
};

// Struktur: Stellungen, Orte, Spielarten, Handlungen.
const struktur = (fehler) => {
  for (const f of PRUEFUNG) fehler.push(`PRUEFUNG: ${f}`);

  const ids = new Set(HALTUNGEN.map((h) => h.id));
  for (const h of HALTUNGEN) {
    if (!h.orte.length) fehler.push(`${h.id}: kein Ort`);
    for (const o of h.orte) if (!ORTE.some((x) => x.id === o)) fehler.push(`${h.id}: Ort ${o} unbekannt`);
    if (!h.akt.length) fehler.push(`${h.id}: keine Handlung`);
    for (const a of h.akt) if (!AKTE.some((x) => x.id === a)) fehler.push(`${h.id}: Handlung ${a} unbekannt`);
  }

  for (const o of ORTE) {
    for (const s of SPIELARTEN) {
      const liste = positionenFuer(o.id, s.id);
      if (!liste.length) fehler.push(`${o.id}/${s.id}: keine Stellung`);
      const akte = new Set();
      for (const h of liste) for (const a of h.akt) if (werPasstAkt(a, s.id)) akte.add(a);
      if (!akte.size) fehler.push(`${o.id}/${s.id}: keine Handlung`);
    }
  }

  for (const a of AKTE) {
    if (!HALTUNGEN.some((h) => h.akt.includes(a.id))) fehler.push(`${a.id}: keine Stellung`);
  }

  for (const h of HALTUNGEN) {
    for (const a of h.akt) {
      if (!akteFuerPosition(h.id, null).some((x) => x.id === a)) fehler.push(`${h.id}: ${a} faellt aus der Handlungsliste`);
    }
    for (const o of h.orte) {
      if (!positionenFuer(o, null).some((x) => x.id === h.id)) fehler.push(`${h.id}: fehlt an ${o}`);
    }
  }

  if (ids.size !== HALTUNGEN.length) fehler.push("doppelte Stellungs-Ids");
};

export function kurzLauf() {
  const fehler = [];
  struktur(fehler);
  for (const o of ORTE) {
    for (const s of SPIELARTEN) {
      for (const h of positionenFuer(o.id, s.id)) {
        const akte = akteFuerPosition(h.id, s.id);
        if (!akte.length) {
          fehler.push(`${o.id}/${s.id}/${h.id}: keine Handlung in der Stellung`);
          continue;
        }
        for (const a of akte) {
          if (fehler.length > MAX) return fehler;
          pruefeBau(fehler, o.id, s.id, h.id, a.id);
        }
      }
    }
  }
  return fehler;
}

export function langLauf() {
  const fehler = kurzLauf();
  if (fehler.length) return fehler;
  for (const o of ORTE) {
    for (const s of SPIELARTEN) {
      for (const h of positionenFuer(o.id, s.id)) {
        for (const a of akteFuerPosition(h.id, s.id)) {
          const wahl = wahlBauen(o.id, s.id, h.id, a.id);
          const cams = kamerasFuer(a.id, o.id, h.id, "verdeckt", 2, s.id === "allein");
          for (const c of cams) {
            if (fehler.length > MAX) return fehler;
            pruefeBau(fehler, o.id, s.id, h.id, a.id, c.id);
          }
          if (!cams.length) fehler.push(`${o.id}/${s.id}/${h.id}/${a.id}: kein Winkel`);
          if (wahl.akt !== a.id) fehler.push(`${o.id}/${s.id}/${h.id}/${a.id}: Handlung kippt`);
        }
      }
    }
  }
  return fehler;
}

export function orteProbe() {
  const zeilen = [];
  for (const o of ORTE) {
    const teile = [];
    for (const s of SPIELARTEN) {
      const liste = positionenFuer(o.id, s.id);
      teile.push(`${s.label}: ${liste.map((h) => h.label).join(" ") || "—"}`);
    }
    zeilen.push(`${o.label} → ${teile.join(" | ")}`);
  }
  return zeilen;
}

export const testFuer = { kurzLauf, langLauf, orteProbe };
