import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useTexture, RoundedBox } from '@react-three/drei'

export const clock = { value: 0 }

/* ---------------------------------- فرش ---------------------------------- */

export function Rug({ piece, width, height, back = false }) {
  const matRef = useRef()
  const map = useTexture(piece.texture)

  useEffect(() => {
    if (!map) return
    map.colorSpace = THREE.SRGBColorSpace
    map.anisotropy = 8
    map.needsUpdate = true
  }, [map])

  useEffect(() => {
    const mat = matRef.current
    if (!mat) return
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = clock
      shader.vertexShader = `uniform float uTime;\n${shader.vertexShader}`.replace(
        '#include <begin_vertex>',
        `
        vec3 transformed = vec3( position );
        float loose = 1.0 - uv.y;
        transformed.z += sin(uv.x * 3.14159) * 0.05 * loose;
        transformed.z += sin(uTime * 0.55 + uv.x * 5.0 + uv.y * 3.0) * 0.014 * loose;
        transformed.x += sin(uTime * 0.4 + uv.y * 2.0) * 0.006 * loose;
        `
      )
    }
    mat.customProgramCacheKey = () => 'rug-drape'
    mat.needsUpdate = true
  }, [])

  return (
    <mesh castShadow receiveShadow>
      <planeGeometry args={[width, height, 40, 56]} />
      <meshStandardMaterial
        ref={matRef}
        map={map}
        roughness={0.86}
        metalness={0.04}
        emissiveMap={map}
        emissive="#5a4227"
        emissiveIntensity={back ? 0.05 : 0.16}
        side={THREE.DoubleSide}
      />
    </mesh>
  )
}

/* --------------------------- تابلوفرش و مفرق ---------------------------- */

export function Framed({ piece, width, height, metal = false }) {
  const map = useTexture(piece.texture)
  const border = Math.max(0.035, Math.min(width, height) * 0.075)
  const outerW = width + border * 2
  const outerH = height + border * 2

  useEffect(() => {
    if (!map) return
    map.colorSpace = THREE.SRGBColorSpace
    map.anisotropy = 8
    map.needsUpdate = true
  }, [map])

  useEffect(() => {
    if (!map) return
    map.wrapS = map.wrapT = THREE.ClampToEdgeWrapping
  }, [map])

  return (
    <group>
      {/* قاب */}
      <mesh position={[0, outerH / 2 - border / 2, 0]}>
        <boxGeometry args={[outerW, border, border * 0.9]} />
        <meshStandardMaterial color="#8f6f3d" metalness={0.85} roughness={0.34} />
      </mesh>
      <mesh position={[0, -outerH / 2 + border / 2, 0]}>
        <boxGeometry args={[outerW, border, border * 0.9]} />
        <meshStandardMaterial color="#8f6f3d" metalness={0.85} roughness={0.34} />
      </mesh>
      <mesh position={[outerW / 2 - border / 2, 0, 0]}>
        <boxGeometry args={[border, outerH - border * 2, border * 0.9]} />
        <meshStandardMaterial color="#8f6f3d" metalness={0.85} roughness={0.34} />
      </mesh>
      <mesh position={[-outerW / 2 + border / 2, 0, 0]}>
        <boxGeometry args={[border, outerH - border * 2, border * 0.9]} />
        <meshStandardMaterial color="#8f6f3d" metalness={0.85} roughness={0.34} />
      </mesh>

      {/* اثر */}
      <mesh position={[0, 0, border * 0.18]}>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial
          map={map}
          roughness={metal ? 0.38 : 0.72}
          metalness={metal ? 0.72 : 0.05}
          bumpMap={map}
          bumpScale={metal ? 0.02 : 0.006}
          emissiveMap={map}
          emissive={metal ? '#3a2a12' : '#54432a'}
          emissiveIntensity={0.1}
        />
      </mesh>

      {/* پشت‌بند */}
      <mesh position={[0, 0, -border * 0.35]}>
        <planeGeometry args={[outerW, outerH]} />
        <meshStandardMaterial color="#141018" roughness={0.95} />
      </mesh>
    </group>
  )
}

/* --------------------------------- ظرف‌ها -------------------------------- */

