'use client';

import { useEffect, useRef, useCallback } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Trail } from '@react-three/drei';
import * as THREE from 'three';
import { usePerformance } from '@/hooks/usePerformance';

// --- Types & Interfaces ---

interface CursorState {
  stateRef: React.MutableRefObject<{
    x: number;
    y: number;
    // We only track position now, not hover/click state for animation logic
    // but we might still use hover for subtle speed adjustments if desired.
    isHovering: boolean; 
  }>;
}

// --- Constants ---

const INTERACTIVE_TAGS = new Set(['A', 'BUTTON', 'INPUT', 'TEXTAREA', 'SELECT', 'LABEL']);
const INTERACTIVE_ROLES = new Set(['button', 'link', 'menuitem', 'tab', 'checkbox', 'radio', 'switch']);

// --- Helper: Check if element is interactive (Optimized) ---

function isElementInteractive(element: Element | null): boolean {
  if (!element || !(element instanceof HTMLElement)) return false;

  let current: HTMLElement | null = element;
  
  while (current && current !== document.body) {
    if (INTERACTIVE_TAGS.has(current.tagName)) return true;
    const role = current.getAttribute('role');
    if (role && INTERACTIVE_ROLES.has(role)) return true;
    if (current.classList.contains('hover-target')) return true;
    if (current.onclick !== null) return true;
    
    current = current.parentElement;
  }
  
  return false;
}

// --- 3D Components ---

function CursorModel({ stateRef }: CursorState) {
  const { viewport } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  
  // Smooth position tracking
  const position = useRef(new THREE.Vector3(0, 0, 0));
  
  // Constant Blue Color (formerly the 'Hover' color)
  const constantBlue = new THREE.Color('#60a5fa');
  const ringColor = new THREE.Color('#c084fc');

  useFrame((state, delta) => {
    const { x: rawX, y: rawY } = stateRef.current;

    // Convert to Normalized Device Coordinates (NDC): -1 to 1
    const nX = (rawX / window.innerWidth) * 2 - 1;
    const nY = -(rawY / window.innerHeight) * 2 + 1;

    // Convert NDC to Viewport Coordinates
    const x = (nX * viewport.width) / 2;
    const y = (nY * viewport.height) / 2;

    // Update Position with smooth lerp
    position.current.x = THREE.MathUtils.lerp(position.current.x, x, 0.85);
    position.current.y = THREE.MathUtils.lerp(position.current.y, y, 0.85);
    
    if (groupRef.current) {
      groupRef.current.position.set(position.current.x, position.current.y, 0);
      
      // Dynamic rotation based on velocity (adds fluidity)
      const velX = x - position.current.x;
      const velY = y - position.current.y;
      groupRef.current.rotation.z = -velX * 2;
      groupRef.current.rotation.x = velY * 2;
    }

    // Animations - Constant "Active" State
    const time = state.clock.getElapsedTime();
    
    // --- Core Animation ---
    if (coreRef.current) {
      
      const targetScale = 0.8; // A balanced middle ground size
      const breathe = Math.sin(time * 3) * 0.1;
      coreRef.current.scale.setScalar(targetScale + breathe);
      
      // Constant rotation speed (moderately fast, like it's active)
      const rotSpeed = 3.5; 
      coreRef.current.rotation.y += delta * rotSpeed;
      coreRef.current.rotation.z += delta * (rotSpeed * 0.5);

      (coreRef.current.material as THREE.MeshBasicMaterial).color = constantBlue;
    }

    // --- Rings Animation ---
    if (ring1Ref.current) {
      ring1Ref.current.rotation.x = time * 2;
      ring1Ref.current.rotation.y = time * 0.5;
      
      const scale = 1.0; // Slightly expanded constant size
      ring1Ref.current.scale.setScalar(scale);
      (ring1Ref.current.material as THREE.MeshBasicMaterial).color = ringColor;
    }

    if (ring2Ref.current) {
      ring2Ref.current.rotation.x = time * 1.5 + Math.PI / 2;
      ring2Ref.current.rotation.y = time * 0.8;
      
      const scale = 1.0;
      ring2Ref.current.scale.setScalar(scale);
      (ring2Ref.current.material as THREE.MeshBasicMaterial).color = ringColor;
    }
  });

  return (
    <group ref={groupRef}>
      <Trail
        width={0.5}
        length={4}
        color={constantBlue}
        attenuation={(t) => t * t}
      >
        <mesh ref={coreRef}>
          <icosahedronGeometry args={[0.035, 0]} />
          <meshBasicMaterial color={constantBlue} wireframe={true} />
        </mesh>
      </Trail>

      <mesh ref={ring1Ref}>
        <torusGeometry args={[0.09, 0.003, 16, 32]} />
        <meshBasicMaterial color={ringColor} transparent opacity={0.6} />
      </mesh>

      <mesh ref={ring2Ref}>
        <torusGeometry args={[0.065, 0.003, 16, 32]} />
        <meshBasicMaterial color={ringColor} transparent opacity={0.4} />
      </mesh>

      <pointLight color={constantBlue} intensity={2} distance={2} decay={2} />
    </group>
  );
}

// --- Main Component ---

export default function CustomCursor() {
  const config = usePerformance();
  
  const stateRef = useRef({
    x: 0,
    y: 0,
    isHovering: false,
  });
  
  const enabled = config.enableCustomCursor && !config.isTouch;

  // We keep the mouse tracking for position, but removed complex hover/click state logic
  // since the visual representation is now constant.
  
  useEffect(() => {
    if (!enabled) return;

    const onMouseMove = (e: MouseEvent) => {
      stateRef.current.x = e.clientX;
      stateRef.current.y = e.clientY;
    };

    // We still track mouse leaving window to hide/reset pos
    const onMouseLeave = () => {
      stateRef.current.x = -1000;
      stateRef.current.y = -1000;
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div 
      className="fixed inset-0 pointer-events-none z-[9999]"
      style={{ mixBlendMode: 'screen' }}
    >
      <Canvas
        orthographic={false}
        camera={{ position: [0, 0, 5], fov: 45 }}
        dpr={[1, 2]}
        gl={{ 
          alpha: true, 
          antialias: true,
          powerPreference: "high-performance" 
        }}
        // @ts-expect-error - R3F events prop accepts null
        events={null}
        style={{ pointerEvents: 'none' }}
      >
        <CursorModel stateRef={stateRef} />
      </Canvas>
      <style jsx global>{`
        @media (hover: hover) and (pointer: fine) {
          body, a, button, input, select, textarea, [role="button"], [role="link"] {
            cursor: none !important;
          }
        }
      `}</style>
    </div>
  );
}
