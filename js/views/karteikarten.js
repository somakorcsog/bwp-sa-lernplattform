// Karteikarten mit 5-Fächer-System (Leitner): Kann ich → ein Fach weiter, Muss ich noch lernen → zurück in Fach 1
import { themen, themaById } from "../data/themen.js";
import { karten } from "../data/karten.js";
import { kartenStand, karteBewerten, istFaellig, FACH_TAGE } from "../store.js";
import { icon, esc, mischen, quelleBadge, balken, toast } from "../ui.js";

let auswahl = { thema: "alle", modus: "faellig" };

function kartenFuer(thema) {
  return karten.filter((k) => thema === "alle" || k.thema === thema);
}

function faecherHTML(liste) {
  const z = [0, 0, 0, 0, 0, 0];
  liste.forEach((k) => z[kartenStand(k.id).fach]++);
  return `<div class="faecher" aria-label="Verteilung auf die Fächer">${[1, 2, 3, 4, 5].map((f) => `<div class="fach"><b>${z[f]}</b><span>Fach ${f}</span></div>`).join("")}</div>
<p class="klein" style="margin:.5rem 0 0">${z[0]} Karten noch nie gelernt · Fach 5 = sicher gelernt</p>`;
}

function start(main) {
  const liste = kartenFuer(auswahl.thema);
  const faellig = liste.filter((k) => istFaellig(k.id));
  main.innerHTML = `<header class="kopf"><div><span class="ueberzeile">Karteikarten</span><h1>Lernen mit dem 5-Fächer-System</h1>
<p>Was du kannst, wandert ein Fach weiter und kommt seltener dran. Was du nicht kannst, beginnt wieder in Fach 1.</p></div></header>
<div class="karte stapel">
  <div><span class="feld-label">Thema</span><div class="chips" id="thema-chips">
    <button type="button" class="chip" data-t="alle" aria-pressed="${auswahl.thema === "alle"}">Alle Themen</button>
    ${themen.map((t) => `<button type="button" class="chip f-${t.farbe}" data-t="${t.id}" aria-pressed="${auswahl.thema === t.id}"><span class="punkt"></span>${t.titel}</button>`).join("")}
  </div></div>
  <div><span class="feld-label">Welche Karten?</span><div class="chips" id="modus-chips">
    <button type="button" class="chip" data-m="faellig" aria-pressed="${auswahl.modus === "faellig"}">Fällige & neue (${faellig.length})</button>
    <button type="button" class="chip" data-m="alle" aria-pressed="${auswahl.modus === "alle"}">Alle gemischt (${liste.length})</button>
    <button type="button" class="chip" data-m="schwach" aria-pressed="${auswahl.modus === "schwach"}">Nur Fach 1–2</button>
  </div></div>
  ${faecherHTML(liste)}
  <button class="btn gross" id="los" type="button">${icon("karten", 18)} Lernen starten</button>
</div>
<p class="klein" style="margin-top:1rem">Wiederholung: Fach 1 sofort, Fach 2 nach ${FACH_TAGE[2]} Tag, Fach 3 nach ${FACH_TAGE[3]} Tagen, Fach 4 nach ${FACH_TAGE[4]}, Fach 5 nach ${FACH_TAGE[5]} Tagen.</p>`;

  main.querySelector("#thema-chips").onclick = (e) => { const b = e.target.closest("[data-t]"); if (b) { auswahl.thema = b.dataset.t; start(main); } };
  main.querySelector("#modus-chips").onclick = (e) => { const b = e.target.closest("[data-m]"); if (b) { auswahl.modus = b.dataset.m; start(main); } };
  main.querySelector("#los").onclick = () => {
    let stapel = auswahl.modus === "faellig" ? faellig : auswahl.modus === "schwach" ? liste.filter((k) => kartenStand(k.id).fach > 0 && kartenStand(k.id).fach <= 2) : liste;
    if (!stapel.length) {
      toast(auswahl.modus === "schwach" ? "Keine Karten in Fach 1–2 – sehr gut!" : "Heute ist nichts fällig. Wähle „Alle gemischt“.");
      return;
    }
    // Fällige: niedrige Fächer zuerst, sonst gemischt
    stapel = mischen(stapel);
    if (auswahl.modus === "faellig") stapel.sort((a, b) => kartenStand(a.id).fach - kartenStand(b.id).fach);
    sitzung(main, stapel);
  };
}

