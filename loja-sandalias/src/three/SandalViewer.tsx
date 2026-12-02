import { ContactShadows, OrbitControls } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Component, Suspense, forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState, type ReactNode } from 'react'
import * as THREE from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import type { SandalConfig, SandalModel } from '../types'
import { Sandal } from './Sandal'

export type CameraView = 'livre' | 'superior' | 'lateral' | 'frente' | 'detalhe' | 'foto'

const VIEWS: Record<Exclude<CameraView, 'livre'>, { pos: [number, number, number]; target: [number, number, number] }> = {
  frente: { pos: [4.7, 3.9, -2.7], target: [0, 0.2, -0.2] },
  superior: { pos: [0.01, 8.6, 0.6], target: [0, 0, 0] },
  lateral: { pos: [7.2, 1.5, 0.4], target: [0, 0.3, 0] },
  detalhe: { pos: [1.2, 2.6, -3.4], target: [0, 0.4, -0.9] },
  // mesmo ângulo das fotos do ateliê: de cima, dedos voltados para a câmera
  foto: { pos: [0, 7.6, -3.2], target: [0, 0, -0.15] },
}

export interface ViewerHandle {
  snapshot: (size?: number) => string | null
  setView: (v: CameraView) => void
}

function webglAvailable() {
  try {
    const c = document.createElement('canvas')
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')))
  } catch {
    return false
  }
}

class ErrorBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

interface Props {
  config: SandalConfig
  pair?: boolean
  fallbackImage?: string
  interactive?: boolean
  autoRotate?: boolean
  initialView?: Exclude<CameraView, 'livre'>
  className?: string
  /** modelo ainda não salvo (pré-visualização no painel) */
  model?: SandalModel
}

export const SandalViewer = forwardRef<ViewerHandle, Props>(function SandalViewer(
  { config, pair = false, fallbackImage, interactive = true, autoRotate = false, initialView = 'frente', className = '', model },
  ref,
) {
  const [supported] = useState(webglAvailable)
  const bridge = useRef<ViewerHandle | null>(null)
  useImperativeHandle(ref, () => ({
    snapshot: (s) => bridge.current?.snapshot(s) ?? null,
    setView: (v) => bridge.current?.setView(v),
  }))

  const fallback = (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center">
      {fallbackImage && <img src={fallbackImage} alt="Foto do modelo" className="max-h-[80%] rounded-sm object-contain shadow-soft" />}
      <p className="text-xs text-mocha">Visualização 3D indisponível neste dispositivo — exibindo a foto do modelo.</p>
    </div>
  )

  if (!supported) return <div className={className}>{fallback}</div>

  return (
    <div className={`relative ${className}`}>
      <ErrorBoundary fallback={fallback}>
        <Canvas
          shadows="soft"
          dpr={[1, 1.75]}
          camera={{ fov: 32, position: VIEWS[initialView].pos, near: 0.1, far: 60 }}
          gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 0.82 }}
          style={{ touchAction: interactive ? 'none' : 'auto' }}
        >
          <Suspense fallback={null}>
            <Scene config={config} model={model} pair={pair} interactive={interactive} autoRotate={autoRotate} initialView={initialView} bridge={bridge} />
          </Suspense>
        </Canvas>
      </ErrorBoundary>
    </div>
  )
})

