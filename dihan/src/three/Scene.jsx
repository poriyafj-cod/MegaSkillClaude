import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import { HALL, SLOTS, SLOT_BY_ID, SPAWN, VIEWS, pieceView } from './hall'
import {
  archFrameShape,
  archShape,
  makeGlowTexture,
  makeShadowTexture,
  makeLampPattern,
  makeRunnerTexture,
  makeEngraveTexture,
} from './utils'
import { Rug, Framed, Vessel, Plinth, clock } from './Pieces'
import { controls } from './controls'

const UP = new THREE.Vector3(0, 1, 0)
const clamp = THREE.MathUtils.clamp

/* ------------------------------- معماری ------------------------------- */

function Room() {
  const mats = useMemo(
    () => ({
      wall: new THREE.MeshStandardMaterial({ color: '#1a1721', roughness: 0.95, metalness: 0.04 }),
      trim: new THREE.MeshStandardMaterial({ color: '#100e15', roughness: 0.8, metalness: 0.18 }),
      floor: new THREE.MeshStandardMaterial({ color: '#121019', roughness: 0.38, metalness: 0.45 }),
      ceiling: new THREE.MeshStandardMaterial({ color: '#0b0a10', roughness: 1 }),
      brass: new THREE.MeshStandardMaterial({ color: '#c9a227', metalness: 1, roughness: 0.34 }),
      lamp: new THREE.MeshStandardMaterial({ color: '#ffe7c2', emissive: '#ffbe73', emissiveIntensity: 2.6 }),
    }),
    []
  )
  const runner = useMemo(() => makeRunnerTexture(), [])
  const { halfWidth: w, halfLength: l, height: h } = HALL

  return (
    <group>
      <mesh position={[0, -0.1, 0]} material={mats.floor}>
        <boxGeometry args={[w * 2, 0.2, l * 2]} />
      </mesh>

      <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.3, l * 2 - 4]} />
        <meshStandardMaterial
          map={runner}
          roughness={0.9}
          metalness={0.05}
          emissiveMap={runner}
          emissive="#3a2418"
          emissiveIntensity={0.3}
        />
      </mesh>

      {[-2.55, 2.55].map((x) => (
        <mesh key={x} position={[x, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.brass}>
          <planeGeometry args={[0.05, l * 2 - 1]} />
        </mesh>
      ))}

      {[-w - 0.15, w + 0.15].map((x) => (
        <mesh key={x} position={[x, h / 2, 0]} material={mats.wall}>
          <boxGeometry args={[0.3, h, l * 2]} />
        </mesh>
      ))}

      {[-l - 0.15, l + 0.15].map((z) => (
        <mesh key={z} position={[0, h / 2, z]} material={mats.wall}>
          <boxGeometry args={[w * 2 + 0.6, h, 0.3]} />
        </mesh>
      ))}

      <mesh position={[0, h + 0.08, 0]} material={mats.ceiling}>
        <boxGeometry args={[w * 2, 0.16, l * 2]} />
      </mesh>

      {[-w + 0.03, w - 0.03].map((x) => (
        <mesh key={x} position={[x, 0.14, 0]} material={mats.trim}>
          <boxGeometry args={[0.07, 0.28, l * 2 - 0.4]} />
        </mesh>
      ))}

      {[-12, -7.2, -2.4, 2.4, 7.2, 12].map((z) => (
        <group key={z} position={[0, h - 0.05, z]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.lamp}>
            <circleGeometry args={[0.34, 24]} />
          </mesh>
          <mesh position={[0, 0.015, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.trim}>
            <ringGeometry args={[0.34, 0.44, 24]} />
          </mesh>
        </group>
      ))}

      <mesh position={[0, 0.008, -l + 0.9]} rotation={[-Math.PI / 2, 0, 0]} material={mats.brass}>
        <planeGeometry args={[3.2, 0.07]} />
      </mesh>
    </group>
  )
}

/* --------------------------------- طاق -------------------------------- */

