// src/lib/promptTest.js
// Laeuft ueber alle Orte, Spielarten, Stellungen, Handlungen und Winkel.
// Jeder Bau wird gegen Zusicherungen gehalten; Verstoesse kommen als Klartext
// zurueck, damit sie einzeln nachvollziehbar sind.

import {
  AKTE, CAMS, ER_LAGEN, GRENZE, HALTUNGEN, KLEIDUNG, NEG_MAX, NEGREF, ORTE, REFERENZ,
  SIE_LAGEN, SPIELARTEN,
  akteFuerPosition, allein, andere, baueAlles, buildNeg, camId, gesichtErlaubt, haltungVon,
  kamerasFuer, lageText, nachziehen, positionenFuer, pruefeWahl, zeigbar,
} from "@/lib/promptNeu";

const MAX = 300;

const ortIds = () => ORTE.map((o) => o.id);
const spielIds = () => SPIELARTEN.map((s) => s.id);
const sieIds = new Set(SIE_LAGEN.map((l) => l.id));
const erIds = new Set(ER_LAGEN.map((l) => l.id));
const kleidIds = new Set(KLEIDUNG.map((k) => k.id));

const kleidText = (w) => {
  const ids = Array.isArray(w?.kleidung) ? w.kleidung : (w?.kleidung ? [w.kleidung] : []);
  return ids.map((id) => KLEIDUNG.find((k) => k.id === id)?.text).filter(Boolean).join(", ");
};

function grund(w, r) {
  const m = [];
  const p = String(r.prompt ?? "");
  const n = String(r.negative ?? "");

  if (!p) m.push("kein Prompt gebaut");
  if (!w.haltung) m.push("Stellung verloren");
  if (!w.akt) m.push("Handlung verloren");
  if (!w.cam) m.push("Standpunkt verloren");

  const h = haltungVon(w.haltung);
  if (h && w.ort && !h.orte.includes(w.ort)) m.push(`Stellung ${w.haltung} am Ort ${w.ort} nicht erlaubt`);
  if (h && w.akt && !h.akt.includes(w.akt)) m.push(`Handlung ${w.akt} gehoert nicht zu ${h.id}`);

  const a = AKTE.find((x) => x.id === w.akt);
  if (a?.loch && a.loch !== "keins" && w.cam && !zeigbar(w.cam, a.loch)) {
    m.push(`Standpunkt ${w.cam} zeigt ${a.loch} nicht`);
  }

  if (p.length > GRENZE) m.push(`Prompt zu lang: ${p.length}/${GRENZE}`);
  if (n.length > NEG_MAX) m.push(`Negativ zu lang: ${n.length}/${NEG_MAX}`);

  if (h && !p.includes(lageText(h))) m.push("Lage fehlt im Prompt");
  if (a?.sichtbar && !p.includes(a.sichtbar)) m.push("Sichtbarkeit fehlt im Prompt");
  if (a?.text && !p.includes(a.text)) m.push("Handlungstext fehlt im Prompt");

  if (!p.includes(REFERENZ)) m.push("Referenzzeile fehlt im Prompt");
  if (!n.includes(NEGREF[0])) m.push("Referenz-Negative fehlen");

  if (!/rasiert/i.test(p)) m.push("rasiert fehlt im Prompt");
  if (!/kein Schamhaar/i.test(n)) m.push("kein Schamhaar fehlt im Negativ");

  // Kleidung ist eine Liste: der kombinierte Text muss drin sein.
  const kt = kleidText(w);
  if (kt && !p.includes(kt)) m.push("Kleidung fehlt im Prompt");

  if (/fick|stoss|doggy|missio|reiten|anal|dildo|plug|gurt/.test(w.akt ?? "") && /liegt auf|oben auf|aufgelegt/.test(p)) {
    m.push("Toy oder Glied liegt auf statt innen");
  }

  if (a?.werkzeug === "glied" && a?.loch === "v") {
    if (!/in der Scheide/i.test(p)) m.push("Glied nicht als eingefuehrt beschrieben");
    if (!/ausserhalb der Scheide/i.test(n)) m.push("Glied-aussen nicht ausgeschlossen");
  }

  if (allein(w)) {
    if (/\b(er|ihm|seine[rm]?)\b/i.test(p)) m.push("allein, aber Partner im Prompt");
  } else if (!/\b(er|ihm|seine[rm]?|sie|ihr|ihre[rm]?)\b/i.test(p)) {
    m.push("Paar, aber keine zweite Person im Prompt");
  }

  if (andere(w)) {
    if (!/anderer Mann/i.test(p)) m.push("anderer Mann fehlt im Prompt");
    if (/keine dritte Person/i.test(n)) m.push("dritte Person ausgeschlossen trotz anderem Mann");
  }

  if (w.gesichtSie === "sichtbar" && !/Ihr Gesicht sichtbar/i.test(p)) m.push("ihr Gesicht fehlt im Prompt");
  if (w.gesichtSie !== "sichtbar" && !/Kopf der Frau im Bild/i.test(n)) m.push("ihr Kopf nicht ausgeschlossen");
  if (!allein(w)) {
    if (w.gesichtEr === "sichtbar" && !/Sein Gesicht sichtbar/i.test(p)) m.push("sein Gesicht fehlt im Prompt");
    if (w.gesichtEr !== "sichtbar" && !/Kopf des Mannes im Bild/i.test(n)) m.push("sein Kopf nicht ausgeschlossen");
  }

  if (/rimm|lecken_a/.test(w.akt ?? "")) {
    if (!/zunge/i.test(p)) m.push("Zunge fehlt bei Rimming");
    if (/gesicht/i.test(n)) m.push("Negativ nennt das Gesicht bei Rimming");
  }
  if (/rimm|lecken_a|anal|plug|gurt|fingern_anal/.test(w.akt ?? "")) {
    if (!/after|anus|darmausgang|ringmuskel|schliessmuskel/i.test(p)) m.push("Anker fehlt");
  }

  for (const f of pruefeWahl(w)) m.push(`Wahl: ${f}`);
  return m;
}

