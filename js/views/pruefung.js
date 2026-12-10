// Prüfungsmodus: Probe-SA Gruppe A / B (50 Minuten, feste Aufgaben) und frei einstellbarer Schnelltest.
// Lösungen gibt es erst nach dem Abgeben. Eine laufende Prüfung überlebt das Neuladen der Seite.
import { themen, themaById } from "../data/themen.js";
import { fragen, frageById, probeSA } from "../data/quiz.js";
import { rechenTypen, pruefeFeld } from "../rechnen.js";
import { zustand, laufendSetzen, pruefungSpeichern, frageErgebnis, rechenErgebnis, frageGewicht } from "../store.js";
import { icon, esc, balken, gewichtetZiehen, noteFuer, NOTEN, zahl, toast, prozentText } from "../ui.js";
import { frageHTML, frageAktivieren, antwortLesen, istBeantwortet, bewerten, loesungHTML, selbstHTML, TYP_NAMEN, reihenfolgenZuruecksetzen } from "../fragen-ui.js";
import { felderHTML, felderLesen, felderBewerten } from "./rechnen.js";
import { druckseite } from "./druck.js";

const SA_MINUTEN = 50;
let schnell = { themen: [], anzahl: 15, minuten: 20 };
let timer = null;

const genFuer = (typ) => rechenTypen.find((r) => r.id === typ).gen;
const rechenAufgabe = (it) => genFuer(it.typ)(it.seed, it.stufe);

function maxPunkte(it) {
  return it.art === "frage" ? frageById[it.id].punkte : rechenAufgabe(it).felder.length;
}
const themaVon = (it) => (it.art === "frage" ? frageById[it.id].thema : rechenTypen.find((r) => r.id === it.typ).thema);

