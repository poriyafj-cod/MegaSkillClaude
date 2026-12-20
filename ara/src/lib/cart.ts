import { bySlug, firstInStockSize, site, type Product } from './data';

export type CartItem = { slug: string; color: string; size: string; qty: number };

const CART_KEY = 'ara_cart_v1';
const COUPON_KEY = 'ara_coupon_v1';

type Change = { type: 'add' | 'qty' | 'remove' | 'coupon' | 'clear' };
const listeners = new Set<(c: Change) => void>();

let items: CartItem[] = load();
let coupon = loadCoupon();

function load(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_KEY);
    const parsed = raw ? (JSON.parse(raw) as CartItem[]) : [];
    return Array.isArray(parsed)
      ? parsed.filter((i) => bySlug(i.slug) && i.qty > 0)
      : [];
  } catch {
    return [];
  }
}

function loadCoupon(): string {
  try {
    return localStorage.getItem(COUPON_KEY) ?? '';
  } catch {
    return '';
  }
}

function save() {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    if (coupon) localStorage.setItem(COUPON_KEY, coupon);
    else localStorage.removeItem(COUPON_KEY);
  } catch {
    /* storage unavailable — cart stays in-memory */
  }
}

function emit(type: Change['type']) {
  save();
  listeners.forEach((fn) => fn({ type }));
}

export function subscribe(fn: (c: Change) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export const getItems = (): CartItem[] => items.map((i) => ({ ...i }));

export function add(slug: string, color?: string, size?: string, qty = 1): void {
  const p = bySlug(slug);
  if (!p) return;
  const c = color ?? p.colors[0].name;
  const s = size ?? firstInStockSize(p);
  const sizeOk = p.sizes.find((x) => x.label === s)?.stock;
  if (!sizeOk) return;
  const found = items.find((i) => i.slug === slug && i.color === c && i.size === s);
  if (found) found.qty = Math.min(found.qty + qty, 20);
  else items.push({ slug, color: c, size: s, qty });
  emit('add');
}

export function setQty(index: number, qty: number): void {
  if (qty <= 0) return remove(index);
  items[index].qty = Math.min(qty, 20);
  emit('qty');
}

export function remove(index: number): void {
  items.splice(index, 1);
  emit('remove');
}

export function clear(): void {
  items = [];
  emit('clear');
}

export function setCoupon(code: string): boolean {
  const ok = code.trim().toUpperCase() === site.commerce.couponCode;
  coupon = ok ? site.commerce.couponCode : '';
  emit('coupon');
  return ok;
}

export const getCoupon = (): string => coupon;

export type Totals = {
  count: number;
  subtotal: number;
  tierPct: number;
  tierOff: number;
  afterTier: number;
  couponOn: boolean;
  couponPct: number;
  couponOff: number;
  afterCoupon: number;
  shipping: number;
  total: number;
  freeGap: number;
  nextTier: { need: number; pct: number } | null;
};

/** Single source of truth for cart math — mirrored in shipping/terms/announcement copy. */
export function totals(): Totals {
  const count = items.reduce((s, i) => s + i.qty, 0);
  const subtotal = items.reduce((s, i) => {
    const p = bySlug(i.slug);
    return s + (p ? p.price * i.qty : 0);
  }, 0);
  const tiers = [...site.commerce.tiers].sort((a, b) => a.minItems - b.minItems);
  let tierPct = 0;
  let nextTier: Totals['nextTier'] = null;
  for (const t of tiers) {
    if (count >= t.minItems) tierPct = t.percent;
    else if (!nextTier || t.minItems < nextTier.need) nextTier = { need: t.minItems - count, pct: t.percent };
  }
  const tierOff = Math.round((subtotal * tierPct) / 100);
  const afterTier = subtotal - tierOff;
  const couponOn = coupon === site.commerce.couponCode && count > 0;
  const couponPct = couponOn ? site.commerce.couponPercent : 0;
  const couponOff = Math.round((afterTier * couponPct) / 100);
  const afterCoupon = afterTier - couponOff;
  const shipping =
    count === 0 || afterCoupon >= site.commerce.freeShipThreshold ? 0 : site.commerce.shipFee;
  const total = afterCoupon + shipping;
  const freeGap = Math.max(0, site.commerce.freeShipThreshold - afterCoupon);
  return {
    count,
    subtotal,
    tierPct,
    tierOff,
    afterTier,
    couponOn,
    couponPct,
    couponOff,
    afterCoupon,
    shipping,
    total,
    freeGap,
    nextTier,
  };
}

export function summaryText(): string {
  const t = totals();
  const lines = items.map((i) => {
    const p = bySlug(i.slug) as Product;
    return `- ${p.name} | ${i.color} | سایز ${i.size} | ${i.qty} عدد | ${p.price * i.qty} تومان`;
  });
  return [
    'خلاصهٔ سفارش از سایت آرا (نمونه):',
    ...lines,
    '',
    `جمع کالا: ${t.subtotal} تومان`,
    t.tierOff ? `تخفیف پله‌ای (${t.tierPct}٪): -${t.tierOff} تومان` : '',
    t.couponOff ? `کد ${site.commerce.couponCode} (${t.couponPct}٪): -${t.couponOff} تومان` : '',
    `ارسال: ${t.shipping === 0 ? 'رایگان' : t.shipping + ' تومان'}`,
    `قابل پرداخت: ${t.total} تومان`,
    '',
    'لطفاً موجودی و زمان ارسال را تأیید کنید.',
  ]
    .filter(Boolean)
    .join('\n');
}
