/**
 * Geometria 3D dla Eksploratora Brył oraz wizualizacji w zadaniach ze stereometrii.
 * Obsługuje bryły z Egzaminu Ósmoklasisty i Matury Podstawowej, przekątne,
 * wysokości, trójkąty prostokątne pomocnicze oraz kąty w przestrzeni.
 */

export type SolidKind =
  | 'cube'
  | 'cuboid'
  | 'prism-tri'
  | 'prism-hex'
  | 'pyramid-quad'
  | 'pyramid-tri'
  | 'cylinder'
  | 'cone';

export type Vec3 = [number, number, number];

export interface SolidVertex {
  id: string;
  label: string;
  pos: Vec3;
}

export interface SolidFace {
  vertices: string[];
  color?: string;
}

export interface SolidDiagonalPreset {
  id: string;
  label: string;
  formulaLatex: string;
  from: string;
  to: string;
  color: string;
  dashed?: boolean;
}

export interface SolidAnglePreset {
  id: string;
  label: string;
  description: string;
  formulaLatex: string;
  /** Trzy punkty wyznaczające kąt: A - V - B (wierzchołek kąta w V) oraz opcjonalnie trzeci wierzchołek trójkąta prostokątnego (kąt prosty w R). */
  p1: string;
  vertex: string;
  p2: string;
  rightAngleAt?: string;
  symbolLatex: string;
  color: string;
}

export interface SolidDimensions {
  /** Krawędź podstawy a (lub promień r dla walca/stożka). */
  a: number;
  /** Druga krawędź podstawy b (tylko dla prostopadłościanu). */
  b: number;
  /** Wysokość bryły H. */
  H: number;
}

export interface BuiltSolid {
  kind: SolidKind;
  title: string;
  subtitle: string;
  vertices: SolidVertex[];
  edges: [string, string][];
  faces: SolidFace[];
  /** Dodatkowe okręgi 3D (dla walca i stożka): środek, promień, podział na wielokąt. */
  circles?: { center: Vec3; radius: number }[];
  diagonals: SolidDiagonalPreset[];
  angles: SolidAnglePreset[];
  formulas: { label: string; latex: string; valueLatex: string }[];
}

export const SOLID_LIST: { kind: SolidKind; title: string; badge: 'E8 + Matura' | 'Matura' }[] = [
  { kind: 'cube', title: 'Sześcian', badge: 'E8 + Matura' },
  { kind: 'cuboid', title: 'Prostopadłościan', badge: 'E8 + Matura' },
  { kind: 'prism-tri', title: 'Graniastosłup prawidłowy trójkątny', badge: 'E8 + Matura' },
  { kind: 'prism-hex', title: 'Graniastosłup prawidłowy sześciokątny', badge: 'E8 + Matura' },
  { kind: 'pyramid-quad', title: 'Ostrosłup prawidłowy czworokątny', badge: 'E8 + Matura' },
  { kind: 'pyramid-tri', title: 'Ostrosłup prawidłowy trójkątny', badge: 'E8 + Matura' },
  { kind: 'cylinder', title: 'Walec', badge: 'Matura' },
  { kind: 'cone', title: 'Stożek', badge: 'Matura' },
];

const fmt = (n: number) => Number(n.toFixed(2)).toString().replace('.', '{,}');

export function vecSub(a: Vec3, b: Vec3): Vec3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

export function vecLen(v: Vec3): number {
  return Math.hypot(v[0], v[1], v[2]);
}

