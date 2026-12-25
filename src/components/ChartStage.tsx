import { useMemo } from 'react';
import { Clipboard, Eye, EyeOff, Layers3, WandSparkles } from 'lucide-react';
import type { ChartState, Item } from '@/types';
import { ChartFrame } from '@/components/ChartFrame';

type ChartStageProps = {
  state: ChartState;
  onToggleItem: (id: string) => void;
  onShowAll: () => void;
  onStartGuided: () => void;
  onOpenTemplates: () => void;
  onOpenPaste: () => void;
};

function eyebrowFor(state: ChartState): string {
  if (state.chartType === 'Polar Area') return 'POLAR AREA';
  if (state.chartType === 'Normalized Radar') return 'NORMALIZED RADAR · RELATIVE PEAK';
  return state.design.circularGrid ? 'RADAR · CIRCULAR GRID' : 'RADAR · POLYGON GRID';
}

function Watermark({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <span className="canvas-watermark" aria-hidden="true">
      Made with RadarChart.io
    </span>
  );
}

export function ChartStage({ state, onToggleItem, onShowAll, onStartGuided, onOpenTemplates, onOpenPaste }: ChartStageProps) {
  const visibleItems = state.items.filter((item) => !state.hiddenItems.includes(item.id));
  const hasData = state.attributes.length >= 2 && state.items.length >= 1;
  const title = state.settings.title.trim();
  const meta = `${visibleItems.length} of ${state.items.length} items visible · ${state.attributes.length} attributes`;

  if (!hasData) {
    return (
      <EmptyState
        state={state}
        onStartGuided={onStartGuided}
        onOpenTemplates={onOpenTemplates}
        onOpenPaste={onOpenPaste}
      />
    );
  }

  const heading = (
    <header className="chart-heading">
      <div className="chart-heading-text">
        <p className="eyebrow">{state.view === 'grid' ? `SMALL MULTIPLES · ${state.chartType.toUpperCase()}` : eyebrowFor(state)}</p>
        <h2 className={title ? '' : 'untitled'}>{title || 'Untitled radar chart'}</h2>
      </div>
      <span className="chart-meta">{meta}</span>
    </header>
  );

  if (state.view === 'grid') {
    return (
      <div className="chart-stage">
        {heading}
        {visibleItems.length === 0 ? (
          <AllHidden onShowAll={onShowAll} />
        ) : (
          <div className={visibleItems.length === 1 ? 'mini-grid single' : 'mini-grid'}>
            {visibleItems.map((item) => (
              <MiniCard key={item.id} state={state} item={item} onToggleItem={onToggleItem} />
            ))}
          </div>
        )}
        {state.design.legend !== 'none' && (
          <LegendPills items={state.items} hiddenItems={state.hiddenItems} onToggleItem={onToggleItem} />
        )}
        <Watermark show={state.settings.watermark} />
      </div>
    );
  }

  const legendRight = state.design.legend === 'right';

  return (
    <div className="chart-stage">
      {heading}
      {state.chartType === 'Normalized Radar' && (
        <p className="chart-note">Each axis is scaled to its highest visible value, so the shape shows relative strength rather than raw scores.</p>
      )}
      <div className={legendRight ? 'chart-main legend-right' : 'chart-main'}>
        {visibleItems.length === 0 ? <AllHidden onShowAll={onShowAll} /> : <ChartFrame state={state} />}
        {legendRight && <LegendPills items={state.items} hiddenItems={state.hiddenItems} onToggleItem={onToggleItem} vertical />}
      </div>
      {state.design.legend === 'bottom' && (
        <LegendPills items={state.items} hiddenItems={state.hiddenItems} onToggleItem={onToggleItem} />
      )}
      <Watermark show={state.settings.watermark} />
    </div>
  );
}

function MiniCard({ state, item, onToggleItem }: { state: ChartState; item: Item; onToggleItem: (id: string) => void }) {
  const singleState = useMemo<ChartState>(
    () => ({
      ...state,
      view: 'overlay',
      hiddenItems: state.items.filter((other) => other.id !== item.id).map((other) => other.id),
      design: { ...state.design, legend: 'none' },
    }),
    [state, item.id],
  );

  return (
    <article className="mini-card">
      <header className="mini-card-head">
        <span className="mini-card-title">
          <i className="legend-dot" style={{ background: item.color }} />
          {item.name}
        </span>
        <button
          type="button"
          className="icon-ghost"
          onClick={() => onToggleItem(item.id)}
          aria-label={`Hide ${item.name} from small multiples`}
          title="Hide from small multiples"
        >
          <EyeOff size={14} />
        </button>
      </header>
      <ChartFrame state={singleState} compact />
    </article>
  );
}

function AllHidden({ onShowAll }: { onShowAll: () => void }) {
  return (
    <div className="all-hidden">
      <EyeOff size={18} />
      <p>All items are hidden. Turn one back on to see the chart.</p>
      <button type="button" className="button button-outline button-small" onClick={onShowAll}>
        <Eye size={14} /> Show all items
      </button>
    </div>
  );
}

function LegendPills({
  items,
  hiddenItems,
  onToggleItem,
  vertical = false,
}: {
  items: Item[];
  hiddenItems: string[];
  onToggleItem: (id: string) => void;
  vertical?: boolean;
}) {
  if (items.length === 0) return null;
  return (
    <div className={vertical ? 'legend-pills vertical' : 'legend-pills'} role="group" aria-label="Toggle item visibility">
      {items.map((item) => {
        const hidden = hiddenItems.includes(item.id);
        return (
          <button
            key={item.id}
            type="button"
            className={hidden ? 'legend-pill hidden' : 'legend-pill'}
            aria-pressed={!hidden}
            onClick={() => onToggleItem(item.id)}
            title={hidden ? `Show ${item.name}` : `Hide ${item.name}`}
          >
            <span className="legend-dot" style={{ background: item.color }} />
            <span className="legend-name">{item.name}</span>
            {hidden ? <EyeOff size={13} /> : <Eye size={13} />}
          </button>
        );
      })}
    </div>
  );
}

function EmptyState({
  state,
  onStartGuided,
  onOpenTemplates,
  onOpenPaste,
}: {
  state: ChartState;
  onStartGuided: () => void;
  onOpenTemplates: () => void;
  onOpenPaste: () => void;
}) {
  const needsAttributes = state.attributes.length < 2;
  const needsItems = !needsAttributes && state.items.length === 0;
  const heading = needsItems ? 'Add an item to plot your comparison' : 'Build your first radar chart';
  const description = needsItems
    ? 'Your attributes are ready. Add one or more items in the Data panel and their scores appear on the chart right away.'
    : state.attributes.length === 1
      ? 'Almost there — add one more attribute to draw the chart. A radar chart needs at least two axes.'
      : 'Answer a few quick prompts, pick from ready-made templates, or paste your own table. The live chart appears as soon as you have two attributes and one item.';

  return (
    <div className="chart-stage empty-stage">
      <div className="empty-state">
        <span className="empty-icon">
          <WandSparkles size={22} />
        </span>
        <h2>{heading}</h2>
        <p>{description}</p>
        <div className="empty-actions">
          <button type="button" className="button button-primary" onClick={onStartGuided}>
            <WandSparkles size={15} /> Start guided setup
          </button>
          <button type="button" className="button button-outline" onClick={onOpenTemplates}>
            <Layers3 size={15} /> Use a template
          </button>
          <button type="button" className="button button-outline" onClick={onOpenPaste}>
            <Clipboard size={15} /> Paste data
          </button>
        </div>
      </div>
    </div>
  );
}
