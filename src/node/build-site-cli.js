import path from "node:path";
import { buildSite } from "./build-site.js";

try {
  const files = await buildSite({ root: process.cwd(), outDir: path.join(process.cwd(), "_site") });
  for (const f of files) console.log(f);
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