export function vecDot(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

/** Oblicza kąt P1-V-P2 w stopniach na podstawie współrzędnych 3D. */
export function computeAngleDeg(p1: Vec3, v: Vec3, p2: Vec3): number {
  const u = vecSub(p1, v);
  const w = vecSub(p2, v);
  const lu = vecLen(u);
  const lw = vecLen(w);
  if (lu < 1e-9 || lw < 1e-9) return 0;
  const cos = Math.max(-1, Math.min(1, vecDot(u, w) / (lu * lw)));
  return (Math.acos(cos) * 180) / Math.PI;
}

export function buildSolid(kind: SolidKind, dims: SolidDimensions): BuiltSolid {
  const a = Math.max(1, dims.a);
  const b = kind === 'cube' ? a : Math.max(1, dims.b);
  const H = kind === 'cube' ? a : Math.max(1, dims.H);

  if (kind === 'cube' || kind === 'cuboid') {
    const hx = a / 2;
    const hz = b / 2;
    const hy = H / 2;
    const vertices: SolidVertex[] = [
      { id: 'A', label: 'A', pos: [-hx, -hy, hz] },
      { id: 'B', label: 'B', pos: [hx, -hy, hz] },
      { id: 'C', label: 'C', pos: [hx, -hy, -hz] },
      { id: 'D', label: 'D', pos: [-hx, -hy, -hz] },
      { id: 'A1', label: "A'", pos: [-hx, hy, hz] },
      { id: 'B1', label: "B'", pos: [hx, hy, hz] },
      { id: 'C1', label: "C'", pos: [hx, hy, -hz] },
      { id: 'D1', label: "D'", pos: [-hx, hy, -hz] },
    ];
    const edges: [string, string][] = [
      ['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'],
      ['A1', 'B1'], ['B1', 'C1'], ['C1', 'D1'], ['D1', 'A1'],
      ['A', 'A1'], ['B', 'B1'], ['C', 'C1'], ['D', 'D1'],
    ];
    const faces: SolidFace[] = [
      { vertices: ['A', 'B', 'C', 'D'] },
      { vertices: ['A1', 'B1', 'C1', 'D1'] },
      { vertices: ['A', 'B', 'B1', 'A1'] },
      { vertices: ['B', 'C', 'C1', 'B1'] },
      { vertices: ['C', 'D', 'D1', 'C1'] },
      { vertices: ['D', 'A', 'A1', 'D1'] },
    ];
    const dp = Math.hypot(a, b);
    const ds = Math.hypot(a, H);
    const D = Math.hypot(a, b, H);
    const isCube = kind === 'cube';

    return {
      kind,
      title: isCube ? 'Sześcian' : 'Prostopadłościan',
      subtitle: isCube ? 'Wszystkie 6 ścian to przystające kwadraty' : 'Graniastosłup prosty o podstawie prostokąta',
      vertices,
      edges,
      faces,
      diagonals: [
        {
          id: 'dp',
          label: 'Przekątna podstawy (AC)',
          formulaLatex: isCube ? 'd_p = a\\sqrt{2}' : 'd_p = \\sqrt{a^2 + b^2}',
          from: 'A',
          to: 'C',
          color: '#0284c7',
          dashed: true,
        },
        {
          id: 'ds',
          label: "Przekątna ściany bocznej (AB')",
          formulaLatex: isCube ? 'd_s = a\\sqrt{2}' : 'd_s = \\sqrt{a^2 + H^2}',
          from: 'A',
          to: 'B1',
          color: '#d97706',
        },
        {
          id: 'D',
          label: "Przekątna bryły (AC')",
          formulaLatex: isCube ? 'D = a\\sqrt{3}' : 'D = \\sqrt{a^2 + b^2 + H^2}',
          from: 'A',
          to: 'C1',
          color: '#e11d48',
        },
        {
          id: 'H',
          label: "Wysokość bryły (CC')",
          formulaLatex: isCube ? 'H = a' : 'H',
          from: 'C',
          to: 'C1',
          color: '#16a34a',
        },
      ],
      angles: [
        {
          id: 'alpha-D-base',
          label: 'Kąt α przekątnej bryły z podstawą',
          description: "Kąt między przekątną bryły AC' a jej rzutem na podstawę (przekątną podstawy AC).",
          formulaLatex: '\\operatorname{tg}\\alpha = \\frac{H}{d_p}, \\quad \\sin\\alpha = \\frac{H}{D}',
          p1: 'C1',
          vertex: 'A',
          p2: 'C',
          rightAngleAt: 'C',
          symbolLatex: '\\alpha',
          color: '#e11d48',
        },
        {
          id: 'beta-face-base',
          label: 'Kąt β przekątnej ściany bocznej z krawędzią podstawy',
          description: "Kąt między przekątną ściany bocznej AB' a krawędzią podstawy AB.",
          formulaLatex: '\\operatorname{tg}\\beta = \\frac{H}{a}',
          p1: 'B1',
          vertex: 'A',
          p2: 'B',
          rightAngleAt: 'B',
          symbolLatex: '\\beta',
          color: '#d97706',
        },
        {
          id: 'gamma-D-height',
          label: 'Kąt γ między przekątną bryły a krawędzią boczną',
          description: "Kąt przy wierzchołku C' w trójkącie prostokątnym ACC'.",
          formulaLatex: '\\operatorname{tg}\\gamma = \\frac{d_p}{H}',
          p1: 'A',
          vertex: 'C1',
          p2: 'C',
          rightAngleAt: 'C',
          symbolLatex: '\\gamma',
          color: '#7c3aed',
        },
      ],
      formulas: isCube
        ? [
            { label: 'Objętość', latex: 'V = a^3', valueLatex: `${fmt(a ** 3)}` },
            { label: 'Pole całkowite', latex: 'P_c = 6a^2', valueLatex: `${fmt(6 * a * a)}` },
            { label: 'Przekątna ściany', latex: 'd = a\\sqrt{2}', valueLatex: `\\approx ${fmt(dp)}` },
            { label: 'Przekątna sześcianu', latex: 'D = a\\sqrt{3}', valueLatex: `\\approx ${fmt(D)}` },
          ]
        : [
            { label: 'Objętość', latex: 'V = a \\cdot b \\cdot H', valueLatex: `${fmt(a * b * H)}` },
            { label: 'Pole całkowite', latex: 'P_c = 2(ab + aH + bH)', valueLatex: `${fmt(2 * (a * b + a * H + b * H))}` },
            { label: 'Przekątna podstawy', latex: 'd_p = \\sqrt{a^2+b^2}', valueLatex: `\\approx ${fmt(dp)}` },
            { label: 'Przekątna ściany', latex: 'd_s = \\sqrt{a^2+H^2}', valueLatex: `\\approx ${fmt(ds)}` },
            { label: 'Przekątna bryły', latex: 'D = \\sqrt{a^2+b^2+H^2}', valueLatex: `\\approx ${fmt(D)}` },
          ],
    };
  }

  if (kind === 'prism-tri') {
    const hTri = (a * Math.sqrt(3)) / 2;
    const hy = H / 2;
    // Trójkąt równoboczny w podstawie: A, B z przodu, C z tyłu, M = środek AB
    const zFront = hTri / 3;
    const zBack = (-2 * hTri) / 3;
    const vertices: SolidVertex[] = [
      { id: 'A', label: 'A', pos: [-a / 2, -hy, zFront] },
      { id: 'B', label: 'B', pos: [a / 2, -hy, zFront] },
      { id: 'C', label: 'C', pos: [0, -hy, zBack] },
      { id: 'M', label: 'M', pos: [0, -hy, zFront] },
      { id: 'A1', label: "A'", pos: [-a / 2, hy, zFront] },
      { id: 'B1', label: "B'", pos: [a / 2, hy, zFront] },
      { id: 'C1', label: "C'", pos: [0, hy, zBack] },
    ];
    const edges: [string, string][] = [
      ['A', 'B'], ['B', 'C'], ['C', 'A'],
      ['A1', 'B1'], ['B1', 'C1'], ['C1', 'A1'],
      ['A', 'A1'], ['B', 'B1'], ['C', 'C1'],
    ];
    const faces: SolidFace[] = [
      { vertices: ['A', 'B', 'C'] },
      { vertices: ['A1', 'B1', 'C1'] },
      { vertices: ['A', 'B', 'B1', 'A1'] },
      { vertices: ['B', 'C', 'C1', 'B1'] },
      { vertices: ['C', 'A', 'A1', 'C1'] },
    ];
    const Pp = (a * a * Math.sqrt(3)) / 4;
    const ds = Math.hypot(a, H);
    return {
      kind,
      title: 'Graniastosłup prawidłowy trójkątny',
      subtitle: 'Podstawą jest trójkąt równoboczny o boku a',
      vertices,
      edges,
      faces,
      diagonals: [
        { id: 'hp', label: 'Wysokość podstawy (CM)', formulaLatex: 'h_p = \\frac{a\\sqrt{3}}{2}', from: 'C', to: 'M', color: '#0284c7', dashed: true },
        { id: 'ds', label: "Przekątna ściany bocznej (AB')", formulaLatex: 'd_s = \\sqrt{a^2 + H^2}', from: 'A', to: 'B1', color: '#e11d48' },
        { id: 'H', label: "Wysokość graniastosłupa (CC')", formulaLatex: 'H', from: 'C', to: 'C1', color: '#16a34a' },
      ],
      angles: [
        {
          id: 'alpha-face',
          label: 'Kąt α przekątnej ściany bocznej z podstawą',
          description: "Kąt nachylenia przekątnej ściany bocznej AB' do krawędzi podstawy AB.",
          formulaLatex: '\\operatorname{tg}\\alpha = \\frac{H}{a}',
          p1: 'B1',
          vertex: 'A',
          p2: 'B',
          rightAngleAt: 'B',
          symbolLatex: '\\alpha',
          color: '#e11d48',
        },
        {
          id: 'beta-sec',
          label: "Kąt β odcinka MC' z podstawą",
          description: "Kąt między odcinkiem łączącym środek krawędzi AB z wierzchołkiem C' a wysokością podstawy MC.",
          formulaLatex: '\\operatorname{tg}\\beta = \\frac{H}{h_p}',
          p1: 'C1',
          vertex: 'M',
          p2: 'C',
          rightAngleAt: 'C',
          symbolLatex: '\\beta',
          color: '#7c3aed',
        },
      ],
      formulas: [
        { label: 'Pole podstawy', latex: 'P_p = \\frac{a^2\\sqrt{3}}{4}', valueLatex: `\\approx ${fmt(Pp)}` },
        { label: 'Objętość', latex: 'V = P_p \\cdot H', valueLatex: `\\approx ${fmt(Pp * H)}` },
        { label: 'Pole boczne', latex: 'P_b = 3aH', valueLatex: `${fmt(3 * a * H)}` },
        { label: 'Przekątna ściany', latex: 'd_s = \\sqrt{a^2+H^2}', valueLatex: `\\approx ${fmt(ds)}` },
      ],
    };
  }

  if (kind === 'prism-hex') {
    const hy = H / 2;
    const labels = ['A', 'B', 'C', 'D', 'E', 'F'];
    const vertices: SolidVertex[] = [];
    for (let i = 0; i < 6; i++) {
      const ang = (Math.PI / 3) * i + Math.PI / 6;
      const x = a * Math.cos(ang);
      const z = a * Math.sin(ang);
      vertices.push({ id: labels[i], label: labels[i], pos: [x, -hy, z] });
    }
    for (let i = 0; i < 6; i++) {
      const ang = (Math.PI / 3) * i + Math.PI / 6;
      const x = a * Math.cos(ang);
      const z = a * Math.sin(ang);
      vertices.push({ id: `${labels[i]}1`, label: `${labels[i]}'`, pos: [x, hy, z] });
    }
    const edges: [string, string][] = [];
    const faces: SolidFace[] = [
      { vertices: labels },
      { vertices: labels.map((l) => `${l}1`) },
    ];
    for (let i = 0; i < 6; i++) {
      const n = (i + 1) % 6;
      edges.push([labels[i], labels[n]], [`${labels[i]}1`, `${labels[n]}1`], [labels[i], `${labels[i]}1`]);
      faces.push({ vertices: [labels[i], labels[n], `${labels[n]}1`, `${labels[i]}1`] });
    }
    const Pp = (3 * a * a * Math.sqrt(3)) / 2;
    const dLong = Math.hypot(2 * a, H);
    const dShort = Math.hypot(a * Math.sqrt(3), H);

    return {
      kind,
      title: 'Graniastosłup prawidłowy sześciokątny',
      subtitle: 'W podstawie sześciokąt foremny (6 trójkątów równobocznych): d₁ = a√3, d₂ = 2a',
      vertices,
      edges,
      faces,
      diagonals: [
        { id: 'dp-long', label: 'Dłuższa przekątna podstawy (AD = 2a)', formulaLatex: 'd_{p2} = 2a', from: 'A', to: 'D', color: '#0284c7', dashed: true },
        { id: 'dp-short', label: 'Krótsza przekątna podstawy (AC = a√3)', formulaLatex: 'd_{p1} = a\\sqrt{3}', from: 'A', to: 'C', color: '#0ea5e9', dashed: true },
        { id: 'D-long', label: "Dłuższa przekątna bryły (AD')", formulaLatex: 'D_2 = \\sqrt{(2a)^2 + H^2}', from: 'A', to: 'D1', color: '#e11d48' },
        { id: 'D-short', label: "Krótsza przekątna bryły (AC')", formulaLatex: 'D_1 = \\sqrt{3a^2 + H^2}', from: 'A', to: 'C1', color: '#d97706' },
      ],
      angles: [
        {
          id: 'alpha-long',
          label: "Kąt α dłuższej przekątnej bryły (AD') z podstawą",
          description: "Trójkąt prostokątny ADD' o przyprostokątnych 2a oraz H.",
          formulaLatex: '\\operatorname{tg}\\alpha = \\frac{H}{2a}',
          p1: 'D1',
          vertex: 'A',
          p2: 'D',
          rightAngleAt: 'D',
          symbolLatex: '\\alpha',
          color: '#e11d48',
        },
        {
          id: 'beta-short',
          label: "Kąt β krótszej przekątnej bryły (AC') z podstawą",
          description: "Trójkąt prostokątny ACC' o przyprostokątnych a√3 oraz H.",
          formulaLatex: '\\operatorname{tg}\\beta = \\frac{H}{a\\sqrt{3}}',
          p1: 'C1',
          vertex: 'A',
          p2: 'C',
          rightAngleAt: 'C',
          symbolLatex: '\\beta',
          color: '#d97706',
        },
      ],
      formulas: [
        { label: 'Pole podstawy', latex: 'P_p = 6 \\cdot \\frac{a^2\\sqrt{3}}{4} = \\frac{3a^2\\sqrt{3}}{2}', valueLatex: `\\approx ${fmt(Pp)}` },
        { label: 'Objętość', latex: 'V = P_p \\cdot H', valueLatex: `\\approx ${fmt(Pp * H)}` },
        { label: 'Dłuższa przekątna', latex: 'D_2 = \\sqrt{4a^2+H^2}', valueLatex: `\\approx ${fmt(dLong)}` },
        { label: 'Krótsza przekątna', latex: 'D_1 = \\sqrt{3a^2+H^2}', valueLatex: `\\approx ${fmt(dShort)}` },
      ],
    };
  }

  if (kind === 'pyramid-quad') {
    const h = a / 2;
    const hy = H / 2;
    const vertices: SolidVertex[] = [
      { id: 'A', label: 'A', pos: [-h, -hy, h] },
      { id: 'B', label: 'B', pos: [h, -hy, h] },
      { id: 'C', label: 'C', pos: [h, -hy, -h] },
      { id: 'D', label: 'D', pos: [-h, -hy, -h] },
      { id: 'O', label: 'O', pos: [0, -hy, 0] },
      { id: 'M', label: 'M', pos: [h, -hy, 0] },
      { id: 'S', label: 'S', pos: [0, hy, 0] },
    ];
    const edges: [string, string][] = [
      ['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'],
      ['A', 'S'], ['B', 'S'], ['C', 'S'], ['D', 'S'],
    ];
    const faces: SolidFace[] = [
      { vertices: ['A', 'B', 'C', 'D'] },
      { vertices: ['A', 'B', 'S'] },
      { vertices: ['B', 'C', 'S'] },
      { vertices: ['C', 'D', 'S'] },
      { vertices: ['D', 'A', 'S'] },
    ];
    const dp = a * Math.sqrt(2);
    const hb = Math.hypot(a / 2, H);
    const k = Math.hypot(dp / 2, H);

    return {
      kind,
      title: 'Ostrosłup prawidłowy czworokątny',
      subtitle: 'Podstawą jest kwadrat o boku a, spodek wysokości O leży na przecięciu przekątnych podstawy',
      vertices,
      edges,
      faces,
      diagonals: [
        { id: 'H', label: 'Wysokość ostrosłupa (SO)', formulaLatex: 'H', from: 'O', to: 'S', color: '#16a34a', dashed: true },
        { id: 'dp', label: 'Przekątna podstawy (AC)', formulaLatex: 'd_p = a\\sqrt{2}', from: 'A', to: 'C', color: '#0284c7', dashed: true },
        { id: 'om', label: 'Połowa boku podstawy (OM = a/2)', formulaLatex: '|OM| = \\frac{a}{2}', from: 'O', to: 'M', color: '#6366f1', dashed: true },
        { id: 'hb', label: 'Wysokość ściany bocznej (SM)', formulaLatex: 'h_b = \\sqrt{H^2 + \\left(\\frac{a}{2}\\right)^2}', from: 'M', to: 'S', color: '#d97706' },
      ],
      angles: [
        {
          id: 'alpha-edge-base',
          label: 'Kąt α krawędzi bocznej z płaszczyzną podstawy',
          description: 'Kąt nachylenia krawędzi bocznej CS do przekątnej podstawy (trójkąt prostokątny SOC, |OC| = a√2/2).',
          formulaLatex: '\\operatorname{tg}\\alpha = \\frac{H}{\\frac{a\\sqrt{2}}{2}}',
          p1: 'S',
          vertex: 'C',
          p2: 'O',
          rightAngleAt: 'O',
          symbolLatex: '\\alpha',
          color: '#e11d48',
        },
        {
          id: 'beta-face-base',
          label: 'Kąt β ściany bocznej z płaszczyzną podstawy',
          description: 'Kąt między wysokością ściany bocznej SM a odcinkiem OM = a/2 (trójkąt prostokątny SOM).',
          formulaLatex: '\\operatorname{tg}\\beta = \\frac{H}{\\frac{a}{2}} = \\frac{2H}{a}',
          p1: 'S',
          vertex: 'M',
          p2: 'O',
          rightAngleAt: 'O',
          symbolLatex: '\\beta',
          color: '#d97706',
        },
      ],
      formulas: [
        { label: 'Objętość', latex: 'V = \\frac{1}{3} a^2 H', valueLatex: `\\approx ${fmt((a * a * H) / 3)}` },
        { label: 'Wysokość ściany', latex: 'h_b = \\sqrt{H^2 + (\\tfrac{a}{2})^2}', valueLatex: `\\approx ${fmt(hb)}` },
        { label: 'Krawędź boczna', latex: 'k = \\sqrt{H^2 + (\\tfrac{a\\sqrt{2}}{2})^2}', valueLatex: `\\approx ${fmt(k)}` },
        { label: 'Pole całkowite', latex: 'P_c = a^2 + 2a \\cdot h_b', valueLatex: `\\approx ${fmt(a * a + 2 * a * hb)}` },
      ],
    };
  }

  if (kind === 'pyramid-tri') {
    const hTri = (a * Math.sqrt(3)) / 2;
    const hy = H / 2;
    // Środek ciężkości O dzieli wysokość trójkąta w stosunku 2:1
    const zFront = hTri / 3;
    const zBack = (-2 * hTri) / 3;
    const vertices: SolidVertex[] = [
      { id: 'A', label: 'A', pos: [-a / 2, -hy, zFront] },
      { id: 'B', label: 'B', pos: [a / 2, -hy, zFront] },
      { id: 'C', label: 'C', pos: [0, -hy, zBack] },
      { id: 'M', label: 'M', pos: [0, -hy, zFront] },
      { id: 'O', label: 'O', pos: [0, -hy, 0] },
      { id: 'S', label: 'S', pos: [0, hy, 0] },
    ];
    const edges: [string, string][] = [
      ['A', 'B'], ['B', 'C'], ['C', 'A'],
      ['A', 'S'], ['B', 'S'], ['C', 'S'],
    ];
    const faces: SolidFace[] = [
      { vertices: ['A', 'B', 'C'] },
      { vertices: ['A', 'B', 'S'] },
      { vertices: ['B', 'C', 'S'] },
      { vertices: ['C', 'A', 'S'] },
    ];
    const rIn = hTri / 3;
    const rOut = (2 * hTri) / 3;
    const hb = Math.hypot(rIn, H);
    const k = Math.hypot(rOut, H);
    const Pp = (a * a * Math.sqrt(3)) / 4;

    return {
      kind,
      title: 'Ostrosłup prawidłowy trójkątny',
      subtitle: 'Podstawą jest trójkąt równoboczny; O dzieli wysokość podstawy CM w stosunku 2 : 1',
      vertices,
      edges,
      faces,
      diagonals: [
        { id: 'H', label: 'Wysokość ostrosłupa (SO)', formulaLatex: 'H', from: 'O', to: 'S', color: '#16a34a', dashed: true },
        { id: 'hp', label: 'Wysokość podstawy (CM)', formulaLatex: 'h_p = \\frac{a\\sqrt{3}}{2}', from: 'C', to: 'M', color: '#0284c7', dashed: true },
        { id: 'hb', label: 'Wysokość ściany bocznej (SM)', formulaLatex: 'h_b = \\sqrt{H^2 + (\\tfrac{1}{3}h_p)^2}', from: 'M', to: 'S', color: '#d97706' },
      ],
      angles: [
        {
          id: 'alpha-edge',
          label: 'Kąt α krawędzi bocznej z podstawą',
          description: 'Trójkąt prostokątny SOC, gdzie |OC| = ⅔ h_p = a√3/3.',
          formulaLatex: '\\operatorname{tg}\\alpha = \\frac{H}{\\frac{a\\sqrt{3}}{3}}',
          p1: 'S',
          vertex: 'C',
          p2: 'O',
          rightAngleAt: 'O',
          symbolLatex: '\\alpha',
          color: '#e11d48',
        },
        {
          id: 'beta-face',
          label: 'Kąt β ściany bocznej z podstawą',
          description: 'Trójkąt prostokątny SOM, gdzie |OM| = ⅓ h_p = a√3/6.',
          formulaLatex: '\\operatorname{tg}\\beta = \\frac{H}{\\frac{a\\sqrt{3}}{6}}',
          p1: 'S',
          vertex: 'M',
          p2: 'O',
          rightAngleAt: 'O',
          symbolLatex: '\\beta',
          color: '#d97706',
        },
      ],
      formulas: [
        { label: 'Objętość', latex: 'V = \\frac{1}{3} P_p H', valueLatex: `\\approx ${fmt((Pp * H) / 3)}` },
        { label: 'Promień okręgu opisanego (OC)', latex: 'R = \\frac{a\\sqrt{3}}{3}', valueLatex: `\\approx ${fmt(rOut)}` },
        { label: 'Promień okręgu wpisanego (OM)', latex: 'r = \\frac{a\\sqrt{3}}{6}', valueLatex: `\\approx ${fmt(rIn)}` },
        { label: 'Krawędź boczna', latex: 'k = \\sqrt{H^2 + R^2}', valueLatex: `\\approx ${fmt(k)}` },
        { label: 'Wysokość ściany', latex: 'h_b = \\sqrt{H^2 + r^2}', valueLatex: `\\approx ${fmt(hb)}` },
      ],
    };
  }

  if (kind === 'cylinder') {
    const r = a;
    const hy = H / 2;
    const vertices: SolidVertex[] = [
      { id: 'O', label: 'O', pos: [0, -hy, 0] },
      { id: 'O1', label: "O'", pos: [0, hy, 0] },
      { id: 'A', label: 'A', pos: [-r, -hy, 0] },
      { id: 'B', label: 'B', pos: [r, -hy, 0] },
      { id: 'A1', label: "A'", pos: [-r, hy, 0] },
      { id: 'B1', label: "B'", pos: [r, hy, 0] },
    ];
    const edges: [string, string][] = [
      ['A', 'A1'],
      ['B', 'B1'],
    ];
    const dSec = Math.hypot(2 * r, H);

    return {
      kind,
      title: 'Walec (przekrój osiowy ABB\'A\')',
      subtitle: 'Promień podstawy r = a, średnica podstawy 2r, wysokość H',
      vertices,
      edges,
      faces: [{ vertices: ['A', 'B', 'B1', 'A1'] }],
      circles: [
        { center: [0, -hy, 0], radius: r },
        { center: [0, hy, 0], radius: r },
      ],
      diagonals: [
        { id: 'diam', label: 'Średnica podstawy (AB = 2r)', formulaLatex: '2r', from: 'A', to: 'B', color: '#0284c7', dashed: true },
        { id: 'axis', label: "Wysokość / oś walca (OO')", formulaLatex: 'H', from: 'O', to: 'O1', color: '#16a34a', dashed: true },
        { id: 'd-sec', label: "Przekątna przekroju osiowego (AB')", formulaLatex: 'd = \\sqrt{(2r)^2 + H^2}', from: 'A', to: 'B1', color: '#e11d48' },
      ],
      angles: [
        {
          id: 'alpha-sec',
          label: 'Kąt α przekątnej przekroju osiowego z podstawą',
          description: "Trójkąt prostokątny ABB' o przyprostokątnych 2r oraz H.",
          formulaLatex: '\\operatorname{tg}\\alpha = \\frac{H}{2r}',
          p1: 'B1',
          vertex: 'A',
          p2: 'B',
          rightAngleAt: 'B',
          symbolLatex: '\\alpha',
          color: '#e11d48',
        },
      ],
      formulas: [
        { label: 'Objętość', latex: 'V = \\pi r^2 H', valueLatex: `${fmt(r * r * H)}\\pi` },
        { label: 'Pole boczne', latex: 'P_b = 2\\pi r H', valueLatex: `${fmt(2 * r * H)}\\pi` },
        { label: 'Pole całkowite', latex: 'P_c = 2\\pi r(r + H)', valueLatex: `${fmt(2 * r * (r + H))}\\pi` },
        { label: 'Przekątna przekroju', latex: 'd = \\sqrt{4r^2+H^2}', valueLatex: `\\approx ${fmt(dSec)}` },
      ],
    };
  }

  // cone
  const r = a;
  const hy = H / 2;
  const vertices: SolidVertex[] = [
    { id: 'O', label: 'O', pos: [0, -hy, 0] },
    { id: 'A', label: 'A', pos: [-r, -hy, 0] },
    { id: 'B', label: 'B', pos: [r, -hy, 0] },
    { id: 'S', label: 'S', pos: [0, hy, 0] },
  ];
  const l = Math.hypot(r, H);
  return {
    kind: 'cone',
    title: 'Stożek (przekrój osiowy ABS)',
    subtitle: 'Promień podstawy r = a, wysokość H, tworząca l',
    vertices,
    edges: [
      ['A', 'S'],
      ['B', 'S'],
    ],
    faces: [{ vertices: ['A', 'B', 'S'] }],
    circles: [{ center: [0, -hy, 0], radius: r }],
    diagonals: [
      { id: 'r', label: 'Promień podstawy (OB = r)', formulaLatex: 'r', from: 'O', to: 'B', color: '#0284c7', dashed: true },
      { id: 'H', label: 'Wysokość stożka (OS = H)', formulaLatex: 'H', from: 'O', to: 'S', color: '#16a34a', dashed: true },
      { id: 'l', label: 'Tworząca stożka (BS = l)', formulaLatex: 'l = \\sqrt{r^2 + H^2}', from: 'B', to: 'S', color: '#e11d48' },
    ],
    angles: [
      {
        id: 'alpha-gen',
        label: 'Kąt α nachylenia tworzącej do podstawy',
        description: 'Trójkąt prostokątny SOB o przyprostokątnych r i H oraz przeciwprostokątnej l.',
        formulaLatex: '\\operatorname{tg}\\alpha = \\frac{H}{r}, \\quad \\cos\\alpha = \\frac{r}{l}',
        p1: 'S',
        vertex: 'B',
        p2: 'O',
        rightAngleAt: 'O',
        symbolLatex: '\\alpha',
        color: '#e11d48',
      },
      {
        id: 'beta-apex',
        label: 'Kąt rozwarcia stożka 2β (przy wierzchołku S)',
        description: 'Kąt ASB między dwiema przeciwległymi tworzącymi w przekroju osiowym.',
        formulaLatex: '\\sin\\beta = \\frac{r}{l}',
        p1: 'A',
        vertex: 'S',
        p2: 'B',
        symbolLatex: '2\\beta',
        color: '#7c3aed',
      },
    ],
    formulas: [
      { label: 'Tworząca', latex: 'l = \\sqrt{r^2 + H^2}', valueLatex: `\\approx ${fmt(l)}` },
      { label: 'Objętość', latex: 'V = \\frac{1}{3}\\pi r^2 H', valueLatex: `${fmt((r * r * H) / 3)}\\pi` },
      { label: 'Pole boczne', latex: 'P_b = \\pi r l', valueLatex: `\\approx ${fmt(r * l)}\\pi` },
      { label: 'Pole całkowite', latex: 'P_c = \\pi r(r + l)', valueLatex: `\\approx ${fmt(r * (r + l))}\\pi` },
    ],
  };
}
