import { useCallback, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, type PointerEvent, type Ref } from 'react';
import {
  buildSolid,
  computeAngleDeg,
  vecLen,
  vecSub,
  type SolidDimensions,
  type SolidKind,
  type Vec3,
} from '../../math/solids3d';
import { Tex } from '../math/Tex';

export interface Solid3DCanvasHandle {
  enterFullscreen(): void;
}

interface Props {
  kind: SolidKind;
  dims: SolidDimensions;
  activeDiagonalIds: string[];
  activeAngleIds: string[];
  /** Czy wyświetlać wartości liczbowe długości i miar kątów na modelu 3D. */
  showDimensions?: boolean;
  /** Własne punkty zaznaczone kliknięciem przez ucznia (0..3 id wierzchołków). */
  customSelection?: string[];
  onVertexClick?(vertexId: string): void;
  compact?: boolean;
  ref?: Ref<Solid3DCanvasHandle>;
}

interface Pt2 {
  x: number;
  y: number;
  z: number;
}

const DEFAULT_VIEW = { yaw: -0.52, pitch: 0.36 };
const ZOOM_MIN = 0.5;
const ZOOM_MAX = 3;

function rotate3D([x, y, z]: Vec3, yaw: number, pitch: number): Vec3 {
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const x1 = x * cy + z * sy;
  const z1 = -x * sy + z * cy;
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  const y2 = y * cp - z1 * sp;
  const z2 = y * sp + z1 * cp;
  return [x1, y2, z2];
}

