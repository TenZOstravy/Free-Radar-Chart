import { useEffect, useMemo, useState } from 'react';
import type { ChartState, HoverInfo } from '@/types';
import type { ChartModel } from '@/lib/geometry';
import { buildChartModel } from '@/lib/geometry';
import { useMeasure } from '@/hooks/useMeasure';
import { formatNumber } from '@/lib/utils';
import { RadarChartSvg } from '@/components/RadarChartSvg';

type FrameProps = {
  state: ChartState;
  compact?: boolean;
  className?: string;
};

export function ChartFrame({ state, compact = false, className }: FrameProps) {
  const [ref, size] = useMeasure<HTMLDivElement>();
  const [hover, setHover] = useState<HoverInfo | null>(null);
  const model = useMemo(() => buildChartModel(state), [state]);

  useEffect(() => {
    setHover(null);
  }, [state]);

  const width = size.width > 8 ? size.width : compact ? 280 : 720;
  const height = size.height > 8 ? size.height : compact ? 210 : 440;
  const ready = state.attributes.length >= 2 && model.series.length > 0;
  const frameClass = ['chart-frame', compact ? 'compact' : '', className ?? ''].filter(Boolean).join(' ');

  return (
    <div ref={ref} className={frameClass}>
      {ready && (
        <RadarChartSvg
          state={state}
          model={model}
          width={width}
          height={height}
          compact={compact}
          hover={hover}
          onHover={setHover}
        />
      )}
      {ready && hover && state.settings.tooltips && (
        <ChartTooltip state={state} model={model} hover={hover} width={width} compact={compact} />
      )}
    </div>
  );
}

type TooltipProps = {
  state: ChartState;
  model: ChartModel;
  hover: HoverInfo;
  width: number;
  compact?: boolean;
};

export function ChartTooltip({ state, model, hover, width, compact = false }: TooltipProps) {
  const attribute = state.attributes[hover.attrIndex];
  if (!attribute) return null;

  const placeBelow = hover.y < (compact ? 86 : 135);
  const half = Math.min(118, Math.max(64, width / 2 - 8));
  const left = Math.min(Math.max(hover.x, half), Math.max(half, width - half));

  return (
    <div
      className={placeBelow ? 'chart-tooltip below' : 'chart-tooltip'}
      style={{ left: `${left}px`, top: `${hover.y}px` }}
      role="status"
    >
      <div className="tooltip-head">
        <span>{attribute.name}</span>
      </div>
      <ul className="tooltip-rows">
        {model.series.map((series) => {
          const raw = series.raw[hover.attrIndex] ?? 0;
          const ratio = series.ratios[hover.attrIndex] ?? 0;
          const active = series.item.id === hover.itemId;
          return (
            <li key={series.item.id} className={active ? 'active' : ''}>
              <i style={{ background: series.item.color }} />
              <span className="tooltip-name">{series.item.name}</span>
              <b>{formatNumber(raw, 1)}</b>
              {model.normalized && <em>{Math.round(ratio * 100)}%</em>}
            </li>
          );
        })}
      </ul>
      {model.normalized && <p className="tooltip-note">% of this axis&apos;s peak value</p>}
    </div>
  );
}
