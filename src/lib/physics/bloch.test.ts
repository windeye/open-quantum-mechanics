import { describe, expect, it } from 'vitest';
import {
  blochProbabilities,
  blochVector,
  clampTheta,
  degToRad,
  radToDeg,
  spinPlusProbability,
} from './bloch';

describe('Bloch sphere physics', () => {
  it('produces unit-length Bloch vectors', () => {
    for (const theta of [0, Math.PI / 4, Math.PI / 2, Math.PI, 2.3]) {
      for (const phi of [0, 0.7, Math.PI, 4.2]) {
        const [x, y, z] = blochVector(theta, phi);
        expect(Math.hypot(x, y, z)).toBeCloseTo(1, 12);
      }
    }
  });

  it('maps the north and south poles to |0⟩ and |1⟩', () => {
    expect(blochVector(0, 0)).toEqual([0, 0, 1]);
    expect(blochVector(Math.PI, 0)[2]).toBeCloseTo(-1, 12);
  });

  it('maps the equator to equal measurement probabilities along z', () => {
    const { p0, p1 } = blochProbabilities(Math.PI / 2);
    expect(p0).toBeCloseTo(0.5, 12);
    expect(p1).toBeCloseTo(0.5, 12);
  });

  it('keeps probabilities normalized from 0 to π', () => {
    for (let i = 0; i <= 20; i++) {
      const theta = (i / 20) * Math.PI;
      const { p0, p1 } = blochProbabilities(theta);
      expect(p0 + p1).toBeCloseTo(1, 12);
      expect(p0).toBeGreaterThanOrEqual(0);
      expect(p1).toBeGreaterThanOrEqual(0);
    }
  });

  it('identifies the +x and +y eigenstates', () => {
    expect(spinPlusProbability(Math.PI / 2, 0, 'x')).toBeCloseTo(1, 12);
    expect(spinPlusProbability(Math.PI / 2, Math.PI / 2, 'y')).toBeCloseTo(
      1,
      12,
    );
  });

  it('shows that a relative phase changes the +x outcome', () => {
    expect(spinPlusProbability(Math.PI / 2, 0, 'x')).toBeCloseTo(1, 12);
    expect(spinPlusProbability(Math.PI / 2, Math.PI, 'x')).toBeCloseTo(0, 12);
  });

  it('wraps angles and clamps the polar angle', () => {
    expect(clampTheta(-1)).toBe(0);
    expect(clampTheta(10)).toBeCloseTo(Math.PI, 12);
    expect(blochVector(Math.PI / 2, -Math.PI / 2)).toEqual([
      expect.closeTo(0, 12),
      expect.closeTo(-1, 12),
      expect.closeTo(0, 12),
    ]);
  });

  it('round-trips degrees and radians', () => {
    expect(radToDeg(degToRad(37))).toBeCloseTo(37, 12);
  });
});
