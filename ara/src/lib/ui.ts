/** Tiny DOM helpers shared by islands and enhancers. */

export const motionOff = (): boolean => {
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return (
    document.documentElement.classList.contains('motion-off') ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    Boolean(conn?.saveData)
  );
};

export const qs = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document): T | null =>
  root.querySelector<T>(sel);

export const qsa = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document): T[] =>
  [...root.querySelectorAll<T>(sel)];

let toastEl: HTMLElement | null = null;
let toastTimer = 0;

export function toast(msg: string): void {
  if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.className = 'ara-toast';
    toastEl.setAttribute('role', 'status');
    toastEl.setAttribute('aria-live', 'polite');
    document.body.appendChild(toastEl);
  }
  toastEl.textContent = msg;
  toastEl.classList.add('is-on');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl?.classList.remove('is-on'), 2400);
}

export function copyText(text: string): void {
  const done = () => toast('کپی شد ✓');
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).then(done).catch(fallback);
  } else fallback();
  function fallback() {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      done();
    } catch {
      toast('کپی ممکن نشد؛ متن را دستی انتخاب کن');
    }
    ta.remove();
  }
}

/** Escape closes any open overlay — one global listener for all islands. */
export function onEscape(fn: () => void): () => void {
  const h = (e: KeyboardEvent) => {
    if (e.key === 'Escape') fn();
  };
  document.addEventListener('keydown', h);
  return () => document.removeEventListener('keydown', h);
}

/** Keep Tab focus inside a container while it is open. */
export function trapFocus(container: HTMLElement, active: boolean): () => void {
  const h = (e: KeyboardEvent) => {
    if (e.key !== 'Tab' || !active) return;
    const f = container.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    if (!f.length) return;
    const first = f[0];
    const last = f[f.length - 1];
    const el = document.activeElement as HTMLElement | null;
    if (e.shiftKey && (el === first || !container.contains(el))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && el === last) {
      e.preventDefault();
      first.focus();
    }
  };
  document.addEventListener('keydown', h);
  return () => document.removeEventListener('keydown', h);
}
