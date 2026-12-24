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
  '#/hall',
  '#/salon',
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

  // هندسهٔ نمایشگاه: هر ۱۴ اثر باید جای مشخصی روی دیوار داشته باشند
  const hall = await server.ssrLoadModule('/src/three/hall.js')
  const { HALL, SLOTS, SPAWN, pieceView } = hall
  const seen = new Set()
  for (const slot of SLOTS) {
    const id = slot.piece.id
    if (seen.has(id)) throw new Error(`slot duplicated: ${id}`)
    seen.add(id)
    if (Math.abs(slot.pos.x) > HALL.halfWidth || Math.abs(slot.pos.z) > HALL.halfLength)
      throw new Error(`slot outside hall: ${id}`)
    const maxW = slot.niche.w - 0.66
    const maxH = slot.niche.h - (slot.piece.kind === 'vessel' ? 1.75 : 0.66)
    if (maxW <= 0.3 || maxH <= 0.3) throw new Error(`niche too small for ${id}`)
    for (const v of ['front', 'back', 'floor']) {
      const cam = pieceView(slot, v).pos
      if (Math.abs(cam.x) > HALL.halfWidth - 0.2) throw new Error(`view camera inside wall ${id}/${v}`)
      if (Math.abs(cam.z) > HALL.halfLength - 0.2) throw new Error(`view camera behind wall ${id}/${v}`)
      if (!(cam.y > 0.2 && cam.y < HALL.height - 0.1)) throw new Error(`view camera height ${id}/${v}`)
    }
  }
  if (seen.size !== 14) throw new Error(`hall only shows ${seen.size} pieces`)
  if (Math.abs(SPAWN.x) > HALL.halfWidth - 0.8 || Math.abs(SPAWN.z) > HALL.halfLength - 0.9)
    throw new Error('spawn outside walkable bounds')

  // طاق‌های هم‌دیوار نباید روی هم بیفتند
  for (const side of [-1, 1]) {
    const zs = SLOTS.filter((s) => Math.sign(s.pos.x) === side).map((s) => s.pos.z).sort((a, b) => a - b)
    for (let i = 1; i < zs.length; i++) {
      if (zs[i] - zs[i - 1] < 3.15) throw new Error(`niches overlap on side ${side}`)
    }
  }
  console.log('hall ok —', seen.size, 'pieces,', SLOTS.length, 'niches')

  // ماژول صحنه باید بدون خطا ایمپورت شود (بدون رندر WebGL)
  console.log('scene module ok:', typeof Scene === 'function')
} catch (err) {
  failed++
  console.error('smoke failed:', err)
} finally {
  await server.close()
}

process.exit(failed ? 1 : 0)
