import { copyFile, mkdir, readFile, rm } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

import { APP_ID } from './versioning.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const target = resolve(root, "www");
// Intentionally include runtime web files only. No repository metadata, keys,
// build scripts, test fixtures or dependencies can enter the app's web root.
const assets = [
  "index.html",
  "style.css",
  "app.mjs",
  "backup.mjs",
  "text-export.mjs",
  "core.mjs",
  "dates.mjs",
  "reminders.mjs",
  "i18n.mjs",
  "manifest.webmanifest",
  "icon-192.png",
  "icon-512.png",
  "maskable-512.png",
  "apple-touch-icon.png",
];
const config = JSON.parse(await readFile(resolve(root, "capacitor.config.json"), "utf8"));
if (config.appId !== APP_ID) throw new Error("The installed application ID cannot change.");
if (config.webDir !== "www" || config.server?.url || config.server?.allowNavigation?.length) {
  throw new Error("Android must use bundled local content, not a remote WebView.");
}
await rm(target, { recursive: true, force: true });
await mkdir(target);
for (const asset of assets) {
  await copyFile(resolve(root, asset), resolve(target, asset));
}
console.log(`Staged ${assets.length} offline runtime assets in www/.`);
