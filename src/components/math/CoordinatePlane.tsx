import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import type { CoordFunctionSpec, FigureSpec } from '../../engine/types';

type CoordSpec = Extract<FigureSpec, { type: 'coord-plane' }>;

type DrawTool = 'point' | 'segment' | 'circle';

interface UserPoint {
  x: number;
  y: number;
  label: string;
}

interface UserSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

interface UserCircle {
  cx: number;
  cy: number;
  r: number;
}

const POINT_LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'P', 'Q', 'S'];

function evalFn(fn: CoordFunctionSpec, x: number): number {
  if (fn.kind === 'linear') return fn.a * x + fn.b;
  if (fn.kind === 'quadratic') return fn.a * x * x + fn.b * x + fn.c;
  return fn.base ** (x - (fn.shiftX ?? 0)) + (fn.shiftY ?? 0);
}

function niceStep(span: number): number {
  if (span <= 14) return 1;
  if (span <= 28) return 2;
  if (span <= 60) return 5;
  return 10;
}

/**
 * Interaktywny układ współrzędnych 2D (pusty lub z narysowaną funkcją/figurą).
 * Pozwala uczniowi zaznaczać punkty kratowe, odcinki i okręgi jak na arkuszu maturalnym.
 */
export function CoordinatePlane({ spec }: { spec: CoordSpec }) {
  const [xMin, xMax] = spec.xRange ?? [-8, 8];
  const [yMin, yMax] = spec.yRange ?? [-8, 8];

  const [tool, setTool] = useState<DrawTool>('point');
  const [userPoints, setUserPoints] = useState<UserPoint[]>([]);
  const [userSegments, setUserSegments] = useState<UserSegment[]>([]);
  const [userCircles, setUserCircles] = useState<UserCircle[]>([]);
  const [pendingStart, setPendingStart] = useState<{ x: number; y: number } | null>(null);
  const [hover, setHover] = useState<{ x: number; y: number } | null>(null);
  const [isFull, setIsFull] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const W = 400;
  const H = 360;
  const PAD = 28;
  const plotW = W - 2 * PAD;
  const plotH = H - 2 * PAD;

  const toSvgX = (x: number) => PAD + ((x - xMin) / (xMax - xMin)) * plotW;
  const toSvgY = (y: number) => H - PAD - ((y - yMin) / (yMax - yMin)) * plotH;

  const snapStep = xMax - xMin <= 24 && yMax - yMin <= 24 ? 1 : niceStep(Math.max(xMax - xMin, yMax - yMin)) / 2;

  const clientToGrid = (e: PointerEvent<SVGSVGElement>): { x: number; y: number } | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    const sx = ((e.clientX - rect.left) / rect.width) * W;
    const sy = ((e.clientY - rect.top) / rect.height) * H;
    const rawX = xMin + ((sx - PAD) / plotW) * (xMax - xMin);
    const rawY = yMin + ((H - PAD - sy) / plotH) * (yMax - yMin);
    const gx = Math.round(rawX / snapStep) * snapStep;
    const gy = Math.round(rawY / snapStep) * snapStep;
    if (gx < xMin || gx > xMax || gy < yMin || gy > yMax) return null;
    return { x: Number(gx.toFixed(2)), y: Number(gy.toFixed(2)) };
  };

  const handlePointerMove = (e: PointerEvent<SVGSVGElement>) => {
    setHover(clientToGrid(e));
  };

  const handlePointerDown = (e: PointerEvent<SVGSVGElement>) => {
    const pt = clientToGrid(e);
    if (!pt) return;

    if (tool === 'point') {
      setUserPoints((prev) => {
        const exists = prev.findIndex((p) => p.x === pt.x && p.y === pt.y);
        if (exists >= 0) return prev.filter((_, i) => i !== exists);
        const label = POINT_LABELS[prev.length % POINT_LABELS.length];
        return [...prev, { ...pt, label }];
      });
      return;
    }

    if (!pendingStart) {
      setPendingStart(pt);
      return;
    }

    if (tool === 'segment') {
      if (pendingStart.x !== pt.x || pendingStart.y !== pt.y) {
        setUserSegments((prev) => [...prev, { x1: pendingStart.x, y1: pendingStart.y, x2: pt.x, y2: pt.y }]);
      }
      setPendingStart(null);
      return;
    }

    if (tool === 'circle') {
      const r = Math.hypot(pt.x - pendingStart.x, pt.y - pendingStart.y);
      if (r > 0) {
        setUserCircles((prev) => [...prev, { cx: pendingStart.x, cy: pendingStart.y, r }]);
      }
      setPendingStart(null);
    }
  };

  const clearAll = () => {
    setUserPoints([]);
    setUserSegments([]);
    setUserCircles([]);
    setPendingStart(null);
  };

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

  useEffect(() => {
    if (!isFull) return;
    const onFsChange = () => {
      if (!document.fullscreenElement) setIsFull(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') exitFull();
    };
    document.addEventListener('fullscreenchange', onFsChange);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      window.removeEventListener('keydown', onKey);
    };
  }, [isFull, exitFull]);

  const xStep = niceStep(xMax - xMin);
  const yStep = niceStep(yMax - yMin);

  const xTicks: number[] = [];
  for (let x = Math.ceil(xMin / xStep) * xStep; x <= xMax; x += xStep) xTicks.push(x);
  const yTicks: number[] = [];
  for (let y = Math.ceil(yMin / yStep) * yStep; y <= yMax; y += yStep) yTicks.push(y);

  const xGridLines: number[] = [];
  const gStepX = xMax - xMin <= 22 ? 1 : xStep;
  for (let x = Math.ceil(xMin / gStepX) * gStepX; x <= xMax; x += gStepX) xGridLines.push(x);

  const yGridLines: number[] = [];
  const gStepY = yMax - yMin <= 22 ? 1 : yStep;
  for (let y = Math.ceil(yMin / gStepY) * gStepY; y <= yMax; y += gStepY) yGridLines.push(y);

  const axisY = Math.max(PAD, Math.min(H - PAD, toSvgY(0)));
  const axisX = Math.max(PAD, Math.min(W - PAD, toSvgX(0)));

  const buildFnPath = (fn: CoordFunctionSpec): string => {
    const samples = 200;
    let d = '';
    let drawing = false;
    for (let i = 0; i <= samples; i++) {
      const x = xMin + (i / samples) * (xMax - xMin);
      const y = evalFn(fn, x);
      if (!Number.isFinite(y) || y < yMin - (yMax - yMin) * 0.4 || y > yMax + (yMax - yMin) * 0.4) {
        drawing = false;
        continue;
      }
      const sx = toSvgX(x);
      const sy = toSvgY(y);
      d += `${drawing ? 'L' : 'M'} ${sx.toFixed(1)} ${sy.toFixed(1)} `;
      drawing = true;
    }
    return d;
  };

  const hasUserDrawings = userPoints.length > 0 || userSegments.length > 0 || userCircles.length > 0 || pendingStart !== null;
  const rxUnit = plotW / (xMax - xMin);
  const ryUnit = plotH / (yMax - yMin);

  return (
    <div
      ref={rootRef}
      className={
        isFull
          ? 'fixed inset-0 z-[100] flex flex-col items-center justify-center bg-white p-4'
          : 'w-full select-none'
      }
    >
      {/* Górny pasek narzędzi układu współrzędnych */}
      <div className="mb-2 flex w-full max-w-2xl flex-wrap items-center justify-between gap-1.5">
        <div className="flex flex-wrap gap-1">
          {([
            ['point', '● Punkt'],
            ['segment', '╱ Odcinek'],
            ['circle', '◯ Okrąg'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setTool(id);
                setPendingStart(null);
              }}
              className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                tool === id
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          {hasUserDrawings && (
            <button
              type="button"
              onClick={clearAll}
              className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700 hover:bg-rose-100"
            >
              Wyczyść
            </button>
          )}
          <button
            type="button"
            onClick={isFull ? exitFull : enterFull}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-indigo-50"
            title={isFull ? 'Zamknij pełny ekran (Esc)' : 'Pełny ekran'}
          >
            {isFull ? '✕' : '⛶'}
          </button>
        </div>
      </div>

      {/* Siatka i wykres SVG */}
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setHover(null)}
        onPointerDown={handlePointerDown}
        className={`w-full cursor-crosshair touch-none rounded-2xl border border-slate-200 bg-white shadow-inner ${
          isFull ? 'max-h-[82vh] max-w-2xl' : ''
        }`}
        role="img"
        aria-label="Interaktywny układ współrzędnych"
      >
        <defs>
          <clipPath id="coord-plot-clip">
            <rect x={PAD} y={PAD} width={plotW} height={plotH} />
          </clipPath>
        </defs>

        {/* Siatka kratowa */}
        {xGridLines.map((x) => (
          <line key={`gx-${x}`} x1={toSvgX(x)} y1={PAD} x2={toSvgX(x)} y2={H - PAD} stroke="#e2e8f0" strokeWidth={1} />
        ))}
        {yGridLines.map((y) => (
          <line key={`gy-${y}`} x1={PAD} y1={toSvgY(y)} x2={W - PAD} y2={toSvgY(y)} stroke="#e2e8f0" strokeWidth={1} />
        ))}

        {/* Osie Ox i Oy */}
        <line x1={PAD} y1={axisY} x2={W - PAD + 8} y2={axisY} stroke="#334155" strokeWidth={2} />
        <polygon points={`${W - PAD + 11},${axisY} ${W - PAD + 3},${axisY - 4} ${W - PAD + 3},${axisY + 4}`} fill="#334155" />
        <text x={W - PAD + 12} y={axisY + 15} fontSize={12} fontWeight={800} fill="#334155">
          x
        </text>

        <line x1={axisX} y1={H - PAD} x2={axisX} y2={PAD - 8} stroke="#334155" strokeWidth={2} />
        <polygon points={`${axisX},${PAD - 11} ${axisX - 4},${PAD - 3} ${axisX + 4},${PAD - 3}`} fill="#334155" />
        <text x={axisX + 9} y={PAD - 6} fontSize={12} fontWeight={800} fill="#334155">
          y
        </text>

        {/* Podziałki liczbowe */}
        {xTicks
          .filter((x) => x !== 0)
          .map((x) => (
            <g key={`tx-${x}`}>
              <line x1={toSvgX(x)} y1={axisY - 3} x2={toSvgX(x)} y2={axisY + 3} stroke="#334155" strokeWidth={1.4} />
              <text x={toSvgX(x)} y={axisY + 14} textAnchor="middle" fontSize={10} fontWeight={600} fill="#475569">
                {x}
              </text>
            </g>
          ))}
        {yTicks
          .filter((y) => y !== 0)
          .map((y) => (
            <g key={`ty-${y}`}>
              <line x1={axisX - 3} y1={toSvgY(y)} x2={axisX + 3} y2={toSvgY(y)} stroke="#334155" strokeWidth={1.4} />
              <text x={axisX - 7} y={toSvgY(y) + 3.5} textAnchor="end" fontSize={10} fontWeight={600} fill="#475569">
                {y}
              </text>
            </g>
          ))}

        {/* Elementy z zadania (tryb 'plot') */}
        <g clipPath="url(#coord-plot-clip)">
          {spec.verticalLine !== undefined && (
            <line
              x1={toSvgX(spec.verticalLine)}
              y1={PAD}
              x2={toSvgX(spec.verticalLine)}
              y2={H - PAD}
              stroke="#e11d48"
              strokeWidth={2}
              strokeDasharray="6 4"
            />
          )}

          {spec.mode === 'plot' &&
            (spec.functions ?? []).map((fn, i) => (
              <path
                key={`fn-${i}`}
                d={buildFnPath(fn)}
                fill="none"
                stroke={fn.color ?? (i === 0 ? '#4f46e5' : '#0284c7')}
                strokeWidth={2.8}
                strokeLinecap="round"
              />
            ))}

          {spec.mode === 'plot' &&
            (spec.circles ?? []).map((c, i) => (
              <ellipse
                key={`c-${i}`}
                cx={toSvgX(c.cx)}
                cy={toSvgY(c.cy)}
                rx={c.r * rxUnit}
                ry={c.r * ryUnit}
                fill="rgba(79, 70, 229, 0.08)"
                stroke={c.color ?? '#4f46e5'}
                strokeWidth={2.5}
              />
            ))}

          {spec.mode === 'plot' &&
            (spec.segments ?? []).map((s, i) => (
              <line
                key={`seg-${i}`}
                x1={toSvgX(s.x1)}
                y1={toSvgY(s.y1)}
                x2={toSvgX(s.x2)}
                y2={toSvgY(s.y2)}
                stroke={s.color ?? '#4f46e5'}
                strokeWidth={2.4}
                strokeDasharray={s.dashed ? '6 4' : undefined}
              />
            ))}

          {/* Rysunki ucznia: odcinki i okręgi */}
          {userSegments.map((s, i) => (
            <line
              key={`useg-${i}`}
              x1={toSvgX(s.x1)}
              y1={toSvgY(s.y1)}
              x2={toSvgX(s.x2)}
              y2={toSvgY(s.y2)}
              stroke="#db2777"
              strokeWidth={2.6}
              strokeLinecap="round"
            />
          ))}

          {userCircles.map((c, i) => (
            <ellipse
              key={`uc-${i}`}
              cx={toSvgX(c.cx)}
              cy={toSvgY(c.cy)}
              rx={c.r * rxUnit}
              ry={c.r * ryUnit}
              fill="rgba(219, 39, 119, 0.08)"
              stroke="#db2777"
              strokeWidth={2.2}
            />
          ))}

          {/* Podgląd rysowanego odcinka / okręgu */}
          {pendingStart && hover && tool === 'segment' && (
            <line
              x1={toSvgX(pendingStart.x)}
              y1={toSvgY(pendingStart.y)}
              x2={toSvgX(hover.x)}
              y2={toSvgY(hover.y)}
              stroke="#db2777"
              strokeWidth={2}
              strokeDasharray="4 4"
            />
          )}
          {pendingStart && hover && tool === 'circle' && (
            <ellipse
              cx={toSvgX(pendingStart.x)}
              cy={toSvgY(pendingStart.y)}
              rx={Math.hypot(hover.x - pendingStart.x, hover.y - pendingStart.y) * rxUnit}
              ry={Math.hypot(hover.x - pendingStart.x, hover.y - pendingStart.y) * ryUnit}
              fill="none"
              stroke="#db2777"
              strokeWidth={2}
              strokeDasharray="4 4"
            />
          )}
        </g>

        {/* Punkty z zadania */}
        {spec.mode === 'plot' &&
          (spec.points ?? []).map((p, i) => (
            <g key={`pt-${i}`}>
              <circle cx={toSvgX(p.x)} cy={toSvgY(p.y)} r={5} fill={p.color ?? '#4f46e5'} stroke="white" strokeWidth={2} />
              {p.label && (
                <text
                  x={toSvgX(p.x) + 8}
                  y={toSvgY(p.y) - 7}
                  fontSize={12}
                  fontWeight={800}
                  fill={p.color ?? '#312e81'}
                  paintOrder="stroke"
                  stroke="white"
                  strokeWidth={3}
                >
                  {p.label}
                </text>
              )}
            </g>
          ))}

        {/* Punkty zaznaczone przez ucznia */}
        {userPoints.map((p, i) => (
          <g key={`upt-${i}`}>
            <circle cx={toSvgX(p.x)} cy={toSvgY(p.y)} r={5.5} fill="#db2777" stroke="white" strokeWidth={2} />
            <text
              x={toSvgX(p.x) + 8}
              y={toSvgY(p.y) - 7}
              fontSize={11}
              fontWeight={800}
              fill="#be185d"
              paintOrder="stroke"
              stroke="white"
              strokeWidth={3}
            >
              {p.label}({p.x}; {p.y})
            </text>
          </g>
        ))}

        {/* Punkt startowy rysowania */}
        {pendingStart && (
          <circle cx={toSvgX(pendingStart.x)} cy={toSvgY(pendingStart.y)} r={5.5} fill="#f59e0b" stroke="white" strokeWidth={2} />
        )}

        {/* Kursor kratowy */}
        {hover && (
          <circle
            cx={toSvgX(hover.x)}
            cy={toSvgY(hover.y)}
            r={4}
            fill="rgba(79, 70, 229, 0.35)"
            stroke="#4f46e5"
            strokeWidth={1.5}
          />
        )}
      </svg>

      {/* Pasek statusu współrzędnych pod układem */}
      <div className="mt-1.5 flex w-full max-w-2xl items-center justify-between gap-2 px-1 text-[11px] text-slate-500">
        <span>
          {pendingStart
            ? `Punkt startowy: (${pendingStart.x}; ${pendingStart.y}) — kliknij drugi punkt`
            : spec.hint ?? (spec.mode === 'empty' ? 'Kliknij na siatce, aby zaznaczyć punkty lub narysować figurę' : 'Możesz zaznaczać punkty pomocnicze na wykresie')}
        </span>
        <span className="shrink-0 font-mono font-semibold text-indigo-700">
          {hover ? `(${String(hover.x).replace('.', ',')}; ${String(hover.y).replace('.', ',')})` : ''}
        </span>
      </div>
    </div>
  );
}
