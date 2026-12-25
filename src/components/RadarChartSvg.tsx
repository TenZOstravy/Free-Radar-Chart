import { useMemo } from 'react';
import type { ChartState, HoverInfo } from '@/types';
import type { ChartModel } from '@/lib/geometry';
import { computeGeometry, polygonPath, round2 } from '@/lib/geometry';
import { buildShapes } from '@/lib/shapes';
import { formatNumber } from '@/lib/utils';

type Props = {
  state: ChartState;
  model: ChartModel;
  width: number;
  height: number;
  compact?: boolean;
  hover?: HoverInfo | null;
  onHover?: (hover: HoverInfo | null) => void;
};

export function RadarChartSvg({ state, model, width, height, compact = false, hover = null, onHover }: Props) {
  const geometry = useMemo(() => computeGeometry(state, width, height, { compact }), [state, width, height, compact]);
  const shapes = useMemo(() => (geometry ? buildShapes(state, model, geometry, { compact }) : null), [state, model, geometry, compact]);

  if (!geometry || !shapes) return null;

  const chartTitle = state.settings.title.trim() || 'Radar chart';
  const ariaLabel = `${chartTitle}. ${state.chartType} chart comparing ${model.visibleItems
    .map((item) => item.name)
    .join(', ')} across ${state.attributes.map((attribute) => attribute.name).join(', ')}.`;
  const canHover = state.settings.tooltips && Boolean(onHover);
  const hoveredAxis = hover?.attrIndex ?? -1;
  const hoveredItemId = hover?.itemId ?? null;
  const outerPath = polygonPath(state.attributes.map((_, axisIndex) => geometry.point(axisIndex, 1)));

  const pointLabel = (seriesIndex: number, attrIndex: number): string => {
    const series = model.series[seriesIndex];
    const attribute = state.attributes[attrIndex];
    if (!series || !attribute) return chartTitle;
    const value = series.raw[attrIndex] ?? 0;
    const percent = model.normalized ? ` (${Math.round(series.ratios[attrIndex] * 100)}% of axis peak)` : '';
    return `${series.item.name}, ${attribute.name}: ${formatNumber(value, 1)}${percent}`;
  };

  const enter = (attrIndex: number, itemIndex: number, x: number, y: number) => {
    if (!canHover) return;
    const series = model.series[itemIndex];
    if (!series) return;
    onHover?.({ attrIndex, itemId: series.item.id, x, y });
  };
  const leave = () => {
    if (canHover) onHover?.(null);
  };

  const interaction = (attrIndex: number, itemIndex: number, x: number, y: number) =>
    canHover
      ? {
          tabIndex: 0,
          role: 'img' as const,
          'aria-label': pointLabel(itemIndex, attrIndex),
          onMouseEnter: () => enter(attrIndex, itemIndex, x, y),
          onMouseLeave: leave,
          onFocus: () => enter(attrIndex, itemIndex, x, y),
          onBlur: leave,
        }
      : {};

  return (
    <svg
      className="radar-svg"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={ariaLabel}
    >
      <title>{ariaLabel}</title>

      <g className="radar-grid" aria-hidden="true">
        {shapes.ringPaths.map((d, index) => (
          <path key={`ring-${index}`} d={d} className="radar-grid-line" />
        ))}
        {shapes.ringCircles.map((radius, index) => (
          <circle key={`ring-circle-${index}`} cx={round2(geometry.cx)} cy={round2(geometry.cy)} r={radius} className="radar-grid-line" />
        ))}
        {state.design.circularGrid ? (
          <circle cx={round2(geometry.cx)} cy={round2(geometry.cy)} r={round2(geometry.radius)} className="radar-grid-outer" />
        ) : (
          <path d={outerPath} className="radar-grid-outer" />
        )}
        {shapes.spokes.map((spoke, index) => (
          <line
            key={`spoke-${index}`}
            x1={spoke.x1}
            y1={spoke.y1}
            x2={spoke.x2}
            y2={spoke.y2}
            className={index === hoveredAxis ? 'radar-spoke active' : 'radar-spoke'}
          />
        ))}
      </g>

      <g className="radar-axis-labels" aria-hidden="true">
        {shapes.labels.map((label, index) => (
          <text
            key={`label-${index}`}
            x={round2(label.x)}
            y={round2(label.y)}
            textAnchor={label.anchor}
            className={label.axisIndex === hoveredAxis ? 'radar-axis-label active' : 'radar-axis-label'}
            style={{ fontSize: `${geometry.labelFontSize}px` }}
          >
            {label.text}
          </text>
        ))}
      </g>

      <g className="radar-data">
        {shapes.areas.map((area, index) => (
          <path
            key={`area-${index}`}
            d={area.d}
            fill={area.color}
            fillOpacity={round2(area.fillOpacity)}
            stroke={area.color}
            strokeWidth={round2(area.strokeWidth)}
            className="radar-area"
          />
        ))}
        {shapes.wedges.map((wedge, index) => {
          const active = hoveredItemId === model.series[wedge.itemIndex]?.item.id && hoveredAxis === wedge.attrIndex;
          return (
            <path
              key={`wedge-${index}`}
              d={wedge.d}
              fill={wedge.color}
              fillOpacity={round2(wedge.fillOpacity)}
              stroke={wedge.color}
              strokeWidth={round2(wedge.strokeWidth)}
              className={active ? 'radar-wedge active' : 'radar-wedge'}
              {...interaction(wedge.attrIndex, wedge.itemIndex, wedge.tip.x, wedge.tip.y)}
            />
          );
        })}
      </g>

      {!model.polar && state.design.showPoints && (
        <g className="radar-markers" aria-hidden="true">
          {shapes.markers.map((marker, index) => (
            <circle
              key={`marker-${index}`}
              cx={marker.x}
              cy={marker.y}
              r={compact ? 2.6 : 4}
              fill={marker.color}
              stroke="#ffffff"
              strokeWidth={compact ? 1.25 : 1.75}
              className="radar-marker"
            />
          ))}
          {shapes.markers
            .filter((marker) => hoveredItemId === model.series[marker.itemIndex]?.item.id && marker.attrIndex === hoveredAxis)
            .map((marker, index) => (
              <circle
                key={`halo-${index}`}
                cx={marker.x}
                cy={marker.y}
                r={compact ? 7 : 10}
                fill="none"
                stroke={marker.color}
                strokeOpacity={0.35}
                strokeWidth={3}
                className="radar-marker-halo"
              />
            ))}
        </g>
      )}

      {shapes.markers.some((marker) => marker.valueLabel) && (
        <g className="radar-value-labels" aria-hidden="true">
          {shapes.markers.map((marker, index) =>
            marker.valueLabel ? (
              <text
                key={`value-${index}`}
                x={marker.valueLabel.x}
                y={marker.valueLabel.y}
                textAnchor={marker.valueLabel.anchor}
                className="radar-value-label"
              >
                {marker.valueLabel.text}
              </text>
            ) : null,
          )}
        </g>
      )}

      {!compact && state.settings.axisLabels && (
        <g className="radar-ticks" aria-hidden="true">
          {shapes.ticks.map((tick, index) => (
            <text key={`tick-${index}`} x={tick.x} y={tick.y} textAnchor={tick.anchor} className="radar-tick-label">
              {tick.text}
            </text>
          ))}
        </g>
      )}

      {!model.polar && (
        <g className="radar-hits">
          {shapes.markers.map((marker, index) => (
            <circle
              key={`hit-${index}`}
              cx={marker.x}
              cy={marker.y}
              r={compact ? 8 : 12}
              fill="transparent"
              className={canHover ? 'radar-hit interactive' : 'radar-hit'}
              {...interaction(marker.attrIndex, marker.itemIndex, marker.x, marker.y)}
            />
          ))}
        </g>
      )}
    </svg>
  );
}
