import {
  Component,
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  clampTheta,
  degToRad,
  normalizeAngle,
  radToDeg,
  spinPlusProbability,
} from '../lib/physics/bloch';
import BlochFallback from './BlochFallback';
import './BlochStage.css';

const BlochScene = lazy(() => import('./BlochScene'));

const INITIAL_THETA = 58;
const INITIAL_PHI = 32;

type MeasureAxis = 'z' | 'x' | 'y';

const AXES: readonly MeasureAxis[] = ['z', 'x', 'y'];

const AXIS_BASIS: Record<MeasureAxis, { plus: string; minus: string }> = {
  z: { plus: '|0⟩', minus: '|1⟩' },
  x: { plus: '|+⟩', minus: '|−⟩' },
  y: { plus: '|+i⟩', minus: '|−i⟩' },
};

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
    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');
    if (!gl) return false;
    if ('getExtension' in gl) {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
    return true;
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
  const [axis, setAxis] = useState<MeasureAxis>('z');
  const [precessing, setPrecessing] = useState(() => !prefersReducedMotion());
  const [webglAvailable, setWebglAvailable] = useState<boolean | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [isHidden, setIsHidden] = useState(false);
  const [phaseVersion, setPhaseVersion] = useState(0);

  const stageViewRef = useRef<HTMLDivElement>(null);
  const phaseRef = useRef(degToRad(INITIAL_PHI));
  const phiInputRef = useRef<HTMLInputElement>(null);
  const phiOutputRef = useRef<HTMLOutputElement>(null);
  const prob0FillRef = useRef<HTMLSpanElement>(null);
  const prob1FillRef = useRef<HTMLSpanElement>(null);
  const prob0ValRef = useRef<HTMLSpanElement>(null);
  const prob1ValRef = useRef<HTMLSpanElement>(null);
  const lastDisplayedPhiRef = useRef(INITIAL_PHI);
  const lastDisplayedP0Ref = useRef<number | null>(null);

  const theta = clampTheta(degToRad(thetaDeg));
  const thetaRef = useRef(theta);
  thetaRef.current = theta;

  const axisRef = useRef<MeasureAxis>(axis);
  axisRef.current = axis;

  const canRender3D = webglAvailable === true && !contextLost;
  const active = isVisible && !isHidden;
  const animate = precessing && canRender3D;

  const effectivePhi = animate ? phaseRef.current : degToRad(phiDeg);
  const displayPhiDeg = animate
    ? Math.round(radToDeg(phaseRef.current)) % 360
    : Math.round(phiDeg);
  const pPlus = spinPlusProbability(theta, effectivePhi, axis);
  const p0Percent = Math.round(pPlus * 100);
  const p1Percent = 100 - p0Percent;
  const basis = AXIS_BASIS[axis];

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

  // Pause rendering and precession when the stage scrolls off-screen.
  useEffect(() => {
    const node = stageViewRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsVisible(entry.isIntersecting);
        }
      },
      { threshold: 0.05 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Pause rendering when the browser tab is hidden.
  useEffect(() => {
    const onVisibility = () => {
      setIsHidden(document.hidden);
    };

    onVisibility();
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  // Keep DOM readout refs in sync when React state drives the render.
  useEffect(() => {
    lastDisplayedPhiRef.current = Math.round(phiDeg) % 360;
    lastDisplayedP0Ref.current = p0Percent;
  }, [phiDeg, p0Percent, axis]);

  // Update φ slider/output and x/y probability bars directly during precession
  // to avoid 60fps React re-renders.
  const handlePhaseTick = useCallback((phiRad: number) => {
    const deg = Math.round(radToDeg(phiRad)) % 360;
    if (deg !== lastDisplayedPhiRef.current) {
      lastDisplayedPhiRef.current = deg;
      if (phiInputRef.current) {
        phiInputRef.current.value = String(deg);
        phiInputRef.current.setAttribute('aria-valuetext', `${deg} 度`);
      }
      if (phiOutputRef.current) {
        phiOutputRef.current.textContent = `${deg}°`;
      }
    }

    const currentAxis = axisRef.current;
    if (currentAxis !== 'z') {
      const p0 = Math.round(
        spinPlusProbability(thetaRef.current, phiRad, currentAxis) * 100,
      );
      if (p0 !== lastDisplayedP0Ref.current) {
        lastDisplayedP0Ref.current = p0;
        const p1 = 100 - p0;
        if (prob0FillRef.current) prob0FillRef.current.style.width = `${p0}%`;
        if (prob1FillRef.current) prob1FillRef.current.style.width = `${p1}%`;
        if (prob0ValRef.current) prob0ValRef.current.textContent = `${p0}%`;
        if (prob1ValRef.current) prob1ValRef.current.textContent = `${p1}%`;
      }
    }
  }, []);

  const handleContextLost = useCallback(() => {
    const current = ((radToDeg(phaseRef.current) % 360) + 360) % 360;
    setPrecessing(false);
    setPhiDeg(current);
    setContextLost(true);
  }, []);

  function handleThetaChange(value: number) {
    setThetaDeg(value);
  }

  function handlePhiChange(value: number) {
    // Taking manual control of φ stops precession at the new angle.
    setPrecessing(false);
    setPhiDeg(value);
    phaseRef.current = normalizeAngle(degToRad(value));
    setPhaseVersion((v) => v + 1);
  }

  function handleAxisChange(nextAxis: MeasureAxis) {
    setAxis(nextAxis);
  }

  function togglePrecession() {
    if (!canRender3D) return;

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
  }沿 ${axis} 轴测量得到 ${basis.plus} 的概率为 ${p0Percent}%，得到 ${basis.minus} 的概率为 ${p1Percent}%。`;

  const stageNote =
    axis === 'z'
      ? animate
        ? '进动中：φ 正在增加；沿 z 的测量概率保持不变。动画速度仅为示意。'
        : '进动只改变 φ；沿 z 的测量概率保持不变。拖动 φ 会暂停进动并交给手动控制；动画速度仅为示意。'
      : animate
        ? `进动中：φ 正在增加；切到 ${axis} 轴后，相对相位变化会直接表现为测量概率的振荡。`
        : `沿 ${axis} 轴测量能直接分辨相位 φ；拖动 φ 或开启进动观察概率变化。`;

  return (
    <div className="stage-shell">
      <div className="stage-top">
        <div className="stage-title">
          <span className="stage-index">L9</span>
          <span className="stage-name">自旋与量子比特</span>
        </div>
        <span className="stage-hint">
          {!canRender3D && webglAvailable !== null ? '2D 回退视图' : '拖动旋转'}
        </span>
      </div>

      <div className="stage-view" ref={stageViewRef}>
        {webglAvailable === null && (
          <div className="stage-loading" role="status">
            <span className="stage-loading-dot" aria-hidden="true" />
            正在准备 3D 场景…
          </div>
        )}

        {canRender3D && (
          <div
            className="stage-canvas"
            role="region"
            aria-label="可以拖动旋转的布洛赫球三维画布，球内蓝色箭头表示当前自旋态。"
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
                <BlochScene
                  theta={theta}
                  phaseRef={phaseRef}
                  precessing={animate}
                  active={active}
                  phaseVersion={phaseVersion}
                  onPhaseTick={handlePhaseTick}
                  onContextLost={handleContextLost}
                />
              </Suspense>
            </SceneBoundary>
          </div>
        )}

        {webglAvailable !== null && !canRender3D && (
          <div className="stage-canvas stage-canvas--fallback">
            <BlochFallback theta={theta} phi={degToRad(phiDeg)} />
            <p className="stage-fallback-note">
              {contextLost
                ? 'WebGL 上下文已中断，已自动切换为二维视图。'
                : '当前浏览器未启用 WebGL，显示简化二维视图。'}
            </p>
          </div>
        )}
      </div>

      <div
        className="stage-readout"
        role="group"
        aria-label={`沿 ${axis} 轴的测量概率`}
      >
        <div className="readout-head">
          <span className="readout-caption">沿 {axis} 测量</span>
          <div className="axis-switch" role="group" aria-label="选择测量轴">
            {AXES.map((item) => (
              <button
                key={item}
                type="button"
                className={`axis-btn ${axis === item ? 'is-active' : ''}`}
                aria-pressed={axis === item}
                onClick={() => handleAxisChange(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="prob-list">
          <div className="prob">
            <span className="prob-basis">{basis.plus}</span>
            <span className="prob-track" aria-hidden="true">
              <span
                ref={prob0FillRef}
                className={`prob-fill prob-fill--0 ${
                  animate && axis !== 'z' ? 'is-animating' : ''
                }`}
                style={{ width: `${p0Percent}%` }}
              />
            </span>
            <span ref={prob0ValRef} className="prob-value">
              {p0Percent}%
            </span>
          </div>
          <div className="prob">
            <span className="prob-basis">{basis.minus}</span>
            <span className="prob-track" aria-hidden="true">
              <span
                ref={prob1FillRef}
                className={`prob-fill prob-fill--1 ${
                  animate && axis !== 'z' ? 'is-animating' : ''
                }`}
                style={{ width: `${p1Percent}%` }}
              />
            </span>
            <span ref={prob1ValRef} className="prob-value">
              {p1Percent}%
            </span>
          </div>
        </div>
      </div>

      <div className="stage-controls">
        <label className="control">
          <span className="control-label">极角 θ</span>
          <output className="control-value">{thetaDeg}°</output>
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
        </label>

        <label className="control">
          <span className="control-label">
            相位 φ
            {animate && <span className="control-live">进动中</span>}
          </span>
          <output ref={phiOutputRef} className="control-value">
            {displayPhiDeg}°
          </output>
          <input
            ref={phiInputRef}
            type="range"
            min="0"
            max="360"
            step="1"
            value={displayPhiDeg}
            aria-valuetext={`${displayPhiDeg} 度`}
            onChange={(event) =>
              handlePhiChange(Number(event.currentTarget.value))
            }
          />
        </label>

        {canRender3D && (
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

      <p className="stage-note">{stageNote}</p>

      <p className="sr-only" aria-live="polite">
        {summary}
      </p>
    </div>
  );
}
