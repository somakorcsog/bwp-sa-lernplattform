// Übungs-Quiz: eine Frage nach der anderen, sofortige Rückmeldung mit Erklärung
import { themen, themaById } from "../data/themen.js";
import { fragen } from "../data/quiz.js";
import { frageErgebnis, frageGewicht } from "../store.js";
import { icon, balken, gewichtetZiehen, toast, zahl } from "../ui.js";
import { kiOeffnen, kiKnopf, htmlAlsText } from "../ki.js";
import { antwortText, frageHTML, frageAktivieren, antwortLesen, istBeantwortet, bewerten, loesungHTML, selbstHTML, TYP_NAMEN, reihenfolgenZuruecksetzen } from "../fragen-ui.js";

let auswahl = { themen: [], anzahl: 10 };

function start(main) {
  const pool = fragen.filter((f) => !auswahl.themen.length || auswahl.themen.includes(f.thema));
  main.innerHTML = `<header class="kopf"><div><span class="ueberzeile">Quiz</span><h1>Wissen testen</h1>
<p>Fragen, die du falsch hattest, kommen öfter dran. Nach jeder Antwort siehst du sofort, ob sie stimmt – und warum.</p></div></header>
<div class="karte stapel">
  <div><span class="feld-label">Themen (keine Auswahl = alle)</span><div class="chips" id="themen">
    ${themen.map((t) => `<button type="button" class="chip f-${t.farbe}" data-t="${t.id}" aria-pressed="${auswahl.themen.includes(t.id)}"><span class="punkt"></span>${t.titel}</button>`).join("")}
  </div></div>
  <div><span class="feld-label">Anzahl Fragen</span><div class="chips" id="anzahl">
    ${[5, 10, 20, 0].map((n) => `<button type="button" class="chip" data-n="${n}" aria-pressed="${auswahl.anzahl === n}">${n || `Alle (${pool.length})`}</button>`).join("")}
  </div></div>
  <button class="btn gross" id="los" type="button">${icon("quiz", 18)} Quiz starten (${auswahl.anzahl ? Math.min(auswahl.anzahl, pool.length) : pool.length} Fragen)</button>
</div>`;
  main.querySelector("#themen").onclick = (e) => {
    const b = e.target.closest("[data-t]");
    if (!b) return;
    const t = b.dataset.t;
    auswahl.themen = auswahl.themen.includes(t) ? auswahl.themen.filter((x) => x !== t) : [...auswahl.themen, t];
    start(main);
  };
  main.querySelector("#anzahl").onclick = (e) => { const b = e.target.closest("[data-n]"); if (b) { auswahl.anzahl = Number(b.dataset.n); start(main); } };
  main.querySelector("#los").onclick = () => {
    const liste = gewichtetZiehen(pool, auswahl.anzahl || pool.length, (f) => frageGewicht(f.id));
    quizSitzung(main, liste, { zurueck: () => start(main) });
  };
}

