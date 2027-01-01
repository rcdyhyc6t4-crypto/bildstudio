// src/lib/promptTest.js
// Prüflauf über alle Orte x Wer x Haltungen x Akte (x Winkel).
// Jeder Bau wird gegen die Zusicherungen gehalten; Verstöße werden mit
// vollständigem Kontext gesammelt, damit sie einzeln nachvollziehbar sind.

import {
  ORTE,
  SPIELARTEN,
  CAMS,
  GRENZE,
  NEG_MAX,
  positionenFuer,
  akteFuerPosition,
  kamerasFuer,
} from "./promptNeu.js";

import { baueAlles, pruefe, pruefeWahl } from "./promptPruefer.js";

/* --------------------------------------------------------------- Sammlung */

function neuerBericht(art) {
  return {
    art,
    geprueft: 0,
    gut: 0,
    fehler: [],
    hinweise: [],
  };
}

function merke(bericht, fall, maengel) {
  bericht.geprueft += 1;
  if (!maengel.length) {
    bericht.gut += 1;
    return;
  }
  if (bericht.fehler.length < 400) {
    bericht.fehler.push({ fall, maengel });
  }
}

function notiz(bericht, text) {
  if (bericht.hinweise.length < 200) bericht.hinweise.push(text);
}

/* ------------------------------------------------------------ Zusicherungen */

// Grundzusicherungen, die für jeden Bau gelten.
function grundZusicherungen(r, wahl) {
  const m = [];
  const p = String(r.prompt ?? "");
  const n = String(r.negativ ?? "");

  if (!p) m.push("kein Prompt gebaut");
  if (!r.wahl?.ort) m.push("Ort verloren");
  if (!r.wahl?.position) m.push("Haltung verloren");
  if (!r.wahl?.akt) m.push("Akt verloren");
  if (!r.wahl?.kamera) m.push("Kamera verloren");

  if (wahl.ort && r.wahl?.position && !positionenFuer(wahl.ort, wahl.wer).includes(r.wahl.position)) {
    m.push(`Haltung ${r.wahl.position} am Ort ${wahl.ort} nicht erlaubt`);
  }
  if (r.wahl?.position && r.wahl?.akt && !akteFuerPosition(r.wahl.position).includes(r.wahl.akt)) {
    m.push(`Akt ${r.wahl.akt} gehört nicht zur Haltung ${r.wahl.position}`);
  }
  if (r.wahl?.position && r.wahl?.akt && r.wahl?.kamera) {
    if (!kamerasFuer(r.wahl.position, r.wahl.akt).includes(r.wahl.kamera)) {
      m.push(`Kamera ${r.wahl.kamera} zeigt ${r.wahl.akt} nicht`);
    }
  }

  if (p.length > GRENZE) m.push(`Prompt zu lang: ${p.length}/${GRENZE}`);
  if (n.length > NEG_MAX) m.push(`Negativ zu lang: ${n.length}/${NEG_MAX}`);

  // Penetration und Toys müssen innen sitzen, nicht obenauf.
  if (/fick|stoss|doggy|missio|reit|anal|dildo|plug|strap|pegg/.test(r.wahl?.akt ?? "")) {
    if (/liegt auf|oben auf|aufgelegt/.test(p)) m.push("Toy oder Glied liegt auf statt innen");
  }

  // Allein bleibt allein.
  if (r.wahl?.wer === "allein") {
    if (/\b(er|ihm|seine[rm]?)\b/i.test(p)) m.push("Allein, aber Partner im Prompt");
  } else if (!/\b(er|ihm|seine[rm]?|sie|ihr|ihre[rm]?)\b/i.test(p)) {
    m.push("Paar, aber keine zweite Person im Prompt");
  }

  // Negativ darf den gewählten Akt nicht aufheben.
  if (/rimm|zunge_a|lecken_a/.test(r.wahl?.akt ?? "") && /gesicht/i.test(n)) {
    m.push("Negativ nennt das Gesicht bei Rimming");
  }
  if (/rimm|zunge_a|lecken_a/.test(r.wahl?.akt ?? "") && !/zunge/i.test(p)) {
    m.push("Zunge fehlt im Prompt bei Rimming");
  }
  if (/rimm|zunge_a|lecken_a|anal|po|arsch/.test(r.wahl?.akt ?? "")) {
    if (!/after|anus|darmausgang|ringmuskel|schliessmuskel/i.test(p)) {
      m.push("Anker fehlt bei Anal oder Rimming");
    }
  }

  // Spieler-Selbstprüfung darf nichts melden.
  const eigen = pruefe(r.wahl ?? {}, r);
  for (const e of eigen) m.push(`Selbstprüfung: ${e}`);

  return m;
}

