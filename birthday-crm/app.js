import {
  BACKUP_APP,
  BACKUP_VERSION,
  GREGORIAN_MONTHS_FA,
  JALALI_MONTHS,
  ageOnNextBirthday,
  alertCandidates,
  daysInMonth,
  formatBirthday,
  formatJalali,
  formatPhoneDisplay,
  gregorianToJalali,
  jalaliDaysInMonth,
  mergeCustomers,
  normalizeDigits,
  normalizePhone,
  normalizeSettings,
  renderMessage,
  relativeDayLabel,
  smsUri,
  toISODate,
  toPersianDigits,
  validateBackup,
  validateCustomer,
  whatsappUri,
} from './data.js';

const STORAGE_KEY = 'tavalodyar:v1';
const TRANSFER_PREFIX = 'TAVALODYAR1:';

const $ = (id) => document.getElementById(id);
const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[ch]));

let state = { settings: normalizeSettings(null), customers: [] };
let activeTab = 'dashboard';
let searchQuery = '';
let installPrompt = null;
let sendContext = null;
let toastTimer = null;
let audioCtx = null;

function isIos() {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

function toast(message) {
  const box = $('toast');
  box.textContent = message;
  box.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => box.classList.add('hidden'), 3200);
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    const checked = validateBackup(parsed);
    if (!checked.ok) {
      toast('پشتیبان ذخیره‌شده خوانده نشد؛ با دادهٔ خالی شروع شد.');
      return;
    }
    state = { settings: checked.value.settings, customers: checked.value.customers };
  } catch {
    toast('خواندن داده‌های محلی ناموفق بود.');
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      app: BACKUP_APP,
      version: BACKUP_VERSION,
      exportedAt: new Date().toISOString(),
      settings: state.settings,
      customers: state.customers,
    }));
  } catch {
    toast('ذخیره ناموفق بود: حافظهٔ مرورگر پر است یا فعال نیست.');
  }
}

function playBeep() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    audioCtx ||= new AudioContextClass();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;
    for (const offset of [0, 0.24]) {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now + offset);
      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.18, now + offset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.18);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.2);
    }
  } catch {
    // Audio is optional; never break the alert flow.
  }
}

async function requestNotifications() {
  if (!('Notification' in window)) {
    toast('این مرورگر اعلان نمایش نمی‌دهد؛ اپ را باز نگه دارید.');
    return false;
  }
  if (Notification.permission === 'granted') {
    toast('اعلان‌ها فعال‌اند.');
    return true;
  }
  try {
    const permission = await Notification.requestPermission();
    const granted = permission === 'granted';
    toast(granted ? 'اعلان‌ها فعال شدند.' : 'اجازهٔ اعلان داده نشد.');
    updateNotifyButton();
    return granted;
  } catch {
    toast('فعال‌سازی اعلان ممکن نشد. از تنظیمات مرورگر اجازه بدهید.');
    return false;
  }
}

function updateNotifyButton() {
  const granted = 'Notification' in window && Notification.permission === 'granted';
  $('notifyBtn').classList.toggle('on', granted);
  $('notifyBtn').title = granted ? 'اعلان‌ها فعال‌اند' : 'فعال‌سازی اعلان‌ها';
}

function fireAlert(title, body) {
  if (state.settings.notify && 'Notification' in window && Notification.permission === 'granted') {
    try {
      new Notification(title, { body, icon: './icon-192.png', tag: 'tavalodyar-alert' });
    } catch {
      // Some mobile browsers only allow notifications via Push API; in-app alert still runs.
    }
  }
  if (state.settings.sound) playBeep();
  if (navigator.vibrate) navigator.vibrate([180, 90, 180]);
}

