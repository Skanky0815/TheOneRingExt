# Zusammenarbeit am Projekt

## Ziel und Kommunikation

Dieses Projekt ist eine Erweiterung für Owlbear Rodeo zum Rollenspiel „The One Ring“.
Es umfasst Charaktererstellung, Heldenverwaltung, Charakterbögen und eine Anbindung
an DicePlus für Würfelproben.

- Kommuniziere mit dem Nutzer auf Deutsch, klar und unkompliziert.
- Setze überschaubare, zum Auftrag passende Änderungen vollständig um.
- Frage nach, wenn fachliche Entscheidungen oder Spielregeln unklar sind. Erfinde
  keine Regeln und kennzeichne Annahmen.
- Berichte knapp, was geändert und geprüft wurde und welche Grenzen bestehen.

## Projektaufbau

- `extention/`: Frontend mit React, TypeScript, Vite, MUI und Owlbear Rodeo SDK.
  Die bestehende Schreibweise des Verzeichnisses beibehalten.
- `extention/src/character-creation/`: Schritte und Zustand der Charaktererstellung.
- `extention/src/characters/`: Heldenübersicht und Auswahl.
- `extention/src/character-sheet/`: Charakterbogen und dessen Zustand.
- `extention/src/assets/`: Spieldaten, Typen und Bilder.
- `extention/src/libs/`: Owlbear-Spielerkontext und DicePlus-Nachrichten.
- `extention/src/storage/`: IndexedDB, JSON-Sicherungen, Validierung und Änderungsereignisse.
- `server/`: Bisherige Go-HTTP-API mit PostgreSQL über pgx; vom Frontend ungenutzt.
- `server/internal/sheet/`: HTTP-Handler und Datenbankzugriff.
- `server/internal/model/`: Datenmodell des Charakterbogens.
- `server/internal/db/`: Datenbankverbindung und eingebettete SQL-Migrationen.
- `compose.yml`: lokale PostgreSQL- und Server-Umgebung.

## Änderungen am Code

- Lies vor Änderungen die betroffenen Dateien und prüfe den Git-Status.
  Bestehende Änderungen des Nutzers erhalten; nichts ungefragt zurücksetzen.
- Folge den vorhandenen Komponenten, Hooks und Formatierungskonventionen.
  Vermeide sachfremde Umbenennungen, Komplettformatierungen und neue Abhängigkeiten.
- Halte Frontend-Typen, Speicher-Validierung und JSON-Sicherungsformat konsistent.
  IndexedDB-Schema und Sicherungsformat besitzen eigene Versionen. Änderungen an
  gespeicherten Daten brauchen nachvollziehbare Migrationen; vorhandene Daten erhalten.
  Der bisherige Server bleibt Altbestand. Bei Änderungen daran API-Verträge und
  Go-Modelle abgleichen; seine Charakter-Endpunkte liegen unter `/api/characters`.
- Führe Seiteneffekte und Owlbear-Abonnements in passenden React-Effekten aus;
  räume Listener und Timer auf. Berücksichtige die Bereitschaft des Owlbear SDK.
- Verwende React Query für asynchrone Charakterdaten; berücksichtige Spieler und Raum in
  Cache-Schlüsseln, wenn die Daten davon abhängen.
- Behandle Ladezustände, leere Ergebnisse und Speicherfehler sichtbar.
- Maximalwerte und aktuelle Ressourcen getrennt halten. Aktuelle Werte stehen unter
  `sheet.currentStats`; Änderungen an einzelnen Feldern atomar zusammenführen.
- Validiere JSON-Importe vollständig vor dem Schreiben. Importiere atomar als neue
  Kopien und melde Speichererfolg erst nach IndexedDB-Transaktionsabschluss.
- Prüfe Eingaben serverseitig. Eine vom Client gesendete Spieler-ID ist kein
  Identitätsnachweis; CORS ersetzt keine Authentifizierung.
- Verändere Datenbankschemata über nachvollziehbare Migrationen. Beachte, dass
  derzeit alle eingebetteten SQL-Dateien bei jedem Serverstart ausgeführt werden;
  neue Migrationen müssen damit sicher umgehen können.
- Schreibe keine Zugangsdaten in Code, Dokumentation oder Ausgaben. Nutze
  Umgebungsvariablen und dokumentiere Konfiguration ohne echte Geheimnisse.

## Prüfung

Wähle die Prüfungen passend zur Änderung und führe sie aus, soweit die Umgebung
es erlaubt. Bei fehlenden Werkzeugen oder Diensten die Einschränkung benennen;
keine erfolgreichen Prüfungen behaupten.

Frontend, im Verzeichnis `extention/`:

```sh
npm run lint
npm run test
npm run test:storage
npm run test:stories
npm run build:pages
npm run check:pages
npm run build-storybook
```

Backend, im Verzeichnis `server/` (Go-Version gemäß `go.mod`):

```sh
go test ./...
go vet ./...
```

- Ergänze gezielte Tests bei Änderungen an Spiellogik, Fehlerbehebungen und
  Speicher- und API-Verhalten. Bestehende Frontend-Tests verwenden Vitest.
- `go test` ohne Testdateien bestätigt nur die Kompilierbarkeit der Pakete.
- IndexedDB-Verhalten mit den echten Chromium-Speichertests prüfen.
- Das Datenbankverhalten des bisherigen Servers erfordert eine PostgreSQL-Instanz. UI- und
  Integrationsprüfungen der Erweiterung benötigen gegebenenfalls Owlbear Rodeo
  und DicePlus. Statische Prüfungen ersetzen diese Laufzeittests nicht.
- Für reine Dokumentationsänderungen genügt eine Prüfung von Inhalt und Pfaden.

## Dokumentation und Umfang

- Aktualisiere betroffene Setup- und API-Dokumentation bei Verhaltensänderungen.
- Behandle Befunde aus früheren Reviews als Hinweise und prüfe den aktuellen
  Stand, bevor du darauf aufbauend Änderungen vornimmst.
- Erstelle keine Commits, Pushes oder Deployments, solange der Nutzer das nicht
  beauftragt hat.
