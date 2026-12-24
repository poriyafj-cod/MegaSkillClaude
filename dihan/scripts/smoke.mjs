// بررسی دودی: رندر سمت سرور همهٔ مسیرها بدون مرورگر
// اجرا: node scripts/smoke.mjs
import { createServer } from 'vite'
import React from 'react'
import { renderToString } from 'react-dom/server'

const noop = () => {}
const makeEl = () => ({
  style: {},
  setAttribute: noop,
  appendChild: noop,
  getContext: () => null,
  classList: { add: noop, remove: noop, toggle: noop, contains: () => false },
  addEventListener: noop,
  removeEventListener: noop,
})

global.window = {
  location: { hash: '#/', pathname: '/' },
  matchMedia: () => ({ matches: false, addEventListener: noop, removeEventListener: noop, addListener: noop }),
  addEventListener: noop,
  removeEventListener: noop,
  scrollTo: noop,
  innerWidth: 1440,
  innerHeight: 900,
  devicePixelRatio: 1,
  requestAnimationFrame: (cb) => setTimeout(() => cb(0), 16),
  cancelAnimationFrame: noop,
  localStorage: {
    getItem: () => null,
    setItem: noop,
    removeItem: noop,
  },
  navigator: { hardwareConcurrency: 8, clipboard: { writeText: async () => {} } },
}
global.document = {
  documentElement: { classList: { toggle: noop, add: noop, remove: noop } },
  body: { style: {} },
  createElement: makeEl,
  addEventListener: noop,
  removeEventListener: noop,
  querySelectorAll: () => [],
  getElementById: () => makeEl(),
}
Object.defineProperty(global, 'navigator', { value: global.window.navigator, configurable: true })
global.localStorage = global.window.localStorage
global.matchMedia = global.window.matchMedia
global.requestAnimationFrame = global.window.requestAnimationFrame

const routes = [
  '#/',
  '#/shop',
  '#/piece/isfahan-carpet',
  '#/piece/clay-lamp',
  '#/piece/khatam-box',
  '#/about',
  '#/contact',
  '#/piece/does-not-exist',
]

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
let failed = 0

try {
  const { default: App } = await server.ssrLoadModule('/src/App.jsx')
  const { default: Scene } = await server.ssrLoadModule('/src/three/Scene.jsx')
  const pieces = await server.ssrLoadModule('/src/data/pieces.js')

  // دادهٔ سالم؟
  const ids = new Set(pieces.PIECES.map((p) => p.id))
  if (ids.size !== 14) throw new Error(`expected 14 pieces, got ${ids.size}`)
  for (const p of pieces.PIECES) {
    if (!p.name || !p.price || !p.texture || !p.image) throw new Error(`piece ${p.id} incomplete`)
    if (!p.details?.length || !p.faq?.length) throw new Error(`piece ${p.id} missing details/faq`)
  }
  console.log('data ok —', ids.size, 'pieces')

  for (const hash of routes) {
    window.location.hash = hash
    try {
      const html = renderToString(React.createElement(App))
      const len = html.length
      if (len < 500) throw new Error('html too short: ' + len)
      console.log(`render ok  ${hash.padEnd(28)} ${len} bytes`)
    } catch (err) {
      failed++
      console.error(`render FAIL ${hash}:`, err.message)
    }
  }

  // ماژول صحنه باید بدون خطا ایمپورت شود (بدون رندر WebGL)
  console.log('scene module ok:', typeof Scene === 'function')
} catch (err) {
  failed++
  console.error('smoke failed:', err)
} finally {
  await server.close()
}

process.exit(failed ? 1 : 0)