function sitzung(main, stapel) {
  const gesamt = stapel.length;
  const ergebnis = { kann: 0, unsicher: 0, nicht: 0 };
  let erledigt = 0;
  const wiederholt = new Set(); // jede Karte höchstens einmal pro Runde erneut zeigen

  function zeigen() {
    if (!stapel.length) return fertig();
    const k = stapel[0];
    const t = themaById[k.thema];
    const st = kartenStand(k.id);
    main.innerHTML = `<header class="quiz-kopf"><a href="#/karten" class="btn geist">${icon("pfeilL", 18)} Beenden</a>
${balken(erledigt / gesamt)}<small>${erledigt} / ${gesamt}</small></header>
<div class="karten-buehne">
  <button type="button" class="lernkarte" id="karte" aria-label="Karte umdrehen">
    <div class="kseite vorne themen-akzent f-${t.farbe}"><div class="k-meta"><span class="f-${t.farbe}" style="color:var(--farbe)">${t.titel}</span><span>${st.fach ? `Fach ${st.fach}` : "neu"}</span></div>
      <div class="k-text">${esc(k.frage)}</div><div class="k-hinweis">Tippen zum Umdrehen · Leertaste</div></div>
    <div class="kseite hinten"><div class="k-meta"><span>Antwort</span>${quelleBadge(k.quelle)}</div>
      <div class="k-text">${esc(k.antwort)}</div></div>
  </button>
  <div id="bewertung" hidden>
    <div class="bewertung">
      <button class="btn schlecht" data-b="nicht" type="button">Muss ich noch lernen<small>zurück in Fach 1</small></button>
      <button class="btn unsicher" data-b="unsicher" type="button">Unsicher<small>kommt gleich nochmal</small></button>
      <button class="btn gut" data-b="kann" type="button">Kann ich<small>ein Fach weiter</small></button>
    </div>
  </div>
  <p class="klein" style="text-align:center;margin-top:.8rem" id="tasten-hinweis">Tasten: 1 = noch lernen · 2 = unsicher · 3 = kann ich</p>
</div>`;
    const karte = main.querySelector("#karte");
    const bew = main.querySelector("#bewertung");
    const drehen = () => { karte.classList.toggle("gedreht"); bew.hidden = false; };
    karte.onclick = drehen;
    bew.onclick = (e) => { const b = e.target.closest("[data-b]"); if (b) bewerten(b.dataset.b); };
    main._drehen = drehen;
    main._bew = () => !bew.hidden;
  }

  function bewerten(wert) {
    const k = stapel.shift();
    const neu = karteBewerten(k.id, wert);
    ergebnis[wert]++;
    if (wert === "kann" || wiederholt.has(k.id)) erledigt++;
    else wiederholt.add(k.id), stapel.splice(Math.min(stapel.length, wert === "unsicher" ? 3 : 2), 0, k); // gleich nochmal üben
    if (wert === "kann" && neu.fach === 5) toast("Fach 5 erreicht – diese Karte sitzt!");
    zeigen();
  }

  function fertig() {
    main._drehen = null;
    main.innerHTML = `<div class="karte leer">${icon("check", 40)}<h2>Runde geschafft!</h2>
<p>${gesamt} Karten gelernt · ${ergebnis.kann}× „Kann ich“, ${ergebnis.unsicher}× unsicher, ${ergebnis.nicht}× „Muss ich noch lernen“.</p>
<div class="zeile" style="justify-content:center"><a class="btn" href="#/quiz">${icon("quiz", 18)} Weiter zum Quiz</a><button class="btn sekundaer" id="nochmal" type="button">Neue Runde</button></div></div>`;
    main.querySelector("#nochmal").onclick = () => start(main);
  }

  zeigen();
}

export function render(main, [thema]) {
  if (thema && themaById[thema]) auswahl = { thema, modus: "alle" };
  start(main);
  // Tastatur: Leertaste dreht, 1/2/3 bewerten
  const taste = (e) => {
    if (!main._drehen || e.target.closest("input,textarea,select")) return;
    // Auf Knöpfen löst der Browser Leertaste/Enter schon selbst als Klick aus
    if ((e.key === " " || e.key === "Enter") && !e.target.closest("button,a")) { e.preventDefault(); main._drehen(); }
    const b = { 1: "nicht", 2: "unsicher", 3: "kann" }[e.key];
    if (b && main._bew()) main.querySelector(`[data-b="${b}"]`)?.click();
  };
  document.addEventListener("keydown", taste);
  return () => { document.removeEventListener("keydown", taste); main._drehen = null; };
}
