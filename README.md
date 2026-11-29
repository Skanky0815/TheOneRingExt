# The One Ring · Owlbear Rodeo Extension

[![Frontend tests](https://github.com/Skanky0815/TheOneRingExt/actions/workflows/frontend-tests.yml/badge.svg?branch=master)](https://github.com/Skanky0815/TheOneRingExt/actions/workflows/frontend-tests.yml)
![Status: In Entwicklung](https://img.shields.io/badge/Status-in_Entwicklung-d6b65c)
![Node.js 24](https://img.shields.io/badge/Node.js-24-5FA04E?logo=nodedotjs&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript 6](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![Storybook 10](https://img.shields.io/badge/Storybook-10-FF4785?logo=storybook&logoColor=white)
[![Release](https://img.shields.io/github/v/release/Skanky0815/TheOneRingExt)](https://github.com/Skanky0815/TheOneRingExt/releases)

Erweiterung für [Owlbear Rodeo](https://www.owlbear.rodeo/) zum Rollenspiel
„The One Ring“. Sie verbindet Charaktererstellung, Heldenverwaltung und
Charakterbogen mit eigenen 3D-Würfeln für Würfelproben.

## Direkt nutzen

- **Webversion:** [Charaktereditor öffnen](https://skanky0815.github.io/TheOneRingExt/editor/) –
  Charaktere auch außerhalb von Owlbear erstellen und verwalten.
- **Owlbear-Installation:** [Manifest öffnen / Installationslink kopieren](https://skanky0815.github.io/TheOneRingExt/manifest.json).

### In Owlbear Rodeo installieren

1. Bei [Owlbear Rodeo](https://www.owlbear.rodeo/) anmelden und im Profil den
   Bereich **Extensions** öffnen.
2. **Add Extension** wählen und diese Manifest-URL als Installationslink einfügen:

   ```text
   https://skanky0815.github.io/TheOneRingExt/manifest.json
   ```

3. Die Erweiterung hinzufügen und im gewünschten Raum über das Erweiterungsmenü
   aktivieren. Bei einem neuen Raum kann sie bereits beim Erstellen ausgewählt werden.
4. Im Raum oben links das Symbol von **The One Ring** öffnen und einen Helden
   erstellen oder eine JSON-Sicherung importieren.

Siehe auch die [offizielle Owlbear-Installationsanleitung](https://extensions.owlbear.rodeo/guide).

### Einen Helden aus der Webversion übernehmen

Im [Webeditor](https://skanky0815.github.io/TheOneRingExt/editor/) den Helden
erstellen und über **Export** als JSON sichern. Anschließend in der
Owlbear-Erweiterung **Import** verwenden und den importierten Helden für den Raum
auswählen. Webeditor und Owlbear haben getrennte lokale Speicher; der Import
legt eine neue Kopie an, einschließlich Porträt. Für einen Porträt-Token ist die
einmalige Verknüpfung mit einem Owlbear-Bild erforderlich.

## Aktueller Stand

- **Monster:** Sechs Ork- und vier Troll-Profile mit eigenen Tokens, Ambientebildern und Infoansicht; die Spielleitung
  kann die Monsterliste öffnen, mehrere Exemplare platzieren und Werte/Fähigkeiten einsehen.
  Spieler sehen Bild und Beschreibung über die Info am Token. Noch keine automatische Kampf- oder Schadensabwicklung.
  [Ablauf und Grenzen](extention/src/monsters/README.md).
- **Charaktererstellung:** Schrittweiser Ablauf mit Kultur, Berufung,
  Erfahrungspunkten, Ausrüstung, Anfangsbelohnung und Namen.
- **Heldenverwaltung:** Charaktere anzeigen, einem Raum zuordnen und löschen;
  der aktive Held ist gegen Löschen geschützt.
- **Charakterbogen:** Attribute, Fertigkeiten, Kampffähigkeiten und Ausrüstung;
  einzelne Ausrüstungsgegenstände verwalten, Waffen wechseln sowie Helm und Schild
  ablegen. Aktuelle Ressourcen, Schattenmale, Verwundung und Verletzungen lokal speichern.
  Erschöpft und Verzweifelt werden automatisch angezeigt.
- **Eigene 3D-Würfel:** Würfeldialog und Auswertung von Fertigkeitsproben mit Gandalf,
  Auge, Erfolgszeichen sowie Erschöpft und Verzweifelt.
- **Porträts und Tokens:** Runde Porträts lokal speichern und mit JSON sichern;
  Helden bei Auswahl ohne neue Duplikate auf dem Spielfeld platzieren. Einmalige
  Bildfreigabe beim Porträt-Upload über die Owlbear-Bilddialoge; Porträt im Charakterbogen hinter dem Ring.
  Der Upload-Button speichert zuerst lokal und öffnet dann den Owlbear-Upload.
  Die Aktionen sind im Porträtmenü zusammengefasst. Nach erfolgreicher Verknüpfung
  erscheinen dort nur „Ersetzen“ und „Löschen“. Beim Öffnen wird die gespeicherte
  Verknüpfung geprüft; bei fehlendem oder nicht mehr erreichbarem Bild stehen die
  Einrichtungsschritte wieder bereit. „Löschen“ entfernt das lokale Porträt; ein
  vorhandener Spielfeld-Token und die Owlbear-Bibliothek bleiben erhalten.
  Nach dem Speichern im gewählten Owlbear-Ordner mit „Tokenbild auswählen“
  das neue `TOR-Portraet-…` verknüpfen. Beide Schritte sind getrennt, da die
  Upload-API keinen bestätigten Speichererfolg und keine Bildadresse zurückgibt.
  Die Heldenauswahl öffnet keine Bilddialoge. Bei importierten oder noch nicht
  verknüpften Porträts zunächst „In Owlbear speichern“ verwenden.
  Außerhalb von Owlbear bleibt der Upload lokal; JSON-Sicherungen enthalten das Porträt.
- **Storybook:** 39 Story-Dateien mit Komponentenbeschreibungen, Zuständen,
  Interaktionstests und vollständigem Erstellungsablauf.
- **Lokale Speicherung:** IndexedDB pro Owlbear-Spieler mit JSON-Export und -Import.
- **Veröffentlichung:** Statische Erweiterung für GitHub Pages, Release per Versionstag.

Das Projekt ist noch in Entwicklung: Kulturdaten sind teilweise unvollständig,
Gönner sind mit vorläufig freigegebenen Boni auswählbar; allgemeine Vorteile fehlen noch. Angriffsauswertung,
automatische Rast/Heilung und Notizen sind ebenfalls noch offen.
Geplant sind außerdem weitergehende Bearbeitungsmöglichkeiten für Helden,
zusätzliche Tooltips, ein Kampagnen-Notizbuch und eine Gegnerdatenbank.

## Schnellstart: Komponenten ansehen

Für Storybook genügen **Node.js 24** und npm. Ein Spielraum oder Backend ist
hierfür nicht erforderlich.

```sh
cd extention
npm ci
npx playwright install chromium
npm run storybook
```

Die Vorschau läuft unter [localhost:6006](http://localhost:6006).

- **Komponenten:** Wiederverwendbare Elemente wie Rating und Navigation.
- **Charaktererstellung:** Karten und einzelne Erstellungsschritte.
- **Charakterbogen:** Attribute, Fertigkeiten und weitere Bogenbereiche.
- **Abläufe:** Gesamte Erweiterung, Charaktererstellung und Heldenübersicht.

Die Docs-Seiten erläutern Verhalten, Eingaben und bekannte Grenzen. Zum manuellen
Ausprobieren der Charaktererstellung die Story **Initial** öffnen. **Complete**
führt den Ablauf als Interaktionstest aus. Mobile Ansichten lassen sich in einer
einzelnen Story über das Viewport-Menü der oberen Werkzeugleiste auswählen.

Storybook verwendet lokale Speicher- und Owlbear-Mocks. Es verändert keine echten
Charaktere und öffnet keine echten Owlbear-Popover. Die Vorschau ersetzt keinen
Integrationstest mit Owlbear Rodeo.

## Lokale Entwicklung und Speicherung

Für die Erweiterung werden kein eigener Backend-Dienst, PostgreSQL oder Node.js
im laufenden Betrieb benötigt. Node.js 24 und npm werden zum Entwickeln und Bauen benötigt:

```sh
cd extention
npm ci
npm run dev
```

Vite zeigt die lokale URL an, üblicherweise `http://localhost:5173`.
Die Erweiterung benötigt den Owlbear-Kontext; Komponenten lassen sich eigenständig
in Storybook ansehen. Das Manifest liegt unter
[extention/public/manifest.json](extention/public/manifest.json).
Die Owlbear-Erweiterungsübersicht verwendet dessen `description` und `icon`
mit dem Ringlogo aus `extention/public/logo.svg`. Das Symbol der Werkzeugleiste
wird separat über `action.icon` festgelegt. Der Pages-Build passt beide Bildpfade
an den Hosting-Unterpfad an.

Charaktere werden in IndexedDB gespeichert, getrennt nach Owlbear-Spieler-ID.
Der aktive Held eines Raums bleibt nach dem Neuladen ausgewählt. Das ist eine
lokale Zuordnung, keine Anmeldung oder Synchronisierung mit anderen Geräten.
Änderungen aus dem Erstellungsfenster aktualisieren die Hauptansicht.

In der Heldenübersicht exportiert **JSON exportieren** alle eigenen Helden.
**JSON importieren** prüft die gesamte Sicherung und legt neue Kopien mit neuen
IDs an. Bestehende Helden werden nicht überschrieben; importierte Helden müssen
für den aktuellen Raum neu ausgewählt werden. Das Sicherungsformat besitzt eine
eigene Versionsnummer, unabhängig von der App-Version.

Browserprofil, Hosting-Origin und gegebenenfalls die Speicherpartition des
Browsers bestimmen den Datenbestand. Ein anderes Gerät, ein anderes Profil,
gelöschte Browserdaten oder der Wechsel von localhost zu GitHub Pages führen
zu einem separaten bzw. leeren Bestand. Deshalb regelmäßig JSON-Sicherungen
außerhalb des Browsers aufbewahren. Es gibt keine automatische Cloud-Sicherung.
Blockierter Speicher oder Schreibfehler werden angezeigt.

Der bisherige Go-/PostgreSQL-Server und `compose.yml` bleiben als Altbestand
vorhanden. Die Erweiterung greift nicht mehr darauf zu. Bestehende Serverdaten
werden weder gelöscht noch automatisch migriert. Der JSON-Import akzeptiert das
neue versionierte Sicherungsformat; rohe API-Antworten oder SQL-Dumps müssen zuvor
gezielt konvertiert werden. Historische Serverhinweise: [server/README.md](server/README.md).

## GitHub Pages, Versionen und Releases

Die Versionsquelle ist `extention/package.json`.
Paket-Lock und Owlbear-Manifest müssen dieselbe Version enthalten.
`npm version` aktualisiert die Paketdateien und synchronisiert über das
`version`-Skript das Manifest:

```sh
cd extention
npm version patch --no-git-tag-version
npm run build:pages
npm run check:pages
```

`build:pages` baut nach `extention/dist/` mit `/TheOneRingExt/` als Basispfad.
Enthalten sind `index.html`, `charater-create.html`, `editor/index.html`, `monster-info.html`,
die Würfelseiten, Manifest und Assets.
Für einen anderen Pfad: `VITE_BASE_PATH=/anderer-pfad/ npm run build` und
anschließend mit demselben `VITE_BASE_PATH` `npm run check:pages` ausführen.
Für lokales Hosting im Root genügt `npm run build`.

Der Workflow [Release and Pages](.github/workflows/release.yml) startet bei einem
gepushten Tag wie `v0.1.0`. Er prüft Tag und Versionen, führt Lint, Unit-,
IndexedDB- und Storybook-Tests aus und baut Erweiterung und Storybook. Anschließend
legt er ein GitHub-Release mit generierten Release Notes und einem ZIP des
Pages-Builds an und veröffentlicht die Erweiterung über GitHub Pages.
Ein erneuter Lauf aktualisiert das ZIP eines bereits vorhandenen Releases.
Die Pages-Veröffentlichung hat einen eigenen Job; dessen Fehlschlag nimmt ein
bereits erstelltes Release nicht zurück.

Pages muss unter **Settings → Pages → Source: GitHub Actions** aktiviert sein
(ist für dieses Repository bereits eingerichtet). Die Umgebung `github-pages` erlaubt `master` und Release-Tags `v*`;
die Tag-Freigabe ist eingerichtet. Die Veröffentlichung erfolgt
an die für das Repository konfigurierte Pages-Adresse. Ohne eigene Domain wäre
das `https://skanky0815.github.io/TheOneRingExt/`; das Owlbear-Manifest läge unter
`https://skanky0815.github.io/TheOneRingExt/manifest.json`.

Nach Prüfung und Commit des gewünschten Versionsstands erfolgt ein Release
bewusst durch einen Tag-Push, beispielsweise für die vorbereitete erste Version:

```sh
git tag -a v0.1.0 -m "Release 0.1.0"
git push origin master
git push origin v0.1.0
```

Diese Befehle sind die Anleitung zur Veröffentlichung; das Vorbereiten des
Workflows erzeugt keinen Tag und löst noch kein Deployment aus. Für spätere
Versionen den passenden neuen Tag verwenden. Die Erweiterung selbst läuft
anschließend vollständig als statische Seite im Browser.

## Prüfungen

Frontend, jeweils im Verzeichnis `extention/`:

```sh
npm run lint
npm run test
npm run test:storage
npm run test:stories
npm run build:pages
npm run check:pages
npm run build-storybook
```

`npm run test` führt die Unit-Tests aus, `npm run test:stories` die
Storybook-Tests in Chromium. `test:storage` prüft die echte IndexedDB in Chromium. Die Watch-Varianten heißen `test:watch` und
`test:stories:watch`. Für Linux benötigt Chromium zusätzlich Systempakete:

```sh
npx playwright install --with-deps chromium
```

Backend, im Verzeichnis `server/`:

```sh
go test ./...
go vet ./...
```

Der Server besitzt derzeit keine Go-Testdateien; `go test` prüft damit die
Kompilierbarkeit. Datenbankverhalten muss mit PostgreSQL geprüft werden.

### GitHub Actions

Der Workflow [Frontend tests](.github/workflows/frontend-tests.yml) läuft bei
Pull Requests und Pushes auf `master` und kann zusätzlich manuell gestartet werden. Er prüft Lint,
Unit-, IndexedDB- und Storybook-Tests sowie den geprüften Pages-Build und den Storybook-Build unter Node.js 24 auf Linux.
Ältere Durchläufe desselben PRs werden bei neuen Änderungen abgebrochen.
Der Workflow deployt nichts und enthält keine Backend-Integrationsprüfung.
Das Status-Badge oben zeigt den letzten Durchlauf auf `master`; beim privaten
Repository ist dafür gegebenenfalls eine GitHub-Anmeldung erforderlich.

## Projektaufbau

| Pfad                                | Inhalt                                         |
| ----------------------------------- | ---------------------------------------------- |
| `extention/src/character-creation/` | Erstellungsschritte und Erstellungszustand     |
| `extention/src/characters/`         | Heldenübersicht und Auswahl                    |
| `extention/src/character-sheet/`    | Charakterbogen und dessen Zustand              |
| `extention/src/component/`          | Gemeinsame UI-Komponenten                      |
| `extention/src/assets/`             | Spieldaten, Typen und Bilder                   |
| `extention/src/libs/`               | Owlbear-Spielerkontext und Wurffehler |
| `extention/src/storage/`            | IndexedDB, Validierung, JSON-Sicherungen       |
| `extention/src/storybook/`          | Beispieldaten, Mocks und Kontext-Decorator     |
| `extention/.storybook/`             | Storybook-Konfiguration und Docs-Theme         |
| `server/internal/`                  | Bisheriger Backend-Code, vom Frontend ungenutzt |
| `compose.yml`                       | Lokale PostgreSQL- und Server-Umgebung         |

Die vorhandene Verzeichnisschreibweise `extention/` bleibt bewusst erhalten.
Hinweise zur Zusammenarbeit stehen in [AGENTS.md](AGENTS.md), Einzelheiten zum
Frontend und zu Storybook in [extention/README.md](extention/README.md).

## Quellen und Assets

- Schriftart: [Aniron bei 1001 Fonts](https://www.1001fonts.com/aniron-font.html).
- Bisherige Referenz für Ausrüstungskarten:
  [One Ring Starter Set War Gear Cards](https://de.scribd.com/document/542490331/One-Ring-Starter-Set-War-Gear-Cards).

Die Nennung der Quellen stellt keine Lizenzfreigabe für Spieltexte oder Assets dar.
