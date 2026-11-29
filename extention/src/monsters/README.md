# Monster: Orks und Trolle

Sechs Ork-Profile: Bilwiss-Bogenschütze, Ork-Soldat, Ork-Wächter, Ork-Häuptling,
Großer Ork-Leibwächter und Großer Ork-Häuptling. Dazu vier Troll-Profile:
Großer Höhlentroll, Höhlentroll-Schleicher, Steintroll-Räuber und Steintroll-Anführer.
Alle verwenden denselben
typisierten Katalog und dieselbe Karten-/Token-Infoansicht. Jedes Profil erhält
einen eigenen transparenten Token und ein zur Figur passendes Ambientebild.
Die Gestaltung der Orks folgt dem Nutzerwunsch nach langen, schmalen Gesichtern,
sehnigen Körpern, kleinen Zähnen und schlichter Ausrüstung im Tolkien-inspirierten
Fantasy-Stil. Die breiten, gedrungenen früheren Entwürfe sind ersetzt.
Die Ambientebilder zeigen gebeugte, gepeinigte Haltungen und von den Filmmasken
inspirierte vernarbte, verschmutzte Gesichter im bestehenden Aquarellstil.

Der Reiter „Monster“ und die Monsterliste stehen ausschließlich der Spielleitung
zur Verfügung. Spieler öffnen einzelne Monsterinformationen weiterhin über das
vorhandene Info-Symbol am Token. Dort sehen sie Bild und Beschreibung;
die Spielleitung zusätzlich Merkmale, Werte, Waffen und Fähigkeiten.
Vor bestätigter GM-Rolle sowie bei Rollenfehlern wird keine Liste angezeigt.
Beim Wechsel zur Spielerrolle schließen Liste und ihr geöffneter Detaildialog.
Namenssuche und Typfilter lassen sich kombinieren. Die Suche ignoriert
Groß-/Kleinschreibung und Akzente; mehrere Suchwörter müssen im Namen vorkommen.
Die angebotenen Typen stammen aus dem Feld `type` der Katalogeinträge.
Aktuell sind „Ork“ und „Troll“ enthalten; neue Monsterarten ergänzen den Filter automatisch.
Die GM-Auswahl ist eine kompakte Liste aus Bild, Name sowie „Info“ und
„Hinzufügen“. Details öffnen als einzelne Karte ohne zusätzlichen Dialograhmen.
Die Rollentrennung betrifft die Oberfläche. Alle mitgelieferten Daten und Bilder
sind öffentlich abrufbar; dies ist auf ausdrücklichen Nutzerwunsch so vorgesehen.

„Hinzufügen“ ist für die Spielleitung bei bereiter Szene verfügbar.
Beim Spawn belegen Ork-Tokens ein Rasterfeld und Troll-Tokens zwei Rasterfelder
in Breite und Höhe. Die Skalierung wird nur beim Erstellen gesetzt;
bereits platzierte Tokens werden nicht nachträglich verändert.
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
Die Troll-Profile stammen aus den drei zusätzlich bereitgestellten Troll-Fotos:
gemeinsame Fähigkeiten in Foto 1, Großer Höhlentroll, Schleicher und Räuber in
Foto 2, Steintroll-Anführer in Foto 3. Alle vier haben Parade `null` („–“).
„Abscheuliche Zähigkeit“ und „Begriffsstutzig“ gelten für alle Trolle.
Die Steintroll-Versteinerung stammt aus der Artbeschreibung; für Höhlentrolle
ist die Sonnenlichtwirkung in der Vorlage ausdrücklich ungeklärt.
„Abscheu (Zwerge)“ ist bei den beiden Steintrollen fest hinterlegt und betrifft
alle Würfe im Kampf gegen Zwerge. „Dicke Haut“ behält die Schreibweise `2W`.
Bei „Furcht einflößen“ folgt auch die Entmutigung nach bestandener Schattenprobe
der bereitgestellten Vorlage; zusätzliche Folgen werden nicht erfunden.
Keine Buchfotos oder Buchillustrationen werden mit ausgeliefert.
Bildnachweise und Prompts: `../assets/img/monsters/PROVENANCE.md`.

Storybook: unter `Spielleitung/Monster` die steuerbare `Liste`, `Info-Karte`,
`Token-Info` und `Illustrationen`; Ablauf- und Zugriffsprüfungen unter `Tests`.
Unit-Tests prüfen Rechte, Szenenwechsel, Mehrfachplatzierung, Zuordnung und
Listenerbereinigung. Chromium prüft Bilddaten; Storybook prüft Spieler-/GM-Ansicht,
Rollenwechsel, fehlende Szene, SDK-Fehler und Token-Info. Eine echte Zwei-Client-
Abnahme in Owlbear bleibt zusätzlich erforderlich.

## Manueller Owlbear-Klicktest

1. Entwicklungserweiterung mit `http://localhost:5173/manifest.json` laden bzw.
   den Raum neu laden, damit der Hintergrund die Kontextaktion registriert.
2. Als Spielleitung eine Szene öffnen und unter „Monster“ mit „Hinzufügen“ einen Token platzieren.
3. Den Token auswählen und unter „Mehr“ das Info-Symbol „Monster-Info“ öffnen.
   Alternativ öffnet ein Rechtsklick auf den Token dieses Untermenü direkt.
   Owlbear platziert Erweiterungsaktionen im Untermenü; das SDK bietet keine
   Option für eine feste Position in der Auswahlleiste.
   Die Karte muss zum platzierten Profil gehören; Info öffnet keinen
   zusätzlichen Token.
4. Auf einem Spielerclient denselben Token auswählen: Bild und Fluff sind
   sichtbar, die zusätzlichen Werte und Fähigkeiten der Spielleitung bleiben
   in der Oberfläche ausgeblendet.
5. Karte schließen und erneut öffnen, danach den Hauptdialog der Erweiterung
   schließen und den Kontextmenü-Einstieg erneut prüfen. Abschließend nur die
   eigens angelegten Test-Tokens entfernen.
