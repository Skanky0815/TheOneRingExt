# Monsterbilder: Orks und Trolle

## Ergänzung: vier Trolle

Ergänzt am 29./30.11.2026 mit dem integrierten OpenAI-Imagegen-Werkzeug:
Großer Höhlentroll, Höhlentroll-Schleicher, Steintroll-Räuber und Steintroll-Anführer.
Eigene Gestaltungen mit unterschiedlichen Gesichtern, Haltungen und Umgebungen.
Die Höhlentrolle haben dunkle, teilweise grünlich beschuppte Haut; die
Steintrolle tragen zerlumpte Kleidung und besitzen organische, ledrige Haut.

Der vorhandene Ork-Soldat dient ausschließlich als Aquarell-/Tusche-Stilreferenz.
Jeder transparente Troll-Token verwendet sein eigenes Ambientebild als
Identitätsreferenz. Keine Buchillustrationen wurden als Bildreferenz verwendet.
Vollständige Prompts, Referenzen und Zielpfade stehen in `troll-prompts.json`,
Datei- und Quellenhashes in `manifest.json`. Ambientebilder liegen als
1200×800-WebP unter `src/assets/img/monsters/`, Tokens als transparente
512×512-PNG unter `public/monsters/` (jeweils unterhalb von `extention/`).
Aufbereitung: `cwebp -q 84 -resize 1200 800` bzw. `sips -z 512 512`.

## Aktuelle Gestaltung nach Nutzerkorrektur

Alle sechs Orks werden in der Fassung `tolkien-2026-11-29` mit dem integrierten
OpenAI-Imagegen-Werkzeug neu erzeugt. Gestaltungswunsch: schmale, lange Gesichter,
verdrehte spitze Ohren, ausgemergelte, sehnige Körper, kleine schiefe Zähne,
schlichte mittelalterliche Ausrüstung und zurückhaltende Farben. Die Großen Orks
sind vor allem hochgewachsen. Keine Bärte, großen Hauer, gedrungenen Körper oder
überzeichneten Schulterplatten. Der traditionelle Aquarell-/Tuschestil bleibt.

Die ersten schmalen Porträts wurden ohne Bildreferenz erzeugt, damit die
verworfenen Gesichts- und Körperproportionen nicht übernommen werden.
Jedes Ambientebild verwendete anschließend den zugehörigen neuen Token als
Identitätsreferenz. Die finalen Token-Porträts werden nochmals an die Gesichter
der überarbeiteten Ambientebilder angeglichen; Hintergrund bleibt transparent.
Die Ambientebilder werden zusätzlich als `tolkien-hunched-2026-11-29`
überarbeitet: gebeugter Rücken, ungleiche hochgezogene Schultern,
vorgeschobener Kopf, angewinkelte Knie und gepeinigte Mimik. Auch die Anführer
wirken körperlich gezeichnet. Die aufrechteren Zwischenentwürfe dienen dabei
als Bearbeitungsvorlage; Gesichter, Ausrüstung, Schauplätze und Malstil bleiben.
Der abschließende Durchgang `film-hunched-2026-11-29` greift auf Nutzerwunsch
die praktische Maskengestaltung der Herr-der-Ringe-Filme auf: vernarbte,
verschmutzte Haut, asymmetrische Gesichtszüge und kleine unregelmäßige Zähne.
Keine konkrete Filmfigur wird kopiert. Haltungen und Aquarellstil bleiben erhalten.
Für mehr Variation stehen Wächter und Leibwächter in der Endfassung
`film-varied-2026-11-29` deutlich höher und wachsamer, mit nur leichter Vorneigung
und asymmetrischer Schulterhaltung. Bilwiss, Soldat und die beiden Anführer
behalten ihre unterschiedlichen kauernden, abgestützten bzw. sitzenden Haltungen.
Die vollständigen aktuellen Prompts stehen in `tolkien-prompts.json`.
`manifest.json` dokumentiert aktuelle Hashes und die ersetzten Fassungen unter
`previous`. Die folgenden Abschnitte dokumentieren frühere, ersetzte Entwürfe.

## Erweiterung: fünf weitere Ork-Profile

