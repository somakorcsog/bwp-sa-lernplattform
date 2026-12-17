// Lernstoff für die BWP-Schularbeit am 21.12.2026
// Quelle jedes Blocks: "u" = aus dem Unterricht (Mitschrift), "e" = einfacher erklärt (Ergänzung zur Mitschrift),
// "b" = Ergänzung aus dem Schulbuch „Wirtschaft gestalten IV“ (Seitenangabe = gedruckte Buchseite).
// Typen: text, liste, begriffe, merksatz, fehler, sa (wichtig für die SA), beispiel, korrektur, hinweis

import { zettel } from "./zettel.js";
export const themen = [
  {
    id: "banken",
    nr: 1,
    titel: "Banken & Geschäftsmodell",
    kurz: "Warum Banken wichtig sind, wie sie Geld verdienen, worauf man bei Geldanlagen achtet.",
    farbe: "blau",
    datum: "08.10. / 15.10.",
    bloecke: [
      {
        typ: "text", quelle: "u", titel: "Banken und Kreditinstitute",
        html: `<p>Banken sind <strong>extrem wichtig für eine Volkswirtschaft</strong> („Schmierstoff“) und gleichzeitig <strong>extrem im Umbruch</strong> – wie kaum eine andere Branche.</p>
<ul>
<li>ca. <strong>75.000 Mitarbeiter</strong> der Banken in Österreich (Tendenz sinkend)</li>
<li>Welt ohne Banken: Man müsste sein Geld selbst aufbewahren (Geldtresor). Ein Gaskassier müsste etwa die Gasrechnung persönlich in bar einheben.</li>
<li>Weniger Filialen, mehr Selbstbedienung und Onlineberatung, mehr Gratisangebote für Jugendliche, weniger Bargeld und mehr Automatisierung. Weitere Themen sind KI-Beratung und der digitale Euro.</li>
</ul>`
      },
      {
        typ: "text", quelle: "e", titel: "Warum „Schmierstoff“?",
        html: `<p>Banken bringen das Geld der <strong>Sparer</strong> zu den <strong>Kreditnehmern</strong> (Haushalte und Unternehmen). Ohne diesen Geldfluss könnten viele Unternehmen nicht investieren und viele Menschen keine Wohnung finanzieren – die Wirtschaft würde „stocken“ wie ein Motor ohne Öl.</p>`
      },
      {
        typ: "liste", quelle: "u", titel: "Geschäftsmodell einer Bank",
        html: `<ol>
<li><strong>Aktivgeschäft</strong> = Kreditgeschäft</li>
<li><strong>Passivgeschäft</strong> = Geldanlagegeschäft</li>
<li><strong>Zahlungsverkehr</strong></li>
<li><strong>sonstige Dienstleistungen</strong> (z. B. Konzerte/Tickets, Geldtresor)</li>
</ol>
<p>① + ② → die Bank verdient an der <strong>Zinsdifferenz</strong>.<br>③ + ④ → <strong>gebührenfinanziert</strong>.</p>`
      },
      {
        typ: "merksatz", quelle: "e", titel: "Wer schuldet wem Geld?",
        html: `<p><strong>Aktivgeschäft</strong> · Die Bank vergibt einen Kredit. Der Kunde schuldet der Bank Geld. Die Bank hat eine Forderung.</p><p><strong>Passivgeschäft</strong> · Eine Kundin legt Geld auf ein Sparbuch. Die Bank schuldet ihr das Guthaben. Die Bank hat eine Verbindlichkeit.</p>`
      },
      {
        typ: "beispiel", quelle: "u", titel: "Bilanz der Bank (Tafelbild)",
        html: `<div class="bilanz"><div class="bilanz-kopf"><span>A</span><span>P</span></div>
<div class="bilanz-body"><div>Forderungen 2.000,– <small>(Kredit)</small></div><div>Verbindlichkeiten 2.000,– <small>(Einlage)</small></div></div></div>`
      },
      {
        typ: "text", quelle: "e", titel: "So liest du das Tafelbild",
        html: `<ul>
<li>Vergibt die Bank einen <strong>Kredit</strong>, bekommt sie das Geld später zurück → <strong>Forderung</strong> → steht auf der <strong>Aktivseite</strong> → darum „Aktivgeschäft“.</li>
<li>Legt ein Kunde Geld bei der Bank an (<strong>Einlage</strong>), schuldet die Bank ihm dieses Geld → <strong>Verbindlichkeit</strong> → steht auf der <strong>Passivseite</strong> → darum „Passivgeschäft“.</li>
<li>Für Kredite verlangt die Bank <strong>höhere Zinsen</strong>, als sie für Einlagen zahlt. Der Unterschied ist die <strong>Zinsdifferenz</strong> oder Zinsspanne. Beispiel: 5 % Kreditzins minus 2 % Einlagenzins ergeben 3 Prozentpunkte. Für den Gewinn zählen auch Kosten und Kreditausfälle.</li>
</ul>`
      },
      {
        typ: "begriffe", quelle: "u", titel: "Geldanlagekriterien (15.10.)",
        items: [
          ["Rendite", "Wie viel Ertrag (Zinsen, Kursgewinne) bringt die Anlage?"],
          ["Risiko", "Wie sicher ist das Geld? Kann man etwas verlieren?"],
          ["ethische / soziale Kriterien", "z. B. Black-List / White-List: Firmen oder Branchen ausschließen (Black-List) oder bewusst auswählen (White-List)."],
          ["laufende Gebühren / Kosten", "Was kostet die Anlage jedes Jahr (Depotgebühr, Verwaltung …)?"],
          ["Stückelung", "In welchen Beträgen kann man anlegen (z. B. schon ab 50 € oder erst ab 10.000 €)?"],
          ["Flexibilität", "Wie schnell und ohne Nachteil komme ich wieder an mein Geld?"],
          ["Anonymität", "Wie viel muss ich über mich preisgeben?"]
        ],

      },
      {
        typ: "merksatz", quelle: "u", titel: "Einlagensicherung",
        html: `<p>Pro Person, pro Bank: <strong>100.000 €</strong> Sicherheitsgarantie.</p>`
      },
      {
        typ: "text", quelle: "b", titel: "Was ist gesichert – und was nicht? (Buch S. 22)",
        html: `<p>Gesichert sind <strong>Spareinlagen</strong> (Konto, Sparbücher, Termineinlagen …) bis 100.000 € pro Person (bzw. Unternehmen) und Bank – auch wenn die Bank in Konkurs geht. Kursverluste bei Wertpapieren wie Aktien, Anleihen oder Fonds fallen nicht unter die Einlagensicherung.</p>
<p class="klein">Beispiel für die reguläre Grenze: 60.000 € am Konto und 50.000 € am Sparbuch bei derselben Bank ergeben zusammen 110.000 €. Davon sind grundsätzlich 100.000 € gesichert.</p>`
      },
      {
        typ: "sa", quelle: "e", titel: "Wichtig für die SA",
        html: `<ul><li>Die 4 Geschäftsbereiche nennen und zuordnen können: Zinsdifferenz (Aktiv/Passiv) vs. gebührenfinanziert (Zahlungsverkehr, sonstige Dienste).</li>
<li>Aktivgeschäft = Kredit = Forderung (Aktivseite); Passivgeschäft = Einlage = Verbindlichkeit (Passivseite).</li>
<li>Alle 7 Geldanlagekriterien aufzählen können.</li>
<li>Einlagensicherung: 100.000 € pro Person und Bank.</li></ul>`
      }
    ]
  },

  {
    id: "privat",
    nr: 2,
    titel: "Bankgeschäfte von Privatkunden",
    kurz: "Zahlungsverkehr, Geldanlage, Finanzierung und sonstige Dienste für Privatpersonen.",
    farbe: "gruen",
    datum: "09.10.",
    bloecke: [
      {
        typ: "text", quelle: "b", titel: "Überblick (Buch S. 16)",
        html: `<div class="haus">
<div class="haus-dach">Bankgeschäfte von Privatkunden</div>
<div class="haus-saeulen">
<div><strong>Zahlungsverkehr</strong><span>Kontoführung · E-Banking (insb. Überweisungen) · Dauerauftrag · Einziehungsauftrag · Bankomatkarte · Kreditkarte*</span></div>
<div><strong>Geldanlage</strong><span>Sparbücher · Sparkarten · Bausparen* · Kapitalsparen · Vermögensverwaltung („private banking“) und Wertpapiere*</span></div>
<div><strong>Finanzierung</strong><span>Kontoüberziehung · Privat-/Konsumkredit · Wohn-/Hypothekarkredit · Bauspardarlehen* · Leasing*</span></div>
<div><strong>Sonstige Dienste</strong><span>Versicherungen* · An-/Verkauf von Fremdwährungen · Schließfach, Safe · Ticketverkauf* und Veranstaltungen</span></div>
</div></div>
<p class="klein">* Diese Geschäfte werden durch Banken <strong>vermittelt</strong>, dafür erhalten sie eine <strong>Provision</strong>.</p>`
      },
      {
        typ: "begriffe", quelle: "u", titel: "Zahlungsverkehr",
        intro: "Zahlungsverkehr = Geld von einer Person zur anderen (oder zu einer Firma) – alle Leistungen rund um Transaktionen von Geldmitteln zwischen Personen, Banken und Firmen.",
        items: [
          ["Kontoführung", "Die Bank verwaltet dein Konto. Du kannst Geld einzahlen, abheben und sehen, wie viel du hast."],
          ["E-Banking (insb. für Überweisungen)", "Über Handy/Computer deine Bankgeschäfte erledigen, ohne zur Bank zu müssen. Überweisen = Geld von einem zum anderen Konto schicken."],
          ["Dauerauftrag", "Regelmäßig automatisch einen bestimmten Betrag überweisen (z. B. monatlich) → jedes Monat 20 € aufs Sparkonto. Den Betrag bestimmst du selbst."],
          ["Einziehungsauftrag", "Eine Firma darf Geld für eine Rechnung von deinem Konto abbuchen (nur mit SEPA-Lastschrift). Man muss nicht jedes Mal selbst zahlen (z. B. Handyrechnung)."],
          ["Bankomatkarte", "Geld abheben und in Geschäften bezahlen; das Geld wird direkt vom Konto abgezogen. Schon vor 18 Jahren möglich."],
          ["Kreditkarte", "Bezahlen; die Zahlungen werden gesammelt und später vom Konto abgebucht → z. B. im Internet, im Ausland."]
        ]
      },
      {
        typ: "merksatz", quelle: "u", titel: "Dauerauftrag ≠ Einziehungsauftrag",
        html: `<p><strong>Dauerauftrag:</strong> Ich selbst überweise regelmäßig einen <strong>fixen Betrag</strong> (selbst bestimmt).<br><strong>Einziehungsauftrag:</strong> Die <strong>Firma</strong> holt sich den Rechnungsbetrag von meinem Konto (Betrag kann sich ändern, z. B. Handyrechnung).</p>`
      },
      {
        typ: "begriffe", quelle: "u", titel: "Geldanlage",
        intro: "Geldanlage = du sparst/investierst Geld, damit es sicher aufbewahrt wird oder mehr wird.",
        items: [
          ["Sparbuch", "Für alle; Geld bei der Bank sparen (aufbewahren), möglicherweise Zinsen (+)."],
          ["Sparkarte", "Ermöglicht dir, auf dein Sparkonto zuzugreifen; Karte zum Ein- und Auszahlen."],
          ["Bausparen", "Geld auf einen Bausparer geben, üblicherweise sechs Jahre sparen. Die Bausparkasse zahlt Zinsen, der Staat kann eine Prämie gewähren (z. B. 100 €/Monat oder 1× alles)."],
          ["Kapitalsparen", "📗 Buch S. 22: Sparbuch mit Bindungsdauer als Sonderform – man zahlt einen Betrag auf einmal ein (Einmalerlag). Höhere Verzinsung, Bindungsdauer z. B. 6, 12, 24, 36 Monate; bei frühzeitiger Behebung Vorschusszinsen.", "b"],
          ["Vermögensverwaltung (private banking) / Wertpapiere", "Persönliche Beratung. Vermögensverwaltung: Fachleute kümmern sich um das angelegte Geld und entscheiden (wie vereinbart), wie investiert wird. Wertpapiere → Anlagen wie Aktien/Anleihen (Wert kann steigen ↑ oder fallen ↓)."]
        ],

      },
      {
        typ: "text", quelle: "b", titel: "Bausparen genauer (Buch S. 22)",
        html: `<ul><li>Bis zu einer Einzahlung von <strong>1.200 € jährlich</strong> gibt es neben den Zinsen eine <strong>staatliche Prämie</strong> (passt zu den 100 €/Monat aus dem Unterricht).</li>
<li>Nach 6 Jahren kann man über das Geld verfügen. Wer den Vertrag <strong>vorzeitig kündigt</strong>, verliert die staatliche Prämie.</li>
<li>Wird das Geld für Wohnraum, Weiterbildung oder Pflege verwendet, bekommt man ein günstiges <strong>Bauspardarlehen</strong>.</li></ul>`
      },
      {
        typ: "begriffe", quelle: "u", titel: "Finanzierung",
        intro: "Finanzierung = Geld als Kredit bekommen, um etwas zu bezahlen → zurückzahlen + Zinsen.",
        items: [
          ["Kontoüberziehung", "Du gibst mehr Geld aus, als auf dem Konto ist; die Bank erlaubt das bis zu einem bestimmten Limit (+ Zinsen)."],
          ["Privat- oder Konsumkredit", "Geld von der Bank leihen für private Dinge, in Raten zurückzahlen (+ Zinsen) → z. B. Waschmaschine."],
          ["Wohn- oder Hypothekarkredit", "Langfristiges Leihen von Geld für Kauf/Bau eines Hauses → das Haus ist die Sicherheit für die Bank."],
          ["Bauspardarlehen", "📗 Buch S. 22/24: günstiges Darlehen der Bausparkassen für Wohnzwecke (z. B. Kauf oder Neubau), auch für Weiterbildung oder Pflege. Bis 180.000 € pro Person; Voraussetzungen: Mindestansparzeit, mind. 20 % Eigenmittel.", "b"],
          ["Leasing", "Nutzung gegen Gebühr (monatlich), man ist kein Eigentümer; was am Ende passiert, hängt vom Vertrag ab → z. B. Auto um 300 € pro Monat, der Vertrag kann Vollkasko verlangen."]
        ],

      },
      {
        typ: "text", quelle: "b", titel: "Hypothekarkredit genauer (Buch S. 24)",
        html: `<p>Zur Sicherung wird für die Bank ein <strong>Pfandrecht im Grundbuch</strong> eingetragen. Zahlt der Kreditnehmer nicht zurück, kann die Liegenschaft öffentlich versteigert werden und die Bank erhält den Erlös.</p>`
      },
      {
        typ: "begriffe", quelle: "u", titel: "Sonstige Dienste",
        intro: "Sonstige Dienste = zusätzliche Angebote.",
        items: [
          ["Versicherungen", "Schützen mich vor bestimmten finanziellen Schäden: Ich zahle einen Beitrag → die Versicherung übernimmt z. B. bei einem Unfall die vereinbarten Kosten."],
          ["An- & Verkauf von Fremdwährungen", "Bei der Bank z. B. € in Yen umwechseln, mit dem geltenden Wechselkurs und manchmal Gebühren."],
          ["Schließfach / Safe", "Einen sicheren Aufbewahrungsplatz bei der Bank mieten."],
          ["Ticketverkauf & Veranstaltungen", "Über das Bankservice eine Eintrittskarte / ein Konzertticket kaufen."]
        ]
      },
      {
        typ: "fehler", quelle: "e", titel: "Typische Fehler",
        html: `<ul><li>Bankomatkarte und Kreditkarte verwechseln: Bankomatkarte bucht <strong>sofort</strong> ab, Kreditkarte <strong>sammelt</strong> und bucht später ab.</li>
<li>Beim Leasing ist man <strong>nicht</strong> Eigentümer.</li>
<li>Bausparen (Geldanlage) und Bauspardarlehen (Finanzierung) gehören in verschiedene Säulen.</li></ul>`
      },
      {
        typ: "sa", quelle: "e", titel: "Wichtig für die SA",
        html: `<p>Diese Begriffe sind die „Begriffsseite“ des Kapitels: Du solltest zu <strong>jedem</strong> Begriff sagen können, in welche Säule er gehört und was er bedeutet.</p>`
      }
    ]
  },

  {
    id: "firmen",
    nr: 3,
    titel: "Bankgeschäfte von Firmenkunden",
    kurz: "Was Unternehmen bei Banken nutzen – inkl. Factoring und Bankgarantien.",
    farbe: "violett",
    datum: "10.10. / 22.10.",
    bloecke: [
      {
        typ: "text", quelle: "b", titel: "Überblick (Buch S. 18)",
        html: `<div class="haus">
<div class="haus-dach">Bankgeschäfte von Firmenkunden</div>
<div class="haus-saeulen">
<div><strong>Zahlungsverkehr</strong><span>Kontoführung · E-Banking, insb. für Überweisungen · Abwicklung der Einzugsverfahren · Zahlungssysteme und E-Payment-Verfahren · Einzahlung in den Tag-/Nachttresor</span></div>
<div><strong>Geldanlage</strong><span>Termineinlagen · Betriebliche Vorsorgeprodukte* · Vermögensverwaltung (z. B. Stiftungen)*</span></div>
<div><strong>Finanzierung</strong><span>Kontokorrentkredit · Investitions-/Betriebsmittelkredit · Fremdwährungskredit · Exportfinanzierung · Leasing* · Factoring* · Emission von Unternehmensanleihen und Aktien (Börsengang)*</span></div>
<div><strong>Sonstige Dienste</strong><span>Beratungen: Unternehmensgründung, Förderung · Ausstellung von Bankgarantien · Abwicklung von Akkreditivgeschäften · Finanzplanung</span></div>
</div></div>
<p class="klein">* Diese Geschäfte werden durch Banken vermittelt, dafür erhalten sie eine Provision.</p>`
      },
      {
        typ: "begriffe", quelle: "u", titel: "Zahlungsverkehr",
        items: [
          ["Kontoführung", "Die Bank verwaltet das Konto; man kann abheben, einzahlen, den Kontostand sehen …"],
          ["E-Banking", "Bankgeschäfte am Computer/Handy erledigen (z. B. Überweisung)."],
          ["Abwicklung der Einzugsverfahren", "Die Bank zieht Geld von den Konten der Kunden ein."],
          ["Zahlungssysteme & E-Payment-Verfahren", "📗 Buch S. 18: z. B. Bankomatkassen oder E-Payment-Systeme, damit Kunden bargeldlos bezahlen können.", "b"],
          ["Einzahlung in Tag-/Nachttresor", "Die Firma kann Bareinnahmen bei der Bank einzahlen, auch wenn diese geschlossen hat."]
        ],

      },
      {
        typ: "begriffe", quelle: "u", titel: "Geldanlage",
        items: [
          ["Termineinlagen", "Die Firma legt Geld für eine bestimmte Zeit bei der Bank an und erhält Zinsen."],
          ["Betriebliche Vorsorgeprodukte", "📗 Buch S. 18: Unternehmen sparen Geld z. B. für Betriebspensionen (Pensionen für ihre Mitarbeiter). Das Buch erklärt den Begriff nicht genauer.", "b"],
          ["Vermögensverwaltung (z. B. Stiftungen)", "Die Bank verwaltet das Vermögen der Firma und legt es nach vereinbarten Zielen an."]
        ],

      },
      {
        typ: "begriffe", quelle: "u", titel: "Finanzierung",
        items: [
          ["Kontokorrentkredit", "Die Firma darf das Konto bis zu einem vereinbarten Limit überziehen – für kurzfristig benötigtes Geld."],
          ["Investitionskredit", "Die Firma leiht sich Geld, um z. B. neue Maschinen zu kaufen."],
          ["Betriebsmittelkredit", "Die Firma leiht sich Geld, um z. B. Gehälter oder Waren zu bezahlen (laufende Kosten)."],
          ["Fremdwährungskredit", "Die Firma nimmt einen Kredit in einer anderen Währung auf."],
          ["Exportfinanzierung", "Die Bank hilft der Firma, ihre Verkäufe ins Ausland zu finanzieren."],
          ["Factoring", "Die Firma verkauft offene Kundenrechnungen an einen Anbieter und erhält schneller Geld."],
          ["Emission von Unternehmensanleihen", "Die Firma leiht sich Geld von Anlegern und zahlt es später mit Zinsen zurück."],
          ["Leasing im Betrieb", "Beispiel zur Übersicht auf Buch S. 18: Eine Bäckerei nutzt einen Lieferwagen gegen monatliche Raten. Eigentümer bleibt während der Laufzeit der Leasinggeber. Was danach passiert, regelt der Vertrag.", "b"],
          ["Aktienemission und Börsengang", "Erklärung zur Übersicht auf Buch S. 18: Gibt eine AG neue Aktien aus, erhält sie Eigenkapital. Käufer erwerben Anteile am Unternehmen. Bei einer Anleihe geben Anleger der Firma dagegen einen Kredit. Ein Börsengang ist die erstmalige Einführung der Aktien an der Börse. Eine AG kann auch später neue Aktien ausgeben.", "b"]
        ]
      },
      {
        typ: "text", quelle: "b", titel: "Fremdwährungskredit – Risiken (Buch S. 24)",
        html: `<p>Ein Kredit in einer anderen Währung wirkt günstig, wenn dort das Zinsniveau niedriger ist. Es gibt aber mehrere Risiken, z. B. <strong>Zinsanstieg</strong> und <strong>Wechselkursschwankung</strong>.</p>`
      },
      {
        typ: "begriffe", quelle: "u", titel: "Sonstige Dienste",
        items: [
          ["Beratung zur Unternehmensgründung", "Die Bank berät Menschen, die eine Firma gründen wollen."],
          ["Förderung", "Die Bank informiert Firmen über mögliche Förderungen / hilft bei der Finanzierung."],
          ["Ausstellung von Bankgarantien", "Die Bank verspricht, vereinbarte Beträge zu zahlen, falls die Firma ihre Verpflichtungen nicht erfüllt."],
          ["Abwicklung von Akkreditivgeschäften", "Die Bank sorgt dafür, dass die Firma das vereinbarte Geld bekommt."],
          ["Finanzplanung", "Plant, wie viel Geld eine Firma einnimmt/ausgibt und in Zukunft braucht."]
        ]
      },
      {
        typ: "text", quelle: "u", titel: "Bankprodukte für Unternehmenskunden (22.10.)",
        html: `<p><strong>Factoring:</strong> Forderungen (Rechnungen) verkaufen – die Bank als <strong>„Geldeintreiber“</strong>.</p>
<p><strong>Garantie:</strong> Verkäufer (VK) liefert das Produkt an den Einkäufer/Käufer (EK), der EK zahlt Geld. Die Bank sichert eine Seite ab und <strong>bekommt dafür eine Provision</strong>.</p>
<div class="garantien">
<div class="garantie-box"><strong>Zahlungsgarantie</strong>
<svg viewBox="0 0 220 90" role="img" aria-label="Zahlungsgarantie: Die Bank sichert den Verkäufer bei Zahlungsausfall ab"><text x="20" y="80">VK</text><text x="180" y="80">EK</text><text x="95" y="18">Bank</text>
<line x1="45" y1="72" x2="170" y2="72" class="pfeil"/><text x="85" y="66" class="mini">Produkt →</text>
<line x1="110" y1="24" x2="35" y2="62" class="pfeil-b"/><text x="20" y="42" class="mini">Geld</text></svg>
<span>Zahlt der Käufer nicht, kann der <strong>Verkäufer</strong> unter den Garantiebedingungen Geld von der Bank verlangen.</span></div>
<div class="garantie-box"><strong>Liefergarantie</strong>
<svg viewBox="0 0 220 90" role="img" aria-label="Liefergarantie: Die Bank sichert den Käufer bei ausbleibender Lieferung finanziell ab"><text x="20" y="80">VK</text><text x="180" y="80">EK</text><text x="95" y="18">Bank</text>
<line x1="45" y1="72" x2="170" y2="72" class="pfeil"/><text x="85" y="66" class="mini">← Geld</text>
<line x1="120" y1="24" x2="185" y2="62" class="pfeil-b"/><text x="160" y="42" class="mini">Lieferung</text></svg>
<span>Bleibt die Lieferung aus, kann der <strong>Käufer</strong> unter den Garantiebedingungen Geld von der Bank verlangen. Die Bank liefert die Ware nicht selbst.</span></div>
</div>`
      },
      {
        typ: "text", quelle: "e", titel: "Garantien einfach erklärt",
        html: `<ul><li><strong>Zahlungsgarantie:</strong> Der Verkäufer hat Angst, dass der Käufer nicht zahlt. Die Bank des Käufers verspricht: „Wenn er nicht zahlt, zahlen wir.“ Begünstigt ist der <strong>Verkäufer</strong>.</li>
<li><strong>Liefergarantie:</strong> Der Käufer hat Angst, dass der Verkäufer nicht liefert (z. B. nach einer Anzahlung). Die Bank verspricht dem <strong>Käufer</strong> Geld, falls nicht geliefert wird. Das Buch (S. 37) zeigt dazu ein Beispiel: Die Bank zahlt dem Käufer bis 3.000 €, wenn der Verkäufer seine Lieferpflicht nicht erfüllt.</li>
<li>Für dieses Versprechen verlangt die Bank eine <strong>Provision</strong>.</li></ul>`
      },
      {
        typ: "sa", quelle: "e", titel: "Wichtig für die SA",
        html: `<ul><li>Alle Begriffe der Übersicht den 4 Säulen zuordnen und erklären.</li>
<li>Factoring = offene Rechnungen verkaufen → schneller Geld.</li>
<li>Zahlungs- vs. Liefergarantie: Wer ist geschützt? Wer zahlt der Bank die Provision?</li>
<li>Kontokorrentkredit (kurzfristig, Limit) vs. Investitionskredit (Maschinen) vs. Betriebsmittelkredit (laufende Kosten).</li></ul>`
      }
    ]
  },

  {
    id: "kredit",
    nr: 4,
    titel: "Kredit & Kreditprozess",
    kurz: "In 5 Schritten zum besten Kredit – mit Tipps, Verbraucherschutz und Rechenschema.",
    farbe: "tuerkis",
    datum: "",
    bloecke: [
      {
        typ: "text", quelle: "u", titel: "Was ist der „beste“ Kredit?",
        html: `<p>Ein guter Kredit hat: <strong>hohe Summe</strong>, ist <strong>flexibel</strong>, <strong>wenig Zinsen</strong>, einen <strong>fixen Zinssatz</strong> und <strong>Sicherheit</strong>.</p>`
      },
      {
        typ: "liste", quelle: "u", titel: "Kreditprozess – 5 Schritte zum besten Kredit",
        html: `<ol class="schritte">
<li><strong>Realistischen Finanzbedarf ermitteln</strong> (wie viel €?)</li>
<li><strong>Haushaltsplan erstellen</strong> (max. mögliche Kreditrate – kann ich mir das leisten und zurückzahlen?)</li>
<li><strong>Angebote einholen + vergleichen</strong> (Effektivzinssatz)</li>
<li><strong>Sicherheiten überlegen</strong></li>
<li><strong>Kreditvertrag prüfen & verhandeln</strong></li>
</ol>`
      },
      {
        typ: "text", quelle: "b", titel: "Rechenschema zu Schritt 1 und 2 (Buch S. 26)",
        html: `<div class="rechenschema"><p><strong>Finanzierungsbedarf:</strong></p>
<pre>  Kaufpreis (abzüglich des ausverhandelten Rabatts)
– Eigenmittel (Sparguthaben, …)
= Finanzierungsbedarf (erforderliche Auszahlungssumme)</pre>
<p><strong>Haushaltsplan („Budget-Check“):</strong></p>
<pre>  Summe der monatlichen Einnahmen (insb. Lohn, Gehalt)
– Summe der monatlichen Ausgaben (fixe und variable)
= Zwischensumme (= frei verfügbares Einkommen)
– Sicherheitsreserve (ca. 1/3 des frei verfügbaren Einkommens)
= maximale monatliche Kreditrate</pre></div>
<p class="klein">Laut Buch sollte ein Sicherheitspolster (etwa 30 %) für unregelmäßige und ungeplante Ausgaben bleiben (z. B. Urlaub, Kfz-Reparaturen). Übungen dazu findest du im Bereich „Rechnen“.</p>`
      },
      {
        typ: "beispiel", quelle: "u", titel: "Kreditrate (Beispiel aus dem Unterricht)",
        html: `<p>Du leihst dir 110.000 € für 15 Jahre. Wie viel zahlst du monatlich zurück, wenn du Zinsen und Gebühren außer Acht lässt?</p>`
      },
      {
        typ: "merksatz", quelle: "e", titel: "Monatsrate ohne Zinsen",
        html: `<p>15 × 12 = 180 Monate. Teile den Kreditbetrag durch die Anzahl der Monate.</p><p>110.000 € ÷ 180 ≈ <strong>611,11 € pro Monat</strong>. Das ist die reine Tilgung. Zinsen und Gebühren erhöhen die Gesamtkosten.</p>`
      },
      {
        typ: "liste", quelle: "u", titel: "Tipps zu Schritt ③ „Angebote einholen“",
        html: `<ul class="ausrufe">
<li><strong>Gute Sicherheit</strong> (für die Bank) = billiger Kredit (z. B. Eltern unterschreiben mit)</li>
<li><strong>Kurze Laufzeiten</strong> = in Summe billiger</li>
<li>Kredite nur für <strong>wertbeständige Dinge</strong> aufnehmen (Haus ✓, Urlaub ✗)</li>
<li>Immer <strong>mehrere Kreditangebote</strong> einholen</li>
<li>Über <strong>Verbraucherschutzregeln</strong> genau Bescheid wissen:
  <ul><li>einheitliche Angaben sind Pflicht (z. B. Gesamtkosten, Effektivzinssatz …) – der <strong>Effektivzinssatz enthält alle Kosten → Vergleich!</strong></li>
  <li><strong>Rücktritt bei gewöhnlichen Konsumkrediten = 14 Tage</strong></li>
  <li>alle Details müssen vorab <strong>schriftlich</strong> vorliegen</li></ul></li>
<li><strong>Verhandlungsspielraum</strong> kennen & nutzen:
  <ul><li>Auftreten & Vorbereitung</li><li>Bedarf ganz klar beschreiben</li><li>Nebenkosten abfragen (z. B. Gebühren)</li><li>Optionen kennen</li></ul></li>
</ul>`
      },
      {
        typ: "text", quelle: "b", titel: "Ergänzungen aus dem Buch (S. 24, 28)",
        html: `<ul><li>Das <strong>Rücktrittsrecht von 14 Tagen</strong> gilt ohne Angabe von Gründen – <strong>Ausnahme: Hypothekarkredite</strong>.</li>
<li>Kürzere Laufzeit: Je geringer die monatliche Zahlung, desto länger ist die Laufzeit und desto höher sind Zinskosten und Gesamtkosten.</li>
<li>„Feiern Sie nicht, wenn Sie einen Kredit erhalten haben, sondern wenn Sie z. B. die Hälfte bereits zurückgezahlt haben.“</li></ul>`
      },
      {
        typ: "fehler", quelle: "e", titel: "Typische Fehler",
        html: `<ul><li>Angebote nur nach dem <em>Nominal</em>zinssatz vergleichen – verglichen wird mit dem <strong>Effektivzinssatz</strong>, weil er alle Kosten enthält.</li>
<li>Die Reihenfolge der 5 Schritte vertauschen: Zuerst kommt der <strong>Bedarf</strong>, dann der <strong>Haushaltsplan</strong>, erst dann Angebote.</li></ul>`
      },
      {
        typ: "sa", quelle: "e", titel: "Wichtig für die SA",
        html: `<ul><li>Die 5 Schritte in der richtigen Reihenfolge.</li><li>Tipps zum Kredit begründen können (z. B. warum kurze Laufzeit billiger ist).</li><li>Verbraucherschutz: einheitliche Angaben, Effektivzinssatz, 14 Tage Rücktritt, alles schriftlich.</li></ul>`
      }
    ]
  },

  {
    id: "macht",
    nr: 5,
    titel: "Macht der Banken",
    kurz: "Politischer Einfluss, Vernetzung mit der Wirtschaft und „Too big to fail“.",
    farbe: "indigo",
    datum: "05.11.",
    bloecke: [
      {
        typ: "liste", quelle: "u", titel: "Drei Aussagen aus dem Unterricht",
        html: `<ol>
<li>Banken sind <strong>politische Einflussfaktoren</strong>.</li>
<li>Banken sind <strong>extrem mit der Wirtschaft vernetzt</strong>, weil sie viele <strong>Beteiligungen</strong> bei Firmen besitzen.</li>
<li>Banken sind <strong>„Too big to fail“</strong>: Der Staat hat Angst, sie fallen zu lassen, weil sonst ein <strong>wirtschaftlicher Infarkt</strong> droht.<br>Beispiele: <strong>Hypo Vorarlberg, BAWAG, Hypo Alpe Adria</strong></li>
</ol>`
      },
      {
        typ: "text", quelle: "u", titel: "Beispiel Hypo Vorarlberg (laut Unterricht, mündlich)",
        html: `<p>Am Beispiel der Hypo Vorarlberg und der Kredite im Umfeld von René Benko lässt sich das <strong>Ausfallrisiko</strong> erklären. Kann ein großer Kreditnehmer nicht zurückzahlen, kann die Bank viel Geld verlieren.</p>
<p class="klein">Überlege, warum ein Ausfall besonders schwer wiegt, wenn ein großer Teil der Kredite an wenige Unternehmen geht.</p>`
      },
      {
        typ: "text", quelle: "e", titel: "Die anderen zwei Beispiele (Ergänzung)",
        html: `<ul><li><strong>BAWAG:</strong> gehörte früher dem Österreichischen Gewerkschaftsbund (ÖGB); nach einem großen Skandal 2006 brauchte sie eine Haftung des Staates.</li>
<li><strong>Hypo Alpe Adria:</strong> Kärntner Landesbank; das Land Kärnten haftete für sehr hohe Summen. 2009 wurde sie vom Staat übernommen (verstaatlicht).</li></ul>
<p class="klein">Vergleiche die Formen staatlicher Unterstützung. Bei einer Haftung steht der Staat für bestimmte Verpflichtungen ein. Bei einer Verstaatlichung übernimmt er Eigentum.</p>`
      },
      {
        typ: "text", quelle: "e", titel: "„Too big to fail“ einfach erklärt",
        html: `<p>Wörtlich: „zu groß, um zu scheitern“. Eine Bank ist so groß und mit so vielen Firmen, Sparern und anderen Banken verbunden, dass ihre Pleite eine Kettenreaktion auslösen würde. Das kann den Staat zum Eingreifen bewegen. Eine Rettung ist nicht garantiert.</p>`
      },
      {
        typ: "sa", quelle: "e", titel: "Wichtig für die SA",
        html: `<p>Die 3 Aussagen erklären und die 3 Banken als Beispiele für „Too big to fail“ nennen können.</p>`
      }
    ]
  },

  {
    id: "risiko",
    nr: 6,
    titel: "Risiko & Risikomanagement",
    kurz: "Was ein Risiko ist und welche 4 Strategien es gibt.",
    farbe: "gelb",
    datum: "09.11.",
    bloecke: [
      {
        typ: "merksatz", quelle: "u", titel: "Formel aus dem Unterricht",
        html: `<p class="formel">Gefahr × Eintrittswahrscheinlichkeit = Risiko</p><p>Merksatz aus der Lernstunde. Die Gefahr ist eine mögliche Schadensquelle. Für eine Rechnung setzt du das Schadensausmaß ein. Bei 10 % Wahrscheinlichkeit und 2.000 € Schaden beträgt der erwartete Schaden 0,10 × 2.000 € = 200 €. Frage dich beim Einstufen, wie wahrscheinlich der Schaden ist und wie groß er wäre. Ein kurzer Schauer und ein Unwetter haben bei einer Wanderung unterschiedliche Folgen. Den Regen selbst kannst du nicht beeinflussen, deine Planung schon.</p><p><strong>Eine Firma liefert auf Rechnung.</strong> Sie kann das Ausfallrisiko vermeiden, indem sie nur gegen Vorkasse liefert. Eine Anzahlung vermindert den offenen Betrag. Eine Zahlungsgarantie sichert ihn gegen Provision ab. Bei einem kleinen Restbetrag kann die Firma das Risiko auch selbst tragen.</p>`
      },
      {
        typ: "text", quelle: "e", titel: "Was heißt das?",
        html: `<p>Eine Gefahr allein ist noch kein großes Risiko. Erst wenn man auch bedenkt, <strong>wie wahrscheinlich</strong> sie eintritt, kann man das Risiko einschätzen. Beispiel: Ein Blitzschlag ist gefährlich, aber sehr unwahrscheinlich.</p>`
      },
      {
        typ: "text", quelle: "u", titel: "Risikopyramide · beachten oder managen",
        html: `<div class="zwei-spalten"><div><strong>beachten</strong><br>nicht beeinflussbar</div><div><strong>managen</strong><br>mit Strategien</div></div>`
      },
      {
        typ: "liste", quelle: "u", titel: "Vorgehen beim Risikomanagement",
        html: `<ol class="schritte">
<li><strong>Risiko identifizieren</strong> (z. B. Regen)</li>
<li><strong>Risiko einstufen</strong> (wie stark?)</li>
<li><strong>Risiko managen</strong>:
<ul><li><strong>Vermeiden</strong></li><li><strong>Vermindern</strong></li><li><strong>Versichern</strong> bzw. absichern (z. B. Garantie/Versicherung – kostet Geld)</li><li><strong>Ertragen</strong></li></ul></li>
</ol>`
      },
      {
        typ: "begriffe", quelle: "b", titel: "Die 4 Strategien im Buch (S. 52)",
        items: [
          ["1. Risiko vermeiden", "Ganz oder teilweise auf das Ziel verzichten. Beispiel: Clemens fährt Motorrad nur im Sommer – im Winter bleibt es stehen."],
          ["2. Risiko vermindern", "Maßnahmen zur Gefahrenverhütung bzw. Schadensbegrenzung. Beispiel: angepasste Fahrweise und gute Motorradbekleidung."],
          ["3. Risiko absichern", "Abschluss einer Versicherung. Nicht alle Gefahren können vermieden oder vermindert werden; die Versicherung begrenzt manche Folgen. Beispiel: Die Krankenversicherung zahlt die Spitalskosten nach einem Unfall."],
          ["4. Risiko selbst tragen", "Risiken, die man nicht vermeiden, vermindern oder absichern kann, muss man selbst tragen. Ziel ist nicht, Risiken ganz auszuschalten, sondern kontrolliert damit umzugehen."]
        ],
        hinweis: "Ertragen bedeutet, das Risiko selbst zu tragen. Beispiel: Du gehst trotz möglichem Nieselregen los und nimmst in Kauf, nass zu werden."
      },
      {
        typ: "sa", quelle: "e", titel: "Wichtig für die SA",
        html: `<p>Die 3 Schritte und die 4 Strategien in der richtigen Reihenfolge nennen und zu einer Situation passende Maßnahmen finden können.</p>`
      }
    ]
  },

  {
    id: "versicherung",
    nr: 7,
    titel: "Versicherungen",
    kurz: "Sozial- vs. Individualversicherung, Versicherungsarten, Unter-/Überversicherung, Pflichten, Gastvortrag.",
    farbe: "rot",
    datum: "09.11. / 16.11. / 23.11.",
    bloecke: [
      {
        typ: "text", quelle: "b", titel: "Grundgedanke (Buch S. 56)",
        html: `<p>Versichern heißt: Die Folgen eines Risikos, das viele Menschen ähnlich betrifft, werden <strong>auf die Schultern vieler verteilt</strong> (Risikogemeinschaft). Der Versicherte zahlt Beiträge bzw. Prämien, um das Risiko „abzuwälzen“; im Schadensfall zahlt der Versicherer die Versicherungssumme (bzw. einen Teil).</p>`
      },
      {
        typ: "tabelle", quelle: "u", titel: "Sozialversicherung vs. Individualversicherung",
        html: `<table class="vergleich"><thead><tr><th></th><th>Sozialversicherung</th><th>Individualversicherung</th></tr></thead><tbody>
<tr><th>Beispiele</th><td>Kranken-, Pensions-, Unfall-, Arbeitslosenversicherung</td><td>Feuer-, private Kranken-/Pensions-, Unfall-, Diebstahl-, Kfz-, Rechtsschutzversicherung</td></tr>
<tr><th>Abschluss</th><td><strong>Pflicht</strong></td><td><strong>freiwillig</strong></td></tr>
<tr><th>Regelung</th><td>gesetzlich geregelt</td><td>vertraglich geregelt</td></tr>
<tr><th>Prinzip</th><td>soziales Prinzip</td><td>wirtschaftliches Prinzip</td></tr>
<tr><th>Finanzierung</th><td>staatliche Zuschüsse</td><td>prämienfinanziert</td></tr>
<tr><th>Beitrag</th><td>einkommensabhängig</td><td>risikoabhängig</td></tr>
</tbody></table>`
      },
      {
        typ: "hinweis", quelle: "e", titel: "Ausnahme: Kfz-Haftpflicht",
        html: `<p>Die <strong>Kfz-Haftpflichtversicherung</strong> ist eine Individualversicherung, aber für jeden Autobesitzer <strong>gesetzlich vorgeschrieben</strong>. „Individualversicherung = freiwillig“ gilt also nicht ausnahmslos. (Buch S. 56: Kfz-Haftpflicht ist „notwendig oder gesetzlich vorgeschrieben“.)</p>`
      },
      {
        typ: "tabelle", quelle: "u", titel: "Einteilung der Individualversicherungen",
        html: `<table class="vergleich"><thead><tr><th>Personenversicherung</th><th>Sachversicherung</th><th>Vermögensversicherung</th></tr></thead><tbody><tr>
<td>private Krankenversicherung<br>Pensionsversicherung</td>
<td>Feuerversicherung<br>Fahrradversicherung<br>Handyversicherung<br>Vollkaskoversicherung</td>
<td>Rechtsschutzversicherung<br>Kfz-(Haftpflicht-)Versicherung<br>Stornoversicherung<br>Betriebsunterbrechungsversicherung<br>Haftpflichtversicherung</td></tr></tbody></table>
<p class="klein">Frage dich, was geschützt wird. Eine private Krankenversicherung betrifft die Person, eine Fahrradversicherung eine Sache und eine Haftpflichtversicherung das Vermögen.</p>`
      },
      {
        typ: "text", quelle: "e", titel: "So erkennst du die Gruppe",
        html: `<ul><li><strong>Personen</strong>versicherung: Es geht um den <strong>Menschen</strong> selbst (Gesundheit, Alter).</li>
<li><strong>Sach</strong>versicherung: Es geht um eine <strong>Sache</strong>, die beschädigt wird oder verloren geht (Haus, Fahrrad, Handy, eigenes Auto).</li>
<li><strong>Vermögens</strong>versicherung: Es geht um <strong>Geld, das man zahlen müsste</strong> – z. B. wenn man einem anderen einen Schaden zufügt (Haftpflicht) oder Anwalts-/Gerichtskosten hat (Rechtsschutz).</li></ul>`
      },
      {
        typ: "begriffe", quelle: "u", titel: "Wichtige Begriffe",
        items: [
          ["Unterversicherung", "Die Versicherungssumme ist kleiner als der Wert. Beispiel aus dem Unterricht: Wert 100.000 €, versichert sind 50.000 €. Bei anteiligem Ersatz erhält man für einen Schaden von 4.000 € nur 2.000 €."],
          ["Überversicherung", "100.000 € versichert, aber nur 50.000 € wert → man zahlt eine höhere Versicherungsprämie, ersetzt wird trotzdem nur der tatsächliche Wert."],
          ["Selbstbehalt", "Diesen Teil eines Schadens trägt man selbst. Bei 500 € gedecktem Schaden und 150 € fixem Selbstbehalt zahlt die Versicherung 350 €."],
          ["Kulanz", "Die Versicherung findet eine „nette Lösung“ (Entgegenkommen), obwohl sie nicht müsste (z. B. wegen Treue)."],
          ["Bündelversicherung", "Zusammenschluss: Man schließt mehrere Versicherungen auf einmal ab. Das kann günstiger sein."]
        ]
      },
      {
        typ: "beispiel", quelle: "b", titel: "Unterversicherung mit Zahlen (Buch S. 62)",
        html: `<p>Ein Haus brennt ab. Gesamtwert 500.000 €, Versicherungssumme 250.000 €, Schaden 300.000 €.</p>
<pre>Entschädigung = Schaden × Versicherungssumme ÷ Versicherungswert
             = 300.000 × 250.000 ÷ 500.000 = 150.000 €</pre>
<p>Nur die Hälfte des Werts war versichert → nur die Hälfte des Schadens wird ersetzt. Gegen Unterversicherung hilft eine <strong>Wertanpassungsklausel</strong> (Versicherungssumme und Prämie werden jährlich an den Verbraucherpreisindex angepasst).</p>
<p class="klein">Die Formel ist die Schreibweise des Buch-Satzes „Schaden wird nur im Verhältnis der Versicherungssumme zum Versicherungswert ersetzt“. <strong>Vollversicherung</strong>: Versicherungssumme = Versicherungswert.</p>`
      },
      {
        typ: "liste", quelle: "u", titel: "Rechtliche Kriterien (16.11.)",
        html: `<ol>
<li><strong>Ohne Prämie kein Versicherungsschutz</strong> (Unfall, aber Prämie noch nicht gezahlt → keine Leistung)</li>
<li><strong>Anzeigepflicht</strong> (Änderung des Risikos; jeder Schadensfall sofort & einzeln – der Selbstbehalt wird einzeln eingezogen)</li>
<li><strong>Auskunfts- & Mitwirkungspflicht</strong> im Schadensfall</li>
<li><strong>Mitteilungspflicht</strong> (bei 2 Versicherungen für dasselbe Risiko bekanntgeben – max. 100 % werden ersetzt)</li>
<li><strong>Kündigung schriftlich</strong> (als Beweis), <strong>1 Monat vor Ablauf des Versicherungsjahres</strong> (nicht zahlen ≠ Kündigung!)</li>
</ol>`
      },
      {
        typ: "text", quelle: "b", titel: "Ergänzung aus dem Buch (S. 70)",
        html: `<ul><li>Der Versicherungsschutz beginnt, nachdem die Prämie einbezahlt wurde. Ausnahme z. B. bei der Kfz-Haftpflicht: <strong>vorläufige Deckung</strong>.</li>
<li>Verträge mit einer Laufzeit von mehr als drei Jahren können Konsumenten bereits zum Ablauf des dritten Jahres und danach jährlich kündigen.</li>
<li>Im Buchbeispiel muss die Kündigung schriftlich (Einschreiben) spätestens einen Monat vor Ablauf des Versicherungsjahres beim Versicherungsunternehmen einlangen. Die tatsächliche Frist hängt von Vertrag und Versicherungsart ab.</li></ul>`
      },
      {
        typ: "text", quelle: "u", titel: "Gastvortrag (23.11.) · M. Lenhart, Versicherungsexperte der Wiener Städtischen",
        html: `<p>Ein Versicherungsexperte der Wiener Städtischen hat über seinen Werdegang (vom Außendienst bis zur IT-Vertriebskoordination) und über die Versicherungsbranche gesprochen. Sein Motto: <strong>„Echt sein, zahlt sich aus!“</strong></p>
<p><strong>Kernaussagen:</strong></p>
<ul>
<li><strong>Kulanz</strong> gibt es nach Regeln (bei nicht so großen Schäden); bei Unfall-Folgeschäden oft keine Kulanz.</li>
<li><strong>Junge Leute</strong> sollten eine <strong>Haushaltsversicherung</strong> haben – mit Haftpflicht ist sie günstig.</li>
<li>Der Gast betonte den langfristigen Schutz bei Lebens- und Krankenversicherungen. Welche Kündigungsregeln gelten, hängt vom Vertrag und der Versicherungsart ab.</li>
<li>Bei Versicherungen zählt <strong>Vertrauen</strong>: Eine gute Versicherung ist eine, der man vertraut.</li>
<li>Großer Schadensfall: Hochwasser kann gleichzeitig viele Haushalte treffen. Neue Herausforderung: Betrug mit KI-Software.</li>
<li>Der Gast erwartet, dass Krankenversicherungen wichtiger werden.</li>
</ul><p><strong>„Echt sein zahlt sich aus.“</strong> Gute Beratung beginnt mit Zuhören. Greife die Worte des Gegenübers auf und frage nach, ob du das Anliegen richtig verstanden hast. Auch Freunden und Familie sollte man nur passenden Schutz anbieten.</p>
<p><strong>So begründest du deine Meinung.</strong> Ich stimme zu, weil ein teurer Tarif nicht automatisch zu meinem Alltag passt. Wenn ich selten verreise, prüfe ich zuerst, wie oft ich den zusätzlichen Reiseschutz tatsächlich nutzen würde.</p>
<p><strong>Berufsweg und Arbeitsalltag</strong></p><ul>
<li>Genannte Ausbildungswege waren die Lehre zum Versicherungskaufmann, HLW mit Kolleg und Wirtschaftsinformatik. Der Gast erzählte auch vom Studium an der WU neben der Arbeit im Webbereich.</li>
<li>Vom Außendienst bei der Wiener Städtischen ging es über die Zusammenarbeit mit Banken und das Vertriebscontrolling mit Datenbanken zur IT-Vertriebskoordination und zur Rolle als Service Lead.</li>
<li>Als „Dolmetscher“ zwischen Vertrieb und IT erklärt man, was die Beratung braucht, und gestaltet Software mit. Wer vorher auf Papier gearbeitet hat, braucht Zeit für den Umstieg.</li>
<li>Kontakt mit Menschen, Mitgestaltung und wechselnde Aufgaben stehen vielen Besprechungen, langen Entscheidungen und Kompromissen gegenüber. Rat des Gastes war, verschiedene Tätigkeiten auszuprobieren.</li>
</ul>`
      },
      {
        typ: "fehler", quelle: "e", titel: "Typische Fehler",
        html: `<ul><li>Unter- und Überversicherung verwechseln: <strong>Unter</strong> = zu <strong>wenig</strong> versichert → nur anteiliger Ersatz.</li>
<li>Die Prämie nicht zu zahlen ersetzt keine Kündigung. Prüfe Frist und Form im Vertrag.</li>
<li>Bei Doppelversicherung glauben, man bekommt doppelt Geld – ersetzt werden höchstens 100 %.</li></ul>`
      },
      {
        typ: "sa", quelle: "e", titel: "Wichtig für die SA",
        html: `<ul><li>Sozial- und Individualversicherung mit allen 5 Unterschieden vergleichen.</li><li>Versicherungen den Gruppen Personen / Sach / Vermögen zuordnen.</li><li>Unterversicherung berechnen und erklären.</li><li>Die 5 rechtlichen Kriterien.</li><li>Kurz sagen können, wer beim Gastvortrag war und was die Kernaussagen waren.</li></ul>`
      }
    ]
  },

  {
    id: "investition",
    nr: 8,
    titel: "Investition",
    kurz: "Finanzplanung, Investitionsarten, Investitionsprozess, Rechenverfahren und Scoring.",
    farbe: "smaragd",
    datum: "30.11. / 10.12.",
    bloecke: [
      {
        typ: "beispiel", quelle: "u", titel: "Investition in der Bilanz",
        html: `<div class="bilanz"><div class="bilanz-kopf"><span>A</span><span>Bilanz</span><span>P</span></div>
<div class="bilanz-body"><div>Investition</div><div>Finanzierung</div></div></div>
<p class="klein">Einfach gesagt: Die Aktivseite zeigt, <strong>wofür</strong> das Geld verwendet wird (Investition), die Passivseite, <strong>woher</strong> es kommt (Finanzierung).</p>`
      },
      {
        typ: "merksatz", quelle: "u", titel: "Zwei Kernsätze",
        html: `<p>Investitionen planen und durchführen ist Teil der Finanzplanung, und eine funktionierende Finanzplanung ist nicht der Erfolgsfaktor, sondern ein <strong>Überlebensfaktor</strong>.</p>
<p>Die Zeit, die man sich nicht in der Vorbereitung & Planung nimmt, kommt einem nachher <strong>teuer in der Nutzung</strong>.</p>`
      },
      {
        typ: "text", quelle: "u", titel: "Teilbereiche der Finanzplanung",
        html: `<div class="kette"><div><strong>Absatzplanung</strong><span>Was & wie viel?</span></div><div><strong>Produktionsplanung</strong><span>Wie geht das?</span></div><div><strong>Investitionsplanung</strong><span>Welche?</span></div><div><strong>Finanzplanung</strong><span>Woher das Geld?</span></div></div>`
      },
      {
        typ: "begriffe", quelle: "u", titel: "4 Arten der Investition (mit Busbeispiel)",
        items: [
          ["① Erstinvestition", "Busunternehmen: der erste Reisebus. 📗 Buch: Anlagevermögen wird erstmals gekauft."],
          ["② Ersatzinvestition", "Ein Busunternehmen ersetzt einen kaputten Bus durch einen neuen. Die Anzahl der Busse bleibt gleich."],
          ["③ Erweiterungsinvestition", "2 Busse für gleichzeitig. 📗 Buch: Investition, um die vorhandenen Kapazitäten zu erhöhen."],
          ["④ Rationalisierungsinvestition", "Effizienter: 2 kleine → 1 große, z. B. Doppeldeckerbus. 📗 Buch: Arbeitskräfte oder andere Kostenfaktoren werden eingespart."]
        ],
        hinweis: "Die Erklärungen mit 📗 sind die Definitionen aus dem Buch (S. 76)."
      },
      {
        typ: "hinweis", quelle: "e", titel: "Achtung bei der Ersatzinvestition",
        html: `<p>„Noch einen Bus, falls kaputt“ könnte man als <em>Reservebus</em> missverstehen. Ein zusätzlicher Reservebus wäre eher eine Erweiterung. Gemeint ist laut Buch: Der vorhandene Bus wird <strong>ersetzt</strong>, weil er kaputt oder alt ist.</p>`
      },
      {
        typ: "liste", quelle: "u", titel: "Phasen des Investitionsprozesses",
        html: `<ol class="schritte">
<li><strong>Anforderungen festlegen</strong> → Qualität, Quantität, Budget</li>
<li><strong>Suche / Recherche</strong> – Informationsbeschaffung</li>
<li><strong>Bewerten der Alternativen</strong> → quantitativ (rechenbar, z. B. Saugleistung, Größe) und qualitativ (z. B. Kundenservice)</li>
<li><strong>Entscheidung + Durchführung</strong></li>
<li><strong>Analyse / Lernen aus Fehlern</strong></li>
</ol>`
      },
      {
        typ: "begriffe", quelle: "u", titel: "Investitionsrechenverfahren",
        items: [
          ["Kostenvergleichsmethode", "→ geringste Kosten / Stück"],
          ["Gewinnvergleichsmethode", "→ höchster Gewinn / Stück"],
          ["Rentabilitätsrechnung", "→ „Verzinsung“ – Rendite"],
          ["Amortisationsrechnung", "→ kürzeste Dauer (Beispiel: Tischler → Schleifband)"]
        ]
      },
      {
        typ: "text", quelle: "b", titel: "Die Formeln dazu (Buch S. 78–79)",
        html: `<p>Diese 4 Verfahren heißen <strong>statische Investitionsrechnung</strong>: Der <strong>Zeitfaktor bleibt unberücksichtigt</strong> (alle Jahre zählen gleich). Vorher braucht man drei Rechengrößen:</p>
<div class="formeln">
<div><span>Kalkulatorische Abschreibung (AfA)</span><code>(Anschaffungswert − Restwert) ÷ Nutzungsdauer</code></div>
<div><span>Durchschnittlich gebundenes Kapital</span><code>(Anschaffungswert + Restwert) ÷ 2</code></div>
<div><span>Kalkulatorische Zinsen</span><code>Ø gebundenes Kapital × Zinssatz</code></div>
</div>
<div class="formeln">
<div><span>Kostenvergleich</span><code>AfA + laufende Kosten + kalk. Zinsen = Gesamtkosten</code><small>→ geringste Kosten (pro Periode oder pro Stück) gewinnt</small></div>
<div><span>Gewinnvergleich</span><code>Erlös − Kosten = Gewinn</code><small>→ höchster Gewinn gewinnt</small></div>
<div><span>Rentabilität</span><code>(Gewinn + Zinsen) × 100 ÷ Ø gebundenes Kapital</code><small>→ höchste Verzinsung in % gewinnt</small></div>
<div><span>Amortisation</span><code>(Anschaffungswert − Restwert) ÷ (Gewinn + Abschreibungen)</code><small>→ kürzeste Zeit in Jahren gewinnt</small></div>
</div>
<p class="klein">Restwert = Wert beim Ausscheiden aus dem Unternehmen (oft der Verkaufspreis). Bei der Rentabilität werden die kalk. Zinsen wieder zum Gewinn addiert, weil es um die Verzinsung des eingesetzten Kapitals geht. Bei der Amortisation wird die Abschreibung addiert, weil sie nicht zahlungswirksam ist.</p>`
      },
      {
        typ: "beispiel", quelle: "b", titel: "Buchbeispiel: Pizzeria Toni vs. Pizzeria Mario (S. 80–81)",
        html: `<table class="vergleich"><thead><tr><th></th><th>Toni</th><th>Mario</th></tr></thead><tbody>
<tr><th>Anschaffungswert / ND / Restwert</th><td>250.000 € / 10 J. / 0 €</td><td>290.000 € / 15 J. / 25.000 €</td></tr>
<tr><th>laufende Kosten p. a.</th><td>254.000 €</td><td>460.000 €</td></tr>
<tr><th>Erlöse p. a. (Menge × Preis)</th><td>35.000 × 8,50 = 297.500 €</td><td>50.000 × 10,00 = 500.000 €</td></tr>
<tr><th>AfA</th><td>250.000 ÷ 10 = 25.000</td><td>265.000 ÷ 15 = 17.667</td></tr>
<tr><th>Ø geb. Kapital / kalk. Zinsen 5 %</th><td>125.000 / 6.250</td><td>157.500 / 7.875</td></tr>
<tr><th>Gesamtkosten (pro Stück)</th><td><strong>285.250 €</strong> (8,15 €)</td><td>485.542 € (9,71 €)</td></tr>
<tr><th>Gewinn</th><td>12.250 €</td><td><strong>14.458 €</strong></td></tr>
<tr><th>Rentabilität</th><td><strong>14,8 % ≈ 15 %</strong></td><td>14,2 % ≈ 14 %</td></tr>
<tr><th>Amortisation</th><td><strong>250.000 ÷ 37.250 = 6,71 J.</strong></td><td>265.000 ÷ 32.125 = 8,25 J.</td></tr>
</tbody></table>
<p>Ergebnis: Kosten, Rentabilität und Amortisation sprechen für <strong>Toni</strong>, der Gewinnvergleich für <strong>Mario</strong>. Unterschiedliche Verfahren können also zu unterschiedlichen Ergebnissen führen.</p>`
      },
      {
        typ: "beispiel", quelle: "e", titel: "Stückkosten und Amortisation nachrechnen",
        html: `<ul><li><strong>Mario</strong> · Gesamtkosten durch Stückzahl teilen. 485.542 € ÷ 50.000 ≈ <strong>9,71 € pro Stück</strong>.</li>
<li><strong>Toni</strong> · Anschaffungswert abzüglich Restwert durch den jährlichen Rückfluss teilen. (250.000 € − 0 €) ÷ (12.250 € + 25.000 €) ≈ <strong>6,71 Jahre</strong>.</li></ul>`
      },
      {
        typ: "text", quelle: "b", titel: "Grenzen der statischen Verfahren (Buch S. 81)",
        html: `<ul><li><strong>Zahlungszeitpunkt</strong> wird vernachlässigt (keine Unterscheidung zwischen früheren und späteren Zahlungen).</li>
<li><strong>Durchschnittswerte</strong>: Kosten, Erlöse, Mengen werden über die ganze Nutzungsdauer als gleich angenommen.</li>
<li><strong>Prognoseproblem</strong>: Zukünftige Werte sind kaum abschätzbar.</li>
<li><strong>Qualitative Kriterien</strong> (z. B. Garantie, Service) bleiben unberücksichtigt → dafür gibt es die Scoring-Methode.</li></ul>
<p>Vorteil: einfache Anwendung mit geringem Aufwand.</p>`
      },
      {
        typ: "liste", quelle: "u", titel: "Scoring-Methode (10.12.) – qualitative + quantitative Faktoren",
        html: `<ol class="schritte">
<li><strong>Entscheidungskriterien</strong> festlegen (z. B. Hobby, Größe, Einkommen)</li>
<li><strong>KO-Kriterien</strong> festlegen (z. B. mind. 1 gemeinsames Hobby …)</li>
<li><strong>Kriterien gewichten</strong> (zusammen = 100 %) → nach Wichtigkeit</li>
<li><strong>Beurteilungsraster festlegen</strong> – was ist gut, was nicht (z. B. Noten)</li>
<li><strong>Alternativen suchen + bewerten</strong></li>
</ol>`
      },
      {
        typ: "beispiel", quelle: "u", titel: "Beispiel aus dem Unterricht (Schulnotensystem)",
        html: `<table class="vergleich"><thead><tr><th>Kriterium</th><th>Gewichtung</th><th>Fritz</th><th><s>Franz</s></th><th>Sepp</th></tr></thead><tbody>
<tr><th>Hobby</th><td>70 %</td><td>4 → Note 2 → 2 × 0,7 = 1,4</td><td rowspan="3" class="ko">158 cm · außer Wertung</td><td>7 → Note 1 → 1 × 0,7 = 0,7</td></tr>
<tr><th>Größe</th><td>10 %</td><td>170 cm → Note 1 → 0,1</td><td>190 cm → Note 2 → 0,2</td></tr>
<tr><th>Geld (Einkommen)</th><td>20 %</td><td>3.000 € → Note 2 → 0,4</td><td>1.500 € → Note 1 → 0,2</td></tr>
<tr class="summe"><th>Summe</th><td>100 %</td><td>1,9 → Platz 2</td><td>–</td><td><strong>1,1 → Platz 1</strong></td></tr>
</tbody></table>
<p>Im <strong>Schulnotensystem</strong> gewinnt die <strong>niedrigste</strong> Summe → <strong>Sepp</strong>.</p>
<p class="klein">Franz wird im Beispiel nicht bewertet. Prüfe vor dem Rechnen die KO-Kriterien. Wer eine zwingende Voraussetzung nicht erfüllt, scheidet vor dem Punktevergleich aus.</p>`
      },
      {
        typ: "text", quelle: "u", titel: "Warum bekommt Sepp mit 1.500 € die bessere Note?",
        html: `<p>Sepp <strong>studiert noch</strong> und wird später mehr verdienen. Fritz verdient zwar jetzt 3.000 €, hat aber nicht studiert – sein Einkommen bleibt eher gleich. Deshalb wird Sepp beim Kriterium „Geld“ mit Note 1 bewertet.</p>
<p class="klein"><strong>Merke:</strong> Beim Scoring bekommt nicht automatisch die größere Zahl die bessere Note. Entscheidend ist, was <strong>für das Ziel der Entscheidung</strong> besser ist – das legt man im Beurteilungsraster (Schritt 4) fest.</p>`
      },
      {
        typ: "text", quelle: "b", titel: "Scoring im Buch (TOOL BOX 8, S. 254)",
        html: `<p>Im Buch heißt es <strong>Punktbewertungsverfahren bzw. Scoringanalyse</strong>. Ablauf: Kriterien finden → 100 % nach Wichtigkeit verteilen → Alternativen eintragen → Bewertung nach Notenschema → Bewertung × Gewichtung → Summe; die <strong>niedrigste Gesamtwertung</strong> ist die bessere (wie im Unterricht).</p>
<p>Stolpersteine: An welche Kriterien ist zu denken? Muss- und Kann-Kriterien unterscheiden? Ist die Gewichtung sehr subjektiv? Nach welchen Anhaltspunkten werden Punkte vergeben?</p>`
      },
      {
        typ: "fehler", quelle: "e", titel: "Typische Fehler",
        html: `<ul><li>Gewichtungen ergeben nicht 100 %.</li><li>Im Notensystem die <strong>höchste</strong> Summe als Sieger wählen – richtig ist die <strong>niedrigste</strong>.</li><li>Bei der Rentabilität die Zinsen vergessen oder durch den Anschaffungswert statt durch das Ø gebundene Kapital dividieren.</li><li>Bei der Amortisation die AfA nicht zum Gewinn addieren.</li></ul>`
      },
      {
        typ: "sa", quelle: "e", titel: "Wichtig für die SA",
        html: `<ul><li>4 Investitionsarten mit eigenem Beispiel.</li><li>5 Phasen des Investitionsprozesses.</li><li>Welches Verfahren entscheidet wonach (Kosten ↓, Gewinn ↑, Rendite ↑, Dauer ↓).</li><li>Scoring: 5 Schritte und eine Scoring-Tabelle selbst rechnen.</li></ul>`
      }
    ]
  }
];

