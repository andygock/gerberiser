import { assertFinitePositive, circlePolygon } from '../lib/geometry';
import type { PatternDefinition } from './types';
import { numberValue } from './types';

export const circularArrayPattern: PatternDefinition = {
  id: 'circular-array',
  name: 'Circular aperture array',
  description: 'Generates a grid of circular stencil openings with polygonal approximation for RS-274X region output.',
  controls: [
    { kind: 'number', key: 'diameter', label: 'Diameter', unit: 'mm', defaultValue: 0.35, min: 0.01, step: 0.01 },
    { kind: 'number', key: 'columns', label: 'Columns', defaultValue: 4, min: 1, max: 20, step: 1 },
    { kind: 'number', key: 'rows', label: 'Rows', defaultValue: 3, min: 1, max: 20, step: 1 },
    { kind: 'number', key: 'pitchX', label: 'Pitch X', unit: 'mm', defaultValue: 0.8, min: 0.01, step: 0.05 },
    { kind: 'number', key: 'pitchY', label: 'Pitch Y', unit: 'mm', defaultValue: 0.8, min: 0.01, step: 0.05 },
  ],
  generate(values) {
    const diameter = numberValue(values, 'diameter');
    const columns = Math.round(numberValue(values, 'columns'));
    const rows = Math.round(numberValue(values, 'rows'));
    const pitchX = numberValue(values, 'pitchX');
    const pitchY = numberValue(values, 'pitchY');
    assertFinitePositive(diameter, 'Diameter');
    assertFinitePositive(pitchX, 'Pitch X');
    assertFinitePositive(pitchY, 'Pitch Y');
    const polygons = [];
    const originX = -((columns - 1) * pitchX) / 2;
    const originY = -((rows - 1) * pitchY) / 2;
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < columns; col += 1) polygons.push(circlePolygon(originX + col * pitchX, originY + row * pitchY, diameter));
    }
    return { polygons, notes: [`${rows * columns} circular apertures generated.`] };
  },
};
