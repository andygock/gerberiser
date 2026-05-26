import styles from './ControlPane.module.css';
import type { PatternDefinition, PatternResult, PatternValues } from '../patterns/types';
import { totalArea, totalBoundaryLength, bounds } from '../lib/geometry';

type GenerationResult = { ok: true; value: PatternResult } | { ok: false; error: string };

type Props = Readonly<{
  patterns: readonly PatternDefinition[];
  activePattern: PatternDefinition;
  values: PatternValues;
  result: GenerationResult;
  onPatternChange: (id: string) => void;
  onValueChange: (key: string, value: number | string) => void;
}>;

function formatNumber(value: number, decimals = 3): string {
  return Number.isFinite(value) ? value.toFixed(decimals) : 'n/a';
}

export function ControlPane({ patterns, activePattern, values, result, onPatternChange, onValueChange }: Props) {
  const polygons = result.ok ? result.value.polygons : [];
  const b = bounds(polygons);
  return (
    <div className={styles.wrap}>
      <section className={styles.section}>
        <h2>Pattern</h2>
        <div className={styles.body}>
          <div className={styles.row}>
            <label htmlFor="pattern">Type</label>
            <select id="pattern" value={activePattern.id} onChange={(event) => onPatternChange(event.target.value)}>
              {patterns.map((pattern) => <option key={pattern.id} value={pattern.id}>{pattern.name}</option>)}
            </select>
          </div>
          <p className={styles.description}>{activePattern.description}</p>
        </div>
      </section>

      <section className={styles.section}>
        <h2>Parameters</h2>
        <div className={styles.body}>
          {activePattern.controls.map((control) => (
            <div className={styles.row} key={control.key}>
              <label htmlFor={control.key}>{control.label}</label>
              {control.kind === 'number' ? (
                <input
                  id={control.key}
                  type="number"
                  min={control.min}
                  max={control.max}
                  step={control.step ?? 0.01}
                  value={String(values[control.key] ?? control.defaultValue)}
                  onChange={(event) => onValueChange(control.key, Number(event.target.value))}
                />
              ) : (
                <select
                  id={control.key}
                  value={String(values[control.key] ?? control.defaultValue)}
                  onChange={(event) => onValueChange(control.key, event.target.value)}
                >
                  {control.options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
              )}
              {control.kind === 'number' && <span className={styles.unit}>{control.unit ?? ''}</span>}
            </div>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h2>Statistics</h2>
        <div className={styles.body}>
          {result.ok ? (
            <dl className={styles.statGrid}>
              <dt>Apertures</dt><dd>{polygons.length}</dd>
              <dt>Total open area</dt><dd>{formatNumber(totalArea(polygons))} mm²</dd>
              <dt>Total boundary length</dt><dd>{formatNumber(totalBoundaryLength(polygons))} mm</dd>
              <dt>Extents X</dt><dd>{formatNumber(b.width)} mm</dd>
              <dt>Extents Y</dt><dd>{formatNumber(b.height)} mm</dd>
              <dt>Min / max X</dt><dd>{formatNumber(b.minX)} / {formatNumber(b.maxX)} mm</dd>
              <dt>Min / max Y</dt><dd>{formatNumber(b.minY)} / {formatNumber(b.maxY)} mm</dd>
            </dl>
          ) : <div className={styles.error}>{result.error}</div>}
          {result.ok && result.value.notes?.map((note) => <div className={styles.note} key={note}>{note}</div>)}
        </div>
      </section>
    </div>
  );
}
