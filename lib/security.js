import { createHash, timingSafeEqual } from 'node:crypto';

export function escapeHtml(value) {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(value ?? '').replace(/[&<>"']/g, (character) => entities[character]);
}

export function hasAdminAccess(header, siteCode) {
  if (typeof header !== 'string' || !header.startsWith('Basic ')) return false;
  const credentials = Buffer.from(header.slice(6), 'base64').toString('utf8');
  const separator = credentials.indexOf(':');
  if (separator < 0 || credentials.slice(0, separator) !== 'admin') return false;
  const digest = (value) => createHash('sha256').update(value).digest();
  return timingSafeEqual(digest(credentials.slice(separator + 1)), digest(siteCode));
}
