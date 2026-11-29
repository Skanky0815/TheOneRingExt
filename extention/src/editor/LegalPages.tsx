import { Link, Stack, Typography } from "@mui/material";

export function LegalPages({
  page,
}: {
  page: "impressum" | "datenschutz" | "hinweise";
}) {
  if (page === "impressum")
    return (
      <Stack spacing={2}>
        <Typography variant="h1">Impressum</Typography>
        <Typography variant="h3">Anbieter und Kontakt</Typography>
        <Typography
          component="address"
          sx={{ fontStyle: "normal", whiteSpace: "pre-line" }}
        >
          {"Rico Schulz\nPoschingerstraße 44\n12157 Berlin\nDeutschland"}
        </Typography>
        <Typography>
          E-Mail:{" "}
          <Link href="mailto:rico-schulz@web.de">rico-schulz@web.de</Link>
        </Typography>
        <Typography>
          Dieses Impressum gilt für den eigenständigen Charaktereditor von The
          One Ring Ext. Hinweise auf fehlerhafte Inhalte oder mögliche
          Rechtsverletzungen bitte an die oben genannte Kontaktadresse senden.
        </Typography>
        <Typography>
          Externe Links führen zu Angeboten anderer Betreiber.
        </Typography>
      </Stack>
    );
  if (page === "hinweise")
    return (
      <Stack spacing={2}>
        <Typography variant="h1">Bild- und Rechtehinweise</Typography>
        <Typography variant="h3">KI-generierte Illustrationen</Typography>
        <Typography>
          Die Kultur-, Berufungs-, Ausrüstungs- und Gönnerillustrationen sowie
          die mitgelieferten Heldenporträts und Monsterbilder wurden mit OpenAI
          Imagegen erzeugt und für diese Anwendung aufbereitet. Sie sind
          künstlerische Interpretationen und keine offiziellen Illustrationen
          der Rechteinhaber. Eigene hochgeladene Porträts stammen von den
          jeweiligen Nutzern.
        </Typography>
        <Typography variant="h3">Der Eine Ring und Mittelerde</Typography>
        <Typography>
          Diese Anwendung ist ein unabhängiges Fanprojekt zum Rollenspiel „Der
          Eine Ring / The One Ring“. Das Rollenspiel wird von Free League
          Publishing (Fria Ligan AB) veröffentlicht. Marken wie The One Ring,
          Middle-earth und The Lord of the Rings sowie zugehörige Figuren,
          Gegenstände und Orte sind Rechte von Middle-earth Enterprises LLC bzw.
          ihren jeweiligen Rechteinhabern.
        </Typography>
        <Typography>
          Es besteht keine offizielle Verbindung, Unterstützung oder Freigabe
          durch Free League Publishing oder Middle-earth Enterprises. Diese
          Hinweise behaupten keine Lizenz für das Fanprojekt und ersetzen keine
          erforderliche Nutzungserlaubnis. Die Anwendung ersetzt nicht die
          offiziellen Regelbücher.
        </Typography>
        <Link
          href="https://freeleaguepublishing.com/shop/the-one-ring/core-rules-2/"
          rel="noreferrer"
          target="_blank"
        >
          The One Ring bei Free League Publishing und offizieller Markenhinweis
        </Link>
        <Link
          href="https://www.middleearth.com/"
          rel="noreferrer"
          target="_blank"
        >
          Middle-earth Enterprises
        </Link>
        <Typography>
          Die Herkunft und Erzeugung der verwendeten Bilder ist zusätzlich in
          den Bildmanifesten und Provenienzdateien des Projekt-Repositories
          dokumentiert.
        </Typography>
        <Link
          href="https://github.com/Skanky0815/TheOneRingExt/tree/master/extention/src/assets/img"
          rel="noreferrer"
          target="_blank"
        >
          Bildnachweise im Repository
        </Link>
        <Typography variant="h3">Schriftart Aniron</Typography>
        <Typography>
          Für Überschriften und Würfelbeschriftungen verwenden wir Aniron
          Regular von Pete Klassen, © 2004. Die unveränderte Schriftdatei wird
          mit der Anwendung ausgeliefert und nicht von einem externen
          Schriftendienst geladen. Aniron orientiert sich an der Schrift im Vor-
          und Abspann der „The Lord of the Rings“-Filmtrilogie; entsprechende
          Filmrechte liegen bei New Line Cinema und Wingnut Films, © 2001–2003.
        </Typography>
        <Typography>
          Laut den Lizenzhinweisen des Urhebers ist die Nutzung ausschließlich
          im privaten Rahmen erlaubt. Gewerbliche Nutzung und Änderungen an der
          Schrift sind nicht gestattet. Eine Weitergabe ist nur kostenfrei und
          mit dem vollständigen Inhalt des Originalarchivs erlaubt. Das
          vollständige, unveränderte Archiv ist unten verfügbar. Diese
          Namensnennung ersetzt keine darüber hinaus erforderliche
          Nutzungserlaubnis und behauptet keine gesonderte Webfont-Freigabe.
        </Typography>
        <Link
          href={`${import.meta.env.BASE_URL}licenses/aniron-original.zip`}
          download
        >
          Aniron: vollständiges Originalarchiv mit Lizenzhinweisen
        </Link>
        <Link
          href="https://www.thehutt.de/tolkien/fonts/aniron/liesmich.html"
          rel="noreferrer"
          target="_blank"
        >
          Aniron: Originalbeschreibung und Lizenzhinweise von Pete Klassen
        </Link>
      </Stack>
    );
  return (
    <Stack spacing={2}>
      <Typography variant="h1">Datenschutz</Typography>
      <Typography>
        Stand: 29. November 2026. Verantwortlich für diesen Editor ist Rico
        Schulz; Anschrift und E-Mail stehen im Impressum.
      </Typography>
      <Typography variant="h3">Charakterdaten bleiben im Browser</Typography>
      <Typography>
        Heldennamen, Spielwerte, Inventar und hochgeladene Porträts werden im
        lokalen Browser-Speicher (IndexedDB) dieses Geräts verarbeitet. Der
        Editor benötigt kein Benutzerkonto und überträgt diese Daten nicht an
        einen eigenen Server oder automatisch an Owlbear Rodeo. Für den Editor
        wird ein eigener Speicherbereich verwendet. Unfertige Charakterentwürfe
        einschließlich Name, Porträt, Auswahlen und aktuellem Schritt werden
        zusätzlich im lokalen Browser-Speicher (localStorage)
        zwischengespeichert, damit du nach dem Neuladen fortsetzen kannst. Ein
        Entwurf wird nach erfolgreicher Erstellung des Helden oder beim
        bewussten Neuanfang entfernt. Du kannst ihn auch über die Website-Daten
        deines Browsers löschen.
      </Typography>
      <Typography>
        Porträts werden im Browser dekodiert und als rundes PNG aufbereitet. Die
        Bilddatei wird dabei nicht an OpenAI oder einen anderen KI-Dienst
        gesendet. Die eingebauten KI-Illustrationen sind bereits fertige
        Dateien.
      </Typography>
      <Typography variant="h3">JSON-Import, Export und Löschen</Typography>
      <Typography>
        Ein JSON-Export enthält die gewählten Charaktere einschließlich
        Porträts, Spielwerten und Inventar. Du entscheidest, wo du die Datei
        speicherst und wem du sie weitergibst. Der Import liest eine von dir
        gewählte Datei lokal und legt neue Kopien an. Eine Übernahme in Owlbear
        erfolgt erst durch deinen dortigen Import.
      </Typography>
      <Typography>
        Du kannst einzelne Helden im Editor löschen und die gesamte lokale
        Datenbank über die Website-Daten deines Browsers entfernen. Kopien in
        exportierten Dateien oder Owlbear werden dadurch nicht gelöscht.
        Browserbereinigung, privater Modus oder ein Gerätewechsel können lokale
        Helden unzugänglich machen; exportiere regelmäßig Sicherungen.
      </Typography>
      <Typography variant="h3">Hosting und technische Zugriffe</Typography>
      <Typography>
        Bei öffentlicher Bereitstellung wird die Seite über GitHub Pages
        ausgeliefert. GitHub verarbeitet dabei technische Zugriffsdaten; laut
        GitHub werden insbesondere IP-Adressen zu Sicherheitszwecken
        gespeichert. Das betrifft den Seitenabruf, nicht den Inhalt der lokal
        gespeicherten Helden. Einzelheiten zum Hosting und zu GitHubs
        Verarbeitung stehen in den verlinkten Anbieterinformationen.
      </Typography>
      <Link
        href="https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages"
        rel="noreferrer"
        target="_blank"
      >
        GitHub Pages: Hosting und IP-Protokollierung
      </Link>
      <Link
        href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement"
        rel="noreferrer"
        target="_blank"
      >
        GitHub-Datenschutzerklärung
      </Link>
      <Typography>
        Die Anwendung setzt keine Analyse-, Werbe- oder Trackingdienste und
        keine Tracking-Cookies ein. Schriftarten und eingebaute Bilder werden
        mit der Anwendung ausgeliefert. Externe Webseiten werden nur über
        ausdrücklich angeklickte Links geöffnet. Bei Kontakt per E-Mail werden
        deine Nachricht und Kontaktdaten zur Bearbeitung deiner Anfrage
        verwendet.
      </Typography>
      <Typography variant="h3">
        Zwecke, Rechtsgrundlagen und Aufbewahrung
      </Typography>
      <Typography>
        Die lokale Speicherung dient den von dir angeforderten
        Editor-Funktionen. Beim Betrieb des öffentlichen Angebots und der
        Beantwortung von Kontaktanfragen stützt sich die Verarbeitung auf Art. 6
        Abs. 1 Buchst. f DSGVO; berechtigte Interessen sind ein technisch
        zuverlässiges, sicheres Angebot und die Bearbeitung deiner Anfrage.
        Soweit eine Anfrage auf einen Vertrag gerichtet ist, gilt Art. 6 Abs. 1
        Buchst. b DSGVO.
      </Typography>
      <Typography>
        Lokale Helden bleiben bis zu ihrer Löschung oder einer Bereinigung des
        Browsers gespeichert. Kontaktanfragen werden nach abschließender
        Bearbeitung gelöscht, soweit keine gesetzlichen Aufbewahrungspflichten
        oder erforderlichen Nachweise entgegenstehen. Für die Dauer von GitHubs
        Hosting-Protokollen und mögliche internationale Übermittlungen gelten
        dessen oben verlinkte Informationen.
      </Typography>
      <Typography variant="h3">Kontakt und Rechte</Typography>
      <Typography>
        Für Fragen zur Datenverarbeitung wende dich an die im Impressum genannte
        E-Mail-Adresse. Soweit die gesetzlichen Voraussetzungen vorliegen,
        bestehen Rechte auf Auskunft, Berichtigung, Löschung, Einschränkung der
        Verarbeitung und Datenübertragbarkeit sowie ein Widerspruchsrecht. Du
        kannst dich bei einer zuständigen Datenschutzaufsichtsbehörde
        beschweren. Auf nur in deinem Browser gespeicherte Charakterdaten hat
        der Betreiber keinen Zugriff.
      </Typography>
    </Stack>
  );
}
