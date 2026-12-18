import { createHash, randomBytes } from 'crypto';

/**
 * Media storage on Cloudinary.
 * - Browser uploads go straight to Cloudinary using a short-lived signature made here (the API secret never leaves the server).
 * - When Cloudinary is not configured (local development only) files are written to ./public/uploads instead.
 */
export const ALLOWED_TYPES: Record<string, { ext: string; kind: 'image' | 'video'; max: number }> = {
  'image/jpeg': { ext: 'jpg', kind: 'image', max: 10 * 1024 * 1024 },
  'image/png': { ext: 'png', kind: 'image', max: 10 * 1024 * 1024 },
  'image/webp': { ext: 'webp', kind: 'image', max: 10 * 1024 * 1024 },
  'image/avif': { ext: 'avif', kind: 'image', max: 10 * 1024 * 1024 },
  'video/mp4': { ext: 'mp4', kind: 'video', max: 100 * 1024 * 1024 },
  'video/webm': { ext: 'webm', kind: 'video', max: 100 * 1024 * 1024 },
  'video/quicktime': { ext: 'mov', kind: 'video', max: 100 * 1024 * 1024 },
};

export const cloudName = () => process.env.CLOUDINARY_CLOUD_NAME || '';
export const folder = () => (process.env.CLOUDINARY_FOLDER || 'didisteel').replace(/^\/|\/$/g, '');
export function isCloudinaryConfigured() {
  return !!(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);
}

/** Cloudinary signature: SHA-1 of the sorted "k=v&k=v" string followed by the API secret. */
export function sign(params: Record<string, string | number>): string {
  const base = Object.keys(params).filter((k) => params[k] !== '' && params[k] !== undefined).sort().map((k) => `${k}=${params[k]}`).join('&');
  return createHash('sha1').update(base + process.env.CLOUDINARY_API_SECRET).digest('hex');
}

export function presignCloudinary(kind: 'image' | 'video') {
  const timestamp = Math.floor(Date.now() / 1000);
  // We choose the public_id ourselves (folder/random) so it works in both Cloudinary "fixed" and "dynamic" folder modes.
  const public_id = `${folder()}/${randomBytes(6).toString('hex')}`;
  const signature = sign({ public_id, timestamp });
  return {
    mode: 'cloudinary' as const,
    uploadUrl: `https://api.cloudinary.com/v1_1/${cloudName()}/${kind}/upload`,
    fields: { api_key: process.env.CLOUDINARY_API_KEY!, timestamp: String(timestamp), public_id, signature },
  };
}

/** Verify the signature Cloudinary returns with an upload so the browser cannot register arbitrary files. */
export function verifyUploadResult(publicId: string, version: number | string, signature: string) {
  const expected = createHash('sha1').update(`public_id=${publicId}&version=${version}${process.env.CLOUDINARY_API_SECRET}`).digest('hex');
  return expected === signature;
}

export function makeLocalKey(filename: string, contentType: string) {
  const t = ALLOWED_TYPES[contentType];
  const base = filename.replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50);
  const d = new Date();
  return `uploads/${d.getUTCFullYear()}/${String(d.getUTCMonth() + 1).padStart(2, '0')}/${randomBytes(5).toString('hex')}-${base}.${t.ext}`;
}

export async function deleteStored(key: string, kind: string) {
  if (isCloudinaryConfigured() && !key.startsWith('uploads/')) {
    const timestamp = Math.floor(Date.now() / 1000);
    const body = new URLSearchParams({ public_id: key, timestamp: String(timestamp), api_key: process.env.CLOUDINARY_API_KEY!, signature: sign({ public_id: key, timestamp }), invalidate: 'true' });
    try { await fetch(`https://api.cloudinary.com/v1_1/${cloudName()}/${kind === 'video' ? 'video' : 'image'}/destroy`, { method: 'POST', body }); } catch {}
    return;
  }
  const fs = await import('fs/promises'); const path = await import('path');
  try { await fs.unlink(path.join(process.cwd(), 'public', key)); } catch {}
}