function Niche({ slot, glow, shadow, maps, focused, hidden, view, spin }) {
  const { piece, niche, rotY, hangTop } = slot

  const frameGeo = useMemo(() => {
    const shape = archFrameShape(niche.w, niche.h, 0.18)
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.26,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: 0.025,
      bevelThickness: 0.025,
      curveSegments: 20,
    })
    geo.computeVertexNormals()
    return geo
  }, [niche.w, niche.h])

  const panelGeo = useMemo(
    () => new THREE.ShapeGeometry(archShape({ w: niche.w, h: niche.h, side: 0.18, top: 0.21, bottom: 0.06 }), 20),
    [niche.w, niche.h]
  )

  const movable = useRef()

  const aspect = piece.w / piece.h
  const maxW = niche.w - 0.66
  const maxH = niche.h - (piece.kind === 'vessel' ? 1.75 : 0.66)
  let drawW = Math.min(piece.w / 100, maxW)
  let drawH = drawW / aspect
  if (drawH > maxH) {
    drawH = maxH
    drawW = drawH * aspect
  }
  const hangY = piece.kind === 'rug' ? hangTop - drawH / 2 : piece.kind === 'frame' ? niche.h * 0.56 : 0

  useFrame((_, dt) => {
    const g = movable.current
    if (!g) return
    const d = Math.min(dt, 0.1)
    let py = hangY
    let pz = 0.14
    let rx = 0
    let ry = 0

    if (focused) {
      if (view === 'floor' && piece.kind === 'rug') {
        py = 0.03
        pz = 0.5 + drawH / 2
        rx = -Math.PI / 2
      } else if (view === 'back') {
        ry = Math.PI
      }
      if (spin) ry += clock.value * 0.5
    }

    g.position.y += (py - g.position.y) * (1 - Math.exp(-4.5 * d))
    g.position.z += (pz - g.position.z) * (1 - Math.exp(-4.5 * d))
    g.rotation.x += (rx - g.rotation.x) * (1 - Math.exp(-5 * d))
    const delta = Math.atan2(Math.sin(ry - g.rotation.y), Math.cos(ry - g.rotation.y))
    g.rotation.y += delta * (1 - Math.exp(-5 * d))
    g.visible = !hidden
  })

  return (
    <group position={[slot.pos.x, 0, slot.pos.z]} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0, 0]} geometry={frameGeo}>
        <meshStandardMaterial color="#1d1a24" roughness={0.9} metalness={0.06} />
      </mesh>

      <mesh position={[0, 0, 0.02]} geometry={panelGeo}>
        <meshStandardMaterial color="#0d0c12" roughness={1} emissiveMap={glow} emissive="#f0b46b" emissiveIntensity={0.45} />
      </mesh>

      <mesh position={[0, niche.h * 0.46, 0.04]}>
        <planeGeometry args={[niche.w * 0.84, niche.h * 0.84]} />
        <meshBasicMaterial map={glow} transparent opacity={0.28} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>

      <mesh position={[0, 0.02, 0.8]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.5, 2]} />
        <meshBasicMaterial map={shadow} transparent opacity={0.5} depthWrite={false} />
      </mesh>

      <group ref={movable} position={[0, hangY, 0.14]}>
        <group userData={{ pieceId: piece.id }}>
          {piece.kind === 'rug' && (
            <group>
              <Rug piece={piece} width={drawW} height={drawH} />
              <mesh position={[0, drawH / 2 + 0.06, 0.02]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.021, 0.021, drawW + 0.5, 14]} />
                <meshStandardMaterial color="#c9a227" metalness={1} roughness={0.3} />
              </mesh>
            </group>
          )}

          {piece.kind === 'frame' && (
            <Framed
              piece={piece}
              width={Math.min(drawW * 1.16, niche.w - 0.7)}
              height={Math.min(drawH * 1.16, niche.h - 0.8)}
              metal={piece.id === 'bronze-relief'}
            />
          )}

          {piece.kind === 'vessel' && (
            <group position={[0, 0, 0.42]}>
              <Plinth w={0.9} h={1.0} d={0.9} />
              <group position={[0, 1.012, 0]}>
                <Vessel piece={piece} maps={maps} />
              </group>
            </group>
          )}
        </group>
      </group>
    </group>
  )
}

