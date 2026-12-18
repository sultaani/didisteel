import './env';
import bcrypt from 'bcryptjs';
import { db, pool, schema } from './index';
import { slugify } from '../lib/utils';
import { HOME_DEFAULTS, ABOUT_DEFAULTS } from '../lib/content';

const { admins, media, businessSettings, locations, websiteSettings, pageContents, categories, products, productImages, services } = schema;

async function img(url: string, filename: string, alt: string, gallery = false) {
  const [row] = await db.insert(media).values({ url, filename, alt, kind: 'image', mimeType: 'image/jpeg', showInGallery: gallery }).returning();
  return row;
}

async function main() {
  const email = (process.env.ADMIN_EMAIL || '').toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD || '';
  if (!email || password.length < 8) throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (8+ chars) in the environment before seeding.');
  const existingAdmin = await db.query.admins.findFirst();
  if (!existingAdmin) {
    await db.insert(admins).values({ email, passwordHash: await bcrypt.hash(password, 12) });
    console.log('Created administrator:', email);
  } else console.log('Administrator already exists, skipping.');

  const existing = await db.select().from(businessSettings).limit(1);
  if (existing.length) { console.log('Content already seeded, nothing else to do.'); return; }

  // --- media (bundled static files so the site looks complete before real uploads) ---
  const logo = await img('/brand/logo-mark.png', 'logo-mark.png', 'Di Di Steel logo', false);
  const fav = await img('/brand/favicon.png', 'favicon.png', 'Di Di Steel favicon', false);
  const h1 = await img('/hero/hero-sparks.jpg', 'hero-sparks.jpg', 'Welder cutting steel with a shower of sparks');
  const h2 = await img('/hero/hero-workshop.jpg', 'hero-workshop.jpg', 'Welder working in a steel fabrication workshop');
  const h3 = await img('/hero/hero-welder.jpg', 'hero-welder.jpg', 'Welder joining steel in a workshop');
  const ph: Record<string, typeof logo[]> = {};
  const kinds = ['gates', 'doors', 'railings', 'windows', 'stainless', 'wrought', 'pipes', 'other'];
  for (const k of kinds) ph[k] = [await img(`/placeholders/${k}-1.jpg`, `${k}-1.jpg`, `Sample ${k} image`), await img(`/placeholders/${k}-2.jpg`, `${k}-2.jpg`, `Sample ${k} image`)];

  await db.insert(businessSettings).values({
    id: 1, businessName: 'Di Di Steel Welding & Fabrication Nig. Ltd.', rcNumber: '9962899', yearEstablished: 2012,
    shortDescription: 'Fabrication of doors, rails, gates, window protectors, wrought iron and stainless steel works, plus sale, supply and installation of pipes and accessories.',
    fullDescription: 'Di Di Steel Welding & Fabrication Nig. Ltd. is a Lokoja-based company that has been fabricating, supplying and installing steel works since 2012. We make security doors, gates, railings, window protectors and wrought iron and stainless steel products, and we sell and install pipes and accessories.',
    logoId: logo.id, primaryPhone: '08162759104', additionalPhones: ['08121247646', '07054014585'],
    email: 'umardd40@gmail.com', whatsappNumber: '08162759104',
  });
  await db.insert(locations).values([
    { label: 'Head Office', note: 'Also our production centre', address: 'Opp. Texaco junction, along Ajaokuta Road', city: 'Lokoja', state: 'Kogi State', country: 'Nigeria', sortOrder: 1 },
    { label: 'Showroom', note: 'See our finished products', address: '500 Housing Unit, along Ajaokuta Road', city: 'Lokoja', state: 'Kogi State', country: 'Nigeria', sortOrder: 2 },
    { label: 'Branch Office', note: '', address: 'Elete Community, opposite the market square, along Ajaokuta Road', city: 'Lokoja', state: 'Kogi State', country: 'Nigeria', sortOrder: 3 },
  ]);
  await db.insert(websiteSettings).values({
    id: 1, siteTitle: 'Di Di Steel Welding & Fabrication | Lokoja, Kogi State',
    siteDescription: 'Doors, gates, rails, window protectors, wrought iron and stainless steel fabrication, plus supply and installation of pipes and accessories in Lokoja, Kogi State.',
    faviconId: fav.id, ogImageId: h3.id,
    whatsappDefaultMessage: 'Hello, I am interested in your {product}. Please provide more information.',
    footerCopyright: '© {year} Di Di Steel Welding & Fabrication Nig. Ltd. All rights reserved.',
  });
  await db.insert(pageContents).values([
    { key: 'home', data: { ...HOME_DEFAULTS, heroImageIds: [h1.id, h2.id, h3.id], introImageId: h2.id } },
    { key: 'about', data: { ...ABOUT_DEFAULTS, imageId: h3.id } },
  ]);

  // --- categories ---
  const catDefs: [string, string, string][] = [
    ['Security Doors', 'doors', 'Strong, well-finished security doors for homes and offices.'],
    ['Gates', 'gates', 'Swing and sliding gates in a range of designs.'],
    ['Railings', 'railings', 'Staircase, balcony and terrace railings.'],
    ['Window Protectors', 'windows', 'Burglar-proof window protectors made to measure.'],
    ['Stainless Steel Products', 'stainless', 'Durable, clean stainless steel works.'],
    ['Wrought Iron Products', 'wrought', 'Decorative wrought iron gates, fences and panels.'],
    ['Pipes and Accessories', 'pipes', 'Pipes, tubes and fittings for construction and fabrication.'],
    ['Other Fabricated Products', 'other', 'Custom steel works made to your specification.'],
  ];
  const catIds: Record<string, number> = {};
  let order = 0;
  for (const [name, k, description] of catDefs) {
    const [c] = await db.insert(categories).values({ name, slug: slugify(name), description, imageId: ph[k][0].id, sortOrder: order++ }).returning();
    catIds[k] = c.id;
  }

  // --- products (sample data — replace through the CMS) ---
  const prodDefs: [string, string, string, boolean][] = [
    ['Steel Security Door', 'doors', 'Heavy-duty steel door with a reinforced frame and secure lock points.', true],
    ['Panelled Flat Door', 'doors', 'Clean flat-panel steel door with decorative gold-tone strips.', false],
    ['Double-Swing Driveway Gate', 'gates', 'Wide double-leaf gate for driveways, fabricated to your measurements.', true],
    ['Sliding Gate', 'gates', 'Space-saving sliding gate on a heavy-duty track.', false],
    ['Staircase Railing', 'railings', 'Sturdy staircase railing with evenly spaced balusters.', true],
    ['Balcony Railing', 'railings', 'Safe, stylish balcony and terrace railing.', false],
    ['Window Burglar-Proof', 'windows', 'Grid-pattern window protector that keeps your home secure.', true],
    ['Decorative Window Protector', 'windows', 'Window protector with decorative patterns.', false],
    ['Stainless Steel Handrail', 'stainless', 'Polished stainless steel handrail with a long-lasting finish.', true],
    ['Stainless Steel Gate', 'stainless', 'Rust-resistant stainless steel gate with a modern look.', false],
    ['Wrought Iron Scroll Gate', 'wrought', 'Hand-finished scrollwork gate with classic detailing.', true],
    ['Wrought Iron Fence Panel', 'wrought', 'Decorative fence panels for walls and compounds.', false],
    ['Galvanised Pipes', 'pipes', 'Galvanised pipes in several diameters and lengths.', false],
    ['Pipe Fittings and Accessories', 'pipes', 'Elbows, flanges and accessories for pipework.', false],
    ['Steel Roof Truss', 'other', 'Fabricated steel trusses for roofing projects.', false],
    ['Water Tank Stand', 'other', 'Strong tower stand for overhead water tanks.', false],
  ];
  for (const [name, k, short, featured] of prodDefs) {
    const [p] = await db.insert(products).values({
      name, slug: slugify(name), shortDescription: short, categoryId: catIds[k], mainImageId: ph[k][name.length % 2].id, featured, published: true,
      description: `${short}\n\nEvery piece is fabricated to your size and preferred design at our production centre in Lokoja. Send us your measurements or a picture on WhatsApp to get a quotation.\n\nThis is sample content. Replace it with real product details through the CMS.`,
    }).returning();
    await db.insert(productImages).values([{ productId: p.id, mediaId: ph[k][name.length % 2].id, sortOrder: 0 }, { productId: p.id, mediaId: ph[k][(name.length + 1) % 2].id, sortOrder: 1 }]);
  }

  // --- services ---
  const svcDefs: [string, string, string, string][] = [
    ['Door Fabrication', 'doors', 'Custom steel security doors made to your size and style.', 'We design and fabricate steel doors for homes, offices, schools and shops. Choose your panel style, finish and lock arrangement and we will build it to fit.'],
    ['Gate Fabrication', 'gates', 'Swing and sliding gates for homes and compounds.', 'From simple single-leaf gates to wide double-swing and sliding gates, we fabricate and install gates that stay strong for years.'],
    ['Railing Fabrication', 'railings', 'Staircase, balcony and terrace railings.', 'Safe, well-finished railings for staircases, balconies and terraces, in mild steel, stainless steel or wrought iron.'],
    ['Window Protector Fabrication', 'windows', 'Burglar-proof protectors made to measure.', 'We measure your windows and fabricate protectors in your preferred pattern, then install and finish them neatly.'],
    ['Wrought Iron Fabrication', 'wrought', 'Decorative wrought iron works.', 'Gates, fences, panels and decorative pieces in wrought iron, shaped and finished by hand.'],
    ['Stainless Steel Fabrication', 'stainless', 'Durable stainless steel works.', 'Handrails, gates and fittings in stainless steel, polished for a clean, lasting finish.'],
    ['Supply and Installation', 'other', 'We supply materials and install them for you.', 'Buy your steel works and materials from us and let our team install them professionally on site.'],
    ['Pipes and Accessories', 'pipes', 'Sale and supply of pipes and fittings.', 'We sell and supply pipes and accessories in different sizes for construction, plumbing and fabrication.'],
  ];
  order = 0;
  for (const [name, k, short, description] of svcDefs) {
    await db.insert(services).values({ name, slug: slugify(name), shortDescription: short, description, imageId: ph[k][1].id, published: true, featured: true, sortOrder: order++ });
  }
  console.log('Seeded sample content.');
}

main().then(() => pool.end()).catch(async (e) => { console.error(e); await pool.end(); process.exit(1); });
