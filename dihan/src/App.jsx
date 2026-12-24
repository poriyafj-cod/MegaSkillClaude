import { Component, useEffect, useMemo, useState } from 'react'
import Scene from './three/Scene'
import { byId, PIECES } from './data/pieces'
import { go, useCart, useDeviceProfile, useRoute } from './lib/hooks'
import { Header, Footer, CartDrawer } from './ui/Chrome'
import Home from './pages/Home'
import Shop from './pages/Shop'
import Piece from './pages/Piece'
import About from './pages/About'
import Contact from './pages/Contact'
import HallHud from './ui/HallHud'

class SceneBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(err) {
    console.warn('WebGL scene failed:', err?.message)
    this.props.onFail?.()
  }
  render() {
    if (this.state.failed) return null
    return this.props.children
  }
}

function Backdrop() {
  return (
    <div className="scene-layer static-backdrop" aria-hidden="true">
      <img src="/tex/isfahan-carpet.webp" alt="" />
      <div className="static-veil" />
    </div>
  )
}

export default function App() {
  const route = useRoute()
  const device = useDeviceProfile()
  const cart = useCart()
  const [hovered, setHovered] = useState(null)
  const [view, setView] = useState('front')
  const [spin, setSpin] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [motion, setMotion] = useState(true)
  const [sceneReady, setSceneReady] = useState(false)
  const [sceneDead, setSceneDead] = useState(false)

  useEffect(() => {
    setMotion(device.motion)
  }, [device.motion])

  useEffect(() => {
    document.documentElement.classList.toggle('motion-off', !motion)
  }, [motion])

  useEffect(() => {
    setHovered(null)
    if (route.name !== 'piece') {
      setSpin(false)
      setView('front')
    }
    document.body.style.overflow = route.name === 'hall' ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [route.name])

  useEffect(() => {
    setCartOpen(false)
  }, [route])

  const piece = route.name === 'piece' ? byId(route.id) : null

  const mode = useMemo(() => {
    if (route.name === 'piece') return 'piece'
    if (route.name === 'hall') return 'walk'
    if (route.name === 'shop' || route.name === 'about' || route.name === 'contact') return 'ambient'
    return 'hero'
  }, [route.name])

  const onSalon = () => go('#/hall')
  const openPiece = (id) => go(`#/piece/${id}`)
  const isHall = route.name === 'hall'

  // اگر صحنه تا ۵ ثانیه فریم نداد، به پشت‌زمینهٔ ایستا برمی‌گردیم
  useEffect(() => {
    if (sceneReady) return
    const t = setTimeout(() => setSceneDead(true), 12000)
    return () => clearTimeout(t)
  }, [sceneReady])

  const showScene = device.webgl && motion && !sceneDead

  return (
    <div className={`app${isHall ? ' hall-route' : ''}`}>
      {showScene ? (
        <SceneBoundary onFail={() => setSceneDead(true)}>
          <Scene
            mode={mode}
            focusId={piece ? piece.id : null}
            view={view}
            spin={spin}
            onHover={(id) => setHovered(id)}
            onOpen={openPiece}
            onReady={() => setSceneReady(true)}
          />
        </SceneBoundary>
      ) : (
        <Backdrop />
      )}
      <div className="grain" aria-hidden="true" />

      {isHall ? (
        <HallHud hovered={hovered} onOpen={openPiece} live={showScene} />
      ) : (
        <Header route={route} cartCount={cart.count} onOpenCart={() => setCartOpen(true)} />
      )}

      {route.name === 'home' && <Home onSalon={onSalon} webgl={device.webgl} />}
      {route.name === 'shop' && <Shop onSalon={onSalon} />}
      {route.name === 'piece' && piece && (
        <Piece
          key={piece.id}
          piece={piece}
          view={view}
          setView={setView}
          spin={spin}
          setSpin={setSpin}
          cart={cart}
        />
      )}
      {route.name === 'piece' && !piece && (
        <main className="page">
          <div className="shell">
            <h1 className="section-title">این اثر پیدا نشد</h1>
            <p className="section-sub">از فهرست فروشگاه یک اثر انتخاب کنید.</p>
            <a className="btn btn-gold" href="#/shop" style={{ marginTop: 18 }}>
              بازگشت به فروشگاه
            </a>
          </div>
        </main>
      )}
      {route.name === 'about' && <About />}
      {route.name === 'contact' && <Contact cart={cart} />}

      {!isHall && <Footer motionOn={motion} onToggleMotion={() => setMotion((m) => !m)} />}

      <CartDrawer
        open={cartOpen}
        items={cart.items}
        onClose={() => setCartOpen(false)}
        onRemove={cart.remove}
        onClear={cart.clear}
      />

      <a className="sr-only" href="#main-content">
        رفتن به محتوای اصلی
      </a>
    </div>
  )
}

export { PIECES }
