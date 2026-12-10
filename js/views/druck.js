// Druckversion der Probe-SA (Gruppe A/B) im Format einer Schularbeit.
// Gedruckt bzw. als PDF gespeichert wird über die Druckfunktion des Browsers (window.print()).
import { frageById, probeSA } from "../data/quiz.js";
import { rechenTypen, zufall } from "../rechnen.js";
import { esc, NOTEN, icon } from "../ui.js";

const SA_MINUTEN = 50;
const BUCHST = "ABCDEFGHIJKLMNOP";

// Aufgaben einer Gruppe – gleiche Reihenfolge und gleiche Zahlen wie in der Online-Probe-SA
function aufgaben(g) {
  const p = probeSA[g];
  return [
    ...p.fragen.map((id) => ({ art: "frage", f: frageById[id] })),
    ...p.rechnen.map((r) => ({ art: "rechnen", r: rechenTypen.find((t) => t.id === r.typ).gen(r.seed, r.stufe) }))
  ];
}
const punkte = (a) => (a.art === "frage" ? a.f.punkte : a.r.felder.length);

// Feste Mischung je Frage (sonst stünde bei „Reihenfolge“ schon die Lösung auf dem Blatt)
function gemischt(liste, id) {
  let seed = 7;
  for (const z of id) seed = (seed * 31 + z.charCodeAt(0)) >>> 0;
  const r = zufall(seed);
  const neu = [...liste];
  for (let i = neu.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [neu[i], neu[j]] = [neu[j], neu[i]]; }
  // Bei Reihenfolge-Aufgaben nie die richtige Reihenfolge drucken
  if (neu.every((x, i) => x === liste[i]) && neu.length > 1) neu.push(neu.shift());
  return neu;
}

const linien = (n) => `<div class="d-linien">${'<div class="d-linie"></div>'.repeat(n)}</div>`;
const kaestchen = (text) => `<li><span class="d-box"></span>${esc(text)}</li>`;

function frageDruck(f) {
  switch (f.typ) {
    case "mc": return `<p class="d-hinweis">Kreuze die richtige Antwort an.</p><ul class="d-optionen">${f.optionen.map(kaestchen).join("")}</ul>`;
    case "multi": return `<p class="d-hinweis">Kreuze alle richtigen Antworten an.</p><ul class="d-optionen">${f.optionen.map(kaestchen).join("")}</ul>`;
    case "tf": return `<ul class="d-optionen d-neben">${kaestchen("richtig")}${kaestchen("falsch")}</ul>`;
    case "match": {
      const rechts = gemischt([...new Set(f.paare.map((p) => p[1]))], f.id);
      return `<p class="d-hinweis">Schreibe den passenden Buchstaben in das Kästchen${rechts.length < f.paare.length ? " (Buchstaben können mehrfach vorkommen)" : ""}.</p>
<div class="d-zuordnen"><ol>${f.paare.map(([l]) => `<li><span class="d-feld"></span>${esc(l)}</li>`).join("")}</ol>
<ul class="d-auswahl">${rechts.map((r, i) => `<li><b>${BUCHST[i]}</b> ${esc(r)}</li>`).join("")}</ul></div>`;
    }
    case "order": return `<p class="d-hinweis">Nummeriere in der richtigen Reihenfolge (1 = zuerst).</p><ul class="d-optionen">${gemischt(f.elemente, f.id).map((e) => `<li><span class="d-feld"></span>${esc(e)}</li>`).join("")}</ul>`;
    case "gap": return `<p class="d-luecke">${esc(f.text).replace(/\{\d+\}/g, '<span class="d-strich"></span>')}</p>`;
    case "short": return linien(1);
    case "zahl": return `${linien(3)}<p class="d-ergebnis">Ergebnis: <span class="d-strich lang"></span> ${esc(f.einheit || "")}</p>`;
    case "open": return linien(Math.max(5, f.punkte * 2));
    default: return linien(3);
  }
}

function rechnenDruck(r) {
  return `<div class="d-angabe">${r.angabe}</div><p class="d-hinweis">Rechenweg:</p>${linien(8)}
<table class="d-felder">${r.felder.map((x) => `<tr><td>${esc(x.label)}</td><td>${x.art === "wahl" ? x.optionen.map((o) => `<span class="d-box"></span> ${esc(o)}`).join("&nbsp;&nbsp;&nbsp;") : `<span class="d-strich lang"></span> ${esc(x.einheit || "")}`}</td></tr>`).join("")}</table>`;
}

