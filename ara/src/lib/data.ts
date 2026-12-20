import siteJson from '../data/site.json';
import productsJson from '../data/products.json';

export type Color = { name: string; hex: string };
export type Size = { label: string; stock: boolean };
export type Product = {
  slug: string;
  name: string;
  cat: 'crop' | 'tank' | 'tee';
  cat_fa: string;
  price: number;
  oldPrice: number | null;
  badge: string | null;
  featured: boolean;
  isNew: boolean;
  low: boolean;
  form: 'crop' | 'tank' | 'tee';
  colors: Color[];
  sizes: Size[];
  alt: string;
  desc: string;
  specs: [string, string][];
  fitFor: string;
  fitNot: string;
  care: string;
};

export const site = siteJson as {
  brand: string;
  brand_fa: string;
  url: string;
  category_fa: string;
  announcement: { text: string; code: string };
  commerce: {
    currency: string;
    freeShipThreshold: number;
    shipFee: number;
    couponCode: string;
    couponPercent: number;
    tiers: { minItems: number; percent: number }[];
    tierNote: string;
  };
  contact: {
    phone_display: string;
    phone_href: string;
    email: string;
    telegram: string;
    hours: string;
    sample_note: string;
  };
};

export const products = productsJson.products as Product[];

export const bySlug = (slug: string): Product | undefined =>
  products.find((p) => p.slug === slug);

export const firstInStockSize = (p: Product): string =>
  (p.sizes.find((s) => s.stock) ?? p.sizes[0]).label;

export const img = {
  product: (slug: string, w: number) => `/img/products/${slug}-${w}.webp`,
};
