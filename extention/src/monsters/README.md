# Monster: Orks

Sechs Profile: Bilwiss-Bogenschütze, Ork-Soldat, Ork-Wächter, Ork-Häuptling,
Großer Ork-Leibwächter und Großer Ork-Häuptling. Alle verwenden denselben
typisierten Katalog und dieselbe Karten-/Token-Infoansicht. Jedes Profil erhält
einen eigenen transparenten Token und ein zur Figur passendes Ambientebild.
Die aktuelle Gestaltung folgt dem Nutzerwunsch nach langen, schmalen Gesichtern,
sehnigen Körpern, kleinen Zähnen und schlichter Ausrüstung im Tolkien-inspirierten
Fantasy-Stil. Die breiten, gedrungenen früheren Entwürfe sind ersetzt.
Die Ambientebilder zeigen gebeugte, gepeinigte Haltungen und von den Filmmasken
inspirierte vernarbte, verschmutzte Gesichter im bestehenden Aquarellstil.

Der Reiter „Monster“ liefert einen statischen Katalog mit eigenen Bildern und
selbst formulierten Beschreibungen aus. Spieler sehen Bild und Beschreibung;
die Spielleitung zusätzlich Merkmale, Werte, Waffen und Fähigkeiten.
Die Rollentrennung betrifft die Oberfläche. Alle mitgelieferten Daten und Bilder
sind öffentlich abrufbar; dies ist auf ausdrücklichen Nutzerwunsch so vorgesehen.

„Token platzieren“ ist für die Spielleitung bei bereiter Szene verfügbar.
Die Aktion prüft Rolle und Token-Berechtigung erneut vor dem Schreiben.
Ein späterer Klick erstellt bewusst ein weiteres Exemplar mit eigener ID;
parallele Klicks auf dasselbe Monster werden innerhalb eines Fensters zusammengefasst.
Vorhandene Helden-Tokens bleiben unverändert. Das transparente PNG kommt direkt
von der Hosting-Adresse, ohne vorherigen Upload in die persönliche Bildbibliothek.
Die externe Bildadresse muss weiterhin erreichbar bleiben.

Die Token-Metadaten enthalten nur die versionierte Monster-Zuordnung.
Der Hintergrund registriert „Monster-Info“ im Kontextmenü eines ausgewählten
Monster-Tokens, auch bei geschlossenem Hauptfenster. Die Info lädt den Token aus
der aktuellen Szene und berücksichtigt dessen Löschung sowie Rollenänderungen.
`monster-info.html` ist ein eigener statischer Einstiegspunkt im Pages-Build.
Für den neuen Hintergrundablauf muss die lokal geöffnete Erweiterung einmal
neu geladen werden.

Regelquelle: die am 29.11.2026 bereitgestellten Nutzerfotos 1–9; die jeweilige
Zuordnung steht im Katalog. Die allgemeine Ork-Regelbasis stammt aus Foto 2.
Buchausgabe und Seitenzahlen sind noch offen. Waffenwerte bleiben in der
Schreibweise der Vorlage. Abscheu ist optional, Sonnenlicht gilt allgemein.
Der Strich beim Parade-Wert des Bilwiss wird als `null` erfasst und als „–“
angezeigt; es wird kein zusätzlicher Paradebonus ergänzt. Orkgift verweist für
die weiteren Auswirkungen auf Seite 134 der Vorlage, ohne unbekannte Folgen
zu erfinden.
Keine automatische Angriffs-, Schadens-, Hass- oder Rundenabwicklung.
Keine Buchfotos oder Buchillustrationen werden mit ausgeliefert.
Bildnachweise und Prompts: `../assets/img/monsters/PROVENANCE.md`.

Storybook: `Abläufe/Monster` und `Spielleitung/Monster/Info`.
Unit-Tests prüfen Rechte, Szenenwechsel, Mehrfachplatzierung, Zuordnung und
Listenerbereinigung. Chromium prüft Bilddaten; Storybook prüft Spieler-/GM-Ansicht,
Rollenwechsel, fehlende Szene, SDK-Fehler und Token-Info. Eine echte Zwei-Client-
Abnahme in Owlbear bleibt zusätzlich erforderlich.

## Manueller Owlbear-Klicktest

1. Entwicklungserweiterung mit `http://localhost:5173/manifest.json` laden bzw.
   den Raum neu laden, damit der Hintergrund die Kontextaktion registriert.
2. Als Spielleitung eine Szene öffnen und unter „Monster“ einen Token platzieren.
3. Den Token auswählen und das runde Info-Symbol „Monster-Info“ im Kontextmenü
   öffnen. Die Karte muss zum platzierten Profil gehören; Info öffnet keinen
   zusätzlichen Token.
4. Auf einem Spielerclient denselben Token auswählen: Bild und Fluff sind
   sichtbar, die zusätzlichen Werte und Fähigkeiten der Spielleitung bleiben
   in der Oberfläche ausgeblendet.
5. Karte schließen und erneut öffnen, danach den Hauptdialog der Erweiterung
   schließen und den Kontextmenü-Einstieg erneut prüfen. Abschließend nur die
   eigens angelegten Test-Tokens entfernen.
