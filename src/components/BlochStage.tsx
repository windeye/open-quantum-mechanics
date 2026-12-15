import {
  Component,
  Suspense,
  lazy,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  blochProbabilities,
  clampTheta,
  degToRad,
  normalizeAngle,
  radToDeg,
} from '../lib/physics/bloch';
import BlochFallback from './BlochFallback';
import './BlochStage.css';

const BlochScene = lazy(() => import('./BlochScene'));

const INITIAL_THETA = 58;
const INITIAL_PHI = 32;
const PRECESSION_SPEED = 0.44; // rad/s

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function detectWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      canvas.getContext('webgl2') ||
        canvas.getContext('webgl') ||
        canvas.getContext('experimental-webgl'),
    );
  } catch {
    return false;
  }
}

interface BoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

class SceneBoundary extends Component<BoundaryProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export default function BlochStage() {
  const [thetaDeg, setThetaDeg] = useState(INITIAL_THETA);
  const [phiDeg, setPhiDeg] = useState(INITIAL_PHI);
  const [precessing, setPrecessing] = useState(() => !prefersReducedMotion());
  const [webglAvailable, setWebglAvailable] = useState<boolean | null>(null);
  const phaseRef = useRef(degToRad(INITIAL_PHI));

  const theta = clampTheta(degToRad(thetaDeg));
  const probabilities = blochProbabilities(theta);
  const p0Percent = Math.round(probabilities.p0 * 100);
  const p1Percent = 100 - p0Percent;
  const animate = precessing && webglAvailable === true;

  useEffect(() => {
    setWebglAvailable(detectWebGL());
  }, []);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => {
      if (media.matches) setPrecessing(false);
    };

    onChange();
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  // Advance the phase outside React so the scene can interpolate smoothly.
  useEffect(() => {
    if (!animate) return;

    let frame = 0;
    let previous = performance.now();

    const tick = (now: number) => {
      const delta = Math.min((now - previous) / 1000, 0.05);
      previous = now;
      phaseRef.current = normalizeAngle(
        phaseRef.current + delta * PRECESSION_SPEED,
      );
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [animate]);

  function handleThetaChange(value: number) {
    setThetaDeg(value);
  }

  function handlePhiChange(value: number) {
    // Taking manual control of φ stops precession at the new angle.
    setPrecessing(false);
    setPhiDeg(value);
    phaseRef.current = normalizeAngle(degToRad(value));
  }

  function togglePrecession() {
    if (webglAvailable !== true) return;

    if (precessing) {
      const current = ((radToDeg(phaseRef.current) % 360) + 360) % 360;
      setPrecessing(false);
      setPhiDeg(current);
    } else {
      phaseRef.current = normalizeAngle(degToRad(phiDeg));
      setPrecessing(true);
    }
  }

  const summary = `当前自旋态：极角 θ 为 ${thetaDeg} 度，${
    animate ? '正在进动，' : ''
  }沿 z 轴测量得到 |0⟩ 的概率为 ${p0Percent}%，得到 |1⟩ 的概率为 ${p1Percent}%。`;

  return (
    <div className="stage-shell">
      <div className="stage-top">
        <div className="stage-title">
          <span className="stage-index">L9</span>
          <span className="stage-name">自旋与量子比特</span>
        </div>
        <span className="stage-hint">
          {webglAvailable === false ? '2D 回退视图' : '拖动旋转'}
        </span>
      </div>

      <div className="stage-view">
        {webglAvailable === null && (
          <div className="stage-loading" role="status">
            <span className="stage-loading-dot" aria-hidden="true" />
            正在准备 3D 场景…
          </div>
        )}

        {webglAvailable === true && (
          <div
            className="stage-canvas"
            role="img"
            aria-label="可以拖动旋转的布洛赫球，球内蓝色箭头表示当前自旋态。"
          >
            <SceneBoundary
              fallback={<BlochFallback theta={theta} phi={degToRad(phiDeg)} />}
            >
              <Suspense
                fallback={
                  <div className="stage-loading" role="status">
                    <span className="stage-loading-dot" aria-hidden="true" />
                    正在加载三维场景…
                  </div>
                }
              >
                <BlochScene theta={theta} phaseRef={phaseRef} />
              </Suspense>
            </SceneBoundary>
          </div>
        )}

        {webglAvailable === false && (
          <div className="stage-canvas stage-canvas--fallback">
            <BlochFallback theta={theta} phi={degToRad(phiDeg)} />
            <p className="stage-fallback-note">
              当前浏览器未启用 WebGL，显示简化二维视图。
            </p>
          </div>
        )}
      </div>

      <div
        className="stage-readout"
        role="group"
        aria-label="沿 z 轴的测量概率"
      >
        <span className="readout-caption">沿 z 测量</span>
        <div className="prob-list">
          <div className="prob">
            <span className="prob-basis">|0⟩</span>
            <span className="prob-track" aria-hidden="true">
              <span
                className="prob-fill prob-fill--0"
                style={{ width: `${p0Percent}%` }}
              />
            </span>
            <span className="prob-value">{p0Percent}%</span>
          </div>
          <div className="prob">
            <span className="prob-basis">|1⟩</span>
            <span className="prob-track" aria-hidden="true">
              <span
                className="prob-fill prob-fill--1"
                style={{ width: `${p1Percent}%` }}
              />
            </span>
            <span className="prob-value">{p1Percent}%</span>
          </div>
        </div>
      </div>

      <div className="stage-controls">
        <label className="control">
          <span className="control-label">极角 θ</span>
          <input
            type="range"
            min="0"
            max="180"
            step="1"
            value={thetaDeg}
            aria-valuetext={`${thetaDeg} 度`}
            onChange={(event) =>
              handleThetaChange(Number(event.currentTarget.value))
            }
          />
          <output className="control-value">{thetaDeg}°</output>
        </label>

        <label className="control">
          <span className="control-label">
            相位 φ
            {animate && <span className="control-live">进动中</span>}
          </span>
          <input
            type="range"
            min="0"
            max="360"
            step="1"
            value={Math.round(phiDeg)}
            aria-valuetext={`${Math.round(phiDeg)} 度`}
            onChange={(event) =>
              handlePhiChange(Number(event.currentTarget.value))
            }
          />
          <output className="control-value">{Math.round(phiDeg)}°</output>
        </label>

        {webglAvailable === true && (
          <button
            type="button"
            className="stage-toggle"
            aria-pressed={animate}
            onClick={togglePrecession}
          >
            <span
              className={`stage-toggle-dot ${animate ? 'is-live' : ''}`}
              aria-hidden="true"
            />
            {animate ? '暂停进动' : '开始进动'}
          </button>
        )}
      </div>

      <p className="stage-note">
        {animate
          ? '进动中：φ 正在增加；沿 z 的测量概率保持不变。动画速度仅为示意。'
          : '进动只改变 φ；沿 z 的测量概率保持不变。拖动 φ 会暂停进动并交给手动控制；动画速度仅为示意。'}
      </p>

      <p className="sr-only" aria-live="polite">
        {summary}
      </p>
    </div>
  );
}