function lerp3(a: Vec3, b: Vec3, t: number): Vec3 {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function norm3(v: Vec3): Vec3 {
  const l = vecLen(v) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

function symbolToPlain(symbolLatex: string): string {
  return symbolLatex
    .replace(/\\alpha/g, 'α')
    .replace(/\\beta/g, 'β')
    .replace(/\\gamma/g, 'γ')
    .replace(/\s+/g, '');
}

/**
 * Wysokość sceny w trybie osadzonym: proporcjonalna do szerokości kontenera,
 * ale ograniczona wysokością okna (smartfon w poziomie, rzutnik 16:9 itd.).
 */
function inlineStageHeight(width: number, compact: boolean): number {
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
  return compact
    ? clamp(width * 0.66, 200, Math.max(220, vh * 0.48))
    : clamp(width * 0.8, 240, Math.max(260, vh * 0.68));
}

export function Solid3DCanvas({
  kind,
  dims,
  activeDiagonalIds,
  activeAngleIds,
  showDimensions = true,
  customSelection = [],
  onVertexClick,
  compact = false,
  ref,
}: Props) {
  const [view, setView] = useState(DEFAULT_VIEW);
  const [zoom, setZoom] = useState(1);
  const [isFull, setIsFull] = useState(false);
  const [size, setSize] = useState({ w: 440, h: compact ? 290 : 360 });

  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const dragRef = useRef<{ x: number; y: number; yaw: number; pitch: number } | null>(null);
  const pinchRef = useRef<{ dist: number; zoom: number } | null>(null);

  const solid = useMemo(() => buildSolid(kind, dims), [kind, dims]);

  // ---------- Pomiar sceny (ResizeObserver) ----------
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const measure = () => {
      const w = Math.max(160, stage.clientWidth);
      const h = isFull ? Math.max(160, stage.clientHeight) : inlineStageHeight(w, compact);
      setSize((prev) => (Math.abs(prev.w - w) < 0.5 && Math.abs(prev.h - h) < 0.5 ? prev : { w, h }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    window.addEventListener('resize', measure);
    window.addEventListener('orientationchange', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('orientationchange', measure);
    };
  }, [isFull, compact]);

  // ---------- Pełny ekran (Fullscreen API + zapasowy tryb CSS, np. iPhone) ----------
  const exitFull = useCallback(() => {
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
    setIsFull(false);
  }, []);

  const enterFull = useCallback(() => {
    setIsFull(true);
    const el = rootRef.current;
    if (el && typeof el.requestFullscreen === 'function' && !document.fullscreenElement) {
      void el.requestFullscreen().catch(() => undefined);
    }
  }, []);

  useImperativeHandle(ref, () => ({ enterFullscreen: enterFull }), [enterFull]);

  useEffect(() => {
    if (!isFull) return;
    const onFsChange = () => {
      if (!document.fullscreenElement) setIsFull(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') exitFull();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('fullscreenchange', onFsChange);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('fullscreenchange', onFsChange);
      window.removeEventListener('keydown', onKey);
    };
  }, [isFull, exitFull]);

  // ---------- Zoom kółkiem myszy (tylko w pełnym ekranie lub z Ctrl, by nie blokować przewijania strony) ----------
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const onWheel = (e: WheelEvent) => {
      if (!isFull && !e.ctrlKey) return;
      e.preventDefault();
      setZoom((z) => clamp(z * Math.exp(-e.deltaY * 0.0015), ZOOM_MIN, ZOOM_MAX));
    };
    stage.addEventListener('wheel', onWheel, { passive: false });
    return () => stage.removeEventListener('wheel', onWheel);
  }, [isFull]);

  // ---------- Geometria rzutu ----------
  const W = size.w;
  const H = size.h;
  const minSide = Math.min(W, H);
  /** Współczynnik skali elementów graficznych (czcionki, linie, punkty) względem rozmiaru sceny. */
  const u = clamp(minSide / 340, 0.85, 2.8);

  const maxCoord = useMemo(() => {
    let m = 1;
    for (const v of solid.vertices) m = Math.max(m, vecLen(v.pos));
    for (const c of solid.circles ?? []) m = Math.max(m, vecLen(c.center) + c.radius);
    return m;
  }, [solid]);

  const scale = ((minSide * 0.37) / maxCoord) * zoom;
  const camDist = maxCoord * 4.5;

  const project = useCallback(
    (p: Vec3): Pt2 => {
      const [rx, ry, rz] = rotate3D(p, view.yaw, view.pitch);
      const persp = camDist / (camDist - rz);
      return { x: W / 2 + rx * scale * persp, y: H / 2 - ry * scale * persp, z: rz };
    },
    [view, camDist, scale, W, H],
  );

  const vMap = useMemo(() => {
    const map = new Map<string, { pos: Vec3; label: string; pt: Pt2 }>();
    for (const v of solid.vertices) map.set(v.id, { pos: v.pos, label: v.label, pt: project(v.pos) });
    return map;
  }, [solid, project]);

  // ---------- Obsługa wskaźników: obrót jednym palcem / myszą, szczypanie dwoma palcami ----------
  const pinchDistance = () => {
    const pts = [...pointers.current.values()];
    return pts.length >= 2 ? Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) : 0;
  };

  const onPointerDown = (e: PointerEvent<SVGSVGElement>) => {
    if ((e.target as Element).closest('[data-vertex]')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      dragRef.current = null;
      pinchRef.current = { dist: pinchDistance(), zoom };
    } else if (pointers.current.size === 1) {
      dragRef.current = { x: e.clientX, y: e.clientY, yaw: view.yaw, pitch: view.pitch };
    }
  };

  const onPointerMove = (e: PointerEvent<SVGSVGElement>) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinchRef.current && pointers.current.size >= 2) {
      const d = pinchDistance();
      if (pinchRef.current.dist > 0) {
        setZoom(clamp((pinchRef.current.zoom * d) / pinchRef.current.dist, ZOOM_MIN, ZOOM_MAX));
      }
      return;
    }
    if (!dragRef.current) return;
    // czułość obrotu niezależna od rozmiaru ekranu
    const k = 3.8 / Math.max(260, minSide);
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    setView({
      yaw: dragRef.current.yaw + dx * k,
      pitch: clamp(dragRef.current.pitch + dy * k, -1.35, 1.35),
    });
  };

  const onPointerUp = (e: PointerEvent<SVGSVGElement>) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinchRef.current = null;
    if (pointers.current.size === 1) {
      const [rest] = [...pointers.current.values()];
      dragRef.current = { x: rest.x, y: rest.y, yaw: view.yaw, pitch: view.pitch };
    } else if (pointers.current.size === 0) {
      dragRef.current = null;
    }
  };

  const resetView = () => {
    setView(DEFAULT_VIEW);
    setZoom(1);
  };

  // ---------- Rysowanie ----------
  const sortedFaces = [...solid.faces].sort((fa, fb) => {
    const za = fa.vertices.reduce((s, id) => s + (vMap.get(id)?.pt.z ?? 0), 0) / fa.vertices.length;
    const zb = fb.vertices.reduce((s, id) => s + (vMap.get(id)?.pt.z ?? 0), 0) / fb.vertices.length;
    return za - zb;
  });

  function renderAngle3D(
    p1Pos: Vec3,
    vPos: Vec3,
    p2Pos: Vec3,
    color: string,
    labelText: string,
    rightAnglePos?: Vec3,
  ) {
    const a = norm3(vecSub(p1Pos, vPos));
    const b = norm3(vecSub(p2Pos, vPos));
    const r = maxCoord * 0.28;
    const steps = 18;
    const arcPts: Pt2[] = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const dir = norm3([a[0] * (1 - t) + b[0] * t, a[1] * (1 - t) + b[1] * t, a[2] * (1 - t) + b[2] * t]);
      arcPts.push(project([vPos[0] + dir[0] * r, vPos[1] + dir[1] * r, vPos[2] + dir[2] * r]));
    }
    const vPt = project(vPos);
    const p1Pt = project(p1Pos);
    const p2Pt = project(p2Pos);
    const sectorD = `M ${vPt.x} ${vPt.y} ` + arcPts.map((p) => `L ${p.x} ${p.y}`).join(' ') + ' Z';
    const arcD = arcPts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
    const midPt = arcPts[Math.floor(steps / 2)];
    const labelPt = { x: vPt.x + (midPt.x - vPt.x) * 1.42, y: vPt.y + (midPt.y - vPt.y) * 1.42 };

    let rightAnglePath = '';
    if (rightAnglePos) {
      const others = [p1Pos, vPos, p2Pos].filter((q) => vecLen(vecSub(q, rightAnglePos)) > 1e-6);
      if (others.length === 2) {
        const e1 = norm3(vecSub(others[0], rightAnglePos));
        const e2 = norm3(vecSub(others[1], rightAnglePos));
        const s = maxCoord * 0.14;
        const c0 = project(rightAnglePos);
        const c1 = project([rightAnglePos[0] + e1[0] * s, rightAnglePos[1] + e1[1] * s, rightAnglePos[2] + e1[2] * s]);
        const c12 = project([
          rightAnglePos[0] + (e1[0] + e2[0]) * s,
          rightAnglePos[1] + (e1[1] + e2[1]) * s,
          rightAnglePos[2] + (e1[2] + e2[2]) * s,
        ]);
        const c2 = project([rightAnglePos[0] + e2[0] * s, rightAnglePos[1] + e2[1] * s, rightAnglePos[2] + e2[2] * s]);
        rightAnglePath = `M ${c1.x} ${c1.y} L ${c12.x} ${c12.y} L ${c2.x} ${c2.y} L ${c0.x} ${c0.y}`;
      }
    }

    const fs = 12 * u;
    const bw = Math.max(48 * u, labelText.length * fs * 0.62 + 14 * u);
    const bh = 22 * u;

    return (
      <g>
        <polygon
          points={`${p1Pt.x},${p1Pt.y} ${vPt.x},${vPt.y} ${p2Pt.x},${p2Pt.y}`}
          fill={color}
          fillOpacity={0.14}
          stroke={color}
          strokeWidth={2 * u}
          strokeDasharray={`${5 * u} ${3 * u}`}
        />
        {rightAnglePath && (
          <path d={rightAnglePath} fill={color} fillOpacity={0.22} stroke={color} strokeWidth={1.8 * u} />
        )}
        <path d={sectorD} fill={color} fillOpacity={0.28} />
        <path d={arcD} fill="none" stroke={color} strokeWidth={2.6 * u} />
        <rect
          x={labelPt.x - bw / 2}
          y={labelPt.y - bh / 2}
          width={bw}
          height={bh}
          rx={6 * u}
          fill="white"
          fillOpacity={0.92}
          stroke={color}
          strokeWidth={1.2 * u}
        />
        <text
          x={labelPt.x}
          y={labelPt.y}
          dominantBaseline="central"
          textAnchor="middle"
          fontSize={fs}
          fontWeight={700}
          fill={color}
        >
          {labelText}
        </text>
      </g>
    );
  }

  const activeDiags = solid.diagonals.filter((d) => activeDiagonalIds.includes(d.id));
  const activeAngs = solid.angles.filter((a) => activeAngleIds.includes(a.id));
  const customPts = customSelection
    .map((id) => vMap.get(id))
    .filter((v): v is NonNullable<typeof v> => Boolean(v));

  const btn =
    'flex items-center justify-center rounded-xl border border-slate-200 bg-white/95 font-semibold text-slate-700 shadow-sm backdrop-blur transition hover:bg-indigo-50 active:scale-95';

  return (
    <div
      ref={rootRef}
      className={
        isFull
          ? 'fixed inset-0 z-[100] flex select-none flex-col bg-gradient-to-b from-slate-50 to-indigo-50 pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)]'
          : 'relative w-full select-none'
      }
    >
      <div
        ref={stageRef}
        className={isFull ? 'relative min-h-0 w-full flex-1' : 'relative w-full'}
        style={isFull ? undefined : { height: H }}
      >
        <svg
          viewBox={`0 0 ${W} ${H}`}
          width={W}
          height={H}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className={`absolute inset-0 h-full w-full cursor-grab touch-none active:cursor-grabbing ${
            isFull ? '' : 'rounded-2xl border border-slate-200 bg-gradient-to-b from-slate-50 to-indigo-50/40'
          }`}
          role="img"
          aria-label={`Model 3D: ${solid.title}`}
        >
          {(solid.circles ?? []).map((c, idx) => {
            const segs = 64;
            const pts: Pt2[] = [];
            for (let i = 0; i <= segs; i++) {
              const t = (2 * Math.PI * i) / segs;
              pts.push(project([c.center[0] + c.radius * Math.cos(t), c.center[1], c.center[2] + c.radius * Math.sin(t)]));
            }
            const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
            return <path key={`circle-${idx}`} d={d} fill="rgba(99, 102, 241, 0.08)" stroke="#4f46e5" strokeWidth={2 * u} />;
          })}

          {sortedFaces.map((f, i) => {
            const pts = f.vertices.map((id) => vMap.get(id)!.pt);
            return (
              <polygon
                key={`face-${i}`}
                points={pts.map((p) => `${p.x},${p.y}`).join(' ')}
                fill="rgba(99, 102, 241, 0.07)"
                stroke="none"
              />
            );
          })}

          {solid.edges.map(([a, b], i) => {
            const pa = vMap.get(a)!.pt;
            const pb = vMap.get(b)!.pt;
            const isBack = (pa.z + pb.z) / 2 < -maxCoord * 0.12;
            return (
              <line
                key={`edge-${i}`}
                x1={pa.x}
                y1={pa.y}
                x2={pb.x}
                y2={pb.y}
                stroke={isBack ? '#94a3b8' : '#334155'}
                strokeWidth={(isBack ? 1.7 : 2.5) * u}
                strokeDasharray={isBack ? `${6 * u} ${5 * u}` : undefined}
                strokeLinecap="round"
              />
            );
          })}

          {activeAngs.map((ang) => {
            const p1 = vMap.get(ang.p1)!;
            const v = vMap.get(ang.vertex)!;
            const p2 = vMap.get(ang.p2)!;
            const rPos = ang.rightAngleAt ? vMap.get(ang.rightAngleAt)?.pos : undefined;
            const deg = Math.round(computeAngleDeg(p1.pos, v.pos, p2.pos));
            const label = showDimensions ? `${deg}°` : symbolToPlain(ang.symbolLatex);
            return <g key={`ang-${ang.id}`}>{renderAngle3D(p1.pos, v.pos, p2.pos, ang.color, label, rPos)}</g>;
          })}

          {activeDiags.map((diag) => {
            const va = vMap.get(diag.from)!;
            const vb = vMap.get(diag.to)!;
            const mid = project(lerp3(va.pos, vb.pos, 0.5));
            const len = vecLen(vecSub(vb.pos, va.pos));
            const fs = 11 * u;
            return (
              <g key={`diag-${diag.id}`}>
                <line
                  x1={va.pt.x}
                  y1={va.pt.y}
                  x2={vb.pt.x}
                  y2={vb.pt.y}
                  stroke={diag.color}
                  strokeWidth={3.4 * u}
                  strokeDasharray={diag.dashed ? `${7 * u} ${4 * u}` : undefined}
                  strokeLinecap="round"
                />
                {showDimensions && (
                  <>
                    <rect
                      x={mid.x - 20 * u}
                      y={mid.y - 9.5 * u}
                      width={40 * u}
                      height={19 * u}
                      rx={5 * u}
                      fill="white"
                      fillOpacity={0.9}
                      stroke={diag.color}
                      strokeWidth={1.2 * u}
                    />
                    <text
                      x={mid.x}
                      y={mid.y}
                      dominantBaseline="central"
                      textAnchor="middle"
                      fontSize={fs}
                      fontWeight={700}
                      fill={diag.color}
                    >
                      {len.toFixed(1).replace('.', ',')}
                    </text>
                  </>
                )}
              </g>
            );
          })}

          {customPts.length === 2 && (
            <line
              x1={customPts[0].pt.x}
              y1={customPts[0].pt.y}
              x2={customPts[1].pt.x}
              y2={customPts[1].pt.y}
              stroke="#db2777"
              strokeWidth={3.6 * u}
              strokeLinecap="round"
            />
          )}
          {customPts.length === 3 &&
            renderAngle3D(
              customPts[0].pos,
              customPts[1].pos,
              customPts[2].pos,
              '#db2777',
              showDimensions
                ? `${Math.round(computeAngleDeg(customPts[0].pos, customPts[1].pos, customPts[2].pos))}°`
                : '∡',
            )}

          {solid.vertices.map((v) => {
            const item = vMap.get(v.id)!;
            const selected = customSelection.includes(v.id);
            // większe pole dotyku na ekranach dotykowych
            const hitR = (onVertexClick ? 14 : 0) * u;
            return (
              <g
                key={`v-${v.id}`}
                data-vertex={v.id}
                onClick={() => onVertexClick?.(v.id)}
                className={onVertexClick ? 'cursor-pointer' : undefined}
              >
                {hitR > 0 && <circle cx={item.pt.x} cy={item.pt.y} r={hitR} fill="transparent" />}
                <circle
                  cx={item.pt.x}
                  cy={item.pt.y}
                  r={(selected ? 7.5 : onVertexClick ? 5.5 : 4) * u}
                  fill={selected ? '#db2777' : '#4f46e5'}
                  stroke="white"
                  strokeWidth={2 * u}
                />
                <text
                  x={item.pt.x + 10 * u}
                  y={item.pt.y - 7 * u}
                  fontSize={13 * u}
                  fontWeight={800}
                  fill={selected ? '#be185d' : '#1e293b'}
                  paintOrder="stroke"
                  stroke="white"
                  strokeWidth={3 * u}
                  strokeLinejoin="round"
                >
                  {v.label}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Sterowanie widokiem */}
        <div className="pointer-events-none absolute right-2 top-2 flex gap-1.5 sm:right-3 sm:top-3">
          {isFull && (
            <>
              <button
                type="button"
                onClick={() => setZoom((z) => clamp(z / 1.2, ZOOM_MIN, ZOOM_MAX))}
                className={`${btn} pointer-events-auto h-10 w-10 text-lg sm:h-11 sm:w-11`}
                aria-label="Pomniejsz"
              >
                −
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => clamp(z * 1.2, ZOOM_MIN, ZOOM_MAX))}
                className={`${btn} pointer-events-auto h-10 w-10 text-lg sm:h-11 sm:w-11`}
                aria-label="Powiększ"
              >
                +
              </button>
              <button
                type="button"
                onClick={resetView}
                className={`${btn} pointer-events-auto h-10 w-10 text-lg sm:h-11 sm:w-11`}
                aria-label="Resetuj widok"
                title="Resetuj widok"
              >
                ⟲
              </button>
            </>
          )}
          <button
            type="button"
            onClick={isFull ? exitFull : enterFull}
            className={`${btn} pointer-events-auto ${isFull ? 'h-10 w-10 text-lg sm:h-11 sm:w-11' : 'h-9 w-9 text-base'}`}
            aria-label={isFull ? 'Zamknij pełny ekran' : 'Pełny ekran'}
            title={isFull ? 'Zamknij pełny ekran (Esc)' : 'Pełny ekran'}
          >
            {isFull ? '✕' : '⛶'}
          </button>
        </div>

        {/* W pełnym ekranie: legenda aktywnych kątów */}
        {isFull && activeAngs.length > 0 && (
          <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex flex-wrap gap-2">
            {activeAngs.map((a) => {
              const p1 = vMap.get(a.p1)!;
              const v = vMap.get(a.vertex)!;
              const p2 = vMap.get(a.p2)!;
              const deg = computeAngleDeg(p1.pos, v.pos, p2.pos).toFixed(1).replace('.', ',');
              return (
                <div
                  key={a.id}
                  className="rounded-xl border bg-white/90 px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-sm backdrop-blur sm:text-sm"
                  style={{ borderColor: a.color }}
                >
                  <span style={{ color: a.color }}>●</span> {a.label.split(' z ')[0]}
                  {showDimensions && <span className="ml-1.5 font-bold" style={{ color: a.color }}>≈ {deg}°</span>}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {!isFull && (
        <div className="mt-1.5 flex items-center justify-between gap-2 px-1 text-[11px] text-slate-500 sm:text-xs">
          <span>🖱️ Przeciągnij, aby obrócić bryłę w 3D</span>
          <button type="button" onClick={resetView} className="font-semibold text-indigo-600 hover:text-indigo-800">
            Resetuj widok
          </button>
        </div>
      )}

      {activeAngs.length > 0 && !compact && !isFull && (
        <div className="mt-3 space-y-2">
          {activeAngs.map((a) => {
            const p1 = vMap.get(a.p1)!;
            const v = vMap.get(a.vertex)!;
            const p2 = vMap.get(a.p2)!;
            const deg = computeAngleDeg(p1.pos, v.pos, p2.pos).toFixed(1).replace('.', ',');
            return (
              <div
                key={a.id}
                className="rounded-2xl border bg-white px-3.5 py-2.5 text-xs shadow-sm sm:text-sm"
                style={{ borderColor: a.color }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-slate-900">{a.label}</span>
                  {showDimensions && (
                    <span className="rounded-full px-2.5 py-0.5 font-bold text-white" style={{ backgroundColor: a.color }}>
                      ≈ {deg}°
                    </span>
                  )}
                </div>
                <p className="mt-1 text-slate-600">{a.description}</p>
                <div className="mt-1.5 overflow-x-auto text-sm">
                  <Tex latex={a.formulaLatex} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
