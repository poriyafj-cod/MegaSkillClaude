import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BACKUP_APP,
  BACKUP_VERSION,
  DEFAULT_SETTINGS,
  ageOnNextBirthday,
  alertCandidates,
  celebrationDate,
  daysUntilBirthday,
  formatBirthday,
  formatJalali,
  formatPhoneDisplay,
  generateDiscountCode,
  gregorianToJalali,
  jalaliIsLeap,
  jalaliToGregorian,
  mergeCustomers,
  nextBirthdayISO,
  normalizeDigits,
  normalizePhone,
  normalizeSettings,
  renderMessage,
  relativeDayLabel,
  smsUri,
  validateBackup,
  validateCustomer,
  whatsappUri,
} from '../data.js';

const DAY_MS = 86_400_000;

const customer = (overrides = {}) => ({
  id: 'c1',
  name: 'علی',
  calendar: 'gregorian',
  birthMonth: 12,
  birthDay: 24,
  birthYear: '1995',
  phone: '09123456789',
  ...overrides,
});

test('Persian and Arabic digits normalize to ASCII', () => {
  assert.equal(normalizeDigits('۰۹۱۲۳۴۵۶۷۸۹'), '09123456789');
  assert.equal(normalizeDigits('١٤٠٥/١٠/٠٣'), '1405/10/03');
});

test('phone normalization handles Iranian local and international forms', () => {
  assert.equal(normalizePhone('۰۹۱۲ ۳۴۵ ۶۷۸۹'), '989123456789');
  assert.equal(normalizePhone('+98 912-345-6789'), '989123456789');
  assert.equal(normalizePhone('00989123456789'), '989123456789');
  assert.equal(normalizePhone('9123456789'), '989123456789');
  assert.equal(formatPhoneDisplay('09123456789'), '+98 912 345 6789');
});

test('daysUntilBirthday handles today, tomorrow, and year wrap', () => {
  assert.equal(daysUntilBirthday(customer(), '2026-12-24'), 0);
  assert.equal(daysUntilBirthday(customer(), '2026-12-23'), 1);
  assert.equal(daysUntilBirthday(customer(), '2026-12-25'), 364);
  assert.equal(daysUntilBirthday(customer(), '2027-12-24'), 0);
  assert.equal(nextBirthdayISO(customer(), '2026-12-25'), '2027-12-24');
  assert.equal(ageOnNextBirthday(customer(), '2026-12-24'), 31);
});

test('Feb 29 birthdays obey feb28 and mar1 leap rules', () => {
  const bornLeap = customer({ birthMonth: 2, birthDay: 29, birthYear: '2000' });
  const gregorianLeap = { calendar: 'gregorian', birthMonth: 2, birthDay: 29 };
  assert.deepEqual(celebrationDate(gregorianLeap, 2026, 'feb28'), { year: 2026, month: 2, day: 28 });
  assert.deepEqual(celebrationDate(gregorianLeap, 2026, 'mar1'), { year: 2026, month: 3, day: 1 });
  assert.deepEqual(celebrationDate(gregorianLeap, 2028, 'feb28'), { year: 2028, month: 2, day: 29 });
  assert.equal(daysUntilBirthday(bornLeap, '2026-02-28', 'feb28'), 0);
  assert.equal(daysUntilBirthday(bornLeap, '2026-02-28', 'mar1'), 1);
  assert.equal(nextBirthdayISO(bornLeap, '2026-03-01', 'feb28'), '2027-02-28');
  assert.equal(nextBirthdayISO(bornLeap, '2026-03-02', 'mar1'), '2027-03-01');
});

