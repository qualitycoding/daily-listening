// Interface D-010. Copies site/, src/core/ and the published data into an output directory for Pages.
import fs from "node:fs";
import path from "node:path";

const REQUIRED = ["site/index.html", "site/app.js", "site/style.css", "site/data/today.json"];

/** @param {{root: string, outDir: string}} opts @returns {Promise<string[]>} files written, relative to outDir */
export async function buildSite(opts) {
  const { root, outDir } = opts;
  if (path.basename(outDir) !== "_site") throw new Error("output directory must be named _site");
  for (const rel of REQUIRED) if (!fs.existsSync(path.join(root, rel))) throw new Error(`missing ${rel}`);
  try {
    JSON.parse(fs.readFileSync(path.join(root, "site/data/today.json"), "utf8"));
  } catch {
    throw new Error("site/data/today.json is not valid JSON");
  }
  const coreDir = path.join(root, "src/core");
  const core = fs.existsSync(coreDir) ? fs.readdirSync(coreDir).filter((f) => f.endsWith(".js")).sort() : [];

  fs.rmSync(outDir, { recursive: true, force: true });
  const copies = [
    ["site/index.html", "index.html"],
    ["site/app.js", "app.js"],
    ["site/style.css", "style.css"],
    ...core.map((f) => [`src/core/${f}`, `core/${f}`]),
    ["site/data/today.json", "data/today.json"],
  ];
  for (const [from, to] of copies) {
    fs.mkdirSync(path.dirname(path.join(outDir, to)), { recursive: true });
    fs.copyFileSync(path.join(root, from), path.join(outDir, to));
  }
  return copies.map(([, to]) => to);
}
