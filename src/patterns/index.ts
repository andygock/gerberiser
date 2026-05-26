import type { PatternDefinition, PatternValues } from './types';
import { rectangularPadPattern } from './rectangularPad';
import { windowPanePattern } from './windowPane';
import { circularArrayPattern } from './circularArray';
import { homeplatePattern } from './homeplate';

export const patterns: readonly PatternDefinition[] = [rectangularPadPattern, homeplatePattern, windowPanePattern, circularArrayPattern];

export function defaultValuesFor(pattern: PatternDefinition): PatternValues {
  return Object.fromEntries(pattern.controls.map((control) => [control.key, control.defaultValue]));
}
