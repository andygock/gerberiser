export type Point = Readonly<{ x: number; y: number }>;
export type Polygon = readonly Point[];

export function assertFinitePositive(value: number, name: string): void {
  if (!Number.isFinite(value) || value <= 0) throw new Error(`${name} must be a finite positive number.`);
}

export function rectPolygon(x: number, y: number, width: number, height: number): Polygon {
  assertFinitePositive(width, 'width');
  assertFinitePositive(height, 'height');
  return [
    { x, y },
    { x: x + width, y },
    { x: x + width, y: y + height },
    { x, y: y + height },
  ];
}

export function circlePolygon(cx: number, cy: number, diameter: number, segments = 96): Polygon {
  assertFinitePositive(diameter, 'diameter');
  const radius = diameter / 2;
  return Array.from({ length: segments }, (_, index) => {
    const angle = (Math.PI * 2 * index) / segments;
    return { x: cx + Math.cos(angle) * radius, y: cy + Math.sin(angle) * radius };
  });
}

export function roundedRectApproxPolygon(x: number, y: number, width: number, height: number, radius: number, segmentsPerCorner = 12): Polygon {
  assertFinitePositive(width, 'width');
  assertFinitePositive(height, 'height');
  const r = Math.max(0, Math.min(radius, width / 2, height / 2));
  if (r === 0) return rectPolygon(x, y, width, height);
  const corners = [
    { cx: x + width - r, cy: y + r, start: -Math.PI / 2 },
    { cx: x + width - r, cy: y + height - r, start: 0 },
    { cx: x + r, cy: y + height - r, start: Math.PI / 2 },
    { cx: x + r, cy: y + r, start: Math.PI },
  ];
  return corners.flatMap((corner) =>
    Array.from({ length: segmentsPerCorner + 1 }, (_, i) => {
      const a = corner.start + (i / segmentsPerCorner) * (Math.PI / 2);
      return { x: corner.cx + Math.cos(a) * r, y: corner.cy + Math.sin(a) * r };
    }),
  );
}

export function bounds(polygons: readonly Polygon[]): { minX: number; minY: number; maxX: number; maxY: number; width: number; height: number } {
  const points = polygons.flat();
  if (points.length === 0) return { minX: -1, minY: -1, maxX: 1, maxY: 1, width: 2, height: 2 };
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  return { minX, minY, maxX, maxY, width: maxX - minX, height: maxY - minY };
}

export function polygonArea(poly: Polygon): number {
  if (poly.length < 3) return 0;
  const signed = poly.reduce((acc, point, index) => {
    const next = poly[(index + 1) % poly.length];
    return acc + point.x * next.y - next.x * point.y;
  }, 0);
  return Math.abs(signed) / 2;
}

export function polygonPerimeter(poly: Polygon): number {
  if (poly.length < 2) return 0;
  return poly.reduce((acc, point, index) => {
    const next = poly[(index + 1) % poly.length];
    return acc + Math.hypot(next.x - point.x, next.y - point.y);
  }, 0);
}

export function totalArea(polygons: readonly Polygon[]): number {
  return polygons.reduce((acc, p) => acc + polygonArea(p), 0);
}

export function totalBoundaryLength(polygons: readonly Polygon[]): number {
  return polygons.reduce((acc, p) => acc + polygonPerimeter(p), 0);
}

export function toSvgPoints(poly: Polygon): string {
  return poly.map((p) => `${p.x.toFixed(4)},${p.y.toFixed(4)}`).join(' ');
}