/* -------------------------------- بازدیدکننده ------------------------------- */

function Player({ mode, focusId, view, onHover, onReady, onOpen }) {
  const { camera } = useThree()
  const focus = focusId ? SLOT_BY_ID[focusId] : null
  const st = useRef({
    pos: new THREE.Vector3(SPAWN.x, HALL.eye, SPAWN.z),
    yaw: SPAWN.yaw,
    pitch: SPAWN.pitch,
    keys: new Set(),
    look: new THREE.Vector3(0, 2, 10),
    bob: 0,
    hover: null,
    ready: false,
    drag: null,
    pickTimer: 0,
    ray: new THREE.Raycaster(),
  })

  useEffect(() => {
    const s = st.current
    if (mode !== 'walk') return
    if (controls.walk.started) {
      s.pos.set(controls.walk.x, HALL.eye, controls.walk.z)
      s.yaw = controls.walk.yaw
      s.pitch = controls.walk.pitch
    } else {
      s.pos.set(SPAWN.x, HALL.eye, SPAWN.z)
      s.yaw = SPAWN.yaw
      s.pitch = SPAWN.pitch
      controls.walk.started = true
    }
  }, [mode])

  useEffect(() => {
    const isUI = (t) => t && t.closest && t.closest('[data-ui]')
    const s = st.current

    const down = (e) => {
      if (isUI(e.target)) return
      s.drag = { x: e.clientX, y: e.clientY, moved: 0 }
    }
    const move = (e) => {
      if (!s.drag) return
      const dx = e.clientX - s.drag.x
      const dy = e.clientY - s.drag.y
      s.drag.x = e.clientX
      s.drag.y = e.clientY
      s.drag.moved += Math.abs(dx) + Math.abs(dy)
      s.yaw -= dx * 0.0029
      s.pitch = clamp(s.pitch - dy * 0.0029, -1.1, 1.1)
    }
    const up = () => {
      if (s.drag && s.drag.moved < 7 && s.hover) onOpen(s.hover)
      s.drag = null
    }
    const keyDown = (e) => {
      s.keys.add(e.code)
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault()
      if (e.code === 'KeyE' && s.hover) onOpen(s.hover)
      if (e.code === 'Escape' && s.hover) onHover(null)
    }
    const keyUp = (e) => s.keys.delete(e.code)
    const blur = () => s.keys.clear()
    const wheel = (e) => {
      if (isUI(e.target)) return
      const step = Math.sign(e.deltaY) * 0.9
      const fwd = new THREE.Vector3(Math.sin(s.yaw), 0, Math.cos(s.yaw))
      s.pos.addScaledVector(fwd, -step)
      clampPosition(s.pos)
    }

    window.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    window.addEventListener('keydown', keyDown)
    window.addEventListener('keyup', keyUp)
    window.addEventListener('blur', blur)
    window.addEventListener('wheel', wheel, { passive: true })
    return () => {
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      window.removeEventListener('keydown', keyDown)
      window.removeEventListener('keyup', keyUp)
      window.removeEventListener('blur', blur)
      window.removeEventListener('wheel', wheel)
    }
  }, [onOpen, onHover])

  useFrame((scene, dt) => {
    const s = st.current
    const d = Math.min(dt, 0.08)

    if (!s.ready) {
      s.ready = true
      onReady?.()
    }

    if (mode === 'walk') {
      const turn = (s.keys.has('ArrowLeft') ? 1 : 0) - (s.keys.has('ArrowRight') ? 1 : 0)
      s.yaw += turn * 1.8 * d

      let mf =
        (s.keys.has('KeyW') || s.keys.has('ArrowUp') ? 1 : 0) -
        (s.keys.has('KeyS') || s.keys.has('ArrowDown') ? 1 : 0)
      let ms = (s.keys.has('KeyD') ? 1 : 0) - (s.keys.has('KeyA') ? 1 : 0)
      mf += -controls.joy.y
      ms += controls.joy.x

      const running = s.keys.has('ShiftLeft') || s.keys.has('ShiftRight')
      const speed = running ? 4.8 : 2.55
      const fwd = new THREE.Vector3(Math.sin(s.yaw), 0, Math.cos(s.yaw))
      const right = new THREE.Vector3().copy(fwd).cross(UP)
      const move = fwd.clone().multiplyScalar(mf).add(right.multiplyScalar(ms))
      const mag = move.length()
      if (mag > 0.001) {
        if (mag > 1) move.divideScalar(mag)
        s.pos.addScaledVector(move, speed * d)
        s.bob += d * (running ? 13 : 8.5)
      }
      clampPosition(s.pos)
      avoidPlinths(s.pos)

      const bobY = mag > 0.001 ? Math.sin(s.bob) * 0.016 : 0
      camera.position.set(s.pos.x, HALL.eye + bobY, s.pos.z)
      const dir = new THREE.Vector3(
        Math.sin(s.yaw) * Math.cos(s.pitch),
        Math.sin(s.pitch),
        Math.cos(s.yaw) * Math.cos(s.pitch)
      )
      camera.lookAt(camera.position.clone().add(dir))

      controls.walk.x = s.pos.x
      controls.walk.z = s.pos.z
      controls.walk.yaw = s.yaw
      controls.walk.pitch = s.pitch

      s.pickTimer += d
      if (s.pickTimer > 0.14) {
        s.pickTimer = 0
        s.ray.setFromCamera({ x: 0, y: 0 }, camera)
        s.ray.far = 9
        const hits = s.ray.intersectObjects(scene.scene.children, true)
        let id = null
        for (const h of hits) {
          let o = h.object
          while (o) {
            if (o.userData?.pieceId) break
            o = o.parent
          }
          if (o?.userData?.pieceId) {
            id = o.userData.pieceId
            break
          }
        }
        if (id !== s.hover) {
          s.hover = id
          onHover?.(id)
        }
      }
    } else {
      const target = focus ? pieceView(focus, view) : VIEWS[mode === 'hero' ? 'hero' : 'ambient']
      const gp = target.pos
      const gl = target.look
      const goalPos = new THREE.Vector3(gp.x ?? gp[0], gp.y ?? gp[1], gp.z ?? gp[2])
      const goalLook = new THREE.Vector3(gl.x ?? gl[0], gl.y ?? gl[1], gl.z ?? gl[2])

      if (!focus) {
        const t = scene.clock.elapsedTime
        goalLook.x += Math.sin(t * 0.11) * 0.35
        goalPos.y += Math.sin(t * 0.2) * 0.04
      }

      const k = 1 - Math.exp(-(focus ? 5 : 2.4) * d)
      camera.position.lerp(goalPos, k)
      s.look.lerp(goalLook, k)
      camera.lookAt(s.look)

      if (s.hover) {
        s.hover = null
        onHover?.(null)
      }
    }
  })

  return null
}