function useSmoothProfile(points) {
  return useMemo(() => {
    const curve = new THREE.SplineCurve(points.map((p) => new THREE.Vector2(p[0], p[1])))
    return curve.getPoints(72).map((p) => new THREE.Vector2(Math.max(0, p.x), p.y))
  }, [points])
}

function Lathe({ points, segments = 64, children }) {
  const profile = useSmoothProfile(points)
  return (
    <latheGeometry args={[profile, segments]} attach="geometry">
      {children}
    </latheGeometry>
  )
}

const copper = { color: '#b1703f', metalness: 1, roughness: 0.34 }
const antique = { color: '#8d5a35', metalness: 0.95, roughness: 0.42 }
const brass = { color: '#c9a227', metalness: 1, roughness: 0.3 }

function Tray({ r = 0.215, bump }) {
  const pts = useMemo(
    () => [
      [0, 0.004],
      [r * 0.45, 0.002],
      [r * 0.78, 0.006],
      [r * 0.94, 0.02],
      [r, 0.035],
      [r * 0.97, 0.042],
      [r * 0.9, 0.03],
      [r * 0.7, 0.014],
      [r * 0.35, 0.006],
      [0, 0.008],
    ],
    [r]
  )
  return (
    <mesh>
      <Lathe points={pts} />
      <meshStandardMaterial {...copper} side={THREE.DoubleSide} bumpMap={bump} bumpScale={0.004} emissive="#1d0f06" emissiveIntensity={0.4} />
    </mesh>
  )
}

function Bowl({ r = 0.14, h = 0.12, mat = copper, bump }) {
  const pts = useMemo(
    () => [
      [0, 0.004],
      [r * 0.3, 0.002],
      [r * 0.62, 0.008],
      [r * 0.85, 0.03],
      [r, h * 0.55],
      [r, h],
      [r * 0.94, h * 1.02],
      [r * 0.9, h * 0.55],
      [r * 0.72, h * 0.24],
      [r * 0.34, h * 0.08],
      [0, h * 0.06],
    ],
    [r, h]
  )
  return (
    <mesh>
      <Lathe points={pts} />
      <meshStandardMaterial {...mat} side={THREE.DoubleSide} bumpMap={bump} bumpScale={0.004} emissive="#1d0f06" emissiveIntensity={0.35} />
    </mesh>
  )
}

function PedestalBowl({ r = 0.072, h = 0.062, bump }) {
  const pts = useMemo(
    () => [
      [0, 0],
      [r * 0.35, 0],
      [r * 0.4, 0.012],
      [r * 0.28, 0.02],
      [r * 0.45, h * 0.45],
      [r, h * 0.9],
      [r, h],
      [r * 0.93, h],
      [r * 0.88, h * 0.55],
      [r * 0.5, h * 0.3],
      [0, h * 0.26],
    ],
    [r, h]
  )
  return (
    <mesh>
      <Lathe points={pts} />
      <meshStandardMaterial {...copper} side={THREE.DoubleSide} bumpMap={bump} bumpScale={0.004} emissive="#1d0f06" emissiveIntensity={0.35} />
    </mesh>
  )
}

function Pot({ r = 0.11, h = 0.14, bump }) {
  const body = useMemo(
    () => [
      [0, 0],
      [r * 0.4, 0],
      [r * 0.8, 0.012],
      [r, 0.05],
      [r, h],
      [r * 0.95, h],
      [r * 0.93, 0.06],
      [r * 0.5, 0.02],
      [0, 0.02],
    ],
    [r, h]
  )
  const lid = useMemo(() => {
    const p = []
    for (let i = 0; i <= 12; i++) {
      const t = (i / 12) * (Math.PI / 2)
      p.push([Math.cos(t) * r * 0.98, Math.sin(t) * r * 0.5])
    }
    p.push([r * 1.02, 0.004], [0, 0.004])
    return p
  }, [r])
  return (
    <group>
      <mesh>
        <Lathe points={body} />
        <meshStandardMaterial {...copper} side={THREE.DoubleSide} bumpMap={bump} bumpScale={0.004} emissive="#1d0f06" emissiveIntensity={0.35} />
      </mesh>
      <mesh position={[0, h, 0]}>
        <Lathe points={lid} />
        <meshStandardMaterial {...copper} side={THREE.DoubleSide} bumpMap={bump} bumpScale={0.004} emissive="#1d0f06" emissiveIntensity={0.35} />
      </mesh>
      <mesh position={[0, h + r * 0.5 + 0.012, 0]}>
        <sphereGeometry args={[0.012, 16, 12]} />
        <meshStandardMaterial {...brass} />
      </mesh>
    </group>
  )
}

