// Interface D-005. Pure.
import { escapeHtml } from "./escape.js";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
/** @param {{releaseId: number, title: string, artists: string[], coverImage: string|null}} album @param {string|null} mbid @returns {string[]} CAA front-500, then Discogs cover image, then the placeholder data URI */
export function imageCandidates(album, mbid) {
  const candidates = [];
  if (typeof mbid === "string" && UUID.test(mbid)) candidates.push(`https://coverartarchive.org/release/${mbid}/front-500`);
  if (album.coverImage) candidates.push(album.coverImage);
  candidates.push(placeholderDataUri(album));
  return candidates;
}
/** An SVG placeholder showing title and artist, as a data: URI; text is XML-escaped. @returns {string} */
export function placeholderDataUri(album) {
  const title = escapeHtml(album.title);
  const artist = escapeHtml(album.artists[0] ?? "");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="500" height="500" viewBox="0 0 500 500">`
    + `<rect width="500" height="500" fill="#222"/>`
    + `<text x="250" y="230" fill="#fff" font-family="sans-serif" font-size="28" text-anchor="middle">${title}</text>`
    + `<text x="250" y="280" fill="#bbb" font-family="sans-serif" font-size="22" text-anchor="middle">${artist}</text>`
    + `</svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}
