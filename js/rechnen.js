// Rechenaufgaben-Generatoren. Jede Funktion liefert:
// { titel, thema, quelle, angabe (HTML), felder: [{key, label, richtig, toleranz, einheit, art?, optionen?}], loesung (HTML) }
// Die Zahlen werden so gewählt, dass glatte, eindeutige Ergebnisse entstehen.

// ---------- Zufall (mit Startwert, damit Probe-SA für alle gleich ist) ----------
export function zufall(seed = Date.now()) {
  let a = seed >>> 0;
  const r = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.int = (min, max) => min + Math.floor(r() * (max - min + 1));
  r.pick = (liste) => liste[Math.floor(r() * liste.length)];
  return r;
}

// ---------- Zahlenformat 1.234,56 (de-DE, weil de-AT in neuen Browsern Leerzeichen als Tausenderpunkt nimmt) ----------
export function fmt(zahl, dez = 0) {
  return zahl.toLocaleString("de-DE", { minimumFractionDigits: dez, maximumFractionDigits: dez });
}
const eur = (z, d = 0) => `${fmt(z, d)} €`;
export const runde = (z, d = 2) => Math.round(z * 10 ** d) / 10 ** d;

// ---------- 1) Investitionsrechnung ----------
function maschine(r, name) {
  const nd = r.pick([4, 5, 8, 10]);
  // (AW − RW) muss durch ND teilbar sein, AW + RW gerade Tausender → glatte AfA und Zinsen
  let aw, rw;
  do {
    aw = r.int(4, 30) * 10000;
    rw = r.pick([0, 0, 5000, 10000, 20000]);
  } while (rw >= aw / 2 || (aw - rw) % (nd * 1000) !== 0);
  const zins = r.pick([4, 5, 6, 8]);
  const menge = r.int(8, 40) * 1000;
  const preis = r.pick([2.5, 3, 4, 4.5, 5, 6, 7.5, 8]);
  const erloes = menge * preis;
  const afa = (aw - rw) / nd;
  const kapital = (aw + rw) / 2;
  const zinsen = (kapital * zins) / 100;
  // laufende Kosten so, dass ein positiver Gewinn bleibt
  const maxLfd = erloes - afa - zinsen - 1000;
  const lfd = Math.max(1000, Math.floor((maxLfd * (0.6 + r() * 0.3)) / 1000) * 1000);
  const kosten = afa + lfd + zinsen;
  const gewinn = erloes - kosten;
  return { name, aw, rw, nd, zins, menge, preis, erloes, lfd, afa, kapital, zinsen, kosten, gewinn,
    kostenStk: runde(kosten / menge), rent: runde(((gewinn + zinsen) * 100) / kapital), amort: runde((aw - rw) / (gewinn + afa)) };
}

