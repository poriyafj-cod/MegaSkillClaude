/** ARA storefront bootstrap: islands (cart/search/order) + enhancers + smooth scroll + scenes. */
import Lenis from 'lenis';
import { mountCart } from './islands/Cart';
import { mountSearch } from './islands/Search';
import { mountOrderSummary } from './islands/OrderSummary';
import { initEnhancements } from './lib/enhance';
import { motionOff } from './lib/ui';
import { ensureScenes } from './scenes';

declare global {
  interface Window {
    araScroll?: {
      stop(): void;
      start(): void;
      setEnabled(on: boolean): void;
    };
    araScenes?: { ensure(): void };
  }
}

let lenis: Lenis | null = null;
let lenisRaf = 0;

function startLenis(): void {
  if (lenis || motionOff()) return;
  lenis = new Lenis({
    lerp: 0.11,
    wheelMultiplier: 1,
    touchMultiplier: 1.6,
    anchors: false,
  });
  document.documentElement.classList.add('lenis-active');
  const loop = (time: number) => {
    lenis?.raf(time);
    lenisRaf = requestAnimationFrame(loop);
  };
  lenisRaf = requestAnimationFrame(loop);
}

function stopLenis(): void {
  if (!lenis) return;
  cancelAnimationFrame(lenisRaf);
  lenis.destroy();
  lenis = null;
  document.documentElement.classList.remove('lenis-active');
}

window.araScroll = {
  stop: () => lenis?.stop(),
  start: () => lenis?.start(),
  setEnabled: (on: boolean) => (on ? startLenis() : stopLenis()),
};
window.araScenes = { ensure: ensureScenes };

if (!motionOff()) startLenis();

initEnhancements();
mountCart();
mountSearch();
mountOrderSummary();
if (!motionOff()) ensureScenes();
