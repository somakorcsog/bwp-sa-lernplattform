// Meine Schwächen: erkennt automatisch, was noch nicht sitzt, und übt genau das
import { schwaechen } from "../store.js";
import { rechenTypen } from "../rechnen.js";
import { icon, esc, prozent } from "../ui.js";
import { quizSitzung } from "./quiz.js";

export function render(main) {
  const s = schwaechen();
  const nichts = !s.fragenSchwach.length && !s.kartenSchwach.length && !s.themenSchwach.length && !s.rechnenSchwach.length;
  main.innerHTML = `<header class="kopf"><div><span class="ueberzeile">Meine Schwächen</span><h1>Gezielt verbessern</h1>
<p>Hier landet automatisch alles, was du falsch hattest oder bei dem du unsicher warst. Sobald du es richtig kannst, verschwindet es wieder.</p></div></header>
${nichts ? `<div class="karte leer">${icon("schwaechen", 40)}<h2>Noch keine Schwächen gefunden</h2><p>Mach ein Quiz oder lerne Karteikarten – dann siehst du hier, was du noch üben solltest.</p><a class="btn" href="#/quiz">Quiz starten</a></div>` : `
<div class="raster raster-2">
  <div class="karte"><h2>${icon("quiz")} Falsche Fragen <small>(${s.fragenSchwach.length})</small></h2>
  ${s.fragenSchwach.length ? `<ul>${s.fragenSchwach.slice(0, 8).map(({ f, s: st }) => `<li>${esc(f.frage)} <small>– ${st.falsch}× falsch</small></li>`).join("")}</ul>${s.fragenSchwach.length > 8 ? `<p class="klein">… und ${s.fragenSchwach.length - 8} weitere</p>` : ""}
  <button class="btn" id="ueben" type="button">${icon("quiz", 18)} Diese Fragen üben</button>` : "<p class='klein'>Keine – stark!</p>"}</div>
  <div class="karte"><h2>${icon("karten")} Unsichere Karten <small>(${s.kartenSchwach.length})</small></h2>
  ${s.kartenSchwach.length ? `<ul>${s.kartenSchwach.slice(0, 8).map(({ k, s: st }) => `<li>${esc(k.frage)} <small>– Fach ${st.fach}</small></li>`).join("")}</ul>${s.kartenSchwach.length > 8 ? `<p class="klein">… und ${s.kartenSchwach.length - 8} weitere</p>` : ""}
  <a class="btn" href="#/karten">${icon("karten", 18)} Karten wiederholen</a>` : "<p class='klein'>Keine – stark!</p>"}</div>
</div>
${s.themenSchwach.length ? `<div class="karte" style="margin-top:1rem"><h2>Themen unter 70 % im Quiz</h2><div class="stapel">${s.themenSchwach.map(({ t, p }) => `<div class="zeile zwischen"><span class="zeile"><span class="themen-nr f-${t.farbe}">${t.nr}</span>${t.titel} <small>(${prozent(p.quote)} richtig)</small></span><span class="zeile"><a class="btn sekundaer" href="#/lernen/${t.id}">Lernstoff</a><a class="btn sekundaer" href="#/quiz/${t.id}">Quiz</a></span></div>`).join("")}</div></div>` : ""}
${s.rechnenSchwach.length ? `<div class="karte" style="margin-top:1rem"><h2>${icon("rechnen")} Rechenarten mit Fehlern</h2><div class="stapel">${s.rechnenSchwach.map(([id, st]) => { const r = rechenTypen.find((x) => x.id === id); return `<div class="zeile zwischen"><span>${r.titel} <small>(${st.richtig} von ${st.versuche} ganz richtig)</small></span><a class="btn sekundaer" href="#/rechnen/${id}">Üben</a></div>`; }).join("")}</div></div>` : ""}`}`;

  main.querySelector("#ueben")?.addEventListener("click", () => {
    quizSitzung(main, s.fragenSchwach.map((x) => x.f).slice(0, 15), { titel: "Schwächen-Training", zurueck: () => render(main) });
  });
}
