// Usage: npm run import-chat -- <path> [--date-order dmy|mdy] [--add <releaseId:YYYY-MM-DD>]...
// Prints counts and the review file path only; message text goes to private/import-review.txt (git-ignored).
import fs from "node:fs";
import path from "node:path";
import { importChat } from "./import-chat.js";

function parseArgs(argv) {
  const opts = { exportPath: null, dateOrder: "auto", additions: [] };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--date-order") {
      opts.dateOrder = argv[++i];
      if (opts.dateOrder !== "dmy" && opts.dateOrder !== "mdy") throw new Error("--date-order must be dmy or mdy");
    } else if (argv[i] === "--add") {
      if (argv[i + 1] === undefined) throw new Error("--add needs releaseId:YYYY-MM-DD");
      opts.additions.push(argv[++i]);
    } else if (argv[i].startsWith("--")) {
      throw new Error(`unknown option ${argv[i]}`);
    } else if (opts.exportPath === null) {
      opts.exportPath = argv[i];
    } else {
      throw new Error("only one export path is allowed");
    }
  }
  if (opts.exportPath === null) throw new Error("usage: import-chat <path> [--date-order dmy|mdy] [--add id:date]...");
  return opts;
}

try {
  const opts = parseArgs(process.argv.slice(2));
  const repoRoot = process.cwd();
  const result = await importChat({ ...opts, repoRoot, dataDir: path.join(repoRoot, "data"), now: new Date(), log: console.log });
  fs.mkdirSync(path.join(repoRoot, "private"), { recursive: true });
  fs.writeFileSync(path.join(repoRoot, "private", "import-review.txt"), result.reviewLines.join("\n") + (result.reviewLines.length ? "\n" : ""), { mode: 0o600 });
  console.log("review file: private/import-review.txt");
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
