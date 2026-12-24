import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, Html, MeshReflectorMaterial, useTexture } from '@react-three/drei'
import { PIECES, byId } from '../data/pieces'
import {
  archFrameShape,
  archShape,
  makeGlowTexture,
  makeShadowTexture,
  makeLampPattern,
  makeEngraveTexture,
} from './utils'
import { Rug, Framed, Vessel, Plinth, clock } from './Pieces'

let labelLayer = null
function getLabelLayer() {
  if (typeof document === 'undefined') return null
  if (!labelLayer) {
    labelLayer = document.createElement('div')
    labelLayer.className = 'labels-layer'
    document.body.appendChild(labelLayer)
  }
  return labelLayer
}

const RADIUS = 18.6
const STEP = 0.25 // رادیان
const ARCH_W = 4.1
const ARCH_H = 3.9
const BORDER = 0.22

const RING_ORDER = [
  'qashqai-rug',
  'qom-silk',
  'kilim-lozi',
  'gol-morgh-tableau',
  'bronze-relief',
  'copper-nut-set',
  'firouzeh-vase',
  'isfahan-carpet',
  'lapis-ewer',
  'copper-fruit-set',
  'clay-lamp',
  'copper-bowl',
  'khatam-box',
  'khatam-plate',
]

const ring = RING_ORDER.map((id, i) => {
  const piece = byId(id)
  const angle = (i - (RING_ORDER.length - 1) / 2) * STEP
  const pos = new THREE.Vector3(Math.sin(angle) * RADIUS, 0, Math.cos(angle) * RADIUS)
  const size = Math.max(piece.w, piece.h) / 100
  const isRug = piece.kind === 'rug'
  const hangTop = isRug ? 3.62 : 3.1
  const centerY = isRug
    ? hangTop - piece.h / 200
    : piece.kind === 'frame'
      ? 2.15
      : 1.02 + piece.h / 200
  return { piece, index: i, angle, pos, centerY, size, isRug }
})

function currentTargets(mode, focusId, view) {
  if (mode === 'piece' && focusId) {
    const slot = ring.find((s) => s.piece.id === focusId) || ring[7]
    const dir = new THREE.Vector3(Math.sin(slot.angle), 0, Math.cos(slot.angle))
    const isVessel = slot.piece.kind === 'vessel'
    const isFloor = view === 'floor' && slot.isRug
    // فاصله از دیوار تا خود اثر: ظرف‌ها روی پایه، جلوتر از دیوار ایستاده‌اند
    const wallGap = isVessel ? 0.95 : 0.06
    const dist = isFloor
      ? THREE.MathUtils.clamp(slot.size * 1.9, 2.3, 5.6)
      : THREE.MathUtils.clamp(slot.size * 1.8, 1.45, 7.2)
    const floorGap = isFloor ? 0.35 + (slot.piece.h / 100) * 0.5 : 0
    const targetY = isFloor ? 0.35 : slot.centerY
    const camY = isFloor ? 3.6 : slot.centerY + (isVessel ? 0.22 : 0.06)
    const lookR = RADIUS - wallGap - floorGap
    return {
      pos: new THREE.Vector3(dir.x * (lookR - dist), camY, dir.z * (lookR - dist)),
      look: new THREE.Vector3(dir.x * lookR, targetY, dir.z * lookR),
    }
  }
  if (mode === 'salon') {
    return {
      pos: new THREE.Vector3(0, 2.9, 0.001),
      look: new THREE.Vector3(0, 2.4, RADIUS),
      orbit: true,
    }
  }
  if (mode === 'about' || mode === 'contact') {
    return {
      pos: new THREE.Vector3(-2.2, 3.4, 6.4),
      look: new THREE.Vector3(2.4, 2.4, 16),
    }
  }
  // home
  return {
    pos: new THREE.Vector3(0, 1.95, 13.2),
    look: new THREE.Vector3(0, 2.15, RADIUS),
  }
}

