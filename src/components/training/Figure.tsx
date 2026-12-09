import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import katex from 'katex';
import type { FigureSpec } from '../../engine/types';
import { buildSolid } from '../../math/solids3d';
import { Solid3DCanvas } from '../solids/Solid3DCanvas';

/** Etykieta LaTeX umieszczona w SVG przez foreignObject. */
function Label({ x, y, latex, color = '#334155' }: { x: number; y: number; latex: string; color?: string }) {
  const html = katex.renderToString(latex, { throwOnError: false });
  return (
    <foreignObject x={x - 60} y={y - 16} width={120} height={32}>
      <div
        style={{ color, display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', fontSize: 18 }}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </foreignObject>
  );
}

const stroke = { stroke: '#4f46e5', strokeWidth: 3, fill: '#eef2ff', strokeLinejoin: 'round' as const };
const dashed = { stroke: '#f59e0b', strokeWidth: 2, strokeDasharray: '6 5' };

function EmbeddedSolid3D({
  figure,
}: {
  figure: Extract<FigureSpec, { type: 'solid3d' }>;
}) {
  const dims = { a: figure.a, b: figure.b ?? figure.a, H: figure.H };
  const built = buildSolid(figure.solid, dims);
  const [diags, setDiags] = useState<string[]>(figure.diagonals ?? []);
  const [angs, setAngs] = useState<string[]>(figure.angles ?? []);
  const [showDims, setShowDims] = useState(false);

  const toggleDiag = (id: string) =>
    setDiags((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const toggleAng = (id: string) =>
    setAngs((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  return (
    <div className="mx-auto w-full max-w-lg">
      <Solid3DCanvas
        kind={figure.solid}
        dims={dims}
        activeDiagonalIds={diags}
        activeAngleIds={angs}
        showDimensions={showDims}
        compact
      />
      <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
        <button
          type="button"
          onClick={() => setShowDims((v) => !v)}
          className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
            showDims
              ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
          }`}
        >
          📏 {showDims ? 'Ukryj wymiary' : 'Pokaż wymiary'}
        </button>
        {built.diagonals.map((d) => {
          const on = diags.includes(d.id);
          return (
            <button
              key={d.id}
              type="button"
              onClick={() => toggleDiag(d.id)}
              className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                on
                  ? 'border-indigo-500 bg-indigo-50 text-indigo-800'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {d.label.split(' (')[0]}
            </button>
          );
        })}
        {built.angles.map((a) => {
          const on = angs.includes(a.id);
          return (
            <button
              key={a.id}
              type="button"
              onClick={() => toggleAng(a.id)}
              className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                on
                  ? 'border-rose-500 bg-rose-50 text-rose-800'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {a.label.split(' z ')[0]}
            </button>
          );
        })}
      </div>
      <div className="mt-1.5 text-center">
        <Link
          to="/bryly"
          target="_blank"
          rel="noreferrer"
          className="text-[11px] font-semibold text-indigo-600 hover:underline"
        >
          🧊 Otwórz pełny Eksplorator 3D w nowej karcie ↗
        </Link>
      </div>
    </div>
  );
}

/** Rysunek pomocniczy 2D lub interaktywna bryła 3D. */
export function Figure({ figure }: { figure: FigureSpec }) {
  if (figure.type === 'solid3d') {
    return <EmbeddedSolid3D figure={figure} />;
  }

  let body: ReactNode;
  switch (figure.type) {
    case 'rectangle':
      body = (
        <>
          <rect x={60} y={30} width={200} height={110} {...stroke} />
          <Label x={160} y={160} latex={figure.a} />
          <Label x={290} y={85} latex={figure.b} />
        </>
      );
      break;
    case 'parallelogram':
      body = (
        <>
          <polygon points="90,30 280,30 230,140 40,140" {...stroke} />
          <line x1={90} y1={30} x2={90} y2={140} {...dashed} />
          <rect x={90} y={128} width={12} height={12} fill="none" stroke="#f59e0b" strokeWidth={1.5} />
          <Label x={135} y={160} latex={figure.a} />
          <Label x={110} y={85} latex={figure.height} color="#b45309" />
        </>
      );
      break;
    case 'triangle':
      body = (
        <>
          <polygon points="40,140 280,140 190,25" {...stroke} />
          <line x1={190} y1={25} x2={190} y2={140} {...dashed} />
          <rect x={190} y={128} width={12} height={12} fill="none" stroke="#f59e0b" strokeWidth={1.5} />
          <Label x={160} y={160} latex={figure.base} />
          <Label x={215} y={85} latex={figure.height} color="#b45309" />
        </>
      );
      break;
    case 'trapezoid':
      body = (
        <>
          <polygon points="40,140 280,140 220,35 100,35" {...stroke} />
          <line x1={140} y1={35} x2={140} y2={140} {...dashed} />
          <rect x={140} y={128} width={12} height={12} fill="none" stroke="#f59e0b" strokeWidth={1.5} />
          <Label x={160} y={160} latex={figure.a} />
          <Label x={160} y={18} latex={figure.b} />
          <Label x={165} y={88} latex={figure.height} color="#b45309" />
        </>
      );
      break;
    case 'circle':
      body = (
        <>
          <circle cx={170} cy={88} r={62} {...stroke} />
          <circle cx={170} cy={88} r={3.5} fill="#4f46e5" />
          <line x1={170} y1={88} x2={232} y2={88} {...dashed} />
          <Label x={200} y={72} latex={figure.r} color="#b45309" />
        </>
      );
      break;
    case 'right-triangle':
      body = (
        <>
          <polygon points="50,140 270,140 270,30" {...stroke} />
          <rect x={256} y={126} width={14} height={14} fill="none" stroke="#4f46e5" strokeWidth={1.5} />
          {figure.angle && (
            <>
              <path d="M 90 140 A 40 40 0 0 0 85.8 122.1" fill="none" stroke="#e11d48" strokeWidth={2} />
              <Label x={112} y={127} latex={figure.angle} color="#e11d48" />
            </>
          )}
          <Label x={160} y={160} latex={figure.adjacent} />
          <Label x={300} y={85} latex={figure.opposite} />
          <Label x={140} y={70} latex={figure.hypotenuse} />
        </>
      );
      break;
  }
  return (
    <svg viewBox="0 0 340 175" className="mx-auto w-full max-w-sm" role="img" aria-label="Rysunek pomocniczy">
      {body}
    </svg>
  );
}
