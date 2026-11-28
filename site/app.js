import { revealDate } from "./core/london.js";
import { createRefreshState } from "./core/refresh.js";
import { viewModel } from "./core/view.js";

// A missing or blocked storage simply disables remembering the position.
let storage = null;
try { storage = window.localStorage; } catch {}

const $ = (id) => document.getElementById(id);
const dateText = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
// D-012: weekday, day, month and year joined by single spaces.
const formatDate = (date) => {
  const parts = Object.fromEntries(dateText.formatToParts(new Date(`${date}T00:00:00Z`)).map((p) => [p.type, p.value]));
  return [parts.weekday, parts.day, parts.month, parts.year].join(" ");
};

let published = null;
// One refresh state per displayed day (D-013): kept in memory, so stepping works even when storage fails.
let refreshState = null;
let images = [];
let imagePosition = 0;

function showImage(list) {
  images = list;
  imagePosition = 0;
  $("cover").src = images[0];
}

$("cover").addEventListener("error", () => {
  if (imagePosition < images.length - 1) {
    imagePosition += 1;
    $("cover").src = images[imagePosition];
  }
});

function render() {
  const now = new Date();
  if (published === null) {
    $("status").textContent = "Could not load today's album.";
    $("refresh").disabled = true;
    return;
  }
  const v0 = viewModel(published, now, 0);
  if (v0.empty) {
    $("status").textContent = "No albums yet.";
    $("refresh").disabled = true;
    return;
  }
  const day = published.days.find((d) => d.date === v0.date);
  // One state per displayed date: a re-fetch of the same date keeps the position (D-013).
  if (refreshState === null || refreshState.date !== v0.date) refreshState = { date: v0.date, state: createRefreshState(storage, v0.date, day) };
  const v = viewModel(published, now, refreshState.state.current());
  if (v.empty) {
    $("status").textContent = "Could not load today's album.";
    $("refresh").disabled = true;
    return;
  }

  $("title").textContent = v.album.title;
  $("artist").textContent = v.album.artists.join(", ");
  $("cover").alt = `Cover of ${v.album.title} by ${v.album.artists.join(", ")}`;
  $("year").textContent = v.album.year === null ? "" : String(v.album.year);
  $("label").textContent = v.label === "today" ? `Today's album, ${formatDate(v.date)}`
    : v.label === "yesterday" ? "Yesterday's album (today's arrives at 07:30)"
    : "The latest album I have (the daily update is late)";
  const shown = images.length > 0 && $("cover").dataset.album === `${v.date}:${v.index}`;
  if (!shown) {
    showImage(v.images);
    $("cover").dataset.album = `${v.date}:${v.index}`;
  }

  $("refresh").disabled = !v.canRefresh;
  $("refresh").onclick = () => {
    if (refreshState.state.advance() !== null) render();
  };

  if (v.lateDays > 0) $("status").textContent = `The daily update is ${v.lateDays} day(s) late.`;
  else if (v.collectionAgeDays >= 3) $("status").textContent = `Albums last read from Discogs ${v.collectionAgeDays} days ago.`;
  else $("status").textContent = v.canRefresh ? "" : "No more alternatives today";
}

async function load() {
  let failed = false;
  try {
    const response = await fetch("data/today.json", { cache: "no-store" });
    if (!response.ok) throw new Error("bad status");
    const data = await response.json();
    if (!Array.isArray(data?.days)) throw new Error("bad body");
    published = data;
  } catch {
    failed = true;
  }
  try {
    render();
  } catch {
    failed = true;
  }
  // A failed re-fetch keeps whatever was already on screen, but says so.
  if (failed) $("status").textContent = "Could not load today's album.";
  return !failed;
}

let lastReveal = revealDate(new Date());
setInterval(() => {
  const current = revealDate(new Date());
  if (current !== lastReveal) {
    // Remembered only after a successful load, so a failed re-fetch is tried again on the next tick.
    load().then((ok) => { if (ok) lastReveal = current; });
  }
}, 60000);

load();
