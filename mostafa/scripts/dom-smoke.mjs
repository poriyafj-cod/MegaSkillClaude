// Headless DOM smoke test: run the real site.js inside jsdom and assert the UI it builds.
//   node scripts/dom-smoke.mjs
import {readFileSync} from "node:fs";
import path from "node:path";
import {JSDOM} from "jsdom";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const html = readFileSync(path.join(ROOT, "index.html"), "utf8");

const dom = new JSDOM(html, {url: "https://mostafa-model.vercel.app/index.html", pretendToBeVisual: true});
const {window} = dom;

window.matchMedia = query => ({
  matches: false,
  media: query,
  addEventListener() {},
  removeEventListener() {},
  addListener() {},
  removeListener() {},
});
window.IntersectionObserver = class {
  constructor(callback) { this.callback = callback; }
  observe(target) { this.callback([{isIntersecting: true, target}], this); }
  unobserve() {}
  disconnect() {}
};
window.ResizeObserver = class { observe() {} disconnect() {} };
window.HTMLCanvasElement.prototype.getContext = () => null;

globalThis.window = window;
globalThis.document = window.document;
Object.defineProperty(globalThis, "location", {value: window.location, configurable: true});
globalThis.matchMedia = window.matchMedia;
globalThis.IntersectionObserver = window.IntersectionObserver;
globalThis.ResizeObserver = window.ResizeObserver;
globalThis.requestAnimationFrame = window.requestAnimationFrame.bind(window);
globalThis.cancelAnimationFrame = window.cancelAnimationFrame.bind(window);
globalThis.getComputedStyle = window.getComputedStyle.bind(window);
globalThis.FormData = window.FormData;

const failures = [];
const check = (cond, message) => {
  console.log(`  ${cond ? "✓" : "✗"} ${message}`);
  if (!cond) failures.push(message);
};

console.log("\n== site.js smoke test (jsdom)");
await import(path.join(ROOT, "assets/js/site.js"));

const doc = window.document;
check(!!doc.querySelector("header.header"), "header mounted");
check(doc.querySelectorAll(".nav a").length === 4, "desktop nav has 4 links");
check(!!doc.querySelector("#mobile-menu .menu__link"), "mobile menu mounted");
check(!!doc.querySelector("footer.footer .footer__bottom"), "footer mounted");
check(!!doc.querySelector(".progress__bar"), "scroll progress mounted");
await new Promise(resolve => setTimeout(resolve, 400));
check(doc.querySelectorAll("[data-reveal].is-in").length >= 5, "reveal elements resolved in (delay-aware)");

const faces = [...doc.querySelectorAll(".cf-face")];
const front = faces.filter(face => face.classList.contains("is-front"));
check(faces.length === 6, "coverflow has 6 faces");
check(front.length === 1, "exactly one coverflow face is active");
check(faces.every(face => face.style.getPropertyValue("--face-rot") !== ""), "3D face transforms applied");
const offsetFace = faces.find(face => face.style.getPropertyValue("--face-x") !== "");
check(!!offsetFace && offsetFace.style.getPropertyValue("--face-x") !== "0px", "neighbouring frames are fanned sideways (--face-x)");
check(faces.filter(face => face.classList.contains("is-hidden")).length === 0, "no face hidden while all are within view");
check(doc.querySelectorAll(".cf-dot.is-active").length === 1, "one active dot");

const next = doc.querySelector("[data-cf-next]");
next.dispatchEvent(new window.MouseEvent("click", {bubbles: true}));
const activeAfter = doc.querySelector(".cf-face.is-front");
check(activeAfter === faces[3], "next button advances to face 4");

const openBtn = doc.querySelector("[data-menu-open]");
openBtn.dispatchEvent(new window.MouseEvent("click", {bubbles: true}));
check(doc.querySelector("#mobile-menu").classList.contains("is-open"), "menu opens");
doc.dispatchEvent(new window.KeyboardEvent("keydown", {key: "Escape", bubbles: true}));
check(!doc.querySelector("#mobile-menu").classList.contains("is-open"), "Escape closes menu");

console.log(`\n${failures.length ? `FAILED (${failures.length})` : "ALL SMOKE CHECKS PASSED"}\n`);
process.exitCode = failures.length ? 1 : 0;
