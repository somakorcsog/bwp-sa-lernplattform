// Darstellung, Auslesen und Bewertung aller Fragetypen (gemeinsam für Quiz, Prüfung und Schwächen-Training).
import { esc, mischen, norm, icon, zahl, passt } from "./ui.js";
import { leseZahl } from "./rechnen.js";

const halb = (x) => Math.round(x * 2) / 2; // Teilpunkte auf 0,5 runden

// Feste Reihenfolge der Antwortmöglichkeiten pro Frage (damit beim Hin- und Herblättern nichts springt)
const reihenfolgen = new Map();
function reihenfolge(f, liste) {
  if (!reihenfolgen.has(f.id)) {
    let ord;
    do ord = mischen(liste.map((_, i) => i)); while (liste.length > 1 && ord.every((x, i) => x === i)); // nie schon richtig sortiert
    reihenfolgen.set(f.id, ord);
  }
  return reihenfolgen.get(f.id);
}
export function reihenfolgenZuruecksetzen() { reihenfolgen.clear(); }

export const TYP_NAMEN = { mc: "Multiple Choice", multi: "Mehrfachauswahl", tf: "Richtig oder falsch", match: "Zuordnen", gap: "Lückentext", short: "Kurzantwort", order: "Reihenfolge", zahl: "Rechnen", open: "Offene Frage" };

// ---------- Darstellung ----------
export function frageHTML(f, antwort = {}, gesperrt = false) {
  const dis = gesperrt ? "disabled" : "";
  let k = "";
  switch (f.typ) {
    case "mc":
    case "multi": {
      const typ = f.typ === "mc" ? "radio" : "checkbox";
      k = `<div class="optionen" role="${f.typ === "mc" ? "radiogroup" : "group"}">` + reihenfolge(f, f.optionen).map((i) => {
        const an = f.typ === "mc" ? antwort.wahl === i : (antwort.wahl || []).includes(i);
        return `<label class="option"><input type="${typ}" name="o-${f.id}" value="${i}" ${an ? "checked" : ""} ${dis}><span>${esc(f.optionen[i])}</span></label>`;
      }).join("") + `</div>${f.typ === "multi" ? '<p class="hilfe">Mehrere Antworten können richtig sein.</p>' : ""}`;
      break;
    }
    case "tf":
      k = `<div class="optionen zwei" role="radiogroup">${[["true", "Richtig"], ["false", "Falsch"]].map(([v, t]) =>
        `<label class="option"><input type="radio" name="o-${f.id}" value="${v}" ${String(antwort.wahl) === v ? "checked" : ""} ${dis}><span>${t}</span></label>`).join("")}</div>`;
      break;
    case "match": {
      const rechts = [...new Set(f.paare.map((p) => p[1]))];
      const ord = reihenfolge(f, rechts).map((i) => rechts[i]);
      k = `<div class="zuordnen">${f.paare.map(([l], i) => `<label class="zuordnen-zeile"><span>${esc(l)}</span>
<select data-i="${i}" ${dis}><option value="">– wählen –</option>${ord.map((r) => `<option ${antwort.wahl?.[i] === r ? "selected" : ""}>${esc(r)}</option>`).join("")}</select></label>`).join("")}</div>`;
      break;
    }
    case "gap": {
      const teile = f.text.split(/\{(\d)\}/);
      k = `<p class="lueckentext">${teile.map((t, i) => (i % 2 ? `<input class="luecke" data-i="${t}" value="${esc(antwort.wahl?.[t] || "")}" aria-label="Lücke ${Number(t) + 1}" autocomplete="off" ${dis}>` : esc(t))).join("")}</p>`;
      break;
    }
    case "short":
      k = `<input class="eingabe" type="text" value="${esc(antwort.wahl || "")}" placeholder="Deine Antwort" autocomplete="off" aria-label="Antwort" ${dis}>`;
      break;
    case "zahl":
      k = `<div class="zahl-eingabe"><input class="eingabe" inputmode="decimal" value="${esc(antwort.wahl || "")}" placeholder="z. B. 1.234,56" aria-label="Ergebnis" ${dis}><span>${esc(f.einheit || "")}</span></div>`;
      break;
    case "order": {
      const ord = antwort.wahl || reihenfolge(f, f.elemente);
      k = `<ol class="reihenfolge" ${antwort.wahl ? 'data-bewegt="1"' : ""}>${ord.map((i, pos) => `<li data-i="${i}"><span>${esc(f.elemente[i])}</span>
<span class="rf-knoepfe"><button type="button" class="icon-btn klein" data-r="hoch" aria-label="nach oben" ${pos === 0 || gesperrt ? "disabled" : ""}>${icon("hoch", 16)}</button>
<button type="button" class="icon-btn klein" data-r="runter" aria-label="nach unten" ${pos === ord.length - 1 || gesperrt ? "disabled" : ""}>${icon("runter", 16)}</button></span></li>`).join("")}</ol><p class="hilfe">Sortiere mit den Pfeilen (oben = zuerst).</p>`;
      break;
    }
    case "open":
      k = `<textarea class="eingabe gross" rows="5" placeholder="Schreib deine Antwort in ganzen Sätzen …" aria-label="Antwort" ${dis}>${esc(antwort.wahl || "")}</textarea>
<p class="hilfe">Offene Fragen bewertest du selbst: Nach dem Prüfen siehst du die Musterlösung.</p>`;
      break;
  }
  return `<div class="frage" data-id="${f.id}"><p class="frage-text">${esc(f.frage)}</p>${k}</div>`;
}

