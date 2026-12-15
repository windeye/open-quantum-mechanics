import { blochVector } from '../lib/physics/bloch';

interface BlochFallbackProps {
  theta: number;
  phi: number;
}

type Point3 = [number, number, number];

function project([x, y, z]: Point3, cx: number, cy: number, scale: number) {
  const azimuth = -Math.PI / 6;
  const elevation = 0.34;
  const screenX = x * Math.cos(azimuth) - y * Math.sin(azimuth);
  const screenY =
    z * Math.cos(elevation) -
    (x * Math.sin(azimuth) + y * Math.cos(azimuth)) * Math.sin(elevation);
  return [cx + screenX * scale, cy - screenY * scale] as const;
}

function polyline(
  sample: (t: number) => Point3,
  cx: number,
  cy: number,
  scale: number,
  steps = 72,
): string {
  const points: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const [x, y] = project(
      sample((i / steps) * Math.PI * 2),
      cx,
      cy,
      scale,
    );
    points.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`);
  }
  return points.join(' ');
}

/**
 * Static 2D fallback used when WebGL is unavailable. It uses the same physics
 * state and is intentionally a simplified, readable diagram, not a fake 3D
 * renderer.
 */
export default function BlochFallback({ theta, phi }: BlochFallbackProps) {
  const cx = 180;
  const cy = 160;
  const scale = 108;
  const [bx, by, bz] = blochVector(theta, phi);
  const [tx, ty] = project([bx, by, bz], cx, cy, scale);
  const equator = polyline((t) => [Math.cos(t), Math.sin(t), 0], cx, cy, scale);
  const meridian = polyline(
    (t) => [Math.sin(t), 0, Math.cos(t)],
    cx,
    cy,
    scale,
  );

  const axes: Array<{ label: string; from: Point3; to: Point3; labelAt: Point3 }> =
    [
      {
        label: 'x',
        from: [-1.15, 0, 0],
        to: [1.15, 0, 0],
        labelAt: [1.3, 0, 0],
      },
      {
        label: 'y',
        from: [0, -1.15, 0],
        to: [0, 1.15, 0],
        labelAt: [0, 1.3, 0],
      },
      {
        label: 'z',
        from: [0, 0, -1.15],
        to: [0, 0, 1.15],
        labelAt: [0, 0, 1.3],
      },
    ];

  return (
    <svg
      className="bloch-fallback"
      viewBox="0 0 360 320"
      role="img"
      aria-label={`布洛赫球的静态二维投影：极角约 ${Math.round(
        (theta * 180) / Math.PI,
      )} 度，相位约 ${Math.round((phi * 180) / Math.PI)} 度。`}
    >
      <defs>
        <marker
          id="bloch-fallback-arrow"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#6fe0ff" />
        </marker>
      </defs>

      <circle
        cx={cx}
        cy={cy}
        r={scale}
        fill="none"
        stroke="rgba(142, 160, 194, 0.22)"
        strokeWidth="1"
      />
      <path
        d={equator}
        fill="none"
        stroke="rgba(179, 194, 223, 0.36)"
        strokeWidth="1"
      />
      <path
        d={meridian}
        fill="none"
        stroke="rgba(142, 160, 194, 0.2)"
        strokeWidth="1"
      />

      {axes.map((axis) => {
        const [x1, y1] = project(axis.from, cx, cy, scale);
        const [x2, y2] = project(axis.to, cx, cy, scale);
        const [lx, ly] = project(axis.labelAt, cx, cy, scale);
        return (
          <g key={axis.label}>
            <line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="rgba(156, 170, 197, 0.42)"
              strokeWidth="1"
            />
            <text
              x={lx}
              y={ly}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#9caac5"
              fontSize="12"
              fontStyle="italic"
            >
              {axis.label}
            </text>
          </g>
        );
      })}

      <line
        x1={cx}
        y1={cy}
        x2={tx}
        y2={ty}
        stroke="#6fe0ff"
        strokeWidth="2.4"
        strokeLinecap="round"
        markerEnd="url(#bloch-fallback-arrow)"
      />
      <circle cx={tx} cy={ty} r="3" fill="#e9fbff" />
    </svg>
  );
}