test('Jalali formatting and conversion agree with ICU across a full year', () => {
  assert.equal(formatJalali('2026-03-21'), '۱ فروردین ۱۴۰۵');
  assert.equal(formatJalali('2026-12-24'), '۳ دی ۱۴۰۵');
  assert.equal(formatJalali('2026-12-24', 'short'), '۳ دی');
  const formatter = new Intl.DateTimeFormat('fa-IR-u-nu-latn', {
    calendar: 'persian', year: 'numeric', month: '2-digit', day: '2-digit',
  });
  for (let i = 0; i < 366; i += 1) {
    const d = new Date(Date.UTC(2026, 2, 21) + i * DAY_MS);
    const [jy, jm, jd] = formatter.format(d).split('/').map(Number);
    const converted = gregorianToJalali(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
    assert.deepEqual(converted, { year: jy, month: jm, day: jd }, `failed on ${d.toISOString()}`);
    assert.deepEqual(
      jalaliToGregorian(jy, jm, jd),
      { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() },
      `reverse failed on ${d.toISOString()}`,
    );
  }
  assert.equal(jalaliIsLeap(1403), true);
  assert.equal(jalaliIsLeap(1405), false);
  assert.equal(formatBirthday({ calendar: 'jalali', birthMonth: 10, birthDay: 3, birthYear: '1374' }), '۳ دی ۱۳۷۴');
});

test('Jalali birthdays compute accurate Gregorian celebration dates', () => {
  const born = {
    id: 'j1', calendar: 'jalali', name: 'سارا',
    birthMonth: 10, birthDay: 3, birthYear: '1374',
  };
  assert.equal(nextBirthdayISO(born, '2026-12-24'), '2026-12-24');
  assert.equal(daysUntilBirthday(born, '2026-12-23'), 1);
  assert.equal(nextBirthdayISO(born, '2026-12-25'), '2027-12-24');
  assert.equal(ageOnNextBirthday(born, '2026-12-24'), 31);
  const esfand = { calendar: 'jalali', name: 'تست', birthMonth: 12, birthDay: 30 };
  assert.deepEqual(celebrationDate(esfand, 2026, 'feb28'), { year: 2026, month: 3, day: 20 });
  assert.deepEqual(celebrationDate(esfand, 2026, 'mar1'), { year: 2026, month: 3, day: 21 });
});

test('relative day labels are Persian', () => {
  assert.equal(relativeDayLabel(0), 'امروز');
  assert.equal(relativeDayLabel(1), 'فردا');
  assert.equal(relativeDayLabel(2), 'پس‌فردا');
  assert.equal(relativeDayLabel(10), '۱۰ روز دیگر');
});

test('discount codes are unique against existing codes and prefix-safe', () => {
  let seed = 0;
  const random = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  const codes = new Set();
  for (let i = 0; i < 30; i += 1) {
    const code = generateDiscountCode('bday!', random, [...codes]);
    assert.match(code, /^BDAY-[A-Z2-9]{6}$/);
    assert.ok(!codes.has(code));
    codes.add(code);
  }
});

test('message template renders all placeholders', () => {
  const message = renderMessage(DEFAULT_SETTINGS.template, {
    name: 'سارا',
    code: 'BDAY-ABC234',
    discount: '۱۵٪',
    shopName: 'فروشگاه چام',
  });
  assert.ok(message.includes('سارا'));
  assert.ok(message.includes('BDAY-ABC234'));
  assert.ok(message.includes('۱۵٪'));
  assert.ok(message.includes('فروشگاه چام'));
  assert.ok(!/\{[a-z]+\}/.test(message));
});

test('SMS and WhatsApp links carry normalized phone and message', () => {
  assert.equal(
    smsUri('09123456789', 'تولد مبارک'),
    'sms:989123456789?body=%D8%AA%D9%88%D9%84%D8%AF%20%D9%85%D8%A8%D8%A7%D8%B1%DA%A9',
  );
  assert.ok(smsUri('09123456789', 'hi', { ios: true }).startsWith('sms:989123456789&body=hi'));
  assert.equal(whatsappUri('09123456789', 'hi'), 'https://wa.me/989123456789?text=hi');
});

test('customer validation rejects bad dates/phones and normalizes good ones', () => {
  assert.equal(validateCustomer({ name: '', birthMonth: 1, birthDay: 1 }).ok, false);
  assert.equal(validateCustomer({ name: 'علی', calendar: 'gregorian', birthMonth: 2, birthDay: 30 }).ok, false);
  assert.equal(validateCustomer({ name: 'علی', calendar: 'gregorian', birthMonth: 13, birthDay: 1 }).ok, false);
  assert.equal(validateCustomer({ name: 'علی', calendar: 'gregorian', birthMonth: 12, birthDay: 24, birthYear: '2030' }, '2026-12-24').ok, false);
  assert.equal(validateCustomer({ name: 'علی', calendar: 'gregorian', birthMonth: 12, birthDay: 24, phone: '123' }).ok, false);
  const ok = validateCustomer({
    id: 'a', name: '  سارا ', calendar: 'gregorian', birthMonth: 2, birthDay: 29, birthYear: '', phone: '۰۹۱۲۳۴۵۶۷۸۹',
  }, '2026-12-24');
  assert.equal(ok.ok, true);
  assert.equal(ok.value.name, 'سارا');
  assert.equal(ok.value.birthYear, '');
  assert.equal(ok.value.phone, '989123456789');
});

test('backup validation and merge preserve settings and deduplicate ids', () => {
  const customerA = validateCustomer(customer({ id: 'a', name: 'الف' }), '2026-12-24').value;
  const customerB = validateCustomer(customer({ id: 'b', name: 'ب', birthMonth: 12, birthDay: 25 }), '2026-12-24').value;
  const backup = { app: BACKUP_APP, version: BACKUP_VERSION, settings: { leadDays: '۳', shopName: 'چام' }, customers: [customerA, customerB] };
  const result = validateBackup(backup, '2026-12-24');
  assert.equal(result.ok, true);
  assert.equal(result.value.settings.leadDays, 3);
  assert.equal(result.value.settings.shopName, 'چام');
  assert.equal(validateBackup({ app: 'other', customers: [] }).ok, false);
  assert.equal(validateBackup({ app: BACKUP_APP, customers: [{ name: '', birthMonth: 1, birthDay: 1 }] }).ok, false);
  assert.equal(normalizeSettings({ leadDays: 99, leapRule: 'mar1' }).leadDays, 14);
  assert.equal(mergeCustomers([customerA], [customerA, customerB]).length, 2);
});

test('alertCandidates respects lead window and sorts by urgency', () => {
  const today = customer({ id: 'today', name: 'امروز', birthMonth: 12, birthDay: 24 });
  const tomorrow = customer({ id: 'tomorrow', name: 'فردا', birthMonth: 12, birthDay: 25 });
  const week = customer({ id: 'week', name: 'هفته', birthMonth: 12, birthDay: 30 });
  const past = customer({ id: 'past', name: 'گذشته', birthMonth: 12, birthDay: 20 });
  const list = alertCandidates([week, past, tomorrow, today], '2026-12-24', 7);
  assert.deepEqual(list.map((x) => x.customer.id), ['today', 'tomorrow', 'week']);
  assert.deepEqual(list.map((x) => x.days), [0, 1, 6]);
});
