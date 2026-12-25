import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Plus, Sparkles, Trash2 } from 'lucide-react';
import type { ChartState, Item, Template } from '@/types';
import { ChartStage } from '@/components/ChartStage';
import { ModalShell } from '@/components/modals/ModalShell';
import { TemplateThumb } from '@/components/TemplateThumb';
import { colorForIndex } from '@/data/palettes';
import { TOPIC_PICKS, findTemplate } from '@/data/templates';
import { MAX_ATTRIBUTES, MAX_ITEMS, templateToState } from '@/lib/state';
import { clamp, rangeFill, uid } from '@/lib/utils';

type Props = {
  base: ChartState;
  onPreview: (state: ChartState | null) => void;
  onFinish: (state: ChartState) => void;
  onClose: () => void;
};

const STEPS = [
  { title: 'Pick a topic', text: 'Choose a starting point — the chart appears as soon as you pick one.' },
  { title: 'Edit attributes', text: 'Rename, add, or remove the dimensions you want to compare.' },
  { title: 'Adjust scores', text: 'Tune each item’s scores and watch the chart update live.' },
];

const TOPICS: Template[] = TOPIC_PICKS.map((name) => findTemplate(name)).filter((template): template is Template => Boolean(template));

const SCRATCH_TOPIC: Template = {
  name: 'Custom comparison',
  category: 'Custom',
  description: 'Start with four neutral attributes and two options.',
  attributes: ['Quality', 'Speed', 'Value', 'Experience'],
  items: ['Option A', 'Option B'],
};

const GUIDED_MAX_ATTRIBUTES = Math.min(10, MAX_ATTRIBUTES);