Bilwiss-Bogenschütze, Ork-Wächter, Ork-Häuptling, Großer Ork-Leibwächter und
Großer Ork-Häuptling wurden mit dem integrierten OpenAI-Imagegen-Werkzeug ergänzt.
Der vorhandene Ork-Soldaten-Token dient nur als Stilreferenz; die fünf Figuren
haben eigene Gesichter, Helme bzw. eine Kapuze und unterschiedliche Ausrüstung.
Für das jeweilige Ambientebild dient ausschließlich der neue zugehörige Token
als Identitätsreferenz. Keine Buchillustrationen als Bildreferenz.

Alle vollständigen Prompts und Referenzzuordnungen dieser Erweiterung stehen in
`expansion-prompts.json`; Quellen- und Dateihashes stehen in `manifest.json`.
Token: transparente PNGs, mit `sips -Z 512` aufbereitet. Ambientebilder: WebP,
mit `cwebp -q 84 -resize 1200 0` aufbereitet. Zielpfade wie beim Ork-Soldaten.

## Ursprünglicher Ork-Soldat

Erstellt am 29.11.2026 mit dem integrierten OpenAI-Imagegen-Werkzeug.
Eigene Illustrationen im Aquarell-/Tuschestil, ohne Buchillustrationen als
Bildreferenz. Die Nutzerfotos dienen ausschließlich als Regelvorlage.

## Token

Ausgabe `exec-56b5384e-ce39-4240-a02c-9503d47a772d.png`, mit echter Transparenz.
Für die Auslieferung proportional mit macOS `sips -Z 512` auf 512 × 512 Pixel
verkleinert: `public/monsters/orc-soldier-token.png`. Kein Rahmen; der transparente
Kopf-/Schulterumriss bleibt erhalten. Der gleiche Token wird in der Karte und
in Owlbear verwendet.

Vollständiger Prompt:

> Use case: stylized-concept. Asset type: portrait token for a Tolkien-inspired fantasy tabletop extension. Create one original ORC SOLDIER portrait, centered head and upper shoulders, square composition with generous transparent margin all around, no circle or frame. Ancient cruel broad face, weathered grey olive skin, small deep-set eyes, protruding lower fangs, battered asymmetrical iron helmet, coarse patched leather and worn chainmail shoulders. Squat broad-shouldered ordinary foot soldier, not a giant chief. Hand-painted traditional watercolor washes and fine expressive brown ink linework on subtle textured pigment, muted earth tones, warm ochre, charcoal, desaturated green, matching a classic illustrated fantasy travel journal. Readable silhouette at 64px. Front three-quarter view, harsh but believable anatomy. No hands, weapons, text, letters, logos, watermark, scenery or border. Real transparent background.

## Ambientebild

Ausgabe `exec-23a6856a-93c0-4cca-9e65-09e49c0fa97a.png`.
Einzige Bildreferenz: der oben erzeugte Token zur Erhaltung derselben Figur.
Mit `cwebp -q 84 -resize 1200 0` als WebP mit 1200 × 800 Pixeln ausgeliefert.

Vollständiger Prompt:

> Use case: illustration-story. Create an original wide landscape AMBIENCE illustration for the monster detail card of an Orc Soldier. The reference image defines the exact SAME orc's face, battered asymmetrical iron helmet, grey olive skin, fangs and patched leather/chainmail clothing; preserve this character identity and traditional watercolor/brown ink style. Show him full figure in a natural standing pose at the entrance to an ancient ruined mountain tunnel, low torch glow and misty blue grey northern mountains beyond. Broad shoulders, squat strong proportions. One realistically sized curved sword held down naturally in his right hand, its blade entirely outside the body silhouette, clearly attached to a single anatomically correct hand. Spear resting separately against stonework, no extra weapons or limbs. Atmospheric muted ochre, rusty brown, desaturated olive, ink outlines and luminous watercolor on parchment, handcrafted storybook rather than photorealism. Landscape 3:2 composition, character in center-left with readable environment. No text, borders, logos, watermark, typography, book layout or existing book illustration copied.

Dateigrößen und SHA-256 der erzeugten Quellen und ausgelieferten Dateien stehen
in `manifest.json`. Die ursprünglichen hochauflösenden Ausgaben bleiben im lokalen
Imagegen-Ausgabeordner; die Anwendung verwendet ausschließlich Projektdateien.
