// Birthday calculation, Jalali/Gregorian conversion, messages and backup logic.
// Pure ES module — no DOM — shared by the browser app and Node tests.

export const BACKUP_APP = 'birthday-crm';
export const BACKUP_VERSION = 1;

export const DEFAULT_SETTINGS = Object.freeze({
  shopName: '',
  template:
    'سلام {name} 🎂\nتولدتان مبارک! به این مناسبت {discount} تخفیف ویژه برای شما در نظر گرفتیم.\nکد تخفیف شما: {code}\n{shopLine}',
  discount: '۱۰٪',
  codePrefix: 'BDAY',
  leadDays: 0,
  leapRule: 'feb28',
  sound: true,
  notify: true,
});

export const JALALI_MONTHS = Object.freeze([
  'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
  'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند',
]);
export const GREGORIAN_MONTHS_FA = Object.freeze([
  'ژانویه', 'فوریه', 'مارس', 'آوریل', 'مه', 'ژوئن',
  'ژوئیه', 'اوت', 'سپتامبر', 'اکتبر', 'نوامبر', 'دسامبر',
]);

const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const DAY_MS = 86_400_000;

/** Convert Persian/Arabic-Indic digits to ASCII digits. */
export function normalizeDigits(value) {
  return String(value ?? '').replace(/[۰-۹٠-٩]/g, (ch) => {
    const i = PERSIAN_DIGITS.indexOf(ch);
    if (i !== -1) return String(i);
    return String(ARABIC_DIGITS.indexOf(ch));
  });
}

export function toPersianDigits(value) {
  return String(value ?? '').replace(/\d/g, (ch) => PERSIAN_DIGITS[Number(ch)]);
}

/** Strip separators and convert an Iranian local number to international 98... form. */
export function normalizePhone(raw) {
  let digits = normalizeDigits(raw).replace(/\D/g, '');
  if (digits.startsWith('0098')) digits = '98' + digits.slice(4);
  else if (digits.startsWith('98') && digits.length >= 12) digits = digits;
  else if (digits.startsWith('0')) digits = '98' + digits.slice(1);
  else if (digits.length === 10 && digits.startsWith('9')) digits = '98' + digits;
  return digits;
}

export function formatPhoneDisplay(raw) {
  const digits = normalizePhone(raw);
  if (!digits) return '';
  if (digits.startsWith('98') && digits.length === 12) {
    return `+98 ${digits.slice(2, 5)} ${digits.slice(5, 8)} ${digits.slice(8)}`;
  }
  return '+' + digits;
}

export function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function daysInMonth(month, year = 2000) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function parseISODate(iso) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso ?? ''));
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1) return null;
  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) return null;
  return { year, month, day };
}

export function toISODate(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// --- Jalali <-> Gregorian conversions (JDF algorithm, accurate 1206..1499 SH) ---

export function gregorianToJalali(gy, gm, gd) {
  const cumulative = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  const gy2 = gm > 2 ? gy + 1 : gy;
  let days =
    355666 + 365 * gy + Math.floor((gy2 + 3) / 4) -
    Math.floor((gy2 + 99) / 100) + Math.floor((gy2 + 399) / 400) +
    gd + cumulative[gm - 1];
  let jy = -1595 + 33 * Math.floor(days / 12053);
  days %= 12053;
  jy += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days > 365) {
    jy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }
  let jm, jd;
  if (days < 186) {
    jm = 1 + Math.floor(days / 31);
    jd = 1 + (days % 31);
  } else {
    days -= 186;
    jm = 7 + Math.floor(days / 30);
    jd = 1 + (days % 30);
  }
  return { year: jy, month: jm, day: jd };
}

export function jalaliToGregorian(jy, jm, jd) {
  jy += 1595;
  let days =
    -355668 + 365 * jy + Math.floor(jy / 33) * 8 +
    Math.floor(((jy % 33) + 3) / 4) + jd +
    (jm < 7 ? (jm - 1) * 31 : (jm - 7) * 30 + 186);
  let gy = 400 * Math.floor(days / 146097);
  days %= 146097;
  if (days > 36524) {
    gy += 100 * Math.floor(--days / 36524);
    days %= 36524;
    if (days >= 365) days += 1;
  }
  gy += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days > 365) {
    gy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }
  let gd = days + 1;
  const monthLengths = [
    0, 31, isLeapYear(gy) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31,
  ];
  let gm = 0;
  for (; gm < 13 && gd > monthLengths[gm]; gm += 1) gd -= monthLengths[gm];
  return { year: gy, month: gm, day: gd };
}

