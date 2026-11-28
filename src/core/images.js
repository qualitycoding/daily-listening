// Interface D-005. Pure.
/** @param {{releaseId: number, title: string, artists: string[], coverImage: string|null}} album @param {string|null} mbid @returns {string[]} CAA front-500, then Discogs cover image, then the placeholder data URI */
export function imageCandidates(album, mbid) { throw new Error("not implemented"); }
/** An SVG placeholder showing title and artist, as a data: URI; text is XML-escaped. @returns {string} */
export function placeholderDataUri(album) { throw new Error("not implemented"); }