// Wird auch vom Schwächen-Training benutzt
export function quizSitzung(main, liste, { zurueck, titel = "Quiz" } = {}) {
  reihenfolgenZuruecksetzen();
  let pos = 0, punkte = 0, max = 0;
  const protokoll = [];

  function zeigen() {
    if (pos >= liste.length) return fertig();
    const f = liste[pos];
    const t = themaById[f.thema];
    main.innerHTML = `<header class="quiz-kopf"><button class="btn geist" id="ende" type="button">${icon("pfeilL", 18)} Beenden</button>
${balken(pos / liste.length)}<small>${pos + 1} / ${liste.length}</small></header>
<div class="karte themen-akzent f-${t.farbe}" style="max-width:760px;margin:0 auto">
  <div class="zeile zwischen" style="margin-bottom:.8rem"><span class="status-pill f-${t.farbe}" style="color:var(--farbe)">${t.titel}</span><span class="typ-tag">${TYP_NAMEN[f.typ]} · ${f.punkte} P.</span></div>
  <form id="frage-form">${frageHTML(f)}<div id="rm"></div>
  <div class="aktionen"><button class="btn" id="pruefen" type="submit" disabled>Antwort prüfen</button></div></form>
</div>`;
    const form = main.querySelector("#frage-form");
    const knopf = main.querySelector("#pruefen");
    const aktualisieren = () => { knopf.disabled = !istBeantwortet(f, antwortLesen(f, form)); };
    frageAktivieren(form, aktualisieren);
    form.onsubmit = (e) => { e.preventDefault(); if (!knopf.disabled) pruefen(f, form); };
    main.querySelector("#ende").onclick = () => (protokoll.length ? fertig() : zurueck());
    form.querySelector("input,textarea,select")?.focus({ preventScroll: true });
  }

  function pruefen(f, form) {
    const a = antwortLesen(f, form);
    form.querySelectorAll("input,select,textarea,.reihenfolge button").forEach((x) => (x.disabled = true));
    const rm = form.querySelector("#rm");
    const aktionen = form.querySelector(".aktionen");
    if (f.typ === "open") {
      rm.innerHTML = loesungHTML(f, a) + selbstHTML(f);
      aktionen.innerHTML = "";
      rm.querySelector(".selbst").onclick = (e) => {
        const b = e.target.closest("[data-selbst]");
        if (!b) return;
        abschliessen(f, { ...a, selbst: Number(b.dataset.selbst) });
      };
      return;
    }
    abschliessen(f, a, rm, aktionen);
  }

  function abschliessen(f, a, rm, aktionen) {
    const erg = bewerten(f, a);
    frageErgebnis(f.id, erg.anteil);
    punkte += erg.erreicht;
    max += erg.max;
    protokoll.push({ f, erg });
    if (f.typ === "open") { pos++; return zeigen(); }
    rm.innerHTML = loesungHTML(f, a, erg);
    aktionen.innerHTML = (erg.anteil < 0.999 ? kiKnopf("Warum ist das falsch?", 'id="ki-warum"') : "") + `<button class="btn" id="weiter" type="button">${pos + 1 < liste.length ? "Nächste Frage" : "Auswertung"} ${icon("pfeilR", 18)}</button>`;
    aktionen.querySelector("#ki-warum")?.addEventListener("click", () => kiOeffnen({
      thema: f.thema, modus: "fehler",
      kontext: `Quizfrage: ${f.frage}\n${f.optionen ? "Antwortmöglichkeiten: " + f.optionen.join(" | ") + "\n" : ""}Meine Antwort: ${antwortText(f, a)}\n${htmlAlsText(loesungHTML(f, a, erg))}`,
      frage: "Warum ist meine Antwort falsch? Erklär mir, was richtig ist."
    }));
    const w = aktionen.querySelector("#weiter");
    w.onclick = () => { pos++; zeigen(); };
    w.focus({ preventScroll: true });
    rm.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function fertig() {
    const quote = max ? punkte / max : 0;
    const falsch = protokoll.filter((p) => p.erg.anteil < 0.999);
    main.innerHTML = `<div class="karte" style="max-width:760px;margin:0 auto">
<div class="ergebnis-kopf"><div class="note-gross">${Math.round(quote * 100)} %</div>
<div><h2 style="margin:0">${titel} beendet</h2><p class="klein" style="margin:0">${zahl(punkte, punkte % 1 ? 1 : 0)} von ${max} Punkten · ${protokoll.length - falsch.length} von ${protokoll.length} Fragen ganz richtig</p></div></div>
<hr class="trenner">
${falsch.length ? `<h3>Nochmal anschauen</h3><ul>${falsch.map((p) => `<li>${p.f.frage} <a href="#/lernen/${p.f.thema}">Im Lernstoff nachlesen</a></li>`).join("")}</ul><p class="klein">Diese Fragen findest du jetzt unter „Meine Schwächen“.</p>` : "<p>Alles richtig – sehr stark!</p>"}
<div class="aktionen"><a class="btn sekundaer" href="#/schwaechen">Meine Schwächen</a>${falsch.length ? '<button class="btn" id="nochmal" type="button">Fehler nochmal üben</button>' : ""}<button class="btn sekundaer" id="neu" type="button">${titel === "SA-Fälle" ? "Zu den Kontrollfragen" : "Neues Quiz"}</button></div></div>`;
    if (falsch.length) main.querySelector("#nochmal").onclick = () => quizSitzung(main, falsch.map(p => p.f), {titel, zurueck});
    main.querySelector("#neu").onclick = zurueck;
    if (quote >= 0.9 && protokoll.length >= 5) toast("Ausgezeichnet!");
  }

  zeigen();
}

import { faelle } from "../data/kontrolle.js";

export function render(main, [thema]) {
  if (thema === "faelle") return quizSitzung(main, faelle, {
    titel:"SA-Fälle", zurueck: () => { location.hash = "#/lernen/kontrolle"; }
  });
  if (thema && themaById[thema]) auswahl.themen = [thema];
  start(main);
}
