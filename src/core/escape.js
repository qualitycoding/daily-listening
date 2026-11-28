// Pure. Shared by images.js and view.js (re-exported from view.js, D-013).
/** Escape text for HTML. @param {string} s @returns {string} */
export function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}
