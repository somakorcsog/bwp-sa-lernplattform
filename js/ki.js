// KI-Lernassistent: Chat-Panel, Verbindung zum Worker, sichere Darstellung der Antworten.
// Der Gemini-Key liegt NUR im Worker. Hier steht nur die öffentliche Worker-Adresse.
import { themen, themaById } from "./data/themen.js";
import { einstellung } from "./store.js";
import { icon, esc } from "./ui.js";

export const KI_URL = "https://bwp-ki.lumioshop.workers.dev";

const ARTEN = {
  unterricht: { text: "Laut Unterricht", klasse: "q-u", icon: "stift" },
  einfach: { text: "Einfacher erklärt", klasse: "q-e", icon: "glueh" },
  allgemein: { text: "Allgemeines BWL-Wissen – nicht aus euren Unterlagen", klasse: "ki-allg", icon: "info" },
  hinweis: { text: "Hinweis", klasse: "ki-hinweis", icon: "warnung" }
};
const MODUS_TEXT = { frage: "Frage", einfacher: "Einfacher erklären", rechnen: "Rechenhilfe", fehler: "Fehler erklären", coach: "Prüfungscoach" };

// Abschnitts-Kennungen (T8-B3) → Titel, damit Quellen aus UNSEREN Daten angezeigt werden
const abschnitte = new Map();
themen.forEach((t) => t.bloecke.forEach((b, i) => abschnitte.set(`T${t.nr}-B${i}`, { thema: t, titel: b.titel, quelle: b.quelle, i })));

// Zufällige Browser-Kennung (nur für das Minutenlimit, ohne persönliche Daten)
function browserId() {
  let id = einstellung("kiBrowser");
  if (!id) { id = crypto.getRandomValues(new Uint32Array(2)).join("-"); einstellung("kiBrowser", id); }
  return id;
}

// Kleine, sichere Formatierung: erst alles escapen, dann **fett**, Aufzählungen, Zeilenumbrüche
function format(text) {
  const zeilen = esc(text).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").split("\n");
  let html = "", inListe = false;
  for (const z of zeilen) {
    const li = z.match(/^\s*(?:[-•*]|\d+\.)\s+(.*)/);
    if (li) { if (!inListe) { html += "<ul>"; inListe = true; } html += `<li>${li[1]}</li>`; continue; }
    if (inListe) { html += "</ul>"; inListe = false; }
    if (z.trim()) html += `<p>${z}</p>`;
  }
  return html + (inListe ? "</ul>" : "");
}

async function anfrage(daten) {
  // Nach 60 Sekunden abbrechen, damit der Chat nicht ewig „denkt“
  let r;
  try {
    r = await fetch(`${KI_URL}/chat`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(daten), signal: AbortSignal.timeout(60000) });
  } catch (e) {
    if (e.name === "TimeoutError") return { fehler: "zeit", text: "Die KI braucht gerade zu lange. Bitte stell die Frage nochmal." };
    throw e;
  }
  const j = await r.json().catch(() => ({ fehler: "format", text: "Unerwartete Antwort vom Server." }));
  return j;
}

// ---------- Zustand des Chats (nur im Speicher, nicht dauerhaft) ----------
// KI ist für alle offen – Code-Eingabe ausgeblendet (wieder einschalten: false setzen + CODE_PFLICHT "ja" im Worker)
const OHNE_CODE = true;
let codeFehler = ""; // Fehlermeldung im Code-Formular
let chat = { thema: null, modus: "frage", kontext: "", verlauf: [], laeuft: false };

function antwortHTML(a) {
  const teile = a.teile.map((t) => {
    const x = ARTEN[t.art] || ARTEN.einfach;
    return `<div class="ki-teil"><span class="quelle ${x.klasse}">${icon(x.icon, 14)}${x.text}</span>${format(t.text)}</div>`;
  }).join("");
  const quellen = a.quellen.map((id) => abschnitte.get(id)).filter(Boolean);
  return `${teile}
${quellen.length ? `<div class="ki-quellen"><span class="rm-label">Quellen aus euren Unterlagen</span>${quellen.map((q) => `<a href="#/lernen/${q.thema.id}" data-block="b${q.i}">${q.thema.nr}. ${esc(q.titel)}</a>`).join("")}</div>` : a.nicht_in_unterlagen ? "" : '<p class="klein">Keine Quelle aus euren Unterlagen angegeben – im Zweifel gilt die Mitschrift.</p>'}
${a.unbekannteQuellen ? '<p class="klein">Hinweis: Die KI hat eine Quelle genannt, die es nicht gibt – sie wurde ausgeblendet.</p>' : ""}`;
}

