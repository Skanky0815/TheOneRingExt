# The One Ring · Owlbear Rodeo Extension

[![Frontend tests](https://github.com/Skanky0815/TheOneRingExt/actions/workflows/frontend-tests.yml/badge.svg?branch=master)](https://github.com/Skanky0815/TheOneRingExt/actions/workflows/frontend-tests.yml)
![Status: In Entwicklung](https://img.shields.io/badge/Status-in_Entwicklung-d6b65c)
![Node.js 24](https://img.shields.io/badge/Node.js-24-5FA04E?logo=nodedotjs&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript 6](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![Storybook 10](https://img.shields.io/badge/Storybook-10-FF4785?logo=storybook&logoColor=white)
![Go 1.24](https://img.shields.io/badge/Go-1.24-00ADD8?logo=go&logoColor=white)

Erweiterung für [Owlbear Rodeo](https://www.owlbear.rodeo/) zum Rollenspiel
„The One Ring“. Sie verbindet Charaktererstellung, Heldenverwaltung und
Charakterbogen mit einer Anbindung an DicePlus für Würfelproben.

## Aktueller Stand

- **Charaktererstellung:** Schrittweiser Ablauf mit Kultur, Berufung,
  Erfahrungspunkten, Ausrüstung, Anfangsbelohnung und Namen.
- **Heldenverwaltung:** Charaktere anzeigen, einem Raum zuordnen und löschen;
  der aktive Held ist gegen Löschen geschützt.
- **Charakterbogen:** Attribute, Fertigkeiten, Kampffähigkeiten und Ausrüstung.
- **DicePlus:** Nachrichtenvertrag und Anforderung von Fertigkeitsproben.
- **Storybook:** 37 Story-Dateien mit Komponentenbeschreibungen, Zuständen,
  Interaktionstests und vollständigem Erstellungsablauf.
- **API:** Go-HTTP-Server mit PostgreSQL und eingebetteten SQL-Migrationen.

Das Projekt ist noch in Entwicklung: Kulturdaten sind teilweise unvollständig,
Gönner und Vorteile noch nicht vollständig umgesetzt. Angriffsauswertung,
Verwaltung aktueller Zustandswerte und Notizen sind ebenfalls noch offen.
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

Storybook verwendet lokale API- und Owlbear-Mocks. Es verändert keine echten
Charaktere und öffnet keine echten Owlbear-Popover. Die Vorschau ersetzt keinen
Integrationstest mit Owlbear Rodeo und DicePlus.

## Lokale Entwicklung

### Backend und Datenbank

Mit Docker und Docker Compose im Projektstamm starten:

```sh
docker compose up --build
```

Die API ist unter `http://localhost:8080/api` erreichbar. PostgreSQL verwendet
Port `5432`. Compose enthält lokale Entwicklungswerte; eigene Verbindungen werden
über `DATABASE_URL`, `PORT` und `CORS_ALLOWED_ORIGINS` konfiguriert.

Alternativ lässt sich der Server mit Go gemäß [server/go.mod](server/go.mod)
betreiben. Weitere Hinweise stehen in [server/README.md](server/README.md).
Die aktuelle API verwendet die unten aufgeführten Charakter-Endpunkte.

### Frontend

In einem separaten Terminal:

```sh
cd extention
npm ci
npm run dev
```

Vite zeigt die lokale URL beim Start an, üblicherweise
`http://localhost:5173`. Der API-Client verwendet aktuell fest
`http://localhost:8080/api`. Die vollständige Erweiterung benötigt den
Owlbear-Kontext; für eigenständige Komponentenentwicklung Storybook verwenden.
Das Manifest liegt unter [extention/public/manifest.json](extention/public/manifest.json).

## Prüfungen

Frontend, jeweils im Verzeichnis `extention/`:

```sh
npm run lint
npm run test
npm run test:stories
npm run build
npm run build-storybook
```

`npm run test` führt die Unit-Tests aus, `npm run test:stories` die
Storybook-Tests in Chromium. Die Watch-Varianten heißen `test:watch` und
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
Unit- und Storybook-Tests sowie beide Frontend-Builds unter Node.js 24 auf Linux.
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
| `extention/src/libs/`               | API-Client und DicePlus-Nachrichten            |
| `extention/src/storybook/`          | Beispieldaten, Mocks und Kontext-Decorator     |
| `extention/.storybook/`             | Storybook-Konfiguration und Docs-Theme         |
| `server/internal/`                  | Datenmodell, HTTP-Handler und Datenbankzugriff |
| `compose.yml`                       | Lokale PostgreSQL- und Server-Umgebung         |

Die vorhandene Verzeichnisschreibweise `extention/` bleibt bewusst erhalten.
Hinweise zur Zusammenarbeit stehen in [AGENTS.md](AGENTS.md), Einzelheiten zum
Frontend und zu Storybook in [extention/README.md](extention/README.md).

## API-Überblick

| Methode  | Pfad                        | Zweck                                               |
| -------- | --------------------------- | --------------------------------------------------- |
| `GET`    | `/api/health`               | Datenbankverbindung prüfen                          |
| `GET`    | `/api/characters`           | Charaktere des Spielers laden; optional `?roomId=…` |
| `POST`   | `/api/characters`           | Charakter erstellen                                 |
| `GET`    | `/api/characters/{id}`      | Einzelnen Charakter laden                           |
| `PUT`    | `/api/characters/{id}`      | Charakter aktualisieren                             |
| `DELETE` | `/api/characters/{id}`      | Charakter löschen                                   |
| `PATCH`  | `/api/characters/{id}/room` | Charakter einem Raum zuordnen                       |

Charakteranfragen verwenden den Header `tor-player-id`. Dieser Header ist
aktuell eine Zuordnung zum Spieler, kein Identitätsnachweis. CORS ersetzt keine
Authentifizierung; diese Abgrenzung ist vor einem öffentlichen Betrieb zu beachten.

## Quellen und Assets

- Schriftart: [Aniron bei 1001 Fonts](https://www.1001fonts.com/aniron-font.html).
- Bisherige Referenz für Ausrüstungskarten:
  [One Ring Starter Set War Gear Cards](https://de.scribd.com/document/542490331/One-Ring-Starter-Set-War-Gear-Cards).

Die Nennung der Quellen stellt keine Lizenzfreigabe für Spieltexte oder Assets dar.
