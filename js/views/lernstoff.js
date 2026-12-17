// Lernstoff: Themenübersicht und Themenseiten mit gekennzeichneten Quellen
import { zettel } from "../data/zettel.js";
import { themen, themaById } from "../data/themen.js";
import { alsGelesen, themaFortschritt } from "../store.js";
import { icon, quelleBadge, balken, esc, toast } from "../ui.js";
import { kiOeffnen, kiKnopf } from "../ki.js";

const TYP_ICON = { merksatz: "glueh", sa: "fahne", fehler: "warnung", korrektur: "info", hinweis: "info", beispiel: "rechnen" };
const TYP_TEXT = { sa: "Wichtig für die SA", fehler: "Häufiger Fehler", korrektur: "Korrektur", merksatz: "Merksatz" };

const legende = `<div class="legende"><span>Quellen:</span>${quelleBadge("u")}${quelleBadge("e")}${quelleBadge("b")}</div>`;

function sprungliste(eintraege) {
  return `<select class="sprungliste" aria-label="Abschnitt auswählen">
    <option value="">Zum Abschnitt springen …</option>
    ${eintraege.map((e,i) => `<option value="b${i}">${esc(e.titel)}</option>`).join("")}
  </select>`;
}

function spruengeAktivieren(main) {
  const liste = main.querySelector(".sprungliste");
  liste.onchange = () => {
    if (!liste.value) return;
    const ziel = main.querySelector("#" + liste.value);
    ziel.tabIndex = -1;
    ziel.focus({preventScroll:true});
    ziel.scrollIntoView({block:"start", behavior:"instant"});
    liste.selectedIndex = 0;
  };
}

function blockHTML(b, i) {
  let inhalt = b.intro ? `<p class="intro">${b.intro}</p>` : "";
  if (b.items) {
    inhalt += `<dl class="begriffe">${b.items.map(([begriff, erklaerung, q]) => `<div class="begriff"><dt>${begriff}</dt><dd>${q === "b" ? '<span class="mini-buch" title="Ergänzung aus dem Buch">Buch</span>' : ""}${erklaerung}</dd></div>`).join("")}</dl>`;
  }
  if (b.html) inhalt += b.html.replace(/<table[\s\S]*?<\/table>/g, (t) => `<div class="tabelle-scroll">${t}</div>`); // Tabellen am Handy seitlich scrollbar
  if (b.hinweis) inhalt += `<p class="klein" style="margin-top:.8rem">${icon("info", 16)} ${b.hinweis}</p>`;
  const tag = TYP_TEXT[b.typ] ? `<span class="typ-tag">${TYP_TEXT[b.typ]}</span>` : "";
  return `<article class="karte block typ-${b.typ} quelle-${b.quelle}" id="b${i}">
<div class="block-kopf"><h3>${TYP_ICON[b.typ] ? icon(TYP_ICON[b.typ], 18) : ""}${b.titel}</h3><div class="zeile">${tag}${quelleBadge(b.quelle)}<button type="button" class="ki-mini" data-einfacher="${i}" title="Diesen Abschnitt von der KI einfacher erklären lassen">${icon("glueh", 14)} Einfacher erklären</button></div></div>
${inhalt}</article>`;
}

function uebersicht(main) {
  main.innerHTML = `<header class="kopf"><div><span class="ueberzeile">Lernstoff</span><h1>Alle Themen</h1>
<p>Der komplette Stoff aus dem Unterricht. Jede Stelle ist gekennzeichnet, ob sie aus der Mitschrift, aus dem Buch oder eine zusätzliche einfache Erklärung ist.</p></div></header>
<div class="karte zeile zwischen" style="margin-bottom:1rem"><div><h2>Kontrollfragen zur SA</h2><a href="#/lernen/zettel">Übungszettel und Lernstunde →</a><br>Erklären, begründen und auf Fälle anwenden</div><a class="btn" href="#/lernen/kontrolle">Alle Fragen ansehen</a></div>
<div class="karte" style="margin-bottom:1rem">${legende}</div>
<div class="raster raster-2">${themen.map((t) => {
    const p = themaFortschritt(t.id);
    return `<a class="karte themen-karte f-${t.farbe}" href="#/lernen/${t.id}"><div class="zeile"><span class="themen-nr">${t.nr}</span><div><h3>${t.titel}</h3>${t.datum ? `<small>Unterricht: ${t.datum}</small>` : ""}</div></div>
<p>${t.kurz}</p><div class="zeile zwischen"><small>${t.bloecke.length} Abschnitte</small>${p.gelesen ? `<span class="status-pill fertig">${icon("check", 14)} gelesen</span>` : ""}</div>${balken(p.gesamt)}</a>`;
  }).join("")}</div>`;
}

