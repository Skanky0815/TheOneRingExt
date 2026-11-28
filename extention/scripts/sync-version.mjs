import { readFile, writeFile } from "node:fs/promises";
const root = new URL("../", import.meta.url);
const { version } = JSON.parse(
  await readFile(new URL("package.json", root), "utf8"),
);
const path = new URL("public/manifest.json", root);
const manifest = JSON.parse(await readFile(path, "utf8"));
manifest.version = version;
await writeFile(path, JSON.stringify(manifest, null, 2) + "\n");
