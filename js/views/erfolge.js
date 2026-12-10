// Fortschritt & Erfolge: Lernserie, Meilensteine, Stand je Thema, Daten zurücksetzen
import { statistik, serie, zustand, heute, allesLoeschen } from "../store.js";
import { icon, balken, prozent, toast, prozentText } from "../ui.js";

// Meilensteine: [Titel, Beschreibung, erreicht?]
function meilensteine(st, se) {
  const alleGelesen = st.proThema.every((p) => p.gelesen);
  const besteSA = Math.max(0, ...st.pruefungen.filter((p) => p.art === "A" || p.art === "B").map((p) => p.prozent));
  return [
    ["Erster Schritt", "Die erste Lernaktion gemacht", se.lerntage > 0],
    ["Dranbleiben", "3 Tage hintereinander gelernt", se.laengste >= 3],
    ["Lernroutine", "7 Tage hintereinander gelernt", se.laengste >= 7],
    ["Belesen", "Alle 8 Themen als gelesen markiert", alleGelesen],
    ["Kartenstarter", "25 Karteikarten gelernt", st.kartenGesehen >= 25],
    ["Alle Karten gesehen", `Alle ${st.kartenGesamt} Karteikarten mindestens einmal gelernt`, st.kartenGesehen >= st.kartenGesamt],
    ["Sicheres Wissen", "50 Karten in Fach 4 oder 5", st.kartenBeherrscht >= 50],
    ["Quiz-Profi", "100 Quizfragen beantwortet", st.antworten >= 100],
    ["Rechenkünstler", "10 Rechenaufgaben komplett richtig", st.rechenRichtig >= 10],
    ["Generalprobe", "Eine Probe-SA geschrieben", st.pruefungen.some((p) => p.art === "A" || p.art === "B")],
    ["Beide Gruppen", "Probe-SA Gruppe A und B geschrieben", ["A", "B"].every((g) => st.pruefungen.some((p) => p.art === g))],
    ["Bereit für die SA", "In einer Probe-SA mindestens 89 % erreicht", besteSA >= 89],
    ["Themen-Meister", "Alle Themen zu mindestens 80 % abgeschlossen", st.proThema.every((p) => p.gesamt >= 0.8)]
  ];
}

export function render(main) {
  const st = statistik();
  const se = serie();
  const ms = meilensteine(st, se);
  const tage = zustand().tage;
  // Letzte 14 Tage
  const letzte = Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 13 + i); return d; });
  const kurz = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];

  main.innerHTML = `<header class="kopf"><div><span class="ueberzeile">Fortschritt</span><h1>Deine Entwicklung</h1>
<p>Alles bleibt nur in diesem Browser gespeichert (kein Abgleich zwischen Handy und Laptop).</p></div></header>
<div class="raster raster-3" style="margin-bottom:1rem">
  <div class="karte"><span class="feld-label">Aktuelle Lernserie</span><div class="serie-gross">${icon("flamme", 36)}${se.aktuell}</div><small>Längste Serie: ${se.laengste} ${se.laengste === 1 ? "Tag" : "Tage"} · ${se.lerntage} Lerntage insgesamt</small></div>
  <div class="karte"><span class="feld-label">Gesamtfortschritt</span><div class="serie-gross" style="font-size:2.4rem">${prozent(st.gesamt)}</div>${balken(st.gesamt)}<small>Lernstoff gelesen, Karten in hohen Fächern, Quizfragen richtig</small></div>
  <div class="karte"><span class="feld-label">Letzte 14 Tage</span><div class="wochen">${letzte.map((d) => { const t = heute(d); return `<div class="${tage[t] ? "aktiv" : ""} ${t === heute() ? "heute" : ""}" title="${d.toLocaleDateString("de-AT")}: ${tage[t] || 0} Aktionen">${kurz[d.getDay()]}</div>`; }).join("")}</div></div>
</div>
<div class="karte" style="margin-bottom:1rem"><h2>Stand je Thema</h2><div class="themen-ergebnis">${st.proThema.map((p) => `<div class="f-${p.thema.farbe}"><a href="#/lernen/${p.thema.id}">${p.thema.titel}</a>${balken(p.gesamt)}<b>${Math.round(p.gesamt * 100)} %</b></div>`).join("")}</div>
<p class="klein" style="margin-top:.8rem">Ein Thema gilt ab 80 % als abgeschlossen.</p></div>
<h2>Meilensteine <small>(${ms.filter((m) => m[2]).length} / ${ms.length})</small></h2>
<div class="raster raster-3">${ms.map(([t, b, ok]) => `<div class="karte erfolg ${ok ? "erreicht" : ""}"><div class="medaille">${icon(ok ? "stern" : "schloss", 22)}</div><div><h3>${t}</h3><p>${b}</p></div></div>`).join("")}</div>
${st.pruefungen.length ? `<div class="karte" style="margin-top:1rem"><h2>Prüfungsverlauf</h2><div class="stapel">${st.pruefungen.slice().reverse().map((p) => `<div class="zeile zwischen"><span>${p.titel} <small>· ${new Date(p.datum).toLocaleDateString("de-AT")}</small></span><b>${prozentText(p.prozent)}</b></div>`).join("")}</div></div>` : ""}
<div class="karte" style="margin-top:1.5rem"><h3>Fortschritt zurücksetzen</h3><p class="klein">Löscht alle Karten-Fächer, Quiz-Ergebnisse, Prüfungen und die Serie in diesem Browser. Das kann nicht rückgängig gemacht werden.</p>
<button class="btn sekundaer" id="reset" type="button">${icon("muell", 18)} Alles zurücksetzen</button></div>`;

  main.querySelector("#reset").onclick = () => {
    if (!confirm("Wirklich den gesamten Lernfortschritt löschen? Das kann nicht rückgängig gemacht werden.")) return;
    allesLoeschen();
    toast("Fortschritt gelöscht.");
    render(main);
    window.dispatchEvent(new Event("fortschritt"));
  };
}