// ---------- Startseite ----------
function startseite(main) {
  const l = zustand().laufend;
  const gruppeInfo = (g) => {
    const items = probeItems(g);
    const p = items.reduce((s, it) => s + maxPunkte(it), 0);
    return { anzahl: items.length, punkte: p };
  };
  const A = gruppeInfo("A"), B = gruppeInfo("B");
  const bisher = zustand().pruefungen.slice(-5).reverse();
  main.innerHTML = `<header class="kopf"><div><span class="ueberzeile">Prüfung</span><h1>Prüfungsmodus</h1>
<p>Wie in der echten Schularbeit: Zeit läuft, keine Lösungen zwischendurch. Am Ende bekommst du Punkte, eine Note (Richtwert) und siehst alle Lösungen.</p></div></header>
${l ? `<div class="hinweis-box" style="margin-bottom:1rem">${icon("uhr")}<span>Du hast eine Prüfung begonnen, aber noch nicht abgegeben. <button class="btn" id="fortsetzen" type="button" style="margin-left:.5rem">Fortsetzen</button> <button class="btn geist" id="verwerfen" type="button">Verwerfen</button></span></div>` : ""}
<div class="pruef-wahl">
  ${["A", "B"].map((g) => { const x = g === "A" ? A : B; return `<div class="karte"><span class="ueberzeile">Probe-SA</span><h2 style="margin:0">Gruppe ${g}</h2>
  <ul><li>${SA_MINUTEN} Minuten – wie am 21.12.</li><li>${x.anzahl} Aufgaben aus allen 8 Themen, ${x.punkte} Punkte</li><li>vor allem Theorie und Fallbeispiele, ca. 10–15 % Rechnen</li><li>für alle gleich – vergleicht eure Ergebnisse</li></ul>
  <button class="btn gross" data-gruppe="${g}" type="button">Gruppe ${g} starten</button>
  <a class="btn sekundaer" href="#/pruefung/druck/${g}">${icon("pruefung", 18)} Drucken / PDF</a></div>`; }).join("")}
  <div class="karte"><span class="ueberzeile">Kurz & flexibel</span><h2 style="margin:0">Schnelltest</h2>
  <div><span class="feld-label">Themen (keine Auswahl = alle)</span><div class="chips" id="st-themen">${themen.map((t) => `<button type="button" class="chip" data-t="${t.id}" aria-pressed="${schnell.themen.includes(t.id)}">${t.nr}. ${t.titel.split(" ")[0]}</button>`).join("")}</div></div>
  <div class="zeile"><label style="flex:1"><span class="feld-label">Fragen</span><select id="st-anzahl">${[10, 15, 20, 30].map((n) => `<option ${n === schnell.anzahl ? "selected" : ""}>${n}</option>`).join("")}</select></label>
  <label style="flex:1"><span class="feld-label">Zeit</span><select id="st-zeit">${[[10, "10 Min."], [20, "20 Min."], [30, "30 Min."], [0, "ohne Zeit"]].map(([v, t]) => `<option value="${v}" ${v === schnell.minuten ? "selected" : ""}>${t}</option>`).join("")}</select></label></div>
  <button class="btn gross sekundaer" id="st-los" type="button">Schnelltest starten</button></div>
</div>
<div class="karte" style="margin-top:1rem"><h3>Notenschlüssel <small>(Richtwert, nicht der offizielle eurer Lehrkraft)</small></h3>
<div class="zeile">${NOTEN.map((n) => `<span class="status-pill">${n.text}: ${n.ab ? `ab ${n.ab} %` : "unter 50 %"}</span>`).join("")}</div></div>
${bisher.length ? `<div class="karte"><h3>Deine letzten Prüfungen</h3><div class="stapel">${bisher.map((p) => `<div class="zeile zwischen"><span>${esc(p.titel)} <small>· ${new Date(p.datum).toLocaleDateString("de-AT")}</small></span><b>${prozentText(p.prozent)} · ${noteFuer(p.prozent).text}</b></div>`).join("")}</div></div>` : ""}`;

  main.querySelectorAll("[data-gruppe]").forEach((b) => (b.onclick = () => starten(main, { art: b.dataset.gruppe, titel: `Probe-SA Gruppe ${b.dataset.gruppe}`, items: probeItems(b.dataset.gruppe), dauer: SA_MINUTEN })));
  main.querySelector("#st-themen").onclick = (e) => {
    const b = e.target.closest("[data-t]");
    if (!b) return;
    const t = b.dataset.t;
    schnell.themen = schnell.themen.includes(t) ? schnell.themen.filter((x) => x !== t) : [...schnell.themen, t];
    b.setAttribute("aria-pressed", schnell.themen.includes(t));
  };
  main.querySelector("#st-anzahl").onchange = (e) => (schnell.anzahl = Number(e.target.value));
  main.querySelector("#st-zeit").onchange = (e) => (schnell.minuten = Number(e.target.value));
  main.querySelector("#st-los").onclick = () => {
    const pool = fragen.filter((f) => !schnell.themen.length || schnell.themen.includes(f.thema));
    const liste = gewichtetZiehen(pool, schnell.anzahl, (f) => frageGewicht(f.id));
    starten(main, { art: "schnell", titel: "Schnelltest", items: liste.map((f) => ({ art: "frage", id: f.id })), dauer: schnell.minuten });
  };
  if (l) {
    main.querySelector("#fortsetzen").onclick = () => pruefen(main);
    main.querySelector("#verwerfen").onclick = () => { if (confirm("Laufende Prüfung wirklich verwerfen?")) { laufendSetzen(null); startseite(main); } };
  }
}

function probeItems(g) {
  const p = probeSA[g];
  return [...p.fragen.map((id) => ({ art: "frage", id })), ...p.rechnen.map((r) => ({ art: "rechnen", ...r }))];
}

function starten(main, p) {
  if (zustand().laufend && !confirm("Eine andere Prüfung läuft noch. Neu starten und die alte verwerfen?")) return;
  reihenfolgenZuruecksetzen();
  laufendSetzen({ ...p, start: Date.now(), antworten: {}, markiert: [], pos: 0 });
  pruefen(main);
}

