// Speichert den Lernfortschritt lokal im Browser (localStorage). Jeder Schüler hat seinen eigenen Stand.
import { themen } from "./data/themen.js";
import { karten } from "./data/karten.js";
import { fragen } from "./data/quiz.js";

const SCHLUESSEL = "bwp-sa-2026-v1";
export const SA_DATUM = new Date("2026-12-21T12:35:00+01:00");
export const TAGESZIEL = 20; // Lernaktionen pro Tag
// 5-Fächer-System: Tage bis zur nächsten Wiederholung je Fach
export const FACH_TAGE = { 1: 0, 2: 1, 3: 2, 4: 4, 5: 7 };

const leer = () => ({ karten: {}, fragen: {}, rechnen: {}, gelesen: {}, tage: {}, pruefungen: [], einstellungen: {}, laufend: null });

let daten = laden();

function laden() {
  try {
    const roh = JSON.parse(localStorage.getItem(SCHLUESSEL) || "{}");
    const d = leer();
    if (!roh || typeof roh !== "object") return d;
    // Jedes Feld nur übernehmen, wenn es den richtigen Typ hat – beschädigte Teile werden verworfen, der Rest bleibt
    for (const k of Object.keys(d)) {
      const v = roh[k];
      if (k === "laufend") d.laufend = v && typeof v === "object" && Array.isArray(v.items) ? v : null;
      else if (Array.isArray(d[k])) d[k] = Array.isArray(v) ? v : [];
      else if (v && typeof v === "object" && !Array.isArray(v)) d[k] = v;
    }
    return d;
  } catch {
    return leer();
  }
}
export function speichern() {
  try { localStorage.setItem(SCHLUESSEL, JSON.stringify(daten)); } catch { /* Speicher voll oder gesperrt – Seite funktioniert trotzdem */ }
}
export const zustand = () => daten;

// ---------- Datum ----------
export function heute(d = new Date()) {
  const z = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
}
function plusTage(tage) {
  const d = new Date();
  d.setDate(d.getDate() + tage);
  return heute(d);
}

// Jede Lernaktion zählt für Tagesziel und Serie
function aktion() {
  const t = heute();
  daten.tage[t] = (daten.tage[t] || 0) + 1;
  // Navigation (Schwächen-Zähler) informieren
  if (typeof window !== "undefined") setTimeout(() => window.dispatchEvent(new Event("fortschritt")), 0);
}

// ---------- Karteikarten (5 Fächer) ----------
export function kartenStand(id) {
  return daten.karten[id] || { fach: 0, faellig: null, richtig: 0, falsch: 0, unsicher: 0 };
}
// bewertung: "kann" | "unsicher" | "nicht"
export function karteBewerten(id, bewertung) {
  const s = { ...kartenStand(id) };
  if (bewertung === "kann") { s.fach = Math.min(5, Math.max(1, s.fach) + 1); s.richtig++; }
  else if (bewertung === "unsicher") { s.fach = Math.max(1, s.fach); s.unsicher++; }
  else { s.fach = 1; s.falsch++; }
  s.faellig = plusTage(FACH_TAGE[s.fach]);
  s.zuletzt = bewertung;
  daten.karten[id] = s;
  aktion();
  speichern();
  return s;
}
export const istFaellig = (id) => { const s = kartenStand(id); return s.fach === 0 || !s.faellig || s.faellig <= heute(); };
export const beherrscht = (id) => kartenStand(id).fach >= 4;

// ---------- Quizfragen ----------
export function frageStand(id) {
  return daten.fragen[id] || { versuche: 0, richtig: 0, falsch: 0, zuletzt: null };
}
// ergebnis: Anteil der Punkte 0..1 (1 = ganz richtig)
export function frageErgebnis(id, anteil) {
  const s = { ...frageStand(id) };
  s.versuche++;
  const ok = anteil >= 0.999;
  if (ok) s.richtig++; else s.falsch++;
  s.zuletzt = ok;
  s.datum = heute();
  daten.fragen[id] = s;
  aktion();
  speichern();
}

// ---------- Rechnen ----------
export function rechenErgebnis(typ, ok) {
  const s = daten.rechnen[typ] || { versuche: 0, richtig: 0, falsch: 0, zuletzt: null };
  s.versuche++;
  if (ok) s.richtig++; else s.falsch++;
  s.zuletzt = ok;
  daten.rechnen[typ] = s;
  aktion();
  speichern();
}

// ---------- Lernstoff gelesen ----------
export function alsGelesen(themaId) {
  if (!daten.gelesen[themaId]) { daten.gelesen[themaId] = heute(); aktion(); speichern(); }
}

// ---------- Prüfungen ----------
export function pruefungSpeichern(ergebnis) {
  daten.pruefungen.push({ ...ergebnis, datum: new Date().toISOString() });
  daten.laufend = null;
  aktion();
  speichern();
}
export function laufendSetzen(p) { daten.laufend = p; speichern(); }

