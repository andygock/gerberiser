import type { Polygon } from './geometry';
import { bounds } from './geometry';

const SCALE = 1_000_000;

function fmtCoord(valueMm: number): string {
  const scaled = Math.round(valueMm * SCALE);
  const sign = scaled < 0 ? '-' : '';
  return `${sign}${Math.abs(scaled).toString().padStart(9, '0')}`;
}

function move(point: { x: number; y: number }): string {
  return `X${fmtCoord(point.x)}Y${fmtCoord(point.y)}D02*`;
}

function draw(point: { x: number; y: number }): string {
  return `X${fmtCoord(point.x)}Y${fmtCoord(point.y)}D01*`;
}

export function gerberFile(patternName: string, polygons: readonly Polygon[]): string {
  const b = bounds(polygons);
  const now = new Date().toISOString();
  const lines: string[] = [
    'G04 Gerberiser generated RS-274X solder stencil aperture*',
    `G04 Pattern: ${patternName}*`,
    `G04 Created: ${now}*`,
    'G04 Units: millimetres, 4.6 absolute format*',
    '%FSLAX46Y46*%',
    '%MOMM*%',
    '%LPD*%',
    '%ADD10C,0.001*%',
    'D10*',
    'G36*',
  ];

  for (const poly of polygons) {
    if (poly.length < 3) continue;
    lines.push(move(poly[0]));
    for (let i = 1; i < poly.length; i += 1) lines.push(draw(poly[i]));
    lines.push(draw(poly[0]));
  }

  lines.push('G37*');
  lines.push(`G04 Extents mm: X ${b.minX.toFixed(4)} to ${b.maxX.toFixed(4)}, Y ${b.minY.toFixed(4)} to ${b.maxY.toFixed(4)}*`);
  lines.push('M02*');
  return `${lines.join('\n')}\n`;
}

export function downloadTextFile(filename: string, contents: string): void {
  const blob = new Blob([contents], { type: 'application/octet-stream' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