export function investition(seed, stufe = "schwer") {
  const r = zufall(seed);
  let a, b;
  do {
    a = maschine(r, "Maschine A");
    b = maschine(r, "Maschine B");
    // eindeutige Entscheidung bei allen 4 Verfahren und realistische Rentabilität (max. 60 %)
  } while (a.gewinn <= 0 || b.gewinn <= 0 || a.kosten === b.kosten || a.gewinn === b.gewinn
    || a.rent === b.rent || a.amort === b.amort || a.rent > 60 || b.rent > 60);

  const tabelle = `<table class="vergleich"><thead><tr><th></th><th>${a.name}</th><th>${b.name}</th></tr></thead><tbody>
<tr><th>Anschaffungswert</th><td>${eur(a.aw)}</td><td>${eur(b.aw)}</td></tr>
<tr><th>Restwert</th><td>${eur(a.rw)}</td><td>${eur(b.rw)}</td></tr>
<tr><th>Nutzungsdauer</th><td>${a.nd} Jahre</td><td>${b.nd} Jahre</td></tr>
${stufe === "leicht" ? "" : `<tr><th>laufende Kosten p. a.</th><td>${eur(a.lfd)}</td><td>${eur(b.lfd)}</td></tr>
<tr><th>Absatzmenge p. a.</th><td>${fmt(a.menge)} Stk.</td><td>${fmt(b.menge)} Stk.</td></tr>
<tr><th>Verkaufspreis</th><td>${eur(a.preis, 2)}</td><td>${eur(b.preis, 2)}</td></tr>`}
<tr><th>kalk. Zinssatz</th><td>${a.zins} %</td><td>${b.zins} %</td></tr></tbody></table>`;

  const felder = [];
  const f = (key, label, richtig, einheit, toleranz = 0.5) => felder.push({ key, label, richtig, einheit, toleranz });
  for (const m of [a, b]) {
    const k = m === a ? "A" : "B";
    f(`afa${k}`, `${m.name}: kalk. Abschreibung`, m.afa, "€");
    f(`kap${k}`, `${m.name}: Ø gebundenes Kapital`, m.kapital, "€");
    f(`zins${k}`, `${m.name}: kalk. Zinsen`, m.zinsen, "€");
    if (stufe !== "leicht") {
      f(`kost${k}`, `${m.name}: Gesamtkosten p. a.`, m.kosten, "€");
      f(`gew${k}`, `${m.name}: Gewinn p. a.`, m.gewinn, "€");
    }
    if (stufe === "schwer") {
      f(`rent${k}`, `${m.name}: Rentabilität (2 Kommastellen)`, m.rent, "%", 0.011);
      f(`amort${k}`, `${m.name}: Amortisationsdauer (2 Kommastellen)`, m.amort, "Jahre", 0.011);
    }
  }
  const besser = (x, y, kleiner) => (kleiner ? (x < y ? "A" : "B") : x > y ? "A" : "B");
  if (stufe !== "leicht") {
    felder.push({ key: "entKost", label: "Kostenvergleich: Welche Maschine?", art: "wahl", optionen: ["A", "B"], richtig: besser(a.kosten, b.kosten, true) });
    felder.push({ key: "entGew", label: "Gewinnvergleich: Welche Maschine?", art: "wahl", optionen: ["A", "B"], richtig: besser(a.gewinn, b.gewinn, false) });
  }
  if (stufe === "schwer") {
    felder.push({ key: "entRent", label: "Rentabilität: Welche Maschine?", art: "wahl", optionen: ["A", "B"], richtig: besser(a.rent, b.rent, false) });
    felder.push({ key: "entAmort", label: "Amortisation: Welche Maschine?", art: "wahl", optionen: ["A", "B"], richtig: besser(a.amort, b.amort, true) });
  }

  const weg = (m) => `<h4>${m.name}</h4><ol class="rechenweg">
<li><b>Kalk. Abschreibung</b> = (AW − RW) ÷ ND = (${fmt(m.aw)} − ${fmt(m.rw)}) ÷ ${m.nd} = <b>${eur(m.afa)}</b></li>
<li><b>Ø gebundenes Kapital</b> = (AW + RW) ÷ 2 = (${fmt(m.aw)} + ${fmt(m.rw)}) ÷ 2 = <b>${eur(m.kapital)}</b></li>
<li><b>Kalk. Zinsen</b> = Ø Kapital × Zinssatz = ${fmt(m.kapital)} × ${m.zins} % = <b>${eur(m.zinsen)}</b></li>
${stufe === "leicht" ? "" : `<li><b>Gesamtkosten</b> = AfA + laufende Kosten + kalk. Zinsen = ${fmt(m.afa)} + ${fmt(m.lfd)} + ${fmt(m.zinsen)} = <b>${eur(m.kosten)}</b> (pro Stück: ${fmt(m.kosten)} ÷ ${fmt(m.menge)} = ${eur(m.kostenStk, 2)})</li>
<li><b>Erlös</b> = ${fmt(m.menge)} × ${fmt(m.preis, 2)} = ${eur(m.erloes)}; <b>Gewinn</b> = Erlös − Kosten = ${fmt(m.erloes)} − ${fmt(m.kosten)} = <b>${eur(m.gewinn)}</b></li>`}
${stufe !== "schwer" ? "" : `<li><b>Rentabilität</b> = (Gewinn + Zinsen) × 100 ÷ Ø Kapital = (${fmt(m.gewinn)} + ${fmt(m.zinsen)}) × 100 ÷ ${fmt(m.kapital)} = <b>${fmt(m.rent, 2)} %</b></li>
<li><b>Amortisation</b> = (AW − RW) ÷ (Gewinn + AfA) = ${fmt(m.aw - m.rw)} ÷ (${fmt(m.gewinn)} + ${fmt(m.afa)}) = <b>${fmt(m.amort, 2)} Jahre</b></li>`}
</ol>`;

  let fazit = "";
  if (stufe !== "leicht") {
    fazit = `<p class="fazit"><b>Entscheidung:</b> Kostenvergleich → ${besser(a.kosten, b.kosten, true)} (geringere Kosten), Gewinnvergleich → ${besser(a.gewinn, b.gewinn, false)} (höherer Gewinn)${stufe === "schwer" ? `, Rentabilität → ${besser(a.rent, b.rent, false)} (höhere Verzinsung), Amortisation → ${besser(a.amort, b.amort, true)} (kürzere Dauer)` : ""}.</p>`;
  }
  return {
    titel: stufe === "leicht" ? "Rechengrößen der Investitionsrechnung" : stufe === "mittel" ? "Kosten- und Gewinnvergleich" : "Alle 4 Verfahren der Investitionsrechnung",
    thema: "investition", quelle: "Formeln: Buch S. 78–79",
    angabe: `<p>Ein Unternehmen vergleicht zwei Maschinen. Berechne die gesuchten Werte (ganze Euro, wo nicht anders angegeben).</p>${tabelle}`,
    felder, loesung: weg(a) + weg(b) + fazit
  };
}

