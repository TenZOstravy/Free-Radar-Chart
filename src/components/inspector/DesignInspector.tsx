import { Check } from 'lucide-react';
import type { Design, LegendPosition, PaletteName } from '@/types';
import { PALETTES, PALETTE_NAMES } from '@/data/palettes';
import { FieldLabel, InspectorSection, Toggle } from '@/components/inspector/InspectorParts';
import { rangeFill } from '@/lib/utils';

type Props = {
  design: Design;
  activePalette: PaletteName | null;
  update: (patch: Partial<Design>, coalesceKey?: string) => void;
  applyPalette: (palette: PaletteName) => void;
};

const LEGEND_OPTIONS: { value: LegendPosition; label: string }[] = [
  { value: 'bottom', label: 'Bottom' },
  { value: 'right', label: 'Right' },
  { value: 'none', label: 'None' },
];

export function DesignInspector({ design, activePalette, update, applyPalette }: Props) {
  const opacityPercent = Math.round(design.opacity * 100);

  return (
    <div className="inspector-scroll">
      <InspectorSection title="Series style">
        <FieldLabel label="Fill opacity">
          <div className="range-line">
            <input
              type="range"
              min={0}
              max={70}
              step={1}
              value={opacityPercent}
              style={rangeFill(opacityPercent, 0, 70)}
              onChange={(event) => update({ opacity: Number(event.target.value) / 100 }, 'design:opacity')}
              aria-label="Fill opacity"
            />
            <input
              className="range-number"
              type="number"
              min={0}
              max={70}
              step={1}
              value={opacityPercent}
              onChange={(event) => {
                if (event.target.value === '') return;
                const next = Math.min(70, Math.max(0, Number(event.target.value)));
                if (Number.isFinite(next)) update({ opacity: next / 100 }, 'design:opacity');
              }}
              aria-label="Fill opacity percent"
            />
            <span className="range-suffix">%</span>
          </div>
        </FieldLabel>

        <FieldLabel label="Stroke width">
          <div className="range-line">
            <input
              type="range"
              min={1}
              max={6}
              step={0.5}
              value={design.strokeWidth}
              style={rangeFill(design.strokeWidth, 1, 6)}
              onChange={(event) => update({ strokeWidth: Number(event.target.value) }, 'design:stroke')}
              aria-label="Stroke width"
            />
            <input
              className="range-number"
              type="number"
              min={1}
              max={6}
              step={0.5}
              value={design.strokeWidth}
              onChange={(event) => {
                if (event.target.value === '') return;
                const next = Math.min(6, Math.max(1, Number(event.target.value)));
                if (Number.isFinite(next)) update({ strokeWidth: next }, 'design:stroke');
              }}
              aria-label="Stroke width pixels"
            />
            <span className="range-suffix">px</span>
          </div>
        </FieldLabel>

        <Toggle
          label="Point markers"
          description="Dots on each plotted score"
          value={design.showPoints}
          onChange={(value) => update({ showPoints: value })}
        />
        <Toggle
          label="Circular grid"
          description="Round rings instead of web polygons"
          value={design.circularGrid}
          onChange={(value) => update({ circularGrid: value })}
        />
      </InspectorSection>

      <InspectorSection title="Legend">
        <div className="segmented" role="group" aria-label="Legend position">
          {LEGEND_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              className={design.legend === option.value ? 'selected' : ''}
              aria-pressed={design.legend === option.value}
              onClick={() => update({ legend: option.value })}
            >
              {option.label}
            </button>
          ))}
        </div>
        <p className="helper-text">Legend pills also toggle each item on and off.</p>
      </InspectorSection>

      <InspectorSection title="Color palette">
        <div className="palette-grid">
          {PALETTE_NAMES.map((name) => {
            const selected = activePalette === name;
            return (
              <button
                key={name}
                type="button"
                className={selected ? 'palette-choice selected' : 'palette-choice'}
                aria-pressed={selected}
                onClick={() => applyPalette(name)}
              >
                <span className="palette-swatches" aria-hidden="true">
                  {PALETTES[name].map((color) => (
                    <i key={color} style={{ background: color }} />
                  ))}
                </span>
                <small>{name}</small>
                <span className="palette-check">{selected && <Check size={14} />}</span>
              </button>
            );
          })}
        </div>
        <p className="helper-text">Picking a palette recolors every item. Fine-tune one item at a time from its swatch in Data.</p>
      </InspectorSection>
    </div>
  );
}