function checkAlerts() {
  const todayISO = toISODate();
  const due = alertCandidates(state.customers, todayISO, state.settings.leadDays, state.settings.leapRule);
  const banner = $('alertBanner');
  if (due.length === 0) {
    banner.classList.add('hidden');
  } else {
    const todayCount = due.filter((item) => item.days === 0).length;
    $('alertTitle').textContent = todayCount > 0
      ? `🎂 امروز ${toPersianDigits(todayCount)} تولد دارید!`
      : `📅 ${toPersianDigits(due.length)} تولد در روزهای پیش رو`;
    $('alertSubtitle').textContent = due.slice(0, 3).map((x) => x.customer.name).join('، ') +
      (due.length > 3 ? ' و ...' : '');
    banner.classList.remove('hidden');
  }

  const fresh = due.filter(({ customer }) => !Array.isArray(customer.alertedDates) || !customer.alertedDates.includes(todayISO));
  if (fresh.length === 0) return;
  const names = fresh.map((x) => x.customer.name).join('، ');
  fireAlert(
    fresh.some((x) => x.days === 0) ? '🎂 تولد امروز مشتری' : '📅 یادآوری تولد نزدیک',
    names.length > 120 ? names.slice(0, 117) + '...' : names,
  );
  for (const { customer } of fresh) {
    customer.alertedDates = [...(customer.alertedDates || []), todayISO].slice(-14);
  }
  saveState();
}

function renderHeader() {
  $('todayLabel').textContent = formatJalali(toISODate());
  $('customerCountBadge').textContent = toPersianDigits(state.customers.length);
}

function customerCard(customer, entry, { detailed = false } = {}) {
  const age = ageOnNextBirthday(customer, toISODate(), state.settings.leapRule);
  const chipClass = entry.days === 0 ? 'today' : entry.days <= 3 ? 'soon' : '';
  const sentToday = customer.lastSentAt && customer.lastSentAt.slice(0, 10) === toISODate();
  const phone = normalizePhone(customer.phone);
  const actions = [
    `<button type="button" class="btn btn-primary btn-sm" data-action="send" data-id="${escapeHtml(customer.id)}">🎁 پیام و کد تخفیف</button>`,
    phone ? `<a class="btn btn-outline btn-sm" href="tel:+${escapeHtml(phone)}">📞 تماس</a>` : '',
    `<button type="button" class="btn btn-ghost btn-sm" data-action="edit" data-id="${escapeHtml(customer.id)}">✏️ ویرایش</button>`,
    `<button type="button" class="btn btn-ghost btn-sm" data-action="delete" data-id="${escapeHtml(customer.id)}">🗑</button>`,
  ].join('');

  return `<article class="card ${entry.days === 0 ? 'is-today' : ''} ${sentToday ? 'is-sent' : ''}">
    <div class="card-top">
      <div>
        <h3 class="card-name">${escapeHtml(customer.name)} ${customer.tag ? `<span class="tag">${escapeHtml(customer.tag)}</span>` : ''}</h3>
        <div class="card-meta">
          <span>🎂 ${escapeHtml(formatBirthday(customer))}</span>
          ${age ? `<span>${toPersianDigits(age)} سال${entry.days === 0 ? '' : 'ه می‌شود'}</span>` : ''}
          ${phone ? `<a class="link-chip" href="tel:+${escapeHtml(phone)}">${escapeHtml(formatPhoneDisplay(phone))}</a>` : '<span>بدون شماره</span>'}
          <span>📆 ${escapeHtml(formatJalali(entry.nextDate, 'short'))}</span>
        </div>
      </div>
      <span class="day-chip ${sentToday ? 'sent' : chipClass}">${sentToday ? '✅ ارسال شده امروز' : escapeHtml(relativeDayLabel(entry.days))}</span>
    </div>
    ${customer.note && detailed ? `<p class="card-note">${escapeHtml(customer.note)}</p>` : ''}
    ${sentToday ? `<p class="hint" style="margin:6px 0 0">آخرین کد: <code dir="ltr">${escapeHtml(customer.lastCode || '—')}</code></p>` : ''}
    <div class="card-actions">${actions}</div>
  </article>`;
}

function emptyState(title, text, emoji = '🎈') {
  return `<div class="empty"><span class="empty-emoji" aria-hidden="true">${emoji}</span><strong>${title}</strong><span>${text}</span></div>`;
}

