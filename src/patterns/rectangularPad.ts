import { assertFinitePositive, rectPolygon, roundedRectApproxPolygon } from '../lib/geometry';
import type { PatternDefinition } from './types';
import { numberValue, stringValue } from './types';

export const rectangularPadPattern: PatternDefinition = {
  id: 'rectangular-pad',
  name: 'Single rectangular aperture',
  description: 'A basic rectangular or rounded-rectangle stencil opening centred on the origin.',
  controls: [
    { kind: 'number', key: 'width', label: 'Width', unit: 'mm', defaultValue: 1.6, min: 0.01, step: 0.05 },
    { kind: 'number', key: 'height', label: 'Height', unit: 'mm', defaultValue: 1.0, min: 0.01, step: 0.05 },
    { kind: 'select', key: 'cornerMode', label: 'Corner mode', defaultValue: 'square', options: [
      { value: 'square', label: 'Square' },
      { value: 'rounded', label: 'Rounded approximation' },
    ] },
    { kind: 'number', key: 'cornerRadius', label: 'Corner radius', unit: 'mm', defaultValue: 0.08, min: 0, step: 0.01 },
  ],
  generate(values) {
    const width = numberValue(values, 'width');
    const height = numberValue(values, 'height');
    const cornerRadius = numberValue(values, 'cornerRadius');
    const cornerMode = stringValue(values, 'cornerMode');
    assertFinitePositive(width, 'Width');
    assertFinitePositive(height, 'Height');
    const x = -width / 2;
    const y = -height / 2;
    const polygons = [cornerMode === 'rounded' ? roundedRectApproxPolygon(x, y, width, height, cornerRadius) : rectPolygon(x, y, width, height)];
    return { polygons };
  },
};
