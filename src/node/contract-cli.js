// Live contract check (S-003, S-010). Prints key names, counts, release ids and statuses only; never the token or item values.
import { discogsGetJson, fetchCollection } from "./discogs.js";
import { findMbid } from "./musicbrainz.js";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const username = process.env.DISCOGS_USERNAME ?? "";
const token = process.env.DISCOGS_TOKEN ?? "";
if (!username) { console.log("missing DISCOGS_USERNAME"); process.exit(2); }
if (!token) { console.log("missing DISCOGS_TOKEN"); process.exit(2); }

const keys = (o) => Object.keys(o ?? {}).sort().join(", ");
try {
  const state = { lastStart: null };
  const first = await discogsGetJson({
    path: `/users/${encodeURIComponent(username)}/collection/folders/0/releases?page=1&per_page=5`,
    token, fetchImpl: fetch, sleep, state,
  });
  const release = first?.releases?.[0];
  console.log(`item fields: ${keys(release)}`);
  console.log(`basic_information fields: ${keys(release?.basic_information)}`);

  const identity = await discogsGetJson({ path: "/oauth/identity", token, fetchImpl: fetch, sleep, state });
  const matches = typeof identity?.username === "string" && identity.username.toLowerCase() === username.toLowerCase();
  console.log(`identity matches: ${matches ? "yes" : "no"}`);
  if (!matches) process.exit(1);

  const albums = await fetchCollection({ username, token, fetchImpl: fetch, sleep, state });
  console.log(`albums: ${albums.length}`);
  if (albums.length === 0) process.exit(1);

  for (const [i, album] of albums.slice(0, 3).entries()) {
    if (i > 0) await sleep(1100);
    try {
      const mbid = await findMbid({ discogsReleaseId: album.releaseId, fetchImpl: fetch, sleep });
      console.log(`mbid ${album.releaseId}: ${mbid ? "found" : "none"}`);
    } catch (e) {
      console.log(`mbid ${album.releaseId}: error ${e.message}`);
    }
  }

  const covered = albums.find((a) => a.coverImage);
  if (!covered) {
    console.log("cover HEAD status: no cover images");
  } else {
    try {
      const head = await fetch(covered.coverImage, { method: "HEAD", redirect: "manual", signal: AbortSignal.timeout(30000) });
      console.log(`cover HEAD status: ${head.status}`);
    } catch (e) {
      console.log(`cover HEAD status: error ${e.message}`);
    }
  }
} catch (e) {
  console.log(`contract check failed: ${e.message}`);
  process.exit(1);
}
