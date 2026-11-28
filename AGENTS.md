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
- `extention/src/libs/`: API-Client und DicePlus-Nachrichten.
- `server/`: Go-HTTP-API mit PostgreSQL über pgx.
- `server/internal/sheet/`: HTTP-Handler und Datenbankzugriff.
- `server/internal/model/`: Datenmodell des Charakterbogens.
- `server/internal/db/`: Datenbankverbindung und eingebettete SQL-Migrationen.
- `compose.yml`: lokale PostgreSQL- und Server-Umgebung.

## Änderungen am Code

- Lies vor Änderungen die betroffenen Dateien und prüfe den Git-Status.
  Bestehende Änderungen des Nutzers erhalten; nichts ungefragt zurücksetzen.
- Folge den vorhandenen Komponenten, Hooks und Formatierungskonventionen.
  Vermeide sachfremde Umbenennungen, Komplettformatierungen und neue Abhängigkeiten.
- Halte Frontend-Typen, Go-Modelle und API-Verträge bei Änderungen konsistent.
  Die Charakter-Endpunkte liegen unter `/api/characters`; Teile der README sind
  veraltet. Prüfe Beschreibungen gegen die tatsächliche Implementierung.
- Führe Seiteneffekte und Owlbear-Abonnements in passenden React-Effekten aus;
  räume Listener und Timer auf. Berücksichtige die Bereitschaft des Owlbear SDK.
- Verwende React Query für Serverdaten; berücksichtige Spieler und Raum in
  Cache-Schlüsseln, wenn die Daten davon abhängen.
- Behandle Ladezustände, leere Ergebnisse und fehlgeschlagene Requests sichtbar.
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
npm run build
```

Backend, im Verzeichnis `server/` (Go-Version gemäß `go.mod`):

```sh
go test ./...
go vet ./...
```

- Ergänze gezielte Tests bei Änderungen an Spiellogik, Fehlerbehebungen und
  API-Verhalten. Bestehende Frontend-Tests verwenden Vitest.
- `go test` ohne Testdateien bestätigt nur die Kompilierbarkeit der Pakete.
- Datenbankverhalten erfordert eine PostgreSQL-Instanz. UI- und
  Integrationsprüfungen der Erweiterung benötigen gegebenenfalls Owlbear Rodeo
  und DicePlus. Statische Prüfungen ersetzen diese Laufzeittests nicht.
- Für reine Dokumentationsänderungen genügt eine Prüfung von Inhalt und Pfaden.

## Dokumentation und Umfang

- Aktualisiere betroffene Setup- und API-Dokumentation bei Verhaltensänderungen.
- Behandle Befunde aus früheren Reviews als Hinweise und prüfe den aktuellen
  Stand, bevor du darauf aufbauend Änderungen vornimmst.
- Erstelle keine Commits, Pushes oder Deployments, solange der Nutzer das nicht
  beauftragt hat.
