// Rechentraining: Aufgaben-Generatoren mit 3 Stufen. Lösungsweg erst nach eigenem Versuch.
import { rechenTypen, pruefeFeld } from "../rechnen.js";
import { rechenErgebnis } from "../store.js";
import { icon, esc, toast } from "../ui.js";
import { kiOeffnen, kiKnopf, htmlAlsText } from "../ki.js";

const STUFEN = [["leicht", "Leicht"], ["mittel", "Mittel"], ["schwer", "Schwer"]];
let stufe = "mittel";

// Eingabefelder einer Rechenaufgabe (auch in der Probe-SA benutzt)
export function felderHTML(aufgabe, werte = {}, gesperrt = false, prefix = "") {
  return `<div class="rechen-felder">${aufgabe.felder.map((f) => {
    const id = `${prefix}${f.key}`;
    const eingabe = f.art === "wahl"
      ? `<select id="${id}" data-key="${f.key}" ${gesperrt ? "disabled" : ""}><option value="">– wählen –</option>${f.optionen.map((o) => `<option ${werte[f.key] === o ? "selected" : ""}>${esc(o)}</option>`).join("")}</select>`
      : `<input class="eingabe" id="${id}" data-key="${f.key}" inputmode="decimal" autocomplete="off" value="${esc(werte[f.key] || "")}" ${gesperrt ? "disabled" : ""}>`;
    return `<div class="rechen-feld" data-feld="${f.key}"><label for="${id}">${esc(f.label)}${f.einheit ? ` <small>(${esc(f.einheit)})</small>` : ""}</label>${eingabe}<span class="status"></span></div>`;
  }).join("")}</div>`;
}
export function felderLesen(root) {
  const w = {};
  root.querySelectorAll("[data-key]").forEach((x) => (w[x.dataset.key] = x.value));
  return w;
}
// Markiert richtige/falsche Felder, liefert Anzahl richtiger Felder
export function felderBewerten(root, aufgabe, werte) {
  let richtig = 0;
  aufgabe.felder.forEach((f) => {
    const ok = pruefeFeld(f, werte[f.key]);
    if (ok) richtig++;
    const zeile = root.querySelector(`[data-feld="${f.key}"]`);
    if (!zeile) return;
    zeile.classList.add(ok ? "gut" : "schlecht");
    zeile.querySelector(".status").innerHTML = ok ? `<span class="gut">${icon("check")}</span>` : `<span class="schlecht">${icon("kreuz")}</span>`;
    zeile.querySelector(".status .ic")?.classList.add(ok ? "gut" : "schlecht");
  });
  return richtig;
}

function uebersicht(main) {
  main.innerHTML = `<header class="kopf"><div><span class="ueberzeile">Rechnen</span><h1>Rechenaufgaben üben</h1>
<p>Jede Aufgabe ist neu gewürfelt. Rechne zuerst selbst – den Lösungsweg siehst du erst nach dem Prüfen.</p></div></header>
<div class="raster zwei-mal-zwei">${rechenTypen.map((r) => `<a class="karte themen-karte" href="#/rechnen/${r.id}"><div class="zeile">${icon("rechnen")}<h3>${r.titel}</h3></div><p>${r.beschreibung}</p><span class="btn sekundaer">Üben ${icon("pfeilR", 16)}</span></a>`).join("")}</div>
<div class="hinweis-box" style="margin-top:1rem">${icon("info")}<span>Zahlen kannst du so eingeben, wie du willst: 1.234,56 oder 1234,56 oder 1234.56. Kleine Rundungsunterschiede (Cent) werden akzeptiert.</span></div>`;
}

function aufgabeSeite(main, typ) {
  let seed = Math.floor(Math.random() * 1e9);
  let versucht = false;

  function zeigen() {
    const a = typ.gen(seed, stufe);
    versucht = false;
    main.innerHTML = `<header class="kopf"><div><a href="#/rechnen" class="klein zurueck-link">← Alle Rechenarten</a><h1 style="margin-top:.4rem">${typ.titel}</h1></div>
<div class="chips" id="stufen" role="group" aria-label="Schwierigkeit">${STUFEN.map(([k, n]) => `<button type="button" class="chip" data-s="${k}" aria-pressed="${stufe === k}">${n}</button>`).join("")}</div></header>
<div class="karte stapel" id="aufgabe">
  <div class="zeile zwischen"><h2 style="margin:0">${a.titel}</h2><small>${esc(a.quelle || "")}</small></div>
  <div class="tabelle-scroll">${a.angabe}</div>
  <form id="rechen-form">${felderHTML(a)}
  <div class="aktionen"><button type="button" class="btn geist" id="neu">${icon("drehen", 18)} Neue Aufgabe</button><button type="submit" class="btn" id="pruefen">Prüfen</button></div></form>
  <div id="loesung"></div>
</div>`;
    main.querySelector("#stufen").onclick = (e) => { const b = e.target.closest("[data-s]"); if (b) { stufe = b.dataset.s; seed = Math.floor(Math.random() * 1e9); zeigen(); } };
    main.querySelector("#neu").onclick = () => { seed = Math.floor(Math.random() * 1e9); zeigen(); };
    const form = main.querySelector("#rechen-form");
    form.onsubmit = (e) => {
      e.preventDefault();
      const werte = felderLesen(form);
      if (Object.values(werte).every((v) => !String(v).trim())) { toast("Rechne zuerst selbst und trag deine Ergebnisse ein."); return; }
      if (versucht) return;
      versucht = true;
      form.querySelectorAll("[data-key]").forEach((x) => (x.disabled = true));
      const richtig = felderBewerten(form, a, werte);
      const alle = richtig === a.felder.length;
      rechenErgebnis(typ.id, alle);
      main.querySelector("#pruefen").remove();
      main.querySelector("#loesung").innerHTML = `<div class="rueckmeldung ${alle ? "gut" : richtig ? "teil" : "schlecht"}">
<p class="rm-kopf">${icon(alle ? "check" : "info")}<span>${richtig} von ${a.felder.length} Ergebnissen richtig</span></p>
<span class="rm-label">Lösungsweg</span><div class="rechenweg">${a.loesung}</div></div>
<div class="aktionen">${kiKnopf("Rechenweg von der KI erklären lassen", 'id="ki-rechnen"')}</div>`;
      main.querySelector("#ki-rechnen").onclick = () => kiOeffnen({
        thema: typ.thema, modus: "rechnen",
        kontext: `Aufgabe: ${htmlAlsText(a.angabe)}\nMeine Eingaben: ${a.felder.map((f) => `${f.label} = ${werte[f.key] || "(leer)"}`).join("; ")}\nGeprüfte Lösung der Website: ${htmlAlsText(a.loesung)}`,
        frage: richtig === a.felder.length ? "Erklär mir kurz, warum der Rechenweg so funktioniert." : "Wo liegt mein Fehler? Gib mir zuerst nur einen Hinweis."
      });
      main.querySelector("#neu").classList.replace("geist", "btn");
      main.querySelector("#loesung").scrollIntoView({ behavior: "smooth", block: "start" });
    };
  }
  zeigen();
}

export function render(main, [id]) {
  const typ = rechenTypen.find((r) => r.id === id);
  if (typ) aufgabeSeite(main, typ); else uebersicht(main);
}
