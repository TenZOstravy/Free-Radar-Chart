import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Plus,
  Trash2,
} from 'lucide-react';
import type { Attribute, ChartState, Item } from '@/types';
import { SWATCHES } from '@/data/palettes';
import { MAX_ATTRIBUTES, MAX_ITEMS } from '@/lib/state';
import { rangeFill } from '@/lib/utils';
import { InspectorSection } from '@/components/inspector/InspectorParts';

type Props = {
  state: ChartState;
  addAttribute: () => void;
  addItem: () => void;
  updateAttribute: (id: string, patch: Partial<Attribute>) => void;
  deleteAttribute: (id: string) => void;
  moveAttribute: (id: string, direction: -1 | 1) => void;
  updateItem: (id: string, patch: Partial<Item>) => void;
  updateItemValue: (itemId: string, attributeId: string, value: number) => void;
  deleteItem: (id: string) => void;
  toggleItemVisibility: (id: string) => void;
};

export function DataInspector({
  state,
  addAttribute,
  addItem,
  updateAttribute,
  deleteAttribute,
  moveAttribute,
  updateItem,
  updateItemValue,
  deleteItem,
  toggleItemVisibility,
}: Props) {
  const [swatchFor, setSwatchFor] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set());

  const toggleCollapsed = (id: string) => {
    setCollapsed((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="inspector-scroll">
      <InspectorSection
        title="Attributes"
        count={state.attributes.length}
        action={
          <button
            type="button"
            className="text-action"
            onClick={addAttribute}
            disabled={state.attributes.length >= MAX_ATTRIBUTES}
            title={state.attributes.length >= MAX_ATTRIBUTES ? `Up to ${MAX_ATTRIBUTES} attributes` : 'Add attribute'}
          >
            <Plus size={14} /> Add
          </button>
        }
      >
        {state.attributes.length === 0 ? (
          <p className="helper-text">Add at least two attributes to draw your chart. Click any name to rename it.</p>
        ) : (
          <div className="attribute-list">
            {state.attributes.map((attribute, index) => (
              <div className="attribute-row" key={attribute.id}>
                <span className="row-index" aria-hidden="true">
                  {index + 1}
                </span>
                <input
                  className="row-input"
                  value={attribute.name}
                  onChange={(event) => updateAttribute(attribute.id, { name: event.target.value })}
                  aria-label={`Attribute ${index + 1} name`}
                  placeholder="Attribute name"
                  maxLength={80}
                />
                <div className="row-actions">
                  <button
                    type="button"
                    onClick={() => moveAttribute(attribute.id, -1)}
                    disabled={index === 0}
                    aria-label={`Move ${attribute.name} up`}
                    title="Move up"
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveAttribute(attribute.id, 1)}
                    disabled={index === state.attributes.length - 1}
                    aria-label={`Move ${attribute.name} down`}
                    title="Move down"
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    className="danger"
                    onClick={() => deleteAttribute(attribute.id)}
                    aria-label={`Delete ${attribute.name}`}
                    title="Delete attribute"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
        {state.attributes.length === 1 && <p className="helper-text warn">One more attribute and the chart appears.</p>}
      </InspectorSection>

      <InspectorSection
        title="Items"
        count={state.items.length}
        action={
          <button
            type="button"
            className="text-action"
            onClick={addItem}
            disabled={state.items.length >= MAX_ITEMS}
            title={state.items.length >= MAX_ITEMS ? `Up to ${MAX_ITEMS} items` : 'Add item'}
          >
            <Plus size={14} /> Add
          </button>
        }
      >
        {state.items.length === 0 ? (
          <p className="helper-text">Add items to compare their scores across the attributes.</p>
        ) : (
          <div className="item-list">
            {state.items.map((item, index) => {
              const hidden = state.hiddenItems.includes(item.id);
              const isCollapsed = collapsed.has(item.id);
              const swatchOpen = swatchFor === item.id;
              return (
                <div className={hidden ? 'item-block hidden-item' : 'item-block'} key={item.id}>
                  <div className="item-row">
                    <button
                      type="button"
                      className="color-swatch"
                      style={{ background: item.color }}
                      onClick={() => setSwatchFor(swatchOpen ? null : item.id)}
                      aria-label={`Change color for ${item.name}`}
                      aria-expanded={swatchOpen}
                      title="Change color"
                    />
                    <input
                      className="row-input item-name"
                      value={item.name}
                      onChange={(event) => updateItem(item.id, { name: event.target.value })}
                      aria-label={`Item ${index + 1} name`}
                      placeholder="Item name"
                      maxLength={60}
                    />
                    <div className="row-actions">
                      <button
                        type="button"
                        onClick={() => toggleItemVisibility(item.id)}
                        aria-label={hidden ? `Show ${item.name} on the chart` : `Hide ${item.name} from the chart`}
                        aria-pressed={hidden}
                        title={hidden ? 'Show on chart' : 'Hide from chart'}
                      >
                        {hidden ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleCollapsed(item.id)}
                        aria-label={isCollapsed ? `Expand scores for ${item.name}` : `Collapse scores for ${item.name}`}
                        aria-expanded={!isCollapsed}
                        title={isCollapsed ? 'Show scores' : 'Hide scores'}
                      >
                        {isCollapsed ? <ChevronDown size={15} /> : <ChevronUp size={15} />}
                      </button>
                      <button
                        type="button"
                        className="danger"
                        onClick={() => deleteItem(item.id)}
                        aria-label={`Delete ${item.name}`}
                        title="Delete item"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>

                  {swatchOpen && (
                    <div className="swatch-panel" role="group" aria-label={`Palette color for ${item.name}`}>
                      {SWATCHES.map((swatch) => {
                        const selected = item.color.toLowerCase() === swatch.hex.toLowerCase();
                        return (
                          <button
                            key={swatch.hex}
                            type="button"
                            className={selected ? 'swatch selected' : 'swatch'}
                            style={{ background: swatch.hex }}
                            onClick={() => {
                              updateItem(item.id, { color: swatch.hex });
                              setSwatchFor(null);
                            }}
                            aria-label={`${swatch.name} for ${item.name}`}
                            aria-pressed={selected}
                            title={swatch.name}
                          />
                        );
                      })}
                    </div>
                  )}

                  {!isCollapsed && state.attributes.length > 0 && (
                    <div className="score-list">
                      {state.attributes.map((attribute) => {
                        const value = Math.min(item.values[attribute.id] ?? 0, state.settings.maxValue);
                        return (
                          <div className="score-row" key={attribute.id}>
                            <span className="score-name" title={attribute.name}>
                              {attribute.name || 'Untitled'}
                            </span>
                            <input
                              className="score-range"
                              type="range"
                              min={0}
                              max={state.settings.maxValue}
                              step={1}
                              value={value}
                              style={rangeFill(value, 0, state.settings.maxValue)}
                              onChange={(event) => updateItemValue(item.id, attribute.id, Number(event.target.value))}
                              aria-label={`${item.name} score for ${attribute.name || 'attribute'}`}
                            />
                            <input
                              className="score-input"
                              type="number"
                              min={0}
                              max={state.settings.maxValue}
                              inputMode="decimal"
                              value={value}
                              onChange={(event) => {
                                if (event.target.value === '') return;
                                const next = Number(event.target.value);
                                if (Number.isFinite(next)) updateItemValue(item.id, attribute.id, next);
                              }}
                              aria-label={`${item.name} value for ${attribute.name || 'attribute'}`}
                            />
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
        {state.items.length > 0 && state.attributes.length > 0 && (
          <p className="helper-text footnote">
            Scores run from 0 to {state.settings.maxValue}. Change the ceiling in Settings.
          </p>
        )}
      </InspectorSection>
    </div>
  );
}
