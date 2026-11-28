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
`the-one-ring.characters` und Formatversion `1`; unbekannte Versionen werden
abgelehnt. Es gibt keine automatische Übernahme bisheriger Serverdaten.

Die Daten gehören zum jeweiligen Browserprofil und zur Hosting-Origin, eventuell
zusätzlich zur Speicherpartition des Browsers. Geräte-/Browserwechsel oder das
Löschen von Browserdaten erfordern ein zuvor exportiertes JSON-Backup. Die
Erweiterung synchronisiert keine Charaktere zwischen Geräten.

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