function schiebe(bericht, fall, maengel) {
  bericht.geprueft += 1;
  if (!maengel.length) return;
  if (bericht.fehler.length < MAX) bericht.fehler.push(`${fall} — ${maengel.join("; ")}`);
}

/* --------------------------------------------------------------- Kurzlauf */

export function kurzLauf() {
  const bericht = { geprueft: 0, fehler: [] };

  for (const ort of ortIds()) {
    for (const spielart of spielIds()) {
      const stellungen = positionenFuer(ort, spielart);
      if (!stellungen.length) continue;
      for (const h of stellungen) {
        const akte = akteFuerPosition(h.id, spielart);
        if (!akte.length) {
          schiebe(bericht, `${ort}/${spielart}/${h.id}`, ["keine Handlung"]);
          continue;
        }
        for (const a of akte) {
          const w = nachziehen({ spielart, ort, haltung: h.id, akt: a.id });
          const r = baueAlles(w);
          const m = grund(w, r);
          if (!r.prompt) m.push("leer");
          schiebe(bericht, `${ort}/${spielart}/${h.id}/${a.id}`, m);
        }
      }
    }
  }

  return bericht.fehler;
}

/* ---------------------------------------------------------------- Langlauf */

export function langLauf() {
  const bericht = { geprueft: 0, fehler: [] };

  for (const ort of ortIds()) {
    for (const spielart of spielIds()) {
      for (const h of positionenFuer(ort, spielart)) {
        for (const a of akteFuerPosition(h.id, spielart)) {
          const cams = kamerasFuer(a.id, ort, h.id, "verdeckt", null, spielart === "allein");
          if (!cams.length) {
            schiebe(bericht, `${ort}/${spielart}/${h.id}/${a.id}`, ["kein Winkel"]);
            continue;
          }
          const texte = new Set();
          for (const c of cams) {
            const w = nachziehen({ spielart, ort, haltung: h.id, akt: a.id, cam: c.id });
            const r = baueAlles(w);
            const m = grund(w, r);
            if (camId(w) !== c.id) m.push(`Wunschwinkel ${c.id} verworfen`);
            texte.add(String(r.prompt ?? "").slice(0, 300));
            schiebe(bericht, `${ort}/${spielart}/${h.id}/${a.id}/${c.id}`, m);
          }
          if (cams.length > 1 && texte.size < 2) {
            schiebe(bericht, `${ort}/${spielart}/${h.id}/${a.id}`, ["Winkel ohne Unterschied"]);
          }
        }
      }
    }
  }

  return bericht.fehler;
}

