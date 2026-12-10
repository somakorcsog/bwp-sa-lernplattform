// Unabhängige Nachrechnung: liest die Zahlen aus der ANGABE (so wie Schüler sie sehen),
// rechnet mit eigenen Formeln neu und vergleicht mit den hinterlegten Lösungen.
import { investition, unterversicherung, scoring, haushaltsplan } from "../js/rechnen.js";
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/[  ]/g, " ").replace(/\s+/g, " ");
const zahl = (s) => Number(s.replace(/[ .]/g, "").replace(",", "."));
const zeile = (t, name) => { const m = t.match(new RegExp(name + " ([\\d .,]+?) ?(?:€|Jahre|Stk\\.|%) ([\\d .,]+?) ?(?:€|Jahre|Stk\\.|%)")); return m ? [zahl(m[1]), zahl(m[2])] : null; };
let fehler = 0, n = 0;
const melde = (msg) => { if (fehler++ < 15) console.log("✘ " + msg); };
const gleich = (x, y, tol, msg) => { n++; if (!(Math.abs(x - y) <= tol)) melde(`${msg}: erwartet ${x}, hinterlegt ${y}`); };

for (let s = 1; s <= 2000; s++) {
  for (const st of ["leicht", "mittel", "schwer"]) {
    // Investition
    const a = investition(s, st), t = text(a.angabe), F = Object.fromEntries(a.felder.map((f) => [f.key, f.richtig]));
    const AW = zeile(t, "Anschaffungswert"), RW = zeile(t, "Restwert"), ND = zeile(t, "Nutzungsdauer"), Z = zeile(t, "kalk. Zinssatz");
    const LK = zeile(t, "laufende Kosten p. a."), M = zeile(t, "Absatzmenge p. a."), P = zeile(t, "Verkaufspreis");
    const r = {};
    for (const [i, k] of [[0, "A"], [1, "B"]]) {
      const afa = (AW[i] - RW[i]) / ND[i], kap = (AW[i] + RW[i]) / 2, zi = kap * Z[i] / 100;
      gleich(afa, F["afa" + k], 0.5, `Inv ${s}/${st} AfA ${k}`); gleich(kap, F["kap" + k], 0.5, `Inv ${s} Kap ${k}`); gleich(zi, F["zins" + k], 0.5, `Inv ${s} Zinsen ${k}`);
      if (st !== "leicht") {
        const kost = afa + LK[i] + zi, gew = M[i] * P[i] - kost;
        gleich(kost, F["kost" + k], 0.5, `Inv ${s} Kosten ${k}`); gleich(gew, F["gew" + k], 0.5, `Inv ${s} Gewinn ${k}`);
        if (gew <= 0) melde(`Inv ${s} Gewinn nicht positiv`);
        r[k] = { kost, gew, rent: (gew + zi) * 100 / kap, amort: (AW[i] - RW[i]) / (gew + afa) };
        if (st === "schwer") { gleich(r[k].rent, F["rent" + k], 0.006, `Inv ${s} Rent ${k}`); gleich(r[k].amort, F["amort" + k], 0.006, `Inv ${s} Amort ${k}`); }
      }
    }
    if (st !== "leicht") {
      n++; if (F.entKost !== (r.A.kost < r.B.kost ? "A" : "B")) melde(`Inv ${s} Entscheidung Kosten`);
      n++; if (F.entGew !== (r.A.gew > r.B.gew ? "A" : "B")) melde(`Inv ${s} Entscheidung Gewinn`);
    }
    if (st === "schwer") {
      // Gleichstand nach Rundung auf 2 Kommastellen wäre für Schüler nicht eindeutig
      n++; if (Math.round(r.A.rent * 100) === Math.round(r.B.rent * 100)) melde(`Inv ${s} Rentabilität gleich (uneindeutig): ${r.A.rent} / ${r.B.rent}`);
      n++; if (Math.round(r.A.amort * 100) === Math.round(r.B.amort * 100)) melde(`Inv ${s} Amortisation gleich (uneindeutig)`);
      n++; if (F.entRent !== (r.A.rent > r.B.rent ? "A" : "B")) melde(`Inv ${s} Entscheidung Rent`);
      n++; if (F.entAmort !== (r.A.amort < r.B.amort ? "A" : "B")) melde(`Inv ${s} Entscheidung Amort`);
    }
    // Unterversicherung
    const u = unterversicherung(s, st), tu = text(u.angabe), U = Object.fromEntries(u.felder.map((f) => [f.key, f.richtig]));
    const [w, vs, sch] = [/Versicherungswert von ([\d .,]+) €/, /Versicherungssumme beträgt ([\d .,]+) €/, /Schaden von ([\d .,]+) €/].map((re) => zahl(tu.match(re)[1]));
    const ersatz = vs < w ? sch * vs / w : Math.min(sch, w);
    gleich(ersatz, U.ersatz, 0.5, `UV ${s}/${st}`);
    if (sch > w) melde(`UV ${s} Schaden größer als Wert`);
    if (st === "schwer") { n++; const art = vs < w ? "Unterversicherung" : vs === w ? "Vollversicherung" : "Überversicherung"; if (U.art !== art) melde(`UV ${s} Art`); }
    // Scoring
    const sc = scoring(s, st), ts = sc.angabe;
    const gew = [...ts.matchAll(/<td>(\d+) %<\/td>/g)].map((m) => Number(m[1]));
    const zeilen = [...ts.matchAll(/<tr><th>[^<]+<\/th><td>\d+ %<\/td>(.*?)<\/tr>/g)].map((m) => [...m[1].matchAll(/<td>(\d)<\/td>/g)].map((x) => Number(x[1])));
    n++; if (gew.reduce((x, y) => x + y, 0) !== 100) melde(`Scoring ${s} Gewichte ≠ 100`);
    const alt = sc.felder.find((f) => f.key === "sieger").optionen;
    const summen = alt.map((_, j) => zeilen.reduce((sum, z, i) => sum + z[j] * gew[i] / 100, 0));
    summen.forEach((x, j) => gleich(x, sc.felder.find((f) => f.key === "s" + j).richtig, 0.001, `Scoring ${s} Summe ${j}`));
    n++; if (sc.felder.find((f) => f.key === "sieger").richtig !== alt[summen.indexOf(Math.min(...summen))]) melde(`Scoring ${s} Sieger`);
    n++; if (new Set(summen.map((x) => Math.round(x * 100))).size !== summen.length) melde(`Scoring ${s} Gleichstand`);
    // Haushaltsplan
    const h = haushaltsplan(s, st), th = text(h.angabe), H = Object.fromEntries(h.felder.map((f) => [f.key, f.richtig]));
    const preis = zahl(th.match(/Wohnung um ([\d .,]+) €/)[1]), rab = Number(th.match(/(\d+) % Rabatt/)?.[1] ?? 0), eig = zahl(th.match(/hat ([\d .,]+) € Eigenmittel/)[1]);
    gleich(preis * (1 - rab / 100) - eig, H.bedarf, 0.5, `HP ${s} Bedarf`);
    if (preis * (1 - rab / 100) - eig <= 0) melde(`HP ${s} Bedarf nicht positiv`);
    if (st !== "leicht") {
      const ein = zahl(th.match(/Einnahmen: ([\d .,]+) €/)[1]);
      const aus = [...th.split("Ausgaben:")[1].split("Sicherheitsreserve")[0].matchAll(/([\d .,]+) €/g)].reduce((x, m) => x + zahl(m[1]), 0);
      gleich(ein - aus, H.frei, 0.5, `HP ${s} frei`); gleich((ein - aus) * 2 / 3, H.rate, 0.5, `HP ${s} Rate`);
    }
  }
}
console.log(`${n} Prüfungen, ${fehler} Fehler`);
process.exit(fehler ? 1 : 0);
