import { waLink } from './utils';

/** Split "Di Di Steel Welding & Fabrication Nig. Ltd." into a bold main line and a smaller second line. */
export function brandParts(name: string): { main: string; sub: string } {
  const i = name.search(/\sWelding\b/i);
  if (i > 0) return { main: name.slice(0, i).trim(), sub: name.slice(i).trim() };
  const words = name.split(' ');
  if (words.length > 3) return { main: words.slice(0, 3).join(' '), sub: words.slice(3).join(' ') };
  return { main: name, sub: '' };
}

export function waMessage(template: string, product?: string) {
  return template.replace(/\{product\}/g, product || 'products and services');
}
export function waUrl(number: string, template: string, product?: string) {
  return waLink(number, waMessage(template, product));
}
export function resolveHref(href: string, whatsapp: string) {
  return href.replace('{whatsapp}', whatsapp);
}
export const isExternal = (h: string) => /^https?:\/\//i.test(h);
export const paragraphs = (t: string) => t.split(/\n{2,}|\r\n\r\n/).map((s) => s.trim()).filter(Boolean);

export function mapEmbedSrc(loc: { address: string; city: string; state: string; country: string }) {
  const q = [loc.address, loc.city, loc.state, loc.country].filter(Boolean).join(', ');
  return `https://www.google.com/maps?q=${encodeURIComponent(q)}&output=embed`;
}
export function mapLink(loc: { address: string; city: string; state: string; country: string; mapsLink: string }) {
  if (loc.mapsLink) return loc.mapsLink;
  const q = [loc.address, loc.city, loc.state, loc.country].filter(Boolean).join(', ');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}
