// FROZEN — DO NOT MODIFY
// T-009 Static site and Pages build. Enforces SC-2, SC-5, SC-6, D-008, D-010, D-013; security (XSS, CSP).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, mkdtempSync, mkdirSync, writeFileSync, cpSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildSite } from "../src/node/build-site.js";

const root = new URL("../", import.meta.url);
const read = (p) => readFileSync(new URL(p, root), "utf8");
const has = (p) => existsSync(new URL(p, root));

test("T-009a index.html: module script, refresh button, image, attribution, CSP (D-008, D-013)", () => {
  assert.ok(has("site/index.html"), "site/index.html missing");
  const h = read("site/index.html");
  assert.match(h, /<html lang="en-GB">/);
  assert.match(h, /<script type="module" src="app\.js"><\/script>/);
  assert.match(h, /<button[^>]*id="refresh"/);
  assert.match(h, /<img[^>]*id="cover"/);
  assert.match(h, /Data provided by <a href="https:\/\/www\.discogs\.com\/"[^>]*>Discogs<\/a>/);
  const csp = h.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/);
  assert.ok(csp, "CSP meta present");
  for (const part of ["default-src 'self'", "img-src 'self' data: https://coverartarchive.org https://*.archive.org https://i.discogs.com", "script-src 'self'", "object-src 'none'"]) assert.ok(csp[1].includes(part), `CSP has ${part}`);
});

test("T-009b app.js imports only the shared core and never uses innerHTML (XSS)", () => {
  assert.ok(has("site/app.js"), "site/app.js missing");
  const a = read("site/app.js");
  const imports = [...a.matchAll(/import\s[^'"]*['"]([^'"]+)['"]/g)].map((m) => m[1]);
  assert.ok(imports.length >= 3);
  for (const i of imports) assert.match(i, /^\.\/core\/[a-z]+\.js$/);
  assert.ok(!a.includes("innerHTML") && !a.includes("outerHTML") && !a.includes("insertAdjacentHTML") && !a.includes("document.write"));
  assert.match(a, /onerror|addEventListener\(\s*["']error["']/, "image error fallback wired");
  assert.match(a, /data\/today\.json/);
  assert.match(a, /lateDays/, "lateness is shown (R-015)");
  assert.match(a, /collectionAgeDays/, "collection age is shown (R-027)");
});

test("T-009c buildSite copies exactly the site files, the core modules and today.json (D-010)", async () => {
  const tmp = mkdtempSync(join(tmpdir(), "dl-site-"));
  for (const d of ["site", "src/core", "site/data"]) mkdirSync(join(tmp, d), { recursive: true });
  for (const f of ["index.html", "app.js", "style.css"]) writeFileSync(join(tmp, "site", f), f);
  for (const f of ["prng.js", "london.js", "pick.js", "refresh.js", "images.js", "view.js"]) writeFileSync(join(tmp, "src/core", f), f);
  writeFileSync(join(tmp, "site/data/today.json"), "{}");
  mkdirSync(join(tmp, "data"), { recursive: true });
  writeFileSync(join(tmp, "data/collection.json"), "{}");
  const out = join(tmp, "_site");
  const files = await buildSite({ root: tmp, outDir: out });
  assert.deepEqual(files.sort(), ["app.js", "core/images.js", "core/london.js", "core/pick.js", "core/prng.js", "core/refresh.js", "core/view.js", "data/today.json", "index.html", "style.css"]);
  assert.equal(readFileSync(join(out, "core/view.js"), "utf8"), "view.js");
});

test("T-009d buildSite fails loudly when today.json is missing or a required file is absent (Rule 14)", async () => {
  const tmp = mkdtempSync(join(tmpdir(), "dl-site-"));
  mkdirSync(join(tmp, "site"), { recursive: true });
  mkdirSync(join(tmp, "src/core"), { recursive: true });
  writeFileSync(join(tmp, "site/index.html"), "x");
  await assert.rejects(buildSite({ root: tmp, outDir: join(tmp, "_site") }), /today\.json|missing/i);
});
