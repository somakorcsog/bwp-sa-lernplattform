import "./kontrolle.mjs";
// Selbstprüfung: Daten vollständig? Rechnungen korrekt? Aufruf: npm test
import { themen } from "../js/data/themen.js";
import { karten } from "../js/data/karten.js";
import { fragen, probeSA, frageById } from "../js/data/quiz.js";
import { rechenTypen, investition, unterversicherung, scoring, haushaltsplan, pruefeFeld, leseZahl } from "../js/rechnen.js";

let fehler = 0;
const ok = (bed, text) => { if (!bed) { fehler++; console.log("FEHLER:", text); } };
const themenIds = new Set(themen.map((t) => t.id));

// Daten
const ids = new Set();
for (const k of karten) { ok(!ids.has(k.id), "doppelte Karte " + k.id); ids.add(k.id); ok(themenIds.has(k.thema), "Karte ohne Thema " + k.id); }
const fids = new Set();
for (const f of fragen) {
  ok(!fids.has(f.id), "doppelte Frage " + f.id); fids.add(f.id);
  ok(themenIds.has(f.thema), "Frage ohne Thema " + f.id);
  if (f.typ === "mc") ok(f.richtig >= 0 && f.richtig < f.optionen.length, "mc-Index " + f.id);
  if (f.typ === "multi") ok(f.richtig.every((i) => i < f.optionen.length), "multi-Index " + f.id);
  if (f.typ === "gap") ok((f.text.match(/\{\d\}/g) || []).length === f.luecken.length, "Lückenzahl " + f.id);
}
for (const g of ["A", "B"]) for (const id of probeSA[g].fragen) ok(frageById[id], `Probe-SA ${g}: ${id} fehlt`);
const punkte = (g) => probeSA[g].fragen.reduce((s, id) => s + frageById[id].punkte, 0) + probeSA[g].rechnen.reduce((s, a) => s + rechenTypen.find(t => t.id === a.typ).gen(a.seed, a.stufe).felder.length, 0);
console.log(`Themen ${themen.length}, Karten ${karten.length}, Fragen ${fragen.length}, Probe-SA A ${punkte("A")} P., B ${punkte("B")} P.`);
for (const t of themen) console.log(`  ${t.titel}: ${karten.filter((k) => k.thema === t.id).length} Karten, ${fragen.filter((f) => f.thema === t.id).length} Fragen`);

// Buchbeispiel Pizzeria (S. 80–81) mit den Formeln nachrechnen
const pizza = (aw, rw, nd, lfd, menge, preis, z) => {
  const afa = (aw - rw) / nd, kap = (aw + rw) / 2, zin = kap * z / 100, kost = afa + lfd + zin, gew = menge * preis - kost;
  return { afa, kap, zin, kost, gew, stk: kost / menge, rent: (gew + zin) * 100 / kap, amort: (aw - rw) / (gew + afa) };
};
const toni = pizza(250000, 0, 10, 254000, 35000, 8.5, 5), mario = pizza(290000, 25000, 15, 460000, 50000, 10, 5);
ok(toni.kost === 285250 && Math.abs(toni.stk - 8.15) < 0.005, "Toni Kosten");
ok(toni.gew === 12250 && Math.abs(toni.rent - 14.8) < 0.01 && Math.abs(toni.amort - 6.71) < 0.005, "Toni Gewinn/Rent/Amort");
ok(Math.round(mario.kost) === 485542 && Math.abs(mario.stk - 9.71) < 0.005, "Mario Kosten 9,71");
ok(Math.abs(mario.amort - 8.25) < 0.005, "Mario Amort");
// Unterrichtsbeispiel Scoring
ok(Math.abs(2 * 0.7 + 1 * 0.1 + 2 * 0.2 - 1.9) < 1e-9 && Math.abs(1 * 0.7 + 2 * 0.1 + 1 * 0.2 - 1.1) < 1e-9, "Scoring Fritz/Sepp");

// Generatoren: 300 Durchläufe je Stufe, Lösung muss eindeutig und glatt sein
for (let s = 1; s <= 300; s++) for (const st of ["leicht", "mittel", "schwer"]) {
  for (const gen of [investition, unterversicherung, scoring, haushaltsplan]) {
    const a = gen(s, st);
    for (const f of a.felder) {
      if (f.art === "wahl") { ok(f.optionen.includes(f.richtig), `${gen.name} Wahl ${s}`); continue; }
      ok(Number.isFinite(f.richtig), `${gen.name} ${f.key} nicht endlich (${s},${st})`);
      if (f.einheit === "€") ok(Math.abs(f.richtig - Math.round(f.richtig)) < 1e-9, `${gen.name} ${f.key} nicht ganzzahlig: ${f.richtig}`);
      if (f.key.startsWith("gew")) ok(f.richtig > 0, `Gewinn <= 0 (${s})`);
      ok(pruefeFeld(f, String(f.richtig).replace(".", ",")), `${gen.name} ${f.key} eigene Lösung abgelehnt`);
    }
  }
}
// Eingabeformate
ok(leseZahl("1.234,56") === 1234.56 && leseZahl("1234.56") === 1234.56 && leseZahl("12.000") === 12000 && leseZahl("611,11 €") === 611.11, "leseZahl");

// Bewertung: richtige Antwort = volle Punkte, falsche = 0
const { bewerten } = await import("../js/fragen-ui.js");
const richtigeAntwort = (f) => ({
  mc: { wahl: f.richtig }, tf: { wahl: f.richtig }, multi: { wahl: f.richtig },
  match: { wahl: f.paare?.map((p) => p[1]) }, gap: { wahl: f.luecken?.map((l) => l[0].toUpperCase()) },
  short: { wahl: f.antworten?.[0] }, zahl: { wahl: String(f.richtig).replace(".", ",") },
  order: { wahl: f.elemente?.map((_, i) => i) }, open: { wahl: "x", selbst: 1 }
}[f.typ]);
for (const f of fragen) {
  const e = bewerten(f, richtigeAntwort(f));
  ok(e.anteil === 1 && e.erreicht === f.punkte, `Bewertung richtig ${f.id}: ${JSON.stringify(e)}`);
  const leer = bewerten(f, f.typ === "open" ? { wahl: "", selbst: 0 } : { wahl: null });
  ok(leer.erreicht === 0, `Bewertung leer ${f.id}`);
}
// Teilpunkte bei Mehrfachauswahl: eine richtige von zwei, keine falsche → halbe Punkte
const multi = fragen.find((f) => f.typ === "multi" && f.richtig.length === 2);
if (multi) ok(bewerten(multi, { wahl: [multi.richtig[0]] }).anteil === 0.5, "multi Teilpunkte");

console.log(fehler ? `${fehler} Fehler gefunden` : "Alles korrekt ✔");
process.exit(fehler ? 1 : 0);

const nummern = themen.flatMap(t => Array.from(t.bloecke.at(-1).html.matchAll(/<summary>([0-9]+)\. [^<]+<\/summary>/g), m => Number(m[1])));
if (nummern.length !== 23 || !Array.from({length:23}, (_,i) => nummern.includes(i+1)).every(Boolean)) {
  throw new Error("Kontrollfragen 1 bis 23 müssen im Lernstoff erscheinen");
}