function clampPosition(pos) {
  pos.x = clamp(pos.x, -HALL.halfWidth + 0.75, HALL.halfWidth - 0.75)
  pos.z = clamp(pos.z, -HALL.halfLength + 0.9, HALL.halfLength - 1.2)
}

function avoidPlinths(pos) {
  for (const slot of SLOTS) {
    if (slot.piece.kind !== 'vessel') continue
    const cx = slot.pos.x + slot.normal.x * 0.42
    const cz = slot.pos.z + slot.normal.z * 0.42
    const dx = pos.x - cx
    const dz = pos.z - cz
    const dist = Math.hypot(dx, dz)
    const min = 1.2
    if (dist < min && dist > 0.0001) {
      pos.x += (dx / dist) * (min - dist)
      pos.z += (dz / dist) * (min - dist)
    }
  }
}

/* ---------------------------------- محیط --------------------------------- */

function Dust() {
  const ref = useRef()
  const geo = useMemo(() => {
    const n = 550
    const arr = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 8
      arr[i * 3 + 1] = 0.3 + Math.random() * 3.9
      arr[i * 3 + 2] = (Math.random() - 0.5) * 28
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(arr, 3))
    return g
  }, [])

  useFrame((state) => {
    if (ref.current) ref.current.position.y = Math.sin(state.clock.elapsedTime * 0.2) * 0.18
  })

  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial size={0.024} color="#ffd9a8" transparent opacity={0.4} depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  )
}

