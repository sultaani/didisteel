import {
  pgTable, serial, integer, text, boolean, timestamp, jsonb, varchar, index,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

export const admins = pgTable('admins', {
  id: serial('id').primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

/** Central media library (backed by Cloudinary). Everything uploaded appears in the public gallery unless hidden. */
export const media = pgTable('media', {
  id: serial('id').primaryKey(),
  storageKey: text('storage_key').unique(), // Cloudinary public_id (or local uploads/ key); null for bundled static files
  url: text('url').notNull(),
  kind: varchar('kind', { length: 10 }).notNull().default('image'), // image | video
  filename: text('filename').notNull(),
  mimeType: varchar('mime_type', { length: 100 }),
  alt: text('alt').default('').notNull(),
  size: integer('size').default(0).notNull(),
  width: integer('width'),
  height: integer('height'),
  showInGallery: boolean('show_in_gallery').default(true).notNull(),
  featured: boolean('featured').default(false).notNull(), // featured gallery items appear on the home page
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const businessSettings = pgTable('business_settings', {
  id: integer('id').primaryKey().default(1),
  businessName: text('business_name').notNull(),
  rcNumber: varchar('rc_number', { length: 50 }).default('').notNull(),
  yearEstablished: integer('year_established'),
  shortDescription: text('short_description').default('').notNull(),
  fullDescription: text('full_description').default('').notNull(),
  logoId: integer('logo_id').references(() => media.id, { onDelete: 'set null' }),
  primaryPhone: varchar('primary_phone', { length: 40 }).default('').notNull(),
  additionalPhones: text('additional_phones').array().default([]).notNull(),
  email: varchar('email', { length: 255 }).default('').notNull(),
  whatsappNumber: varchar('whatsapp_number', { length: 40 }).default('').notNull(),
  facebook: text('facebook').default('').notNull(),
  instagram: text('instagram').default('').notNull(),
  twitter: text('twitter').default('').notNull(),
  tiktok: text('tiktok').default('').notNull(),
  youtube: text('youtube').default('').notNull(),
  linkedin: text('linkedin').default('').notNull(),
});

export const locations = pgTable('locations', {
  id: serial('id').primaryKey(),
  label: text('label').notNull(), // Head Office, Showroom, Branch Office
  note: text('note').default('').notNull(),
  address: text('address').notNull(),
  city: text('city').default('').notNull(),
  state: text('state').default('').notNull(),
  country: text('country').default('Nigeria').notNull(),
  mapsLink: text('maps_link').default('').notNull(),
  sortOrder: integer('sort_order').default(0).notNull(),
});

export const websiteSettings = pgTable('website_settings', {
  id: integer('id').primaryKey().default(1),
  siteTitle: text('site_title').notNull(),
  siteDescription: text('site_description').default('').notNull(),
  faviconId: integer('favicon_id').references(() => media.id, { onDelete: 'set null' }),
  ogImageId: integer('og_image_id').references(() => media.id, { onDelete: 'set null' }),
  whatsappDefaultMessage: text('whatsapp_default_message').notNull(),
  footerCopyright: text('footer_copyright').notNull(),
});

export const pageContents = pgTable('page_contents', {
  key: varchar('key', { length: 50 }).primaryKey(), // home | about
  data: jsonb('data').$type<Record<string, unknown>>().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const categories = pgTable('categories', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  slug: varchar('slug', { length: 160 }).notNull().unique(),
  description: text('description').default('').notNull(),
  imageId: integer('image_id').references(() => media.id, { onDelete: 'set null' }),
  sortOrder: integer('sort_order').default(0).notNull(),
});

export const products = pgTable('products', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  slug: varchar('slug', { length: 200 }).notNull().unique(),
  shortDescription: text('short_description').default('').notNull(),
  description: text('description').default('').notNull(),
  categoryId: integer('category_id').notNull().references(() => categories.id, { onDelete: 'restrict' }),
  mainImageId: integer('main_image_id').references(() => media.id, { onDelete: 'set null' }),
  featured: boolean('featured').default(false).notNull(),
  published: boolean('published').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (t) => ({ catIdx: index('products_category_idx').on(t.categoryId) }));

export const productImages = pgTable('product_images', {
  id: serial('id').primaryKey(),
  productId: integer('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
  mediaId: integer('media_id').notNull().references(() => media.id, { onDelete: 'cascade' }),
  sortOrder: integer('sort_order').default(0).notNull(),
});

export const services = pgTable('services', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  slug: varchar('slug', { length: 200 }).notNull().unique(),
  shortDescription: text('short_description').default('').notNull(),
  description: text('description').default('').notNull(),
  imageId: integer('image_id').references(() => media.id, { onDelete: 'set null' }),
  published: boolean('published').default(true).notNull(),
  featured: boolean('featured').default(false).notNull(),
  sortOrder: integer('sort_order').default(0).notNull(),
});

export const contactMessages = pgTable('contact_messages', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  phone: varchar('phone', { length: 40 }).notNull(),
  email: varchar('email', { length: 255 }).default('').notNull(),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  isRead: boolean('is_read').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const categoriesRelations = relations(categories, ({ many, one }) => ({
  products: many(products), image: one(media, { fields: [categories.imageId], references: [media.id] }),
}));
export const productsRelations = relations(products, ({ one, many }) => ({
  category: one(categories, { fields: [products.categoryId], references: [categories.id] }),
  mainImage: one(media, { fields: [products.mainImageId], references: [media.id] }),
  images: many(productImages),
}));
export const productImagesRelations = relations(productImages, ({ one }) => ({
  product: one(products, { fields: [productImages.productId], references: [products.id] }),
  media: one(media, { fields: [productImages.mediaId], references: [media.id] }),
}));
export const servicesRelations = relations(services, ({ one }) => ({
  image: one(media, { fields: [services.imageId], references: [media.id] }),
}));

export type Media = typeof media.$inferSelect;
