import { runDaily } from "./daily.js";

const result = await runDaily({
  dataDir: "data",
  siteDataDir: "site/data",
  now: new Date(),
  username: process.env.DISCOGS_USERNAME,
  token: process.env.DISCOGS_TOKEN,
  fetchImpl: fetch,
  sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  log: console.log,
});
process.exit(result.exitCode);