function Hall({ mode, focusId, view, spin, onHover, onOpen, onReady }) {
  const glow = useMemo(() => makeGlowTexture(), [])
  const shadow = useMemo(() => makeShadowTexture(), [])
  const lamp = useMemo(() => makeLampPattern(), [])
  const engrave = useMemo(() => makeEngraveTexture(), [])
  const khatam = useTexture('/tex/khatam-wood.webp')
  const mina = useTexture('/tex/mina-enamel.webp')
  const firouzeh = useTexture('/tex/firouzeh-inlay.webp')
  const maps = useMemo(() => ({ khatam, mina, firouzeh, lamp, engrave }), [khatam, mina, firouzeh, lamp, engrave])

  return (
    <>
      <color attach="background" args={['#07060b']} />
      <fog attach="fog" args={['#07060b', 26, 62]} />

      <ambientLight intensity={0.35} color="#ffd9b8" />
      <hemisphereLight args={['#3b2f46', '#08060a', 0.55]} />
      <directionalLight position={[5, 9, 6]} intensity={0.5} color="#ffd6a5" />
      <directionalLight position={[-6, 6, -8]} intensity={0.22} color="#7a86c8" />
      {[-12, -6, 0, 6, 12].map((z, i) => (
        <pointLight key={z} position={[0, HALL.height - 0.55, z]} intensity={i === 4 ? 22 : 17} distance={14} decay={2} color="#ffbe7a" />
      ))}
      <pointLight position={[0, 2.7, 13.8]} intensity={16} distance={9} decay={2} color="#ffc98d" />

      <Room />
      <Dust />

      {SLOTS.map((slot) => {
        const focused = mode === 'piece' && focusId === slot.piece.id
        const hidden = mode === 'piece' && !!focusId && !focused
        return (
          <Niche
            key={slot.piece.id}
            slot={slot}
            glow={glow}
            shadow={shadow}
            maps={maps}
            focused={focused}
            hidden={hidden}
            view={view}
            spin={spin}
          />
        )
      })}

      <Player mode={mode} focusId={focusId} view={view} onHover={onHover} onReady={onReady} onOpen={onOpen} />
    </>
  )
}

export default function Scene({ mode, focusId, view = 'front', spin = false, onHover, onOpen, onReady }) {
  return (
    <div className="scene-layer" aria-hidden="true">
      <Canvas
        dpr={[1, 1.7]}
        gl={{ antialias: true, powerPreference: 'high-performance', alpha: false }}
        camera={{ fov: 56, near: 0.05, far: 70, position: [SPAWN.x, HALL.eye, SPAWN.z] }}
        onCreated={({ gl: renderer }) => {
          renderer.toneMapping = THREE.ACESFilmicToneMapping
          renderer.toneMappingExposure = 1.12
          renderer.setClearColor('#07060b')
          renderer.domElement.style.touchAction = 'none'
          renderer.domElement.style.cursor = 'grab'
        }}
      >
        <Suspense fallback={null}>
          <Hall
            mode={mode}
            focusId={focusId}
            view={view}
            spin={spin}
            onHover={onHover}
            onOpen={onOpen}
            onReady={onReady}
          />
        </Suspense>
      </Canvas>
    </div>
  )
}