function NutSet({ bump }) {
  const bowls = useMemo(() => {
    const arr = []
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.4
      arr.push([Math.cos(a) * 0.145, Math.sin(a) * 0.145])
    }
    return arr
  }, [])
  return (
    <group>
      <Tray bump={bump} />
      <group position={[0, 0.042, 0]}>
        <Pot r={0.085} h={0.1} bump={bump} />
      </group>
      {bowls.map(([x, z], i) => (
        <group key={i} position={[x, 0.045, z]}>
          <PedestalBowl bump={bump} />
        </group>
      ))}
    </group>
  )
}

function FruitSet({ bump }) {
  const small = useMemo(() => {
    const arr = []
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2
      arr.push([Math.cos(a) * 0.185, Math.sin(a) * 0.185])
    }
    return arr
  }, [])
  return (
    <group>
      <Tray r={0.24} bump={bump} />
      {small.map(([x, z], i) => (
        <group key={i} position={[x, 0.042, z]}>
          <Bowl r={0.052} h={0.05} bump={bump} />
        </group>
      ))}
    </group>
  )
}

function Vase({ map }) {
  const pts = useMemo(
    () => [
      [0, 0.004],
      [0.055, 0.002],
      [0.086, 0.012],
      [0.105, 0.06],
      [0.112, 0.13],
      [0.098, 0.21],
      [0.07, 0.27],
      [0.048, 0.312],
      [0.045, 0.352],
      [0.055, 0.378],
      [0.052, 0.384],
      [0.041, 0.35],
      [0.038, 0.315],
      [0.055, 0.27],
      [0.083, 0.19],
      [0.092, 0.12],
      [0.086, 0.05],
      [0, 0.03],
    ],
    []
  )
  return (
    <mesh>
      <Lathe points={pts} />
      <meshStandardMaterial
        map={map}
        metalness={0.55}
        roughness={0.42}
        bumpMap={map}
        bumpScale={0.012}
        emissiveMap={map}
        emissive="#16302e"
        emissiveIntensity={0.22}
        side={THREE.DoubleSide}
      />
    </mesh>
  )
}

function Ewer({ map }) {
  const body = useMemo(
    () => [
      [0, 0.004],
      [0.05, 0.002],
      [0.078, 0.014],
      [0.088, 0.06],
      [0.09, 0.12],
      [0.075, 0.19],
      [0.056, 0.25],
      [0.05, 0.3],
      [0.062, 0.33],
      [0.058, 0.34],
      [0.045, 0.31],
      [0.042, 0.26],
      [0.06, 0.2],
      [0.074, 0.13],
      [0.07, 0.06],
      [0, 0.025],
    ],
    []
  )
  return (
    <group>
      <mesh>
        <Lathe points={body} />
        <meshPhysicalMaterial
          map={map}
          metalness={0.12}
          roughness={0.22}
          clearcoat={1}
          clearcoatRoughness={0.12}
          side={THREE.DoubleSide}
          emissiveMap={map}
          emissive="#0d1430"
          emissiveIntensity={0.2}
        />
      </mesh>
      <mesh position={[0.055, 0.22, 0]} rotation={[Math.PI / 2, 0, -0.35]}>
        <torusGeometry args={[0.085, 0.014, 12, 40, Math.PI * 0.95]} />
        <meshStandardMaterial {...brass} />
      </mesh>
    </group>
  )
}

function CopperBowl({ bump }) {
  return (
    <group>
      <Bowl r={0.14} h={0.115} bump={bump} />
    </group>
  )
}

