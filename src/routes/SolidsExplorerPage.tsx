import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Tex } from '../components/math/Tex';
import { Solid3DCanvas, type Solid3DCanvasHandle } from '../components/solids/Solid3DCanvas';
import { Navbar } from '../components/ui/Navbar';
import {
  buildSolid,
  computeAngleDeg,
  SOLID_LIST,
  vecLen,
  vecSub,
  type SolidKind,
} from '../math/solids3d';

export function SolidsExplorerPage() {
  const [kind, setKind] = useState<SolidKind>('cuboid');
  const [a, setA] = useState(6);
  const [b, setB] = useState(4);
  const [H, setH] = useState(8);
  const [activeDiags, setActiveDiags] = useState<string[]>(['dp', 'D', 'H']);
  const [activeAngles, setActiveAngles] = useState<string[]>(['alpha-D-base']);
  const [customSel, setCustomSel] = useState<string[]>([]);
  const [showDimensions, setShowDimensions] = useState(true);
  const canvasRef = useRef<Solid3DCanvasHandle>(null);

  const solid = useMemo(() => buildSolid(kind, { a, b, H }), [kind, a, b, H]);

  function handleSelectKind(next: SolidKind) {
    setKind(next);
    const built = buildSolid(next, { a, b, H });
    setActiveDiags(built.diagonals.slice(0, 2).map((d) => d.id));
    setActiveAngles(built.angles.slice(0, 1).map((ang) => ang.id));
    setCustomSel([]);
  }

  function toggleDiag(id: string) {
    setActiveDiags((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function toggleAngle(id: string) {
    setActiveAngles((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function handleVertexClick(vertexId: string) {
    setCustomSel((prev) => {
      if (prev.includes(vertexId)) return prev.filter((x) => x !== vertexId);
      if (prev.length >= 3) return [vertexId];
      return [...prev, vertexId];
    });
  }

  const customInfo = useMemo(() => {
    const pts = customSel
      .map((id) => solid.vertices.find((v) => v.id === id))
      .filter((v): v is NonNullable<typeof v> => Boolean(v));
    if (pts.length === 2) {
      if (!showDimensions) return `Zaznaczono odcinek / przekątną ${pts[0].label}${pts[1].label}`;
      const len = vecLen(vecSub(pts[1].pos, pts[0].pos)).toFixed(2).replace('.', ',');
      return `Odcinek / przekątna |${pts[0].label}${pts[1].label}| ≈ ${len}`;
    }
    if (pts.length === 3) {
      if (!showDimensions) return `Zaznaczono kąt ∡${pts[0].label}${pts[1].label}${pts[2].label} (wierzchołek w ${pts[1].label})`;
      const deg = computeAngleDeg(pts[0].pos, pts[1].pos, pts[2].pos).toFixed(1).replace('.', ',');
      return `Kąt ∡${pts[0].label}${pts[1].label}${pts[2].label} (wierzchołek w ${pts[1].label}) ≈ ${deg}°`;
    }
    return null;
  }, [customSel, solid, showDimensions]);

  const isRotational = kind === 'cylinder' || kind === 'cone';

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-6xl px-3 py-6 sm:px-4 sm:py-8 2xl:max-w-7xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
              🧊 Eksplorator Brył 3D – przekątne i kąty
            </h1>
            <p className="mt-1 text-sm text-slate-600 sm:text-base">
              Obracaj bryły, podświetlaj przekątne oraz trójkąty prostokątne z kątami na Egzamin Ósmoklasisty i Maturę Podstawową.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/trening/sp-kl8-graniastoslupy"
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white shadow hover:bg-indigo-700"
            >
              Trenuj bryły (E8) →
            </Link>
            <Link
              to="/trening/ss-p-stereometria-graniastoslupy"
              className="rounded-xl border border-indigo-200 bg-white px-4 py-2 text-sm font-bold text-indigo-700 shadow-sm hover:bg-indigo-50"
            >
              Trenuj stereometrię (Matura) →
            </Link>
          </div>
        </div>

        {/* Pasek wyboru bryły */}
        <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Wybór bryły">
          {SOLID_LIST.map((item) => {
            const active = item.kind === kind;
            return (
              <button
                key={item.kind}
                type="button"
                onClick={() => handleSelectKind(item.kind)}
                className={`rounded-2xl border px-3.5 py-2 text-left text-xs font-bold transition sm:text-sm ${
                  active
                    ? 'border-indigo-600 bg-indigo-600 text-white shadow'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50'
                }`}
              >
                <span>{item.title}</span>
                <span
                  className={`ml-2 rounded-full px-2 py-0.5 text-[10px] ${
                    active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {item.badge}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          {/* Lewa kolumna: scena 3D + własne zaznaczanie */}
          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-xl font-bold text-slate-900">{solid.title}</h2>
                <p className="text-xs text-slate-500">{solid.subtitle}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setShowDimensions((v) => !v)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                    showDimensions
                      ? 'border-indigo-200 bg-indigo-50 text-indigo-800 hover:bg-indigo-100'
                      : 'border-slate-300 bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {showDimensions ? '📏 Ukryj wymiary' : '📏 Pokaż wymiary'}
                </button>
                <button
                  type="button"
                  onClick={() => canvasRef.current?.enterFullscreen()}
                  className="rounded-xl border border-indigo-200 bg-white px-3 py-1.5 text-xs font-bold text-indigo-700 transition hover:bg-indigo-50"
                >
                  ⛶ Cały ekran
                </button>
              </div>
            </div>

            <Solid3DCanvas
              ref={canvasRef}
              kind={kind}
              dims={{ a, b, H }}
              activeDiagonalIds={activeDiags}
              activeAngleIds={activeAngles}
              showDimensions={showDimensions}
              customSelection={customSel}
              onVertexClick={handleVertexClick}
            />

            {/* Własne zaznaczanie na wierzchołkach */}
            <div className="mt-4 rounded-2xl border border-pink-200 bg-pink-50/60 p-3.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-pink-900">
                  ✍️ Własne zaznaczanie: kliknij 2 wierzchołki (przekątna/odcinek) lub 3 wierzchołki (kąt)
                </span>
                {customSel.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setCustomSel([])}
                    className="rounded-lg bg-white px-2.5 py-1 font-semibold text-pink-700 shadow-sm hover:bg-pink-100"
                  >
                    Wyczyść
                  </button>
                )}
              </div>
              <p className="mt-1 text-pink-800">
                {customInfo
                  ? customInfo
                  : customSel.length === 1
                    ? `Wybrano punkt ${solid.vertices.find((v) => v.id === customSel[0])?.label}. Kliknij drugi wierzchołek.`
                    : 'Kliknij dowolne kropki wierzchołków na rysunku 3D powyżej.'}
              </p>
            </div>
          </section>

          {/* Prawa kolumna: wymiary, przekątne, kąty i wzory */}
          <div className="space-y-4">
            {/* Suwaki wymiarów */}
            <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">Wymiary bryły</h3>
                <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={showDimensions}
                    onChange={(e) => setShowDimensions(e.target.checked)}
                    className="h-4 w-4 rounded accent-indigo-600"
                  />
                  Pokaż wymiary
                </label>
              </div>
              {showDimensions ? (
                <div className="mt-3 space-y-3 text-sm">
                  <label className="block">
                    <div className="flex justify-between font-semibold text-slate-700">
                      <span>{isRotational ? 'Promień podstawy (r)' : 'Krawędź podstawy (a)'}</span>
                      <span className="font-mono text-indigo-700">{a}</span>
                    </div>
                    <input
                      type="range"
                      min={2}
                      max={12}
                      step={1}
                      value={a}
                      onChange={(e) => setA(Number(e.target.value))}
                      className="mt-1 w-full accent-indigo-600"
                    />
                  </label>

                  {kind === 'cuboid' && (
                    <label className="block">
                      <div className="flex justify-between font-semibold text-slate-700">
                        <span>Druga krawędź podstawy (b)</span>
                        <span className="font-mono text-indigo-700">{b}</span>
                      </div>
                      <input
                        type="range"
                        min={2}
                        max={12}
                        step={1}
                        value={b}
                        onChange={(e) => setB(Number(e.target.value))}
                        className="mt-1 w-full accent-indigo-600"
                      />
                    </label>
                  )}

                  {kind !== 'cube' && (
                    <label className="block">
                      <div className="flex justify-between font-semibold text-slate-700">
                        <span>Wysokość bryły (H)</span>
                        <span className="font-mono text-indigo-700">{H}</span>
                      </div>
                      <input
                        type="range"
                        min={2}
                        max={14}
                        step={1}
                        value={H}
                        onChange={(e) => setH(Number(e.target.value))}
                        className="mt-1 w-full accent-indigo-600"
                      />
                    </label>
                  )}
                </div>
              ) : (
                <p className="mt-2 text-xs text-slate-500">
                  Wymiary liczbowe są ukryte — widoczne są wyłącznie oznaczenia geometryczne i wzory ogólne.
                </p>
              )}
            </section>

            {/* Przełączniki przekątnych i wysokości */}
            <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">
                Przekątne i odcinki charakterystyczne
              </h3>
              <div className="mt-3 space-y-2">
                {solid.diagonals.map((d) => {
                  const checked = activeDiags.includes(d.id);
                  return (
                    <label
                      key={d.id}
                      className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border p-3 transition ${
                        checked ? 'border-slate-300 bg-slate-50' : 'border-slate-100 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleDiag(d.id)}
                          className="h-4 w-4 rounded accent-indigo-600"
                        />
                        <span
                          className="inline-block h-3 w-3 shrink-0 rounded-full"
                          style={{ backgroundColor: d.color }}
                        />
                        <span className="text-xs font-semibold text-slate-800 sm:text-sm">{d.label}</span>
                      </div>
                      <Tex latex={d.formulaLatex} className="text-xs text-slate-600" />
                    </label>
                  );
                })}
              </div>
            </section>

            {/* Przełączniki kątów */}
            <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">
                Kąty w bryle (z trójkątem prostokątnym)
              </h3>
              <div className="mt-3 space-y-2">
                {solid.angles.map((ang) => {
                  const checked = activeAngles.includes(ang.id);
                  return (
                    <label
                      key={ang.id}
                      className={`flex cursor-pointer items-center gap-2.5 rounded-2xl border p-3 transition ${
                        checked ? 'border-indigo-200 bg-indigo-50/50' : 'border-slate-100 hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleAngle(ang.id)}
                        className="h-4 w-4 rounded accent-indigo-600"
                      />
                      <span
                        className="inline-block h-3 w-3 shrink-0 rounded-full"
                        style={{ backgroundColor: ang.color }}
                      />
                      <span className="text-xs font-semibold text-slate-800 sm:text-sm">{ang.label}</span>
                    </label>
                  );
                })}
              </div>
            </section>

            {/* Najważniejsze wzory i aktualne wartości */}
            <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">
                {showDimensions ? 'Wzory i obliczenia' : 'Wzory ogólne'}
              </h3>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {solid.formulas.map((f) => (
                  <div key={f.label} className="rounded-2xl border border-slate-100 bg-slate-50 p-3">
                    <p className="text-[11px] font-bold uppercase text-slate-500">{f.label}</p>
                    <div className="mt-1 text-sm text-slate-900">
                      <Tex latex={f.latex} />
                    </div>
                    {showDimensions && (
                      <div className="mt-1 text-xs font-semibold text-indigo-700">
                        Wynik: <Tex latex={f.valueLatex} />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