/* --------------------------------------------------------------- Ortprobe */

export function orteProbe() {
  const bericht = { geprueft: 0, fehler: [] };

  for (const ort of ortIds()) {
    for (const spielart of spielIds()) {
      const stellungen = positionenFuer(ort, spielart);
      if (!stellungen.length) {
        schiebe(bericht, `${ort}/${spielart}`, ["Ort ohne Stellung"]);
        continue;
      }
      for (const h of stellungen) {
        const w = nachziehen({ spielart, ort, haltung: h.id });
        const r = baueAlles(w);
        const p = String(r.prompt ?? "");
        const m = [];

        if (!p) m.push("nichts gebaut");
        if (w.haltung !== h.id) m.push(`Stellung ersetzt: ${h.id} -> ${w.haltung}`);
        if (ort === "wald" && /matratze|bettdecke|kopfteil|laken/i.test(p)) m.push("Bett im Wald");
        if ((ort === "auto" || ort === "dusche") && /ausgestreckt|breit ausgebreitet/i.test(p)) m.push(`zu weit ausgebreitet fuer ${ort}`);
        if ((ort === "wald" || ort === "strand") && /fensterlicht|deckenschatten|stehlampe/i.test(p)) m.push(`Innenlicht draussen bei ${ort}`);

        schiebe(bericht, `${ort}/${spielart}/${h.id}`, m);
      }
    }
  }

  return bericht.fehler;
}

/* ------------------------------------------------------------ Rimmingprobe */

export function rimmingProbe() {
  const bericht = { geprueft: 0, fehler: [] };
  const zungen = /rimm|lecken_a/;

  for (const ort of ortIds()) {
    for (const spielart of spielIds()) {
      for (const h of positionenFuer(ort, spielart)) {
        for (const a of akteFuerPosition(h.id, spielart)) {
          if (!zungen.test(a.id)) continue;
          const cams = kamerasFuer(a.id, ort, h.id, "verdeckt", null, spielart === "allein");
          if (!cams.length) {
            schiebe(bericht, `${ort}/${spielart}/${h.id}/${a.id}`, ["kein Winkel"]);
            continue;
          }
          for (const c of cams) {
            const w = nachziehen({ spielart, ort, haltung: h.id, akt: a.id, cam: c.id });
            const r = baueAlles(w);
            const p = String(r.prompt ?? "");
            const n = String(r.negative ?? "");
            const m = [];

            if (!/zunge/i.test(p)) m.push("Zunge fehlt");
            if (!/after|anus|ringmuskel|schliessmuskel/i.test(p)) m.push("Anker fehlt");
            if (/gesicht/i.test(n)) m.push("Gesicht im Negativ");
            if (w.akt !== a.id) m.push(`Handlung verworfen: ${a.id} -> ${w.akt}`);
            if (w.haltung !== h.id) m.push(`Stellung verworfen: ${h.id} -> ${w.haltung}`);

            schiebe(bericht, `${ort}/${spielart}/${h.id}/${a.id}/${c.id}`, m);
          }
        }
      }
    }
  }

  if (!bericht.geprueft) bericht.fehler.push("kein einziger Zungenakt gefunden");
  return bericht.fehler;
}

/* --------------------------------------------------------------- Wahlprobe */

export function wahlProbe() {
  const bericht = { geprueft: 0, fehler: [] };
  const faelle = [
    { spielart: "beide", ort: "wald", haltung: "missio", akt: "facesitting", cam: "pov" },
    { spielart: "beide", ort: "auto", haltung: "doggy_stehend", akt: "facesitting", cam: "total" },
    { spielart: "beide", ort: "bett", haltung: "doggy", akt: "rimmen", cam: "pov" },
    { spielart: "allein", ort: "bett", haltung: "allein_liegen", akt: "ficken", cam: "pov" },
    { spielart: "bei_mir", ort: "bett", haltung: "rimmen", akt: "doggy", cam: "pov" },
    { spielart: "andere", ort: "bett", haltung: "fremd_missio", akt: "fremd_ficken", cam: "pov" },
  ];

  for (const fall of faelle) {
    const w = nachziehen(fall);
    const m = [];
    if (!w.haltung) m.push("keine Stellung");
    if (!w.akt) m.push("keine Handlung");
    if (w.haltung && !haltungVon(w.haltung)?.orte.includes(w.ort)) m.push("Stellung nicht auf den Ort gezogen");
    if (w.akt && w.haltung && !akteFuerPosition(w.haltung, w.spielart).includes(w.akt)) m.push("Handlung nicht auf die Stellung gezogen");
    schiebe(bericht, JSON.stringify(fall), m);
  }

  return bericht.fehler;
}

