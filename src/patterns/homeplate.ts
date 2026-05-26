import { assertFinitePositive, type Polygon } from '../lib/geometry';
import type { PatternDefinition } from './types';
import { numberValue, stringValue } from './types';

function homeplate(width: number, height: number, reductionPercent: number, orientation: 'left' | 'right'): Polygon {
  assertFinitePositive(width, 'Width');
  assertFinitePositive(height, 'Height');
  const reduction = Math.max(0, Math.min(reductionPercent, 90)) / 100;
  const neck = height * (1 - reduction);
  const x0 = -width / 2;
  const x1 = width / 2;
  const y0 = -height / 2;
  const y1 = height / 2;
  const n0 = -neck / 2;
  const n1 = neck / 2;
  if (orientation === 'right') {
    return [
      { x: x0, y: y0 },
      { x: x1, y: n0 },
      { x: x1, y: n1 },
      { x: x0, y: y1 },
    ];
  }
  return [
    { x: x0, y: n0 },
    { x: x1, y: y0 },
    { x: x1, y: y1 },
    { x: x0, y: n1 },
  ];
}

export const homeplatePattern: PatternDefinition = {
  id: 'homeplate-pad',
  name: 'Single homeplate aperture',
  description: 'A starter homeplate-style solder paste aperture with a tapered toe side.',
  controls: [
    { kind: 'number', key: 'width', label: 'Width', unit: 'mm', defaultValue: 1.4, min: 0.01, step: 0.05 },
    { kind: 'number', key: 'height', label: 'Height', unit: 'mm', defaultValue: 0.75, min: 0.01, step: 0.05 },
    { kind: 'number', key: 'reduction', label: 'Taper reduction', unit: '%', defaultValue: 35, min: 0, max: 90, step: 1 },
    { kind: 'select', key: 'orientation', label: 'Taper side', defaultValue: 'right', options: [
      { value: 'right', label: 'Right' },
      { value: 'left', label: 'Left' },
    ] },
  ],
  generate(values) {
    const width = numberValue(values, 'width');
    const height = numberValue(values, 'height');
    const reduction = numberValue(values, 'reduction');
    const orientation = stringValue(values, 'orientation') === 'left' ? 'left' : 'right';
    return { polygons: [homeplate(width, height, reduction, orientation)] };
  },
};
