/**
 * Cloudinary delivery helpers. Non-Cloudinary URLs (local files, placeholders) are returned unchanged.
 * f_auto,q_auto serves WebP/AVIF at the right quality, and w_ resizes on Cloudinary's CDN, so visitors on
 * mobile data download small files.
 */
const isCld = (u: string) => u.includes('res.cloudinary.com') && u.includes('/upload/');

export function optimize(url: string | null | undefined, width = 900): string {
  if (!url) return '';
  if (!isCld(url)) return url;
  if (/\/upload\/[^/]*(f_auto|q_auto|w_\d+)/.test(url)) return url;
  return url.replace('/upload/', `/upload/f_auto,q_auto,w_${width},c_limit/`);
}

/** Poster frame for a Cloudinary video; undefined for non-Cloudinary videos. */
export function videoPoster(url: string, width = 700): string | undefined {
  if (!isCld(url) || !url.includes('/video/upload/')) return undefined;
  return url.replace('/video/upload/', `/video/upload/so_1,f_jpg,q_auto,w_${width},c_limit/`).replace(/\.[a-z0-9]+(\?.*)?$/i, '.jpg');
}

export function optimizedVideo(url: string): string {
  return isCld(url) && url.includes('/video/upload/') && !/\/upload\/[^/]*q_auto/.test(url) ? url.replace('/video/upload/', '/video/upload/f_auto:video,q_auto/') : url;
}