/* --------------------------------------------------------------- Lagenprobe */

export function lagenProbe() {
  const bericht = { geprueft: 0, fehler: [] };

  for (const h of HALTUNGEN) {
    const m = [];
    if (!sieIds.has(h.sie)) m.push(`Frau-Lage unbekannt: ${h.sie}`);
    if (h.spielart === "allein") {
      if (h.er) m.push("Allein mit Mann-Lage");
    } else if (!erIds.has(h.er)) {
      m.push(`Mann-Lage unbekannt: ${h.er}`);
    }
    if (!h.orte.length) m.push("kein Ort");
    if (!h.akt.length) m.push("keine Handlung");
    schiebe(bericht, h.id, m);
  }

  return bericht.fehler;
}

/* ------------------------------------------------------------- Negativprobe */

export function negativProbe() {
  const bericht = { geprueft: 0, fehler: [] };

  for (const ort of ortIds()) {
    for (const spielart of spielIds()) {
      for (const h of positionenFuer(ort, spielart)) {
        for (const a of akteFuerPosition(h.id, spielart)) {
          const w = nachziehen({ spielart, ort, haltung: h.id, akt: a.id });
          const n = buildNeg(w);
          const m = [];
          const rec = AKTE.find((x) => x.id === a.id);

          if (rec?.loch === "a" && /kein Analverkehr/i.test(n)) m.push("Analverbot im Analakt");
          if (rec?.loch !== "a" && !/kein Analverkehr/i.test(n)) m.push("Analverbot fehlt");
          if (a.id === "gurt" && /Gurt sichtbar/i.test(n)) m.push("Gurt im Negativ beim Pegging");
          if (a.id !== "gurt" && !/Gurt sichtbar/i.test(n)) m.push("Gurt nicht ausgeschlossen");
          if (/rimm|lecken_a/.test(a.id) && /gesicht/i.test(n)) m.push("Gesicht im Negativ");
          if (allein(w) && !/keine zweite Person/i.test(n)) m.push("Allein ohne Ausschluss der zweiten Person");
          if (!allein(w) && !andere(w) && /keine zweite Person/i.test(n)) m.push("Paar mit Ausschluss der zweiten Person");
          if (andere(w) && /keine dritte Person/i.test(n)) m.push("dritte Person ausgeschlossen trotz anderem Mann");
          if (w.toy && !/Toy ausserhalb/i.test(n)) m.push("Toy nicht ausgeschlossen");
          if (!w.toy && !allein(w) && !/kein Toy im Bild/i.test(n)) m.push("Toy nicht ausgeschlossen");
          if (!n.includes(NEGREF[0])) m.push("Referenz-Negative fehlen");
          if (!/kein Schamhaar/i.test(n)) m.push("kein Schamhaar fehlt");
          if (n.length > NEG_MAX) m.push(`Negativ zu lang: ${n.length}/${NEG_MAX}`);

          schiebe(bericht, `${ort}/${spielart}/${h.id}/${a.id}`, m);
        }
      }
    }
  }

  return bericht.fehler;
}

/* ------------------------------------------------------------- Kleidungsprobe */

export function kleidungProbe() {
  const bericht = { geprueft: 0, fehler: [] };

  for (const k of KLEIDUNG) {
    const m = [];
    if (!k.id || !k.text) m.push("Kleidung ohne Text");
    if (!kleidIds.has(k.id)) m.push(`Kleidung unbekannt: ${k.id}`);
    const w = nachziehen({ spielart: "beide", ort: "bett", haltung: "missio", akt: "ficken", kleidung: [k.id] });
    const r = baueAlles(w);
    if (!String(r.prompt ?? "").includes(k.text)) m.push("Kleidung fehlt im Prompt");
    schiebe(bericht, k.id, m);
  }

  return bericht.fehler;
}

/* -------------------------------------------------------------- Gesichtsprobe */

