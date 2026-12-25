import { RotateCcw } from 'lucide-react';
import type { Settings } from '@/types';
import { MAX_VALUE_LIMIT } from '@/lib/state';
import { FieldLabel, InspectorSection, Toggle } from '@/components/inspector/InspectorParts';
import { rangeFill } from '@/lib/utils';

type Props = {
  settings: Settings;
  update: (patch: Partial<Settings>, coalesceKey?: string) => void;
  onReset: () => void;
};

const RING_OPTIONS = [2, 3, 4, 5, 6, 7, 8];

export function SettingsInspector({ settings, update, onReset }: Props) {
  return (
    <div className="inspector-scroll">
      <InspectorSection title="General">
        <FieldLabel label="Chart title">
          <input
            className="input"
            value={settings.title}
            placeholder="e.g. Q3 product benchmark"
            maxLength={120}
            onChange={(event) => update({ title: event.target.value }, 'settings:title')}
          />
        </FieldLabel>
        <FieldLabel label="Max grid value" hint="outer ring">
          <input
            className="input mono"
            type="number"
            min={1}
            max={MAX_VALUE_LIMIT}
            value={settings.maxValue}
            onChange={(event) => {
              if (event.target.value === '') return;
              const next = Number(event.target.value);
              if (Number.isFinite(next) && next >= 1) update({ maxValue: Math.min(MAX_VALUE_LIMIT, next) }, 'settings:maxValue');
            }}
          />
        </FieldLabel>
        <p className="helper-text">Values above a lower ceiling are trimmed to fit the new scale.</p>
      </InspectorSection>

      <InspectorSection title="Grid & axis">
        <FieldLabel label="Rings / ticks">
          <select
            className="input"
            value={settings.rings}
            onChange={(event) => update({ rings: Number(event.target.value) })}
            aria-label="Number of grid rings"
          >
            {RING_OPTIONS.map((count) => (
              <option key={count} value={count}>
                {count} rings
              </option>
            ))}
          </select>
        </FieldLabel>

        <FieldLabel label="Start angle" hint="0° = top, clockwise">
          <div className="range-line">
            <input
              type="range"
              min={0}
              max={355}
              step={5}
              value={Math.min(355, settings.startAngle)}
              style={rangeFill(Math.min(355, settings.startAngle), 0, 355)}
              onChange={(event) => update({ startAngle: Number(event.target.value) }, 'settings:angle')}
              aria-label="Start angle"
            />
            <input
              className="range-number"
              type="number"
              min={0}
              max={359}
              step={1}
              value={settings.startAngle}
              onChange={(event) => {
                if (event.target.value === '') return;
                const next = Number(event.target.value);
                if (Number.isFinite(next)) update({ startAngle: next }, 'settings:angle');
              }}
              aria-label="Start angle degrees"
            />
            <span className="range-suffix">°</span>
          </div>
        </FieldLabel>

        <Toggle
          label="Show axis labels"
          description="Attribute names and ring tick values"
          value={settings.axisLabels}
          onChange={(value) => update({ axisLabels: value })}
        />
      </InspectorSection>

      <InspectorSection title="Labels & display">
        <Toggle
          label="Show value labels"
          description="Print each score beside its point"
          value={settings.valueLabels}
          onChange={(value) => update({ valueLabels: value })}
        />
        <Toggle
          label="Show tooltips"
          description="Hover or focus a point for details"
          value={settings.tooltips}
          onChange={(value) => update({ tooltips: value })}
        />
        <Toggle
          label="Made with RadarChart.io"
          description="Watermark on canvas and exports"
          value={settings.watermark}
          onChange={(value) => update({ watermark: value })}
        />
      </InspectorSection>

      <InspectorSection title="Start over">
        <button type="button" className="button button-outline full-width" onClick={onReset}>
          <RotateCcw size={15} /> Reset to blank chart
        </button>
        <p className="helper-text">Clears every attribute and item. Undo brings the previous chart straight back.</p>
      </InspectorSection>
    </div>
  );
}
