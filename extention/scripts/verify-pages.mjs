import assert from "node:assert/strict";
import { readFile, access, readdir } from "node:fs/promises";
import { resolve, join } from "node:path";

const base = process.env.VITE_BASE_PATH || "/TheOneRingExt/";
assert(base.startsWith("/") && base.endsWith("/"), "Ungültiger Basispfad");
const dist = resolve("dist");
const files = await readdir(dist, { recursive: true });
assert(
  !files.some((file) => /\.(?:ttf|otf|woff2?)$/i.test(file)),
  "Das öffentliche Pages-Artefakt darf keine Schriftdateien enthalten",
);
const manifest = JSON.parse(
  await readFile(join(dist, "manifest.json"), "utf8"),
);
const pkg = JSON.parse(await readFile("package.json", "utf8"));
assert.equal(manifest.version, pkg.version, "Manifestversion");
assert.equal(
  manifest.icon,
  `${base}logo.svg`,
  "Logo der Erweiterungsübersicht",
);
assert.equal(manifest.background_url, `${base}dice-background.html`);
assert(
  typeof manifest.description === "string" &&
    manifest.description.trim().length > 0 &&
    manifest.description.length <= 128,
  "Manifestbeschreibung muss 1–128 Zeichen enthalten",
);
assert.equal(manifest.action.icon, `${base}icon.svg`);
assert.equal(manifest.action.popover, `${base}index.html`);
await access(join(dist, ".nojekyll"));
await access(join(dist, "icon.svg"));
await access(join(dist, "logo.svg"));
await access(join(dist, "token.svg"));
await access(join(dist, "token.png"));
for (const page of [
  "index.html",
  "editor/index.html",
  "charater-create.html",
  "dice-overlay.html",
  "dice-background.html",
]) {
  const html = await readFile(join(dist, page), "utf8");
  const references = [...html.matchAll(/(?:src|href)="(\/[^"]+)"/g)];
  assert(references.length > 0, `${page}: Keine lokalen Assets gefunden`);
  for (const [, url] of references) {
    assert(url.startsWith(base), `${page}: Falscher Assetpfad ${url}`);
    await access(join(dist, url.slice(base.length)));
  }
}
console.log(
  `Pages-Artefakt geprüft: Version ${pkg.version}, Basispfad ${base}, alle fünf HTML-Einstiegspunkte.`,
);
