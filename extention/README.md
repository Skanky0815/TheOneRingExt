# The One Ring – Frontend

React, TypeScript, Vite und MUI; Owlbear Rodeo stellt den Spielerkontext und
DicePlus die bisherige Würfelanbindung. Charaktere werden lokal in IndexedDB
verwaltet. Ein eigener Server ist für den Betrieb nicht erforderlich.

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
`the-one-ring.characters` und Formatversion `2`; unbekannte Versionen werden
abgelehnt. Version `1` wird weiterhin eingelesen; ohne aktuelle Werte werden
Ausdauer und Hoffnung auf das Maximum gesetzt, die übrigen Werte auf 0 bzw.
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

Die Ausrüstungsbelastung zählt jede Waffe einmal, auch wenn der Bogen mehrere
Griffvarianten führt. Erschöpfung erhöht die Gesamtbelastung. Bei aktueller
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
`CreateContextProvider`. Die Fixtures verwenden Waldläufer des Nordens, weil die
Bardinger-Daten noch unvollständig sind.

Neue Stories verwenden `Meta`/`StoryObj` aus `@storybook/react-vite` und
`expect`, `fn`, `userEvent`, `within` aus `storybook/test`. Speicher-Tests verwenden
`*.browser.ts` und echte IndexedDB statt des Storybook-Mocks. Integration mit
Owlbear Rodeo und DicePlus muss zusätzlich im Spielraum geprüft werden.

## Fertigkeitsproben und Würfeldialog (#10)

Ein Klick auf eine Fertigkeit öffnet die Vorschau. Erst „Würfeln“ bestätigt die
Auswahl und startet DicePlus; Abbrechen verbraucht keine Hoffnung. Bevorzugte
Fertigkeiten und passende Gegenstände werden vorbelegt und können angepasst
werden. Die Regeln wurden mit dem Nutzer anhand des Grundregelwerks der
2. Edition ohne Hausregeln abgeglichen:

- Bevorzugt: zwei Heldenwürfel, besseres Ergebnis; benachteiligt: schlechteres.
  Beides zusammen hebt sich auf. Die Auswahl ist ohne Begründung änderbar.
- Höchstens ein passender Gegenstandsbonus: +1W6.
- Einmalig 1 eigene Hoffnung für +1W6; inspiriert stattdessen +2W6.
  Der Stern neben Hoffnung schaltet Inspiration für diese Probe ein oder aus.
  Sein Tooltip zeigt Merkmale und Volk aus dem Heldenbogen als Hinweise.
  Ob ein Merkmal oder Volksbonus zutrifft, entscheidet der Spieler.
- Ein zugesagter Helfer mit mindestens einem Punkt in der Fertigkeit: +1W6.
  Der Helfer zahlt 1 eigene Hoffnung manuell in seinem Bogen. Die lokalen
  Bibliotheken erlauben keine Prüfung oder Abbuchung bei anderen Spielern.
- Weitere situative Zusatz-/Abzugswürfel sind frei einstellbar. Die Zahl der
  Erfolgswürfel sinkt höchstens auf 0. Bereits gewählte Boni nicht doppelt zählen.

`src/character-sheet/roll/rollPlan.ts` erzeugt den Anbieter-unabhängigen Plan mit
Quellen, Kosten, Schwellenwert und Zuständen. Eigene Hoffnung wird vor dem Versand
atomar vom aktuellen Speicherstand abgezogen; Doppelklicks starten keine zweite
Probe. Nachweisliche Startfehler buchen sie zurück. Nach Versand bleibt sie bei
Timeout oder unklarem Fehler verbraucht, da der Wurf bereits erfolgt sein kann.
Der Dialog weist darauf hin; vor erneutem Würfeln das Ergebnis prüfen.

`src/libs/dicePlusClient.ts` abonniert Ergebnis- und Fehlerkanal vor dem Versand,
ordnet Antworten über `rollId` zu und entfernt Listener/Timer nach Abschluss.
Der Timeout beträgt 30 Sekunden; Verlassen des Bogens bricht das Warten ab.
Vertrag und Fehlerkanal beschreibt die
[DicePlus-Dokumentation](https://extensions.owlbear.rodeo/dice-plus).

## TOR-Auswertung und DicePlus-Einzelwürfel (#4)

`src/character-sheet/roll/evaluateRoll.ts` ist eine reine, vom Würfelanbieter
unabhängige Funktion. Sie erhält den bestätigten Würfelplan und Einzelwürfel
(Zahlen 1–10 oder benannte Sonderseiten für den Heldenwürfel, W6-Seiten 1–6).
Die folgenden Regeln wurden im Gespräch anhand des GRW vom Nutzer bestätigt:

- Gandalf führt automatisch zum Erfolg. Das Auge zählt 0; bei Verzweifelt
  führt das gewählte Auge unabhängig von der Summe zum Fehlschlag.
- Bei Erschöpft zählen die W6-Ergebnisse 1–3 als 0; eine 6 bleibt ein Erfolgszeichen.
- Ohne Sonderregel gelingt eine Probe bei Summe größer oder gleich Schwellenwert.
  Nur gelungene Proben erhalten einen Erfolgsgrad: ohne Zeichen normal,
  mit einem Zeichen groß, ab zwei Zeichen außergewöhnlich. Die genaue Anzahl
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

Der technische Vertrag folgt der
[DicePlus-Dokumentation, Roll Request/Result Channel](https://extensions.owlbear.rodeo/dice-plus):
`result.groups[]` enthält `diceType`, `dice[]`, `total`, optional `isNegative`,
`isCondensed` und `condensedCount`. Jeder Einzelwürfel hat `value` und `kept`.
DicePlus kann sehr große Antworten aggregieren; solche Ergebnisse eignen sich
nicht für diese Regelauswertung und werden sichtbar abgewiesen.

`src/libs/dicePlusTorAdapter.ts` prüft Typ, Anzahl, Seitenwerte und Vollständigkeit.
Es gibt keinen Rückfall auf `totalValue`, wenn Einzelwürfel fehlen. Gewöhnliche
W12 werden bewusst mit **11 = Auge, 12 = Gandalf** auf TOR-Seiten abgebildet;
das ist die Konvention unseres Adapters, keine besondere DicePlus-TOR-Funktion.
Die physischen DicePlus-Würfel zeigen weiterhin Zahlen.

Auch bei bevorzugten/benachteiligten Proben werden **beide W12 ohne kh/kl**
angefordert: Numerisches Aussortieren würde das Auge als 11 zu hoch bewerten.
Der Auswerter übernimmt die richtige Auswahl. `showResults: false` unterdrückt
das ungeeignete numerische DicePlus-Pop-up. Stattdessen erhält der würfelnde
Spieler eine TOR-Ergebnismitteilung mit Erfolgsgrad, Summe/Schwellenwert,
Erfolgszeichen und wirksamen Sonderregeln. Der DicePlus-Verlauf enthält weiterhin
den ausdrücklich als Rohwurf beschrifteten Wurf und dessen numerische Rohsumme.
Die Erweiterung ändert diesen externen Verlauf nicht und verbreitet die eigene
Ergebnismitteilung derzeit nicht an andere Spieler.

Die Stories unter `Charakterbogen/Probenauswertung` prüfen den echten Kontext
mit simulierten vollständigen DicePlus-Antworten. Ein zusätzlicher Test mit
echtem DicePlus im Owlbear-Spielraum bleibt erforderlich. Angriffe, Sonderfähigkeiten,
magische Erfolge und automatische Schattenfolgen sind nicht Bestandteil der
hier ausgewerteten gewöhnlichen Fertigkeitsproben.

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
