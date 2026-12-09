import { useMemo, useRef, useState, type PointerEvent } from 'react';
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
}

interface Pt2 {
  x: number;
  y: number;
  z: number;
}

function rotate3D([x, y, z]: Vec3, yaw: number, pitch: number): Vec3 {
  // Obrót wokół osi Y (yaw)
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const x1 = x * cy + z * sy;
  const z1 = -x * sy + z * cy;
  // Obrót wokół osi X (pitch)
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

function symbolToPlain(symbolLatex: string): string {
  return symbolLatex
    .replace(/\\alpha/g, 'α')
    .replace(/\\beta/g, 'β')
    .replace(/\\gamma/g, 'γ')
    .replace(/\s+/g, '');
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
}: Props) {
  const [angles, setAngles] = useState({ yaw: -0.52, pitch: 0.36 });
  const dragRef = useRef<{ x: number; y: number; yaw: number; pitch: number } | null>(null);

  const solid = useMemo(() => buildSolid(kind, dims), [kind, dims]);

  const W = 440;
  const H = compact ? 270 : 360;

  // Wyznaczamy skalę automatycznie na podstawie rozmiaru bryły
  const maxCoord = useMemo(() => {
    let m = 1;
    for (const v of solid.vertices) {
      m = Math.max(m, vecLen(v.pos));
    }
    for (const c of solid.circles ?? []) {
      m = Math.max(m, vecLen(c.center) + c.radius);
    }
    return m;
  }, [solid]);

  const scale = (Math.min(W, H) * 0.37) / maxCoord;
  const camDist = maxCoord * 4.5;

  const project = (p: Vec3): Pt2 => {
    const [rx, ry, rz] = rotate3D(p, angles.yaw, angles.pitch);
    const persp = camDist / (camDist - rz);
    return {
      x: W / 2 + rx * scale * persp,
      y: H / 2 - ry * scale * persp,
      z: rz,
    };
  };

  const vMap = useMemo(() => {
    const map = new Map<string, { pos: Vec3; label: string; pt: Pt2 }>();
    for (const v of solid.vertices) {
      map.set(v.id, { pos: v.pos, label: v.label, pt: project(v.pos) });
    }
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [solid, angles, scale, camDist]);

  const onPointerDown = (e: PointerEvent<SVGSVGElement>) => {
    if ((e.target as Element).closest('[data-vertex]')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { x: e.clientX, y: e.clientY, yaw: angles.yaw, pitch: angles.pitch };
  };

  const onPointerMove = (e: PointerEvent<SVGSVGElement>) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    setAngles({
      yaw: dragRef.current.yaw + dx * 0.011,
      pitch: Math.max(-1.35, Math.min(1.35, dragRef.current.pitch + dy * 0.011)),
    });
  };

  const onPointerUp = () => {
    dragRef.current = null;
  };

  // Sortowanie ścian od najdalszej do najbliższej (algorytm malarza)
  const sortedFaces = [...solid.faces].sort((fa, fb) => {
    const za = fa.vertices.reduce((s, id) => s + (vMap.get(id)?.pt.z ?? 0), 0) / fa.vertices.length;
    const zb = fb.vertices.reduce((s, id) => s + (vMap.get(id)?.pt.z ?? 0), 0) / fb.vertices.length;
    return za - zb;
  });

  // Rysowanie łuku kąta 3D między wektorami V->P1 oraz V->P2
  function renderAngle3D(
    p1Pos: Vec3,
    vPos: Vec3,
    p2Pos: Vec3,
    color: string,
    labelText: string,
    rightAnglePos?: Vec3,
  ) {
    const u = norm3(vecSub(p1Pos, vPos));
    const w = norm3(vecSub(p2Pos, vPos));
    const r = maxCoord * 0.28;
    const steps = 18;
    const arcPts: Pt2[] = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const dir = norm3([
        u[0] * (1 - t) + w[0] * t,
        u[1] * (1 - t) + w[1] * t,
        u[2] * (1 - t) + w[2] * t,
      ]);
      arcPts.push(project([vPos[0] + dir[0] * r, vPos[1] + dir[1] * r, vPos[2] + dir[2] * r]));
    }
    const vPt = project(vPos);
    const p1Pt = project(p1Pos);
    const p2Pt = project(p2Pos);
    const sectorD = `M ${vPt.x} ${vPt.y} ` + arcPts.map((p) => `L ${p.x} ${p.y}`).join(' ') + ' Z';
    const arcD = arcPts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
    const midPt = arcPts[Math.floor(steps / 2)];
    const labelPt = {
      x: vPt.x + (midPt.x - vPt.x) * 1.42,
      y: vPt.y + (midPt.y - vPt.y) * 1.42,
    };

    // Znaczek kąta prostego w przestrzeni 3D (jeśli podano wierzchołek kąta prostego)
    let rightAnglePath = '';
    if (rightAnglePos) {
      // Pozostałe dwa wierzchołki trójkąta
      const others = [p1Pos, vPos, p2Pos].filter(
        (q) => vecLen(vecSub(q, rightAnglePos)) > 1e-6,
      );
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

    return (
      <g>
        {/* Wypełniony trójkąt pomocniczy */}
        <polygon
          points={`${p1Pt.x},${p1Pt.y} ${vPt.x},${vPt.y} ${p2Pt.x},${p2Pt.y}`}
          fill={color}
          fillOpacity={0.14}
          stroke={color}
          strokeWidth={2}
          strokeDasharray="5 3"
        />
        {rightAnglePath && (
          <path d={rightAnglePath} fill={color} fillOpacity={0.22} stroke={color} strokeWidth={1.8} />
        )}
        <path d={sectorD} fill={color} fillOpacity={0.28} />
        <path d={arcD} fill="none" stroke={color} strokeWidth={2.6} />
        <rect
          x={labelPt.x - 24}
          y={labelPt.y - 11}
          width={48}
          height={22}
          rx={6}
          fill="white"
          fillOpacity={0.92}
          stroke={color}
          strokeWidth={1.2}
        />
        <text
          x={labelPt.x}
          y={labelPt.y + 4}
          textAnchor="middle"
          fontSize={12}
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

  // Własne zaznaczenie ucznia (2 wierzchołki = odcinek/przekątna, 3 = kąt P1 - V - P2)
  const customPts = customSelection
    .map((id) => vMap.get(id))
    .filter((v): v is NonNullable<typeof v> => Boolean(v));

  return (
    <div className="relative select-none">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="mx-auto w-full cursor-grab touch-none rounded-2xl border border-slate-200 bg-gradient-to-b from-slate-50 to-indigo-50/40 active:cursor-grabbing"
        role="img"
        aria-label={`Model 3D: ${solid.title}`}
      >
        {/* Okręgi podstaw dla walca / stożka */}
        {(solid.circles ?? []).map((c, idx) => {
          const segs = 48;
          const pts: Pt2[] = [];
          for (let i = 0; i <= segs; i++) {
            const t = (2 * Math.PI * i) / segs;
            pts.push(project([c.center[0] + c.radius * Math.cos(t), c.center[1], c.center[2] + c.radius * Math.sin(t)]));
          }
          const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
          return (
            <path
              key={`circle-${idx}`}
              d={d}
              fill="rgba(99, 102, 241, 0.08)"
              stroke="#4f46e5"
              strokeWidth={2}
            />
          );
        })}

        {/* Półprzezroczyste ściany */}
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

        {/* Krawędzie bryły (tylne przerywane, przednie ciągłe) */}
        {solid.edges.map(([a, b], i) => {
          const pa = vMap.get(a)!.pt;
          const pb = vMap.get(b)!.pt;
          const avgZ = (pa.z + pb.z) / 2;
          const isBack = avgZ < -maxCoord * 0.12;
          return (
            <line
              key={`edge-${i}`}
              x1={pa.x}
              y1={pa.y}
              x2={pb.x}
              y2={pb.y}
              stroke={isBack ? '#94a3b8' : '#334155'}
              strokeWidth={isBack ? 1.7 : 2.5}
              strokeDasharray={isBack ? '6 5' : undefined}
              strokeLinecap="round"
            />
          );
        })}

        {/* Zaznaczone kąty z trójkątami prostokątnymi */}
        {activeAngs.map((ang) => {
          const p1 = vMap.get(ang.p1)!;
          const v = vMap.get(ang.vertex)!;
          const p2 = vMap.get(ang.p2)!;
          const rPos = ang.rightAngleAt ? vMap.get(ang.rightAngleAt)?.pos : undefined;
          const deg = Math.round(computeAngleDeg(p1.pos, v.pos, p2.pos));
          const label = showDimensions ? `${deg}°` : symbolToPlain(ang.symbolLatex);
          return (
            <g key={`ang-${ang.id}`}>
              {renderAngle3D(p1.pos, v.pos, p2.pos, ang.color, label, rPos)}
            </g>
          );
        })}

        {/* Zaznaczone przekątne i wysokości */}
        {activeDiags.map((diag) => {
          const va = vMap.get(diag.from)!;
          const vb = vMap.get(diag.to)!;
          const mid = project(lerp3(va.pos, vb.pos, 0.5));
          const len = vecLen(vecSub(vb.pos, va.pos));
          return (
            <g key={`diag-${diag.id}`}>
              <line
                x1={va.pt.x}
                y1={va.pt.y}
                x2={vb.pt.x}
                y2={vb.pt.y}
                stroke={diag.color}
                strokeWidth={3.4}
                strokeDasharray={diag.dashed ? '7 4' : undefined}
                strokeLinecap="round"
              />
              {showDimensions && (
                <>
                  <rect
                    x={mid.x - 20}
                    y={mid.y - 10}
                    width={40}
                    height={19}
                    rx={5}
                    fill="white"
                    fillOpacity={0.9}
                    stroke={diag.color}
                    strokeWidth={1.2}
                  />
                  <text x={mid.x} y={mid.y + 3} textAnchor="middle" fontSize={11} fontWeight={700} fill={diag.color}>
                    {len.toFixed(1).replace('.', ',')}
                  </text>
                </>
              )}
            </g>
          );
        })}

        {/* Własny odcinek lub kąt zaznaczony przez ucznia na wierzchołkach */}
        {customPts.length === 2 && (
          <line
            x1={customPts[0].pt.x}
            y1={customPts[0].pt.y}
            x2={customPts[1].pt.x}
            y2={customPts[1].pt.y}
            stroke="#db2777"
            strokeWidth={3.6}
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

        {/* Wierzchołki z etykietami */}
        {solid.vertices.map((v) => {
          const item = vMap.get(v.id)!;
          const selIdx = customSelection.indexOf(v.id);
          const selected = selIdx >= 0;
          return (
            <g
              key={`v-${v.id}`}
              data-vertex={v.id}
              onClick={() => onVertexClick?.(v.id)}
              className={onVertexClick ? 'cursor-pointer' : undefined}
            >
              <circle
                cx={item.pt.x}
                cy={item.pt.y}
                r={selected ? 7.5 : onVertexClick ? 5.5 : 4}
                fill={selected ? '#db2777' : '#4f46e5'}
                stroke="white"
                strokeWidth={2}
              />
              <text
                x={item.pt.x + 10}
                y={item.pt.y - 7}
                fontSize={13}
                fontWeight={800}
                fill={selected ? '#be185d' : '#1e293b'}
              >
                {v.label}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="mt-1.5 flex items-center justify-between px-1 text-[11px] text-slate-500">
        <span>🖱️ Przeciągnij, aby obrócić bryłę w 3D</span>
        <button
          type="button"
          onClick={() => setAngles({ yaw: -0.52, pitch: 0.36 })}
          className="font-semibold text-indigo-600 hover:text-indigo-800"
        >
          Resetuj widok
        </button>
      </div>

      {/* Pasek aktywnych kątów z wzorem w KaTeX */}
      {activeAngs.length > 0 && !compact && (
        <div className="mt-3 space-y-2">
          {activeAngs.map((a) => {
            const p1 = vMap.get(a.p1)!;
            const v = vMap.get(a.vertex)!;
            const p2 = vMap.get(a.p2)!;
            const deg = computeAngleDeg(p1.pos, v.pos, p2.pos).toFixed(1).replace('.', ',');
            return (
              <div
                key={a.id}
                className="rounded-2xl border bg-white px-3.5 py-2.5 text-xs shadow-sm"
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
                <div className="mt-1.5 text-sm">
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