function Rig({ mode, focusId, view, pointer, scroll }) {
  const { camera, size } = useThree()
  const target = useRef(new THREE.Vector3(0, 2.3, RADIUS))
  const goal = useRef(new THREE.Vector3(0, 1.95, 13.2))
  const look = useRef(new THREE.Vector3(0, 2.32, RADIUS))
  const started = useRef(false)

  useFrame((state, dt) => {
    const d = Math.min(dt, 0.1)
    const t = currentTargets(mode, focusId, view)
    const g = t.pos.clone()
    const l = t.look.clone()

    if (t.orbit) {
      const a = state.clock.elapsedTime * 0.055
      l.set(Math.sin(a) * RADIUS, 2.4, Math.cos(a) * RADIUS)
    } else if (mode === 'home') {
      // در صفحهٔ پهن، اثر را کمی چپ می‌بریم تا متن فارسی سمت راست جا باز کند
      const aspect = size.width / Math.max(1, size.height)
      const shift = -1.8 * THREE.MathUtils.clamp((aspect - 0.9) / 0.7, 0, 1)
      l.x += shift
      l.y = 2.15
      g.x += Math.sin(state.clock.elapsedTime * 0.18) * 0.45
      g.y += Math.sin(state.clock.elapsedTime * 0.26) * 0.06
      // با اسکرول، دوربین کمی عقب و بالا می‌رود
      const p = Math.min(scroll.current, 1)
      g.z += p * 1.9
      g.y += p * 0.55
    }

    // پارالاکس نرم با نشانگر
    g.x += pointer.current.x * 0.5
    g.y += pointer.current.y * 0.22

    const lambda = started.current ? 2.6 : 40
    goal.current.lerp(g, 1 - Math.exp(-lambda * d))
    look.current.lerp(l, 1 - Math.exp(-lambda * d))
    camera.position.copy(goal.current)
    target.current.copy(look.current)
    camera.lookAt(target.current)
    started.current = true
  })
  return null
}

function Arch({ slot, glow, shadow, maps, mode, focusId, view, spin, onSelect, portal }) {
  const frameGeo = useMemo(() => {
    const shape = archFrameShape(ARCH_W, ARCH_H, BORDER)
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.34,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: 0.03,
      bevelThickness: 0.03,
      curveSegments: 24,
    })
    geo.computeVertexNormals()
    return geo
  }, [])

  const panelGeo = useMemo(() => {
    const shape = archShape({ w: ARCH_W, h: ARCH_H, side: BORDER, top: BORDER * 1.15, bottom: BORDER * 0.35 })
    return new THREE.ShapeGeometry(shape, 24)
  }, [])

  const pieceGroup = useRef()
  const piece = slot.piece
  const focused = mode === 'piece' && focusId === piece.id
  const sunken = mode === 'piece' && focusId && !focused

  const rugW = Math.min(piece.w / 100, ARCH_W - BORDER * 2 - 0.35)
  const rugH = Math.min(piece.h / 100, ARCH_H - BORDER * 2 - 0.35)
  const aspect = piece.w / piece.h
  let drawW = rugW
  let drawH = drawW / aspect
  if (drawH > rugH) {
    drawH = rugH
    drawW = drawH * aspect
  }
  const frameW = Math.min((piece.w / 100) * 1.18, ARCH_W - BORDER * 2 - 0.5)
  const frameH = Math.min((piece.h / 100) * 1.18, ARCH_H - BORDER * 2 - 0.4)

  const hangY =
    piece.kind === 'rug'
      ? 3.58 - drawH / 2
      : piece.kind === 'frame'
        ? 2.2
        : 0

  useFrame((_, dt) => {
    const g = pieceGroup.current
    if (!g) return
    const d = Math.min(dt, 0.1)
    let py = hangY
    let pz = 0.1
    let rx = 0
    let ry = 0

    if (focused) {
      if (view === 'floor' && piece.kind === 'rug') {
        py = 0.035
        pz = 0.4 + drawH / 2
        rx = -Math.PI / 2
        ry = 0
      } else if (view === 'back') {
        rx = 0
        ry = Math.PI
      }
      if (spin) ry += clock.value * 0.55
    }

    g.position.y += (py - g.position.y) * (1 - Math.exp(-4 * d))
    g.position.z += (pz - g.position.z) * (1 - Math.exp(-4 * d))
    g.rotation.x += (rx - g.rotation.x) * (1 - Math.exp(-5 * d))
    // چرخش: کوتاه‌ترین مسیر
    const delta = Math.atan2(Math.sin(ry - g.rotation.y), Math.cos(ry - g.rotation.y))
    g.rotation.y += delta * (1 - Math.exp(-5 * d))
    g.visible = !sunken
  })

  return (
    <group
      position={[slot.pos.x, 0, slot.pos.z]}
      rotation={[0, slot.angle + Math.PI, 0]}
    >
      {/* دیوار */}
      <mesh position={[0, 0, -0.18]} geometry={frameGeo} castShadow receiveShadow>
        <meshStandardMaterial color="#191722" roughness={0.92} metalness={0.02} />
      </mesh>
      <mesh position={[0, 0, -0.17]} geometry={panelGeo}>
        <meshStandardMaterial
          color="#0d0c12"
          roughness={1}
          emissiveMap={glow}
          emissive="#f0b46b"
          emissiveIntensity={0.34}
        />
      </mesh>
      <mesh position={[0, 0, -0.16]} rotation={[0, 0, 0]}>
        <planeGeometry args={[ARCH_W * 0.86, ARCH_H * 0.86]} />
        <meshBasicMaterial map={glow} transparent opacity={0.24} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>

      {/* کف جلوی طاق */}
      <mesh position={[0, 0.006, 0.9]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.6, 2.2]} />
        <meshBasicMaterial map={shadow} transparent opacity={0.55} depthWrite={false} />
      </mesh>

      {/* خود اثر */}
      <group ref={pieceGroup} position={[0, hangY, 0.1]}>
        {piece.kind === 'rug' && (
          <group>
            <Rug piece={piece} width={drawW} height={drawH} />
            {/* میلهٔ برنجی */}
            <mesh position={[0, drawH / 2 + 0.05, 0.02]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.022, 0.022, drawW + 0.5, 16]} />
              <meshStandardMaterial color="#c9a227" metalness={1} roughness={0.28} />
            </mesh>
            <mesh position={[-(drawW / 2 + 0.2), drawH / 2 + 0.18, 0]}>
              <cylinderGeometry args={[0.012, 0.012, 0.28, 12]} />
              <meshStandardMaterial color="#8d7440" metalness={0.9} roughness={0.4} />
            </mesh>
            <mesh position={[drawW / 2 + 0.2, drawH / 2 + 0.18, 0]}>
              <cylinderGeometry args={[0.012, 0.012, 0.28, 12]} />
              <meshStandardMaterial color="#8d7440" metalness={0.9} roughness={0.4} />
            </mesh>
          </group>
        )}

        {piece.kind === 'frame' && (
          <group>
            <Framed piece={piece} width={frameW} height={frameH} metal={piece.id === 'bronze-relief'} />
          </group>
        )}

        {piece.kind === 'vessel' && (
          <group>
            <Plinth w={0.95} h={1.0} d={0.95} />
            <group position={[0, 1.012, 0]}>
              <Vessel piece={piece} maps={maps} />
            </group>
          </group>
        )}
      </group>

      {/* برچسب */}
      {mode === 'salon' && (
        <Html
          position={[0, 0.95, 0.95]}
          center
          portal={portal}
          zIndexRange={[20, 0]}
          style={{ pointerEvents: 'auto' }}
        >
          <button className="hotspot" onClick={() => onSelect(piece.id)}>
            <span className="hotspot-dot" />
            <span className="hotspot-name">{piece.name}</span>
          </button>
        </Html>
      )}
    </group>
  )
}