function nachrichtenHTML() {
  if (!chat.verlauf.length) {
    const t = chat.thema && themaById[chat.thema];
    const vorschlaege = chat.modus === "coach"
      ? ["Stell mir eine Prüfungsfrage"]
      : t ? [`Fass mir „${t.titel}“ kurz zusammen`, "Was ist für die SA am wichtigsten?", "Erklär mir den schwierigsten Begriff einfach"] : ["Was ist der Unterschied zwischen Aktiv- und Passivgeschäft?", "Wie rechnet man die Amortisationsdauer?", "Was ist ein KO-Kriterium?"];
    return `<div class="ki-leer">${icon("glueh", 28)}<p><b>Frag mich alles zum BWP-Stoff.</b><br><small>Ich antworte auf Basis eurer Mitschriften und sage dir, woher die Info kommt.</small></p>
<div class="ki-folge">${vorschlaege.map((v) => `<button type="button" class="chip" data-frage="${esc(v)}">${esc(v)}</button>`).join("")}</div></div>`;
  }
  return chat.verlauf.map((m, i) => m.rolle === "du"
    ? `<div class="ki-msg du">${format(m.text)}</div>`
    : m.fehler ? `<div class="ki-msg ki fehler">${icon("warnung", 18)} ${esc(m.text)}</div>`
    : `<div class="ki-msg ki">${antwortHTML(m.antwort)}${i === chat.verlauf.length - 1 && m.antwort.folgefragen?.length ? `<div class="ki-folge">${m.antwort.folgefragen.map((f) => `<button type="button" class="chip" data-frage="${esc(f)}">${esc(f)}</button>`).join("")}</div>` : ""}</div>`).join("")
    + (chat.laeuft ? `<div class="ki-msg ki laden" aria-label="KI denkt nach"><span></span><span></span><span></span></div>` : "");
}

// ---------- Panel ----------
function panel() {
  let p = document.getElementById("ki-panel");
  if (p) return p;
  p = document.createElement("aside");
  p.id = "ki-panel";
  p.setAttribute("role", "dialog");
  p.setAttribute("aria-label", "KI-Lernassistent");
  p.hidden = true;
  document.body.append(p);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !p.hidden) schliessen(); });
  return p;
}
export function kiSchliessen() { schliessen(); }
function schliessen() { const p = panel(); p.hidden = true; document.body.classList.remove("ki-offen"); }

function codeFormHTML(fehler = "") {
  return `<form class="ki-code stapel" id="ki-code-form">
<p><b>Zugangscode eingeben</b><br><small>Den Code bekommst du in der Klasse. Der KI-Assistent ist nur für unsere Klasse (ab 18).</small></p>
<input class="eingabe" id="ki-code" autocomplete="off" placeholder="z. B. BWP-…" aria-label="Zugangscode" required>
${fehler ? `<p class="ki-fehlertext">${esc(fehler)}</p>` : ""}
<button class="btn" type="submit">Weiter</button>
${datenschutzHTML()}</form>`;
}
export function datenschutzHTML() {
  return `<details class="ki-datenschutz"><summary>${icon("info", 16)} Datenschutz & Hinweise</summary>
<ul><li>Deine Frage wird über unseren Server (Cloudflare) an Google Gemini geschickt. Es wird nichts dauerhaft auf unserem Server gespeichert; der Chatverlauf bleibt nur in diesem Tab.</li>
<li>Google kann die Anfragen nach seinen eigenen Regeln verarbeiten. <b>Gib keine Namen oder persönlichen Daten ein.</b></li>
<li>Die KI kann Fehler machen. Im Zweifel gilt immer die Mitschrift bzw. die Lehrkraft.</li>
<li>Für die ganze Klasse gibt es ein gemeinsames Tageslimit.</li></ul></details>`;
}

