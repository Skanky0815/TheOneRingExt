# The One Ring Extension — bisheriger Server

> Die aktuelle Erweiterung verwendet IndexedDB und JSON-Sicherungen. Sie benötigt
> diesen Server nicht mehr. Code und bestehende Daten bleiben erhalten; eine
> automatische Datenmigration ist nicht enthalten. Die folgenden Hinweise
> dokumentieren den bisherigen Betrieb und können veraltet sein (insbesondere
> die Beispiel-Endpunkte: die Implementierung verwendet `/api/characters`).
> Aktuelles Setup: [Projekt-README](../README.md).

Go-Anwendung für CRUD des Charakterbogens, deployt als Azure Functions Custom Handler.

## Voraussetzungen

- **Go ≥ 1.24**: `brew install go` ([Homebrew](https://brew.sh))
- **Docker + Docker Compose**: [Docker Desktop](https://www.docker.com/products/docker-desktop)
- **PostgreSQL** (lokal) — optional, wird normalerweise per `docker compose up db` bereitgestellt

### Go-Installation unter macOS

Nach `brew install go` den PATH aktualisieren:

```bash
export PATH="/opt/homebrew/bin:$PATH"
```

Dauerhaft in `~/.zshrc` eintragen:

```bash
echo 'export PATH="/opt/homebrew/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc
```

Verifikation:

```bash
go version  # sollte go version go1.24+ anzeigen
```

## Setup

### Umgebungsvariablen

Kopiere `.env.example` zu `.env`:

```bash
cp .env.example .env
```

In `.env` sind gespeichert:
- `DATABASE_URL`: PostgreSQL-Verbindungsstring (lokal: `postgres://app:app@localhost:5432/sheets`)
- `PORT`: HTTP-Port des Servers (lokal: `8080`)
- `CORS_ALLOWED_ORIGINS`: Erlaubte Cross-Origin-Requests (Owlbear Rodeo + lokaler Dev-Server)

## Betrieb

### Variante A: Nativ (schnelle Entwicklung)

Datenbankserver starten:

```bash
docker compose up db -d
```

Umgebungsvariablen laden und Server starten:

```bash
export $(cat .env | grep -v ^# | xargs)
go run .
```

Der Server lauscht dann auf `http://localhost:8080`.

#### Mit Live-Reload (Air)

Air installieren (einmalig):

```bash
go install github.com/air-verse/air@latest
```

Starten:

```bash
export $(cat .env | grep -v ^# | xargs)
air
```

Nach jeder `.go`- oder `.sql`-Dateiänderung kompiliert Air automatisch neu — kein Neustart nötig.

### Variante B: Docker Compose (vollständig isoliert)

Alles in einem Befehl:

```bash
docker compose up --build
```

Starter beide Services (`db` und `app`) mit allen Abhängigkeiten und Healthchecks. Der Server lauscht auf `http://localhost:8080`.

#### Ohne Rebuild der App

```bash
docker compose up --build db
# In separatem Terminal:
export $(cat .env | grep -v ^# | xargs)
go run .
```

## API-Übersicht

| Methode | Pfad                  | Beschreibung                |
| ------- | --------------------- | --------------------------- |
| `GET`   | `/api/health`         | Healthcheck (DB-Verbindung) |
| `GET`   | `/api/players`        | Alle Spieler auflisten      |
| `POST`  | `/api/players`        | Neuen Spieler anlegen       |
| `GET`   | `/api/players/{id}`   | Spieler und Bogen laden     |
| `PUT`   | `/api/players/{id}`   | Spieler/Bogen aktualisieren |
| `DELETE`| `/api/players/{id}`   | Spieler löschen             |

### Beispiel: Spieler anlegen

```bash
curl -X POST http://localhost:8080/api/players \
  -H 'Content-Type: application/json' \
  -d '{
    "id": "player-uuid",
    "name": "Frodo Beutlin",
    "sheet": {
      "treasure": 5,
      "adventure": 0,
      "weapons": [],
      "features": [],
      "flaws": []
    }
  }'
```

Response:

```json
{
  "id": "player-uuid",
  "name": "Frodo Beutlin",
  "sheet": {
    "treasure": 5,
    "adventure": 0,
    "skill": 0,
    "fellowship": 0,
    "culture": "",
    "blessing": "",
    "calling": "",
    "shadowPath": "",
    "patreon": "",
    "features": [],
    "flaws": [],
    "strength": 0,
    "endurance": 0,
    "heart": 0,
    "hope": 0,
    "wits": 0,
    "parry": 0,
    "weapons": [],
    "armor": null,
    "helm": null,
    "shield": null
  }
}
```

## Deployment nach Azure

### Custom Handler Setup

Die Anwendung deployt als **Azure Functions Custom Handler**. Das bedeutet:
- Ein kompiliertes Go-Binary (`server`) wird in Azure Functions hochgeladen
- `host.json` konfiguriert den Custom Handler (`customHandler` + `enableForwardingHttpRequest: true`)
- Azure leitet HTTP-Requests an den Server weiter, der sie normal per `net/http` verarbeitet

### Schritt 1: Binary bauen

```bash
# Lokal (macOS)
CGO_ENABLED=0 GOOS=linux go build -o server .

# Oder im Docker-Image bauen:
docker build -t server:latest .
# Dann das Binary aus dem Image extrahieren.
```

### Schritt 2: Deploy vorbereiten

Stelle sicher, dass in `host.json` der `customHandler` korrekt konfiguriert ist:

```json
{
  "version": "2.0",
  "customHandler": {
    "description": {
      "defaultExecutablePath": "server"
    },
    "enableForwardingHttpRequest": true
  }
}
```

### Schritt 3: Umgebung auf Azure

Azure Function App erstellen und folgende App-Settings setzen:

- `FUNCTIONS_CUSTOMHANDLER_PORT`: Port, auf dem der Custom Handler läuft (standardmäßig vom Runtime gesetzt)
- `DATABASE_URL`: Verbindungsstring zur Azure Database for PostgreSQL (z. B. `postgres://user:pass@host:5432/db?sslmode=require`)
- `CORS_ALLOWED_ORIGINS`: Erlaubte Origins (mindestens `https://www.owlbear.rodeo`)

### Schritt 4: Deploy

```bash
func azure functionapp publish <app-name>
```

Mehr: [Azure Functions Custom Handler für Go](https://learn.microsoft.com/en-us/azure/azure-functions/functions-custom-handlers)

## Troubleshooting

### `go: command not found`

PATH konfigurieren (siehe [Go-Installation](#go-installation-unter-macos)).

### `database connection refused`

- DB läuft? → `docker compose ps` prüfen
- `DATABASE_URL` korrekt? → `cat .env` prüfen
- Postgres bereit? → `docker compose logs db` für Health-Status

### Port 8080 belegt

`PORT=9000 go run .` oder `docker compose ... -e PORT=9000` verwenden.

### Air erkennt Änderungen nicht

`.air.toml` liegt im `server/`-Verzeichnis? → `ls .air.toml`
Go-Dateien ändern und speichern → `air` schreibt `tmp/server` neu.

## Architektur

- **`main.go`**: Entry-Point, Port-Wahl, Datenbank-Setup, graceful shutdown
- **`internal/model/sheet.go`**: Datenstrukturen (Player, Sheet, Weapon, Armor, …)
- **`internal/db/db.go`**: PostgreSQL-Pool, eingebettete Migration
- **`internal/db/migrations/001_init.sql`**: Tabellenstruktur (`players` mit `jsonb` für Bogen)
- **`internal/sheet/repository.go`**: CRUD-Logik gegen die Datenbank
- **`internal/sheet/handler.go`**: HTTP-Handler, JSON-Serialisierung
- **`internal/middleware/cors.go`**: CORS-Handling für Owlbear Rodeo

### Datenmodell

Der Charakterbogen wird als **ein `jsonb`-Dokument** in der `players`-Tabelle gespeichert, nicht normalisiert auf mehrere Tabellen. Das passt zur Frontend-Form (OBR-Metadaten als Blob) und vermeidet JOIN-Overhead für ein Dokument, das immer als Ganzes geladen wird.

## Weitere Ressourcen

- [pgx](https://github.com/jackc/pgx) — PostgreSQL-Treiber für Go
- [Owlbear Rodeo SDK](https://www.owlbear.rodeo/)
- [Azure Functions Custom Handler](https://learn.microsoft.com/en-us/azure/azure-functions/functions-custom-handlers)
