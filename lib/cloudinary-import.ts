import { db, schema } from '@/db';
import dns from 'node:dns';
import net from 'node:net';
import { cloudName } from './storage';

// Windows / some ISPs: IPv6 or slow first-connect attempts make Node's fetch fail with a bare "fetch failed".
try { dns.setDefaultResultOrder('ipv4first'); (net as any).setDefaultAutoSelectFamilyAttemptTimeout?.(2000); } catch {}

function explain(e: any, host: string): string {
  const c = e?.cause?.errors?.[0] ?? e?.cause ?? e;
  const code = c?.code || '';
  const hints: Record<string, string> = {
    ENOTFOUND: 'DNS lookup failed. Check your internet/DNS (try switching to 8.8.8.8) or that a VPN/firewall is not blocking it.',
    EAI_AGAIN: 'DNS lookup failed. Check your internet connection.',
    ETIMEDOUT: 'Connection timed out. A firewall, VPN, antivirus or weak network is blocking ' + host + '.',
    ECONNREFUSED: 'Connection refused. A firewall or proxy is blocking ' + host + '.',
    ECONNRESET: 'Connection was reset. Try again, or disable VPN/antivirus web shield for a moment.',
    UND_ERR_CONNECT_TIMEOUT: 'Connection timed out. A firewall, VPN, antivirus or weak network is blocking ' + host + '.',
    UNABLE_TO_GET_ISSUER_CERT_LOCALLY: 'SSL certificate not trusted (antivirus HTTPS scanning or corporate proxy).',
    SELF_SIGNED_CERT_IN_CHAIN: 'SSL certificate not trusted (antivirus HTTPS scanning or corporate proxy).',
    CERT_HAS_EXPIRED: 'SSL certificate error. Check your computer date/time.',
  };
  return `Could not reach ${host} [${code || 'no code'}] ${c?.message || ''}. ${hints[code] || ''}`.trim();
}

async function cldFetch(url: string, init: RequestInit): Promise<Response> {
  const host = new URL(url).host; let last: any;
  for (let i = 0; i < 3; i++) {
    try { return await fetch(url, { ...init, signal: AbortSignal.timeout(30000) }); }
    catch (e) { last = e; await new Promise((r) => setTimeout(r, 1000 * (i + 1))); }
  }
  throw new Error(explain(last, host));
}

type CldResource = { public_id: string; format: string; version: number; resource_type: string; bytes: number; width?: number; height?: number; created_at: string; secure_url: string; asset_folder?: string };

async function listResources(type: 'image' | 'video', prefix: string): Promise<CldResource[]> {
  const auth = 'Basic ' + Buffer.from(`${process.env.CLOUDINARY_API_KEY}:${process.env.CLOUDINARY_API_SECRET}`).toString('base64');
  const out: CldResource[] = []; let cursor = '';
  for (let page = 0; page < 40; page++) {
    const qs = new URLSearchParams({ max_results: '500', type: 'upload' });
    if (prefix) qs.set('prefix', prefix);
    if (cursor) qs.set('next_cursor', cursor);
    const r = await cldFetch(`https://api.cloudinary.com/v1_1/${cloudName()}/resources/${type}?${qs}`, { headers: { Authorization: auth } });
    if (!r.ok) {
      const t = await r.text().catch(() => '');
      throw new Error(r.status === 401 ? 'Cloudinary rejected the API key/secret. Check CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET.' : `Cloudinary error ${r.status}: ${t.slice(0, 160)}`);
    }
    const j = await r.json(); out.push(...(j.resources as CldResource[]));
    if (!j.next_cursor) break; cursor = j.next_cursor;
  }
  return out;
}

/** Pulls every image/video already in the Cloudinary account into the website's media library (skips ones already imported). */
export async function importFromCloudinary(prefix = ''): Promise<{ found: number; added: number; skipped: number }> {
  const all = [...(await listResources('image', prefix)), ...(await listResources('video', prefix))]
    .filter((r) => !r.public_id.startsWith('samples/') && !r.public_id.startsWith('cld-sample') && r.public_id !== 'sample' && !r.public_id.startsWith('docs/'));
  const existing = new Set((await db.select({ k: schema.media.storageKey }).from(schema.media)).map((r) => r.k).filter(Boolean));
  const fresh = all.filter((r) => !existing.has(r.public_id));
  const rows = fresh.map((r) => {
    const name = r.public_id.split('/').pop() || r.public_id;
    return {
      storageKey: r.public_id, url: r.secure_url, kind: r.resource_type === 'video' ? 'video' : 'image',
      filename: `${name}.${r.format}`, mimeType: `${r.resource_type}/${r.format}`, size: r.bytes, width: r.width ?? null, height: r.height ?? null,
      alt: name.replace(/_[a-z0-9]{6}$/i, '').replace(/[-_]+/g, ' ').trim().slice(0, 150), showInGallery: true, createdAt: new Date(r.created_at),
    };
  });
  for (let i = 0; i < rows.length; i += 100) await db.insert(schema.media).values(rows.slice(i, i + 100)).onConflictDoNothing();
  return { found: all.length, added: rows.length, skipped: all.length - rows.length };
}
