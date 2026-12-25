import type { ChartState } from '@/types';
import type { AxisLabelLine, ChartGeometry, ChartModel, Point, TextAnchor } from '@/lib/geometry';
import { clamp, formatNumber } from '@/lib/utils';
import { polygonPath, polarToPoint, round2, wedgePath } from '@/lib/geometry';

export type AreaShape = {
  d: string;
  color: string;
  fillOpacity: number;
  strokeWidth: number;
};

export type WedgeShape = {
  d: string;
  color: string;
  fillOpacity: number;
  strokeWidth: number;
  itemIndex: number;
  attrIndex: number;
  tip: Point;
};

export type MarkerShape = {
  x: number;
  y: number;
  color: string;
  itemIndex: number;
  attrIndex: number;
  valueLabel?: { x: number; y: number; anchor: TextAnchor; text: string };
};

export type ShapeSet = {
  ringPaths: string[];
  ringCircles: number[];
  spokes: { x1: number; y1: number; x2: number; y2: number }[];
  ticks: { x: number; y: number; anchor: TextAnchor; text: string }[];
  labels: AxisLabelLine[];
  areas: AreaShape[];
  wedges: WedgeShape[];
  markers: MarkerShape[];
};

export type ShapeOptions = {
  compact?: boolean;
  showValueLabels?: boolean;
};

export function buildShapes(state: ChartState, model: ChartModel, geometry: ChartGeometry, options: ShapeOptions = {}): ShapeSet {
  const { compact = false, showValueLabels = state.settings.valueLabels } = options;
  const attributeCount = state.attributes.length;
  const ringPaths: string[] = [];
  const ringCircles: number[] = [];
  const ticks: ShapeSet['ticks'] = [];
  const areas: AreaShape[] = [];
  const wedges: WedgeShape[] = [];
  const markers: MarkerShape[] = [];

  for (const ring of model.ticks) {
    if (state.design.circularGrid) {
      ringCircles.push(round2(geometry.radius * ring.ratio));
    } else {
      const points = state.attributes.map((_, axisIndex) => geometry.point(axisIndex, ring.ratio));
      ringPaths.push(polygonPath(points));
    }
    if (!compact && state.settings.axisLabels) {
      const tickPoint = geometry.point(0, ring.ratio);
      ticks.push({
        x: round2(tickPoint.x + geometry.tickDx),
        y: round2(tickPoint.y + geometry.tickDy),
        anchor: geometry.tickAnchor,
        text: ring.label,
      });
    }
  }

  const spokes = state.attributes.map((_, axisIndex) => {
    const outer = geometry.point(axisIndex, 1);
    return {
      x1: round2(geometry.cx),
      y1: round2(geometry.cy),
      x2: round2(outer.x),
      y2: round2(outer.y),
    };
  });

  if (model.polar) {
    const sectorAngle = (Math.PI * 2) / attributeCount;
    const usable = sectorAngle * 0.86;
    const seriesCount = Math.max(1, model.series.length);
    const sliceAngle = usable / seriesCount;
    const gap = Math.min(0.014, sliceAngle * 0.12);
    const fillOpacity = clamp(state.design.opacity + 0.42, 0.28, 0.9);
    const strokeWidth = clamp(state.design.strokeWidth * 0.55, 1, 2.5);

    state.attributes.forEach((_, attrIndex) => {
      const center = geometry.angles[attrIndex];
      const start = center - usable / 2;
      model.series.forEach((series, itemIndex) => {
        const radius = series.ratios[attrIndex] * geometry.radius;
        if (radius <= 0.5) return;
        const a0 = start + itemIndex * sliceAngle + gap;
        const a1 = start + (itemIndex + 1) * sliceAngle - gap;
        const tip = polarToPoint(geometry.cx, geometry.cy, radius * 0.66, (a0 + a1) / 2);
        wedges.push({
          d: wedgePath(geometry.cx, geometry.cy, radius, a0, a1),
          color: series.item.color,
          fillOpacity,
          strokeWidth,
          itemIndex,
          attrIndex,
          tip: { x: round2(tip.x), y: round2(tip.y) },
        });
      });
    });
  } else {
    model.series.forEach((series, itemIndex) => {
      const points = state.attributes.map((_, axisIndex) => geometry.point(axisIndex, series.ratios[axisIndex]));
      areas.push({
        d: polygonPath(points),
        color: series.item.color,
        fillOpacity: state.design.opacity,
        strokeWidth: state.design.strokeWidth,
      });
      // Markers are always emitted so tooltips work even when the dots are hidden.
      points.forEach((point, axisIndex) => {
        const marker: MarkerShape = {
          x: round2(point.x),
          y: round2(point.y),
          color: series.item.color,
          itemIndex,
          attrIndex: axisIndex,
        };
        if (showValueLabels && !compact) {
          const dx = point.x - geometry.cx;
          const dy = point.y - geometry.cy;
          const length = Math.hypot(dx, dy) || 1;
          // Stagger each series further from its point so neighbouring labels stay readable.
          const distance = 11 + (itemIndex % 4) * 7;
          const lx = point.x + (dx / length) * distance;
          const ly = point.y + (dy / length) * distance;
          marker.valueLabel = {
            x: round2(lx),
            y: round2(ly + 3.5),
            anchor: dx > 4 ? 'start' : dx < -4 ? 'end' : 'middle',
            text: formatNumber(series.raw[axisIndex] ?? 0, 1),
          };
        }
        markers.push(marker);
      });
    });
  }

  return { ringPaths, ringCircles, spokes, ticks, labels: geometry.labels, areas, wedges, markers };
}
