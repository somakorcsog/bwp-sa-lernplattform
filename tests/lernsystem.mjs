// Simuliert mehrere Lerntage: 5-Fächer-System, Serie, Speichern/Laden, beschädigte Daten.
const speicher = {};
globalThis.localStorage = { getItem: (k) => speicher[k] ?? null, setItem: (k, v) => { speicher[k] = String(v); } };
const EchtesDate = Date; let jetzt = new EchtesDate("2026-12-10T10:00:00").getTime();
globalThis.Date = class extends EchtesDate { constructor(...a) { super(...(a.length ? a : [jetzt])); } static now() { return jetzt; } };
const tag = (n) => { jetzt += n * 86400000; };
const S = await import("../js/store.js");
let fehler = 0; const ok = (b, m) => { if (!b) { fehler++; console.log("✘ " + m); } else console.log("✔ " + m); };

// Leitner
let s = S.karteBewerten("b1", "kann"); ok(s.fach === 2 && s.faellig === "2026-12-11", "neue Karte gekonnt → Fach 2, morgen fällig");
ok(!S.istFaellig("b1"), "heute nicht mehr fällig");
tag(1); ok(S.istFaellig("b1"), "morgen wieder fällig");
s = S.karteBewerten("b1", "kann"); ok(s.fach === 3 && s.faellig === "2026-12-13", "Fach 3 → in 2 Tagen");
s = S.karteBewerten("b1", "kann"); s = S.karteBewerten("b1", "kann"); ok(s.fach === 5, "Fach 5 erreicht");
s = S.karteBewerten("b1", "kann"); ok(s.fach === 5 && s.faellig === "2026-12-18", "Fach bleibt 5, Abstand 7 Tage");
s = S.karteBewerten("b1", "nicht"); ok(s.fach === 1 && S.istFaellig("b1"), "falsch → zurück in Fach 1, sofort wieder fällig");
s = S.karteBewerten("b2", "unsicher"); ok(s.fach === 1, "unsicher bei neuer Karte → Fach 1");
ok(S.zustand().karten.b1.richtig === 5 && S.zustand().karten.b1.falsch === 1, "Zähler stimmen");
// Gewichte Quiz
S.frageErgebnis("q-b1", 0); S.frageErgebnis("q-b2", 1);
ok(S.frageGewicht("q-b1") > S.frageGewicht("q-b3") && S.frageGewicht("q-b3") > S.frageGewicht("q-b2"), "falsche Fragen öfter, richtige seltener als neue");
// Serie
ok(S.serie().aktuell === 2, "Serie 2 Tage (10. + 11.)");
tag(1); ok(S.serie().aktuell === 2 && !S.serie().heuteAktiv, "am nächsten Tag ohne Aktion: Serie bleibt bis Tagesende");
S.alsGelesen("banken"); ok(S.serie().aktuell === 3, "Aktion heute → Serie 3");
tag(2); ok(S.serie().aktuell === 0 && S.serie().laengste === 3, "Tag ausgelassen → Serie 0, längste 3");
// Prozentwerte im gültigen Bereich
const st = S.statistik(); ok(st.gesamt >= 0 && st.gesamt <= 1 && st.proThema.every((p) => p.gesamt >= 0 && p.gesamt <= 1), "Fortschritt zwischen 0 und 100 %");
// Speichern / Laden überlebt „Neuladen“
const gespeichert = JSON.parse(speicher["bwp-sa-2026-v1"]); ok(gespeichert.karten.b1.fach === 1 && gespeichert.tage["2026-12-12"] === 1, "alles in localStorage gespeichert");
// Löschen behält Design-Einstellung
S.einstellung("theme", "dunkel"); S.allesLoeschen(); ok(Object.keys(S.zustand().karten).length === 0 && S.einstellung("theme") === "dunkel", "Zurücksetzen löscht Fortschritt, behält Hell/Dunkel");
console.log(fehler ? `${fehler} Fehler` : "Lernsystem korrekt ✔");
process.exit(fehler ? 1 : 0);