// ---------- Prüfung schreiben ----------
function pruefen(main) {
  const p = zustand().laufend;
  if (!p) return startseite(main);
  const ende = p.dauer ? p.start + p.dauer * 60000 : null;
  const gesamtPunkte = p.items.reduce((s, it) => s + maxPunkte(it), 0);

  function speichernAktuell() {
    const it = p.items[p.pos];
    const box = main.querySelector("#aufgabe-box");
    if (!box) return;
    p.antworten[p.pos] = it.art === "frage" ? antwortLesen(frageById[it.id], box) : { werte: felderLesen(box) };
    laufendSetzen(p);
  }
  const beantwortet = (i) => {
    const it = p.items[i], a = p.antworten[i];
    if (!a) return false;
    return it.art === "frage" ? istBeantwortet(frageById[it.id], a) : Object.values(a.werte || {}).some((v) => String(v).trim());
  };

  function zeigen() {
    const it = p.items[p.pos];
    const a = p.antworten[p.pos];
    let inhalt;
    if (it.art === "frage") {
      const f = frageById[it.id];
      inhalt = `<div class="zeile zwischen" style="margin-bottom:.6rem"><span class="typ-tag">${TYP_NAMEN[f.typ]}</span><b>${f.punkte} P.</b></div>${frageHTML(f, a)}`;
    } else {
      const r = rechenAufgabe(it);
      inhalt = `<div class="zeile zwischen" style="margin-bottom:.6rem"><span class="typ-tag">Rechenaufgabe · ${esc(r.titel)}</span><b>${r.felder.length} P.</b></div><div class="tabelle-scroll">${r.angabe}</div>${felderHTML(r, a?.werte, false, "p-")}`;
    }
    main.innerHTML = `<div class="pruef-leiste"><div><b>${esc(p.titel)}</b><br><small>Aufgabe ${p.pos + 1} von ${p.items.length} · ${gesamtPunkte} P. gesamt</small></div>
${ende ? `<span class="timer" id="timer" role="timer">${icon("uhr", 18)}<span></span></span>` : ""}
<button class="btn" id="abgeben" type="button">Abgeben</button></div>
<div class="karte" style="margin-bottom:1rem"><div class="aufgaben-raster" aria-label="Aufgabenübersicht">${p.items.map((_, i) => `<button type="button" data-i="${i}" class="${beantwortet(i) ? "beantwortet" : ""} ${i === p.pos ? "aktuell" : ""} ${p.markiert.includes(i) ? "markiert" : ""}" aria-label="Aufgabe ${i + 1}${beantwortet(i) ? ", beantwortet" : ""}${p.markiert.includes(i) ? ", markiert" : ""}">${i + 1}</button>`).join("")}</div>
<p class="klein" style="margin:.6rem 0 0">Blau = beantwortet · gelber Rand = zum Nachschauen markiert</p></div>
<div class="karte" id="aufgabe-box" style="max-width:820px">${inhalt}
<div class="aktionen" style="justify-content:space-between"><button class="btn geist" id="markieren" type="button">${icon("fahne", 18)} ${p.markiert.includes(p.pos) ? "Markierung entfernen" : "Markieren"}</button>
<div class="zeile"><button class="btn sekundaer" id="zurueck" type="button" ${p.pos === 0 ? "disabled" : ""}>${icon("pfeilL", 18)} Zurück</button>
<button class="btn" id="weiter" type="button">${p.pos + 1 < p.items.length ? `Weiter ${icon("pfeilR", 18)}` : "Zur Abgabe"}</button></div></div></div>`;

    const box = main.querySelector("#aufgabe-box");
    frageAktivieren(box, () => { speichernAktuell(); main.querySelector(`.aufgaben-raster [data-i="${p.pos}"]`)?.classList.toggle("beantwortet", beantwortet(p.pos)); });
    const gehe = (i) => { speichernAktuell(); p.pos = i; laufendSetzen(p); zeigen(); window.scrollTo(0, 0); };
    main.querySelector(".aufgaben-raster").onclick = (e) => { const b = e.target.closest("[data-i]"); if (b) gehe(Number(b.dataset.i)); };
    main.querySelector("#zurueck").onclick = () => gehe(p.pos - 1);
    main.querySelector("#weiter").onclick = () => (p.pos + 1 < p.items.length ? gehe(p.pos + 1) : abgebenFragen());
    main.querySelector("#markieren").onclick = () => {
      speichernAktuell();
      p.markiert = p.markiert.includes(p.pos) ? p.markiert.filter((x) => x !== p.pos) : [...p.markiert, p.pos];
      laufendSetzen(p);
      zeigen();
    };
    main.querySelector("#abgeben").onclick = abgebenFragen;
    uhr();
  }

  function uhr() {
    if (!ende) return;
    const el = main.querySelector("#timer");
    const rest = Math.max(0, ende - Date.now());
    const m = Math.floor(rest / 60000), s = Math.floor(rest / 1000) % 60;
    if (el) { el.querySelector("span").textContent = `${m}:${String(s).padStart(2, "0")}`; el.classList.toggle("knapp", rest < 5 * 60000); }
    if (rest === 0) { clearInterval(timer); timer = null; speichernAktuell(); toast("Die Zeit ist um – deine Prüfung wird abgegeben."); auswerten(main); }
  }

  function abgebenFragen() {
    speichernAktuell();
    const offen = p.items.filter((_, i) => !beantwortet(i)).length;
    const text = offen ? `Du hast ${offen} ${offen === 1 ? "Aufgabe" : "Aufgaben"} noch nicht beantwortet. Trotzdem abgeben?` : "Prüfung jetzt abgeben?";
    if (confirm(text)) { clearInterval(timer); timer = null; auswerten(main); }
  }

  clearInterval(timer);
  timer = ende ? setInterval(uhr, 1000) : null;
  if (ende && Date.now() >= ende) { auswerten(main); return; }
  zeigen();
}

