import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, Line, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { normalizeAngle } from '../lib/physics/bloch';

const CYAN = '#6fe0ff';
const AMBER = '#f2b75c';
const GRID = '#8ea0c2';
const AXIS = '#9caac5';
const PRECESSION_SPEED = 0.44; // rad/s

interface BlochSceneProps {
  /** Polar angle θ in radians, clamped to [0, π] by the caller. */
  theta: number;
  /** Azimuth φ in radians; mutated inside useFrame while precessing. */
  phaseRef: RefObject<number>;
  /** Whether Larmor precession is running. */
  precessing: boolean;
  /** Whether the stage is visible in viewport and tab is active. */
  active: boolean;
  /** Monotonic version bumped whenever φ is manually changed. */
  phaseVersion: number;
  /** Notifies parent when φ advances during precession. */
  onPhaseTick?: (phiRad: number) => void;
  /** Notifies parent if WebGL context is lost at runtime. */
  onContextLost?: () => void;
}

type Point3 = [number, number, number];

function circleSegments(
  sample: (t: number) => Point3,
  segments = 96,
): number[] {
  const out: number[] = [];
  let previous = sample(0);

  for (let i = 1; i <= segments; i++) {
    const current = sample((i / segments) * Math.PI * 2);
    out.push(...previous, ...current);
    previous = current;
  }

  return out;
}

/**
 * Thin latitude/longitude lines for the sphere. Latitudes include ±30°/±60°;
 * the equator is its own, slightly brighter line.
 */
function createSphereGridGeometry(): THREE.BufferGeometry {
  const positions: number[] = [];

  for (const latitude of [-60, -30, 30, 60]) {
    const lat = (latitude * Math.PI) / 180;
    const radius = Math.cos(lat);
    const y = Math.sin(lat);
    positions.push(
      ...circleSegments((t) => [
        radius * Math.cos(t),
        y,
        radius * Math.sin(t),
      ]),
    );
  }

  // Six great circles through the poles.
  for (let k = 0; k < 6; k++) {
    const azimuth = (k / 6) * Math.PI;
    const ux = Math.cos(azimuth);
    const uz = Math.sin(azimuth);

    positions.push(
      ...circleSegments((t) => [
        Math.sin(t) * ux,
        Math.cos(t),
        Math.sin(t) * uz,
      ]),
    );
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(positions, 3),
  );
  return geometry;
}

function createEquatorGeometry(): THREE.BufferGeometry {
  const positions = circleSegments(
    (t) => [Math.cos(t), 0, Math.sin(t)],
    128,
  );
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(positions, 3),
  );
  return geometry;
}

function Axis({
  from,
  to,
}: {
  from: Point3;
  to: Point3;
}) {
  return (
    <Line
      points={[from, to]}
      color={AXIS}
      lineWidth={1}
      transparent
      opacity={0.42}
    />
  );
}

interface SceneContentProps {
  theta: number;
  phaseRef: RefObject<number>;
  precessing: boolean;
  active: boolean;
  phaseVersion: number;
  onPhaseTick?: (phiRad: number) => void;
}

