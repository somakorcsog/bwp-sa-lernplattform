// Startseite: Begrüßung, Countdown, Fortschritt, Serie, Tagesziel, nächste Schritte
import { themen } from "../data/themen.js";
import { SA_DATUM, TAGESZIEL, statistik, serie, schwaechen } from "../store.js";
import { icon, balken, ring, prozent, zahl } from "../ui.js";

function restzeit() {
  const ms = Math.max(0, SA_DATUM - new Date());
  return { tage: Math.floor(ms / 86400000), std: Math.floor(ms / 3600000) % 24, min: Math.floor(ms / 60000) % 60, vorbei: ms === 0 };
}

function gruss() {
  const h = new Date().getHours();
  return h < 11 ? "Guten Morgen" : h < 18 ? "Hallo" : "Guten Abend";
}

// Empfehlungen: was als Nächstes am meisten bringt
function naechsteSchritte(st, sw) {
  const liste = [];
  const ungelesen = st.proThema.find((p) => !p.gelesen);
  if (st.kartenFaellig > 0) liste.push({ icon: "karten", text: `${st.kartenFaellig} Karteikarten sind heute zur Wiederholung fällig`, link: "#/karten", knopf: "Wiederholen" });
  if (sw.fragenSchwach.length) liste.push({ icon: "schwaechen", text: `${sw.fragenSchwach.length} Fragen hast du zuletzt falsch beantwortet`, link: "#/schwaechen", knopf: "Üben" });
  if (ungelesen) liste.push({ icon: "lernen", text: `Lies dir „${ungelesen.thema.titel}“ durch`, link: `#/lernen/${ungelesen.thema.id}`, knopf: "Lesen" });
  if (st.kartenGesehen === 0) liste.push({ icon: "karten", text: "Starte mit den Karteikarten – das 5-Fächer-System merkt sich, was du kannst", link: "#/karten", knopf: "Loslegen" });
  if (st.rechenRichtig === 0) liste.push({ icon: "rechnen", text: "Übe die Investitionsrechnung – sie kommt sicher dran", link: "#/rechnen/investition", knopf: "Rechnen" });
  if (!st.pruefungen.length && st.gesamt > 0.3) liste.push({ icon: "pruefung", text: "Teste dich unter echten Bedingungen: Probe-SA, 50 Minuten", link: "#/pruefung", knopf: "Zur Probe-SA" });
  if (!liste.length) liste.push({ icon: "quiz", text: "Mach ein gemischtes Quiz über alle Themen", link: "#/quiz", knopf: "Quiz starten" });
  return liste.slice(0, 3);
}

export function render(main) {
  const st = statistik();
  const se = serie();
  const sw = schwaechen();
  const z = restzeit();
  const ziel = Math.min(1, se.heuteAktionen / TAGESZIEL);

  main.innerHTML = `
<section class="held">
  <div class="karte held-gruss">
    <span class="ueberzeile">BWP-Schularbeit · Mo, 21.12.2026 · 12:35–13:25</span>
    <h1>${gruss()}! Bereit fürs Lernen?</h1>
    <p class="klein">Banken, Bankgeschäfte, Kredit, Risiko, Versicherungen und Investition – alles aus euren Mitschriften, ergänzt aus dem Buch.</p>
    <div class="countdown" id="countdown" aria-live="off">
      ${z.vorbei ? "<div><b>Viel Erfolg!</b><span>die SA ist da</span></div>" : `<div><b>${z.tage}</b><span>Tage</span></div><div><b>${z.std}</b><span>Stunden</span></div><div><b>${z.min}</b><span>Minuten</span></div>`}
    </div>
    <div class="zeile">
      <a class="btn gross" href="${naechsteSchritte(st, sw)[0].link}">${icon("pfeilR", 18)} Weiterlernen</a>
      <a class="btn sekundaer gross" href="#/pruefung">Probe-SA</a>
    </div>
  </div>
  <div class="karte fortschritt-karte">
    ${ring(st.gesamt, `${Math.round(st.gesamt * 100)} %<small>gelernt</small>`, 128)}
    <div class="stapel" style="flex:1">
      <div>
        <div class="zeile zwischen"><b>Tagesziel</b><small>${Math.min(se.heuteAktionen, TAGESZIEL)} / ${TAGESZIEL}</small></div>
        ${balken(ziel)}
        <small>${ziel >= 1 ? "Geschafft – stark!" : "Karten, Fragen oder Rechnungen"}</small>
      </div>
      <div class="zeile">${icon("flamme", 22)}<div><b>${se.aktuell} ${se.aktuell === 1 ? "Tag" : "Tage"}</b> Lernserie<br><small>${se.heuteAktiv ? "Heute schon gelernt" : se.aktuell ? "Heute lernen, um die Serie zu halten" : "Starte heute deine Serie"}</small></div></div>
    </div>
  </div>
</section>

<section class="raster raster-4" style="margin-bottom:1rem">
  <div class="karte kennzahl">${icon("karten")}<div class="wert">${st.kartenBeherrscht}<small> / ${st.kartenGesamt}</small></div><div class="label">Karten sicher (Fach 4–5)</div></div>
  <div class="karte kennzahl">${icon("quiz")}<div class="wert">${st.antworten ? prozent(st.richtigeAntworten / st.antworten) : "–"}</div><div class="label">Quiz-Trefferquote</div></div>
  <div class="karte kennzahl">${icon("rechnen")}<div class="wert">${zahl(st.rechenRichtig)}</div><div class="label">Rechnungen richtig</div></div>
  <div class="karte kennzahl">${icon("pruefung")}<div class="wert">${st.pruefungen.length}</div><div class="label">Prüfungen geschrieben</div></div>
</section>

<section class="karte" style="margin-bottom:1rem">
  <h2>Als Nächstes</h2>
  <div class="stapel">
    ${naechsteSchritte(st, sw).map((s) => `<div class="zeile zwischen" style="flex-wrap:nowrap"><div class="zeile" style="flex-wrap:nowrap">${icon(s.icon)}<span>${s.text}</span></div><a class="btn sekundaer" href="${s.link}">${s.knopf}</a></div>`).join("")}
  </div>
</section>

<h2 style="margin-top:1.5rem">Themen</h2>
<section class="raster raster-3">
  ${st.proThema.map(({ thema: t, gesamt }) => `
  <a class="karte themen-karte f-${t.farbe}" href="#/lernen/${t.id}">
    <div class="zeile"><span class="themen-nr">${t.nr}</span><h3>${t.titel}</h3></div>
    <p>${t.kurz}</p>
    <div class="zeile zwischen"><small>${Math.round(gesamt * 100)} %</small>${gesamt >= 0.8 ? `<span class="status-pill fertig">${icon("check", 14)} abgeschlossen</span>` : ""}</div>
    ${balken(gesamt)}
  </a>`).join("")}
</section>
<p class="klein" style="margin-top:1.5rem">Dein Fortschritt wird nur in diesem Browser gespeichert – ohne Anmeldung, ohne Server. Handy und Laptop haben deshalb jeweils einen eigenen Stand. ${themen.length} Themen.</p>`;

  // Countdown jede Minute aktualisieren
  const timer = setInterval(() => {
    const el = document.getElementById("countdown");
    const r = restzeit();
    if (el && !r.vorbei) el.innerHTML = `<div><b>${r.tage}</b><span>Tage</span></div><div><b>${r.std}</b><span>Stunden</span></div><div><b>${r.min}</b><span>Minuten</span></div>`;
  }, 30000);
  return () => clearInterval(timer);
}
