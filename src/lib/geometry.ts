import type { ChartState, Item } from '@/types';
import { clamp, formatNumber, toFinite } from '@/lib/utils';

export type Point = { x: number; y: number };
export type TextAnchor = 'start' | 'middle' | 'end';

export type AxisLabelLine = {
  text: string;
  x: number;
  y: number;
  anchor: TextAnchor;
  axisIndex: number;
};

export type ChartGeometry = {
  width: number;
  height: number;
  cx: number;
  cy: number;
  radius: number;
  angles: number[];
  point: (axisIndex: number, ratio: number) => Point;
  polarPoint: (angle: number, ratio: number) => Point;
  labels: AxisLabelLine[];
  labelFontSize: number;
  tickAnchor: TextAnchor;
  tickDx: number;
  tickDy: number;
};

export type SeriesModel = {
  item: Item;
  raw: number[];
  ratios: number[];
};

export type ChartModel = {
  normalized: boolean;
  polar: boolean;
  visibleItems: Item[];
  series: SeriesModel[];
  ticks: { ratio: number; label: string }[];
  axisMax: number[];
};

const TAU = Math.PI * 2;

export function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

export function degToRad(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

export function polarToPoint(cx: number, cy: number, radius: number, angle: number): Point {
  return { x: cx + radius * Math.sin(angle), y: cy - radius * Math.cos(angle) };
}

export function polygonPath(points: Point[]): string {
  if (points.length === 0) return '';
  const body = points.map((point, index) => `${index === 0 ? 'M' : 'L'} ${round2(point.x)} ${round2(point.y)}`).join(' ');
  return `${body} Z`;
}

export function wedgePath(cx: number, cy: number, radius: number, angleStart: number, angleEnd: number): string {
  if (radius <= 0.25) return '';
  const start = polarToPoint(cx, cy, radius, angleStart);
  const end = polarToPoint(cx, cy, radius, angleEnd);
  const largeArc = angleEnd - angleStart > Math.PI ? 1 : 0;
  return [
    `M ${round2(cx)} ${round2(cy)}`,
    `L ${round2(start.x)} ${round2(start.y)}`,
    `A ${round2(radius)} ${round2(radius)} 0 ${largeArc} 1 ${round2(end.x)} ${round2(end.y)}`,
    'Z',
  ].join(' ');
}

/** Wraps an axis label to at most two lines so labels stay compact and collision-free. */
export function wrapLabel(name: string, maxChars = 14): string[] {
  const words = name.replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  if (words.length === 0) return ['—'];
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (!current || candidate.length <= maxChars) current = candidate;
    else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  let result = lines;
  if (result.length > 2) result = [result[0], result.slice(1).join(' ')];
  return result.map((line) => (line.length > maxChars + 4 ? `${line.slice(0, maxChars + 3)}…` : line));
}

export function buildChartModel(state: ChartState): ChartModel {
  const attributes = state.attributes;
  const visibleItems = state.items.filter((item) => !state.hiddenItems.includes(item.id));
  const normalized = state.chartType === 'Normalized Radar';
  const polar = state.chartType === 'Polar Area';
  const maxValue = Math.max(1, toFinite(state.settings.maxValue, 100));

  const raw = visibleItems.map((item) => attributes.map((attribute) => Math.max(0, toFinite(item.values[attribute.id], 0))));
  const axisMax = attributes.map((_, attributeIndex) => raw.reduce((peak, row) => Math.max(peak, row[attributeIndex] ?? 0), 0));

  const series: SeriesModel[] = visibleItems.map((item, itemIndex) => ({
    item,
    raw: raw[itemIndex],
    ratios: attributes.map((_, attributeIndex) => {
      const value = raw[itemIndex][attributeIndex] ?? 0;
      const denominator = normalized ? axisMax[attributeIndex] : maxValue;
      return denominator > 0 ? clamp(value / denominator, 0, 1) : 0;
    }),
  }));

  const ringCount = Math.round(clamp(toFinite(state.settings.rings, 5), 2, 10));
  const step = maxValue / ringCount;
  const tickDigits = step >= 10 ? 0 : step >= 1 ? 1 : 2;
  const ticks = Array.from({ length: ringCount }, (_, index) => {
    const ratio = (index + 1) / ringCount;
    return {
      ratio,
      label: normalized ? `${Math.round(ratio * 100)}%` : formatNumber(ratio * maxValue, tickDigits),
    };
  });

  return { normalized, polar, visibleItems, series, ticks, axisMax };
}

export type GeometryOptions = {
  compact?: boolean;
  /** Shifts the drawing area down (used for export headers). */
  offsetY?: number;
};

export function computeGeometry(state: ChartState, width: number, height: number, options: GeometryOptions = {}): ChartGeometry | null {
  const attributeCount = state.attributes.length;
  if (attributeCount < 2) return null;
  const safeWidth = Math.max(120, width);
  const safeHeight = Math.max(120, height);
  const { compact = false, offsetY = 0 } = options;

  const fontSize = compact ? 10.5 : 13;
  const lineHeight = compact ? 12.5 : 16.5;
  const labelPad = compact ? 8 : 18;
  const maxChars = compact ? 11 : safeWidth < 460 ? 10 : 14;
  const charWidth = fontSize * 0.57;

  const wrapped = state.attributes.map((attribute) => wrapLabel(attribute.name, maxChars));
  const longestLine = wrapped.reduce((max, lines) => Math.max(max, ...lines.map((line) => line.length)), 1);
  const sidePad = clamp(longestLine * charWidth + labelPad + (compact ? 8 : 22), compact ? 18 : 66, safeWidth * (compact ? 0.28 : 0.33));
  const verticalPad = labelPad + lineHeight * 2 + (compact ? 6 : 12);

  const usableHeight = safeHeight - verticalPad * 2;
  const radius = Math.max(18, Math.min((safeWidth - sidePad * 2) / 2, usableHeight / 2));
  const cx = safeWidth / 2;
  const cy = safeHeight / 2 + offsetY;

  const startRad = degToRad(state.settings.startAngle);
  const step = TAU / attributeCount;
  const angles = Array.from({ length: attributeCount }, (_, index) => startRad + index * step);

  const polarPoint = (angle: number, ratio: number): Point => polarToPoint(cx, cy, radius * clamp(ratio, 0, 1), angle);
  const point = (axisIndex: number, ratio: number): Point => polarPoint(angles[axisIndex] ?? startRad, ratio);

  const labels: AxisLabelLine[] = [];
  angles.forEach((angle, axisIndex) => {
    const directionX = Math.sin(angle);
    const directionY = -Math.cos(angle);
    const labelRadius = radius + labelPad;
    const lx = cx + labelRadius * directionX;
    const ly = cy + labelRadius * directionY;
    const anchor: TextAnchor = directionX > 0.32 ? 'start' : directionX < -0.32 ? 'end' : 'middle';
    const lines = wrapped[axisIndex];
    const lineCount = lines.length;
    let firstBaseline: number;
    if (anchor === 'middle') {
      firstBaseline = directionY < 0 ? ly - 6 - (lineCount - 1) * lineHeight : ly + fontSize + 2;
    } else {
      firstBaseline = ly - ((lineCount - 1) * lineHeight) / 2 + fontSize * 0.35;
    }
    const x = lx + (anchor === 'start' ? 2 : anchor === 'end' ? -2 : 0);
    lines.forEach((text, lineIndex) => {
      labels.push({ text, x, y: firstBaseline + lineIndex * lineHeight, anchor, axisIndex });
    });
  });

  // Tick labels sit beside the first spoke on its upper/right side, so they never
  // collide with the axis label at the outer end of the spoke.
  const firstAngle = angles[0];
  const perpendicular = { x: Math.cos(firstAngle), y: Math.sin(firstAngle) };
  const side = perpendicular.y > 0.2 ? { x: -perpendicular.x, y: -perpendicular.y } : perpendicular;
  const tickAnchor: TextAnchor = side.x > 0.25 ? 'start' : side.x < -0.25 ? 'end' : 'middle';
  const tickDistance = compact ? 6 : 8;
  const tickDx = round2(side.x * tickDistance);
  const tickDy = round2(side.y * tickDistance + (tickAnchor === 'middle' ? 3.5 : 0));

  return {
    width: safeWidth,
    height: safeHeight,
    cx,
    cy,
    radius,
    angles,
    point,
    polarPoint,
    labels,
    labelFontSize: fontSize,
    tickAnchor,
    tickDx,
    tickDy,
  };
}