function zeichnen() {
  const p = panel();
  const code = OHNE_CODE || einstellung("kiCode");
  const t = chat.thema && themaById[chat.thema];
  p.innerHTML = `<header class="ki-kopf"><div><b>${icon("glueh", 18)} KI-Lernassistent</b><small>${MODUS_TEXT[chat.modus]}${t ? ` · ${esc(t.titel)}` : " · alle Themen"}</small></div>
<button type="button" class="icon-btn klein" id="ki-zu" aria-label="Schließen">${icon("kreuz", 18)}</button></header>
${!code ? codeFormHTML(codeFehler) : `<div class="ki-nachrichten" id="ki-nachrichten" aria-live="polite">${nachrichtenHTML()}</div>
<form class="ki-eingabe" id="ki-form"><textarea id="ki-text" rows="1" maxlength="1000" placeholder="Deine Frage …" aria-label="Deine Frage"></textarea>
<button class="btn" type="submit" aria-label="Senden" ${chat.laeuft ? "disabled" : ""}>${icon("pfeilR", 18)}</button></form>
<p class="ki-fuss">KI kann Fehler machen – im Zweifel gilt die Mitschrift. Keine persönlichen Daten eingeben.</p>`}`;
  p.querySelector("#ki-zu").onclick = schliessen;
  if (!code) {
    p.querySelector("#ki-code-form").onsubmit = async (e) => {
      e.preventDefault();
      const wert = p.querySelector("#ki-code").value.trim().toUpperCase();
      const knopf = p.querySelector("#ki-code-form button");
      knopf.disabled = true;
      knopf.textContent = "Wird geprüft …";
      let r;
      try {
        r = await (await fetch(`${KI_URL}/pruefen`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: wert }) })).json();
      } catch { r = { text: "Keine Verbindung zur KI. Prüfe dein Internet oder versuch es später." }; }
      if (!r.ok) { codeFehler = r.text || "Der Zugangscode stimmt nicht."; zeichnen(); return; }
      einstellung("kiCode", wert);
      codeFehler = "";
      zeichnen();
    };
    p.querySelector("#ki-code").focus();
    return;
  }
  const liste = p.querySelector("#ki-nachrichten");
  // Neue KI-Antwort: an ihren Anfang springen (lange Antworten von oben lesen), sonst ans Ende
  const letzte = liste.lastElementChild;
  if (letzte?.classList.contains("ki") && !letzte.classList.contains("laden")) liste.scrollTop = letzte.offsetTop - liste.offsetTop - 8;
  else liste.scrollTop = liste.scrollHeight;
  const feld = p.querySelector("#ki-text");
  feld.addEventListener("input", () => { feld.style.height = "auto"; feld.style.height = Math.min(140, feld.scrollHeight) + "px"; });
  feld.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); p.querySelector("#ki-form").requestSubmit(); } });
  p.querySelector("#ki-form").onsubmit = (e) => { e.preventDefault(); senden(feld.value); };
  liste.onclick = (e) => {
    const f = e.target.closest("[data-frage]");
    if (f) return senden(f.dataset.frage);
    const q = e.target.closest("[data-block]");
    if (q) { // Quelle anklicken → Themenseite öffnen und zum Abschnitt springen
      if (innerWidth < 861) schliessen();
      setTimeout(() => document.getElementById(q.dataset.block)?.scrollIntoView({ behavior: "smooth" }), 250);
    }
  };
  if (!chat.laeuft) feld.focus({ preventScroll: true });
}

async function senden(text) {
  text = String(text || "").trim();
  if (!text || chat.laeuft) return;
  const verlaufVorher = chat.verlauf.filter((m) => !m.fehler).map((m) => ({ rolle: m.rolle === "du" ? "du" : "ki", text: m.rolle === "du" ? m.text : m.antwort.teile.map((t) => t.text).join("\n") }));
  chat.verlauf.push({ rolle: "du", text });
  chat.laeuft = true;
  zeichnen();
  let a;
  try {
    a = await anfrage({ code: einstellung("kiCode"), browser: browserId(), thema: chat.thema, modus: chat.modus, kontext: chat.kontext, nachricht: text, verlauf: verlaufVorher });
  } catch {
    a = { fehler: "netz", text: "Keine Verbindung zur KI. Prüfe dein Internet oder versuch es später." };
  }
  chat.laeuft = false;
  if (a.fehler === "code" && !OHNE_CODE) { einstellung("kiCode", ""); codeFehler = a.text; chat.verlauf.pop(); zeichnen(); return; }
  chat.verlauf.push(a.fehler ? { rolle: "ki", fehler: true, text: a.text || "Unbekannter Fehler." } : { rolle: "ki", antwort: a });
  chat.kontext = ""; // Zusatzkontext nur für die erste Frage mitschicken
  zeichnen();
}

// Öffnet den Chat. optionen: { thema, modus, kontext, frage, neu }
export function kiOeffnen({ thema = null, modus = "frage", kontext = "", frage = "", neu = true } = {}) {
  if (neu || chat.thema !== thema || chat.modus !== modus) chat = { thema, modus, kontext, verlauf: [], laeuft: false };
  const p = panel();
  p.hidden = false;
  document.body.classList.add("ki-offen");
  zeichnen();
  if (frage && (OHNE_CODE || einstellung("kiCode"))) senden(frage);
}

// Button-Baustein für andere Seiten
export const kiKnopf = (text, attr = "") => `<button type="button" class="btn sekundaer ki-knopf" ${attr}>${icon("glueh", 18)} ${text}</button>`;

// Text aus HTML (für Zusatzkontext aus Rechenaufgaben)
export const htmlAlsText = (html) => { const d = document.createElement("div"); d.innerHTML = html.replace(/<\/(td|th)>/g, " | </td>").replace(/<\/(tr|li|p)>/g, "\n"); return d.textContent.replace(/[ \t]+/g, " ").replace(/\n\s+/g, "\n").trim(); };
