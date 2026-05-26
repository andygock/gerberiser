import type { Polygon } from '../lib/geometry';

export type NumericControl = Readonly<{
  kind: 'number';
  key: string;
  label: string;
  unit?: string;
  defaultValue: number;
  min?: number;
  max?: number;
  step?: number;
}>;

export type SelectControl = Readonly<{
  kind: 'select';
  key: string;
  label: string;
  defaultValue: string;
  options: readonly { value: string; label: string }[];
}>;

export type PatternControl = NumericControl | SelectControl;
export type PatternValues = Record<string, number | string>;

export type PatternResult = Readonly<{
  polygons: readonly Polygon[];
  notes?: readonly string[];
}>;

export type PatternDefinition = Readonly<{
  id: string;
  name: string;
  description: string;
  controls: readonly PatternControl[];
  generate: (values: PatternValues) => PatternResult;
}>;

export function numberValue(values: PatternValues, key: string): number {
  const value = values[key];
  if (typeof value !== 'number' || !Number.isFinite(value)) throw new Error(`Invalid numeric value for ${key}.`);
  return value;
}

export function stringValue(values: PatternValues, key: string): string {
  const value = values[key];
  if (typeof value !== 'string') throw new Error(`Invalid text value for ${key}.`);
  return value;
}