// ---------- Auswertung ----------
function auswerten(main) {
  const p = zustand().laufend;
  if (!p) return startseite(main);
  p.abgegeben = true;
  laufendSetzen(p);
  // Offene Fragen zuerst selbst bewerten lassen
  const offeneIdx = p.items.map((it, i) => i).filter((i) => p.items[i].art === "frage" && frageById[p.items[i].id].typ === "open");
  const fehlt = offeneIdx.filter((i) => typeof p.antworten[i]?.selbst !== "number");
  if (fehlt.length) return selbstBewerten(main, p, offeneIdx);
  ergebnis(main, p);
}

function selbstBewerten(main, p, offeneIdx) {
  main.innerHTML = `<header class="kopf"><div><span class="ueberzeile">${esc(p.titel)} · abgegeben</span><h1>Offene Fragen selbst bewerten</h1>
<p>Vergleiche deine Antwort ehrlich mit der Musterlösung. Danach siehst du dein Ergebnis.</p></div></header>
<div class="stapel">${offeneIdx.map((i) => {
    const f = frageById[p.items[i].id];
    const a = p.antworten[i] || { wahl: "" };
    return `<div class="karte" data-idx="${i}"><p class="frage-text">${i + 1}. ${esc(f.frage)} <small>(${f.punkte} P.)</small></p>
<span class="rm-label">Deine Antwort</span><p>${a.wahl ? esc(a.wahl) : "<em>keine Antwort</em>"}</p>${loesungHTML(f, a, { anteil: null, max: f.punkte })}${a.wahl ? selbstHTML(f, a.selbst) : '<p class="klein">Ohne Antwort gibt es 0 Punkte.</p>'}</div>`;
  }).join("")}
<div class="aktionen"><button class="btn gross" id="weiter" type="button">Ergebnis anzeigen</button></div></div>`;
  // Leere Antworten automatisch 0
  offeneIdx.forEach((i) => { if (!p.antworten[i]?.wahl) p.antworten[i] = { wahl: "", selbst: 0 }; });
  main.querySelectorAll(".selbst").forEach((s) => (s.onclick = (e) => {
    const b = e.target.closest("[data-selbst]");
    if (!b) return;
    const i = Number(s.closest("[data-idx]").dataset.idx);
    p.antworten[i] = { ...p.antworten[i], selbst: Number(b.dataset.selbst) };
    s.querySelectorAll("[data-selbst]").forEach((x) => { x.classList.toggle("aktiv", x === b); x.classList.toggle("sekundaer", x !== b); });
    laufendSetzen(p);
  }));
  main.querySelector("#weiter").onclick = () => {
    const fehlt = offeneIdx.filter((i) => typeof p.antworten[i]?.selbst !== "number");
    if (fehlt.length) { toast(`Bitte noch ${fehlt.length} ${fehlt.length === 1 ? "Antwort" : "Antworten"} bewerten.`); main.querySelector(`[data-idx="${fehlt[0]}"]`).scrollIntoView({ behavior: "smooth" }); return; }
    ergebnis(main, p);
  };
  window.scrollTo(0, 0);
}

