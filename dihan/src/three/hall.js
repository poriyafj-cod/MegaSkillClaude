import { PIECES } from '../data/pieces'

// ابعاد سالن (متر) — یک راهروی نمایشگاهی با طاق‌های دو طرف و یک طاق بزرگ در انتها
export const HALL = {
  halfWidth: 5.2,
  length: 32,
  halfLength: 16,
  height: 4.6,
  eye: 1.62,
}

const SIDE_NICHE = { w: 3.15, h: 3.35 }
const END_NICHE = { w: 4.6, h: 3.95 }

const LEFT_Z = [-11.7, -7.8, -3.9, 0, 3.9, 7.8, 11.7]
const RIGHT_Z = [-9.75, -5.85, -1.95, 1.95, 5.85, 9.75]

const LEFT = ['qashqai-rug', 'qom-silk', 'kilim-lozi', 'gol-morgh-tableau', 'bronze-relief', 'copper-nut-set', 'firouzeh-vase']
const RIGHT = ['copper-fruit-set', 'lapis-ewer', 'copper-bowl', 'clay-lamp', 'khatam-box', 'khatam-plate']
const HERO = 'isfahan-carpet'

const byId = (id) => PIECES.find((p) => p.id === id)

function makeSlot(piece, { x, z, rotY, niche }) {
  const normal = { x: Math.sin(rotY), z: Math.cos(rotY) }
  const isRug = piece.kind === 'rug'
  const isVessel = piece.kind === 'vessel'

  // اندازهٔ اثر داخل طاق جا داده می‌شود (همان محاسبه‌ای که Niche برای رسم استفاده می‌کند)
  const maxW = niche.w - 0.66
  const maxH = niche.h - (isVessel ? 1.75 : 0.66)
  const aspect = piece.w / piece.h
  let drawW = Math.min(piece.w / 100, maxW)
  let drawH = drawW / aspect
  if (drawH > maxH) {
    drawH = maxH
    drawW = drawH * aspect
  }

  const hangTop = isRug ? niche.h - 0.26 : 0
  const hangY = isRug ? hangTop - drawH / 2 : isVessel ? 0 : niche.h * 0.56
  const centerY = isVessel ? 1.0 + piece.h / 200 : hangY

  return {
    piece,
    pos: { x, y: 0, z },
    rotY,
    normal,
    niche,
    isRug,
    isVessel,
    drawW,
    drawH,
    hangTop,
    hangY,
    centerY,
    size: isVessel ? Math.max(piece.w, piece.h) / 100 : Math.max(drawW, drawH),
  }
}

export const SLOTS = [
  ...LEFT.map((id, i) =>
    makeSlot(byId(id), {
      x: -HALL.halfWidth + 0.02,
      z: LEFT_Z[i],
      rotY: Math.PI / 2,
      niche: SIDE_NICHE,
    })
  ),
  ...RIGHT.map((id, i) =>
    makeSlot(byId(id), {
      x: HALL.halfWidth - 0.02,
      z: RIGHT_Z[i],
      rotY: -Math.PI / 2,
      niche: SIDE_NICHE,
    })
  ),
  makeSlot(byId(HERO), {
    x: 0,
    z: HALL.halfLength - 0.04,
    rotY: Math.PI,
    niche: END_NICHE,
  }),
]

export const SLOT_BY_ID = Object.fromEntries(SLOTS.map((s) => [s.piece.id, s]))

// نقطهٔ ورود بازدیدکننده: نزدیک درِ ورودی، رو به انتهای سالن
export const SPAWN = { x: 0, z: -HALL.halfLength + 1.8, yaw: 0, pitch: 0 }

/** نمای نزدیک هر اثر: دوربین روبه‌روی طاق، به اندازه‌ای که خود اثر قاب شود */
export function pieceView(slot, view = 'front') {
  const { pos, normal, centerY, size, piece, isRug } = slot
  const isVessel = piece.kind === 'vessel'
  const gap = isVessel ? 0.95 : 0.05
  const floorView = view === 'floor' && isRug
  const dist = floorView
    ? Math.min(5.6, Math.max(2.6, size * 1.9))
    : Math.min(7.4, Math.max(1.5, size * 1.85))
  const floorGap = floorView ? 0.45 + (piece.h / 100) * 0.5 : 0
  const look = {
    x: pos.x + normal.x * (gap + floorGap),
    y: floorView ? 0.32 : centerY,
    z: pos.z + normal.z * (gap + floorGap),
  }
  const camY = floorView ? 3.5 : centerY + (isVessel ? 0.2 : 0.05)
  return {
    pos: {
      x: look.x + normal.x * dist,
      y: camY,
      z: look.z + normal.z * dist,
    },
    look,
  }
}

// چند نمای سینمایی برای صفحهٔ خانه و بخش‌های دیگر
export const VIEWS = {
  hero: { pos: [2.75, 2.05, 7.4], look: [-0.5, 2.15, 14.6] },
  ambient: { pos: [1.9, 2.2, -6.2], look: [-0.6, 2.3, 6.5] },
  wide: { pos: [0, 2.4, -12.4], look: [0, 2.2, 10] },
}
