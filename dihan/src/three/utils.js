import * as THREE from 'three'

/** کمان جناغی ایرانی به‌صورت THREE.Shape (برای اکسترود و برای پنل پشت) */
export function archShape({ w, h, springRatio = 0.6, bottom = 0, top = 0, side = 0 }) {
  const W = w - side * 2
  const H = h - top
  const spring = bottom + (H - bottom) * springRatio
  const s = new THREE.Shape()
  s.moveTo(-W / 2, bottom)
  s.lineTo(-W / 2, spring)
  s.quadraticCurveTo(-W / 2, H * 0.97, 0, H)
  s.quadraticCurveTo(W / 2, H * 0.97, W / 2, spring)
  s.lineTo(W / 2, bottom)
  s.lineTo(-W / 2, bottom)
  return s
}

export function archFrameShape(w, h, border) {
  const outer = archShape({ w, h })
  const hole = archShape({ w, h, side: border, top: border * 1.15, bottom: border * 0.35 })
  outer.holes.push(hole)
  return outer
}

/** هالهٔ نور گرم که پشت هر اثر روی دیوار می‌نشیند */
export function makeGlowTexture() {
  const size = 256
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  grad.addColorStop(0, 'rgba(255,226,176,0.95)')
  grad.addColorStop(0.35, 'rgba(226,166,96,0.42)')
  grad.addColorStop(0.7, 'rgba(120,80,40,0.12)')
  grad.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, size, size)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/** سایهٔ نرم زیر پایه‌ها */
export function makeShadowTexture() {
  const size = 256
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')
  const grad = g.createRadialGradient(size / 2, size / 2, size * 0.06, size / 2, size / 2, size / 2)
  grad.addColorStop(0, 'rgba(0,0,0,0.72)')
  grad.addColorStop(0.55, 'rgba(0,0,0,0.28)')
  grad.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, size, size)
  return new THREE.CanvasTexture(c)
}

/** الگوی برش‌های ستاره‌ای چراغ سفالی */
export function makeLampPattern() {
  const size = 512
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')
  g.fillStyle = '#000'
  g.fillRect(0, 0, size, size)
  g.fillStyle = '#fff'
  const rows = 9
  const cols = 7
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const x = ((j + (i % 2 ? 0.5 : 0)) / cols) * size + 12
      const y = (i / rows) * size + 12
      star(g, x, y, 9, 4.2, i % 3 ? 0.5 : 0.25)
    }
  }
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(2, 1.4)
  return tex
}

function star(g, cx, cy, outer, inner, alpha) {
  g.globalAlpha = 0.55 + alpha
  g.beginPath()
  for (let k = 0; k < 8; k++) {
    const r = k % 2 === 0 ? outer : inner
    const a = (k / 8) * Math.PI * 2
    const x = cx + Math.cos(a) * r
    const y = cy + Math.sin(a) * r
    k === 0 ? g.moveTo(x, y) : g.lineTo(x, y)
  }
  g.closePath()
  g.fill()
  g.globalAlpha = 1
}

/** نقش قلم‌زنی برای برجستگی سطح مس (bump) */
export function makeEngraveTexture() {
  const size = 512
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')
  g.fillStyle = '#808080'
  g.fillRect(0, 0, size, size)
  g.strokeStyle = '#d8d8d8'
  g.lineWidth = 3
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 6; col++) {
      const x = col * (size / 6) + (row % 2 ? size / 12 : 0)
      const y = row * (size / 6)
      flower(g, x, y, size / 14)
    }
  }
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(3, 2)
  return tex
}

function flower(g, cx, cy, r) {
  g.beginPath()
  for (let k = 0; k <= 32; k++) {
    const a = (k / 32) * Math.PI * 2
    const rr = r * (0.55 + 0.45 * Math.abs(Math.cos(a * 5)))
    const x = cx + Math.cos(a) * rr
    const y = cy + Math.sin(a) * rr * 0.8
    k === 0 ? g.moveTo(x, y) : g.lineTo(x, y)
  }
  g.stroke()
  g.beginPath()
  g.arc(cx, cy, r * 0.22, 0, Math.PI * 2)
  g.stroke()
}

/** فرش راهرو: نقش هندسی ساده برای کف گالری */
export function makeRunnerTexture() {
  const w = 256
  const h = 2048
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d')
  g.fillStyle = '#2a1420'
  g.fillRect(0, 0, w, h)

  // حاشیه‌ها
  g.fillStyle = '#5d2a24'
  g.fillRect(0, 0, w, 26)
  g.fillRect(0, h - 26, w, 26)
  g.fillRect(0, 0, 22, h)
  g.fillRect(w - 22, 0, 22, h)
  g.strokeStyle = '#c9a227'
  g.lineWidth = 2
  g.strokeRect(30, 34, w - 60, h - 68)
  g.strokeRect(38, 42, w - 76, h - 84)

  // لوزی‌های تکرارشونده
  g.strokeStyle = 'rgba(201,162,39,0.55)'
  g.lineWidth = 2
  const step = 180
  for (let y = step / 2; y < h; y += step) {
    g.save()
    g.translate(w / 2, y)
    g.beginPath()
    g.moveTo(0, -70)
    g.lineTo(46, 0)
    g.lineTo(0, 70)
    g.lineTo(-46, 0)
    g.closePath()
    g.stroke()
    g.beginPath()
    g.moveTo(0, -34)
    g.lineTo(22, 0)
    g.lineTo(0, 34)
    g.lineTo(-22, 0)
    g.closePath()
    g.stroke()
    g.fillStyle = 'rgba(120,60,45,0.5)'
    g.fillRect(-60, -82, 120, 6)
    g.restore()
  }

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}
