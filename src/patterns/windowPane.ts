import { assertFinitePositive, rectPolygon } from '../lib/geometry';
import type { PatternDefinition } from './types';
import { numberValue } from './types';

export const windowPanePattern: PatternDefinition = {
  id: 'window-pane',
  name: 'Window-pane array',
  description: 'Splits paste into repeated rectangular windows, useful as a starter pattern for thermal pads.',
  controls: [
    { kind: 'number', key: 'overallWidth', label: 'Overall width', unit: 'mm', defaultValue: 4.2, min: 0.1, step: 0.1 },
    { kind: 'number', key: 'overallHeight', label: 'Overall height', unit: 'mm', defaultValue: 3.2, min: 0.1, step: 0.1 },
    { kind: 'number', key: 'columns', label: 'Columns', defaultValue: 2, min: 1, max: 12, step: 1 },
    { kind: 'number', key: 'rows', label: 'Rows', defaultValue: 2, min: 1, max: 12, step: 1 },
    { kind: 'number', key: 'gapX', label: 'Column gap', unit: 'mm', defaultValue: 0.35, min: 0, step: 0.05 },
    { kind: 'number', key: 'gapY', label: 'Row gap', unit: 'mm', defaultValue: 0.35, min: 0, step: 0.05 },
    { kind: 'number', key: 'pasteScale', label: 'Paste scale', unit: '%', defaultValue: 80, min: 1, max: 100, step: 1 },
  ],
  generate(values) {
    const overallWidth = numberValue(values, 'overallWidth');
    const overallHeight = numberValue(values, 'overallHeight');
    const columns = Math.round(numberValue(values, 'columns'));
    const rows = Math.round(numberValue(values, 'rows'));
    const gapX = numberValue(values, 'gapX');
    const gapY = numberValue(values, 'gapY');
    const pasteScale = numberValue(values, 'pasteScale') / 100;
    assertFinitePositive(overallWidth, 'Overall width');
    assertFinitePositive(overallHeight, 'Overall height');
    if (columns < 1 || rows < 1) throw new Error('Rows and columns must be at least 1.');
    const cellW = (overallWidth - gapX * (columns - 1)) / columns;
    const cellH = (overallHeight - gapY * (rows - 1)) / rows;
    assertFinitePositive(cellW, 'Calculated cell width');
    assertFinitePositive(cellH, 'Calculated cell height');
    const padW = cellW * pasteScale;
    const padH = cellH * pasteScale;
    const startX = -overallWidth / 2;
    const startY = -overallHeight / 2;
    const polygons = [];
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < columns; col += 1) {
        const cellX = startX + col * (cellW + gapX);
        const cellY = startY + row * (cellH + gapY);
        polygons.push(rectPolygon(cellX + (cellW - padW) / 2, cellY + (cellH - padH) / 2, padW, padH));
      }
    }
    return { polygons, notes: [`${rows * columns} stencil windows generated.`] };
  },
};