function themaSeite(main, t) {
  const idx = themen.indexOf(t);
  const vor = themen[idx - 1], nach = themen[idx + 1];
  const p = themaFortschritt(t.id);
  main.innerHTML = `<header class="kopf f-${t.farbe}"><div><a href="#/lernen" class="klein zurueck-link">← Alle Themen</a>
<div class="zeile" style="margin-top:.5rem"><span class="themen-nr">${t.nr}</span><h1 style="margin:0">${t.titel}</h1></div>
<p style="margin-top:.5rem">${t.kurz}${t.datum ? ` <small>(Unterricht: ${t.datum})</small>` : ""}</p></div>
<div class="zeile">${kiKnopf("Frag die KI", 'id="ki-thema"')}<a class="btn sekundaer" href="#/karten/${t.id}">${icon("karten", 18)} Karten</a><a class="btn sekundaer" href="#/quiz/${t.id}">${icon("quiz", 18)} Quiz</a></div></header>
${sprungliste(t.bloecke)}<div class="lern-layout"><div class="stapel">
<div class="karte">${legende}</div>
${t.bloecke.map(blockHTML).join("")}
<div class="karte zeile zwischen"><div><b>Fertig gelesen?</b><br><small>Kannst du die Antworten ohne Nachlesen erklären?</small></div>
<button class="btn ${p.gelesen ? "sekundaer" : ""}" id="gelesen" type="button" ${p.gelesen ? "disabled" : ""}>${icon("check", 18)} ${p.gelesen ? "Als gelesen markiert" : "Als gelesen markieren"}</button>
<div class="zeile"><a class="btn" href="#/quiz/${t.id}">Quiz zu diesem Thema</a><a class="btn sekundaer" href="#/karten/${t.id}">Karten üben</a></div></div>
<nav class="themen-nav" aria-label="Themen blättern">
${vor ? `<a class="btn geist" href="#/lernen/${vor.id}">${icon("pfeilL", 18)} ${vor.titel}</a>` : "<span></span>"}
${nach ? `<a class="btn geist" href="#/lernen/${nach.id}">${nach.titel} ${icon("pfeilR", 18)}</a>` : ""}
</nav></div>
<aside class="inhaltsverz karte" aria-label="Inhalt"><b class="klein">Auf dieser Seite</b>${t.bloecke.map((b, i) => `<a href="#/lernen/${t.id}" data-ziel="b${i}">${esc(b.titel)}</a>`).join("")}</aside></div>`;

  spruengeAktivieren(main);
  main.querySelector("#gelesen").onclick = (e) => {
    alsGelesen(t.id);
    e.currentTarget.disabled = true;
    e.currentTarget.classList.add("sekundaer");
    e.currentTarget.innerHTML = `${icon("check", 18)} Als gelesen markiert`;
    toast("Super! Jetzt mit Karteikarten festigen.");
  };
  // KI-Buttons
  main.querySelector("#ki-thema").onclick = () => kiOeffnen({ thema: t.id });
  main.querySelectorAll("[data-einfacher]").forEach((b) => (b.onclick = () => {
    const blk = t.bloecke[Number(b.dataset.einfacher)];
    kiOeffnen({ thema: t.id, modus: "einfacher", frage: `Erklär mir den Abschnitt „${blk.titel}“ einfacher.` });
  }));
  // Inhaltsverzeichnis: weich scrollen, ohne die Adresse zu ändern
  main.querySelectorAll("[data-ziel]").forEach((a) => (a.onclick = (e) => {
    e.preventDefault();
    document.getElementById(a.dataset.ziel)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }));
}

export function render(main, [id]) {
  if (id === "zettel") {
    main.innerHTML = `<a class="zurueck-link" href="#/lernen">← Alle Themen</a>
      <header class="kopf"><div><h1>Übungszettel zur SA</h1>
      <p>17 Fragen in der Reihenfolge des Blatts, sinngemäß formuliert. Antworte zuerst selbst und vergleiche dann mit der Musterlösung.</p></div></header>
      ${[[0,8,"Banken und Kredite"],[8,11,"Risiko und Versicherungen"],[11,17,"Investition"],[17,19,"Zwei Fälle aus der Lernstunde"]].map(([von,bis,titel]) =>
        `<section class="karte sa-gruppe"><h2>${titel}</h2>${zettel.slice(von,bis).map(([thema,frage,antwort],i) =>
          `<details class="sa-frage"><summary>${von<17 ? (von+i+1)+". " : ""}${frage}</summary><p>${antwort}</p><a href="#/lernen/${thema}">Thema nachlesen →</a></details>`).join("")}</section>`).join("")}
      <a class="btn" href="#/rechnen/planung">Eine Zeile selbst rechnen</a>`;
    return;
  }
  if (id === "kontrolle") {
    main.innerHTML = `<a class="zurueck-link" href="#/lernen">← Alle Themen</a>
      <header class="kopf"><div><h1>Kontrollfragen zur SA</h1>
      <p>Die Nummern entsprechen den 23 Lernzielen auf dem Kontrollblatt. Die Fragen sind nach Themen gruppiert. Antworte zuerst selbst und öffne dann den Lösungsvorschlag. Die tatsächliche SA kann andere Fälle enthalten.</p>
      <div class="zeile"><a class="btn" href="#/quiz/faelle">8 SA-Aufgaben üben</a>
      <a class="btn sekundaer" href="#/rechnen/planung">Investitionsplan üben</a></div>
      <p class="klein">Lottogewinn und SEPA stammen vom Kontrollblatt. Die sechs weiteren Fälle sind eigene Übungen. Alle Musterlösungen sind Lernhilfen.</p></div></header>
      ${sprungliste(themen)}
      ${themen.map((t,i) => `<section id="b${i}" class="karte sa-gruppe"><h2><a href="#/lernen/${t.id}">${t.titel} →</a></h2>${t.bloecke.at(-1).html}</section>`).join("")}`;
    spruengeAktivieren(main);
    return;
  }
  const t = id && themaById[id];
  if (t) themaSeite(main, t); else uebersicht(main);
}