function renderDashboard() {
  const todayISO = toISODate();
  const all = alertCandidates(state.customers, todayISO, 60, state.settings.leapRule);
  const today = all.filter((x) => x.days === 0);
  const upcoming = all.filter((x) => x.days > 0).slice(0, 30);
  const weekCount = state.customers.filter((c) => {
    const d = alertCandidates([c], todayISO, 7, state.settings.leapRule);
    return d.length > 0;
  }).length;

  $('statsGrid').innerHTML = `
    <div class="stat"><div class="stat-value">${toPersianDigits(state.customers.length)}</div><div class="stat-label">کل مشتریان</div></div>
    <div class="stat today"><div class="stat-value">${toPersianDigits(today.length)}</div><div class="stat-label">تولد امروز</div></div>
    <div class="stat week"><div class="stat-value">${toPersianDigits(weekCount)}</div><div class="stat-label">۷ روز آینده</div></div>`;
  $('todayCount').textContent = toPersianDigits(today.length);
  $('upcomingCount').textContent = toPersianDigits(upcoming.length);

  $('todayList').innerHTML = today.length
    ? today.map((entry) => customerCard(entry.customer, entry, { detailed: true })).join('')
    : emptyState('امروز تولدی ثبت نشده است', 'از تب «مشتریان» تاریخ تولدها را وارد کنید تا به‌موقع یادآوری شوید.');

  $('upcomingList').innerHTML = upcoming.length
    ? upcoming.map((entry) => customerCard(entry.customer, entry)).join('')
    : emptyState('تولد نزدیکی در ۶۰ روز آینده نیست', 'فهرست کامل مشتریان در تب «مشتریان» است.');
}

function renderCustomerList() {
  const todayISO = toISODate();
  const query = searchQuery.trim().toLowerCase();
  const entries = alertCandidates(state.customers, todayISO, 365, state.settings.leapRule);
  const filtered = entries.filter(({ customer }) => {
    if (!query) return true;
    return [customer.name, customer.phone, customer.tag, customer.note, formatBirthday(customer)]
      .some((value) => String(value ?? '').toLowerCase().includes(query));
  });
  $('customerList').innerHTML = filtered.length
    ? filtered.map((entry) => customerCard(entry.customer, entry, { detailed: true })).join('')
    : emptyState(
      query ? 'نتیجه‌ای یافت نشد' : 'هنوز مشتری‌ای ثبت نشده است',
      query ? 'عبارت جست‌وجو را تغییر دهید.' : 'روی «＋ مشتری جدید» بزنید و اطلاعات اولین مشتری را وارد کنید.',
      query ? '🔎' : '👥',
    );
}

function syncSettingsForm() {
  const s = state.settings;
  $('settingShopName').value = s.shopName;
  $('settingDiscount').value = s.discount;
  $('settingCodePrefix').value = s.codePrefix;
  $('settingLeadDays').value = String(s.leadDays);
  $('settingLeapRule').value = s.leapRule;
  $('settingTemplate').value = s.template;
  $('settingSound').checked = s.sound;
  $('settingNotify').checked = s.notify;
}

function renderAll() {
  renderHeader();
  renderDashboard();
  renderCustomerList();
  checkAlerts();
}