// Reihenfolge-Knöpfe aktivieren (nach jedem Einfügen ins DOM aufrufen)
export function frageAktivieren(root, beiAenderung = () => {}) {
  root.querySelectorAll(".reihenfolge").forEach((ol) => {
    ol.onclick = (e) => {
      const b = e.target.closest("button[data-r]");
      if (!b) return;
      const li = b.closest("li");
      if (b.dataset.r === "hoch" && li.previousElementSibling) li.parentNode.insertBefore(li, li.previousElementSibling);
      if (b.dataset.r === "runter" && li.nextElementSibling) li.parentNode.insertBefore(li.nextElementSibling, li);
      ol.dataset.bewegt = "1";
      [...ol.children].forEach((x, i, alle) => {
        x.querySelector('[data-r="hoch"]').disabled = i === 0;
        x.querySelector('[data-r="runter"]').disabled = i === alle.length - 1;
      });
      b.focus();
      beiAenderung();
    };
  });
  root.querySelectorAll("input,select,textarea").forEach((x) => x.addEventListener("input", beiAenderung));
}

// ---------- Antwort auslesen ----------
export function antwortLesen(f, root) {
  const r = root.querySelector(`.frage[data-id="${f.id}"]`) || root;
  switch (f.typ) {
    case "mc": { const x = r.querySelector("input:checked"); return { wahl: x ? Number(x.value) : null }; }
    case "multi": return { wahl: [...r.querySelectorAll("input:checked")].map((x) => Number(x.value)) };
    case "tf": { const x = r.querySelector("input:checked"); return { wahl: x ? x.value === "true" : null }; }
    case "match": return { wahl: [...r.querySelectorAll("select")].map((s) => s.value) };
    case "gap": { const w = []; r.querySelectorAll(".luecke").forEach((x) => (w[x.dataset.i] = x.value)); return { wahl: w }; }
    case "order": {
      const ol = r.querySelector(".reihenfolge");
      return { wahl: ol?.dataset.bewegt ? [...ol.children].map((li) => Number(li.dataset.i)) : null };
    }
    default: { const x = r.querySelector(".eingabe"); return { wahl: x ? x.value : "" }; }
  }
}

export function istBeantwortet(f, a) {
  if (!a || a.wahl === null || a.wahl === undefined) return false;
  if (Array.isArray(a.wahl)) return f.typ === "multi" ? a.wahl.length > 0 : a.wahl.some((x) => x && String(x).trim());
  return String(a.wahl).trim() !== "";
}

// ---------- Bewertung ----------
// Liefert { anteil 0..1, erreicht, max } – bei offenen Fragen erst nach Selbsteinschätzung (a.selbst)
export function bewerten(f, a = {}) {
  const max = f.punkte || 1;
  let anteil = 0;
  const w = a.wahl;
  switch (f.typ) {
    case "mc": anteil = w === f.richtig ? 1 : 0; break;
    case "tf": anteil = w === f.richtig ? 1 : 0; break;
    case "multi": {
      const gew = w || [];
      const treffer = gew.filter((i) => f.richtig.includes(i)).length;
      const falsche = gew.filter((i) => !f.richtig.includes(i)).length;
      anteil = Math.max(0, (treffer - falsche) / f.richtig.length);
      break;
    }
    case "match": anteil = f.paare.filter(([, r], i) => w?.[i] === r).length / f.paare.length; break;
    case "gap": anteil = f.luecken.filter((ok, i) => passt(w?.[i], ok)).length / f.luecken.length; break;
    case "short": anteil = passt(w, f.antworten) ? 1 : 0; break;
    case "zahl": { const z = leseZahl(w); anteil = z !== null && Math.abs(z - f.richtig) <= (f.toleranz ?? 0) + 1e-9 ? 1 : 0; break; }
    case "order": {
      const ord = w || [];
      anteil = ord.filter((x, i) => x === i).length / f.elemente.length;
      break;
    }
    case "open": anteil = typeof a.selbst === "number" ? a.selbst : null; break;
  }
  if (anteil === null) return { anteil: null, erreicht: null, max };
  return { anteil, erreicht: Math.min(max, halb(anteil * max)), max };
}

