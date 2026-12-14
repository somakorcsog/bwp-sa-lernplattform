// Baut aus den Datendateien der Lernseite den Wissenstext für die KI.
// Jeder Abschnitt bekommt eine Kennung (z. B. "T8-B3"), damit die KI Quellen nennen kann
// und die Website die echten Titel aus unseren Daten anzeigt.
import { themen } from "../../js/data/themen.js";
import { karten } from "../../js/data/karten.js";

const QUELLE = { u: "Unterricht (Mitschrift)", e: "Einfache Zusatzerklärung", b: "Ergänzung aus dem Buch" };

// HTML in lesbaren Text umwandeln (Tabellen bleiben als Zeilen erhalten)
function alsText(html = "") {
  return html
    .replace(/<\/(td|th)>/g, " | ")
    .replace(/<\/(tr|li|p|div|h\d)>|<br\s*\/?>/g, "\n")
    .replace(/<\/(summary|details|small)>/g, "\n")
    .replace(/<\/(strong|span|code)><(span|code|small)>/g, " – ")
    .replace(/<li[^>]*>/g, "- ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n+/g, "\n")
    .trim();
}

// Alle Abschnitte mit Kennung – wird auch für die Quellenprüfung verwendet
export const abschnitte = [];
for (const t of themen) {
  t.bloecke.forEach((b, i) => {
    let text = b.intro ? b.intro + "\n" : "";
    if (b.items) text += b.items.map(([begriff, erkl, q]) => `- ${begriff}: ${erkl}${q === "b" ? " (Buch)" : ""}`).join("\n") + "\n";
    if (b.html) text += alsText(b.html);
    if (b.hinweis) text += `\nHinweis: ${b.hinweis}`;
    abschnitte.push({ id: `T${t.nr}-B${i}`, thema: t.id, themaTitel: t.titel, titel: b.titel, quelle: b.quelle, typ: b.typ, text: text.trim() });
  });
}
export const abschnittIds = new Set(abschnitte.map((a) => a.id));
export const themenIds = new Set(themen.map((t) => t.id));

// Wissenstext für eine Anfrage: alle Themen (der Stoff ist klein), dazu die Karteikarten des gewählten Themas
export function wissenstext(themaId) {
  let out = "";
  for (const t of themen) {
    out += `\n\n## THEMA ${t.nr}: ${t.titel}${t.datum ? ` (Unterricht am ${t.datum})` : ""}${t.id === themaId ? "  ← DAS GEWÄHLTE THEMA" : ""}\n`;
    for (const a of abschnitte.filter((x) => x.thema === t.id)) {
      out += `\n[${a.id}] ${a.titel} — Quelle: ${QUELLE[a.quelle]}${a.typ === "korrektur" ? " — KORREKTURHINWEIS" : ""}${a.typ === "sa" ? " — WICHTIG FÜR DIE SA" : ""}\n${a.text}\n`;
    }
  }
  if (themaId) {
    const k = karten.filter((x) => x.thema === themaId);
    out += `\n\n## KARTEIKARTEN ZUM GEWÄHLTEN THEMA\n` + k.map((x) => `- F: ${x.frage} A: ${x.antwort}`).join("\n");
  }
  return out.trim();
}