import { kontrolle, zusatz } from "./kontrolle.js";

for (const [id, quelle, titel, text] of zusatz) {
  themen.find(t => t.id === id).bloecke.push({typ:"text", quelle, titel, html:"<p>"+text+"</p>"});
}
themen.find(t => t.id === "investition").bloecke.push({
  typ:"beispiel", quelle:"u", titel:"Liquidität trotz großem Vermögen?",
  html:"<p>Du besitzt ein Schloss, aber morgen ist eine Rechnung fällig. Bis jemand das Schloss kauft, können Monate vergehen. <strong>Liquidität</strong> bedeutet, dass du fällige Zahlungen rechtzeitig leisten kannst. Deshalb prüfst du im Finanzplan, wann Geld eingeht und wann du es brauchst.</p>"
});
for (const t of themen) {
  const aufgaben = zettel.map(([id,frage,antwort],i) => id === t.id ?
    `<details class="sa-frage uebungsfrage"><summary>${i<17 ? i+1+"." : "Lernstunde ·"} ${frage}</summary><p>${antwort}</p></details>` : "").join("");
  if (aufgaben) t.bloecke.push({typ:"text",quelle:"e",titel:"Übungszettel und Lernstunde",html:aufgaben});
  const fragen = kontrolle.filter(([id]) => id === t.id);
  t.bloecke.push({typ:"text", quelle:"e", titel:"Kontrollfragen zur SA",
    html: fragen.map(eintrag => { const [,frage,antwort,quelle] = eintrag; return (
      `<details class="sa-frage"><summary>${kontrolle.indexOf(eintrag)+1}. ${frage}</summary><p>${antwort}</p><small>Grundlage · ${quelle}</small></details>`); }).join("")});
}

export const themaById = Object.fromEntries(themen.map((t) => [t.id, t]));