// ---------- Lösungen ----------
function loesungFrage(f) {
  const opt = (i) => esc(f.optionen[i]);
  switch (f.typ) {
    case "mc": return opt(f.richtig);
    case "multi": return f.richtig.map(opt).join(" · ");
    case "tf": return f.richtig ? "richtig" : "falsch";
    case "match": {
      const rechts = gemischt([...new Set(f.paare.map((p) => p[1]))], f.id);
      return f.paare.map(([l, r], i) => `${i + 1}. ${esc(l)} → <b>${BUCHST[rechts.indexOf(r)]}</b> (${esc(r)})`).join("<br>");
    }
    case "order": return f.elemente.map((e, i) => `${i + 1}. ${esc(e)}`).join("<br>");
    case "gap": return f.luecken.map((l, i) => `Lücke ${i + 1}: ${esc(l[0])}`).join(" · ");
    case "short": return esc(f.loesung);
    case "zahl": return `${esc(String(f.richtig).replace(".", ","))} ${esc(f.einheit || "")}`;
    case "open": return `${esc(f.musterloesung)}<br><small>Bewertung: ${f.kriterien.map(esc).join("; ")}</small>`;
    default: return "";
  }
}

function notenTabelle(max) {
  // Mindestpunkte je Note (auf halbe Punkte aufgerundet)
  const ab = (p) => Math.ceil(((p * max) / 100) * 2) / 2;
  const z = (n) => String(n).replace(".", ",");
  return `<table class="d-noten"><tr><th>Note</th>${NOTEN.map((n) => `<td>${n.text}</td>`).join("")}</tr>
<tr><th>Punkte</th>${NOTEN.map((n, i) => `<td>${i === 0 ? `${z(ab(n.ab))}–${max}` : `${z(ab(n.ab))}–${z(ab(NOTEN[i - 1].ab) - 0.5)}`}</td>`).join("")}</tr></table>
<p class="d-klein">Notenschlüssel = Richtwert dieser Lernseite (89 / 76 / 63 / 50 %), nicht der offizielle eurer Lehrkraft.</p>`;
}

export function druckHTML(g, mitLoesung) {
  const liste = aufgaben(g);
  const max = liste.reduce((s, a) => s + punkte(a), 0);
  const kopf = `<header class="d-kopf"><div><b>BWP – Schularbeit</b><br>Probe-Schularbeit · Gruppe ${g}</div>
<div class="d-kopf-rechts">Arbeitszeit: ${SA_MINUTEN} Minuten<br>Punkte: ______ / ${max}</div></header>
<table class="d-daten"><tr><td>Name: <span class="d-strich lang"></span></td><td>Klasse: <span class="d-strich"></span></td><td>Datum: <span class="d-strich"></span></td><td>Note: <span class="d-strich kurz"></span></td></tr></table>
<p class="d-klein">Übungs-SA der Lernplattform – Themen: Banken, Bankgeschäfte, Kredit, Macht der Banken, Risiko, Versicherungen, Investition. Rechenwege bei Rechenaufgaben angeben.</p>`;
  const blatt = liste.map((a, i) => `<section class="d-aufgabe"><h3><span>${i + 1}.</span> ${a.art === "frage" ? esc(a.f.frage) : esc(a.r.titel)}<em>${punkte(a)} P.</em></h3>
${a.art === "frage" ? frageDruck(a.f) : rechnenDruck(a.r)}</section>`).join("");
  const loesung = mitLoesung ? `<section class="d-loesung"><h2>Lösungen – Probe-SA Gruppe ${g}</h2><ol>${liste.map((a) => `<li><b>${a.art === "frage" ? esc(a.f.frage) : esc(a.r.titel)}</b> <small>(${punkte(a)} P.)</small><div>${a.art === "frage" ? loesungFrage(a.f) : a.r.loesung}</div></li>`).join("")}</ol></section>` : "";
  return `<article class="druckblatt">${kopf}${blatt}<footer class="d-ende">Viel Erfolg!</footer>${notenTabelle(max)}${loesung}</article>`;
}

export function druckseite(main, g = "A") {
  g = g === "B" ? "B" : "A";
  const zeichnen = (mit) => {
    main.innerHTML = `<div class="nicht-drucken druck-leiste karte"><a href="#/pruefung" class="klein zurueck-link">← Zur Prüfung</a>
<h1 style="margin:.3rem 0">Probe-SA Gruppe ${g} drucken</h1>
<p>Drucke die SA aus oder speichere sie als PDF (im Druckfenster „Als PDF speichern“ wählen). Am Handy: Teilen → Drucken.</p>
<label class="zeile"><input type="checkbox" id="mit-loesung" ${mit ? "checked" : ""}> Lösungsblatt am Ende mitdrucken</label>
<div class="zeile" style="margin-top:.6rem"><button class="btn" id="drucken" type="button">${icon("pruefung", 18)} Drucken / als PDF speichern</button>
<a class="btn sekundaer" href="#/pruefung/druck/${g === "A" ? "B" : "A"}">Zu Gruppe ${g === "A" ? "B" : "A"}</a></div></div>
${druckHTML(g, mit)}`;
    main.querySelector("#mit-loesung").onchange = (e) => zeichnen(e.target.checked);
    main.querySelector("#drucken").onclick = () => window.print();
  };
  zeichnen(false);
}