// ---------- 2) Unterversicherung ----------
export function unterversicherung(seed, stufe = "mittel") {
  const r = zufall(seed);
  const art = stufe === "schwer" ? r.pick(["unter", "unter", "voll", "ueber"]) : "unter";
  const [zaehler, nenner] = r.pick([[1, 2], [3, 4], [2, 5], [3, 5], [4, 5], [1, 4]]);
  const wert = r.int(2, 12) * 10000 * nenner;
  let vs = art === "unter" ? (wert * zaehler) / nenner : art === "voll" ? wert : wert * r.pick([1.5, 2]);
  const schaden = r.int(1, nenner * 5) * (wert / (nenner * 5));
  const ersatz = art === "unter" ? (schaden * vs) / wert : Math.min(schaden, wert);
  const objekt = r.pick(["Ein Einfamilienhaus", "Eine Wohnung mit Einrichtung", "Eine Lagerhalle", "Ein Geschäftslokal"]);
  const felder = [];
  if (stufe === "schwer") felder.push({ key: "art", label: "Welche Versicherungsart liegt vor?", art: "wahl", optionen: ["Unterversicherung", "Vollversicherung", "Überversicherung"], richtig: art === "unter" ? "Unterversicherung" : art === "voll" ? "Vollversicherung" : "Überversicherung" });
  felder.push({ key: "ersatz", label: "Entschädigung der Versicherung", richtig: ersatz, einheit: "€", toleranz: 0.5 });
  const loesung = art === "unter"
    ? `<p><b>Unterversicherung</b>, weil die Versicherungssumme (${eur(vs)}) kleiner ist als der Versicherungswert (${eur(wert)}).</p>
<ol class="rechenweg"><li>Entschädigung = Schaden × Versicherungssumme ÷ Versicherungswert</li>
<li>= ${fmt(schaden)} × ${fmt(vs)} ÷ ${fmt(wert)} = <b>${eur(ersatz)}</b></li></ol>
<p>Versichert sind nur ${fmt((vs / wert) * 100)} % des Werts → ersetzt werden nur ${fmt((vs / wert) * 100)} % des Schadens.</p>`
    : art === "voll"
      ? `<p><b>Vollversicherung</b>: Versicherungssumme = Versicherungswert. Der Schaden wird voll ersetzt: <b>${eur(ersatz)}</b>.</p>`
      : `<p><b>Überversicherung</b>: Versicherungssumme (${eur(vs)}) > Wert (${eur(wert)}). Die höhere Prämie bringt nichts: Ersetzt wird der Schaden (${eur(schaden)}), höchstens aber der tatsächliche Wert → <b>${eur(ersatz)}</b>.</p>`;
  return {
    titel: stufe === "schwer" ? "Unter-, Voll- oder Überversicherung?" : "Unterversicherung berechnen",
    thema: "versicherung", quelle: "Unterricht + Buch S. 62",
    angabe: `<p>${objekt} hat einen Versicherungswert von <b>${eur(wert)}</b>. Die Versicherungssumme beträgt <b>${eur(vs)}</b>. Durch einen Brand entsteht ein Schaden von <b>${eur(schaden)}</b>.</p>`,
    felder, loesung
  };
}