function Dust() {
  const ref = useRef()
  const geo = useMemo(() => {
    const n = 700
    const arr = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2
      const r = 1.5 + Math.random() * 13
      arr[i * 3] = Math.cos(a) * r
      arr[i * 3 + 1] = 0.3 + Math.random() * 5.4
      arr[i * 3 + 2] = Math.sin(a) * r
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(arr, 3))
    return g
  }, [])

  useFrame((state) => {
    if (!ref.current) return
    ref.current.rotation.y = state.clock.elapsedTime * 0.02
    ref.current.position.y = Math.sin(state.clock.elapsedTime * 0.15) * 0.25
  })

  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial
        size={0.028}
        color="#ffd9a8"
        transparent
        opacity={0.5}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  )
}

function Ceiling() {
  return (
    <mesh>
      <sphereGeometry args={[46, 24, 24]} />
      <shaderMaterial
        side={THREE.BackSide}
        depthWrite={false}
        uniforms={{ top: { value: new THREE.Color('#08070d') }, bottom: { value: new THREE.Color('#040406') } }}
        vertexShader={`varying vec3 vPos; void main(){ vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`}
        fragmentShader={`varying vec3 vPos; uniform vec3 top; uniform vec3 bottom;
          void main(){ float h = clamp(vPos.y / 26.0 * 0.5 + 0.5, 0.0, 1.0);
          vec3 c = mix(bottom, top, pow(h, 1.6));
          gl_FragColor = vec4(c, 1.0); }`}
      />
    </mesh>
  )
}

