'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, MeshDistortMaterial, PerspectiveCamera, Stars } from '@react-three/drei';
import { useEffect, useRef, useMemo, memo, Suspense } from 'react';
import * as THREE from 'three';
import { usePerformance, type PerformanceConfig } from '@/hooks/usePerformance';

// Custom hook for scroll tracking - throttled for performance
function useScrollProgress() {
  const scrollRef = useRef(0);
  const targetRef = useRef(0);

  useEffect(() => {
    let ticking = false;
    
    const handleScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
          targetRef.current = scrollHeight > 0 ? window.scrollY / scrollHeight : 0;
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useFrame(() => {
    scrollRef.current = THREE.MathUtils.lerp(scrollRef.current, targetRef.current, 0.025);
  });

  return scrollRef;
}

// Custom hook for mouse tracking - throttled
function useMousePosition(enabled: boolean = true) {
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!enabled) return;
    
    let ticking = false;
    
    const handleMouseMove = (event: MouseEvent) => {
      if (!ticking) {
        requestAnimationFrame(() => {
          mouseRef.current.x = (event.clientX / window.innerWidth) * 2 - 1;
          mouseRef.current.y = -(event.clientY / window.innerHeight) * 2 + 1;
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [enabled]);

  return mouseRef;
}

// Color palette for different scroll positions
const SECTION_COLORS = {
  hero: { primary: '#6b2cf5', secondary: '#a855f7', accent: '#3a18a8' },
  portfolio: { primary: '#3b82f6', secondary: '#60a5fa', accent: '#1d4ed8' },
  process: { primary: '#8b5cf6', secondary: '#a78bfa', accent: '#6d28d9' },
  pricing: { primary: '#ec4899', secondary: '#f472b6', accent: '#be185d' },
  reviews: { primary: '#14b8a6', secondary: '#2dd4bf', accent: '#0d9488' },
  contact: { primary: '#f59e0b', secondary: '#fbbf24', accent: '#d97706' },
};

function getInterpolatedColor(scroll: number, colorKey: 'primary' | 'secondary' | 'accent') {
  const sections = Object.values(SECTION_COLORS);
  const sectionCount = sections.length;
  const sectionIndex = Math.min(Math.floor(scroll * sectionCount), sectionCount - 1);
  const nextIndex = Math.min(sectionIndex + 1, sectionCount - 1);
  const t = (scroll * sectionCount) % 1;

  const currentColor = new THREE.Color(sections[sectionIndex][colorKey]);
  const nextColor = new THREE.Color(sections[nextIndex][colorKey]);

  return currentColor.lerp(nextColor, t);
}

function TorusShape({ basePosition }: { basePosition: [number, number, number] }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.MeshStandardMaterial>(null);
  const scrollProgress = useScrollProgress();
  const mouse = useMousePosition();

  useFrame((state, delta) => {
    if (!meshRef.current || !materialRef.current) return;

    const scroll = scrollProgress.current;
    const time = state.clock.elapsedTime;

    const driftX = Math.sin(time * 0.15 + scroll * Math.PI) * 0.3;
    const driftY = Math.cos(time * 0.12) * 0.2;
    const driftZ = Math.sin(scroll * Math.PI) * 0.5;

    meshRef.current.position.x = basePosition[0] + driftX;
    meshRef.current.position.y = basePosition[1] + driftY - scroll * 0.8;
    meshRef.current.position.z = basePosition[2] + driftZ;

    meshRef.current.position.x += mouse.current.x * 0.15;
    meshRef.current.position.y += mouse.current.y * 0.15;

    meshRef.current.rotation.x += delta * 0.2;
    meshRef.current.rotation.y += delta * 0.15;

    const breathe = 1 + Math.sin(time * 0.8) * 0.03;
    meshRef.current.scale.setScalar(1.2 * breathe);

    const newColor = getInterpolatedColor(scroll, 'primary');
    materialRef.current.color.lerp(newColor, 0.02);
    materialRef.current.emissive.lerp(getInterpolatedColor(scroll, 'accent'), 0.02);
    materialRef.current.emissiveIntensity = 0.4 + scroll * 0.15;
  });

  return (
    <Float speed={0.25} rotationIntensity={0.25} floatIntensity={1.5}>
      <mesh ref={meshRef} position={basePosition}>
        <torusGeometry args={[0.8, 0.3, 16, 100]} />
        <meshStandardMaterial
          ref={materialRef}
          color="#6b2cf5"
          roughness={0.12}
          metalness={0.9}
          emissive="#3a18a8"
          emissiveIntensity={0.45}
        />
      </mesh>
    </Float>
  );
}

function IcosahedronShape({ basePosition }: { basePosition: [number, number, number] }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const scrollProgress = useScrollProgress();
  const mouse = useMousePosition();

  useFrame((state) => {
    if (!meshRef.current) return;

    const scroll = scrollProgress.current;
    const time = state.clock.elapsedTime;

    const floatX = Math.sin(time * 0.1) * 0.4;
    const floatY = Math.cos(time * 0.15) * 0.3;
    const floatZ = Math.sin(time * 0.08) * 0.2;

    meshRef.current.position.x = basePosition[0] + floatX;
    meshRef.current.position.y = basePosition[1] + floatY - scroll * 1.2;
    meshRef.current.position.z = basePosition[2] + floatZ;

    meshRef.current.position.x += mouse.current.x * 0.2;
    meshRef.current.position.y += mouse.current.y * 0.2;

    const breathe = 1 + Math.sin(time * 0.6) * 0.04;
    meshRef.current.scale.setScalar(1.5 * breathe);

    const material = meshRef.current.material as THREE.MeshPhysicalMaterial;
    if (material && material.color && material.emissive) {
      const newColor = getInterpolatedColor(scroll, 'secondary');
      material.color.lerp(newColor, 0.015);
      material.emissive.lerp(getInterpolatedColor(scroll, 'accent'), 0.015);
    }
  });

  return (
    <Float speed={2} rotationIntensity={2} floatIntensity={1}>
      <mesh ref={meshRef} position={basePosition}>
        <icosahedronGeometry args={[1, 0]} />
        <MeshDistortMaterial
          color="#d946ef"
          distort={0.5}
          speed={2.5}
          roughness={0.05}
          metalness={0.4}
          emissive="#d946ef"
          emissiveIntensity={0.45}
        />
      </mesh>
    </Float>
  );
}

function SphereShape({ basePosition }: { basePosition: [number, number, number] }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.MeshStandardMaterial>(null);
  const scrollProgress = useScrollProgress();
  const mouse = useMousePosition();

  useFrame((state) => {
    if (!meshRef.current || !materialRef.current) return;

    const scroll = scrollProgress.current;
    const time = state.clock.elapsedTime;

    const floatX = Math.sin(time * 0.12) * 0.25;
    const floatY = Math.cos(time * 0.1) * 0.2;
    const floatZ = Math.sin(time * 0.08) * 0.15;

    meshRef.current.position.x = basePosition[0] + floatX;
    meshRef.current.position.y = basePosition[1] + floatY - scroll * 1.5;
    meshRef.current.position.z = basePosition[2] + floatZ;

    meshRef.current.position.x += mouse.current.x * 0.18;
    meshRef.current.position.y += mouse.current.y * 0.18;

    const breathe = 1 + Math.sin(time * 0.7) * 0.04;
    meshRef.current.scale.setScalar(breathe);

    const newColor = getInterpolatedColor(scroll, 'secondary');
    materialRef.current.color.lerp(newColor, 0.02);
    materialRef.current.emissive.lerp(getInterpolatedColor(scroll, 'accent'), 0.02);
  });

  return (
    <Float speed={2} rotationIntensity={2} floatIntensity={2}>
      <mesh ref={meshRef} position={basePosition}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshStandardMaterial
          ref={materialRef}
          color="#a855f7"
          roughness={0.18}
          metalness={0.65}
          emissive="#7e22ce"
          emissiveIntensity={0.4}
        />
      </mesh>
    </Float>
  );
}

function ExpandingRing() {
  const meshRef = useRef<THREE.Mesh>(null);
  const scrollProgress = useScrollProgress();

  useFrame((state) => {
    if (!meshRef.current) return;

    const scroll = scrollProgress.current;
    const time = state.clock.elapsedTime;

    const scale = 1 + scroll * 0.5;
    meshRef.current.scale.set(scale, scale, 1);
    meshRef.current.position.y = -3 + scroll * 1.5;
    meshRef.current.rotation.z = time * 0.02;

    const material = meshRef.current.material as THREE.MeshBasicMaterial;
    material.opacity = Math.sin(scroll * Math.PI) * 0.15;
  });

  return (
    <mesh ref={meshRef} position={[0, -3, -4]} rotation={[Math.PI / 2, 0, 0]}>
      <ringGeometry args={[1.8, 2, 64]} />
      <meshBasicMaterial color="#a855f7" transparent opacity={0} side={THREE.DoubleSide} />
    </mesh>
  );
}

const OrbitalParticles = memo(function OrbitalParticles({ count = 150 }: { count?: number }) {
  const pointsRef = useRef<THREE.Points>(null);
  const scrollProgress = useScrollProgress();

  const [positions, initialPositions] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const initial: { angle: number; radius: number; speed: number; yOffset: number }[] = [];

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 4 + Math.random() * 5;
      const yOffset = (Math.random() - 0.5) * 8;

      pos[i * 3] = Math.cos(angle) * radius;
      pos[i * 3 + 1] = yOffset;
      pos[i * 3 + 2] = Math.sin(angle) * radius;

      initial.push({
        angle,
        radius,
        speed: 0.02 + Math.random() * 0.05,
        yOffset,
      });
    }

    return [pos, initial];
  }, [count]);

  useFrame((state) => {
    if (!pointsRef.current) return;

    const scroll = scrollProgress.current;
    const time = state.clock.elapsedTime;
    const positionAttr = pointsRef.current.geometry.attributes.position;

    for (let i = 0; i < count; i++) {
      const { angle, radius, speed, yOffset } = initialPositions[i];
      const currentAngle = angle + time * speed;

      positionAttr.setXYZ(
        i,
        Math.cos(currentAngle) * radius,
        yOffset + Math.sin(time * speed * 0.5) * 0.3 - scroll * 1.5,
        Math.sin(currentAngle) * radius
      );
    }

    positionAttr.needsUpdate = true;
    pointsRef.current.rotation.y = time * 0.01;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.03}
        color="#a855f7"
        transparent
        opacity={0.6}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
});

function DynamicLights() {
  const light1Ref = useRef<THREE.DirectionalLight>(null);
  const light2Ref = useRef<THREE.DirectionalLight>(null);
  const pointLightRef = useRef<THREE.PointLight>(null);
  const scrollProgress = useScrollProgress();

  useFrame((state) => {
    const scroll = scrollProgress.current;
    const time = state.clock.elapsedTime;

    if (light1Ref.current) {
      const color1 = getInterpolatedColor(scroll, 'primary');
      light1Ref.current.color.lerp(color1, 0.015);
      light1Ref.current.position.x = 5 + Math.sin(time * 0.1) * 0.5;
    }

    if (light2Ref.current) {
      const color2 = getInterpolatedColor(scroll, 'secondary');
      light2Ref.current.color.lerp(color2, 0.015);
      light2Ref.current.position.y = -5 + Math.cos(time * 0.08) * 0.5;
    }

    if (pointLightRef.current) {
      pointLightRef.current.intensity = 1 + Math.sin(time * 0.5) * 0.1;
    }
  });

  return (
    <>
      <ambientLight intensity={0.2} />
      <directionalLight ref={light1Ref} position={[5, 5, 5]} intensity={2} color="#c084fc" />
      <directionalLight ref={light2Ref} position={[-5, -5, -5]} intensity={2} color="#3b82f6" />
      <pointLight ref={pointLightRef} position={[0, 0, 2]} intensity={1} color="#f0abfc" />
    </>
  );
}

function DynamicEnvironment() {
  const { scene } = useThree();
  const scrollProgress = useScrollProgress();

  useFrame(() => {
    const scroll = scrollProgress.current;

    if (scene.fog instanceof THREE.Fog) {
      scene.fog.near = 5;
      scene.fog.far = 22 + scroll * 3;

      const fogColor = getInterpolatedColor(scroll, 'accent');
      scene.fog.color.lerp(fogColor.multiplyScalar(0.08), 0.008);
    }
  });

  return (
    <>
      <color attach="background" args={['#020005']} />
      <fog attach="fog" args={['#020005', 5, 20]} />
    </>
  );
}

// Inner scene content - memoized to prevent re-renders
const SceneContent = memo(function SceneContent({ config }: { config: PerformanceConfig }) {
  const { enableParticles, particleCount, starCount, tier } = config;
  
  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0, 8]} />
      <DynamicEnvironment />
      <DynamicLights />
      {starCount > 0 && (
        <Stars 
          radius={100} 
          depth={50} 
          count={starCount} 
          factor={tier === 'high' ? 4 : 3} 
          saturation={0} 
          fade 
          speed={tier === 'low' ? 0.5 : 1} 
        />
      )}
      <TorusShape basePosition={[-3.5, 1, 1]} />
      {tier !== 'low' && <IcosahedronShape basePosition={[3.5, -1, 1.5]} />}
      <SphereShape basePosition={[1.5, 3.5, -1]} />
      {tier === 'high' && <ExpandingRing />}
      {enableParticles && <OrbitalParticles count={particleCount} />}
    </>
  );
});

export default function Scene() {
  const config = usePerformance();
  
  // Don't render 3D scene if disabled
  if (!config.enable3DScene) {
    return (
      <div className="fixed inset-0 z-0 h-screen w-full pointer-events-none bg-gradient-to-b from-[#0a0015] via-[#050010] to-black" />
    );
  }

  return (
    <div className="fixed inset-0 z-0 h-screen w-full pointer-events-none">
      <Canvas 
        dpr={config.dpr} 
        performance={{ min: 0.5 }}
        frameloop={config.tier === 'low' ? 'demand' : 'always'}
      >
        <Suspense fallback={null}>
          <SceneContent config={config} />
        </Suspense>
      </Canvas>
    </div>
  );
}
