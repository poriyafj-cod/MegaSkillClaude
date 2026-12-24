import { useEffect, useRef, useState } from 'react'
import { PIECES, faMoney } from '../data/pieces'
import { controls } from '../three/controls'
import { CloseIcon, ArrowIcon } from './Icons'

function Joystick() {
  const area = useRef(null)
  const [knob, setKnob] = useState({ x: 0, y: 0 })
  const [active, setActive] = useState(false)

  const apply = (e) => {
    const r = area.current?.getBoundingClientRect()
    if (!r) return
    const cx = r.left + r.width / 2
    const cy = r.top + r.height / 2
    const x = Math.max(-1, Math.min(1, (e.clientX - cx) / (r.width / 2)))
    const y = Math.max(-1, Math.min(1, (e.clientY - cy) / (r.height / 2)))
    setKnob({ x, y })
    controls.joy.x = x
    controls.joy.y = y
  }

  const end = () => {
    setActive(false)
    setKnob({ x: 0, y: 0 })
    controls.joy.x = 0
    controls.joy.y = 0
  }

  return (
    <div
      className={`joy${active ? ' is-active' : ''}`}
      ref={area}
      data-ui
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        setActive(true)
        apply(e)
      }}
      onPointerMove={(e) => active && apply(e)}
      onPointerUp={end}
      onPointerCancel={end}
      role="group"
      aria-label="حرکت"
    >
      <span className="joy-ring" />
      <span className="joy-knob" style={{ transform: `translate(${knob.x * 26}px, ${knob.y * 26}px)` }} />
      <span className="joy-hint">راه‌رفتن</span>
    </div>
  )
}

export default function HallHud({ hovered, onOpen, live = true }) {
  const [showHint, setShowHint] = useState(true)
  const [showList, setShowList] = useState(!live)
  const piece = hovered ? PIECES.find((p) => p.id === hovered) : null

  useEffect(() => {
    const t = setTimeout(() => setShowHint(false), 7000)
    return () => clearTimeout(t)
  }, [])

  return (
    <div className="hud" data-ui>
      <div className="hud-top">
        <a className="hud-brand" href="#/">
          <span className="brand-fa">دیهان</span>
          <span className="brand-latin">Hall</span>
        </a>
        <div className="hud-top-actions">
          <button className="hud-btn" onClick={() => setShowList((v) => !v)}>
            فهرست آثار
          </button>
          <a className="hud-btn" href="#/">
            خروج از نمایشگاه
          </a>
        </div>
      </div>

      <div className="hud-cross" aria-hidden="true">
        <span className={piece ? 'dot on' : 'dot'} />
      </div>

      {!live && (
        <div className="hud-notice">
          <b>مرورگر شما نمایش سه‌بعدی را اجرا نکرد</b>
          <span>
            سالن قدم‌زدنی نیاز به WebGL دارد یا در حالت کم‌مصرف غیرفعال شده است. می‌توانید همهٔ
            آثار را از فهرست کنار یا فروشگاه ببینید.
          </span>
          <div className="row" style={{ gap: 8, justifyContent: 'center' }}>
            <button className="btn btn-gold btn-sm" onClick={() => setShowList(true)}>
              فهرست ۱۴ اثر
            </button>
            <a className="btn btn-ghost btn-sm" href="#/shop">
              فروشگاه
            </a>
          </div>
        </div>
      )}

      {live && showHint && (
        <div className="hud-hint">
          <b>در نمایشگاه قدم بزنید</b>
          <span>کشیدن ماوس: چرخش سر · W/A/S/D یا کلیدهای جهت: راه‌رفتن · Shift: دویدن · E: دیدن اثر</span>
        </div>
      )}

      {piece && (
        <div className="hud-card">
          <div className="hud-card-media">
            <img src={piece.image} alt="" />
          </div>
          <div className="hud-card-body">
            <h3>{piece.name}</h3>
            <p>
              {piece.origin} · {piece.dims}
            </p>
            <span className="hud-price">
              {faMoney(piece.price)} <small>نمونه</small>
            </span>
          </div>
          <button className="btn btn-gold btn-sm" onClick={() => onOpen(piece.id)}>
            دیدن از نزدیک
            <ArrowIcon width={16} height={16} />
          </button>
        </div>
      )}

      {live && <Joystick />}

      <div className="hud-foot">
        <span>۱۴ اثر · ۱۳ طاق کنار + طاق انتهای سالن</span>
        <span>
          {!live
            ? 'نسخهٔ ثابت'
            : piece
              ? 'برای ورود، کلیک یا E'
              : 'نشانه‌گر وسط صفحه را روی اثر بگیرید'}
        </span>
      </div>

      {showList && (
        <div className="hud-list" data-ui>
          <div className="hud-list-head">
            <h3>۱۴ اثر نمایشگاه</h3>
            <button className="icon-btn" onClick={() => setShowList(false)} aria-label="بستن">
              <CloseIcon />
            </button>
          </div>
          <div className="hud-list-body">
            {PIECES.map((p, i) => (
              <button key={p.id} className="hud-list-item" onClick={() => onOpen(p.id)}>
                <span className="n">{new Intl.NumberFormat('fa-IR').format(i + 1)}</span>
                <span className="t">
                  <b>{p.name}</b>
                  <small>
                    {p.origin} · {p.dims}
                  </small>
                </span>
                <img src={p.image} alt="" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