// ---------- 3) Scoring ----------
export function scoring(seed, stufe = "mittel") {
  const r = zufall(seed);
  const szenario = r.pick([
    { frage: "Welches Handy soll gekauft werden?", alt: ["Handy X", "Handy Y", "Handy Z"], krit: ["Preis", "Akku", "Kamera", "Speicher"] },
    { frage: "Welcher Lieferant soll beauftragt werden?", alt: ["Lieferant Nord", "Lieferant Süd", "Lieferant West"], krit: ["Preis", "Qualität", "Lieferzeit", "Service"] },
    { frage: "Welche Kaffeemaschine kauft das Café?", alt: ["Modell Alpha", "Modell Beta", "Modell Gamma"], krit: ["Anschaffungspreis", "Leistung", "Kundenservice", "Design"] }
  ]);
  const anzKrit = stufe === "leicht" ? 3 : 4;
  const anzAlt = stufe === "schwer" ? 3 : 2;
  const gewSets = anzKrit === 3 ? [[50, 30, 20], [60, 30, 10], [40, 40, 20], [70, 20, 10]] : [[40, 30, 20, 10], [30, 30, 20, 20], [50, 20, 20, 10], [35, 25, 25, 15]];
  const gew = r.pick(gewSets);
  const krit = szenario.krit.slice(0, anzKrit);
  const alt = szenario.alt.slice(0, anzAlt);
  let noten, summen;
  do {
    noten = alt.map(() => krit.map(() => r.int(1, 5)));
    summen = noten.map((n) => runde(n.reduce((s, note, i) => s + (note * gew[i]) / 100, 0), 2));
  } while (new Set(summen).size !== summen.length);
  const bester = alt[summen.indexOf(Math.min(...summen))];
  const kopf = `<tr><th>Kriterium</th><th>Gewichtung</th>${alt.map((a) => `<th>${a}<br><small>Note</small></th>`).join("")}</tr>`;
  const zeilen = krit.map((k, i) => `<tr><th>${k}</th><td>${gew[i]} %</td>${alt.map((_, j) => `<td>${noten[j][i]}</td>`).join("")}</tr>`).join("");
  const felder = alt.map((a, j) => ({ key: `s${j}`, label: `Gewichtete Summe ${a}`, richtig: summen[j], einheit: "", toleranz: 0.001 }));
  felder.push({ key: "sieger", label: "Welche Alternative gewinnt?", art: "wahl", optionen: alt, richtig: bester });
  const loesung = alt.map((a, j) => `<p><b>${a}:</b> ${krit.map((_, i) => `${noten[j][i]} × ${fmt(gew[i] / 100, 2)}`).join(" + ")} = <b>${fmt(summen[j], 2)}</b></p>`).join("")
    + `<p class="fazit">Im Schulnotensystem gewinnt die <b>niedrigste</b> Summe → <b>${bester}</b>.</p>`;
  return {
    titel: "Scoring-Methode (Schulnotensystem)", thema: "investition", quelle: "Unterricht 10.12. + Buch S. 254",
    angabe: `<p>${szenario.frage} Bewertet wird mit Schulnoten (1 = sehr gut, 5 = nicht genügend).</p><table class="vergleich"><thead>${kopf}</thead><tbody>${zeilen}</tbody></table><p class="klein">Rechne Note × Gewichtung (z. B. 30 % = 0,3) und addiere. Gib die Summen mit bis zu 2 Kommastellen an.</p>`,
    felder, loesung
  };
}

