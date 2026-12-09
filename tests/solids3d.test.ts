import { describe, expect, it } from 'vitest';
import { buildSolid, computeAngleDeg, SOLID_LIST } from '../src/math/solids3d';

describe('Eksplorator brył 3D – geometria przekątnych i kątów', () => {
  it('buduje wszystkie 8 brył z poprawnymi referencjami wierzchołków dla przekątnych i kątów', () => {
    expect(SOLID_LIST).toHaveLength(8);
    for (const item of SOLID_LIST) {
      const solid = buildSolid(item.kind, { a: 6, b: 8, H: 10 });
      const ids = new Set(solid.vertices.map((v) => v.id));

      expect(solid.diagonals.length).toBeGreaterThan(0);
      expect(solid.angles.length).toBeGreaterThan(0);
      expect(solid.formulas.length).toBeGreaterThan(0);

      for (const [u, w] of solid.edges) {
        expect(ids.has(u)).toBe(true);
        expect(ids.has(w)).toBe(true);
      }
      for (const f of solid.faces) {
        for (const vid of f.vertices) expect(ids.has(vid)).toBe(true);
      }
      for (const d of solid.diagonals) {
        expect(ids.has(d.from)).toBe(true);
        expect(ids.has(d.to)).toBe(true);
      }
      for (const ang of solid.angles) {
        expect(ids.has(ang.p1)).toBe(true);
        expect(ids.has(ang.vertex)).toBe(true);
        expect(ids.has(ang.p2)).toBe(true);
        if (ang.rightAngleAt) {
          expect(ids.has(ang.rightAngleAt)).toBe(true);
          // sprawdzamy, czy kąt prosty w trójkącie pomocniczym faktycznie ma ~90°
          const others = [ang.p1, ang.vertex, ang.p2].filter((x) => x !== ang.rightAngleAt);
          const vMap = new Map(solid.vertices.map((v) => [v.id, v.pos]));
          const deg90 = computeAngleDeg(
            vMap.get(others[0])!,
            vMap.get(ang.rightAngleAt)!,
            vMap.get(others[1])!,
          );
          expect(deg90).toBeCloseTo(90, 5);
        }
      }
    }
  });

  it('oblicza dokładny kąt 45° między przekątną ściany sześcianu a krawędzią podstawy', () => {
    const cube = buildSolid('cube', { a: 5, b: 5, H: 5 });
    const vMap = new Map(cube.vertices.map((v) => [v.id, v.pos]));
    const faceAngle = cube.angles.find((a) => a.id === 'beta-face-base')!;
    const deg = computeAngleDeg(
      vMap.get(faceAngle.p1)!,
      vMap.get(faceAngle.vertex)!,
      vMap.get(faceAngle.p2)!,
    );
    expect(deg).toBeCloseTo(45, 6);
  });
});