/* --------------------------------------------------------------- Kurzlauf */

// Alle Orte, alle Wer, alle Haltungen, alle Akte. Erste Kamera der Rangfolge.
export function kurzLauf() {
  const bericht = neuerBericht("kurz");

  for (const ort of ORTE) {
    for (const wer of SPIELARTEN) {
      const posListe = positionenFuer(ort, wer);
      if (!posListe.length) {
        notiz(bericht, `keine Haltung: ${ort} / ${wer}`);
        continue;
      }
      for (const position of posListe) {
        const aktListe = akteFuerPosition(position);
        if (!aktListe.length) {
          notiz(bericht, `keine Akt: ${ort} / ${wer} / ${position}`);
          continue;
        }
        for (const akt of aktListe) {
          const wahl = { ort, wer, position, akt };
          const r = baueAlles(wahl);
          const m = grundZusicherungen(r, wahl);

          if (!r.wahl?.kamera) m.push("keine Kamera gefunden");
          if (r.gekuerzt?.length) notiz(bericht, `gekürzt ${r.gekuerzt.join(",")}: ${ort}/${wer}/${position}/${akt}`);

          merke(bericht, `${ort} / ${wer} / ${position} / ${akt}`, m);
        }
      }
    }
  }

  return abschluss(bericht);
}

/* ---------------------------------------------------------------- Langlauf */

// Wie Kurzlauf, zusätzlich über jeden einzelnen Winkel.
export function langLauf() {
  const bericht = neuerBericht("lang");

  for (const ort of ORTE) {
    for (const wer of SPIELARTEN) {
      for (const position of positionenFuer(ort, wer)) {
        for (const akt of akteFuerPosition(position)) {
          const cams = kamerasFuer(position, akt);
          if (!cams.length) {
            notiz(bericht, `keine Kamera: ${ort}/${wer}/${position}/${akt}`);
            continue;
          }
          const texte = new Set();
          for (const kamera of cams) {
            const wahl = { ort, wer, position, akt, kamera };
            const r = baueAlles(wahl);
            const m = grundZusicherungen(r, wahl);
            if (r.wahl?.kamera !== kamera) m.push(`Wunschkamera ${kamera} verworfen`);
            texte.add(String(r.prompt ?? "").slice(0, 400));
            merke(bericht, `${ort} / ${wer} / ${position} / ${akt} / ${kamera}`, m);
          }
          if (cams.length > 1 && texte.size < 2) {
            notiz(bericht, `Winkel ohne Unterschied: ${ort}/${wer}/${position}/${akt}`);
          }
        }
      }
    }
  }

  return abschluss(bericht);
}

/* -------------------------------------------------------------- Ortprobe */

// Jeder Ort darf nur anbieten, was dort räumlich geht.
export function orteProbe() {
  const bericht = neuerBericht("orte");

  for (const ort of ORTE) {
    for (const wer of SPIELARTEN) {
      for (const position of positionenFuer(ort, wer)) {
        const wahl = { ort, wer, position, akt: akteFuerPosition(position)[0] };
        const r = baueAlles(wahl);
        const m = [];
        const p = String(r.prompt ?? "");

        if (!p) m.push("nichts gebaut");
        if (position && r.wahl?.position !== position) m.push(`Haltung ersetzt: ${position} -> ${r.wahl?.position}`);

        // Bett-Merkmale dürfen im Wald nicht auftauchen.
        if (ort === "wald" && /matratze|bettdecke|kopfteil|laken/i.test(p)) {
          m.push("Bett im Wald");
        }
        // Enge Orte: keine ausgebreiteten Gliedmaßen.
        if ((ort === "auto" || ort === "dusche") && /ausgestreckt|breit ausgebreitet/i.test(p)) {
          m.push(`zu weit ausgebreitet für ${ort}`);
        }
        // Draußen kein Innenlicht.
        if ((ort === "wald" || ort === "strand") && /fensterlicht|deckenschatten|stehlampe/i.test(p)) {
          m.push(`Innenlicht draußen bei ${ort}`);
        }

        merke(bericht, `${ort} / ${wer} / ${position}`, m);
      }
    }
  }

  return abschluss(bericht);
}

