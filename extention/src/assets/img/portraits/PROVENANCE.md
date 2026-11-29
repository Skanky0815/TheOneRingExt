# Heldenporträts (#25)

Erzeugt mit dem integrierten OpenAI-Imagegen-Werkzeug am 29.11.2026.
144 quadratische Kopf-/Schulterporträts: zwölf vorhandene Kulturen, sechs
Berufungen, jeweils weiblich und männlich. Keine übernommenen Buchillustrationen,
keine zugeschnittenen Gruppenbilder, keine Schauspielerreferenzen.

## Wiedererkennbare Figuren

Je Kultur und Geschlecht wird eine feste Befehlshaber-Basis verwendet. Die fünf
weiteren Berufungen sind Bearbeitungen dieses Bildes. Gesicht, Alter, Hautfarbe,
Frisur, Proportionen und kultureller Hintergrund sollen dabei erhalten bleiben;
geändert werden Kleidung und Berufsausrüstung. Hände und Unterarme bleiben
außerhalb des Porträts.

Die Streiter- und Hüterporträts wurden auf Nutzerwunsch nachbearbeitet:
Streiter tragen schützende, kulturtypisch ausgearbeitete Helmschalen statt
kleiner Kappen oder Kronreifen. In der anschließenden Überarbeitung wurden
sichtbare Waffen, Schilde und zugehörige Trageriemen aus allen 48 Streiter- und
Hüterporträts entfernt. Die verbesserten Helme, Rüstungen und Kleidungsdetails
bleiben erhalten. Die Schulterpartien werden ohne hervorstehende Ausrüstung
natürlich ergänzt.
Hände und Unterarme bleiben weiterhin außerhalb des Bildes. Die Überarbeitung
verwendet das jeweilige vorhandene Porträt als Referenz und erhält die Figur.
Frühere Quellen, Prompts und Dateihashes stehen in den Revisionsangaben des Manifests.

Die beiden vorhandenen Waldläufer-Befehlshaber bilden weiterhin ihre Basis.
Andere Kulturen besitzen eigene Figuren. Auf ausdrücklichen Nutzerwunsch wurden
die weiblichen Basisfiguren ohne Bildreferenz des Waldläufergesichts neu erzeugt,
um gleiche Gesichter quer durch die Kulturen zu vermeiden. Die übrigen weiblichen
Berufungsvarianten referenzieren jeweils diese neue kulturspezifische Basis.

## Dateien und Nachweise

`manifest.json` dokumentiert für jedes fertige Bild ID, Kultur, Berufung,
Geschlecht, Figurenreferenz, Ausgangsbild, vollständigen Prompt, ursprünglichen
PNG-Pfad und SHA256 der optimierten WebP-Datei. Die Katalogzuordnungen stehen
zusätzlich ohne Prompts oder lokale Pfade in `portraits/portraitCatalog.ts`.
Ersetzte frühe Botinnen-/Botenmotive sind im Manifest entsprechend gekennzeichnet;
die Original-PNGs bleiben am dokumentierten Generierungsort erhalten.

Optimierung: `cwebp -q 84 -resize 512 512`. Beim Übernehmen verwendet die Anwendung
unverändert den mittigen, runden 256×256-PNG-Zuschnitt. Nur dieser PNG-Inhalt wird
mit dem Helden gespeichert und per JSON übertragen. Empfänger benötigen die
Bibliothek nicht. Kultur-, Berufungs- oder Geschlechtsfilter ändern keine Spielwerte
und schalten keine ungeprüften Charakteroptionen frei.
