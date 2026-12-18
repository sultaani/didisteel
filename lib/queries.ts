import { cache } from 'react';
import { and, asc, desc, eq, ilike, or, sql, inArray } from 'drizzle-orm';
import { db, schema } from '@/db';
import { ABOUT_DEFAULTS, HOME_DEFAULTS, type AboutContent, type HomeContent } from './content';

const { businessSettings, websiteSettings, locations, media, pageContents, categories, products, services, productImages } = schema;

export const BUSINESS_FALLBACK = {
  id: 1, businessName: 'Di Di Steel Welding & Fabrication Nig. Ltd.', rcNumber: '9962899', yearEstablished: 2012,
  shortDescription: '', fullDescription: '', logoId: null as number | null, primaryPhone: '08162759104', additionalPhones: [] as string[],
  email: 'umardd40@gmail.com', whatsappNumber: '08162759104', facebook: '', instagram: '', twitter: '', tiktok: '', youtube: '', linkedin: '',
};
export const WEBSITE_FALLBACK = {
  id: 1, siteTitle: 'Di Di Steel Welding & Fabrication', siteDescription: '', faviconId: null as number | null, ogImageId: null as number | null,
  whatsappDefaultMessage: 'Hello, I am interested in your {product}. Please provide more information.',
  footerCopyright: '© {year} Di Di Steel Welding & Fabrication Nig. Ltd. All rights reserved.',
};

export const getBusiness = cache(async () => {
  const [row] = await db.select().from(businessSettings).limit(1);
  const b = row ?? BUSINESS_FALLBACK;
  const logo = b.logoId ? (await db.select().from(media).where(eq(media.id, b.logoId)).limit(1))[0] : null;
  return { ...b, logoUrl: logo?.url ?? '/brand/logo-mark.png' };
});

export const getWebsite = cache(async () => {
  const [row] = await db.select().from(websiteSettings).limit(1);
  const w = row ?? WEBSITE_FALLBACK;
  const ids = [w.faviconId, w.ogImageId].filter((x): x is number => !!x);
  const rows = ids.length ? await db.select().from(media).where(inArray(media.id, ids)) : [];
  return {
    ...w,
    faviconUrl: rows.find((r) => r.id === w.faviconId)?.url ?? '/brand/favicon.png',
    ogImageUrl: rows.find((r) => r.id === w.ogImageId)?.url ?? '/hero/hero-welder.jpg',
  };
});

export const getLocations = cache(async () => db.select().from(locations).orderBy(asc(locations.sortOrder), asc(locations.id)));

async function getPage<T>(key: string, defaults: T): Promise<T> {
  const [row] = await db.select().from(pageContents).where(eq(pageContents.key, key)).limit(1);
  return { ...defaults, ...(row?.data as Partial<T> | undefined) } as T;
}
export const getHome = cache(() => getPage<HomeContent>('home', HOME_DEFAULTS));
export const getAbout = cache(() => getPage<AboutContent>('about', ABOUT_DEFAULTS));

export async function getMediaMap(ids: (number | null | undefined)[]) {
  const clean = [...new Set(ids.filter((x): x is number => !!x))];
  if (!clean.length) return new Map<number, typeof media.$inferSelect>();
  const rows = await db.select().from(media).where(inArray(media.id, clean));
  return new Map(rows.map((r) => [r.id, r]));
}

export const getCategories = cache(async () => {
  const rows = await db.select({
    id: categories.id, name: categories.name, slug: categories.slug, description: categories.description, imageId: categories.imageId,
    imageUrl: media.url, sortOrder: categories.sortOrder,
    count: sql<number>`(select count(*)::int from ${products} p where p.category_id = ${categories.id} and p.published = true)`,
  }).from(categories).leftJoin(media, eq(categories.imageId, media.id)).orderBy(asc(categories.sortOrder), asc(categories.name));
  return rows;
});

