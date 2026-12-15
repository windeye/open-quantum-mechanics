/**
 * Spin-1/2 / Bloch sphere helpers.
 *
 * State convention:
 *   |ψ⟩ = cos(θ/2)|0⟩ + e^{iφ} sin(θ/2)|1⟩
 *
 * The Bloch vector lives in the physics frame:
 *   x right, y away, z up.
 * The Three.js scene maps it to Three coordinates separately, keeping the
 * physics handedness intact.
 */

export type Vec3 = [number, number, number];

export const TAU = Math.PI * 2;

export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

export function clampTheta(theta: number): number {
  return Math.min(Math.PI, Math.max(0, theta));
}

export function normalizeAngle(phi: number): number {
  const wrapped = phi % TAU;
  return wrapped < 0 ? wrapped + TAU : wrapped;
}

/**
 * Bloch vector for the spin state, in the physics frame.
 */
export function blochVector(theta: number, phi: number): Vec3 {
  const t = clampTheta(theta);
  const p = normalizeAngle(phi);
  return [
    Math.sin(t) * Math.cos(p),
    Math.sin(t) * Math.sin(p),
    Math.cos(t),
  ];
}

/**
 * Probabilities of measuring spin-up / spin-down along z.
 */
export function blochProbabilities(theta: number): { p0: number; p1: number } {
  const t = clampTheta(theta);
  const p1 = Math.sin(t / 2) ** 2;
  return { p0: 1 - p1, p1 };
}

/**
 * Probability of a "+1/2" outcome when measuring along a Cartesian axis.
 * For a pure state, P(+) = (1 + n · r) / 2 where r is the Bloch vector.
 */
export function spinPlusProbability(
  theta: number,
  phi: number,
  axis: 'x' | 'y' | 'z',
): number {
  const [x, y, z] = blochVector(theta, phi);
  const component = axis === 'x' ? x : axis === 'y' ? y : z;
  return (1 + component) / 2;
}