function ergebnis(main, p) {
  // Punkte je Aufgabe berechnen
  const zeilen = p.items.map((it, i) => {
    const a = p.antworten[i] || {};
    if (it.art === "frage") {
      const f = frageById[it.id];
      const erg = bewerten(f, a);
      return { i, it, f, a, erg, thema: f.thema };
    }
    const r = rechenAufgabe(it);
    const richtig = r.felder.filter((f) => pruefeFeld(f, a.werte?.[f.key])).length;
    return { i, it, r, a, erg: { anteil: richtig / r.felder.length, erreicht: richtig, max: r.felder.length }, thema: themaVon(it) };
  });
  const erreicht = zeilen.reduce((s, z) => s + z.erg.erreicht, 0);
  const max = zeilen.reduce((s, z) => s + z.erg.max, 0);
  const prozent = max ? Math.round((erreicht / max) * 100 * 1e6) / 1e6 : 0; // Rundung gegen Kommafehler (z. B. 88,99999 statt 89)
  const note = noteFuer(prozent);

  // Nur einmal speichern (beim ersten Anzeigen)
  if (p.abgegeben && !p.gespeichert) {
    zeilen.forEach((z) => (z.it.art === "frage" ? frageErgebnis(z.f.id, z.erg.anteil) : rechenErgebnis(z.it.typ, z.erg.anteil >= 0.999)));
    const proThema = {};
    zeilen.forEach((z) => { const t = (proThema[z.thema] ||= { e: 0, m: 0 }); t.e += z.erg.erreicht; t.m += z.erg.max; });
    pruefungSpeichern({ titel: p.titel, art: p.art, erreicht, max, prozent, proThema });
  }

  const proThema = {};
  zeilen.forEach((z) => { const t = (proThema[z.thema] ||= { e: 0, m: 0 }); t.e += z.erg.erreicht; t.m += z.erg.max; });
  const schwach = Object.entries(proThema).filter(([, t]) => t.e / t.m < 0.7).sort((a, b) => a[1].e / a[1].m - b[1].e / b[1].m);

  const symbol = (anteil) => (anteil >= 0.999 ? ["check", "gut"] : anteil > 0 ? ["info", "teil"] : ["kreuz", "schlecht"]);
  main.innerHTML = `<header class="kopf"><div><span class="ueberzeile">${esc(p.titel)} · Ergebnis</span><h1>Deine Auswertung</h1></div></header>
<div class="karte" style="margin-bottom:1rem"><div class="ergebnis-kopf">
  <div><div class="note-gross">${prozentText(prozent)}</div><small>${zahl(erreicht, erreicht % 1 ? 1 : 0)} von ${max} Punkten</small></div>
  <div><span class="status-pill ${note.note <= 4 ? "fertig" : ""}" style="font-size:1rem;padding:.3rem .8rem">Note ${note.note} · ${note.text}</span>
  <p class="klein" style="margin:.4rem 0 0">Richtwert nach dem Notenschlüssel dieser Seite – nicht der offizielle eurer Lehrkraft.</p></div>
</div></div>
<div class="raster raster-2" style="margin-bottom:1rem">
  <div class="karte"><h3>Ergebnis nach Themen</h3><div class="themen-ergebnis">${Object.entries(proThema).map(([id, t]) => `<div class="f-${themaById[id].farbe}"><span>${themaById[id].titel}</span>${balken(t.e / t.m)}<b>${Math.round((t.e / t.m) * 100)} %</b></div>`).join("")}</div></div>
  <div class="karte"><h3>Empfehlung</h3>${schwach.length ? `<p>Wiederhole vor allem:</p><ul>${schwach.map(([id]) => `<li><a href="#/lernen/${id}">${themaById[id].titel}</a> – Lernstoff lesen, dann <a href="#/karten/${id}">Karten</a> und <a href="#/quiz/${id}">Quiz</a></li>`).join("")}</ul><p><a class="btn sekundaer" href="#/schwaechen">Falsche Fragen gezielt üben</a></p>` : "<p>In allen Themen über 70 % – sehr gut! Schreib zur Sicherheit auch die andere Gruppe.</p>"}</div>
</div>
<div class="karte"><h3>Alle Aufgaben mit Lösung</h3><div class="antwort-liste">${zeilen.map((z) => {
    const [ic, kl] = symbol(z.erg.anteil);
    const titel = z.f ? z.f.frage : `Rechenaufgabe: ${z.r.titel}`;
    let detail;
    if (z.f) {
      detail = `${frageHTML(z.f, z.a, true)}${loesungHTML(z.f, z.a, z.erg)}`;
    } else {
      detail = `<div class="tabelle-scroll">${z.r.angabe}</div><div class="erg-felder">${felderHTML(z.r, z.a.werte, true, `e${z.i}-`)}</div><div class="rueckmeldung offen"><span class="rm-label">Lösungsweg</span><div class="rechenweg">${z.r.loesung}</div></div>`;
    }
    return `<details data-i="${z.i}"><summary>${icon(ic, 20).replace('class="ic"', `class="ic ${kl}"`)}<span>${z.i + 1}. ${esc(titel)}</span><small>${zahl(z.erg.erreicht, z.erg.erreicht % 1 ? 1 : 0)} / ${z.erg.max} P.</small></summary>${detail}</details>`;
  }).join("")}</div></div>
<div class="aktionen"><button class="btn sekundaer" id="zur-start" type="button">Zur Prüfungsübersicht</button></div>`;
  // Rechenfelder in der Auswertung grün/rot markieren
  zeilen.filter((z) => z.r).forEach((z) => felderBewerten(main.querySelector(`details[data-i="${z.i}"] .erg-felder`), z.r, z.a.werte || {}));
  main.querySelector("#zur-start").onclick = () => startseite(main);
  window.scrollTo(0, 0);
}

export function render(main, teile = []) {
  if (teile[0] === "druck") { druckseite(main, teile[1]); return; }
  const l = zustand().laufend;
  // Bereits abgegeben, aber Auswertung nicht fertig (z. B. neu geladen) → dort weitermachen
  // Zeit abgelaufen, während die Seite zu war → sofort automatisch abgeben (nicht erst „Fortsetzen“ anbieten)
  const abgelaufen = l?.dauer && Date.now() >= l.start + l.dauer * 60000;
  if (l?.abgegeben || abgelaufen) auswerten(main); else startseite(main);
  return () => { clearInterval(timer); timer = null; };
}