function SceneContent({
  theta,
  phaseRef,
  precessing,
  active,
  phaseVersion,
  onPhaseTick,
}: SceneContentProps) {
  const outerRef = useRef<THREE.Group>(null);
  const innerRef = useRef<THREE.Group>(null);
  const initialThetaRef = useRef(theta);
  const initialPhaseRef = useRef(phaseRef.current);
  const invalidate = useThree((state) => state.invalidate);

  const gridGeometry = useMemo(createSphereGridGeometry, []);
  const equatorGeometry = useMemo(createEquatorGeometry, []);

  useEffect(() => {
    return () => {
      gridGeometry.dispose();
    };
  }, [gridGeometry]);

  useEffect(() => {
    return () => {
      equatorGeometry.dispose();
    };
  }, [equatorGeometry]);

  // Trigger a frame render in demand mode when controls or visibility change.
  useEffect(() => {
    if (active) {
      invalidate();
    }
  }, [active, theta, phaseVersion, precessing, invalidate]);

  const arcPoints = useMemo<Point3[]>(() => {
    const steps = 44;
    const points: Point3[] = [];
    for (let i = 0; i <= steps; i++) {
      const t = (theta * i) / steps;
      // φ = 0 meridian: physics (sin t, 0, cos t) → three (sin t, cos t, 0)
      points.push([Math.sin(t), Math.cos(t), 0]);
    }
    return points;
  }, [theta]);

  const angleLabel = useMemo<Point3 | null>(() => {
    if (theta < 0.06) return null;
    const t = theta / 2;
    return [Math.sin(t) * 1.08, Math.cos(t) * 1.08, 0];
  }, [theta]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);

    if (innerRef.current) {
      const target = -theta;
      const next = THREE.MathUtils.damp(
        innerRef.current.rotation.z,
        target,
        10,
        delta,
      );
      if (Math.abs(next - target) < 1e-4) {
        innerRef.current.rotation.z = target;
      } else {
        innerRef.current.rotation.z = next;
        if (!precessing && active) {
          invalidate();
        }
      }
    }

    if (precessing && active) {
      phaseRef.current = normalizeAngle(
        phaseRef.current + delta * PRECESSION_SPEED,
      );
      onPhaseTick?.(phaseRef.current);
    }

    if (outerRef.current) {
      outerRef.current.rotation.y = phaseRef.current;
    }
  });

  return (
    <>
      <OrbitControls
        makeDefault
        enablePan={false}
        enableZoom={false}
        rotateSpeed={0.62}
        enableDamping
        dampingFactor={0.08}
        minPolarAngle={0.22}
        maxPolarAngle={Math.PI - 0.22}
      />

      {/* Sphere: line grid only, so the mathematical object stays the hero. */}
      <lineSegments geometry={gridGeometry}>
        <lineBasicMaterial
          color={GRID}
          transparent
          opacity={0.22}
          depthWrite={false}
        />
      </lineSegments>

      <lineSegments geometry={equatorGeometry}>
        <lineBasicMaterial
          color="#b3c2df"
          transparent
          opacity={0.38}
          depthWrite={false}
        />
      </lineSegments>

      {/* Coordinate axes: physics x is three x, physics z is three y,
          physics y is mapped to -three z so handedness is preserved. */}
      <Axis from={[-1.32, 0, 0]} to={[1.38, 0, 0]} />
      <Axis from={[0, 0, -1.38]} to={[0, 0, 1.32]} />
      <Axis from={[0, -1.32, 0]} to={[0, 1.38, 0]} />

      <group ref={outerRef} rotation={[0, initialPhaseRef.current, 0]}>
        {/* The θ arc lives in the same precessing frame as the state vector. */}
        {theta > 0.012 && (
          <Line
            points={arcPoints}
            color={AMBER}
            lineWidth={1.5}
            transparent
            opacity={0.72}
          />
        )}

        {angleLabel && (
          <Html
            position={angleLabel}
            center
            className="bloch-html"
            style={{ pointerEvents: 'none' }}
          >
            <span className="bloch-angle-label" aria-hidden="true">
              θ
            </span>
          </Html>
        )}

        {/* Arrow: a cylinder + cone pointing along +Y before rotation. */}
        <group ref={innerRef} rotation={[0, 0, -initialThetaRef.current]}>
          <mesh position={[0, 0.42, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 0.84, 24]} />
            <meshBasicMaterial color={CYAN} />
          </mesh>
          <mesh position={[0, 0.91, 0]}>
            <coneGeometry args={[0.058, 0.17, 36]} />
            <meshBasicMaterial color={CYAN} />
          </mesh>
          <mesh position={[0, 0.995, 0]}>
            <sphereGeometry args={[0.03, 18, 18]} />
            <meshBasicMaterial color="#e9fbff" />
          </mesh>
        </group>
      </group>

      {/* Axis labels are HTML overlays, so Chinese/math labels stay crisp and
          are not baked into a texture. */}
      <Html
        position={[0, 1.56, 0]}
        center
        className="bloch-html"
        style={{ pointerEvents: 'none' }}
      >
        <span className="bloch-axis-label" aria-hidden="true">
          z
        </span>
      </Html>
      <Html
        position={[1.56, 0, 0]}
        center
        className="bloch-html"
        style={{ pointerEvents: 'none' }}
      >
        <span className="bloch-axis-label" aria-hidden="true">
          x
        </span>
      </Html>
      <Html
        position={[0, 0, -1.56]}
        center
        className="bloch-html"
        style={{ pointerEvents: 'none' }}
      >
        <span className="bloch-axis-label" aria-hidden="true">
          y
        </span>
      </Html>
    </>
  );
}

export default function BlochScene({
  theta,
  phaseRef,
  precessing,
  active,
  phaseVersion,
  onPhaseTick,
  onContextLost,
}: BlochSceneProps) {
  const cleanupRef = useRef<(() => void) | null>(null);
  const onContextLostRef = useRef(onContextLost);
  onContextLostRef.current = onContextLost;

  useEffect(() => {
    return () => {
      cleanupRef.current?.();
      cleanupRef.current = null;
    };
  }, []);

  const frameloop = !active ? 'never' : precessing ? 'always' : 'demand';

  return (
    <Canvas
      frameloop={frameloop}
      dpr={[1, 2]}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      }}
      camera={{
        position: [2.85, 1.95, 3.4],
        fov: 38,
        near: 0.1,
        far: 60,
      }}
      style={{ background: 'transparent' }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        cleanupRef.current?.();
        const canvas = gl.domElement;
        const handleContextLost = (event: Event) => {
          event.preventDefault();
          onContextLostRef.current?.();
        };
        canvas.addEventListener('webglcontextlost', handleContextLost, false);
        cleanupRef.current = () => {
          canvas.removeEventListener(
            'webglcontextlost',
            handleContextLost,
            false,
          );
        };
      }}
    >
      <SceneContent
        theta={theta}
        phaseRef={phaseRef}
        precessing={precessing}
        active={active}
        phaseVersion={phaseVersion}
        onPhaseTick={onPhaseTick}
      />
    </Canvas>
  );
}
