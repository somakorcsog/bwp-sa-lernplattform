// Seite „KI-Assistent“: Einstieg mit Themenwahl, Prüfungscoach und Status
import { themen } from "../data/themen.js";
import { kiOeffnen, KI_URL, datenschutzHTML } from "../ki.js";
import { icon } from "../ui.js";

let thema = null;

export function render(main) {
  main.innerHTML = `<header class="kopf"><div><span class="ueberzeile">KI-Assistent</span><h1>Dein BWP-Nachhilfelehrer</h1>
<p>Stell Fragen zum Stoff, lass dir Begriffe einfacher erklären oder dich prüfen. Die KI antwortet auf Basis eurer Mitschriften und zeigt, woher die Info kommt.</p></div></header>
<div class="karte stapel">
  <div><span class="feld-label">Thema (optional – macht die Antworten genauer)</span><div class="chips" id="ki-themen">
    <button type="button" class="chip" data-t="" aria-pressed="${!thema}">Alle Themen</button>
    ${themen.map((t) => `<button type="button" class="chip f-${t.farbe}" data-t="${t.id}" aria-pressed="${thema === t.id}"><span class="punkt"></span>${t.titel}</button>`).join("")}
  </div></div>
  <div class="zeile">
    <button class="btn gross" id="ki-frage" type="button">${icon("glueh", 18)} Frage stellen</button>
    <button class="btn gross sekundaer" id="ki-coach" type="button">${icon("pruefung", 18)} Prüfungscoach</button>
  </div>
  <p class="klein" id="ki-status">Verbindung wird geprüft …</p>
</div>
<div class="raster raster-3" style="margin-top:1rem">
  <div class="karte"><h3>${icon("lernen", 18)} Auf jeder Themenseite</h3><p class="klein">„Frag die KI zu diesem Thema“ und „Einfacher erklären“ bei jedem Abschnitt.</p></div>
  <div class="karte"><h3>${icon("quiz", 18)} Im Quiz</h3><p class="klein">Nach einer falschen Antwort: „Warum ist das falsch?“</p></div>
  <div class="karte"><h3>${icon("rechnen", 18)} Beim Rechnen</h3><p class="klein">Nach dem Prüfen: Rechenweg Schritt für Schritt – erst ein Hinweis, dann die Lösung.</p></div>
</div>
<div class="karte" style="margin-top:1rem"><h3>So erkennst du, woher eine Antwort kommt</h3>
<div class="zeile"><span class="quelle q-u">${icon("stift", 14)}Laut Unterricht</span><span class="quelle q-e">${icon("glueh", 14)}Einfacher erklärt</span><span class="quelle ki-allg">${icon("info", 14)}Allgemeines BWL-Wissen</span><span class="quelle ki-hinweis">${icon("warnung", 14)}Hinweis</span></div>
<p class="klein" style="margin-top:.6rem">Steht etwas nicht in euren Unterlagen, sagt die KI das. Trotzdem gilt: Die KI kann Fehler machen – im Zweifel zählt die Mitschrift.</p>
${datenschutzHTML()}</div>`;

  main.querySelector("#ki-themen").onclick = (e) => {
    const b = e.target.closest("[data-t]");
    if (!b) return;
    thema = b.dataset.t || null;
    main.querySelectorAll("#ki-themen .chip").forEach((c) => c.setAttribute("aria-pressed", c === b));
  };
  main.querySelector("#ki-frage").onclick = () => kiOeffnen({ thema });
  main.querySelector("#ki-coach").onclick = () => kiOeffnen({ thema, modus: "coach", frage: "Stell mir eine Prüfungsfrage." });

  // Status: ist die KI erreichbar, wie viele Fragen sind heute noch frei?
  fetch(`${KI_URL}/status`).then((r) => r.json()).then((s) => {
    const el = main.querySelector("#ki-status");
    if (!el) return;
    el.innerHTML = !s.aktiv ? `${icon("warnung", 16)} Der KI-Assistent ist gerade ausgeschaltet. Alles andere funktioniert wie gewohnt.`
      : `${icon("check", 16)} Bereit · heute noch ${s.rest} von ${s.limit} Fragen für die ganze Klasse frei`;
  }).catch(() => {
    const el = main.querySelector("#ki-status");
    if (el) el.innerHTML = `${icon("warnung", 16)} Die KI ist gerade nicht erreichbar. Alle anderen Bereiche funktionieren wie gewohnt.`;
  });
}