export function jalaliIsLeap(jy) {
  const a = jalaliToGregorian(jy, 1, 1);
  const b = jalaliToGregorian(jy + 1, 1, 1);
  const diff = Math.round(
    (Date.UTC(b.year, b.month - 1, b.day) - Date.UTC(a.year, a.month - 1, a.day)) / DAY_MS,
  );
  return diff === 366;
}

export function jalaliDaysInMonth(month, year) {
  if (month <= 6) return 31;
  if (month <= 11) return 30;
  return jalaliIsLeap(year) ? 30 : 29;
}

/** Jalali date in Persian for headers (uses ICU). */
export function formatJalali(iso, style = 'long') {
  const parts = parseISODate(iso);
  if (!parts) return '';
  const date = new Date(parts.year, parts.month - 1, parts.day);
  if (style === 'short') {
    return new Intl.DateTimeFormat('fa-IR', {
      calendar: 'persian', month: 'long', day: 'numeric',
    }).format(date);
  }
  return new Intl.DateTimeFormat('fa-IR', {
    calendar: 'persian', year: 'numeric', month: 'long', day: 'numeric',
  }).format(date);
}

/** Human-friendly stored birthday in its own calendar. */
export function formatBirthday(customer, withYear = true) {
  const month = Number(customer.birthMonth);
  const day = Number(customer.birthDay);
  const year = customer.birthYear;
  const names = customer.calendar === 'gregorian' ? GREGORIAN_MONTHS_FA : JALALI_MONTHS;
  const monthName = names[month - 1] || '';
  const parts = [`${toPersianDigits(day)} ${monthName}`];
  if (withYear && year) parts.push(toPersianDigits(year));
  return parts.join(' ');
}

/** Resolve the Gregorian date of a birthday occurring in a given Gregorian year. */
export function celebrationDate(customer, gregorianYear, leapRule = 'feb28') {
  const month = Number(customer.birthMonth);
  const day = Number(customer.birthDay);
  if (customer.calendar === 'gregorian') {
    if (month === 2 && day === 29 && !isLeapYear(gregorianYear)) {
      return leapRule === 'mar1'
        ? { year: gregorianYear, month: 3, day: 1 }
        : { year: gregorianYear, month: 2, day: 28 };
    }
    return { year: gregorianYear, month, day };
  }

  // Jalali: a Gregorian year contains tail months of J-1 and start months of J.
  const nowruzJalaliYear = gregorianToJalali(gregorianYear, 3, 21).year;
  for (const jy of [nowruzJalaliYear - 1, nowruzJalaliYear]) {
    let resolved = { jy, jm: month, jd: day };
    if (month === 12 && day === 30 && !jalaliIsLeap(jy)) {
      resolved = leapRule === 'mar1'
        ? { jy: jy + 1, jm: 1, jd: 1 }
        : { jy, jm: 12, jd: 29 };
    }
    const g = jalaliToGregorian(resolved.jy, resolved.jm, resolved.jd);
    if (g.year === gregorianYear) return g;
  }
  // Fallback for extreme dates near the calendar boundary.
  return jalaliToGregorian(nowruzJalaliYear, month, day);
}

function utcDay(parts) {
  return Date.UTC(parts.year, parts.month - 1, parts.day);
}

export function nextBirthdayDate(customer, todayISO, leapRule = 'feb28') {
  const today = parseISODate(todayISO);
  if (!today) throw new Error(`Invalid todayISO: ${todayISO}`);
  const thisYear = celebrationDate(customer, today.year, leapRule);
  if (utcDay(thisYear) >= utcDay(today)) return thisYear;
  return celebrationDate(customer, today.year + 1, leapRule);
}

export function nextBirthdayISO(customer, todayISO, leapRule = 'feb28') {
  const next = nextBirthdayDate(customer, todayISO, leapRule);
  return `${next.year}-${String(next.month).padStart(2, '0')}-${String(next.day).padStart(2, '0')}`;
}

/** Days from todayISO until the next birthday (0 = today, 1 = tomorrow). */
export function daysUntilBirthday(customer, todayISO, leapRule = 'feb28') {
  const today = parseISODate(todayISO);
  if (!today) throw new Error(`Invalid todayISO: ${todayISO}`);
  return Math.round((utcDay(nextBirthdayDate(customer, todayISO, leapRule)) - utcDay(today)) / DAY_MS);
}

