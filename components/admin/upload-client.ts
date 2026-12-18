'use client';

export type MediaItem = {
  id: number; url: string; kind: string; filename: string; alt: string; size: number;
  width: number | null; height: number | null; showInGallery: boolean; featured: boolean; createdAt: string; storageKey?: string | null;
};

const MAX_DIM = 2000;

async function prepareImage(file: File): Promise<{ blob: Blob; type: string; name: string; width: number | null; height: number | null }> {
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' } as ImageBitmapOptions);
    const scale = Math.min(1, MAX_DIM / Math.max(bmp.width, bmp.height));
    const w = Math.round(bmp.width * scale), h = Math.round(bmp.height * scale);
    // Small files that need no resizing are uploaded untouched.
    if (scale === 1 && file.size < 400 * 1024 && /^image\/(jpeg|png|webp)$/.test(file.type)) { bmp.close(); return { blob: file, type: file.type, name: file.name, width: w, height: h }; }
    const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d')!; ctx.drawImage(bmp, 0, 0, w, h); bmp.close();
    const blob: Blob | null = await new Promise((r) => canvas.toBlob(r, 'image/webp', 0.82));
    if (blob && blob.type === 'image/webp' && (blob.size < file.size || scale < 1)) {
      return { blob, type: 'image/webp', name: file.name.replace(/\.[^.]+$/, '') + '.webp', width: w, height: h };
    }
    return { blob: file, type: file.type, name: file.name, width: w, height: h };
  } catch {
    return { blob: file, type: file.type, name: file.name, width: null, height: null };
  }
}

function send(url: string, method: 'PUT' | 'POST', body: Blob | FormData, headers: Record<string, string>, onProgress?: (pct: number) => void): Promise<string> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, url);
    for (const [k, v] of Object.entries(headers)) xhr.setRequestHeader(k, v);
    xhr.upload.onprogress = (e) => { if (e.lengthComputable && onProgress) onProgress(Math.round((e.loaded / e.total) * 100)); };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) return resolve(xhr.responseText);
      let msg = `Upload failed (${xhr.status}).`;
      try { msg = JSON.parse(xhr.responseText)?.error?.message || msg; } catch {}
      reject(new Error(msg));
    };
    xhr.onerror = () => reject(new Error('Network error during upload. Check your connection and try again.'));
    xhr.send(body);
  });
}

export async function uploadFile(file: File, onProgress?: (pct: number) => void): Promise<MediaItem> {
  const isImage = file.type.startsWith('image/');
  const prep = isImage ? await prepareImage(file) : { blob: file as Blob, type: file.type, name: file.name, width: null, height: null };
  const pres = await fetch('/api/admin/media/presign', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ filename: prep.name, contentType: prep.type, size: prep.blob.size }),
  });
  const pj = await pres.json().catch(() => ({}));
  if (!pres.ok) throw new Error(pj.error || 'Could not start upload');

  let registerBody: Record<string, unknown>;
  if (pj.mode === 'cloudinary') {
    const fd = new FormData();
    for (const [k, v] of Object.entries(pj.fields as Record<string, string>)) fd.append(k, v);
    fd.append('file', prep.blob, prep.name);
    const res = JSON.parse(await send(pj.uploadUrl, 'POST', fd, {}, onProgress));
    registerBody = {
      mode: 'cloudinary', publicId: res.public_id, version: res.version, signature: res.signature, resourceType: res.resource_type,
      secureUrl: res.secure_url, bytes: res.bytes, width: res.width ?? null, height: res.height ?? null, format: res.format || '', filename: prep.name,
    };
  } else {
    await send(pj.uploadUrl, 'PUT', prep.blob, pj.headers, onProgress);
    registerBody = { mode: 'local', key: pj.key, filename: prep.name, contentType: prep.type, size: prep.blob.size, width: prep.width, height: prep.height };
  }
  const reg = await fetch('/api/admin/media', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(registerBody) });
  const rj = await reg.json().catch(() => ({}));
  if (!reg.ok) throw new Error(rj.error || 'Could not save upload');
  return rj.item as MediaItem;
}

/** Upload many files with limited concurrency. */
export async function uploadMany(
  files: File[], onUpdate: (i: number, s: { pct?: number; done?: MediaItem; error?: string }) => void, concurrency = 3,
) {
  let next = 0;
  const worker = async () => {
    while (next < files.length) {
      const i = next++;
      try { const item = await uploadFile(files[i], (pct) => onUpdate(i, { pct })); onUpdate(i, { pct: 100, done: item }); }
      catch (e) { onUpdate(i, { error: e instanceof Error ? e.message : 'Upload failed' }); }
    }
  };
  await Promise.all(Array.from({ length: Math.min(concurrency, files.length) }, worker));
}

export const fmtSize = (n: number) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
