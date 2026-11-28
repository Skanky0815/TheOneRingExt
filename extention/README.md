# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is enabled on this template. See [this documentation](https://react.dev/learn/react-compiler) for more information.

Note: This will impact Vite dev & build performances.

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ["./tsconfig.node.json", "./tsconfig.app.json"],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
]);
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from "eslint-plugin-react-x";
import reactDom from "eslint-plugin-react-dom";

export default defineConfig([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs["recommended-typescript"],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ["./tsconfig.node.json", "./tsconfig.app.json"],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
]);
```

## Storybook und Komponententests

Im Verzeichnis `extention/` ausführen (Node.js 24 empfohlen):

```sh
npm ci
npx playwright install chromium
npm run storybook
```

Storybook öffnet sich auf `http://localhost:6006`. Die Navigation enthält
`Komponenten`, `Charaktererstellung`, `Charakterbogen` und `Abläufe`.
Jede UI-Komponente besitzt eine benachbarte `*.stories.tsx`-Datei. Die Abläufe
zeigen die gesamte Charaktererstellung, den Charakterbogen, die Heldenübersicht
und die Navigation der Erweiterung.

```sh
npm run test                  # bestehende Unit-Tests
npm run test:stories          # alle Stories und play-Tests in Chromium
npm run test:stories:watch    # Browser-Tests im Watch-Modus
npm run lint
npm run build
npm run build-storybook       # statisches Storybook nach storybook-static/
```

Die Story-Tests verwenden das offizielle Vitest-Addon von Storybook und benötigen
keinen laufenden Storybook-Server. Sie prüfen unter anderem Auswahlbedingungen,
Navigation, Würfelanfragen, den Löschschutz für aktive Helden und die Erstellung
bis zum Speichern. Jede Story wird zusätzlich im Browser gerendert. Die
`play`-Funktionen können auch direkt in Storybook nachvollzogen werden.

### Beispieldaten und Isolation

`.storybook/main.ts` ersetzt ausschließlich für Storybook das Owlbear-SDK und
den API-Client durch lokale Mocks aus `src/storybook/`. Es werden keine echten
Spieler geändert, Popover geöffnet oder Charaktere auf dem Server gespeichert.
Die normalen Vite-Builds verwenden weiterhin die echten Anbindungen.
API-Daten und SDK-Aufrufe werden vor jeder Story zurückgesetzt; jede Story
bekommt einen eigenen React-Query-Client.

Einzelne Schritte nach der Kulturauswahl verwenden einen vorbereiteten,
lokal veränderbaren Kontext. Die vollständige Charaktererstellung verwendet
den echten `CreateContextProvider` und den simulierten API-Client. Die Fixtures
verwenden die Waldläufer des Nordens, da die Bardinger-Daten noch unvollständig
sind. Platzhalter und noch nicht implementierte Spielschritte werden unverändert
angezeigt; die Tests führen keine neuen Spielregeln ein.

Neue Stories verwenden `Meta` und `StoryObj` aus `@storybook/react-vite` sowie
`expect`, `fn`, `userEvent` und `within` aus `storybook/test`. Gemeinsame
Fixtures und Kontext-Decorator liegen unter `src/storybook/`. Browser-Tests
ersetzen keine Integrationsprüfung mit Owlbear Rodeo, DicePlus und PostgreSQL.

Referenz: [Storybook Vitest-Addon](https://storybook.js.org/docs/writing-tests/integrations/vitest-addon).

### Tests bei Pull Requests

Der Workflow `.github/workflows/frontend-tests.yml` läuft bei jedem geöffneten,
aktualisierten oder erneut geöffneten Pull Request und bei Pushes auf `master`.
Zusätzlich lässt er sich
unter GitHub Actions manuell starten, sobald er auf dem Standardbranch liegt.

Er installiert die Abhängigkeiten mit `npm ci` unter Node.js 24 und prüft Lint,
Unit-Tests, Storybook-Tests in Chromium sowie die Builds von Erweiterung und
Storybook. Chromium und seine Linux-Systemabhängigkeiten werden auf dem Runner
installiert; ein laufender Storybook-Server oder Backend ist nicht erforderlich.
Neuere Änderungen am selben PR brechen einen noch laufenden älteren Durchlauf ab.
Die Ergebnisse erscheinen im PR als Check `Unit and Storybook tests`.