// ---------- 4) Finanzbedarf + Haushaltsplan ----------
export function haushaltsplan(seed, stufe = "mittel") {
  const r = zufall(seed);
  const preis = r.int(15, 40) * 10000;
  const rabatt = r.pick([0, 5, 10]);
  const eigen = r.int(2, 8) * 10000;
  const bedarf = preis - (preis * rabatt) / 100 - eigen;
  const einnahmen = r.int(30, 55) * 100;
  let frei, ausgabenListe;
  do {
    ausgabenListe = [["Miete", r.int(6, 10) * 100], ["Strom/Heizung", r.int(8, 18) * 10], ["Lebensmittel", r.int(35, 60) * 10], ["Handy/Internet", r.int(4, 9) * 10], ["Auto/Öffis", r.int(10, 30) * 10], ["Sonstiges", r.int(10, 40) * 10]];
    frei = einnahmen - ausgabenListe.reduce((s, [, b]) => s + b, 0);
  } while (frei < 600 || frei % 3 !== 0);
  const ausgaben = einnahmen - frei;
  const reserve = frei / 3;
  const rate = frei - reserve;
  const felder = [{ key: "bedarf", label: "Finanzierungsbedarf", richtig: bedarf, einheit: "€", toleranz: 0.5 }];
  if (stufe !== "leicht") {
    felder.push({ key: "frei", label: "frei verfügbares Einkommen pro Monat", richtig: frei, einheit: "€", toleranz: 0.5 });
    felder.push({ key: "rate", label: "maximale monatliche Kreditrate", richtig: rate, einheit: "€", toleranz: 0.5 });
  }
  return {
    titel: stufe === "leicht" ? "Finanzierungsbedarf ermitteln" : "Finanzierungsbedarf + Haushaltsplan",
    thema: "kredit", quelle: "Schritte 1 und 2 aus dem Unterricht, Rechenschema Buch S. 26",
    angabe: `<p>Familie Berger möchte eine Wohnung um <b>${eur(preis)}</b> kaufen${rabatt ? ` und kann <b>${rabatt} % Rabatt</b> ausverhandeln` : ""}. Sie hat <b>${eur(eigen)}</b> Eigenmittel.</p>
${stufe === "leicht" ? "" : `<p>Monatliche Einnahmen: <b>${eur(einnahmen)}</b>. Monatliche Ausgaben: ${ausgabenListe.map(([n, b]) => `${n} ${eur(b)}`).join(", ")}.</p><p class="klein">Sicherheitsreserve: 1/3 des frei verfügbaren Einkommens (laut Buch).</p>`}`,
    felder,
    loesung: `<ol class="rechenweg"><li>Kaufpreis ${rabatt ? `abzüglich ${rabatt} % Rabatt: ${fmt(preis)} − ${fmt((preis * rabatt) / 100)} = ${eur(preis - (preis * rabatt) / 100)}` : `= ${eur(preis)}`}</li>
<li>− Eigenmittel ${eur(eigen)} = <b>Finanzierungsbedarf ${eur(bedarf)}</b></li>
${stufe === "leicht" ? "" : `<li>Ausgaben gesamt: ${ausgabenListe.map(([, b]) => fmt(b)).join(" + ")} = ${eur(ausgaben)}</li>
<li>Einnahmen − Ausgaben = ${fmt(einnahmen)} − ${fmt(ausgaben)} = <b>${eur(frei)} frei verfügbar</b></li>
<li>− Sicherheitsreserve (1/3): ${fmt(frei)} ÷ 3 = ${eur(reserve)}</li>
<li>= <b>maximale Kreditrate ${eur(rate)}</b> pro Monat</li>`}</ol>`
  };
}

