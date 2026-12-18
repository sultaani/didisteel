// Default (fallback) content. The CMS stores edits in the database and merges them over these defaults.
export type Cta = { label: string; href: string };
export type IconItem = { icon: string; title: string; text: string };
export type Stat = { value: string; label: string };

export type HomeContent = {
  heroTagline: string;
  heroPrimaryCta: Cta;
  heroSecondaryCta: Cta;
  heroImageIds: number[];
  featureStrip: IconItem[];
  introEyebrow: string; introTitle: string; introText: string; introImageId: number | null; introCtaLabel: string;
  stats: Stat[];
  productsEyebrow: string; productsTitle: string; productsIntro: string;
  servicesEyebrow: string; servicesTitle: string; servicesIntro: string;
  whyEyebrow: string; whyTitle: string; whyIntro: string; whyItems: IconItem[];
  processEyebrow: string; processTitle: string; processSteps: IconItem[];
  ctaTitle: string; ctaText: string; ctaButtonLabel: string;
  contactEyebrow: string; contactTitle: string; contactIntro: string;
};

export const HOME_DEFAULTS: HomeContent = {
  heroTagline: 'We fabricate, we supply, we sell steel works and accessories.',
  heroPrimaryCta: { label: 'View Our Products', href: '/products' },
  heroSecondaryCta: { label: 'Chat on WhatsApp', href: '{whatsapp}' },
  heroImageIds: [],
  featureStrip: [
    { icon: 'door', title: 'Doors & Gates', text: 'Security doors and gates built to last' },
    { icon: 'rail', title: 'Rails & Protectors', text: 'Railings and window protectors' },
    { icon: 'shield', title: 'Stainless Steel', text: 'Clean, durable stainless works' },
    { icon: 'pipe', title: 'Pipes & Accessories', text: 'Supply of pipes and fittings' },
  ],
  introEyebrow: 'About us',
  introTitle: 'Strong steel, honest craftsmanship',
  introText: 'We are a Lokoja-based welding and fabrication company producing doors, gates, rails, window protectors and wrought iron and stainless steel works. We also sell, supply and install pipes and accessories for homes, businesses and institutions.',
  introImageId: null,
  introCtaLabel: 'Read our story',
  stats: [
    { value: '{year}', label: 'Year established' },
    { value: '{years}+', label: 'Years of experience' },
    { value: '3', label: 'Locations in Lokoja' },
  ],
  productsEyebrow: 'Our catalogue', productsTitle: 'Featured products',
  productsIntro: 'A selection of our fabricated and supplied products. Tap any product to see details and enquire on WhatsApp.',
  servicesEyebrow: 'What we do', servicesTitle: 'Our services',
  servicesIntro: 'From a single gate to a full building project, we fabricate, supply and install.',
  whyEyebrow: 'Why choose us', whyTitle: 'Why choose Di Di Steel',
  whyIntro: 'Reliable workmanship, honest pricing and a team that finishes what it starts.',
  whyItems: [
    { icon: 'award', title: 'Years of experience', text: 'Over a decade of fabrication and installation experience in Kogi State.' },
    { icon: 'hammer', title: 'Quality workmanship', text: 'Strong welds, clean finishing and materials selected for durability.' },
    { icon: 'users', title: 'Professional service', text: 'Clear communication from first enquiry to final installation.' },
    { icon: 'message', title: 'Fast WhatsApp response', text: 'Send a picture or a measurement and get a quick reply.' },
  ],
  processEyebrow: 'How we work', processTitle: 'From idea to installation',
  processSteps: [
    { icon: 'message', title: 'Enquiry', text: 'Tell us what you need on WhatsApp, by phone or at our showroom.' },
    { icon: 'ruler', title: 'Measure & design', text: 'We take measurements, agree the design and give you a quotation.' },
    { icon: 'flame', title: 'Fabrication', text: 'Your order is cut, welded and finished at our production centre.' },
    { icon: 'truck', title: 'Delivery & install', text: 'We deliver and install, and make sure everything fits perfectly.' },
  ],
  ctaTitle: 'Have a project in mind? We will build it.',
  ctaText: 'Send us a picture, a sketch or your measurements and get a quick response.',
  ctaButtonLabel: 'Start the conversation',
  contactEyebrow: 'Contact us', contactTitle: 'Get in touch',
  contactIntro: 'Visit our showroom, call us, or send a message and we will respond as quickly as we can.',
};

export type AboutContent = {
  introTitle: string; intro: string;
  history: string; profile: string; experience: string;
  mission: string; vision: string;
  coreValues: { title: string; text: string }[];
  imageId: number | null;
  ownerName: string; ownerRole: string; ownerBio: string; ownerImageId: number | null;
};

export const ABOUT_DEFAULTS: AboutContent = {
  introTitle: 'Welding and fabrication you can trust',
  intro: 'Di Di Steel Welding & Fabrication Nig. Ltd. is a registered Nigerian company based in Lokoja, Kogi State. We design, fabricate, supply and install quality steel works for homes, businesses, schools and public buildings.',
  history: 'Di Di Steel started operations in 2012 as a small welding workshop. Through steady, reliable work and word-of-mouth recommendations, the business grew into a registered company with a head office and production centre, a showroom and a branch office, serving customers across Lokoja and beyond.',
  profile: 'We fabricate doors, rails, gates, window protectors and wrought iron and stainless steel works, and we sell, supply and install pipes and accessories. Every job is handled by experienced welders and finishers, from measurement to installation.',
  experience: 'More than a decade of hands-on experience has taught us what lasts in the Nigerian climate and how to deliver on time, on budget and to the customer\'s taste.',
  mission: 'To deliver durable, well-finished steel works and reliable supply services that give our customers lasting value and peace of mind.',
  vision: 'To be the most trusted welding, fabrication and steel supply company in Kogi State and beyond.',
  coreValues: [
    { title: 'Quality', text: 'We never compromise on materials or finishing.' },
    { title: 'Integrity', text: 'Honest pricing and honest advice, always.' },
    { title: 'Reliability', text: 'We deliver what we promise, when we promise it.' },
    { title: 'Customer focus', text: 'Your requirements shape every product we build.' },
  ],
  imageId: null,
  ownerName: '', ownerRole: 'Managing Director',
  ownerBio: 'A message from the founder can be added here through the CMS.',
  ownerImageId: null,
};

export const ICON_NAMES = ['door','rail','shield','pipe','award','hammer','users','message','ruler','flame','truck','wrench','gate','window','layers','star','check','clock','phone','map'] as const;