/* ------------------------------------------------------------ Rimmingprobe */

// Für jede Haltung mit Zungenakt: Zunge da, Anker da, kein Gesicht im Negativ.
export function rimmingProbe() {
  const bericht = neuerBericht("rimming");
  const zungenAkte = /rimm|zunge_a|lecken_a/;

  for (const ort of ORTE) {
    for (const wer of SPIELARTEN) {
      for (const position of positionenFuer(ort, wer)) {
        for (const akt of akteFuerPosition(position)) {
          if (!zungenAkte.test(akt)) continue;
          for (const kamera of kamerasFuer(position, akt)) {
            const wahl = { ort, wer, position, akt, kamera };
            const r = baueAlles(wahl);
            const p = String(r.prompt ?? "");
            const n = String(r.negativ ?? "");
            const m = [];

            if (!/zunge/i.test(p)) m.push("Zunge fehlt");
            if (!/after|anus|darmausgang|ringmuskel|schliessmuskel/i.test(p)) m.push("Anker fehlt");
            if (/gesicht/i.test(n)) m.push("Gesicht steht im Negativ");
            if (!/zunge/i.test(p) && /finger/i.test(p)) m.push("nur Finger statt Zunge");
            if (r.wahl?.akt !== akt) m.push(`Akt verworfen: ${akt} -> ${r.wahl?.akt}`);
            if (r.wahl?.position !== position) m.push(`Haltung verworfen: ${position} -> ${r.wahl?.position}`);

            merke(bericht, `${ort} / ${wer} / ${position} / ${akt} / ${kamera}`, m);
          }
        }
      }
    }
  }

  if (!bericht.geprueft) bericht.fehler.push({ fall: "global", maengel: ["kein einziger Zungenakt gefunden"] });
  return abschluss(bericht);
}

/* ------------------------------------------------------------- Wahlprobe */

// Prüft, dass eine bewusst falsche Wahl sauber korrigiert wird.
export function wahlProbe() {
  const bericht = neuerBericht("wahl");
  const faelle = [
    { ort: "wald", wer: "beide", position: "missio_bett", akt: "facesitting", kamera: "pov" },
    { ort: "auto", wer: "beide", position: "doggy_stehend", akt: "facesitting", kamera: "total" },
    { ort: "bett", wer: "beide", position: "doggy", akt: "rimmen", kamera: "pov" },
    { ort: "bett", wer: "allein", position: "rueckenlage", akt: "dildo", kamera: "pov" },
  ];

  for (const wahl of faelle) {
    const r = pruefeWahl(wahl);
    const m = [];
    if (!r.ok) m.push("Wahl gilt als unfertig");
    if (r.wahl?.position && !positionenFuer(wahl.ort, wahl.wer).includes(r.wahl.position)) {
      m.push("Haltung wurde nicht auf den Ort gezogen");
    }
    if (r.wahl?.akt && !akteFuerPosition(r.wahl.position).includes(r.wahl.akt)) {
      m.push("Akt wurde nicht auf die Haltung gezogen");
    }
    merke(bericht, JSON.stringify(wahl), m);
  }

  return abschluss(bericht);
}

/* --------------------------------------------------------------- Abschluss */

function abschluss(bericht) {
  bericht.ok = bericht.fehler.length === 0;
  bericht.text = bericht.ok
    ? `${bericht.art}: ${bericht.gut}/${bericht.geprueft} sauber`
    : `${bericht.art}: ${bericht.fehler.length} Verstöße bei ${bericht.geprueft} Bauten`;
  return bericht;
}

export function alles() {
  return {
    orte: orteProbe(),
    kurz: kurzLauf(),
    rimming: rimmingProbe(),
    wahl: wahlProbe(),
    lang: langLauf(),
  };
}

export default alles;