export function gesichtProbe() {
  const bericht = { geprueft: 0, fehler: [] };

  for (const ort of ortIds()) {
    for (const spielart of spielIds()) {
      for (const h of positionenFuer(ort, spielart)) {
        for (const a of akteFuerPosition(h.id, spielart)) {
          const cams = kamerasFuer(a.id, ort, h.id, "verdeckt", null, spielart === "allein");
          for (const c of cams) {
            const w = nachziehen({ spielart, ort, haltung: h.id, akt: a.id, cam: c.id, gesichtSie: "sichtbar", gesichtEr: "sichtbar" });
            const m = [];
            if (w.gesichtSie === "sichtbar" && !gesichtErlaubt(c.id, "sie")) m.push("ihr Gesicht sichtbar trotz Winkel");
            if (!allein(w) && w.gesichtEr === "sichtbar" && !gesichtErlaubt(c.id, "er")) m.push("sein Gesicht sichtbar trotz Winkel");
            if (allein(w) && w.gesichtEr !== "aus") m.push("Allein mit Mann-Gesicht");
            schiebe(bericht, `${ort}/${spielart}/${h.id}/${a.id}/${c.id}`, m);
          }
        }
      }
    }
  }

  return bericht.fehler;
}

/* --------------------------------------------------------- Selbstbefriedigung */

export function selbstProbe() {
  const bericht = { geprueft: 0, fehler: [] };
  const selbst = AKTE.filter((a) => a.spielart === "allein" && /masturb|vibrator|dildo_allein|finger_anal_allein|kette|buecken|knie_spreizen|oel_allein|duschen|arch/.test(a.id));

  if (!selbst.length) bericht.fehler.push("keine Selbstbefriedigung gefunden");

  for (const a of selbst) {
    const m = [];
    if (!a.sichtbar) m.push("keine Sichtbarkeit");
    if (!a.gut.length) m.push("keine Kamera");
    const w = nachziehen({ spielart: "allein", ort: "bett", haltung: "allein_liegen", akt: a.id });
    const r = baueAlles(w);
    if (w.akt !== a.id) m.push(`Handlung verworfen: ${a.id} -> ${w.akt}`);
    if (!String(r.prompt ?? "").includes(a.text)) m.push("Handlungstext fehlt");
    schiebe(bericht, a.id, m);
  }

  return bericht.fehler;
}

/* --------------------------------------------------------------- Referenzprobe */

export function referenzProbe() {
  const bericht = { geprueft: 0, fehler: [] };
  const faelle = [
    { spielart: "beide", ort: "bett", haltung: "missio", akt: "ficken" },
    { spielart: "beide", ort: "bett", haltung: "doggy", akt: "doggy" },
    { spielart: "bei_ihr", ort: "bett", haltung: "anal_missio", akt: "anal_missio" },
    { spielart: "bei_mir", ort: "bett", haltung: "rimmen", akt: "rimmen" },
    { spielart: "allein", ort: "bett", haltung: "allein_liegen", akt: "masturbieren" },
    { spielart: "andere", ort: "bett", haltung: "fremd_missio", akt: "fremd_ficken" },
  ];

  for (const fall of faelle) {
    const w = nachziehen(fall);
    const r = baueAlles(w);
    const p = String(r.prompt ?? "");
    const n = String(r.negative ?? "");
    const m = [];
    if (!p.includes(REFERENZ)) m.push("Referenzzeile fehlt");
    if (!n.includes(NEGREF[0])) m.push("Referenz-Negative fehlen");
    if (!/Massstab/i.test(p)) m.push("Massstab fehlt");
    if (!/rasiert/i.test(p)) m.push("rasiert fehlt im Prompt");
    if (!/kein Schamhaar/i.test(n)) m.push("kein Schamhaar fehlt im Negativ");
    if (andere(w) && !/anderer Mann/i.test(p)) m.push("anderer Mann fehlt im Prompt");
    schiebe(bericht, JSON.stringify(fall), m);
  }

  return bericht.fehler;
}

export function alles() {
  return {
    orte: orteProbe(),
    kurz: kurzLauf(),
    rimming: rimmingProbe(),
    wahl: wahlProbe(),
    lagen: lagenProbe(),
    negativ: negativProbe(),
    kleidung: kleidungProbe(),
    gesicht: gesichtProbe(),
    selbst: selbstProbe(),
    referenz: referenzProbe(),
    lang: langLauf(),
  };
}

export default alles;
