import styles from './PreviewPane.module.css';
import type { PatternResult } from '../patterns/types';
import { bounds, toSvgPoints } from '../lib/geometry';

type GenerationResult = { ok: true; value: PatternResult } | { ok: false; error: string };

type Props = Readonly<{ result: GenerationResult; patternName: string }>;

function gridLines(min: number, max: number, step: number): number[] {
  const start = Math.ceil(min / step) * step;
  const values: number[] = [];
  for (let v = start; v <= max; v += step) values.push(Number(v.toFixed(6)));
  return values;
}

export function PreviewPane({ result, patternName }: Props) {
  if (!result.ok) {
    return <div className={styles.error}>{result.error}</div>;
  }
  const polygons = result.value.polygons;
  const b = bounds(polygons);
  const margin = Math.max(b.width, b.height, 1) * 0.2;
  const minX = b.minX - margin;
  const minY = b.minY - margin;
  const width = Math.max(b.width + margin * 2, 1);
  const height = Math.max(b.height + margin * 2, 1);
  const xLines = gridLines(minX, minX + width, 1);
  const yLines = gridLines(minY, minY + height, 1);

  return (
    <div className={styles.wrap}>
      <div className={styles.toolbar}>
        <strong>{patternName}</strong>
        <span>SVG live preview, units in mm</span>
        <span>{polygons.length} region{polygons.length === 1 ? '' : 's'}</span>
      </div>
      <div className={styles.canvas}>
        <svg className={styles.svg} viewBox={`${minX} ${minY} ${width} ${height}`} role="img" aria-label={`${patternName} preview`}>
          <g>
            {xLines.map((x) => <line className={styles.grid} key={`x-${x}`} x1={x} y1={minY} x2={x} y2={minY + height} />)}
            {yLines.map((y) => <line className={styles.grid} key={`y-${y}`} x1={minX} y1={y} x2={minX + width} y2={y} />)}
            <line className={styles.axis} x1={0} y1={minY} x2={0} y2={minY + height} />
            <line className={styles.axis} x1={minX} y1={0} x2={minX + width} y2={0} />
          </g>
          <g>
            {polygons.map((poly, index) => <polygon className={styles.poly} key={index} points={toSvgPoints(poly)} />)}
          </g>
        </svg>
      </div>
    </div>
  );
}