export function planung(seed, stufe = "mittel") {
  const z = zufall(seed);
  const [gut, preis, jahre] = z.pick([["Computer",900,4],["Software",500,5],["Beleuchtung",2400,8],
    ["Registrierkassa",1200,8],["Nähmaschine",500,8],["Einrichtung",9500,10],["Klimagerät",800,5],["Adaptierung Geschäftslokal",30000,25],["Boden im Verkaufsraum",3600,10],["Drucker/Kopierer/Scanner",450,4]]);
  const schwer = stufe === "schwer";
  const inflation = schwer ? z.pick([2,4,5]) : 3;
  const wert = schwer ? preis + 100*z.int(1,8) : preis;
  const start = z.int(2027,2030);
  const hj = z.int(1,2);
  const ersatz = wert * (1+inflation/100)**jahre;
  const felder = [{key:"wert",label:"Wiederbeschaffungswert",einheit:"€",richtig: Number(ersatz.toFixed(2)),toleranz:0.004}];
  if (stufe !== "leicht") felder.push({key:"jahr",label:"Jahr des Ersatzkaufs",richtig:start+jahre,toleranz:0});
  if (schwer) felder.push({key:"afa",label:"Lineare Abschreibung pro vollem Jahr",einheit:"€",richtig:wert/jahre,toleranz:0.004});
  return {titel:"Investitionsplan · "+gut, thema:"investition", quelle:"Eigene Übung nach Arbeitsblatt 8 und Buch S. 88",
    angabe:`<p>${gut} · Kauf im ${hj}. Halbjahr ${start} für <b>${eur(wert)}</b>. Nutzungsdauer ${jahre} Jahre, Inflation ${inflation} % jährlich. Plane den Ersatz nach der Nutzungsdauer im gleichen Halbjahr. Runde erst das Ergebnis auf Cent.</p>${schwer ? "<p>Rechne ohne Restwert.</p>" : ""}`,
    felder, loesung:`<p>Jedes Jahr steigt der Preis um ${inflation} %. Der Faktor ${fmt(1+inflation/100,2)} wirkt daher ${jahre}-mal.</p>
    <p>Wiederbeschaffungswert = Anschaffungswert × (1 + Inflation / 100)ⁿ<br>${eur(wert)} × ${fmt(1+inflation/100,2)}<sup>${jahre}</sup> = <b>${eur(ersatz,2)}</b></p>
    <p>Ersatz im ${hj}. Halbjahr ${start} + ${jahre} Jahre → ${hj}. Halbjahr ${start+jahre}.</p>
    ${schwer ? `<p>Jahresabschreibung = ursprünglicher Anschaffungswert ÷ Nutzungsdauer = ${eur(wert)} ÷ ${jahre} = ${eur(wert/jahre,2)}. Die Inflation betrifft den späteren Kauf.</p>` : ""}`};
}

export const rechenTypen = [
  { id: "planung", titel: "Investitionsplan", beschreibung: "Eine Zeile mit Inflation und Wiederbeschaffung", thema: "investition", gen: planung },
  { id: "investition", titel: "Investitionsrechnung", beschreibung: "AfA, Ø Kapital, Zinsen, Kosten, Gewinn, Rentabilität, Amortisation", thema: "investition", gen: investition },
  { id: "scoring", titel: "Scoring-Methode", beschreibung: "Gewichtete Noten berechnen und die beste Alternative finden", thema: "investition", gen: scoring },
  { id: "unterversicherung", titel: "Unterversicherung", beschreibung: "Entschädigung berechnen; schwer: Unter-, Voll- oder Überversicherung", thema: "versicherung", gen: unterversicherung },
  { id: "haushaltsplan", titel: "Finanzbedarf & Haushaltsplan", beschreibung: "Kreditschritte 1 und 2: Bedarf und maximale Kreditrate", thema: "kredit", gen: haushaltsplan }
];

// Prüft eine Eingabe gegen ein Feld. Akzeptiert "1.234,56", "1234,56" und "1234.56".
export function pruefeFeld(feld, eingabe) {
  if (feld.art === "wahl") return String(eingabe) === String(feld.richtig);
  const zahl = leseZahl(eingabe);
  if (zahl === null) return false;
  return Math.abs(zahl - feld.richtig) <= (feld.toleranz ?? 0.5);
}

export function leseZahl(text) {
  if (text === undefined || text === null) return null;
  // Leerzeichen, €, %, Einheiten wie „Jahre“/„Stk.“ entfernen
  let t = String(text).trim().replace(/\s|€|%/g, "").replace(/(jahre?|j|stk|stück|euro|eur)\.?$/i, "");
  if (!t) return null;
  if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, "");
  const z = Number(t);
  return Number.isFinite(z) ? z : null;
}