function Scene({
  config,
  pair,
  interactive,
  autoRotate,
  initialView,
  bridge,
  model,
}: {
  config: SandalConfig
  model?: SandalModel
  pair: boolean
  interactive: boolean
  autoRotate: boolean
  initialView: Exclude<CameraView, 'livre'>
  bridge: React.MutableRefObject<ViewerHandle | null>
}) {
  const { gl, scene, camera } = useThree()
  const controls = useRef<OrbitControlsImpl>(null)
  const goal = useRef<{ pos: THREE.Vector3; target: THREE.Vector3 } | null>(null)
  const pop = useRef(0)
  const group = useRef<THREE.Group>(null)

  useEffect(() => {
    bridge.current = {
      snapshot: (size = 420) => {
        try {
          gl.render(scene, camera)
          const src = gl.domElement
          // recorte quadrado central, levemente aproximado
          const side = Math.min(src.width, src.height) * 0.9
          const sx = (src.width - side) / 2
          const sy = (src.height - side) / 2
          const c = document.createElement('canvas')
          c.width = c.height = size
          const ctx = c.getContext('2d')!
          ctx.fillStyle = '#F4EEE4'
          ctx.fillRect(0, 0, size, size)
          ctx.drawImage(src, sx, sy, side, side, 0, 0, size, size)
          return c.toDataURL('image/jpeg', 0.82)
        } catch {
          return null
        }
      },
      setView: (v) => {
        if (v === 'livre') return
        const view = VIEWS[v]
        goal.current = { pos: new THREE.Vector3(...view.pos), target: new THREE.Vector3(...view.target) }
      },
    }
  }, [gl, scene, camera, bridge])

  useEffect(() => {
    const t = VIEWS[initialView].target
    controls.current?.target.set(...t)
    controls.current?.update()
  }, [initialView])

  // pequena "respiração" ao trocar a configuração
  const key = useMemo(() => JSON.stringify(config), [config])
  useEffect(() => {
    pop.current = 1
  }, [key])

  useFrame((_, dt) => {
    if (goal.current && controls.current) {
      const k = 1 - Math.pow(0.002, dt)
      camera.position.lerp(goal.current.pos, k)
      controls.current.target.lerp(goal.current.target, k)
      controls.current.update()
      if (camera.position.distanceTo(goal.current.pos) < 0.02) goal.current = null
    }
    if (group.current) {
      pop.current = Math.max(0, pop.current - dt * 2.5)
      const s = 1 + Math.sin(pop.current * Math.PI) * 0.018
      group.current.scale.setScalar(s)
    }
  })

  return (
    <>
      <StudioEnvironment />
      <hemisphereLight args={['#fff8ef', '#b9a58c', 0.18]} />
      <directionalLight
        position={[2.5, 7, -3.5]}
        intensity={1.25}
        color="#fff4e6"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.015}
        shadow-radius={4}
        shadow-camera-left={-3.2}
        shadow-camera-right={3.2}
        shadow-camera-top={3.2}
        shadow-camera-bottom={-3.2}
        shadow-camera-near={1}
        shadow-camera-far={16}
      />
      <directionalLight position={[-5, 3, 3]} intensity={0.3} color="#eef0ff" />

      <group ref={group}>
        {pair ? (
          <>
            <group position={[0.95, 0, 0.1]} rotation={[0, -0.1, 0]}>
              <Sandal config={config} model={model} />
            </group>
            <group position={[-0.95, 0, -0.05]} rotation={[0, 0.1, 0]} scale={[-1, 1, 1]}>
              <Sandal config={config} model={model} />
            </group>
          </>
        ) : (
          <Sandal config={config} model={model} />
        )}
      </group>

      <ContactShadows key={key + pair} position={[0, -0.005, 0]} opacity={0.42} scale={pair ? 9 : 7} blur={2.4} far={2} resolution={512} frames={1} color="#5a4636" />

      <OrbitControls
        ref={controls}
        enabled={interactive}
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        minDistance={2.2}
        maxDistance={13}
        maxPolarAngle={Math.PI / 2.08}
        autoRotate={autoRotate}
        autoRotateSpeed={0.8}
        onStart={() => (goal.current = null)}
      />
    </>
  )
}

/** Ambiente de estúdio gerado em código (sem downloads): reflexos nítidos para metais e cristais. */
function StudioEnvironment() {
  const { gl, scene } = useThree()
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl)
    const env = pmrem.fromScene(new RoomEnvironment(), 0.035).texture
    scene.environment = env
    scene.environmentIntensity = 0.55
    return () => {
      scene.environment = null
      env.dispose()
      pmrem.dispose()
    }
  }, [gl, scene])
  return null
}
