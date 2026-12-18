'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { db, schema } from '@/db';
import { requireAdmin } from '@/lib/auth';
import { numOrNull, parseList, str } from '@/lib/admin-helpers';
import { ABOUT_DEFAULTS, HOME_DEFAULTS } from '@/lib/content';

async function save(key: string, data: Record<string, unknown>) {
  await db.insert(schema.pageContents).values({ key, data }).onConflictDoUpdate({ target: schema.pageContents.key, set: { data, updatedAt: new Date() } });
  revalidatePath('/', 'layout');
}

export async function saveHomeAction(f: FormData) {
  await requireAdmin();
  const d = HOME_DEFAULTS;
  const data = {
    heroTagline: str(f, 'heroTagline', 200) || d.heroTagline,
    heroPrimaryCta: { label: str(f, 'cta1Label', 40) || d.heroPrimaryCta.label, href: str(f, 'cta1Href', 200) || d.heroPrimaryCta.href },
    heroSecondaryCta: { label: str(f, 'cta2Label', 40) || d.heroSecondaryCta.label, href: str(f, 'cta2Href', 200) || d.heroSecondaryCta.href },
    heroImageIds: f.getAll('heroImageIds').map(Number).filter((n) => Number.isInteger(n) && n > 0).slice(0, 6),
    featureStrip: parseList(f, 'featureStrip', ['icon', 'title', 'text'], 4),
    introEyebrow: str(f, 'introEyebrow', 40), introTitle: str(f, 'introTitle', 120), introText: str(f, 'introText', 2000),
    introImageId: numOrNull(f, 'introImageId'), introCtaLabel: str(f, 'introCtaLabel', 40) || d.introCtaLabel,
    stats: parseList(f, 'stats', ['value', 'label'], 4),
    productsEyebrow: str(f, 'productsEyebrow', 40), productsTitle: str(f, 'productsTitle', 120), productsIntro: str(f, 'productsIntro', 400),
    servicesEyebrow: str(f, 'servicesEyebrow', 40), servicesTitle: str(f, 'servicesTitle', 120), servicesIntro: str(f, 'servicesIntro', 400),
    whyEyebrow: str(f, 'whyEyebrow', 40), whyTitle: str(f, 'whyTitle', 120), whyIntro: str(f, 'whyIntro', 400), whyItems: parseList(f, 'whyItems', ['icon', 'title', 'text'], 8),
    processEyebrow: str(f, 'processEyebrow', 40), processTitle: str(f, 'processTitle', 120), processSteps: parseList(f, 'processSteps', ['icon', 'title', 'text'], 6),
    ctaTitle: str(f, 'ctaTitle', 160), ctaText: str(f, 'ctaText', 300), ctaButtonLabel: str(f, 'ctaButtonLabel', 40),
    contactEyebrow: str(f, 'contactEyebrow', 40), contactTitle: str(f, 'contactTitle', 120), contactIntro: str(f, 'contactIntro', 400),
  };
  await save('home', data);
  redirect('/admin/pages?tab=home&saved=1');
}

export async function saveAboutAction(f: FormData) {
  await requireAdmin();
  const d = ABOUT_DEFAULTS;
  const data = {
    introTitle: str(f, 'introTitle', 160) || d.introTitle, intro: str(f, 'intro', 3000),
    history: str(f, 'history', 4000), profile: str(f, 'profile', 4000), experience: str(f, 'experience', 3000),
    mission: str(f, 'mission', 1000), vision: str(f, 'vision', 1000), coreValues: parseList(f, 'coreValues', ['title', 'text'], 8),
    imageId: numOrNull(f, 'imageId'),
    ownerName: str(f, 'ownerName', 120), ownerRole: str(f, 'ownerRole', 120), ownerBio: str(f, 'ownerBio', 3000), ownerImageId: numOrNull(f, 'ownerImageId'),
  };
  await save('about', data);
  redirect('/admin/pages?tab=about&saved=1');
}