function switchTab(name) {
  activeTab = name;
  for (const tab of document.querySelectorAll('.tab')) {
    const selected = tab.dataset.tab === name;
    tab.classList.toggle('active', selected);
    tab.setAttribute('aria-selected', String(selected));
  }
  for (const view of document.querySelectorAll('.view')) {
    view.classList.toggle('hidden', view.id !== `view-${name}`);
  }
  if (name === 'settings') syncSettingsForm();
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function openModal(id) { $(id).classList.remove('hidden'); }
function closeModal(id) { $(id).classList.add('hidden'); }

function populateBirthSelects(calendar, keepMonth, keepDay) {
  const months = calendar === 'gregorian' ? GREGORIAN_MONTHS_FA : JALALI_MONTHS;
  const monthSelect = $('customerMonth');
  monthSelect.innerHTML = months.map((name, i) =>
    `<option value="${i + 1}">${toPersianDigits(i + 1)} - ${name}</option>`).join('');
  monthSelect.value = String(Math.min(12, Math.max(1, Number(keepMonth) || 1)));

  const updateDays = () => {
    const month = Number(monthSelect.value);
    const max = calendar === 'gregorian' ? daysInMonth(month) :
      (month === 12 ? 30 : jalaliDaysInMonth(month, 1403));
    const daySelect = $('customerDay');
    daySelect.innerHTML = Array.from({ length: max }, (_, i) =>
      `<option value="${i + 1}">${toPersianDigits(i + 1)}</option>`).join('');
    daySelect.value = String(Math.min(max, Math.max(1, Number(keepDay) || 1)));
  };
  monthSelect.onchange = updateDays;
  updateDays();
}

function openCustomerModal(customer = null) {
  $('customerForm').reset();
  $('customerErrors').classList.add('hidden');
  $('customerId').value = customer?.id || '';
  $('customerName').value = customer?.name || '';
  $('customerCalendar').value = customer?.calendar || 'jalali';
  populateBirthSelects(
    $('customerCalendar').value,
    customer?.birthMonth || 1,
    customer?.birthDay || 1,
  );
  $('customerYear').value = customer?.birthYear || '';
  $('customerPhone').value = customer?.phone ? '0' + customer.phone.slice(2) : '';
  $('customerTag').value = customer?.tag || '';
  $('customerDiscount').value = customer?.discount || '';
  $('customerNote').value = customer?.note || '';
  $('customerModalTitle').textContent = customer ? 'ویرایش مشتری' : 'افزودن مشتری جدید';
  openModal('customerModal');
  $('customerName').focus();
}

function submitCustomer(event) {
  event.preventDefault();
  const existing = state.customers.find((c) => c.id === $('customerId').value);
  const input = {
    id: existing?.id,
    createdAt: existing?.createdAt,
    lastSentAt: existing?.lastSentAt,
    lastCode: existing?.lastCode,
    lastChannel: existing?.lastChannel,
    sentHistory: existing?.sentHistory,
    alertedDates: existing?.alertedDates,
    name: $('customerName').value,
    calendar: $('customerCalendar').value,
    birthMonth: $('customerMonth').value,
    birthDay: $('customerDay').value,
    birthYear: $('customerYear').value,
    phone: $('customerPhone').value,
    tag: $('customerTag').value,
    discount: $('customerDiscount').value,
    note: $('customerNote').value,
  };
  const result = validateCustomer(input);
  if (!result.ok) {
    const box = $('customerErrors');
    box.textContent = result.errors.join(' ');
    box.classList.remove('hidden');
    return;
  }
  const byId = new Map(state.customers.map((c) => [c.id, c]));
  byId.set(result.value.id, result.value);
  state.customers = [...byId.values()];
  saveState();
  closeModal('customerModal');
  renderAll();
  toast(existing ? 'اطلاعات مشتری به‌روز شد.' : 'مشتری اضافه شد.');
}

function deleteCustomer(id) {
  const customer = state.customers.find((c) => c.id === id);
  if (!customer) return;
  if (!confirm(`«${customer.name}» حذف شود؟`)) return;
  state.customers = state.customers.filter((c) => c.id !== id);
  saveState();
  renderAll();
  toast('مشتری حذف شد.');
}

function updateSendLinks() {
  if (!sendContext) return;
  const body = $('sendMessage').value;
  const phone = state.customers.find((c) => c.id === sendContext.customerId)?.phone || '';
  const smsLink = $('sendSmsLink');
  const waLink = $('sendWhatsappLink');
  if (!phone) {
    for (const link of [smsLink, waLink]) {
      link.removeAttribute('href');
      link.setAttribute('aria-disabled', 'true');
      link.style.opacity = '0.5';
    }
    return;
  }
  for (const link of [smsLink, waLink]) {
    link.removeAttribute('aria-disabled');
    link.style.opacity = '';
  }
  smsLink.href = smsUri(phone, body, { ios: isIos() });
  waLink.href = whatsappUri(phone, body);
}

function regenerateCode() {
  if (!sendContext) return;
  const customer = state.customers.find((c) => c.id === sendContext.customerId);
  if (!customer) return;
  const existing = [
    ...state.customers.map((c) => c.lastCode),
    ...(state.customers.flatMap((c) => (c.sentHistory || []).map((h) => h.code))),
  ].filter(Boolean);
  const code = generateDiscountCode(
    state.settings.codePrefix,
    Math.random,
    existing.filter((c) => c !== sendContext.code),
  );
  sendContext.code = code;
  $('sendCode').textContent = code;
  $('sendMessage').value = renderMessage(state.settings.template, {
    name: customer.name,
    code,
    discount: customer.discount || state.settings.discount,
    shopName: state.settings.shopName,
  });
  updateSendLinks();
}

function openSendModal(id) {
  const customer = state.customers.find((c) => c.id === id);
  if (!customer) return;
  sendContext = { customerId: id, code: '', channel: '' };
  $('sendModalTitle').textContent = `پیام تولد: ${customer.name}`;
  regenerateCode();
  openModal('sendModal');
}

async function copyText(text, successMessage = 'کپی شد.') {
  try {
    await navigator.clipboard.writeText(text);
    toast(successMessage);
  } catch {
    const temp = document.createElement('textarea');
    temp.value = text;
    temp.style.position = 'fixed';
    temp.style.opacity = '0';
    document.body.appendChild(temp);
    temp.select();
    try {
      document.execCommand('copy');
      toast(successMessage);
    } catch {
      toast('کپی خودکار ممکن نشد؛ متن را دستی انتخاب کنید.');
    }
    temp.remove();
  }
}

function bytesToBase64(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

function encodeTransfer(backupObj) {
  return TRANSFER_PREFIX + bytesToBase64(new TextEncoder().encode(JSON.stringify(backupObj)));
}

function decodeTransfer(text) {
  const trimmed = String(text ?? '').trim();
  if (!trimmed.startsWith(TRANSFER_PREFIX)) return null;
  return JSON.parse(new TextDecoder().decode(
    Uint8Array.from(atob(trimmed.slice(TRANSFER_PREFIX.length)), (ch) => ch.charCodeAt(0)),
  ));
}

function currentBackup() {
  return {
    app: BACKUP_APP,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    settings: state.settings,
    customers: state.customers,
  };
}

function applyImported(text) {
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    toast('فایل/کد معتبر نیست (JSON خراب است).');
    return false;
  }
  const checked = validateBackup(parsed);
  if (!checked.ok) {
    toast(checked.errors[0]);
    return false;
  }
  state.settings = checked.value.settings;
  state.customers = mergeCustomers(state.customers, checked.value.customers);
  saveState();
  renderAll();
  syncSettingsForm();
  toast(`${toPersianDigits(checked.value.customers.length)} مشتری وارد شد.`);
  return true;
}

function exportBackup() {
  const json = JSON.stringify(currentBackup(), null, 2);
  const url = URL.createObjectURL(new Blob([json], { type: 'application/json;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `tavalodyar-backup-${toISODate()}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast('فایل پشتیبان دانلود شد.');
}

function addSampleCustomers() {
  const today = new Date();
  const samples = [
    { offset: 0, name: 'مشتری نمونه ۱ (تولد امروز)', discount: '۱۵٪' },
    { offset: 1, name: 'مشتری نمونه ۲ (فردا)', discount: '۱۰٪' },
    { offset: 3, name: 'مشتری نمونه ۳ (۳ روز دیگر)', discount: '۲۰٪' },
  ];
  const check = { ok: true, value: [] };
  for (const sample of samples) {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + sample.offset);
    const jalali = gregorianToJalali(date.getFullYear(), date.getMonth() + 1, date.getDate());
    const result = validateCustomer({
      name: sample.name,
      calendar: 'jalali',
      birthMonth: jalali.month,
      birthDay: jalali.day,
      discount: sample.discount,
      tag: 'نمونه',
      note: 'فقط برای آزمایش آلارم و پیامک — حذف کنید.',
    });
    if (result.ok) check.value.push(result.value);
  }
  state.customers = mergeCustomers(state.customers, check.value);
  saveState();
  renderAll();
  toast('۳ مشتری نمونه اضافه شد.');
}

function bindEvents() {
  for (const tab of document.querySelectorAll('.tab')) {
    tab.addEventListener('click', () => switchTab(tab.dataset.tab));
  }
  $('alertAction').addEventListener('click', () => switchTab('dashboard'));
  $('notifyBtn').addEventListener('click', requestNotifications);
  $('installBtn').addEventListener('click', async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    await installPrompt.userChoice;
    installPrompt = null;
    $('installBtn').classList.add('hidden');
  });

  for (const button of document.querySelectorAll('[data-close]')) {
    button.addEventListener('click', () => closeModal(button.dataset.close));
  }
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeModal('customerModal');
      closeModal('sendModal');
    }
  });

  $('addCustomerBtn').addEventListener('click', () => openCustomerModal());
  $('customerForm').addEventListener('submit', submitCustomer);
  $('customerCalendar').addEventListener('change', () => {
    populateBirthSelects($('customerCalendar').value, $('customerMonth').value, $('customerDay').value);
  });
  $('searchInput').addEventListener('input', (event) => {
    searchQuery = event.target.value;
    renderCustomerList();
  });

  document.addEventListener('click', (event) => {
    const target = event.target.closest('[data-action]');
    if (!target) return;
    const { action, id } = target.dataset;
    if (action === 'send') openSendModal(id);
    else if (action === 'edit') openCustomerModal(state.customers.find((c) => c.id === id));
    else if (action === 'delete') deleteCustomer(id);
  });

  $('sendSmsLink').addEventListener('click', () => { if (sendContext) sendContext.channel = 'پیامک'; });
  $('sendWhatsappLink').addEventListener('click', () => { if (sendContext) sendContext.channel = 'واتساپ'; });
  $('regenCodeBtn').addEventListener('click', regenerateCode);
  $('copyCodeBtn').addEventListener('click', () => sendContext && copyText(sendContext.code, 'کد تخفیف کپی شد.'));
  $('copyMessageBtn').addEventListener('click', () => copyText($('sendMessage').value, 'متن پیام کپی شد.'));
  $('sendMessage').addEventListener('input', updateSendLinks);
  $('markSentBtn').addEventListener('click', () => {
    if (!sendContext) return;
    const customer = state.customers.find((c) => c.id === sendContext.customerId);
    if (!customer) return;
    const now = new Date().toISOString();
    customer.lastSentAt = now;
    customer.lastCode = sendContext.code;
    customer.lastChannel = sendContext.channel || 'دستی';
    customer.sentHistory = [
      ...(customer.sentHistory || []),
      { date: now, code: sendContext.code, channel: customer.lastChannel },
    ].slice(-30);
    saveState();
    closeModal('sendModal');
    renderAll();
    toast(`ارسال برای «${customer.name}» ثبت شد.`);
  });

  $('saveSettingsBtn').addEventListener('click', () => {
    state.settings = normalizeSettings({
      ...state.settings,
      shopName: $('settingShopName').value,
      discount: $('settingDiscount').value,
      codePrefix: $('settingCodePrefix').value,
      leadDays: $('settingLeadDays').value,
      leapRule: $('settingLeapRule').value,
      template: $('settingTemplate').value,
      sound: $('settingSound').checked,
      notify: $('settingNotify').checked,
    });
    saveState();
    renderAll();
    toast('تنظیمات ذخیره شد.');
  });
  $('settingNotify').addEventListener('change', (event) => {
    if (event.target.checked) requestNotifications();
  });
  $('testAlarmBtn').addEventListener('click', () => {
    fireAlert('🔔 تست آلارم تولدیار', 'آلارم، صدا و لرزش به‌درستی کار می‌کنند.');
    toast('آلارم تستی پخش شد.');
  });

  $('exportBtn').addEventListener('click', exportBackup);
  $('importBtn').addEventListener('click', () => $('importFile').click());
  $('importFile').addEventListener('change', async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      applyImported(await file.text());
    } catch {
      toast('خواندن فایل ناموفق بود.');
    }
    event.target.value = '';
  });
  $('copyTransferBtn').addEventListener('click', () => {
    copyText(encodeTransfer(currentBackup()), 'کد انتقال کپی شد؛ آن را در دستگاه دیگر بچسبانید.');
  });
  $('pasteTransferBtn').addEventListener('click', () => {
    const value = $('transferBox').value;
    if (!value.trim()) { toast('ابتدا کد انتقال را بچسبانید.'); return; }
    let decoded;
    try {
      decoded = decodeTransfer(value);
    } catch {
      toast('کد انتقال معتبر نیست.');
      return;
    }
    if (!decoded) { toast('کد انتقال معتبر نیست.'); return; }
    applyImported(JSON.stringify(decoded));
  });
  $('sampleBtn').addEventListener('click', addSampleCustomers);
  $('clearBtn').addEventListener('click', () => {
    if (!confirm('همهٔ مشتریان پاک شوند؟ تنظیمات باقی می‌ماند.')) return;
    state.customers = [];
    saveState();
    renderAll();
    toast('همهٔ مشتریان پاک شدند.');
  });
}

function registerPwa() {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    installPrompt = event;
    $('installBtn').classList.remove('hidden');
  });
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

function init() {
  loadState();
  populateBirthSelects('jalali', 1, 1);
  syncSettingsForm();
  updateNotifyButton();
  bindEvents();
  renderAll();
  registerPwa();
  setInterval(checkAlerts, 30_000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) checkAlerts();
  });
  window.addEventListener('focus', checkAlerts);
}

init();
