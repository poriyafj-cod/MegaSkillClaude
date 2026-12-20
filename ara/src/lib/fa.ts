/** Persian digits + money formatting — keep in sync with scripts/lib/layout.mjs */
export const fa = (s: string | number): string =>
  String(s).replace(/[0-9]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);

export const money = (n: number): string =>
  fa(Number(n).toLocaleString('en-US').replace(/,/g, '٬')) + ' تومان';

export const moneyShort = (n: number): string =>
  fa(Number(n).toLocaleString('en-US').replace(/,/g, '٬'));

export const discountPct = (price: number, old?: number | null): number =>
  old ? Math.round((1 - price / old) * 100) : 0;