function ClayLamp({ pattern }) {
  const pts = useMemo(
    () => [
      [0, 0],
      [0.1, 0],
      [0.118, 0.012],
      [0.128, 0.08],
      [0.13, 0.2],
      [0.122, 0.32],
      [0.1, 0.4],
      [0.088, 0.44],
      [0.082, 0.47],
      [0.07, 0.47],
      [0.066, 0.43],
      [0.08, 0.36],
      [0.09, 0.24],
      [0.086, 0.1],
      [0, 0.06],
    ],
    []
  )
  return (
    <group>
      <mesh>
        <Lathe points={pts} />
        <meshStandardMaterial
          color="#d9c8ab"
          roughness={0.88}
          metalness={0.02}
          side={THREE.DoubleSide}
          emissiveMap={pattern}
          emissive="#ffb066"
          emissiveIntensity={1.5}
        />
      </mesh>
      <pointLight position={[0, 0.26, 0]} color="#ffb066" intensity={1.6} distance={2.4} decay={2} />
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.055, 0.055, 0.2, 20]} />
        <meshStandardMaterial color="#ffe6c2" emissive="#ffcf9a" emissiveIntensity={1.4} />
      </mesh>
    </group>
  )
}

function KhatamBox({ map }) {
  return (
    <group>
      <RoundedBox args={[0.28, 0.16, 0.2]} radius={0.012} smoothness={4} position={[0, 0.082, 0]}>
        <meshPhysicalMaterial map={map} roughness={0.34} clearcoat={0.7} clearcoatRoughness={0.2} metalness={0.15} />
      </RoundedBox>
      <mesh position={[0, 0.165, 0]}>
        <boxGeometry args={[0.282, 0.008, 0.202]} />
        <meshStandardMaterial {...brass} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.1, 0.101]}>
        <boxGeometry args={[0.03, 0.05, 0.008]} />
        <meshStandardMaterial {...brass} />
      </mesh>
    </group>
  )
}

function KhatamPlate({ map }) {
  const pts = useMemo(
    () => [
      [0, 0.004],
      [0.07, 0.002],
      [0.11, 0.008],
      [0.14, 0.02],
      [0.152, 0.032],
      [0.148, 0.038],
      [0.128, 0.026],
      [0.08, 0.012],
      [0, 0.01],
    ],
    []
  )
  return (
    <group rotation={[-Math.PI / 2.4, 0, 0]} position={[0, 0.13, 0]}>
      <mesh>
        <Lathe points={pts} />
        <meshPhysicalMaterial map={map} roughness={0.3} clearcoat={0.8} metalness={0.2} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.036, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.148, 48]} />
        <meshPhysicalMaterial map={map} roughness={0.28} clearcoat={0.9} metalness={0.22} />
      </mesh>
    </group>
  )
}

export function Vessel({ piece, maps }) {
  const map =
    piece.vessel === 'vase'
      ? maps.firouzeh
      : piece.vessel === 'ewer'
        ? maps.mina
        : piece.vessel === 'box' || piece.vessel === 'plate'
          ? maps.khatam
          : maps.mina

  const bump = maps.engrave
  switch (piece.vessel) {
    case 'nutset':
      return <NutSet bump={bump} />
    case 'fruitset':
      return <FruitSet bump={bump} />
    case 'vase':
      return <Vase map={map} />
    case 'ewer':
      return <Ewer map={map} />
    case 'bowl':
      return <CopperBowl bump={bump} />
    case 'lamp':
      return <ClayLamp pattern={maps.lamp} />
    case 'box':
      return <KhatamBox map={map} />
    case 'plate':
      return <KhatamPlate map={map} />
    default:
      return null
  }
}

export function Plinth({ w = 0.9, h = 0.85, d = 0.9 }) {
  return (
    <group>
      <RoundedBox args={[w, h, d]} radius={0.012} smoothness={3} position={[0, h / 2, 0]}>
        <meshStandardMaterial color="#12121a" roughness={0.55} metalness={0.15} />
      </RoundedBox>
      <mesh position={[0, h + 0.004, 0]}>
        <boxGeometry args={[w * 0.94, 0.008, d * 0.94]} />
        <meshStandardMaterial color="#2a2118" roughness={0.4} metalness={0.5} />
      </mesh>
    </group>
  )
}