const productSelect = {
  id: products.id, name: products.name, slug: products.slug, shortDescription: products.shortDescription,
  description: products.description, featured: products.featured, published: products.published,
  categoryId: products.categoryId, categoryName: categories.name, categorySlug: categories.slug,
  imageUrl: media.url, imageAlt: media.alt,
};

export async function getProducts(opts: { category?: string; q?: string; page?: number; perPage?: number; featuredOnly?: boolean; limit?: number }) {
  const perPage = opts.perPage ?? 12; const page = Math.max(1, opts.page ?? 1);
  const conds = [eq(products.published, true)];
  if (opts.category) conds.push(eq(categories.slug, opts.category));
  if (opts.featuredOnly) conds.push(eq(products.featured, true));
  if (opts.q) conds.push(or(ilike(products.name, `%${opts.q}%`), ilike(products.shortDescription, `%${opts.q}%`))!);
  const where = and(...conds);
  const base = db.select(productSelect).from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id)).leftJoin(media, eq(products.mainImageId, media.id)).where(where);
  if (opts.limit) return { items: await base.orderBy(desc(products.createdAt)).limit(opts.limit), total: 0, pages: 1 };
  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id)).where(where);
  const items = await base.orderBy(desc(products.createdAt)).limit(perPage).offset((page - 1) * perPage);
  return { items, total: n, pages: Math.max(1, Math.ceil(n / perPage)) };
}

export async function getProductBySlug(slug: string, includeUnpublished = false) {
  const rows = await db.select(productSelect).from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id)).leftJoin(media, eq(products.mainImageId, media.id))
    .where(includeUnpublished ? eq(products.slug, slug) : and(eq(products.slug, slug), eq(products.published, true))).limit(1);
  const p = rows[0]; if (!p) return null;
  const gallery = await db.select({ id: media.id, url: media.url, alt: media.alt }).from(productImages)
    .innerJoin(media, eq(productImages.mediaId, media.id)).where(eq(productImages.productId, p.id)).orderBy(asc(productImages.sortOrder));
  return { ...p, gallery };
}

export const getServices = cache(async (opts: { featuredOnly?: boolean } = {}) => {
  const conds = [eq(services.published, true)];
  if (opts.featuredOnly) conds.push(eq(services.featured, true));
  return db.select({
    id: services.id, name: services.name, slug: services.slug, shortDescription: services.shortDescription,
    description: services.description, featured: services.featured, imageUrl: media.url, imageAlt: media.alt,
  }).from(services).leftJoin(media, eq(services.imageId, media.id)).where(and(...conds)).orderBy(asc(services.sortOrder), asc(services.id));
});

export async function getGalleryPage(page: number, kind?: 'image' | 'video', perPage = 25) {
  const where = kind ? and(eq(media.showInGallery, true), eq(media.kind, kind)) : eq(media.showInGallery, true);
  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(media).where(where);
  const pages = Math.max(1, Math.ceil(n / perPage)); const cur = Math.min(Math.max(1, page), pages);
  const items = await db.select().from(media).where(where).orderBy(desc(media.featured), desc(media.createdAt), desc(media.id)).limit(perPage).offset((cur - 1) * perPage);
  return { items, total: n, pages, page: cur };
}

/** Featured gallery items for the home page; falls back to the latest gallery items if none are featured. */
export async function getFeaturedGallery(limit = 9) {
  const feat = await db.select().from(media).where(and(eq(media.showInGallery, true), eq(media.featured, true))).orderBy(desc(media.createdAt)).limit(limit);
  if (feat.length) return feat;
  return db.select().from(media).where(eq(media.showInGallery, true)).orderBy(desc(media.createdAt)).limit(limit);
}

/** Replace {year}, {years}, {product} style tokens. */
export function tokens(text: string, b?: { yearEstablished: number | null }) {
  const y = new Date().getFullYear();
  return text.replace(/\{year\}/g, b?.yearEstablished ? String(b.yearEstablished) : String(y))
    .replace(/\{years\}/g, b?.yearEstablished ? String(y - b.yearEstablished) : '10');
}