export function GuidedSetupModal({ base, onPreview, onFinish, onClose }: Props) {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<ChartState | null>(null);
  const [activeItemId, setActiveItemId] = useState<string | null>(null);
  const onPreviewRef = useRef(onPreview);
  onPreviewRef.current = onPreview;

  useEffect(() => {
    return () => onPreviewRef.current(null);
  }, []);

  const showDraft = (next: ChartState) => {
    setDraft(next);
    onPreview(next);
  };

  const updateDraft = (mutator: (current: ChartState) => ChartState) => {
    if (!draft) return;
    showDraft(mutator(draft));
  };

  const chooseTopic = (template: Template) => {
    const next = templateToState(template, { ...base.design, chartType: base.chartType });
    showDraft(next);
    setActiveItemId(next.items[0]?.id ?? null);
    setStep(1);
  };

  const renameAttribute = (id: string, name: string) =>
    updateDraft((current) => ({
      ...current,
      attributes: current.attributes.map((attribute) => (attribute.id === id ? { ...attribute, name } : attribute)),
    }));

  const addAttribute = () => {
    if (!draft || draft.attributes.length >= GUIDED_MAX_ATTRIBUTES) return;
    const attribute = { id: uid(), name: `Attribute ${draft.attributes.length + 1}` };
    const defaultValue = Math.min(50, Math.round(draft.settings.maxValue / 2));
    showDraft({
      ...draft,
      attributes: [...draft.attributes, attribute],
      items: draft.items.map((item) => ({ ...item, values: { ...item.values, [attribute.id]: defaultValue } })),
    });
  };

  const removeAttribute = (id: string) => {
    if (!draft || draft.attributes.length <= 2) return;
    showDraft({
      ...draft,
      attributes: draft.attributes.filter((attribute) => attribute.id !== id),
      items: draft.items.map((item) => {
        const values = { ...item.values };
        delete values[id];
        return { ...item, values };
      }),
    });
  };

  const addItem = () => {
    if (!draft || draft.items.length >= MAX_ITEMS) return;
    const index = draft.items.length;
    const defaultValue = Math.min(50, Math.round(draft.settings.maxValue / 2));
    const item: Item = {
      id: uid(),
      name: `Item ${index + 1}`,
      color: colorForIndex(draft.design.palette, index),
      values: Object.fromEntries(draft.attributes.map((attribute) => [attribute.id, defaultValue])),
    };
    showDraft({ ...draft, items: [...draft.items, item] });
    setActiveItemId(item.id);
  };

  const removeItem = (id: string) => {
    if (!draft || draft.items.length <= 1) return;
    const nextItems = draft.items.filter((item) => item.id !== id);
    showDraft({
      ...draft,
      items: nextItems,
      hiddenItems: draft.hiddenItems.filter((hiddenId) => hiddenId !== id),
    });
    if (activeItemId === id) setActiveItemId(nextItems[0]?.id ?? null);
  };

  const renameItem = (id: string, name: string) =>
    updateDraft((current) => ({
      ...current,
      items: current.items.map((item) => (item.id === id ? { ...item, name } : item)),
    }));

  const setScore = (itemId: string, attributeId: string, value: number) =>
    updateDraft((current) => ({
      ...current,
      items: current.items.map((item) =>
        item.id === itemId
          ? { ...item, values: { ...item.values, [attributeId]: clamp(value, 0, current.settings.maxValue) } }
          : item,
      ),
    }));

  const toggleItem = (id: string) =>
    updateDraft((current) => ({
      ...current,
      hiddenItems: current.hiddenItems.includes(id)
        ? current.hiddenItems.filter((hiddenId) => hiddenId !== id)
        : [...current.hiddenItems, id],
    }));

  const showAll = () => updateDraft((current) => ({ ...current, hiddenItems: [] }));

  const activeItem = draft ? draft.items.find((item) => item.id === activeItemId) ?? draft.items[0] ?? null : null;

  return (
    <ModalShell
      title="Guided setup"
      subtitle="Three quick steps — the live chart preview updates as you go."
      onClose={onClose}
      size="xl"
      bodyClassName="guided-body"
      footer={
        <>
          <button type="button" className="button button-outline" onClick={onClose}>
            Cancel
          </button>
          <div className="footer-spacer" />
          {step > 0 && (
            <button type="button" className="button button-outline" onClick={() => setStep(step - 1)}>
              <ArrowLeft size={15} /> Back
            </button>
          )}
          {step < 2 ? (
            <button type="button" className="button button-primary" disabled={!draft} onClick={() => setStep(step + 1)}>
              Continue <ArrowRight size={15} />
            </button>
          ) : (
            <button type="button" className="button button-primary" disabled={!draft} onClick={() => draft && onFinish(draft)}>
              <Check size={15} /> Finish setup
            </button>
          )}
        </>
      }
    >
      <div className="guided-layout">
        <div className="guided-panel">
          <ol className="stepper" aria-label="Setup progress">
            {STEPS.map((item, index) => (
              <li
                key={item.title}
                className={index === step ? 'step active' : index < step ? 'step done' : 'step'}
                aria-current={index === step ? 'step' : undefined}
              >
                <span className="step-badge" aria-hidden="true">
                  {index < step ? <Check size={13} /> : index + 1}
                </span>
                <span className="step-label">{item.title}</span>
              </li>
            ))}
          </ol>

          <h3 className="guided-title">{STEPS[step].title}</h3>
          <p className="guided-text">{STEPS[step].text}</p>

          {step === 0 && (
            <div className="guided-topics">
              {[...TOPICS, SCRATCH_TOPIC].map((template) => (
                <button
                  key={template.name}
                  type="button"
                  className="guided-topic"
                  onClick={() => chooseTopic(template)}
                  aria-label={`Start with ${template.name}`}
                >
                  <span className="template-thumb">
                    <TemplateThumb template={template} />
                  </span>
                  <span className="guided-topic-info">
                    <strong>{template.name}</strong>
                    <small>
                      {template.attributes.length} axes · {template.items.length} items
                    </small>
                  </span>
                </button>
              ))}
            </div>
          )}

          {step === 1 && draft && (
            <div className="guided-attribute-editor">
              {draft.attributes.map((attribute, index) => (
                <div className="guided-row" key={attribute.id}>
                  <span className="row-index" aria-hidden="true">
                    {index + 1}
                  </span>
                  <input
                    className="input"
                    value={attribute.name}
                    onChange={(event) => renameAttribute(attribute.id, event.target.value)}
                    aria-label={`Attribute ${index + 1} name`}
                    maxLength={80}
                    placeholder="Attribute name"
                  />
                  <button
                    type="button"
                    className="icon-button danger"
                    onClick={() => removeAttribute(attribute.id)}
                    disabled={draft.attributes.length <= 2}
                    aria-label={`Remove ${attribute.name || `attribute ${index + 1}`}`}
                    title={draft.attributes.length <= 2 ? 'A radar chart needs at least two attributes' : 'Remove attribute'}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
              <button
                type="button"
                className="button button-outline button-small"
                onClick={addAttribute}
                disabled={draft.attributes.length >= GUIDED_MAX_ATTRIBUTES}
              >
                <Plus size={14} /> Add attribute
              </button>
            </div>
          )}

          {step === 2 && draft && activeItem && (
            <div className="guided-score-editor">
              <div className="guided-chips" role="group" aria-label="Choose an item to score">
                {draft.items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={item.id === activeItem.id ? 'guided-chip active' : 'guided-chip'}
                    aria-pressed={item.id === activeItem.id}
                    onClick={() => setActiveItemId(item.id)}
                  >
                    <i className="legend-dot" style={{ background: item.color }} />
                    {item.name}
                  </button>
                ))}
                <button
                  type="button"
                  className="guided-chip add"
                  onClick={addItem}
                  disabled={draft.items.length >= MAX_ITEMS}
                >
                  <Plus size={13} /> Add item
                </button>
              </div>

              <div className="guided-item-name">
                <label className="field-label" htmlFor="guided-item-name">
                  <span className="field-label-text">Item name</span>
                </label>
                <div className="save-form-row">
                  <input
                    id="guided-item-name"
                    className="input"
                    value={activeItem.name}
                    onChange={(event) => renameItem(activeItem.id, event.target.value)}
                    maxLength={60}
                    placeholder="Item name"
                  />
                  <button
                    type="button"
                    className="icon-button danger"
                    onClick={() => removeItem(activeItem.id)}
                    disabled={draft.items.length <= 1}
                    aria-label={`Remove ${activeItem.name}`}
                    title={draft.items.length <= 1 ? 'Keep at least one item' : 'Remove item'}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              <div className="guided-scores">
                {draft.attributes.map((attribute) => {
                  const value = Math.min(activeItem.values[attribute.id] ?? 0, draft.settings.maxValue);
                  return (
                    <div className="guided-score" key={attribute.id}>
                      <span className="guided-score-name" title={attribute.name}>
                        {attribute.name || 'Untitled'}
                      </span>
                      <input
                        type="range"
                        min={0}
                        max={draft.settings.maxValue}
                        step={1}
                        value={value}
                        style={rangeFill(value, 0, draft.settings.maxValue)}
                        onChange={(event) => setScore(activeItem.id, attribute.id, Number(event.target.value))}
                        aria-label={`${activeItem.name} score for ${attribute.name || 'attribute'}`}
                      />
                      <input
                        className="range-number"
                        type="number"
                        min={0}
                        max={draft.settings.maxValue}
                        value={value}
                        onChange={(event) => {
                          if (event.target.value === '') return;
                          const next = Number(event.target.value);
                          if (Number.isFinite(next)) setScore(activeItem.id, attribute.id, next);
                        }}
                        aria-label={`${activeItem.name} value for ${attribute.name || 'attribute'}`}
                      />
                    </div>
                  );
                })}
              </div>
              <p className="helper-text">
                Switch items above to shape each series. Finish setup to keep editing in the full editor.
              </p>
            </div>
          )}
        </div>

        <aside className="guided-preview" aria-label="Live chart preview">
          {draft ? (
            <ChartStage
              state={draft}
              onToggleItem={toggleItem}
              onShowAll={showAll}
              onStartGuided={() => undefined}
              onOpenTemplates={() => undefined}
              onOpenPaste={() => undefined}
            />
          ) : (
            <div className="guided-preview-empty">
              <span className="empty-icon">
                <Sparkles size={20} />
              </span>
              <p>Pick a topic and your live chart will appear right here.</p>
            </div>
          )}
        </aside>
      </div>
    </ModalShell>
  );
}
