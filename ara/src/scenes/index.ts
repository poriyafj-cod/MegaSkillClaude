/** Scroll-driven garment scenes: hero (scroll + tilt), story (morph tee→tank→crop), product (360°). */
import { mountGarment, type MountOpts } from './scene';
import { FORM_ORDER, PRESETS, hexRgb, lerpParams, type Form } from './garment';
import { qs, qsa, toast } from '../lib/ui';
import { bySlug } from '../lib/data';

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (t: number) => t * t * (3 - 2 * t);

/* ---------------- hero ---------------- */
function initHero(): void {
  const canvas = qs<HTMLCanvasElement>('[data-hero-canvas]');
  const section = canvas?.closest('.hero');
  if (!canvas || !section) return;
  const opts: MountOpts = {
    canvas,
    interactive: true,
    onLive: () => {
      canvas.classList.add('is-live');
      canvas.parentElement?.classList.add('has3d');
    },
    getState: (t) => {
      const rect = section.getBoundingClientRect();
      const p = clamp01(-rect.top / Math.max(1, rect.height * 0.8));
      const sway = Math.sin(t * 0.7) * 0.045;
      return {
        params: PRESETS.crop,
        tint: hexRgb('#232328'),
        rotY: -0.5 + p * 1.75 + sway + t * 0.03,
        rotX: 0.13 - p * 0.2,
        y: 0.04 + p * 0.55,
        scale: 1.06 - p * 0.15,
      };
    },
  };
  mountGarment(opts);
}

/* ---------------- story (scrolly morph) ---------------- */
function initStory(): void {
  const canvas = qs<HTMLCanvasElement>('[data-story-canvas]');
  const section = canvas?.closest<HTMLElement>('.story');
  if (!canvas || !section) return;
  const steps = qsa<HTMLElement>('[data-step]', section);
  const bar = qs<HTMLElement>('[data-story-progress]', section);
  let lastActive = -1;
  let lastWidth = -1;

  const opts: MountOpts = {
    canvas,
    interactive: true,
    onLive: () => {
      canvas.classList.add('is-live');
      canvas.parentElement?.classList.add('has3d');
    },
    getState: (t) => {
      const rect = section.getBoundingClientRect();
      const span = Math.max(1, rect.height - window.innerHeight);
      const p = clamp01(-rect.top / span);

      const seg = p * (FORM_ORDER.length - 1); // 0..2
      const i = Math.min(FORM_ORDER.length - 2, Math.floor(seg));
      const f = smooth(seg - i);
      const params = lerpParams(PRESETS[FORM_ORDER[i]], PRESETS[FORM_ORDER[i + 1]], f);

      const active = p < 0.34 ? 0 : p < 0.68 ? 1 : 2;
      if (active !== lastActive) {
        lastActive = active;
        steps.forEach((el, k) => el.classList.toggle('is-active', k === active));
      }
      const width = Math.round(p * 100);
      if (bar && width !== lastWidth) {
        lastWidth = width;
        bar.style.width = `${width}%`;
      }

      return {
        params,
        tint: hexRgb('#E8DFD0'),
        rotY: -0.45 + p * Math.PI * 2.4 + Math.sin(t * 0.4) * 0.03,
        rotX: 0.12 * Math.sin(p * Math.PI),
        y: 0,
        scale: 1.04,
      };
    },
  };
  mountGarment(opts);
}

/* ---------------- product page 3D ---------------- */
export const productScene = {
  form: 'crop' as Form,
  tint: hexRgb('#17171A') as [number, number, number],
};

export function setProductScene(slug: string, colorHex?: string): void {
  const p = bySlug(slug);
  if (p) productScene.form = p.form;
  if (colorHex) productScene.tint = hexRgb(colorHex);
}

function initProduct(): void {
  const canvas = qs<HTMLCanvasElement>('[data-product-canvas]');
  const stage = canvas?.closest<HTMLElement>('.p-stage');
  const toggle = qs<HTMLButtonElement>('[data-toggle-3d]');
  const note = qs<HTMLElement>('[data-3d-note]');
  const page = qs<HTMLElement>('[data-product-page]');
  if (!canvas || !stage || !toggle || !page) return;

  if (page.dataset.slug) setProductScene(page.dataset.slug);

  let handle: { destroy(): void } | null = null;
  let failed = false;

  const ensure = (): boolean => {
    if (handle) return true;
    if (failed) return false;
    handle = mountGarment({
      canvas,
      interactive: true,
      getState: (t) => ({
        params: PRESETS[productScene.form],
        tint: productScene.tint,
        rotY: t * 0.55,
        rotX: 0.12,
        y: 0,
        scale: 1.08,
        hidden: !stage.classList.contains('show-3d'),
      }),
      onLive: () => canvas.classList.add('is-live'),
    });
    if (!handle) {
      failed = true;
      return false;
    }
    return true;
  };

  toggle.addEventListener('click', () => {
    if (!stage.classList.contains('show-3d')) {
      if (!ensure()) {
        toast('نمای سه‌بعدی در این مرورگر در دسترس نیست');
        return;
      }
      stage.classList.add('show-3d');
      toggle.setAttribute('aria-pressed', 'true');
      if (note) note.hidden = false;
    } else {
      stage.classList.remove('show-3d');
      toggle.setAttribute('aria-pressed', 'false');
      if (note) note.hidden = true;
    }
  });
}

/* ---------------- lookbook depth strip ---------------- */
function initLookDepth(): void {
  const strip = qs<HTMLElement>('[data-look-strip]');
  if (!strip) return;
  const cards = qsa<HTMLElement>('[data-look-card]', strip);
  let ticking = false;
  const update = () => {
    ticking = false;
    if (document.documentElement.classList.contains('motion-off')) return;
    const cx = window.innerWidth / 2;
    for (const card of cards) {
      const r = card.getBoundingClientRect();
      if (r.right < -80 || r.left > window.innerWidth + 80) continue;
      const d = (r.left + r.width / 2 - cx) / cx;
      const c = Math.max(-1.4, Math.min(1.4, d));
      card.style.setProperty('--ry', (-c * 12).toFixed(2));
      card.style.setProperty('--tz', ((1 - Math.min(1, Math.abs(c))) * 22).toFixed(1));
    }
  };
  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };
  strip.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();
}

let booted = false;

/** Idempotent: mounted at boot when motion is allowed, or later via the footer toggle. */
export function ensureScenes(): void {
  if (booted) return;
  booted = true;
  initHero();
  initStory();
  initProduct();
  initLookDepth();
}
