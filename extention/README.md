# The One Ring – Frontend

React, TypeScript, Vite und MUI; Owlbear Rodeo stellt den Spielerkontext und
eigene 3D-Würfel die Würfelproben. Charaktere werden lokal in IndexedDB
verwaltet. Ein eigener Server ist für den Betrieb nicht erforderlich.

Direkt starten: [Webeditor](https://skanky0815.github.io/TheOneRingExt/editor/)
oder [Owlbear-Manifest](https://skanky0815.github.io/TheOneRingExt/manifest.json).
Die [Installationsanleitung](../README.md#in-owlbear-rodeo-installieren) erklärt
das Hinzufügen zum Profil und Aktivieren im Raum; dort steht auch der
JSON-Austausch zwischen Webeditor und Owlbear.

## Entwicklung

Mit Node.js 24 im Verzeichnis `extention/`:

```sh
npm ci
npx playwright install chromium
npm run dev
```

Die Erweiterung benötigt Owlbear Rodeo. Für die Komponentenansicht ohne Spielraum:

```sh
npm run storybook
```

Storybook läuft unter `http://localhost:6006`. Die Navigation enthält
`Komponenten`, `Charaktererstellung`, `Charakterbogen` und `Abläufe`.
Die Docs erläutern Eigenschaften und Grenzen; das Viewport-Menü einer Story
bietet mobile Ansichten. Die vollständige Erstellung lässt sich in **Initial**
manuell ausprobieren und in **Complete** als Interaktionstest verfolgen.

## Waffenstammdaten und Altbestand (#8)

Der Großbogen heißt in der Auswahl und im Bogen „Großbogen“, getrennt vom
Langspeer mit Kampffähigkeit Speere. Beide Bögen zeigen ihre zweihändige Führung;
der Dolch weist auf Pierce wie bei Schwertern hin. Grundlage sind die
[offiziellen Errata zu den Waffentabellen S. 48/100](https://freeleaguepublishing.com/wp-content/uploads/2023/09/TOR_CB_Errata_and_FAQ.pdf).
„Großbogen“ ist die deutsche Anzeigebezeichnung für Great Bow; ein vollständiger
Abgleich der deutschen Druckauflage wird damit nicht behauptet.
Diese Hinweise lösen noch keine automatische Angriffsabwicklung aus.

`storage/weaponCompatibility.ts` korrigiert validierte Altbögen beim Lesen aus
IndexedDB sowie beim JSON-Import/-Export: „Langspeer“ mit Kampffähigkeit Bögen
wird zu „Großbogen“. Zahlen, Boni, Bildreferenzen und Raumzuordnung bleiben
erhalten; bekannte Standardbeschreibungen werden ergänzt, eigene Texte erhalten.
Eindeutige Standard-Belohnungstexte werden mit umbenannt. Enthält ein Altbogen
auch einen anderen „Langspeer“, bleibt der mehrdeutige Belohnungstext erhalten;
seine Zuordnung muss dann manuell geprüft werden. Bereits fehlende Waffen oder
früher falsch vergebene Boni lassen sich daraus nicht rekonstruieren.

Die Korrektur ist idempotent und wird beim nächsten Schreiben mitgespeichert.
Da sie die bestehende Struktur unverändert lässt, bleiben IndexedDB-Schema v1
erhalten. Das aktuelle Sicherungsformat ist einschließlich Charakter-Datenstand inzwischen v6;
Sicherungen v1, v2, v3 und v4 werden weiterhin angenommen.

## Eigenständiger Charaktereditor (#24)

Der neue Einstiegspunkt `editor/index.html` stellt dieselbe Charaktererstellung
als eigenständige Single Page bereit. Lokal mit `npm run dev` unter
`http://localhost:5173/editor/`, im Pages-Build unter
`/TheOneRingExt/editor/`. Hash-Routen für Erstellung, einzelne Helden, Impressum,
Datenschutz und Bild-/Rechtehinweise funktionieren auch nach direktem Aufruf und
Neuladen; ein Router-Backend ist nicht erforderlich.

Der Editor nutzt die getrennte IndexedDB-Datenbank `the-one-ring-editor` mit
eigenem lokalem Besitzerschlüssel. Es gibt keine automatische Übernahme aus
Owlbear-Spieler- oder Raumdaten. Die vorhandene Speicher-Validierung und das
JSON-Format v4 bleiben gemeinsam; ältere Sicherungen v1–v3 werden weiter gelesen.
Importe prüfen und dekodieren auch Porträts vollständig vor dem atomaren Schreiben
neuer Kopien ohne Raumzuordnung. Export und Import übertragen Porträt, Inventar
und aktuelle Werte. Ein Export ist für einzelne oder alle gespeicherten Helden
möglich. Löschen verlangt eine Bestätigung und betrifft nur den Editor-Speicher.

Die Charaktererstellung sichert Entwürfe automatisch und synchron im lokalen
`localStorage` (eigenes Format v1, Schlüsselpräfix `tor:creation-draft:`). Editor
und Owlbear sind getrennt; in Owlbear gilt je Spieler und Raum ein Entwurf.
Nach dem Neuladen kann der Entwurf fortgesetzt oder bewusst verworfen werden.
Gesichert werden der aktive Schritt, übernommene Auswahlen, Name und Porträt sowie
unfertige Kultur-/Berufungswahlen und noch nicht übernommene Erfahrungspunkte.
Nach erfolgreichem Speichern des Helden wird der Entwurf entfernt; bei einem
Speicherfehler bleibt er erhalten. Speicherfehler und Konflikte mit einem anderen
Fenster werden angezeigt. Bei fehlendem Browser-Speicher ist die Erstellung
auch ohne Entwurfsicherung möglich. Browserdaten löschen entfernt auch Entwürfe;
sie sind keine geräteübergreifende Sicherung und gehören nicht zum JSON-Export
fertiger Helden. Die Storybook-Standardvorschauen speichern keine Entwürfe;
die gesonderten Entwurfsabläufe verwenden einen eigenen Testschlüssel.

Der Owlbear-Speicherabschluss aktualisiert die Heldenansicht über den lokalen
Speicherkanal und schließt anschließend das Erstellungsfenster. Der vollständige
Charakter samt Porträt wird dabei nicht über den größenbegrenzten Owlbear-
Broadcast versendet. Eine fehlgeschlagene Erfolgsmeldung verhindert das Schließen
nicht; ein tatsächlicher Schließfehler bleibt sichtbar, ohne erneut zu speichern.

Gespeicherte Helden können geöffnet und Name, Porträt, aktuelle Ressourcen und
Inventar bearbeitet werden. Die Erstellungswerte und Fertigkeiten bleiben im
Bogen schreibgeschützt; die Erstellung verwendet weiterhin nur freigegebene
Regeldaten. Tokenverknüpfung, Spielername, Gruppenwürfe und Raumaktionen werden
im eigenständigen Modus nicht aufgerufen. Der Attribut-W6 wählt lokal dieselbe
Attributreihe und benötigt dort kein Spielfeld.

Betreiberangaben für Impressum und Datenschutz sind auf Nutzerwunsch aus dem
lokalen Projekt `pixels-world/impressum.html` übernommen. Datenschutz beschreibt
Browserdaten, JSON-Austausch, Porträts und GitHub-Pages-Zugriffe. Bild- und
Rechtehinweise benennen KI-generierte Illustrationen, Free League Publishing und
Middle-earth Enterprises ohne offizielle Verbindung oder Lizenz zu behaupten.
Alle Hinweise sind aus jeder Editoransicht über den Footer erreichbar.

Die Anwendung verwendet auf ausdrücklichen Nutzerwunsch weiterhin Aniron
Regular von Pete Klassen (© 2004). Die Schrift bleibt unverändert und wird lokal
ausgeliefert. Das vollständige, unveränderte
[Originalarchiv](https://www.thehutt.de/tolkien/fonts/aniron.zip) liegt unter
`public/licenses/aniron-original.zip` und ist aus den Rechtehinweisen verlinkt.
Archiv-SHA256: `94c1786551df15e94c031928aedb62b2c1317c2896e409ad8b93c3338cee253d`.
Die eingebundene `anirm___.ttf` stimmt bytegenau mit der Archivdatei überein.
Die [Originalbedingungen](https://www.thehutt.de/tolkien/fonts/aniron/liesmich.html)
nennen private Nutzung und kostenlose Weitergabe mit vollständigem Archiv;
gewerbliche Nutzung und Änderungen sind ausgeschlossen. Daraus wird keine
zusätzliche ausdrückliche Webfont-Freigabe für das öffentliche Fanprojekt abgeleitet.

`editor/repository.browser.ts` prüft reale IndexedDB-Trennung, parallele
Inventar-/Ressourcenänderungen, Importkopien, ältere Sicherungen und Fehlerfälle.
Die Editor-Stories prüfen Erstellung bis zum Speichern, Bearbeitung, Import,
rechtliche Seiten und fehlenden SDK-Verkehr. Eine echte Übernahme in einen
Owlbear-Raum bleibt zusätzlich praktisch abzunehmen.

## Kultur- und Berufungswahl (#23)

Die Erstellung beginnt mit einer Kartenübersicht ohne Detailfelder oder
Würfelaktionen. Ein Klick auf eine verfügbare Karte öffnet einen Dialog mit dem
Namen der Kultur bzw. Berufung als Titel. Die Beschreibung steht ausschließlich
auf der Auswahlkarte und wird im Popup nicht wiederholt. Akkordeons gliedern die Auswahl und
Informationen; jeweils höchstens ein Bereich ist geöffnet. Ein Stern markiert
jeden Bereich mit Pflichtentscheidungen. Offene Pflichtbereiche sind im
Überschriftenrot hervorgehoben, vollständig ausgefüllte Bereiche in Grün;
reine Informationsbereiche bleiben neutral. Nicht verfügbare Vorschaukarten tragen
oben rechts ein Badge im Überschriftenrot (#880000).
Der Attributwurf zeigt genau einen unserer 3D-W6 privat auf dem Spielfeld,
ohne W12 oder Fertigkeitsauswertung. Derselbe einmal erzeugte Wert bestimmt die
Attributreihe. Die Popup-Grafik entfällt; bei einem Anzeigeproblem bleiben
Textergebnis und Auswahl erhalten. Der lokale Wurfvertrag wird separat validiert
und nicht als öffentlicher Gruppenwurf akzeptiert. Reduzierte Bewegung und
Grafikfehler behandelt die bestehende Spielfeldanzeige.
„Übernehmen“ unter der Trennlinie ist erst nach vollständiger Auswahl aktiv.
Danach zeigt die Übersicht das „Ausgewählt“-Badge wie bei den Gönnern.
Die Schrittanzeige nennt neben Kultur und Berufung auch den gewählten Gönner,
die Ausrüstung und die Anfangsbelohnung samt Gegenstand. Griffvarianten werden
in der Ausrüstungszusammenfassung nur einmal aufgeführt. Allgemeine Vorteile
bleiben bis zum Regelabgleich ohne Auswahl.

„Abbrechen“, Escape und ein Klick außerhalb des Dialogs verwerfen unbestätigte
Änderungen. Eine zuvor übernommene Auswahl bleibt erhalten und wird beim erneuten
Öffnen geladen. Der Dialog führt den Tastaturfokus und gibt ihn beim Schließen an
die Auswahlkarte zurück. Wechsel und wiederholte Übernahme verwenden dieselbe
bestehende Logik für Erfahrung und Boni; ungeprüfte Vorschauen bleiben gesperrt.

## Charaktererstellung: Stand von #7

Kulturelle Merkmale, Berufungsmerkmale und Bevorzugungen werden aus getrennten
Auswahlen zusammengesetzt. Wechsel entfernen die alte Quelle und bewahren
Überschneidungen; wiederholtes Übernehmen stapelt keine Boni. Die Karten erhalten
beim Zurückgehen ihre übernommenen Auswahlen zurück, ebenso bleiben Name und
Gönnerwahl erhalten. Dieselbe Kultur/Kampffähigkeitsbasis bewahrt gekaufte Ränge;
eine andere Basis setzt die Erfahrungsverteilung zurück und erfordert eine neue
Verteilung. Die Oberfläche weist darauf hin.

Die vorhandenen Zahlen für Erfahrung, Kosten und Kulturzeilen bleiben gemäß
Nutzervorgabe die Grundlage. Für die bereits beschriebene Waldläufer-Gabe gibt es
nun eine ausdrückliche Attributwahl (+1); Ausdauer, Hoffnung und Parade werden aus
dem resultierenden Attributwert neu berechnet, ohne die gespeicherte Kulturvorlage
zu verändern. Eine neue Druck-/Auflagen- oder Maximalrangprüfung ist damit nicht
belegt. Die öffentliche englische
[Leseprobe, dritte Druckauflage](https://d1vzi28wh99zvq.cloudfront.net/pdf_previews/370267-sample.pdf)
belegt das Inhaltsverzeichnis, enthält aber nicht die benötigten Detailtabellen.

Die sechs Gönner in `src/assets/Patrons.ts` sind jetzt anhand der bereitgestellten
deutschen GRW-Tabelle abgeglichen. Boni, bevorzugte Berufungen, Ziele und
Sonderbedingungen stehen als eigene Kurzfassungen in den Auswahlkarten.
Balin kostet genau einen Gefährtenpunkt und betrifft einen Angriffswurf.
Círdan und Gilraen bieten außerdem ein Gerücht über die Unternehmung
„Einen Gönner treffen“. Bilbos zusätzlicher Punkt setzt den Besuch bei Bilbo
voraus; Tom und Goldbeere können nur in Toms Land durch Ausgabe aller
Gefährtenpunkte um Eingreifen gebeten werden. Bevorzugte Berufungen dienen als
Orientierung und schränken die Gönnerwahl nicht ein.
Die Gruppenregeln sind damit noch nicht vollständig abgeglichen: Zuflucht,
Gefährtenwert und wichtige Gefährten benötigen die Folgeseiten (Gefährtenwert
laut Foto ab S. 54). Gemeinsame Ressourcen und die Unternehmung selbst werden
noch nicht automatisch verwaltet.

Die Gönnerauswahl verwendet responsive Karten mit Illustrationen, eigenen
Hintergrundtexten und getrennten Regelhinweisen. Bilder und Texte stehen zentral
in `assets/Patrons.ts`; Bilder werden nicht in Charakterdaten oder Sicherungen
kopiert. Die sechs Illustrationen wurden mit Imagegen erstellt und als WebP
optimiert. Herkunft, Motivprompts und Textgrundlage sind in
`src/assets/img/patrons/PROVENANCE.md` dokumentiert. Fehlende oder nicht ladbare
Bilder erhalten eine Ersatzdarstellung; alle Karten sind per Tastatur auswählbar.

Im Gönnerschritt wird der gemeinsam vereinbarte Gemeinschaftsgrundwert **ohne
Gönnerbonus** eingegeben; der gewählte Bonus wird einmalig addiert. Dieser Wert
und der Gönner werden mit dem einzelnen Helden gespeichert. Es gibt keine zentrale
Gruppenverwaltung oder Synchronisierung und keine automatische Berechnung aus
anderen Spielerhelden. Situative Gönnerwirkungen werden angezeigt (auch per Tooltip
im Bogen), aber nicht automatisch ausgeführt oder abgebucht.

Im Charakterbogen öffnen die unterstrichenen Angaben für heldenhafte Kultur,
Berufung und Gönner einen Dialog mit der vollständigen hinterlegten Beschreibung und
Illustration. Die Namen lassen sich per Tastatur aktivieren; Schließen per
Schaltfläche oder Escape gibt den Fokus zurück. Ältere Gönnernamen (etwa „Bilbo“)
werden über die vorhandenen Aliasnamen aufgelöst, Groß-/Kleinschreibung und
zusätzliche Leerzeichen toleriert. Unbekannte Einträge und fehlende Bilder
erhalten einen Hinweis. Die Ansicht ist rein informativ und speichert nichts.
Die Erweiterungsvorschauen sind ebenfalls nachschlagbar, ohne ihre noch offenen
Erstellungsregeln freizuschalten.

Zusätzlich zeigt die Auswahl sieben **vorläufige, nicht auswählbare Vorschauen**
aus `assets/PreparedPatrons.ts`: Celeborn und Galadriel als gemeinsamen Eintrag
aus *Realms of the Three Rings* sowie Fróra (Tochter Dwalins), Mjolin von Harmelt,
Daza Redhanded und Nál, die Schmiedin, aus *Moria – Through the Doors of Durin*.
Auf Nutzerangabe ergänzt sind Saruman aus *Ruinen des Verlorenen Reiches* und
Elrond aus *Bruchtal / Rivendell*. Náls Beschreibung und Bild zeigen sie nach
Nutzerkorrektur als hochbetagt und gebrechlich.
Bezeichnungen, Vollständigkeit, Gemeinschaftsboni und Sonderwirkungen sind noch
am jeweiligen Buch abzugleichen. Der Nutzer hat diesen Abgleich ausdrücklich auf
später verschoben. Es wird auch kein vorläufiger Nullbonus vergeben. Die
Vorschauen gehören nicht zur Auswahl-/Speicherliste `PATRONS`; vorhandene
Gönnerzuordnungen und Sicherungen ändern sich dadurch nicht.
Die sieben Vorschauen besitzen eigene Imagegen-Illustrationen im Stil der
vorhandenen Gönnerkarten. Optimierte WebP-Dateien, Alternativtexte, verzögertes
Laden und eine Ersatzdarstellung bei Bildfehlern sind eingebunden. Prompts und
Originalpfade stehen in `src/assets/img/patrons/PROVENANCE.md`; die Motive sind
freie Interpretationen und ersetzen keinen Abgleich mit den Büchern.

Die neuen deutschen Kurztexte sind eigene Zusammenfassungen und Abenteuerideen.
Recherchegrundlagen und Grenzen:

- [Moria, Verlagsübersicht](https://freeleaguepublishing.com/shop/the-one-ring/moria-through-the-doors-of-durin/)
  bestätigt neue Gönner, nennt jedoch nicht die vollständigen Detailregeln.
- [Moria-Spielbericht mit Gönnerliste](https://www.flechamagica.com/post/moria)
  nennt die vier neuen Zwergengönner; keine verbindliche Quelle für Regelwerte
  oder deutsche Übersetzungen.
- [Rezension zu Realms of the Three Rings](https://rlyehreviews.blogspot.com/2026/07/realms-of-resistance.html)
  behandelt die Elbenherrscher als Gönner und Galadriels Gaben. Die genaue
  gemeinsame Gönnerregel bleibt offen; Círdan wird nicht doppelt angelegt.
- [Peoples of Wilderland, Verlagsübersicht](https://www.freeleagueunbound.com/shop/the-one-ring/peoples-of-wilderland/)
  beschreibt Kulturen und Herkunftstabellen; daraus sind keine zusätzlichen
  Gönner belegt. Eine vollständige Liste aller Erweiterungsbücher wird hier
  nicht beansprucht.

Name, vollständige Kultur-/Berufungswahl, genau ausgegebene zehn Erfahrungspunkte,
eine noch gültige Anfangsbelohnung und Gönner/Gemeinschaft werden vor dem Speichern
geprüft. Doppelklicks erzeugen keinen zweiten Helden; Schreibfehler bleiben sichtbar
und können erneut versucht werden. Nach erfolgreichem Schreiben wird selbst bei
einem Fehler beim Schließen des Popovers keine zweite Kopie angelegt.

Die allgemeinen Anfangsvorteile sind anhand der bereitgestellten GRW-Fotos
umgesetzt und vor dem Speichern Pflicht. Die Regelauswahl und ihre noch offenen
Abläufe sind im Abschnitt „Anfangsvorteile und Belohnungen“ dokumentiert. Weitere
Fundstellen und automatische Kulturgaben bleiben Teil des Regelabgleichs in #7.

## Speicherung und Sicherungen

`src/storage/indexedDb.ts` implementiert die versionierte Datenbank. Schreibende
Operationen sind atomar und gelten erst nach Transaktionsabschluss als erfolgreich.
Die Spieler-ID trennt lokale Bibliotheken; die Raum-ID bestimmt den aktiven Helden.
React Query cached mit Spieler-/Raumschlüsseln. BroadcastChannel, lokale Ereignisse
und erneuter Fensterfokus aktualisieren die Ansichten nach Änderungen.

In der Heldenübersicht lassen sich JSON-Sicherungen exportieren und importieren.
Importe werden vollständig strukturell geprüft und mit neuen IDs ohne Raumzuordnung
als Kopien gespeichert. Die Prüfung ersetzt keine Prüfung der Spielregeln.
Bestehende Helden bleiben erhalten. Sicherungen haben die Kennung
`the-one-ring.characters` und Formatversion `5`; unbekannte Versionen werden
abgelehnt. Versionen `1`, `2`, `3` und `4` werden weiterhin eingelesen. In Version `1`
werden ohne aktuelle Werte Ausdauer und Hoffnung auf das Maximum gesetzt, die übrigen Werte auf 0 bzw.
nicht verwundet und einen leeren Verletzungstext. Es gibt keine automatische Übernahme bisheriger Serverdaten.

Die Daten gehören zum jeweiligen Browserprofil und zur Hosting-Origin, eventuell
zusätzlich zur Speicherpartition des Browsers. Geräte-/Browserwechsel oder das
Löschen von Browserdaten erfordern ein zuvor exportiertes JSON-Backup. Die
Erweiterung synchronisiert keine Charaktere zwischen Geräten.

## Aktuelle Werte

`sheet.endurance` und `sheet.hope` sind die Maximalwerte. `sheet.currentStats`
speichert aktuelle Ausdauer/Hoffnung, Erschöpfung, Schatten, Schattenmale,
Verwundung und den Verletzungstext. Neue Helden starten mit vollen Ressourcen.
Ältere IndexedDB-Dokumente erhalten dieselben Standardwerte beim Lesen;
das Objektspeicher-Schema bleibt unverändert. Beim nächsten Schreiben werden
die normalisierten Daten mitgespeichert.

Die aktuellen Werte werden ausdrücklich gespeichert. Ungültige Eingaben und
Speicherfehler werden sichtbar angezeigt; fehlgeschlagene Änderungen bleiben
zum Korrigieren stehen. Einzelne geänderte Felder werden innerhalb einer
IndexedDB-Transaktion mit dem zuletzt gespeicherten Stand zusammengeführt,
sodass parallele Änderungen an anderen aktuellen Werten erhalten bleiben.

Aktuelle Ausdauer und Hoffnung sind ganze Zahlen von 0 bis zum jeweiligen
Maximum; Erschöpfung, Schatten und Schattenmale sind nichtnegative ganze Zahlen.
Verwundung und Verletzung werden manuell gepflegt. Automatische Rast, Heilung und
Folgen von Würfelwürfen sind nicht Teil dieser Bearbeitung.

Die Ausrüstungsbelastung zählt jedes mitgeführte Waffenexemplar einmal;
Griffvarianten desselben Gegenstands werden nicht doppelt gezählt. Bei alten Bögen
ohne Inventar bleiben gleichnamige Einträge bis zur Übernahme wie bisher
zusammengefasst; mehrdeutige Duplikate werden bei der Übernahme gekennzeichnet. Erschöpfung erhöht die Gesamtbelastung. Bei aktueller
Ausdauer kleiner oder gleich der Gesamtbelastung wird „Erschöpft“ angezeigt;
oberhalb der Schwelle verschwindet der Zustand wieder. Grundlage:
[Free League, Ausdauer](https://www.freeleagueunbound.com/the-one-ring/rules-index/endurance/).

Schatten ist der **Gesamtwert einschließlich Schattenmale**; die Male werden
zusätzlich als darin enthaltener Anteil gespeichert. Der Gesamtwert darf nicht
unter die Anzahl der Male sinken. Normaler Schattenabbau reduziert die Male
nicht. Ihre Anzahl kann nur mit der ausdrücklichen Auswahl „Schattenmale beim
Julfest heilen“ gesenkt werden. Dabei Gesamtwert und Male entsprechend eintragen;
die Anwendung verwaltet keinen Kalender und führt keine automatische Heilung aus.
Die getrennte Speicherung bleibt auch beim Neuladen und im JSON-Backup erhalten.

„Verzweifelt“ gilt automatisch, wenn der gesamte Schatten mindestens der aktuellen
Hoffnung entspricht. Schattenmale werden dabei nicht noch einmal addiert. Beide
abgeleiteten Zustände werden aus den gespeicherten Werten berechnet und nicht als
zusätzliche, möglicherweise widersprüchliche Checkbox-Werte gespeichert.
Fertigkeitsproben berücksichtigen beide Zustände in der TOR-Auswertung.
Maßgeblich sind die Zustände vor dem Hoffnungseinsatz für die jeweilige Probe;
während des Würfelns geänderte Werte wirken erst auf weitere Proben.

## Vorbereitete Kulturen

Die sechs Kulturen des Grundregelwerks sind nach dem Abgleich der bereitgestellten
Fotos vollständig mit Startdaten auswählbar: Bardinger, Elben aus Lindon, Hobbits
aus dem Auenland, Menschen aus Bree, Waldläufer des Nordens und Zwerge aus Durins
Volk. Die Erweiterungskulturen bleiben als Beschreibungskarten in
`src/assets/PreparedCultures.ts` vorbereitet, bis ihre Spielwerte bestätigt sind.

Die deutschen Einführungstexte sind eigene Kurzfassungen. Quellen:

- [Offizielle Leseprobe, Inhaltsverzeichnis](https://d1vzi28wh99zvq.cloudfront.net/pdf_previews/370267-sample.pdf):
  Kulturen und GRW-Seiten 34 (Zwerge), 36 (Elben), 38 (Hobbits), 40 (Bree).
- [Free-League-Vorstellung auf D&D Beyond](https://www.dndbeyond.com/posts/1859-venture-into-middle-earthtm-with-free-league):
  kurze Hintergrundcharakterisierung. Dieser Artikel beschreibt die 5e-Adaption;
  daraus werden ausschließlich Hintergrundmotive, keine Regeln übernommen.

Zusätzlich sind sechs Kulturen aus Erweiterungen als Vorschau vorbereitet:
Beorninger, Elben des Düsterwalds und Waldmenschen Wilderlands aus
*Peoples of Wilderland*, Hochelben aus Bruchtal und Elben aus Lórien aus
*Realms of the Three Rings* sowie Zwerge aus Nogrod und Belegost aus
*Moria – Through the Doors of Durin*. Die Buchzuordnung steht auf den Karten.
Auch hier fehlen die bestätigten Erstellungswerte; es werden keine Regeln oder
Seitenzahlen aus anderen Auflagen übernommen.

Weitere Quellen für die eigenen Einführungstexte:

- [Peoples of Wilderland, Verlagsübersicht](https://www.freeleagueunbound.com/shop/the-one-ring/peoples-of-wilderland/)
  und [offizielle Beorninger-Leseprobe, S. 2–3](https://d1vzi28wh99zvq.cloudfront.net/pdf_previews/396292-sample.pdf).
- [Realms of the Three Rings, Verlagsübersicht](https://freeleaguepublishing.com/shop/the-one-ring/realms-of-the-three-rings/).
- [Moria, Verlagsübersicht](https://freeleaguepublishing.com/shop/the-one-ring/moria-through-the-doors-of-durin/)
  für den Abenteuerhintergrund. Die Kulturzuordnung „Zwerge aus Nogrod und
  Belegost“ wurde vom Nutzer am eigenen Buch bestätigt; Regelwerte bleiben offen.

## Berufungen

Alle sechs Grundberufungen sind auswählbar: Befehlshaber, Bote, Gelehrter,
Hüter, Schatzsucher und Streiter. Die vom Nutzer bereitgestellten GRW-Fotos
(S. 44–46) bestätigen jetzt alle sechs Berufungen: jeweils zwei bevorzugte
Fertigkeiten aus drei Optionen, das zusätzliche Merkmal und den Schattenpfad.
Auch Befehlshaber und Bote sind damit vollständig anhand der Fotos abgeglichen. Die Hintergrund-, Merkmals- und
Schattenpfadtexte sind eigene Kurzfassungen. Die bisherigen Bilder und
englischen Bezeichnungen der vier Vorschaukarten bleiben als Darstellungsdaten
bzw. Suchalias erhalten. `PreparedCallings.ts` enthält derzeit keine Vorschauen.

| Berufung | Zwei bevorzugte Fertigkeiten aus | Zusätzliches Merkmal | Schattenpfad |
| --- | --- | --- | --- |
| Gelehrter | Handwerk, Rätseln, Wissen | Überlieferte Reime | Verlockung der Geheimnisse |
| Hüter | Heilen, Verständnis, Wahrnehmung | Schattenkunde | Pfad der Verzweiflung |
| Schatzsucher | Erkunden, Heimlichkeit, Untersuchen | Diebstahl | Drachenkrankheit |
| Streiter | Athletik, Beeindrucken, Jagen | Feindwissen mit Feindart | Fluch der Rache |

Beim Streiter muss zusätzlich eine Feindart gewählt werden: Böse Menschen, Orks,
Spinnen, Trolle, Warge oder Untote. Die Auswahl wird beim Übernehmen und vor dem
Speichern geprüft; ein Wechsel ersetzt die frühere Berufungsquelle einschließlich
Feindwissen, ohne Boni zu stapeln. Im Charakterbogen steht das Merkmal als
„Feindwissen: Orks“ (entsprechend der Auswahl). Die Feindart bleibt beim
Zurückgehen und in lokalen Entwürfen erhalten. Gespeicherte Helden und
JSON-Sicherungen verwenden weiterhin die vorhandene Merkmalsliste; dafür ist
keine neue Datenbank- oder JSON-Version erforderlich. Die Texte führen keine
automatischen Boni gegen Gegner und keine automatische Schattenprogression ein.

### Bisherige Erfahrung (GRW S. 46)

Das vollständig bereitgestellte Foto bestätigt zehn Startpunkte. Die Kosten
werden für jede einzelne Steigerung bezahlt und über mehrere Ränge addiert:

| Zielrang | Fertigkeit | Kampffähigkeit |
| --- | --- | --- |
| 1 | 1 | 2 |
| 2 | 2 | 4 |
| 3 | 3 | 6 |
| 4 | 5 | nicht angeboten |

Die Erstellung bietet Fertigkeiten bis Rang 4 und Kampffähigkeiten bis Rang 3
an, entsprechend den fotografierten Tabellen. Wissen 1 → 4 kostet 2 + 3 + 5 =
10 Punkte, während 0 → 4 mit 11 Punkten das Budget überschreitet. Das Absenken
eines gekauften Rangs erstattet dieselben Kosten, z. B. fünf Punkte für 4 → 3.
Startwerte können weiterhin nicht unterschritten werden.

Auswahl, Tooltip, Rücknahme und abschließende Speicherprüfung verwenden dieselbe
Kostentabelle. Das Budget wird immer gegen die ursprünglichen kulturellen
Startwerte gerechnet, auch nach Zurückgehen oder Neuladen. Bestehende Helden
werden nicht rückwirkend umgeschrieben. Alte Erstellungsentwürfe bleiben erhalten:
Ist ihre Verteilung nach der korrigierten Tabelle zu teuer oder außerhalb der
Ranggrenzen, erscheint eine Warnung und Weiter/Speichern wird verhindert. Die
Verteilung kann durch Rücknahme korrigiert oder ausdrücklich auf die kulturelle
Basis zurückgesetzt werden. Ein Zurücksetzen löscht nicht die Kulturwahl.

Tests prüfen alle Tabellenzeilen, das Buchbeispiel, Erstattungen, Ranggrenzen,
die Speicherprüfung, wiederholte Navigation und die Korrektur alter Entwürfe.
Das bestehende JSON- und IndexedDB-Format bleibt unverändert. Die Ranggrenzen
gelten nur für die Erstellung, nicht pauschal für bestehende Helden und Importe.

## Prüfung

```sh
npm run lint
npm run test                  # Unit-Tests einschließlich JSON-Validierung
npm run test:storage          # echte IndexedDB in Chromium
npm run test:stories          # Stories und play-Tests in Chromium
npm run build
npm run build:pages
npm run check:pages           # prüft dist/ auf Versionen und Unterpfad
npm run build-storybook
```

Für Chromium unter Linux: `npx playwright install --with-deps chromium`.
Watch-Modi: `test:watch` und `test:stories:watch`.

`.storybook/main.ts` ersetzt das Owlbear-SDK und den Charakterspeicher durch
isolierte Mocks aus `src/storybook/`. Jede Story erhält zurückgesetzte Beispieldaten
und einen eigenen React-Query-Client. Die Vorschau verändert keine echten Helden
oder Owlbear-Popover. Die vollständige Erstellung verwendet den echten
`CreateContextProvider`. Die Standard-Fixtures verwenden Waldläufer des Nordens. Zusätzliche
Stories prüfen die Bardinger und ihre kulturelle Fertigkeitswahl.

Kulturen werden vor Darstellung, Übernahme und Speichern auf vollständige
Erstellungsdaten geprüft. Unvollständige Kulturen erscheinen
mit einem Hinweis auf die fehlenden Bereiche und sind nicht auswählbar. Die
Prüfung ersetzt keinen Abgleich der Spielwerte am GRW; fehlende Werte werden
nicht ergänzt oder durch Nullwerte ersetzt.

Neue Stories verwenden `Meta`/`StoryObj` aus `@storybook/react-vite` und
`expect`, `fn`, `userEvent`, `within` aus `storybook/test`. Speicher-Tests verwenden
`*.browser.ts` und echte IndexedDB statt des Storybook-Mocks. Integration mit
Owlbear Rodeo muss zusätzlich im Spielraum geprüft werden.

## Fertigkeitsproben und Würfeldialog (#10)

Ein Klick auf eine Fertigkeit öffnet die Vorschau. Erst „Würfeln“ bestätigt die
Auswahl und startet den gewählten Würfelanbieter; Abbrechen verbraucht keine Hoffnung. Bevorzugte
Fertigkeiten und passende Gegenstände werden vorbelegt und können angepasst
werden. Die Regeln wurden mit dem Nutzer anhand des Grundregelwerks der
2. Edition ohne Hausregeln abgeglichen:

- Bevorzugt: zwei Heldenwürfel, besseres Ergebnis; benachteiligt: schlechteres.
  Beides zusammen hebt sich unabhängig von der Zahl der Quellen auf. Die Auswahl
  ist ohne Begründung änderbar. Bei Schatten ab maximaler Hoffnung sind alle Würfe
  automatisch benachteiligt (GRW S. 20); eine Bevorzugung hebt dies auf. Der Dialog
  zeigt Ursache und effektiven Modus, die Bestätigung prüft den aktuellen Speicherstand.
- Höchstens ein passender Gegenstandsbonus: +1W6.
- Einmalig 1 eigene Hoffnung für +1W6; inspiriert stattdessen +2W6.
  Der Stern neben Hoffnung schaltet Inspiration für diese Probe ein oder aus.
  Sein Tooltip zeigt Merkmale und Volk aus dem Heldenbogen als Hinweise.
  Ob ein Merkmal oder Volksbonus zutrifft, entscheidet der Spieler.
- Ein zugesagter Helfer mit mindestens einem Punkt in einer passenden Fertigkeit: +1W6.
  Es darf eine andere Fertigkeit sein; die Spielleitung entscheidet über ihre Eignung.
  Der Helfer zahlt 1 eigene Hoffnung manuell in seinem Bogen. Die lokalen
  Bibliotheken erlauben keine Prüfung oder Abbuchung bei anderen Spielern.
- Weitere situative Zusatz-/Abzugswürfel sind frei einstellbar. Die Zahl der
  Erfolgswürfel sinkt höchstens auf 0. Bereits gewählte Boni nicht doppelt zählen.

`src/character-sheet/roll/rollPlan.ts` erzeugt den Würfelplan mit
Quellen, Kosten, Schwellenwert und Zuständen. Eigene Hoffnung wird vor dem Würfeln
atomar vom aktuellen Speicherstand abgezogen; Doppelklicks starten keine zweite
Probe. Nachweisliche Startfehler buchen sie zurück. Nach Wurfstart bleibt sie bei
einem unklaren Fehler verbraucht, da der Wurf bereits erfolgt sein kann.
Der Dialog weist darauf hin; vor erneutem Würfeln das Ergebnis prüfen.

## TOR-Auswertung und eigene Einzelwürfel (#4)

`src/character-sheet/roll/evaluateRoll.ts` ist eine reine, vom Würfelanbieter
unabhängige Funktion. Sie erhält den bestätigten Würfelplan und Einzelwürfel
(Zahlen 1–10 oder benannte Sonderseiten für den Heldenwürfel, W6-Seiten 1–6).
Die folgenden Regeln wurden im Gespräch anhand des GRW vom Nutzer bestätigt:

- Gandalf führt automatisch zum Erfolg. Das Auge zählt 0; bei Verzweifelt
  führt das gewählte Auge unabhängig von der Summe zum Fehlschlag.
- Bei Erschöpft zählen die W6-Ergebnisse 1–3 als 0; eine 6 bleibt ein Erfolgszeichen.
- Ohne Sonderregel gelingt eine Probe bei Summe größer oder gleich Schwellenwert.
  Nur gelungene Proben erhalten einen Erfolgsgrad: ohne Zeichen normal,
  mit einem Zeichen gut, ab zwei Zeichen außergewöhnlich. Die genaue Anzahl
  der Erfolgszeichen bleibt auch oberhalb von zwei erhalten; Effekte werden
  nicht automatisch für sie ausgewählt oder verbraucht.
- Die Reihenfolge des Heldenwürfels lautet Auge < 1 < … < 10 < Gandalf.
  Bevorzugt wählt den besten, benachteiligt den schlechtesten; nur der gewählte
  Würfel löst Sonderwirkungen aus.
- Hoffnungskosten ändern Verzweifelt erst für die **nächste** Probe, nicht
  rückwirkend für den gerade bestätigten Wurf. Bei Bestätigung werden die
  aktuellen Speicherdaten gelesen. Die atomare Abbuchung liefert bei
  Hoffnungseinsatz den Stand für diesen Schnappschuss; spätere Änderungen
  während des Wartens beeinflussen die laufende Probe nicht.

Die eigenen Würfel liefern vollständige Einzelwerte; der Auswerter prüft Anzahl
und zulässige Seiten. Es gibt keinen Rückfall auf eine bloße Gesamtsumme.
Bevorzugte und benachteiligte Proben übergeben beide Heldenwürfel an die lokale
TOR-Auswertung; Sonderseiten werden nach ihrer Bedeutung eingeordnet.

Die Stories unter `Charakterbogen/Probenauswertung` und der Grenzwerttest im
Charakterbogen prüfen den echten Kontext mit kontrollierten eigenen Würfeln.
Das umfasst Sonderseiten, Zustände vor dem Hoffnungseinsatz, spätere Änderungen
am Bogen, ungültige Einzelwerte sowie SW − 1, SW und SW + 1 für alle Attribute.
Ein echter Test mit zwei Spielern in Owlbear steht weiterhin aus. Angriffe,
Sonderfähigkeiten und automatische Schattenfolgen sind nicht Bestandteil der
gewöhnlichen Fertigkeitsproben. Elbengeschick nutzt jetzt den getrennten Ablauf
für magische Erfolge (siehe unten).

## Builds und Veröffentlichung

`npm run build` erzeugt `dist/` für Hosting im Root. `npm run build:pages`
verwendet `/TheOneRingExt/`; alternativ den Basispfad über `VITE_BASE_PATH`
setzen. Vite baut beide HTML-Seiten und passt Manifest, Assets und das
Erstellungs-Popover an den Basispfad an. Der Betrieb benötigt nur statisches
HTTPS-Hosting, kein Node.js.

Die Version steht in `package.json`. `npm version patch --no-git-tag-version`
aktualisiert Paket, Lockdatei und Owlbear-Manifest. Der Release-Workflow prüft diese
Version gegen den gepushten Tag `vX.Y.Z`, erstellt ein Release mit ZIP und deployt
GitHub Pages. Die vollständige Anleitung steht in der
[Projekt-README](../README.md#github-pages-versionen-und-releases).

Der PR-Workflow prüft Lint, Unit-, IndexedDB- und Storybook-Tests, den Pages-Build
mit Pfadprüfung sowie den Storybook-Build. Er veröffentlicht nichts.

## Eigene Würfel (#9)

Die Erweiterung verwendet ausschließlich eigene Würfel ohne zusätzliche
Erweiterung oder Backend. Der Probendialog startet den Wurf direkt über „Öffentlich würfeln“ oder
„Privat würfeln“ am unteren Rand; Icons und Tooltips erläutern die Sichtbarkeit. Auch die zufällige Attributreihe bei der
Charaktererstellung nutzt einen eigenen W6. `crypto.getRandomValues` mit Rejection
Sampling erzeugt jede Seite genau einmal; dieselben Werte werden ausgewertet und
angezeigt. Fehlende sichere Zufallszahlen führen zu einem sichtbaren Startfehler.

In Owlbear zeigt `dice-overlay.html` die eigenen Würfel als transparente Fläche
über der Karte. Three.js rendert W6 und W12, Rapier simuliert Boden, Begrenzungen
und Kollisionen zwischen den Würfeln. Die Simulation wird vor dem Abspielen
berechnet; die Beschriftung wird durch eine feste Rotation der Seitenzuordnung
so gewählt, dass das bereits ermittelte Ergebnis oben liegt. Während der Bewegung
ändert sich keine Beschriftung. Die Physik erzeugt keine neuen Spielwerte und
bucht keine Ressourcen. Die Darstellung dauert höchstens drei Sekunden.

Ein Hintergrundfenster (`background_url` im Manifest) empfängt öffentliche Würfe
auch bei geschlossenem Charakterbogen. Der eigene Wurf wird per lokalem Broadcast
übergeben und erst nach bestätigtem Öffnen schließt der Charakterbogen. Fehlt der
Hintergrund, bleibt das gültige Ergebnis im bisherigen Dialog sichtbar. Die
Nutzdaten der Anzeige stehen ausschließlich im URL-Fragment, nicht im HTTP-Pfad
oder Query-String. Private Würfe werden nur lokal weitergereicht.

Die Würfel sind elfenbeinfarben mit roten, selbst gezeichneten Zeichen: Auge,
Gandalf-Rune, Erfolgszeichen auf der Sechs sowie hohle Ziffern für W6-Seiten 1–3.
Die drei Sonderzeichen liegen als transparente SVG-Dateien unter
`src/assets/img/dice/` und werden vor dem Texturaufbau dekodiert. Dieselben SVGs
versorgen auch die bisherige Canvas-Ansicht. Die Symbole werden in der 3D-Würfel-Story im Zusammenhang gezeigt;
Quellen und Gestaltungsdetails stehen im dortigen README.

Gestaltungsreferenz ist das offizielle
[White Dice Set](https://freeleaguepublishing.com/shop/the-one-ring/white-dice-set/),
mit [Produktfotos bei Philibert](https://www.philibertnet.com/en/the-one-ring/108786-the-one-ring-white-dice-set-7350105220470.html).
Es werden keine Herstellertexturen oder Produktfotos eingebunden. Die technische
Architektur folgt den Möglichkeiten des offiziellen
[Owlbear-Würfelbeispiels](https://docs.owlbear.rodeo/extensions/examples/dice/)
und der [Popover-API](https://docs.owlbear.rodeo/extensions/apis/popover/);
der Implementierungscode ist eigenständig.

Einzelwerte, verworfene Heldenwürfel und erschöpfte Ergebnisse bleiben als Text
sichtbar. Bei fehlendem WebGL, verkanteten Würfeln oder mehr als 32 Würfeln gibt es
einen Textfallback; diese Grenze betrifft nur die 3D-Ansicht. Die Rollbewegung ist
abschaltbar und startet bei „Bewegung reduzieren“ ausgeschaltet. Schließen oder
Escape gibt die Karte wieder frei: Ein transparentes Owlbear-Popover leitet
Mausklicks nicht an die darunterliegende Karte weiter. Animationen, GPU-Ressourcen,
Timer und Abonnements werden aufgeräumt. Die Hintergrund- und Overlay-Seiten
werden statisch mit GitHub Pages ausgeliefert; ein Node-Backend ist nicht nötig.
Außerhalb von Owlbear bleibt der bisherige Ergebnisdialog verfügbar; die neue
Physikansicht lässt sich in Storybook unter „3D-Würfel auf dem Spielfeld“ prüfen.

Öffentliche Würfe übertragen einen versionierten Schnappschuss aus Würfelplan und
Einzelwerten über Owlbear Broadcast an andere Clients im Raum. Empfänger validieren
Raum, Version, Würfelzahl und Seitenwerte und würfeln oder buchen keine Kosten
erneut. Die letzten 200 IDs werden zur Duplikaterkennung gehalten. Private Würfe
bleiben lokal. Eine technische Obergrenze von 100 Erfolgswürfeln verhindert
übermäßige Pakete und Darstellung; das ist keine Spielregel. Broadcastfehler lassen
den gültigen lokalen Wurf bestehen und zeigen eine Warnung. Es gibt keinen
persistenten Verlauf und keine kryptografische Betrugssicherung. Die APIs und
Grenzen folgen der [Owlbear-Broadcast-Dokumentation](https://docs.owlbear.rodeo/extensions/apis/broadcast/).

Automatisierte Chromium-Tests prüfen Darstellung, Weiterleitung, Duplikate,
private Würfe, Fehler, reduzierte Bewegung und Textfallback mit isolierten Mocks.
Ein echter Test mit zwei Spielern in Owlbear steht
noch aus. Angriffe und Schutzwürfe sind weiterhin gesondert zu implementieren.

## Illustrationen (#21)

Die Auswahlkarten verwenden 41 neue Aquarell-/Tuscheillustrationen im Stil der
Gönnerbilder: 23 Ausrüstungsteile, zwölf Kulturen und sechs Berufungen. Optimierte
WebP-Dateien liegen unter `src/assets/img/illustrations/`; Herkunft, Inventar und
Prompts stehen dort in `PROVENANCE.md` bzw. `../illustration-manifest.json`.
Die sortierte Storybook-Galerie ersetzt die frühere HTML-Bildvorschau. Die 24 ersetzten PNG-Dateien
sind entfernt; die Anwendung und Storybook verwenden die neuen WebP-Dateien.

Ausrüstungsbilder werden vollständig eingepasst, Personenmotive füllen die
Bildfläche. Alle haben Alternativtexte, verzögertes Laden und eine sichtbare
Ersatzdarstellung mit Saurons Auge bei fehlendem/defektem Bild. Berufungsbilder sind reine
Darstellungsdaten; Charaktere und JSON-Sicherungen behalten ihr Format. Die
Bilder allein schalten unvollständige Kulturen nicht frei. Logo, Icons und
nutzerseitige Porträts bleiben separate Aufgaben. Storybook enthält unter
`Charaktererstellung/Illustrationen` die 54 Szenen- und Ausrüstungsbilder sowie alle 144 Porträts in den
Kategorien Kulturen, Berufungen, Ausrüstung, Gönner und Porträts sowie Fehlerfälle. Jede
Kategorie ist alphabetisch sortiert und als eigene Story mit einem Motiv-Control verfügbar; die früheren
„Vorbereitete …“-Seiten wurden in die bestehenden Karten-Vorschauen integriert.

## Porträts und Helden-Tokens (#12)

### Vorgefertigte Porträts (#25)

Das Porträtmenü bietet zusätzlich „Porträt auswählen“. Der Dialog enthält
Filter für Kultur, Berufung und Geschlecht sowie Bildkarten mit expliziter
Übernahme, Abbrechen und einem roten Auswahl-Badge. In der Erstellung, der
Heldenverwaltung und im eigenständigen Editor werden Kultur und Berufung des
Helden beim Öffnen vorausgewählt. Ein Filterwechsel ändert keine Charakterwerte
oder vorhandenen Porträts. Nicht verfügbare Kombinationen erhalten einen
Leerzustand; eigene Uploads bleiben über das Porträtmenü möglich.

Die Sammlung deckt zwölf Kulturen × sechs Berufungen × weiblich/männlich ab:
144 eigenständige Bilddateien. Je Kultur/Geschlecht bleibt eine feste Figur
über alle Berufungen erhalten; nur Kleidung und Berufsausrüstung ändern sich.
Die weiblichen Figuren der Kulturen besitzen ausdrücklich unterschiedliche
Gesichter. Die Darstellung besteht aus Kopf und Schultern ohne Hände oder
Unterarme. Alle Varianten werden als Bearbeitung ihrer festen Basis erzeugt.
Streiter besitzen ausgearbeitete schützende Helme. Die 48 Streiter- und
Hüterporträts zeigen keine sichtbaren Waffen, Schilde oder zugehörigen
Trageriemen; die verbesserten Helme, Rüstungen und Kleidungsdetails bleiben
erhalten. Die Schulterpartien sind frei von hervorstehender Ausrüstung.
Diese Ausrüstungsüberarbeitung verändert keine Spielwerte;
Ausgangsbilder, Prompts und Hashes sind im Bildmanifest dokumentiert.

Die Auswahl zeigt höchstens zwölf Bilder je Seite, passende Trefferzahl und
Seitenwechsel. Ein Filterwechsel setzt Seite und unbestätigte Kartenauswahl
zurück, ohne das gespeicherte Porträt zu ändern. Auch vorbereitete Kultur- und
Berufungsnamen sind filterbar, ohne deren Erstellungsregeln freizuschalten.
Für nicht abgedeckte Filter (etwa „divers“ oder eigene Kulturen) bleibt der
Leerzustand erhalten. Metadaten, Identitätsreferenzen und Filter werden nicht
im Charakter gespeichert. Die Übernahme verwendet den vorhandenen runden
PNG-Zuschnitt, Speicher- und Tokenablauf; JSON v4 und IndexedDB-Version bleiben
unverändert.
Lade-, Dekodier- und Speicherfehler bleiben sichtbar; fehlende Vorschaubilder
zeigen Saurons Auge. Ein abgebrochener oder fehlgeschlagener Download ersetzt
kein gespeichertes Porträt.

Auch die nachträgliche Porträtauswahl verwendet die Avatar-Karten der
Charaktererstellung: runder Avatar, Porträtname, Kultur, Berufung und Geschlecht
als Untertitel sowie die gemeinsame Markierung für die aktuelle Auswahl.
Im Erfahrungsschritt stehen die drei Fertigkeitsblöcke auf schmalen Ansichten
untereinander; ab 720 Pixel verfügbarer Inhaltsbreite erscheinen sie
nebeneinander. Die Kampffähigkeiten nutzen auf schmalen Ansichten die volle Breite.

Assets und vollständige Imagegen-Prompts liegen unter
`src/assets/img/portraits/`, die Bildzuordnungen in `portraits/library.ts`.
Storybook: `Charaktererstellung/Illustrationen/Porträts` bietet Controls für
Kultur, Berufung und Geschlecht;
sie gehören auch zur Gesamtübersicht.
Die Funktionstests für Auswahl, Filter, Abbrechen und Ladefehler stehen
gebündelt unter `Helden/Porträt`. Chromium-Speichertests prüfen alle 144 echten
Dateien, runde Transparenz, erneutes Öffnen und JSON-Transfer als neue Kopie.

Im letzten Erstellungsschritt „Persönlichkeit“ stehen unter dem Namen drei
Porträtkarten mit rundem MUI-Avatar im responsiven Kartenraster: Männlich, Weiblich und Upload.
Der Titel nennt die Auswahl, der Untertitel Kultur und Berufung. Die beiden Vorschläge sind auf
die gewählte Kultur und Berufung abgestimmt; ein Klick übernimmt das Bild und
markiert die Karte wie die übrigen Auswahlkarten mit Rahmen und „Ausgewählt“-Badge oben rechts. Die Upload-Karte öffnet unmittelbar
die Dateiauswahl und zeigt nach erfolgreicher Verarbeitung das eigene Bild.
Das Porträt ist optional und lässt sich entfernen. Auswahl und Bild bleiben
beim Zurückgehen erhalten; Änderungen an Kultur oder Berufung ersetzen ein
bereits gewähltes Bild nicht automatisch. Fehlende Vorschläge und Uploadfehler
werden sichtbar angezeigt. Während der Verarbeitung sind Navigation und
Auswahl gesperrt. Die Kartenauswahl bleibt nur im Erstellungszustand; gespeichert
wird weiterhin ausschließlich der runde PNG-Inhalt.
In der
Heldenübersicht lassen sich Bilder über die Card Actions hochladen, ersetzen
oder entfernen; der vorhandene Avatar dient als einzige Bildvorschau. Unterstützt
werden PNG, JPEG und WebP bis 5 MB, höchstens 8192 Pixel je Seite und 20 Megapixel.
Dateityp und Inhalt werden geprüft und im Browser dekodiert. Mittiger quadratischer
Zuschnitt und kreisförmige Alphamaske ergeben ein transparentes PNG mit 256 × 256
Pixeln; auch rechteckige Vorlagen ergeben immer einen runden Token. Metadaten der
Quelldatei werden nicht übernommen. Der Bildausschnitt ist derzeit nicht verschiebbar.

`Character.portrait` ist ein optionales eingebettetes PNG. Alte Helden ohne Feld
bleiben unverändert nutzbar; die bestehende IndexedDB-Objektstruktur benötigt keine
neue Datenbankversion. JSON-Format v4 nimmt Porträt und optionales Inventar mit, liest weiterhin v1/v2/v3
und importiert neue IDs ohne Raumzuordnung. Vor dem atomaren Import werden alle
Porträts zusätzlich dekodiert und erneut rund gerastert; ein beschädigtes Bild
verhindert den gesamten Import. Im Charakterblatt liegt das Bild in der Mitte
hinter dem vorhandenen Ring, in der Heldenübersicht erscheint es als Avatar.

Ein Klick auf den Namen oder Avatar in der Heldenkarte übernimmt die lokale Auswahl auch dann, wenn
keine Szene geöffnet ist oder die Token-Aktion scheitert. Die Oberfläche zeigt
in diesem Fall eine Warnung und erlaubt dieselbe Auswahl erneut. Ohne Porträt
wird ein mitgelieferter runder PNG-Ersatz-Token verwendet. Dieser wird mit
`node scripts/generate-token-icon.mjs` ohne zusätzliche Abhängigkeiten erzeugt. Neue Tokens erscheinen in
der Mitte des sichtbaren Kartenausschnitts auf der Charakterebene, sind sichtbar,
unverriegelt und ein Rasterfeld groß. Raumrechte werden geprüft und weiterhin
durch Owlbear durchgesetzt. Beim Wechsel bleibt der bisherige Token stehen.

Im Owlbear-Charakterbogen stehen oben links ein X zum Schließen und daneben
„Token platzieren“. Der Platzierungsbutton ist gesperrt, wenn der eigene Token
dieses Helden bereits in der aktuellen Szene liegt, keine Szene bereit ist oder
der Status noch geprüft wird. Änderungen an der Szene aktualisieren den Zustand;
nach Entfernen des Tokens lässt er sich erneut platzieren. Fehler bleiben sichtbar.
Das Schließen berücksichtigt ungespeicherte Ressourcen. Der eigenständige Editor
zeigt diese Owlbear-Aktionen nicht an.

Auch der Schattenpfad im Charakterbogen ist anklickbar und öffnet ein Text-Popup.
Die vorhandenen Beschreibungen für „Versuchung der Macht“ und „Wandertrieb“ werden
aus den Berufungsdaten übernommen. Für unbekannte oder noch nicht ergänzte
Schattenpfade erscheint ein Hinweis auf die fehlende Beschreibung.

Eine feste ID aus Raum, Spieler und Held sowie entsprechende Token-Metadaten
verhindern Duplikate. Doppelklicks werden zusammengeführt; Web Locks serialisieren
Fenster derselben Origin. Ein vorhandener eigener Token wird aktualisiert, ohne
Position, Skalierung, Sichtbarkeit oder Drehung zu verändern. Fremde Spieler-Tokens
werden nicht übernommen. Das Verlassen der Heldenansicht bricht noch laufende
Vorbereitungen ab; Szenenwechsel werden vor dem Schreiben abgefangen und Listener
werden aufgeräumt. Manuell kopierte Duplikate werden nicht ungefragt gelöscht.

Gemeinsame Porträts verwenden die offizielle
[Owlbear-Assets-API](https://docs.owlbear.rodeo/extensions/apis/assets/): Beim ersten
Platzieren eines Bildes muss der Nutzer das vorbereitete runde PNG im Owlbear-
Ordnerdialog speichern und danach im Bilddialog das neue TOR-Porträt auswählen.
Die API liefert beim Upload keine direkte Bildadresse zurück. Verwendet werden
anschließend gemeinsam erreichbare HTTPS-Bildadressen aus diesem Dialog, keine
lokalen Blob-URLs oder Base64-Szenenbilder. Die tatsächlich geladenen Bilddaten werden auf PNG/WebP, Größe, Erreichbarkeit
und transparente Ecken geprüft. Editierbare Dateinamen sowie abweichende Größen-
oder MIME-Angaben des Bilddialogs sind kein Identitätsnachweis und werden nicht
zum Ablehnen eines gültigen Porträts verwendet. Ein abgebrochener Dialog, ein
unpassendes Bild und eine nicht gemeinsam erreichbare Adresse erhalten jeweils
eine eigene Fehlermeldung. Eine lokale, separate IndexedDB
`the-one-ring-token-assets` (v1) cached die Zuordnung pro Spieler und Bildinhalt;
sie ist nicht Teil der JSON-Sicherung. Bei nicht mehr erreichbaren Bildern wird
der Cacheeintrag entfernt und eine erneute Verknüpfung angeboten. Nach Import oder
Gerätewechsel kann eine erneute Owlbear-Bildauswahl nötig sein. Ein eigener
Backend-Dienst wird weiterhin nicht benötigt. Entfernen oder Ersetzen des lokalen
Porträts aktualisiert den Token bei der nächsten Heldenauswahl; es löscht keine
Bilder aus der Owlbear-Bibliothek.

Unit-Tests prüfen Identität, Mehrfachauswahl, Position/Größe, Besitzertrennung,
Berechtigungen, Szenenwechsel und Abbruch. Echte Chromium-Speichertests prüfen
runde Pixel/Transparenz, IndexedDB, JSON und alte Sicherungen. Storybook prüft
Upload/Ersetzen/Entfernen, Bilddialog-Abbruch, Cache-Wiederverwendung, Importfehler,
Heldenwechsel und das Porträt hinter dem Ring. Der echte Raumtest einschließlich
Bilddialogen und einem zweiten Spieler ist vor Abschluss von #12 noch erforderlich.


## Ausrüstung im Charakterbogen (#17)

„Waffen verwalten“ bzw. „Ausrüstung verwalten“ öffnet die gemeinsame Verwaltung.
Gegenstände aus dem Katalog werden als eigene Instanzen mit stabiler ID aufgenommen.
Jedes Exemplar behält seine Werte und zugeordneten Belohnungen; neue Exemplare
übernehmen keine Boni eines vorhandenen Gegenstands. Sämtliche mitgeführten Waffen
sind im Bogen erreichbar. Waffenwechsel und Griffwahl bestimmen die aktive Waffe.
Rüstung, Helm und Schild können angelegt, abgelegt, zurückgelassen und wieder
aufgenommen werden. Zurücklassen löscht keinen Gegenstand; Aufnehmen legt ihn nicht
automatisch wieder an. Zweihandführung und geführter Schild schließen einander aus,
auch beim Faustschild. Aktionskosten im Kampf werden noch nicht automatisch verbraucht
(Begegnungsverwaltung bleibt #20).

Bestätigte Regelbasis: Der Eine Ring, 2. Edition ohne Hausregeln. Der Nutzer hat für
#17 bestätigt: Beim Ablegen werden die vollständigen Belastungswerte von Helm und
Rüstung abgezogen, auch wenn die Gegenstände weiter mitgeführt werden. Mitgeführte
Waffen und abgelegte, mitgeführte Schilde zählen weiter; zurückgelassene Gegenstände
zählen nicht. Schutz stammt aus angelegter Rüstung/Helm, Schildparade nur aus dem
angelegten Schild. Eine konkrete GRW-Seitenstelle wurde noch nicht geliefert.
Ausdauer, Hoffnung, Verletzungen und alle anderen aktuellen Ressourcen bleiben bei
Ausrüstungsänderungen erhalten; Erschöpft folgt der aktualisierten Belastung.

Das optionale `sheet.inventory` besitzt Datenversion 1. JSON-Export verwendet Format
v4 und liest v1–v3 weiterhin ein. Die IndexedDB-Struktur bleibt Version 1, da weder
Tabellen noch Indizes geändert werden. Alte Datensätze bleiben unverändert lesbar.
Erst die erste Ausrüstungsaktion übernimmt den aktuellen Bogen innerhalb derselben
Schreibtransaktion ins Inventar. IDs für alte Gegenstände sind deterministisch.
Eindeutige Griffvarianten mit übereinstimmenden individuellen Werten werden als ein
Gegenstand erhalten. Mehrdeutige gleichnamige Einträge bleiben getrennt und werden
mit einem Prüfhinweis angezeigt; unklare Belohnungstexte werden nicht willkürlich
zugeordnet und bleiben im Bogen erhalten. Eine aktive Waffe wird für Altbestand
nicht geraten. `weapons`, `armor`, `helm` und `shield` bleiben abgeleitete Felder für
den Bogen; `parry` bleibt der Grundwert ohne Schildbonus.

Ausrüstungsbefehle werden atomar auf den neuesten gespeicherten Stand angewandt.
Parallele Änderungen an Hoffnung und anderen aktuellen Werten überschreiben damit
keine Gegenstände und umgekehrt. Der Erfolg wird erst nach Transaktionsabschluss
angezeigt. JSON-Import validiert IDs, Werte, Verweise, Handbelegung, Version und
Ablageort vor dem Schreiben vollständig.

## Storybook-Controls und Testfälle

Der Bereich `Charaktererstellung` ist in `Ablauf`, `Schritte`, `Komponenten`,
`Illustrationen` und `Tests` gegliedert. Die sieben Schritte stehen in der
Reihenfolge der Erstellung: Kultur, Berufung, Erfahrung, Ausrüstung,
Belohnung und Vorteil, Gönner und Persönlichkeit. Einzelne Karten und die
Navigation stehen bei den Komponenten; der technische Erstellungskontext
steht unter Tests. Deutsche Anzeigenamen ersetzen interne Komponentennamen.
Die bestehenden Story-IDs und Links bleiben dabei erhalten.

Die Docs zeigen je Komponente eine interaktive Hauptstory mit Controls.
Reine Vorschauen für einzelne Datensätze und Symbolvarianten sind entfernt;
Kultur, Berufung, Gönner sowie Darstellungsvarianten werden an der jeweiligen
Hauptstory eingestellt. Die Illustrationen haben eigene Kategorie-Stories
mit Motiv-Controls und eine gemeinsame Gesamtübersicht. Ratings, Attributwerte, Zahlenfelder
und Porträts synchronisieren ihre Änderungen mit den Storybook-Args.
Kontextabhängige Anzeigen bieten `hero`, `loading` und `empty` als Controls;
vorbereitete Erstellungsschritte starten mit einem veränderbaren `hero`.
Eine Änderung dieser Startdaten setzt den lokalen Beispieldialog zurück.

Eigenständige Abläufe, Fehlerfälle und Regressionstests bleiben als Stories
erhalten. Wo ein Test bewusst einen eigenen Speicher-/Würfelkontext aufbaut,
sind Controls deaktiviert, damit keine wirkungslosen Einstellungen angeboten
werden. Diese Fälle werden direkt über die jeweilige Story ausprobiert.

Die Auswahlkarten der Erstellung nutzen ein gemeinsames Raster: eine Spalte
unter 600 Pixel verfügbarer Breite und zwei ab 600 Pixel. Kultur, Berufung,
Ausrüstung und Gönner bleiben auf Desktop auf zwei Spalten begrenzt.
Porträtkarten können ab 780 Pixel verfügbarer Breite drei Spalten verwenden.
Die Breite des Inhaltsbereichs entscheidet, auch in schmalen Einbettungen.

Alle Erstellungsschritte verwenden einen eigenen scrollbaren Inhaltsbereich.
Schritttitel und Navigation bleiben darüber bzw. darunter sichtbar; beim
Schrittwechsel wird der aktive Bereich in den sichtbaren Ausschnitt geholt.
Dialoge für Kultur und Berufung bleiben davon unabhängige MUI-Popups.

Im Ausrüstungsschritt gliedern vier Accordions die Auswahl in Waffen, Rüstung
(einschließlich Helm), Schilde und nützliche Gegenstände. Waffen sind anfangs
geöffnet; jeweils nur ein Bereich ist aufgeklappt. Die Auswahl bleibt beim
Wechsel erhalten, Titel und Navigation bleiben sichtbar.

Auf mobilen Ansichten unter 600 Pixeln füllt der aktive Erstellungsschritt den
sichtbaren Bereich. „Weiter“ öffnet den nächsten Abschnitt oben und fokussiert
seine Überschrift. Nur der Inhalt zwischen Überschrift und Navigation scrollt;
die äußere Seite ist währenddessen gesperrt. Lange Karten bleiben vollständig
erreichbar. Die Höhe folgt dem sichtbaren Browserbereich auch bei eingeblendeter
Bildschirmtastatur; beim Verlassen wird die Seitensperre entfernt.
Die Desktop-Schrittübersicht bleibt erhalten. Der Storybook-Test
„Schrittwechsel und Scrollbereich“ prüft dies mit 390 × 844 Pixeln.

Der letzte Schritt wird ausdrücklich über „Speichern“ abgeschlossen. Eingabe
des Namens oder Enter im Namensfeld speichern nichts; Enter beendet nur die
Tastatureingabe. Danach können Porträtvorschläge oder ein Upload gewählt werden.
Mobile und Touch-Eingabefelder verwenden mindestens 16 Pixel Schriftgröße,
um Fokus-Zoom zu vermeiden. Der normale Seitenzoom bleibt verfügbar.

In der Heldenübersicht stehen Neu, Import und Export als Outline-Buttons mit
Icons oberhalb der Auswahl; auf kleinen Ansichten bricht die Leiste um.
Der dauerhafte Speicherhinweis steht unterhalb der Heldenkarten.
Der Porträt-Button erläutert Upload und Token-Verknüpfung im Tooltip.
Die Hauptstories für Charakterbogen und Heldenübersicht verwenden zur Kultur
und Berufung passende Bilder aus der Porträtsammlung, mit demselben runden
PNG-Zuschnitt wie in der Anwendung. Testfälle ohne Porträt bleiben gesondert erhalten.

Verwaltungsaktionen wie Speichern, Porträt, Import/Export, Übernehmen,
Hinzufügen und Schließen tragen passende MUI-Icons zusätzlich zur Beschriftung.
Vorübergehende Erfolgs- und Porträtrückmeldungen verschwinden nach sechs Sekunden.
Fehler, Warnungen und dauerhafte Speicherhinweise bleiben sichtbar.
Heldenübersicht, Charakterbogen und eigenständiger Editor zeigen beim ersten
Laden MUI-Skeletons passend zur jeweiligen Ansicht. Vorhandene Daten bleiben bei
Hintergrundaktualisierungen sichtbar. Die Vorschau unter
„Komponenten/Charakter-Ladeansicht“ bietet alle Varianten über Controls; bei
reduzierter Bewegung sind die Platzhalter nicht animiert.

Auf dem Handy liegt die Navigation oberhalb des Inhalts. Name und Ressourcen
des Charakterbogens umbrechen unabhängig; Porträt, Angaben und Fertigkeiten
richten sich nach der tatsächlich verfügbaren Inhaltsbreite. Lange Texte
vergrößern ihre Felder, statt nachfolgende Beschriftungen zu überlagern.

Ungespeicherte Namen, aktuelle Ressourcen und übernommene Charakterentwürfe
schützen interne Ansichtswechsel mit einer Verwerfen-Abfrage. Bei abgelehnter
Abfrage bleiben die Eingaben erhalten. Beim Verlassen bzw. Neuladen der Seite
wird die native Browserwarnung angefordert; ihr Erscheinen beim Schließen eines
Owlbear-Popovers hängt vom Host und Browser ab. Dieser Schutz speichert keine
Entwürfe automatisch und ändert das Sicherungsformat nicht.
Auch das Porträtmenü kennzeichnet Bildauswahl, Upload, Verknüpfung und Löschen
mit Icons. Reine Spielwert- und Gegenstandsauswahlen behalten ihre Darstellung.


### Bardinger: Abgleich anhand bereitgestellter Regelbuchfotos

Die vom Nutzer bereitgestellten drei Fotos bestätigen die sechs Attributreihen,
Ausdauer = Kraft + 20, Hoffnung = Mut + 8 und Parade = Verstand + 12. Die 18
Fertigkeitswerte, Bögen oder Schwerter auf Rang 2 sowie eine weitere
Kampffähigkeit auf Rang 1 sind übernommen. Zwei Merkmale werden aus Eifrig, Groß,
Großzügig, Kühn, Stolz, Stur und Wild gewählt. Die Merkmals-Kurzbeschreibungen der
neu angelegten Einträge sind eigene Zusammenfassungen, keine neuen Regeleffekte.
Der bereits vorhandene Lebensstandard „Wohlhabend“ wurde nicht verändert; dieser
steht nicht im fotografierten Ausschnitt.

Genau eine der unterstrichenen Fertigkeiten Athletik oder Ermutigen wird als
kulturell bevorzugt gewählt. Die Entscheidung ist Pflicht, wird beim Zurückgehen
und im Erstellungsentwurf erhalten und getrennt von der Berufung ausgewertet.
Überschneidungen erzeugen keine doppelten Boni. Im gespeicherten Bogen bleiben
wie bisher die `favorite`-Markierungen maßgeblich; das Sicherungsformat ändert
sich dadurch nicht. Bestehende Helden werden nicht rückwirkend umgeschrieben.

Die kulturelle Gabe „Standhaft“ ist mit ihrer bestätigten Wirkung hinterlegt:
Tapferkeitswürfe sind bevorzugt. Die automatische Tapferkeitsprobe gehört nicht
zum vorhandenen Fertigkeitsdialog und wird durch diese Datenergänzung nicht
neu eingeführt. Die Fotos enthalten keine lesbare Seitenzahl. Allgemeine Vorteile
und die übrigen offenen Regelabgleiche aus #7 bleiben davon unabhängig.


### Hobbits: Regelbuchfotos und Namensgenerator

Die bereitgestellten Fotos der deutschen GRW-Seiten 36–37 bestätigen die
Hobbits aus dem Auenland: sechs Attributreihen, alle Fertigkeiten,
Ausdauer = Kraft + 18, Hoffnung = Mut + 10, Parade = Verstand + 12 und
Lebensstandard „Gewöhnlich“. Die Kultur ist für die Erstellung freigeschaltet.
Genau eine Fertigkeit, Auftreten oder Heimlichkeit, wird kulturell bevorzugt;
die Kampffähigkeiten und zwei Merkmale werden gemäß den fotografierten Optionen
gewählt. Die Kurzbeschreibungen sind eigene Zusammenfassungen.

„Hobbitverstand“ ist als Gabe hinterlegt: bevorzugte Weisheitswürfe und ein
zusätzlicher Erfolgswürfel bei Schattenproben gegen Gier. Eine automatische
Weisheits- oder Schattenprobe wird damit noch nicht eingeführt.

„Halblinge“ erlaubt Axt, Bogen, Dolch, Keule, Knüppel, Kurzschwert, Kurzspeer
und Speer sowie weiterhin waffenlose Angriffe; ein Großes Schild ist verboten.
Bogen und zweihändig geführter Speer bleiben erlaubt. Die Einschränkungen gelten
in den Auswahlschaltflächen, bei der Übernahme in den Erstellungszustand, beim
abschließenden Speichern und in den atomaren Inventaränderungen. Bestehende oder
importierte Gegenstände werden nicht gelöscht: unzulässige Altbestände werden
gekennzeichnet und können abgelegt oder zurückgelassen, aber nicht erneut
ausgerüstet werden.

Im Namensschritt erzeugt „Namen auswürfeln“ einen Vor- und Familiennamen aus
einer Auswahl sicher lesbarer Namen auf Seite 37. Die Liste ist keine
vollständige Abschrift. Männlich, weiblich oder zufällig ist wählbar. Nur ein
ausdrücklicher Klick ersetzt den aktuellen Namen; ein Wechsel der Liste lässt
ihren Inhalt unverändert. Der Name bleibt ein gewöhnlicher Text im bestehenden
Erstellungsentwurf und Charakterbogen. Datenbank- und JSON-Version bleiben
unverändert. Regel-, Storybook- und Chromium-Speichertests decken die neuen
Kulturdaten, Auswahl, Ausrüstungsbeschränkungen und Namensauswahl ab.


### Menschen aus Bree: Regelbuchfotos S. 38–39

Die Kultur ist mit allen sechs Attributreihen, 18 Fertigkeiten, Lebensstandard
„Gewöhnlich“ und den fotografierten Auswahlmöglichkeiten freigeschaltet.
Ausdauer = Kraft + 20, Hoffnung = Mut + 10, Parade = Verstand + 10. Genau eine
von Rätseln und Verständnis wird kulturell bevorzugt. Äxte oder Speere beginnen
auf Rang 2, eine andere Kampffähigkeit auf Rang 1. Zwei Merkmale werden aus
Ehrlich, Geduldig, Gerissen, Großzügig, Höflich, Rustikal, Treu und Wissbegierig
gewählt. Die Hintergrund- und Merkmalsbeschreibungen sind eigene Kurzfassungen.
Die Vorlieben für einfache Waffen im Hintergrundtext sind keine harte
Ausrüstungsbeschränkung; Bree erhält nicht die Einschränkungen der Halblinge.

„Breeblut“ ist als Gabe hinterlegt: Jeder Mensch aus Bree in der Gemeinschaft
erhöht ihren Gemeinschaftswert um 1. Der gemeinsame Gruppenwert wird weiterhin
manuell ohne Gönnerbonus eingegeben, einschließlich aller Breeblut-Boni. Ein
Hinweis am Feld nennt dies ausdrücklich. Der Gönnerbonus wird wie bisher einmal
addiert. Die App kennt keine vollständige Gruppenaufstellung und addiert daher
keinen weiteren Breeblut-Bonus auf den bereits eingetragenen Gruppenwert.

Der Namensgenerator verwendet nun auch gut lesbare Vor- und Familiennamen aus
der Bree-Tabelle auf Seite 39. Wie bei den Hobbits überschreibt erst ein Klick
auf „Namen auswürfeln“ den Namen. Die Namensliste ist eine Auswahl, keine
vollständige Abschrift. Kulturdaten, bevorzugte Fertigkeitswahl und beide
Namenslisten werden durch Regel- und Storybook-Tests geprüft. Bestehende Helden,
IndexedDB-Schema und Sicherungsformat bleiben unverändert.


### Waldläufer des Nordens: Abgleich der GRW-Fotos S. 40–41

Die neuen Fotos korrigieren die erste Attributreihe auf Kraft 7, Mut 5, Verstand 2
und den Lebensstandard auf „Bescheiden“. Die übrigen Attributreihen,
Ausdauer = Kraft + 20, Hoffnung = Mut + 6, Parade = Verstand + 14,
die Fertigkeitsränge und Merkmalsauswahl wurden bestätigt. Die Gabe „Könige der
Menschen“ verleiht weiterhin +1 auf ein frei gewähltes Attribut.
Genau eine von Jagen und Wissen muss als kulturell bevorzugt gewählt werden;
beide sind nicht mehr pauschal bevorzugt. Die Wahl bleibt von Berufungsboni
getrennt. Speere oder Schwerter beginnen auf Rang 2, eine weitere Kampffähigkeit
auf Rang 1. Die Merkmals-Kurzbeschreibungen sind eigene Zusammenfassungen.

„Treuepflicht der Dúnedain“ ist beschrieben: Außerhalb des Julfests werden in
einer Gefährtenphase höchstens aufgerundet Mut / 2 Hoffnung zurückgewonnen.
Es gibt noch keinen automatischen Gefährtenphasen-Ablauf; manuelle Änderungen
der aktuellen Hoffnung werden deshalb nicht beschränkt.

Die fotografierte Namensliste enthält Vornamen ohne Familiennamen. Der
Namensgenerator unterstützt nun auch diese Form und bietet eine Auswahl gut
lesbarer männlicher und weiblicher Waldläufernamen. Hobbit- und Bree-Namen
behalten ihre Familiennamen. Tests prüfen die Kulturdaten, die einzelne
Fertigkeitswahl und die Namensauswahl.

Bestehende Helden werden nicht umgeschrieben. Bereits begonnene Erstellungsentwürfe
übernehmen wie bisher die aktuellen Katalogdaten und müssen vor dem Speichern
eine gültige bevorzugte Fertigkeit auswählen; gekaufte Werte werden weiterhin
bei geänderten kulturellen Startwerten neu geprüft. Das Speicherformat bleibt
unverändert.

Die Entwurfsvalidierung akzeptiert und prüft jetzt auch die einzelne kulturelle
Fertigkeitswahl (`culture:…:favorite`). Damit lassen sich Entwürfe mit dieser
Auswahl wieder fortsetzen; ungültige Fertigkeiten werden weiterhin abgewiesen.
Chromium-Tests prüfen dies für alle auswählbaren Kulturen mit Fertigkeitswahl.


### Zwerge und Elben: GRW-Fotos S. 34–35 und 42–43

Zwerge aus Durins Volk und Elben aus Lindon sind mit sechs Attributreihen, allen
Fertigkeitsrängen, Lebensstandard, Kampffähigkeiten, zwei Merkmalen und genau einer
kulturell bevorzugten Fertigkeit freigeschaltet. Für Zwerge sind Handwerk oder
Reisen, für Elben Musizieren oder Wissen wählbar. Die Beschreibungen sind eigene
Kurzfassungen; der Namensgenerator verwendet eine Auswahl gut lesbarer Vor-
namen aus den fotografierten Tabellen, ohne erfundene Familiennamen.

Naugrim verhindert Langbogen, Langspeer und großen Schild in Erstellung und
Inventar. „Langbogen“ entspricht hier dem Katalogeintrag „Großbogen“. Andere
Zweihandwaffen bleiben erlaubt. Unnachgiebig halbiert die Belastung jeder
getragenen Rüstung und jedes getragenen Helms einzeln, jeweils aufgerundet;
Waffen und Schilde zählen unverändert. Die Berechnung gilt für alte Bögen und
das neue Inventar, einschließlich der Prüfung auf „Erschöpft“. Ablegen von
Rüstung/Helm entfernt deren Beitrag wie bisher vollständig. Katalog- und
gespeicherte Belastungswerte werden nicht umgeschrieben; erneutes Anlegen,
Neuladen oder JSON-Import halbiert sie daher nicht nochmals. Bereits
angewandte Belohnungen bleiben in den gespeicherten Gegenstandswerten erhalten;
die kulturelle Berechnung verwendet diese Werte.

Elbengeschick ist mit der bestätigten Regel hinterlegt: Außerhalb des Zustands
„Verzweifelt“ kann 1 Hoffnung für einen magischen Erfolg bei einem Fertigkeitswurf
ausgegeben werden. Der Würfeldialog bietet dafür jetzt eine eigene Auswahl mit
automatischem Gelingen und ausschließlich Erfolgswürfeln. Der normale
Hoffnungsbonus bleibt davon getrennt und kostet bei Kombination einen weiteren
Punkt, wie vom Nutzer bestätigt.
„Die lange Niederlage“ begrenzt geistige Erholung in der Gefährtenphase auf
höchstens einen entfernten Schattenpunkt. Da es noch keinen Gefährtenphasen-
Ablauf gibt, bleibt dies ein Regelhinweis und beschränkt keine manuellen
Schattenkorrekturen.

Gezielte Regel-, Storybook- und Chromium-Speichertests prüfen die neuen Daten,
Fertigkeits- und Namensauswahl, Ausrüstungsverbote, Rundung, An-/Ablegen und
JSON-Erhalt. Das Sicherungsformat und das IndexedDB-Schema bleiben unverändert.

### Kulturell unzulässige Ausrüstung ausblenden

Die Erstellung und die Katalogauswahl der Inventarverwaltung zeigen nur
Ausrüstung, die die gewählte Kultur verwenden darf. Dadurch erscheinen z. B.
große Schilde bei Hobbits nicht als neue Auswahl; für Zwerge fehlen zusätzlich
Großbogen und Langspeer. Dieselben Kulturregeln greifen weiterhin beim Übernehmen,
vor dem Speichern und in atomaren Inventaränderungen.

Bereits vorhandene unzulässige Ausrüstung bleibt zur Bereinigung sichtbar:
In der Erstellung kann sie abgewählt, im Inventar abgelegt oder zurückgelassen
werden. Es werden keine Gegenstände automatisch gelöscht. Beim Wechsel der
Katalogart oder Kultur verwendet das Hinzufügen-Feld eine gültige verfügbare
Auswahl. Verborgene, zuvor ausgewählte Katalogwerte können nicht versehentlich
hinzugefügt werden.

### Anfangsvorteile und Belohnungen

Die bereitgestellte Übersicht „Anfangsbelohnung und Vorteil“ bestätigt je eine
Anfangsbelohnung und einen Anfangsvorteil sowie Tapferkeit und Weisheit auf 1.
Die sechs Anfangsvorteile verwenden die bestätigten deutschen Namen:
Selbstvertrauen (+2 maximale Hoffnung), Zielsicherheit (Kraft +1 bei Schweren
Treffern und Heldenwürfelergebnis +1 bei Durchbohrenden Treffern), Zähigkeit
(+2 maximale Ausdauer), Können (zwei bevorzugte Fertigkeiten),
Gewandtheit (+1 Parade) und Tüchtigkeit (−1 Schwellenwert für ein Attribut).
Die Beschreibungen sind eigene Kurzfassungen. Die übrigen Fotos bestätigen
die Bedeutung der einzigartigen Merkmale; Feinsinnig beschreibt List und
Verschlagenheit, Gebieterisch ein würdevolles Auftreten.

Können verlangt zwei verschiedene Fertigkeiten; Überschneidungen mit Kultur
und Berufung stapeln keine Boni. Tüchtigkeit verlangt ein Attribut und verändert
dessen Schwellenwert in Anzeige und Fertigkeitsdialog, ohne den Attributwert
oder davon abgeleitete Maximalwerte zu erhöhen. Die Zahlenboni werden bei der
Erstellung aus der unveränderten Basis berechnet, damit Auswahlwechsel und
wiederholte Auswahl keine Boni stapeln. Neue Helden beginnen erst beim Speichern
mit vollen Ressourcen einschließlich des gewählten Vorteils. Aktuelle Ressourcen
werden durch die Vorschau nicht überschrieben. Zielsicherheit wird mit beiden
bestätigten Effekten als Regelhinweis gespeichert; ihre automatische Anwendung
gehört zur offenen Angriffs-/Trefferfolgen-Unterstützung (#18/#19). Die Detailseite
80 verwendet „Zähigkeit“ und „Zielsicherheit“; „Abhärtung“ und „Zielsicher“ bleiben
als Aliasse erhalten. Gespeicherte IDs bleiben gleich. Allgemeine Vorteile sind
bei späteren Weisheitssteigerungen mehrfach wählbar. Derzeit wird nur der einzelne
Anfangsvorteil vergeben; eine Steigerungsverwaltung fehlt noch.

`sheet.initialVirtue` speichert die Auswahl und nötigen Optionen; `sheet.wisdom`
und `sheet.valour` speichern Weisheit und Tapferkeit. Die Speicherung normalisiert
diese Felder nur, wenn sie vorhanden sind. Alte Helden ohne diese Felder behalten
Werte und Ressourcen; sie erhalten keinen Vorteil automatisch. Die Anzeige
zeigt fehlende Rangangaben zunächst mit 1, ohne den Altbestand zu überschreiben.
Das Objektformat bleibt im vorhandenen IndexedDB-Speicher (Schema v1); die
optionalen Felder benötigen keinen neuen Objektspeicher. JSON-Exporte verwenden
Format v6. Importe v1–v5 bleiben möglich und werden vor dem atomaren Schreiben
validiert. Ungültige Vorteil-IDs, Optionen und Rangangaben werden abgewiesen.

Die Detailseite 79 verwendet „Gut sitzend“ und „Tödlich“; dies sind jetzt die
Namen der Belohnungsauswahl. „Gutsitzend“ und „Durchbohrend“ aus der zuvor
bereitgestellten Übersicht bleiben als Aliasse lesbar. Bestehende
Waffenwerte werden dadurch nicht erneut verändert. Gespeicherte Entwürfe lösen
die Altbezeichnungen zur aktuellen Auswahl auf; Waffenmigrationen erkennen
weiterhin beide Namen und erhalten frei eingegebene Texte. Die übrigen
Bestandseffekte bleiben: Schutzwurf +2, Belastung −2 am ausgewählten Gegenstand,
Verletzung +2 auf beide Griffvarianten, normaler Waffenschaden +1, Scharf ab 9
und Schildparade +1. Belastung kann durch die Verbesserung nicht unter 0 sinken.
Jede Verbesserung darf auf denselben Gegenstand nur einmal angewandt werden.
Die Erstellung vergibt genau eine Anfangsbelohnung aus der unveränderten Basis;
eine spätere Vergabe bei Tapferkeitssteigerungen ist noch nicht umgesetzt.
Bei Zwergen wird anschließend die effektive Rüstungs-/Helmbelastung halbiert
und aufgerundet; Schilde werden nicht halbiert.

Tests prüfen Pflicht-/Zusatzwahl, Quellenwechsel, Maximalwerte, Schwellenwerte,
Speichern mit vollen Ressourcen, JSON v6, Altversionen, Entwürfe und parallele
Inventar-/Ressourcenänderungen in Chromium. Die automatischen Kampfregeln und
ein Julefest-Ablauf werden durch diese Ergänzung nicht vorweggenommen.

### Kulturelle Vorteile als Regelreferenz

Die Fotos der GRW-Seiten 81–89 liefern alle 36 kulturellen Vorteile: jeweils sechs
für Bardinger, Elben aus Lindon, Hobbits aus dem Auenland, Menschen aus Bree,
Waldläufer des Nordens und Zwerge aus Durins Volk. Eigene Kurzfassungen enthalten
die jeweiligen Voraussetzungen und Kosten sowie die Seitenangabe.

Die Karten stehen in der Kulturauswahl unter „Kulturelle Vorteile“ und im
Charakterbogen unter „Kulturelle Vorteile nachschlagen“. Storybook bietet unter
„Regeln/Kulturelle Vorteile“ die Controls `culture`, `wisdom` und `creation`.
Kulturelle Vorteile setzen die passende Kultur und mindestens Weisheit 2 voraus;
bei der Erstellung mit Weisheit 1 sind sie nicht auswählbar.

Die Karten dienen zum Nachschlagen. Sie vergeben keine Vorteile, ändern keine
gespeicherten Werte und wenden keine Effekte automatisch an. Vergabe bei
Weisheitssteigerungen, begrenzte Einsätze, wichtige Gefährten sowie Kampf-, Reise-
und Erholungsabläufe bleiben gesonderte Aufgaben. Die markierten Fertigkeiten für
„Bruchstückhafte Zauber“ sind keine zusätzlichen bevorzugten Fertigkeiten.
Erweiterungskulturen erhalten erst nach Regelabgleich eigene Einträge.
Das Sicherungsformat bleibt v6.

### Würfelregeln: Abgleich der Fotos S. 17–18 und 20–22

Die Fotos bestätigen: Summe mindestens SG, Gandalf automatisch erfolgreich,
Auge als 0 und nur bei Verzweifelt automatischer Fehlschlag. Die frühere Aussage
„Auge immer Misserfolg“ ist damit durch den Buchabgleich geklärt. Bei Erschöpft
zählen Erfolgswürfel 1–3 als 0. Ein Erfolgszeichen heißt im deutschen Buch
„Guter Erfolg“, zwei oder mehr „Außergewöhnlicher Erfolg“. Erfolgszeichen bleiben
auch nach ihrer Verwendung für besondere Ergebnisse Teil des Erfolgsgrads;
ein solcher Ausgabeablauf ist noch nicht umgesetzt. Verwundet allein verändert
die normale Würfelberechnung nicht, sondern betrifft unter anderem Erholung.

Verzweifelt vergleicht Schatten mit der aktuellen Hoffnung (S. 22). Davon getrennt
benachteiligt Schatten ab maximaler Hoffnung alle Würfe (S. 20). Beide Regeln
verwenden den Gesamt-Schatten einschließlich der bereits darin enthaltenen
Schattenmale. Mehrere Quellen für Benachteiligung werden nicht gestapelt.

Hoffnung, Inspiration, Unterstützung und das Verrechnen von Bonus-/Maluswürfeln
sind bestätigt; die Erfolgswürfelzahl hat ein Minimum von 0. Die Unterstützung
kann aus einer anderen geeigneten Fertigkeit stammen, wie das Buchbeispiel
Handwerk/Wissen zeigt. Die Eignung entscheidet die Spielleitung; die fremde
Hoffnung wird weiterhin vom Helfer selbst verwaltet.

Magische Erfolge (S. 21) sind nun fachlich bestätigt: Berechtigte Helden zahlen
vor einer Fertigkeitsprobe 1 Hoffnung, gelingen unabhängig vom SG und werfen
nur Erfolgswürfel zur Bestimmung des Erfolgsgrads. Für Elbengeschick ist dieser
Ablauf nun umgesetzt; der normale Hoffnungsstern allein löst keinen magischen
Erfolg aus.
Die optionale Kampagnenregel mit Attribut-SG = 18 minus Attribut sowie ein erneuter
Versuch mit anderer Fertigkeit nach Erlaubnis der Spielleitung werden durch
diesen Abgleich nicht automatisch eingeführt. Standard bleibt 20 minus Attribut.

### Ausrüstung: Abgleich der GRW-Fotos S. 48–49

Die vollständige Tabelle bestätigt alle Schadens-, Verletzungs-, Schutz-, Parade-
und Belastungswerte bis auf eine Korrektur: Langschwerter haben Belastung 3 statt
2. Der Katalog und neu gewählte Waffen verwenden jetzt 3; ein- und zweihändige
Griffvarianten zählen weiterhin nur einmal zur Belastung. Gespeicherte Waffen
und Inventarwerte werden nicht automatisch überschrieben, weil sie individuelle
Anpassungen enthalten können. Vorhandene Langschwerter mit dem alten Wert bleiben
unverändert; neu hinzugefügte Exemplare erhalten den korrigierten Katalogwert.

Speer und Kurzspeer sind als werfbar beschrieben. Langschwert, Speer und Langaxt
können ein- oder zweihändig geführt werden; Langspeer, Zweihandaxt und Zweihandhacke
zweihändig. Die bereits erfassten Errata-Hinweise zu Bögen und Dolchen bleiben
zusätzlich erhalten. Die bisherigen Katalognamen „Großbogen“ und „Großes Schild“
entsprechen den Tabelleneinträgen „Langbogen“ und „Großer Schild“; gespeicherte
Namen werden durch diesen Abgleich nicht umbenannt.

Reiseausstattung und übliche persönliche Gegenstände haben keinen Belastungswert.
Nützliche Gegenstände werden einer Fertigkeit zugeordnet und geben außerhalb
eines Kampfes mit Zustimmung der Spielleitung höchstens einen zusätzlichen
Erfolgswürfel, unabhängig von ihrer Anzahl. Der Würfeldialog nennt die Einschränkung
jetzt ausdrücklich; es gibt noch keinen gemeinsamen Kampfzustand, der sie
automatisch sperrt. Schätze können laut Text ebenfalls Belastung haben; eine
Schatzverwaltung mit Belastung ist noch offen.

Die nachgereichte Tabelle S. 100 bestätigt die Mindest-Lebensstandards:
Kettenhemd und Schild ab Gewöhnlich; Kettenrüstung und großer Schild ab Wohlhabend.
Lederwams, Lederrüstung, Helm und Faustschild haben keine Mindestvorgabe. Die
Erstellung blendet unzulässige neue Optionen aus; bereits im Entwurf ausgewählte
Gegenstände bleiben zum Abwählen sichtbar und verhindern bis dahin das Speichern.
Die Mutationen prüfen dieselben Bedingungen, einschließlich Rüstung.
Auf ausdrücklichen Nutzerwunsch gilt die Sperre auch für Hinzufügen und Anlegen
im Inventar. Vorhandene Gegenstände bleiben erhalten und können abgelegt oder
zurückgelassen werden. Die aktuelle Ermittlung verwendet den Lebensstandard
der gewählten Kultur; eine eigenständige spätere Änderung des Lebensstandards
am Heldenbogen ist noch nicht umgesetzt.

### Charakter-Datenstand und Kompatibilität

Neue Helden tragen auf Charakterebene `dataVersion: 1`. Diese Version beschreibt
den unterstützten Charakter-Datenstand und ist unabhängig von App-Version,
IndexedDB-Schema und dem JSON-Sicherungscontainer (jetzt v6). Bei inkompatiblen
Änderungen wird `CHARACTER_DATA_VERSION` angehoben und eine Migration muss bewusst
implementiert werden. Ältere Container v1–v5 können weiterhin gelesen werden;
ein unbekannter Charakter-Datenstand wird dabei nicht stillschweigend ignoriert.

Die vollständige Prüfung erfolgt vor dem Import: Ein nicht unterstützter
`dataVersion`-Wert führt zu einer Meldung mit vorhandener und unterstützter Version,
bevor irgendeine Kopie geschrieben wird. Falsche Typen werden ebenfalls abgewiesen.
Lokale Speichervorgänge und JSON-Sicherungen erhalten die Versionsangabe.
Unversionierte Helden bleiben unverändert lesbar und erscheinen in der Übersicht
mit dem Hinweis, dass ihre Kompatibilität nicht bestätigt ist. Lesen und Export
stempeln sie nicht automatisch als aktuell; eine rückwirkende Regelmigration
wird damit nicht behauptet. Das IndexedDB-Schema bleibt v1, da kein neuer Speicher
oder Index benötigt wird.

### Magische Erfolge mit Elbengeschick

Der Würfeldialog erkennt Elbengeschick anhand der gespeicherten, bekannten Kultur
„Elben aus Lindon“. Die eigene Auswahl kostet 1 Hoffnung und ist bei Verzweifelt
gesperrt. Ein Freitext-Merkmal mit demselben Namen verleiht anderen Kulturen keine
magische Fähigkeit. Kulturelle Vorteile sind weiterhin Nachschlagekarten ohne
Vergabe; ihre besonderen Fertigkeitsmarkierungen oder magische Gegenstände
haben noch kein gespeichertes Berechtigungsmodell und werden nicht erraten.

Wie vom Nutzer bestätigt, darf zusätzlich 1 Hoffnung für den gewöhnlichen
Hoffnungsbonus ausgegeben werden: +1W6 oder mit Inspiration +2W6. Ein solcher
kombinierter Wurf kostet 2 Hoffnung insgesamt. Unterstützung und passende
Gegenstände zählen nach den bestehenden Regeln; die magischen Grundkosten
selbst geben keine zusätzlichen Würfel. Die Anzeige nennt W6-Anzahl und
Gesamtkosten. Bevorzugung/Benachteiligung verändern diesen Ablauf nicht, weil
kein Heldenwürfel geworfen wird.

Die Probe gelingt automatisch, unabhängig vom numerischen Gesamtwert und SG.
Die Anzahl der gewürfelten Sechsen bestimmt weiterhin Erfolg, Guten Erfolg oder
Außergewöhnlichen Erfolg. Auch mit Rang 0 und insgesamt 0 Erfolgswürfeln gelingt
sie; die Spielfeldanzeige zeigt dann das Ergebnis ohne Phantomwürfel oder
fehlerhafte leere Physiksimulation. Positive W6-Anzahlen verwenden die bestehende
3D-Bewegung mit Kollisionen. Öffentliche und private Ergebniswege erhalten den
expliziten `magical`-Modus; widersprüchliche Kombinationen aus Modus und
Heldenwürfelanzahl werden abgewiesen. Gewöhnliche Würfe bleiben kompatibel.

Die Bestätigung liest den aktuellen Helden erneut. Die gesamte eigene Hoffnung
wird atomar abgezogen; zwei konkurrierende Proben können die letzten zwei Punkte
nicht beide verbrauchen. Der von dieser Transaktion gelieferte Zustand vor den
Kosten entscheidet über Elbengeschick und Verzweifelt. Eine erst durch die Kosten
ausgelöste Verzweiflung gilt für die nächste Probe. Nachweisliche Startfehler
buchen exakt die ausgegebenen 1 oder 2 Punkte zurück; bei unklarem Ausgang nach
Wurfstart bleiben sie mit sichtbarem Hinweis verbraucht.

Gefährten, Zuflucht und eine mögliche spätere Änderung des Gönnerablaufs bleiben
auf Wunsch des Nutzers zurückgestellt. Die gemeinsame Verwaltung für alle Spieler
ist in [Issue #28](https://github.com/Skanky0815/TheOneRingExt/issues/28) festgehalten,
einschließlich eines möglichen Umzugs der Gönnerwahl aus der Einzelheld-Erstellung.
Sie wird für magische Erfolge nicht vorweggenommen.

Der Grundregelwerk-Abgleich wird in [Issue #7](https://github.com/Skanky0815/TheOneRingExt/issues/7) abgeschlossen.
Noch unbestätigte Erweiterungskulturen, kulturelle Optionen und zusätzliche Gönner
werden in [Issue #29](https://github.com/Skanky0815/TheOneRingExt/issues/29) getrennt
weitergeführt; die Buchseiten werden später nachgereicht.