// ---------- Einstellungen ----------
export function einstellung(key, wert) {
  if (wert === undefined) return daten.einstellungen[key];
  daten.einstellungen[key] = wert;
  speichern();
}
export function allesLoeschen() {
  const einst = daten.einstellungen; // Hell/Dunkel-Wahl behalten
  daten = { ...leer(), einstellungen: einst };
  speichern();
}

// ---------- Auswertungen ----------
export function serie() {
  const tage = new Set(Object.keys(daten.tage).filter((t) => daten.tage[t] > 0));
  // aktuelle Serie: ab heute (oder gestern, wenn heute noch nichts gemacht wurde) rückwärts zählen
  let d = new Date();
  if (!tage.has(heute(d))) d.setDate(d.getDate() - 1);
  let aktuell = 0;
  while (tage.has(heute(d))) { aktuell++; d.setDate(d.getDate() - 1); }
  // längste Serie
  const sortiert = [...tage].sort();
  let laengste = 0, lauf = 0, vorher = null;
  for (const t of sortiert) {
    const datum = new Date(t + "T12:00:00");
    if (vorher && Math.round((datum - vorher) / 86400000) === 1) lauf++; else lauf = 1;
    laengste = Math.max(laengste, lauf);
    vorher = datum;
  }
  return { aktuell, laengste, heuteAktiv: tage.has(heute()), heuteAktionen: daten.tage[heute()] || 0, lerntage: tage.size };
}

export function themaFortschritt(themaId) {
  const k = karten.filter((x) => x.thema === themaId);
  const f = fragen.filter((x) => x.thema === themaId);
  const kartenWert = k.length ? k.reduce((s, x) => s + Math.max(0, kartenStand(x.id).fach - 1) / 4, 0) / k.length : 0;
  const quizWert = f.length ? f.filter((x) => frageStand(x.id).zuletzt === true).length / f.length : 0;
  const gelesen = daten.gelesen[themaId] ? 1 : 0;
  const gesamt = 0.1 * gelesen + 0.45 * kartenWert + 0.45 * quizWert;
  // Trefferquote im Quiz (nur beantwortete Fragen)
  const beantwortet = f.map((x) => frageStand(x.id)).filter((s) => s.versuche > 0);
  const r = beantwortet.reduce((s, x) => s + x.richtig, 0);
  const a = beantwortet.reduce((s, x) => s + x.versuche, 0);
  return { gesamt, kartenWert, quizWert, gelesen: !!gelesen, quote: a ? r / a : null, versuche: a };
}

export function statistik() {
  const fs = Object.values(daten.fragen);
  const ks = Object.values(daten.karten);
  const pro = themen.map((t) => ({ thema: t, ...themaFortschritt(t.id) }));
  return {
    gesamt: pro.reduce((s, x) => s + x.gesamt, 0) / pro.length,
    proThema: pro,
    kartenGesamt: karten.length,
    kartenGesehen: ks.length,
    kartenBeherrscht: karten.filter((k) => beherrscht(k.id)).length,
    kartenFaellig: karten.filter((k) => kartenStand(k.id).fach > 0 && istFaellig(k.id)).length,
    fragenGesamt: fragen.length,
    antworten: fs.reduce((s, x) => s + x.versuche, 0),
    richtigeAntworten: fs.reduce((s, x) => s + x.richtig, 0),
    rechenRichtig: Object.values(daten.rechnen).reduce((s, x) => s + x.richtig, 0),
    pruefungen: daten.pruefungen
  };
}

// Schwächen: Themen mit niedriger Quote, Fragen mehrfach/zuletzt falsch, schwache Karten, Rechenarten mit Fehlern
export function schwaechen() {
  const fragenSchwach = fragen
    .map((f) => ({ f, s: frageStand(f.id) }))
    .filter(({ s }) => s.versuche > 0 && (s.zuletzt === false || s.falsch >= 2))
    .sort((a, b) => (b.s.zuletzt === false) - (a.s.zuletzt === false) || b.s.falsch - a.s.falsch);
  const kartenSchwach = karten
    .map((k) => ({ k, s: kartenStand(k.id) }))
    .filter(({ s }) => s.fach > 0 && (s.zuletzt === "nicht" || s.zuletzt === "unsicher" || s.fach <= 1))
    .sort((a, b) => a.s.fach - b.s.fach || b.s.falsch - a.s.falsch);
  const themenSchwach = themen
    .map((t) => ({ t, p: themaFortschritt(t.id) }))
    .filter(({ p }) => p.quote !== null && p.quote < 0.7)
    .sort((a, b) => a.p.quote - b.p.quote);
  const rechnenSchwach = Object.entries(daten.rechnen).filter(([, s]) => s.falsch > 0 && (s.zuletzt === false || s.falsch > s.richtig));
  return { fragenSchwach, kartenSchwach, themenSchwach, rechnenSchwach };
}

// Gewicht für die Fragenauswahl: Falsches kommt öfter dran, Beherrschtes seltener
export function frageGewicht(id) {
  const s = frageStand(id);
  if (s.versuche === 0) return 3;
  if (s.zuletzt === false) return 4 + Math.min(4, s.falsch);
  return Math.max(0.5, 2 - s.richtig * 0.5);
}
