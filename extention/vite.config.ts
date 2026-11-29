/// <reference types="vitest/config" />
import { defineConfig, loadEnv } from "vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import { fileURLToPath } from "node:url";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const base = env.VITE_BASE_PATH || "/";
  if (!base.startsWith("/") || !base.endsWith("/"))
    throw new Error("VITE_BASE_PATH muss mit / beginnen und enden.");
  return {
    base,
    plugins: [
      react(),
      babel({ presets: [reactCompilerPreset()] }),
      {
        name: "extension-manifest",
        generateBundle() {
          this.emitFile({ type: "asset", fileName: ".nojekyll", source: "" });
        },
        // public-Dateien werden von Vite erst nach generateBundle kopiert.
        async writeBundle(options) {
          const { readFile, writeFile } = await import("node:fs/promises");
          const { join } = await import("node:path");
          const file = join(options.dir!, "manifest.json");
          let source: string;
          try {
            source = await readFile(file, "utf8");
          } catch (error) {
            if ((error as NodeJS.ErrnoException).code === "ENOENT") return;
            throw error;
          }
          const manifest = JSON.parse(source);
          const { version } = JSON.parse(
            await readFile(new URL("./package.json", import.meta.url), "utf8"),
          );
          if (manifest.version !== version)
            throw new Error(
              "Paket- und Manifestversion müssen übereinstimmen. Bitte npm run version ausführen.",
            );
          manifest.icon = `${base}logo.svg`;
          manifest.background_url = `${base}dice-background.html`;
          manifest.action.icon = `${base}icon.svg`;
          manifest.action.popover = `${base}index.html`;
          await writeFile(file, JSON.stringify(manifest, null, 2));
        },
      },
    ],
    build: {
      rolldownOptions: {
        input: {
          monsterInfo: fileURLToPath(
            new URL("./monster-info.html", import.meta.url),
          ),
          editor: fileURLToPath(new URL("./editor/index.html", import.meta.url)),
          main: fileURLToPath(new URL("./index.html", import.meta.url)),
          creation: fileURLToPath(
            new URL("./charater-create.html", import.meta.url),
          ),
          diceOverlay: fileURLToPath(new URL("./dice-overlay.html", import.meta.url)),
          diceBackground: fileURLToPath(new URL("./dice-background.html", import.meta.url)),
        },
      },
    },
    server: { cors: { origin: "https://www.owlbear.rodeo" } },
    test: { environment: "node", include: ["src/**/*.{test,spec}.{ts,tsx}"] },
  };
});
