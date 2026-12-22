import { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

/**
 * Stylized placeholder sedan on a showroom turntable.
 * Replace this component with `useGLTF('/models/your-car.glb')` when your GLB model is ready.
 */
function PlaceholderCar({ headlightFactorRef }) {
  const leftHeadlightMatRef = useRef(null)
  const rightHeadlightMatRef = useRef(null)
  const leftBeamRef = useRef(null)
  const rightBeamRef = useRef(null)
  const floorGlowMatRef = useRef(null)

  const bodyMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#162642',
        metalness: 0.78,
        roughness: 0.24,
      }),
    []
  )

  const glassMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#070d18',
        metalness: 0.9,
        roughness: 0.12,
      }),
    []
  )

  const trimMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#0b1220',
        metalness: 0.4,
        roughness: 0.65,
      }),
    []
  )

  const wheelPositions = [
    [-0.78, 0.28, 1.08],
    [0.78, 0.28, 1.08],
    [-0.78, 0.28, -1.08],
    [0.78, 0.28, -1.08],
  ]

  useFrame(() => {
    const f = headlightFactorRef.current
    const emissiveStrength = 0.2 + f * 4.5
    if (leftHeadlightMatRef.current) {
      leftHeadlightMatRef.current.emissiveIntensity = emissiveStrength
    }
    if (rightHeadlightMatRef.current) {
      rightHeadlightMatRef.current.emissiveIntensity = emissiveStrength
    }
    if (leftBeamRef.current) {
      leftBeamRef.current.intensity = f * 18
    }
    if (rightBeamRef.current) {
      rightBeamRef.current.intensity = f * 18
    }
    if (floorGlowMatRef.current) {
      floorGlowMatRef.current.opacity = 0.04 + f * 0.26
    }
  })

  return (
    <group position={[0, 0.08, 0]}>
      {/* Lower body chassis */}
      <mesh position={[0, 0.48, 0]} material={bodyMat} castShadow receiveShadow>
        <boxGeometry args={[1.64, 0.44, 3.65]} />
      </mesh>

      {/* Sculpted hood */}
      <mesh
        position={[0, 0.66, 1.05]}
        rotation={[0.08, 0, 0]}
        material={bodyMat}
        castShadow
      >
        <boxGeometry args={[1.52, 0.16, 1.35]} />
      </mesh>

      {/* Cabin / Greenhouse */}
      <mesh position={[0, 0.9, -0.18]} material={glassMat} castShadow>
        <boxGeometry args={[1.38, 0.44, 1.72]} />
      </mesh>

      {/* Roof cap */}
      <mesh position={[0, 1.12, -0.22]} material={bodyMat} castShadow>
        <boxGeometry args={[1.32, 0.06, 1.38]} />
      </mesh>

      {/* Front grille */}
      <mesh position={[0, 0.44, 1.83]} material={trimMat}>
        <boxGeometry args={[0.92, 0.22, 0.04]} />
      </mesh>

      {/* Rear tail light bar */}
      <mesh position={[0, 0.56, -1.83]}>
        <boxGeometry args={[1.42, 0.08, 0.04]} />
        <meshStandardMaterial
          color="#ef4444"
          emissive="#dc2626"
          emissiveIntensity={1.2}
          roughness={0.2}
        />
      </mesh>

      {/* Left & Right Headlights (amber glow ramps up on scroll) */}
      <mesh position={[-0.56, 0.54, 1.83]}>
        <boxGeometry args={[0.3, 0.11, 0.05]} />
        <meshStandardMaterial
          ref={leftHeadlightMatRef}
          color="#ffe6a3"
          emissive="#ffb020"
          emissiveIntensity={0.2}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0.56, 0.54, 1.83]}>
        <boxGeometry args={[0.3, 0.11, 0.05]} />
        <meshStandardMaterial
          ref={rightHeadlightMatRef}
          color="#ffe6a3"
          emissive="#ffb020"
          emissiveIntensity={0.2}
          toneMapped={false}
        />
      </mesh>

      {/* Actual SpotLights projecting amber beams forward onto the floor */}
      <spotLight
        ref={leftBeamRef}
        position={[-0.56, 0.56, 1.88]}
        angle={0.45}
        penumbra={0.75}
        distance={8}
        decay={1.8}
        color="#ffb020"
        intensity={0}
      />
      <spotLight
        ref={rightBeamRef}
        position={[0.56, 0.56, 1.88]}
        angle={0.45}
        penumbra={0.75}
        distance={8}
        decay={1.8}
        color="#ffb020"
        intensity={0}
      />

      {/* Subtle amber headlight pool on the floor in front of the car */}
      <mesh
        position={[0, 0.02, 3.1]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <circleGeometry args={[1.6, 32]} />
        <meshBasicMaterial
          ref={floorGlowMatRef}
          color="#ffb020"
          transparent
          opacity={0.04}
          depthWrite={false}
        />
      </mesh>

      {/* Wheels */}
      {wheelPositions.map(([x, y, z], idx) => (
        <group key={idx} position={[x, y, z]}>
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.32, 0.32, 0.22, 24]} />
            <meshStandardMaterial color="#0c111b" roughness={0.8} metalness={0.2} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.19, 0.19, 0.23, 16]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.25} metalness={0.85} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function ShowroomStage({ scrollProgressRef }) {
  const turntableRef = useRef(null)
  const headlightFactorRef = useRef(0)

  useFrame((state, delta) => {
    const p = THREE.MathUtils.clamp(scrollProgressRef.current ?? 0, 0, 1)

    // Smoothly ramp headlights ON between scroll 0.08 and 0.65
    const targetHeadlight = THREE.MathUtils.smoothstep(p, 0.08, 0.65)
    headlightFactorRef.current = THREE.MathUtils.lerp(
      headlightFactorRef.current,
      targetHeadlight,
      Math.min(1, delta * 6)
    )

    // Rotate turntable on scroll + subtle idle drift
    if (turntableRef.current) {
      const targetRotY = -0.62 + p * Math.PI * 1.15
      turntableRef.current.rotation.y = THREE.MathUtils.lerp(
        turntableRef.current.rotation.y,
        targetRotY,
        Math.min(1, delta * 5)
      )
    }

    // Slow camera movement on scroll (responsive to viewport width)
    const isNarrow = state.size.width < 768
    const baseDist = isNarrow ? 6.6 : 5.4
    const targetCamX = THREE.MathUtils.lerp(isNarrow ? 1.4 : 2.3, -1.6, p)
    const targetCamY = THREE.MathUtils.lerp(2.05, 1.55, p)
    const targetCamZ = THREE.MathUtils.lerp(baseDist, baseDist - 1.1, p)

    state.camera.position.x = THREE.MathUtils.lerp(
      state.camera.position.x,
      targetCamX,
      Math.min(1, delta * 4)
    )
    state.camera.position.y = THREE.MathUtils.lerp(
      state.camera.position.y,
      targetCamY,
      Math.min(1, delta * 4)
    )
    state.camera.position.z = THREE.MathUtils.lerp(
      state.camera.position.z,
      targetCamZ,
      Math.min(1, delta * 4)
    )
    state.camera.lookAt(0, 0.55, 0)
  })

  return (
    <>
      <color attach="background" args={['#050B16']} />
      <fog attach="fog" args={['#050B16', 7, 19]} />

      {/* Night showroom lighting */}
      <ambientLight intensity={0.35} color="#cbd5e1" />
      <directionalLight
        position={[4, 7, 4]}
        intensity={1.35}
        color="#e2e8f0"
        castShadow
      />
      {/* Warm amber architectural rim light */}
      <pointLight position={[-3.5, 2.6, -2.5]} intensity={14} color="#f59e0b" distance={10} />
      <pointLight position={[3.2, 1.8, -3]} intensity={8} color="#38bdf8" distance={9} />

      {/* Showroom floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <circleGeometry args={[14, 64]} />
        <meshStandardMaterial color="#060d1b" roughness={0.35} metalness={0.6} />
      </mesh>

      {/* Rotating Turntable + Car */}
      <group ref={turntableRef} position={[0, 0, 0]}>
        {/* Turntable deck */}
        <mesh position={[0, 0.04, 0]} receiveShadow>
          <cylinderGeometry args={[2.55, 2.68, 0.08, 64]} />
          <meshStandardMaterial color="#0b1528" roughness={0.3} metalness={0.75} />
        </mesh>

        {/* Glowing amber turntable ring */}
        <mesh position={[0, 0.085, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.46, 2.53, 64]} />
          <meshStandardMaterial
            color="#ffb020"
            emissive="#f59e0b"
            emissiveIntensity={1.6}
            toneMapped={false}
          />
        </mesh>

        <PlaceholderCar headlightFactorRef={headlightFactorRef} />
      </group>
    </>
  )
}

export default function HeroShowroom3D({ scrollProgressRef }) {
  return (
    <div
      className="pointer-events-none h-full w-full select-none"
      style={{ touchAction: 'pan-y' }}
      aria-hidden="true"
    >
      <Canvas
        shadows
        dpr={[1, 1.75]}
        camera={{ position: [2.3, 2.05, 5.4], fov: 42, near: 0.1, far: 40 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        style={{ pointerEvents: 'none', touchAction: 'pan-y' }}
      >
        <ShowroomStage scrollProgressRef={scrollProgressRef} />
      </Canvas>
    </div>
  )
}