// ---------- Lösung anzeigen ----------
export function loesungHTML(f, a = {}, erg = bewerten(f, a)) {
  let richtig = "";
  switch (f.typ) {
    case "mc": richtig = esc(f.optionen[f.richtig]); break;
    case "multi": richtig = f.richtig.map((i) => esc(f.optionen[i])).join(" · "); break;
    case "tf": richtig = f.richtig ? "Richtig" : "Falsch"; break;
    case "match": richtig = `<ul class="loesung-liste">${f.paare.map(([l, r], i) => `<li class="${a.wahl?.[i] === r ? "gut" : "schlecht"}">${esc(l)} → <b>${esc(r)}</b>${a.wahl?.[i] && a.wahl[i] !== r ? ` <small>(deine Wahl: ${esc(a.wahl[i])})</small>` : ""}</li>`).join("")}</ul>`; break;
    case "gap": { let i = 0; richtig = esc(f.text).replace(/\{(\d)\}/g, () => `<b>${esc(f.luecken[i++][0])}</b>`); break; }
    case "short": richtig = esc(f.loesung || f.antworten[0]); break;
    case "zahl": richtig = `${zahl(f.richtig, f.richtig % 1 ? 2 : 0)} ${esc(f.einheit || "")}`; break;
    case "order": richtig = `<ol class="loesung-liste">${f.elemente.map((e, i) => `<li class="${a.wahl?.[i] === i ? "gut" : "schlecht"}">${esc(e)}</li>`).join("")}</ol>`; break;
    case "open": richtig = `<p>${esc(f.musterloesung)}</p>${f.kriterien ? `<p class="hilfe">Darauf kommt es an:</p><ul>${f.kriterien.map((k) => `<li>${esc(k)}</li>`).join("")}</ul>` : ""}`; break;
  }
  const status = erg.anteil === null ? "offen" : erg.anteil >= 0.999 ? "gut" : erg.anteil > 0 ? "teil" : "schlecht";
  const kopf = { gut: [icon("check"), "Richtig!"], teil: [icon("info"), `Teilweise richtig (${zahl(erg.erreicht, 1)} von ${erg.max} P.)`], schlecht: [icon("kreuz"), "Leider falsch"], offen: [icon("info"), "Vergleiche mit der Musterlösung"] }[status];
  return `<div class="rueckmeldung ${status}"><p class="rm-kopf">${kopf[0]}<span>${kopf[1]}</span></p>
<div class="rm-loesung"><span class="rm-label">${f.typ === "open" ? "Musterlösung" : "Richtige Lösung"}</span>${richtig}</div>
${f.erklaerung ? `<p class="rm-erklaerung"><b>Warum?</b> ${esc(f.erklaerung)}</p>` : ""}</div>`;
}

// Selbsteinschätzung bei offenen Fragen
export function selbstHTML(f, gewaehlt) {
  const opt = Array.from({length: f.punkte + 1}, (_, i) => [(f.punkte - i) / f.punkte, (f.punkte - i) + " P."]);
  return `<div class="selbst" data-id="${f.id}"><p class="hilfe">Vergleiche mit der Musterlösung. Wie viele von ${f.punkte} Punkten gibst du dir?</p>
<div class="selbst-knoepfe">${opt.map(([v, t]) => `<button type="button" class="btn ${gewaehlt === v ? "aktiv" : "sekundaer"}" data-selbst="${v}">${t}</button>`).join("")}</div></div>`;
}

// Antwort des Schülers als lesbarer Text (für die KI-Erklärung)
export function antwortText(f, a = {}) {
  const w = a.wahl;
  if (w === null || w === undefined || w === "") return "(keine Antwort)";
  switch (f.typ) {
    case "mc": return f.optionen[w];
    case "multi": return w.map((i) => f.optionen[i]).join(", ");
    case "tf": return w ? "Richtig" : "Falsch";
    case "match": return f.paare.map(([l], i) => `${l} → ${w[i] || "?"}`).join("; ");
    case "gap": return w.join(" | ");
    case "order": return w.map((i) => f.elemente[i]).join(" → ");
    default: return String(w);
  }
}
