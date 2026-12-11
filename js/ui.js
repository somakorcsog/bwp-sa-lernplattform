// Kleine Helfer für die Oberfläche: HTML-Bausteine, Icons, Mischen, Notenschlüssel.

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

// Schützt Text vor HTML-Einschleusung (für Benutzereingaben)
export function esc(text) {
  return String(text ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// Mischen (Fisher-Yates)
export function mischen(liste) {
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Gewichtete Auswahl ohne Zurücklegen: Elemente mit höherem Gewicht kommen eher dran
export function gewichtetZiehen(liste, anzahl, gewicht) {
  const pool = liste.map((x) => ({ x, k: Math.random() ** (1 / Math.max(0.01, gewicht(x))) }));
  return pool.sort((a, b) => b.k - a.k).slice(0, anzahl).map((p) => p.x);
}

// Notenschlüssel – nur Richtwert, nicht der offizielle der Lehrkraft
export const NOTEN = [
  { ab: 89, note: 1, text: "Sehr gut" },
  { ab: 76, note: 2, text: "Gut" },
  { ab: 63, note: 3, text: "Befriedigend" },
  { ab: 50, note: 4, text: "Genügend" },
  { ab: 0, note: 5, text: "Nicht genügend" }
];
export const noteFuer = (prozent) => NOTEN.find((n) => prozent >= n.ab);
// Prozent abrunden (nicht aufrunden), damit Anzeige und Note zusammenpassen: 88,6 % → „88,6 %“ (Gut), nie „89 % · Gut“
export const prozentText = (p) => `${(Math.floor(p * 10) / 10).toLocaleString("de-DE", { maximumFractionDigits: 1 })} %`;

export const prozent = (z, d = 0) => `${(z * 100).toLocaleString("de-DE", { maximumFractionDigits: d })} %`;
export const zahl = (z, d = 0) => Number(z).toLocaleString("de-DE", { minimumFractionDigits: d, maximumFractionDigits: d });

// Quellen-Kennzeichnung
export const QUELLEN = {
  u: { text: "Unterricht", klasse: "q-u", titel: "Direkt aus euren Mitschriften" },
  e: { text: "Einfach erklärt", klasse: "q-e", titel: "Zusätzliche, einfachere Erklärung – kein Originaltext aus dem Unterricht" },
  b: { text: "Buch", klasse: "q-b", titel: "Ergänzung aus dem Schulbuch „Wirtschaft gestalten IV“" }
};
export function quelleBadge(q) {
  const x = QUELLEN[q] || QUELLEN.u;
  return `<span class="quelle ${x.klasse}" title="${x.titel}">${icon(q === "b" ? "buch" : q === "e" ? "glueh" : "stift", 14)}${x.text}</span>`;
}

// Icons (eigene, schlichte Linien-SVGs)
const PFADE = {
  start: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  lernen: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/><path d="M8 7h7M8 11h7"/>',
  karten: '<rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/>',
  quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5V14"/><circle cx="12" cy="17" r=".6" fill="currentColor"/>',
  rechnen: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8"/><path d="M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/>',
  pruefung: '<path d="M9 3h6l1 2h3v16H5V5h3z"/><path d="M9 12l2 2 4-4"/>',
  schwaechen: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
  erfolge: '<path d="M8 21h8M12 17v4"/><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
  mehr: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
  mond: '<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/>',
  sonne: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  flamme: '<path d="M12 3s5 4.5 5 9.5A5 5 0 0 1 7 12.5C7 10 9 9 9 9s.5 2 2 2c0-3 1-8 1-8z"/>',
  uhr: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  kreuz: '<path d="M6 6l12 12M18 6L6 18"/>',
  pfeilR: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  pfeilL: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  pfeilO: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  hoch: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  runter: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  mischen: '<path d="M3 6h4l10 12h4M3 18h4l3-3.6M14 9.6L17 6h4"/><path d="M19 4l2 2-2 2M19 16l2 2-2 2"/>',
  drehen: '<path d="M4 12a8 8 0 0 1 14-5.3L20 9"/><path d="M20 4v5h-5"/><path d="M20 12a8 8 0 0 1-14 5.3L4 15"/><path d="M4 20v-5h5"/>',
  buch: '<path d="M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z"/><path d="M20 4h-6a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h7z"/>',
  stift: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>',
  glueh: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>',
  warnung: '<path d="M12 3l10 18H2z"/><path d="M12 10v4"/><circle cx="12" cy="17.5" r=".6" fill="currentColor"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><circle cx="12" cy="7.5" r=".6" fill="currentColor"/>',
  stern: '<path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>',
  ziel: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>',
  schloss: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  muell: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  auge: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  fahne: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>'
};
export function icon(name, groesse = 20) {
  return `<svg class="ic" width="${groesse}" height="${groesse}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PFADE[name] || ""}</svg>`;
}

// Fortschrittsbalken und Ring
export function balken(anteil, farbe = "") {
  const p = Math.round(Math.max(0, Math.min(1, anteil)) * 100);
  return `<div class="balken ${farbe}" role="progressbar" aria-label="Fortschritt ${p} %" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100"><span style="width:${p}%"></span></div>`;
}
export function ring(anteil, mitte, groesse = 120) {
  const r = 52, u = 2 * Math.PI * r, p = Math.max(0, Math.min(1, anteil));
  return `<div class="ring" style="width:${groesse}px;height:${groesse}px"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="${r}" class="ring-bg"/><circle cx="60" cy="60" r="${r}" class="ring-fg" stroke-dasharray="${u}" stroke-dashoffset="${u * (1 - p)}"/></svg><div class="ring-mitte">${mitte}</div></div>`;
}

// Kurze Rückmeldung unten am Bildschirm
let toastTimer;
export function toast(text) {
  let t = $("#toast");
  if (!t) { t = document.createElement("div"); t.id = "toast"; t.setAttribute("role", "status"); document.body.append(t); }
  t.textContent = text;
  t.classList.add("sichtbar");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("sichtbar"), 2600);
}

// Text für Vergleich vereinheitlichen (Groß/Klein, Umlaute, Satzzeichen)
export function norm(text) {
  return String(text ?? "").toLowerCase().trim()
    .replace(/ß/g, "ss").replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue")
    .replace(/[^a-z0-9]+/g, " ").trim();
}

// Tippfehler-Abstand (Levenshtein): wie viele Buchstaben muss man ändern?
function abstand(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

// Kurzantwort/Lücke prüfen: exakt, mit Artikel davor („der Selbstbehalt“) oder mit 1 Tippfehler bei langen Wörtern
const ARTIKEL = /^(der|die|das|dem|den|des|ein|eine|einen|einem|jede|jeder|jedes|pro|vom|von|im|am|zum|zur)\s+/;
export function passt(eingabe, erlaubt) {
  const e = norm(eingabe).replace(ARTIKEL, "");
  if (!e) return false;
  return erlaubt.some((x) => {
    const r = norm(x);
    if (e === r) return true;
    if (r.length >= 6 && !/\d/.test(r) && abstand(e, r) <= 1) return true;
    return false;
  });
}