function Floor({ quality }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <circleGeometry args={[34, 64]} />
      {quality === 'high' ? (
        <MeshReflectorMaterial
          resolution={512}
          blur={[420, 120]}
          mixBlur={1}
          mixStrength={16}
          depthScale={1.1}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.3}
          color="#0a0910"
          metalness={0.62}
          roughness={0.42}
          mirror={0.42}
        />
      ) : (
        <meshStandardMaterial color="#0b0a10" metalness={0.4} roughness={0.55} />
      )}
    </mesh>
  )
}

function Assets({ mode, focusId, view, spin, onSelect, quality, onReady }) {
  const glow = useMemo(() => makeGlowTexture(), [])
  const shadow = useMemo(() => makeShadowTexture(), [])
  const lamp = useMemo(() => makeLampPattern(), [])
  const khatam = useTexture('/tex/khatam-wood.webp')
  const mina = useTexture('/tex/mina-enamel.webp')
  const firouzeh = useTexture('/tex/firouzeh-inlay.webp')
  const engrave = useMemo(() => makeEngraveTexture(), [])
  const maps = useMemo(() => ({ khatam, mina, firouzeh, lamp, engrave }), [khatam, mina, firouzeh, lamp, engrave])
  const pointer = useRef({ x: 0, y: 0 })
  const scroll = useRef(0)
  const portal = useMemo(() => ({ current: getLabelLayer() }), [])
  const ready = useRef(false)

  useEffect(() => {
    const onMove = (e) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      scroll.current = Math.min(1, window.scrollY / max)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  useFrame((_, dt) => {
    clock.value += Math.min(dt, 0.1)
    if (!ready.current) {
      ready.current = true
      onReady?.()
    }
  })

  return (
    <>
      <Ceiling />
      <fog attach="fog" args={['#07060b', 14, 52]} />
      <ambientLight intensity={0.22} color="#ffd9b8" />
      <hemisphereLight args={['#3a2c44', '#08060a', 0.5]} />
      <directionalLight position={[6, 11, 9]} intensity={1.15} color="#ffd6a5" />
      <directionalLight position={[-8, 7, -6]} intensity={0.35} color="#7a86c8" />
      <pointLight position={[0, 5.2, 11]} intensity={46} distance={28} decay={2} color="#ffbb7a" />
      <pointLight position={[0, 4.4, 15.6]} intensity={30} distance={20} decay={2} color="#ffc98d" />
      <pointLight position={[-9, 4.6, 2]} intensity={26} distance={24} decay={2} color="#ffb066" />
      <pointLight position={[9, 4.6, 2]} intensity={26} distance={24} decay={2} color="#ffb066" />

      <Environment resolution={128} frames={1}>
        <Lightformer intensity={2.6} position={[0, 6, 6]} scale={[10, 4, 1]} color="#ffd9a8" />
        <Lightformer intensity={1.1} position={[-7, 3, 3]} scale={[4, 6, 1]} color="#8fa0d8" />
        <Lightformer intensity={0.8} position={[7, 2, -4]} scale={[4, 6, 1]} color="#ffb877" />
      </Environment>

      <Floor quality={quality} />
      <Dust />

      {ring.map((slot) => (
        <Arch
          key={slot.piece.id}
          slot={slot}
          glow={glow}
          shadow={shadow}
          maps={maps}
          mode={mode}
          focusId={focusId}
          view={view}
          spin={spin}
          onSelect={onSelect}
          portal={portal}
        />
      ))}

      <Rig mode={mode} focusId={focusId} view={view} pointer={pointer} scroll={scroll} />
    </>
  )
}

export default function Scene({ mode, focusId, view = 'front', spin = false, onSelect, quality = 'high', onReady }) {
  const [failed, setFailed] = useState(false)
  if (failed) return null
  return (
    <div className="scene-layer" aria-hidden="true">
      <Canvas
        dpr={[1, quality === 'high' ? 1.75 : 1.35]}
        gl={{
          antialias: quality === 'high',
          powerPreference: 'low-power',
          alpha: false,
        }}
        camera={{ fov: 42, near: 0.1, far: 90, position: [0, 1.95, 13.2] }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.05
          gl.setClearColor('#07060b')
        }}
        frameloop="always"
      >
        <Suspense fallback={null}>
          <Assets
            mode={mode}
            focusId={focusId}
            view={view}
            spin={spin}
            onSelect={onSelect}
            quality={quality}
            onReady={onReady}
          />
        </Suspense>
      </Canvas>
    </div>
  )
}

export { PIECES }