export function ageOnNextBirthday(customer, todayISO, leapRule = 'feb28') {
  const year = Number(customer.birthYear);
  if (!year) return null;
  const next = nextBirthdayDate(customer, todayISO, leapRule);
  const celebrationJalaliYear = customer.calendar === 'gregorian'
    ? next.year
    : gregorianToJalali(next.year, next.month, next.day).year;
  return celebrationJalaliYear - year;
}

export function relativeDayLabel(days) {
  if (days === 0) return 'امروز';
  if (days === 1) return 'فردا';
  if (days === 2) return 'پس‌فردا';
  return `${toPersianDigits(days)} روز دیگر`;
}

export function generateDiscountCode(prefix = 'BDAY', random = Math.random, existing = []) {
  const safePrefix = String(prefix ?? '')
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '')
    .slice(0, 10);
  const used = new Set(existing.map((c) => String(c).toUpperCase()));
  for (let attempt = 0; attempt < 24; attempt += 1) {
    let suffix = '';
    for (let i = 0; i < 6; i += 1) {
      suffix += CODE_ALPHABET[Math.floor(random() * CODE_ALPHABET.length) % CODE_ALPHABET.length];
    }
    const code = `${safePrefix ? safePrefix + '-' : ''}${suffix}`;
    if (!used.has(code)) return code;
  }
  throw new Error('Unable to generate a unique discount code');
}

export function renderMessage(template, { name = '', code = '', discount = '', shopName = '' }) {
  const shopLine = shopName ? shopName : '';
  return String(template ?? '')
    .replace(/\{name\}/g, name)
    .replace(/\{code\}/g, code)
    .replace(/\{discount\}/g, discount)
    .replace(/\{shop\}/g, shopName)
    .replace(/\{shopLine\}/g, shopLine)
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function smsUri(phone, body, { ios = false } = {}) {
  const digits = normalizePhone(phone);
  const encoded = encodeURIComponent(body ?? '');
  return ios ? `sms:${digits}&body=${encoded}` : `sms:${digits}?body=${encoded}`;
}

export function whatsappUri(phone, body) {
  return `https://wa.me/${normalizePhone(phone)}?text=${encodeURIComponent(body ?? '')}`;
}

export function newId(random = Math.random) {
  if (typeof globalThis.crypto?.randomUUID === 'function') return globalThis.crypto.randomUUID();
  return 'c-' + Math.floor(random() * 1e12).toString(36) + Date.now().toString(36);
}

/** Validate and normalize a customer with month/day/year in the given calendar. */
export function validateCustomer(input, todayISO = toISODate()) {
  const errors = [];
  const calendar = input?.calendar === 'gregorian' ? 'gregorian' : 'jalali';
  const name = String(input?.name ?? '').trim();
  if (!name) errors.push('نام مشتری الزامی است.');
  else if (name.length > 80) errors.push('نام خیلی بلند است (حداکثر ۸۰ نویسه).');

  const month = Number(normalizeDigits(input?.birthMonth));
  const day = Number(normalizeDigits(input?.birthDay));
  const today = parseISODate(todayISO) ?? { year: new Date().getFullYear() };
  const maxYear = calendar === 'gregorian'
    ? today.year
    : gregorianToJalali(today.year, today.month ?? 12, today.day ?? 31).year;
  const minYear = calendar === 'gregorian' ? 1900 : 1300;

  if (!Number.isInteger(month) || month < 1 || month > 12) errors.push('ماه تولد معتبر نیست.');
  const maxDay = calendar === 'jalali'
    ? (month >= 1 && month <= 12 ? jalaliDaysInMonth(month, maxYear) : 31)
    : (month >= 1 && month <= 12 ? daysInMonth(month) : 31);
  // For Jalali month 12 day 30, allow it in general (leap Jalali years have it).
  if (!Number.isInteger(day) || day < 1 || day > (calendar === 'jalali' && month === 12 ? 30 : maxDay)) {
    errors.push('روز تولد معتبر نیست.');
  }

  const rawYear = String(input?.birthYear ?? '').trim();
  let birthYear = '';
  if (rawYear) {
    const year = Number(normalizeDigits(rawYear));
    if (!Number.isInteger(year) || year < minYear || year > maxYear) {
      errors.push('سال تولد معتبر نیست.');
    } else {
      birthYear = String(year);
    }
  }

  const phone = normalizePhone(input?.phone ?? '');
  if (phone && (phone.length < 8 || phone.length > 15)) errors.push('شماره تماس معتبر نیست.');

  const note = String(input?.note ?? '').trim().slice(0, 500);
  const tag = String(input?.tag ?? '').trim().slice(0, 40);
  const discount = String(input?.discount ?? '').trim().slice(0, 30);

  if (errors.length) return { ok: false, errors, value: null };

  return {
    ok: true,
    errors: [],
    value: {
      id: String(input?.id ?? newId()).slice(0, 80),
      calendar,
      name,
      birthMonth: month,
      birthDay: day,
      birthYear,
      phone,
      note,
      tag,
      discount,
      createdAt: input?.createdAt || new Date().toISOString(),
      lastSentAt: input?.lastSentAt || '',
      lastCode: input?.lastCode || '',
      lastChannel: input?.lastChannel || '',
      sentHistory: Array.isArray(input?.sentHistory) ? input.sentHistory.slice(-30) : [],
      alertedDates: Array.isArray(input?.alertedDates) ? input.alertedDates.slice(-14) : [],
    },
  };
}

export function normalizeSettings(input) {
  const s = { ...DEFAULT_SETTINGS, ...(input && typeof input === 'object' ? input : {}) };
  s.shopName = String(s.shopName ?? '').trim().slice(0, 80);
  s.template = String(s.template ?? DEFAULT_SETTINGS.template).slice(0, 1000);
  s.discount = String(s.discount ?? DEFAULT_SETTINGS.discount).trim().slice(0, 30);
  s.codePrefix = String(s.codePrefix ?? DEFAULT_SETTINGS.codePrefix)
    .toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 10);
  s.leadDays = Math.min(14, Math.max(0, Math.floor(Number(normalizeDigits(s.leadDays)) || 0)));
  s.leapRule = s.leapRule === 'mar1' ? 'mar1' : 'feb28';
  s.sound = Boolean(s.sound);
  s.notify = Boolean(s.notify);
  return s;
}

