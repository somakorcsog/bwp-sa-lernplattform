// Startpunkt: Navigation (Hash-Router), Hell/Dunkel-Umschalter, Laden der Bereiche.
import { $, icon } from "./ui.js";
import { einstellung, schwaechen } from "./store.js";
import { kiSchliessen } from "./ki.js";
import * as dashboard from "./views/dashboard.js";
import * as lernstoff from "./views/lernstoff.js";
import * as kartei from "./views/karteikarten.js";
import * as quiz from "./views/quiz.js";
import * as rechnen from "./views/rechnen.js";
import * as pruefung from "./views/pruefung.js";
import * as schwach from "./views/schwaechen.js";
import * as erfolge from "./views/erfolge.js";
import * as ki from "./views/ki.js";

// Alle Bereiche der Seite: Adresse, Name, Icon, Ansicht
const BEREICHE = [
  { pfad: "", name: "Start", icon: "start", view: dashboard },
  { pfad: "lernen", name: "Lernstoff", icon: "lernen", view: lernstoff },
  { pfad: "karten", name: "Karteikarten", icon: "karten", view: kartei },
  { pfad: "quiz", name: "Quiz", icon: "quiz", view: quiz },
  { pfad: "rechnen", name: "Rechnen", icon: "rechnen", view: rechnen },
  { pfad: "pruefung", name: "Prüfung", icon: "pruefung", view: pruefung },
  { pfad: "ki", name: "KI-Assistent", icon: "glueh", view: ki },
  { pfad: "schwaechen", name: "Meine Schwächen", icon: "schwaechen", view: schwach },
  { pfad: "erfolge", name: "Fortschritt", icon: "erfolge", view: erfolge }
];
// Am Handy: 4 Hauptbereiche + „Mehr“
const MOBIL = ["", "lernen", "karten", "quiz"];

let aufraeumen = null; // z. B. Timer der laufenden Ansicht stoppen

function navLink(b, aktiv, zaehler = 0) {
  return `<a class="nav-link ${aktiv ? "aktiv" : ""}" href="#/${b.pfad}" ${aktiv ? 'aria-current="page"' : ""}>${icon(b.icon)}<span>${b.name}</span>${zaehler ? `<span class="zaehler" aria-label="${zaehler} offene Schwächen">${zaehler}</span>` : ""}</a>`;
}

function navZeichnen(aktuell) {
  const s = schwaechen();
  const anzahl = s.fragenSchwach.length + s.kartenSchwach.length;
  $("#nav-desktop").innerHTML = BEREICHE.map((b) => navLink(b, b.pfad === aktuell, b.pfad === "schwaechen" ? Math.min(99, anzahl) : 0)).join("");
  const mehrAktiv = !MOBIL.includes(aktuell);
  $("#nav-mobil").innerHTML = BEREICHE.filter((b) => MOBIL.includes(b.pfad))
    .map((b) => `<a href="#/${b.pfad}" class="${b.pfad === aktuell ? "aktiv" : ""}" ${b.pfad === aktuell ? 'aria-current="page"' : ""}>${icon(b.icon, 22)}<span>${b.name === "Karteikarten" ? "Karten" : b.name}</span></a>`).join("")
    + `<button type="button" id="mehr-btn" class="${mehrAktiv ? "aktiv" : ""}" aria-haspopup="dialog">${icon("mehr", 22)}<span>Mehr</span></button>`;
  $("#mehr-btn").onclick = mehrOeffnen;
  themeKnopf();
}

function mehrOeffnen() {
  const blatt = $("#mehr-blatt");
  const dunkel = document.documentElement.dataset.theme === "dunkel";
  blatt.innerHTML = `<div class="mehr-inhalt" role="dialog" aria-label="Weitere Bereiche">
${BEREICHE.filter((b) => !MOBIL.includes(b.pfad)).map((b) => navLink(b, false)).join("")}
<button type="button" class="nav-link" id="mehr-theme" style="width:100%;border:0;background:none;font:inherit;cursor:pointer">${icon(dunkel ? "sonne" : "mond")}<span>${dunkel ? "Heller Modus" : "Dunkler Modus"}</span></button></div>`;
  blatt.hidden = false;
  const zu = () => { blatt.hidden = true; };
  blatt.onclick = (e) => { if (e.target === blatt || e.target.closest("a")) zu(); };
  $("#mehr-theme").onclick = () => { themeWechseln(); zu(); };
  blatt.querySelector("a")?.focus();
  document.addEventListener("keydown", function esc(e) { if (e.key === "Escape") { zu(); document.removeEventListener("keydown", esc); } });
}

function themeKnopf() {
  const dunkel = document.documentElement.dataset.theme === "dunkel";
  $("#theme-btn").innerHTML = `${icon(dunkel ? "sonne" : "mond", 18)}<span>${dunkel ? "Heller Modus" : "Dunkler Modus"}</span>`;
}
function themeWechseln() {
  const neu = document.documentElement.dataset.theme === "dunkel" ? "hell" : "dunkel";
  document.documentElement.dataset.theme = neu;
  einstellung("theme", neu);
  themeKnopf();
}
$("#theme-btn").onclick = themeWechseln;

// Adresse lesen: #/quiz/banken → ["quiz", "banken"]
function route() {
  if (innerWidth < 861) kiSchliessen(); // am Handy verdeckt das Chat-Panel sonst die neue Seite
  if (aufraeumen) { aufraeumen(); aufraeumen = null; }
  const teile = location.hash.replace(/^#\/?/, "").split("/").map(decodeURIComponent);
  const bereich = BEREICHE.find((b) => b.pfad === teile[0]) || BEREICHE[0];
  const main = $("#inhalt");
  main.classList.remove("seite-rein");
  void main.offsetWidth; // Animation neu starten
  main.classList.add("seite-rein");
  try {
    aufraeumen = bereich.view.render(main, teile.slice(1)) || null;
  } catch (fehler) {
    console.error(fehler);
    main.innerHTML = `<div class="karte leer">${icon("warnung", 32)}<h2>Da ist etwas schiefgelaufen</h2><p>Bitte lade die Seite neu. Dein Fortschritt bleibt gespeichert.</p><a class="btn" href="#/">Zur Startseite</a></div>`;
  }
  document.title = `${bereich.name} · BWP-SA Lernplattform`;
  navZeichnen(bereich.pfad);
  $("#mehr-blatt").hidden = true;
  window.scrollTo({ top: 0, behavior: "instant" });
}

window.addEventListener("hashchange", route);

// „Nach oben“-Knopf: erscheint erst, wenn man weit genug nach unten gescrollt hat
const nachOben = $("#nach-oben");
nachOben.innerHTML = icon("pfeilO", 22);
let obenGeplant = false;
window.addEventListener("scroll", () => {
  if (obenGeplant) return;
  obenGeplant = true;
  requestAnimationFrame(() => { nachOben.hidden = window.scrollY < 700; obenGeplant = false; });
}, { passive: true });
nachOben.onclick = () => {
  window.scrollTo({ top: 0 }); // weich durch scroll-behavior im CSS (außer bei „weniger Bewegung“)
  $("#inhalt").focus({ preventScroll: true }); // Tastatur-Fokus wieder an den Seitenanfang
};
// Nach Lernaktionen den Schwächen-Zähler aktualisieren
window.addEventListener("fortschritt", () => navZeichnen((location.hash.replace(/^#\/?/, "").split("/")[0]) || ""));
route();