/** Validate an exported backup envelope before importing. */
export function validateBackup(parsed, todayISO = toISODate()) {
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, errors: ['فایل پشتیبان معتبر نیست.'] };
  }
  if (parsed.app !== BACKUP_APP) {
    return { ok: false, errors: ['این فایل مربوط به «تولدیار» نیست.'] };
  }
  if (!Array.isArray(parsed.customers) || parsed.customers.length > 5000) {
    return { ok: false, errors: ['فهرست مشتریان معتبر نیست.'] };
  }
  const errors = [];
  const customers = [];
  const seenIds = new Set();
  parsed.customers.forEach((raw, index) => {
    const result = validateCustomer(raw, todayISO);
    if (!result.ok) {
      errors.push(`مشتری شماره ${index + 1}: ${result.errors.join(' ')}`);
      return;
    }
    if (seenIds.has(result.value.id)) result.value.id = newId();
    seenIds.add(result.value.id);
    customers.push(result.value);
  });
  if (errors.length) return { ok: false, errors: errors.slice(0, 10) };
  return {
    ok: true,
    errors: [],
    value: {
      app: BACKUP_APP,
      version: BACKUP_VERSION,
      exportedAt: parsed.exportedAt || '',
      settings: normalizeSettings(parsed.settings),
      customers,
    },
  };
}

/** Merge imported customers into existing ones by id; imported values win. */
export function mergeCustomers(existing, incoming) {
  const byId = new Map(existing.map((c) => [c.id, c]));
  for (const c of incoming) byId.set(c.id, c);
  return [...byId.values()].sort((a, b) => a.name.localeCompare(b.name, 'fa'));
}

/** Customers due for an alert today (days 0..leadDays), sorted by urgency. */
export function alertCandidates(customers, todayISO, leadDays = 0, leapRule = 'feb28') {
  return customers
    .map((customer) => ({
      customer,
      days: daysUntilBirthday(customer, todayISO, leapRule),
      nextDate: nextBirthdayISO(customer, todayISO, leapRule),
    }))
    .filter((item) => item.days >= 0 && item.days <= leadDays)
    .sort((a, b) => a.days - b.days || a.customer.name.localeCompare(b.customer.name, 'fa'));
}
