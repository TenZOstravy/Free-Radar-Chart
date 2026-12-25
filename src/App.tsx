import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import {
  ArrowRight,
  BarChart3,
  Check,
  ChevronDown,
  Clipboard,
  Download,
  Grid2X2,
  Layers3,
  Palette,
  Redo2,
  RotateCcw,
  Save,
  Settings2,
  Share2,
  Undo2,
  WandSparkles,
  X,
  Zap,
} from 'lucide-react';
import type {
  Attribute,
  ChartState,
  ChartType,
  Design,
  Item,
  PaletteName,
  SavedChart,
  Settings,
  Template,
} from '@/types';
import { PALETTES, PALETTE_NAMES, colorForIndex } from '@/data/palettes';
import { TEMPLATES } from '@/data/templates';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { ChartStage } from '@/components/ChartStage';
import { DataInspector } from '@/components/inspector/DataInspector';
import { DesignInspector } from '@/components/inspector/DesignInspector';
import { SettingsInspector } from '@/components/inspector/SettingsInspector';
import { ExportModal } from '@/components/modals/ExportModal';
import { GuidedSetupModal } from '@/components/modals/GuidedSetupModal';
import { PasteModal } from '@/components/modals/PasteModal';
import { SaveModal } from '@/components/modals/SaveModal';
import { TemplatesModal } from '@/components/modals/TemplatesModal';
import type { ParsedTable } from '@/lib/state';
import {
  MAX_ATTRIBUTES,
  MAX_ITEMS,
  MAX_VALUE_LIMIT,
  createBlankState,
  encodeShare,
  loadSavedCharts,
  normalizeState,
  persistDraft,
  persistSavedCharts,
  recolorWithPalette,
  resolveInitialState,
  tableToState,
  templateToState,
} from '@/lib/state';
import { clamp, uid } from '@/lib/utils';

type Tab = 'Data' | 'Design' | 'Settings';
type Modal = 'paste' | 'templates' | 'save' | 'export' | 'guided' | null;

type HistoryState = {
  past: ChartState[];
  present: ChartState;
  future: ChartState[];
  lastKey: string | null;
  lastAt: number;
};

const TABS: Tab[] = ['Data', 'Design', 'Settings'];

function buildInitialHistory(): { history: HistoryState; fromShare: boolean } {
  const { state, fromShare } = resolveInitialState();
  return {
    history: { past: [], present: state, future: [], lastKey: null, lastAt: 0 },
    fromShare,
  };
}

function tabIcon(tab: Tab): ReactNode {
  if (tab === 'Data') return <BarChart3 size={15} />;
  if (tab === 'Design') return <Palette size={15} />;
  return <Settings2 size={15} />;
}

function Feature({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <article className="feature-card">
      <span className="feature-icon">{icon}</span>
      <h3>{title}</h3>
      <p>{text}</p>
    </article>
  );
}

export default function App() {
  const initialRef = useRef<{ history: HistoryState; fromShare: boolean } | null>(null);
  if (!initialRef.current) initialRef.current = buildInitialHistory();

  const [history, setHistory] = useState<HistoryState>(initialRef.current.history);
  const { past, present, future } = history;
  const [tab, setTab] = useState<Tab>('Data');
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [modal, setModal] = useState<Modal>(null);
  const [preview, setPreview] = useState<ChartState | null>(null);
  const [savedCharts, setSavedCharts] = useState<SavedChart[]>(() => loadSavedCharts());
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null);
  const toastTimer = useRef<number | null>(null);

  const displayState = preview ?? present;
  const canUndo = past.length > 0;
  const canRedo = future.length > 0;

  const notify = useCallback((message: string) => {
    setToast({ id: Date.now(), message });
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  /* Load a chart from a share link, then tidy the address bar. */
  useEffect(() => {
    if (initialRef.current?.fromShare && window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
      notify('Shared chart loaded from link');
    }
  }, [notify]);

  /* Draft autosave (skipped while a guided preview is being edited). */
  useEffect(() => {
    persistDraft(present);
  }, [present]);

  /**
   * Commits a new snapshot. Consecutive changes with the same coalesce key
   * (slider drags, typing) collapse into a single undo step.
   */
  const commit = useCallback((updater: ChartState | ((state: ChartState) => ChartState), coalesceKey?: string) => {
    setHistory((current) => {
      const next = typeof updater === 'function' ? updater(current.present) : updater;
      if (next === current.present) return current;
      const now = Date.now();
      if (coalesceKey && current.lastKey === coalesceKey && now - current.lastAt < 900) {
        return { ...current, present: next, future: [], lastAt: now };
      }
      return {
        past: [...current.past, current.present].slice(-60),
        present: next,
        future: [],
        lastKey: coalesceKey ?? null,
        lastAt: now,
      };
    });
  }, []);

  const undo = useCallback(() => {
    setHistory((current) => {
      if (current.past.length === 0) return current;
      const previous = current.past[current.past.length - 1];
      return {
        past: current.past.slice(0, -1),
        present: previous,
        future: [current.present, ...current.future].slice(0, 60),
        lastKey: null,
        lastAt: 0,
      };
    });
    notify('Undid last change');
  }, [notify]);

  const redo = useCallback(() => {
    setHistory((current) => {
      if (current.future.length === 0) return current;
      const next = current.future[0];
      return {
        past: [...current.past, current.present].slice(-60),
        present: next,
        future: current.future.slice(1),
        lastKey: null,
        lastAt: 0,
      };
    });
    notify('Redid last change');
  }, [notify]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest('input, textarea, select, [contenteditable="true"]')) return;
      const key = event.key.toLowerCase();
      if (key !== 'z' && key !== 'y') return;
      const redoIntent = key === 'y' || (key === 'z' && event.shiftKey);
      if (redoIntent && canRedo) {
        event.preventDefault();
        redo();
      } else if (!redoIntent && canUndo) {
        event.preventDefault();
        undo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [canUndo, canRedo, undo, redo]);

  /* ----------------------------- data edits ----------------------------- */

  const addAttribute = () =>
    commit((state) => {
      if (state.attributes.length >= MAX_ATTRIBUTES) return state;
      const attribute: Attribute = { id: uid(), name: `Attribute ${state.attributes.length + 1}` };
      const fallback = Math.min(50, Math.round(state.settings.maxValue / 2));
      return {
        ...state,
        attributes: [...state.attributes, attribute],
        items: state.items.map((item) => ({ ...item, values: { ...item.values, [attribute.id]: fallback } })),
      };
    });

  const addItem = () =>
    commit((state) => {
      if (state.items.length >= MAX_ITEMS) return state;
      const fallback = Math.min(50, Math.round(state.settings.maxValue / 2));
      const item: Item = {
        id: uid(),
        name: `Item ${state.items.length + 1}`,
        color: colorForIndex(state.design.palette, state.items.length),
        values: Object.fromEntries(state.attributes.map((attribute) => [attribute.id, fallback])),
      };
      return { ...state, items: [...state.items, item] };
    });

  const deleteAttribute = (id: string) =>
    commit((state) => ({
      ...state,
      attributes: state.attributes.filter((attribute) => attribute.id !== id),
      items: state.items.map((item) => {
        const values = { ...item.values };
        delete values[id];
        return { ...item, values };
      }),
    }));

  const deleteItem = (id: string) =>
    commit((state) => ({
      ...state,
      items: state.items.filter((item) => item.id !== id),
      hiddenItems: state.hiddenItems.filter((hiddenId) => hiddenId !== id),
    }));

  const updateAttribute = (id: string, patch: Partial<Attribute>) =>
    commit(
      (state) => ({
        ...state,
        attributes: state.attributes.map((attribute) => (attribute.id === id ? { ...attribute, ...patch } : attribute)),
      }),
      `attribute:${id}`,
    );

  const updateItem = (id: string, patch: Partial<Item>) =>
    commit(
      (state) => ({
        ...state,
        items: state.items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
      }),
      `item:${id}:${Object.keys(patch).join(',')}`,
    );

  const updateItemValue = (itemId: string, attributeId: string, value: number) =>
    commit(
      (state) => ({
        ...state,
        items: state.items.map((item) =>
          item.id === itemId
            ? {
                ...item,
                values: {
                  ...item.values,
                  [attributeId]: clamp(Number.isFinite(value) ? value : 0, 0, state.settings.maxValue),
                },
              }
            : item,
        ),
      }),
      `value:${itemId}:${attributeId}`,
    );

  const moveAttribute = (id: string, direction: -1 | 1) =>
    commit((state) => {
      const index = state.attributes.findIndex((attribute) => attribute.id === id);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= state.attributes.length) return state;
      const attributes = [...state.attributes];
      [attributes[index], attributes[target]] = [attributes[target], attributes[index]];
      return { ...state, attributes };
    });

  const toggleVisibility = (id: string) =>
    commit((state) => ({
      ...state,
      hiddenItems: state.hiddenItems.includes(id)
        ? state.hiddenItems.filter((hiddenId) => hiddenId !== id)
        : [...state.hiddenItems, id],
    }));

  const showAllItems = () => {
    if (displayState.hiddenItems.length === 0) return;
    if (preview) {
      setPreview((current) => (current ? { ...current, hiddenItems: [] } : current));
      return;
    }
    commit((state) => ({ ...state, hiddenItems: [] }));
  };

  const toggleChartItem = (id: string) => {
    if (preview) {
      setPreview((current) =>
        current
          ? {
              ...current,
              hiddenItems: current.hiddenItems.includes(id)
                ? current.hiddenItems.filter((hiddenId) => hiddenId !== id)
                : [...current.hiddenItems, id],
            }
          : current,
      );
      return;
    }
    toggleVisibility(id);
  };

  /* ----------------------------- design/settings ----------------------------- */

  const updateDesign = (patch: Partial<Design>, coalesceKey?: string) =>
    commit((state) => ({ ...state, design: { ...state.design, ...patch } }), coalesceKey);

  const applyPalette = (palette: PaletteName) => commit((state) => recolorWithPalette(state, palette));

  const updateSettings = (patch: Partial<Settings>, coalesceKey?: string) =>
    commit((state) => {
      const nextSettings: Settings = { ...state.settings, ...patch };
      if (patch.maxValue !== undefined && Number.isFinite(patch.maxValue)) {
        nextSettings.maxValue = clamp(Math.round(patch.maxValue * 100) / 100, 1, MAX_VALUE_LIMIT);
      }
      if (patch.startAngle !== undefined && Number.isFinite(patch.startAngle)) {
        nextSettings.startAngle = ((Math.round(patch.startAngle) % 360) + 360) % 360;
      }
      nextSettings.rings = Math.round(clamp(nextSettings.rings, 2, 10));
      const ceilingChanged = nextSettings.maxValue !== state.settings.maxValue;
      const items = ceilingChanged
        ? state.items.map((item) => ({
            ...item,
            values: Object.fromEntries(
              Object.entries(item.values).map(([id, value]) => [id, clamp(value, 0, nextSettings.maxValue)]),
            ),
          }))
        : state.items;
      return { ...state, settings: nextSettings, items };
    }, coalesceKey);

  const activePalette = useMemo<PaletteName | null>(() => {
    if (present.items.length === 0) return present.design.palette;
    for (const name of PALETTE_NAMES) {
      const colors = PALETTES[name];
      if (present.items.every((item, index) => item.color.toLowerCase() === colors[index % colors.length].toLowerCase())) {
        return name;
      }
    }
    return null;
  }, [present.items, present.design.palette]);

  /* ----------------------------- big actions ----------------------------- */

  const resetToBlank = () => {
    commit(createBlankState());
    setPreview(null);
    setModal(null);
    setTab('Data');
    setInspectorOpen(true);
    notify('Chart cleared — undo brings it back');
  };

  const applyTemplate = (template: Template) => {
    commit((state) => templateToState(template, { ...state.design, chartType: state.chartType }));
    setModal(null);
    notify(`${template.name} loaded`);
  };

  const importTable = (table: ParsedTable) => {
    commit((state) => tableToState(table, state));
    setModal(null);
    setTab('Data');
    setInspectorOpen(true);
    notify(
      `Imported ${table.items.length} item${table.items.length === 1 ? '' : 's'} × ${table.attributes.length} attribute${table.attributes.length === 1 ? '' : 's'}`,
    );
  };

  const finishGuided = (state: ChartState) => {
    commit(normalizeState(state));
    setPreview(null);
    setModal(null);
    setTab('Data');
    setInspectorOpen(true);
    notify('Guided setup applied — keep refining in the editor');
  };

  const closeGuided = () => {
    setPreview(null);
    setModal(null);
  };

  const saveChart = (name: string) => {
    const snapshot: SavedChart = { id: uid(), name, savedAt: Date.now(), state: present };
    setSavedCharts((previous) => {
      const next = [snapshot, ...previous.filter((chart) => chart.name !== name)].slice(0, 40);
      persistSavedCharts(next);
      return next;
    });
    setModal(null);
    notify(`Saved “${name}”`);
  };

  const loadSaved = (id: string) => {
    const snapshot = savedCharts.find((chart) => chart.id === id);
    if (!snapshot) return;
    commit(normalizeState(snapshot.state));
    setPreview(null);
    setModal(null);
    setTab('Data');
    setInspectorOpen(true);
    notify(`Loaded “${snapshot.name}”`);
  };

  const deleteSaved = (id: string) => {
    setSavedCharts((previous) => {
      const next = previous.filter((chart) => chart.id !== id);
      persistSavedCharts(next);
      return next;
    });
    notify('Saved chart deleted');
  };

  const shareChart = async () => {
    const hash = `#state=${encodeShare(present)}`;
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}${hash}`);
    try {
      await navigator.clipboard.writeText(window.location.href);
      notify('Share link copied to clipboard');
    } catch {
      notify('Share link is ready — copy it from the address bar');
    }
  };

  const setCurrentTab = (next: Tab) => {
    setTab(next);
    setInspectorOpen(true);
  };

  const openSave = () => setModal('save');

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <a className="brand" href="#top" aria-label="RadarChart.io home">
            <span className="brand-mark" aria-hidden="true">
              <span />
              <i />
              <b />
            </span>
            <span>
              RadarChart<span className="brand-dot">.io</span>
            </span>
          </a>
          <div className="top-actions">
            <button type="button" className="button button-quiet" onClick={() => setModal('paste')} title="Paste CSV, TSV, or Markdown data">
              <Clipboard size={15} /> <span className="btn-label">Paste data</span>
            </button>
            <button type="button" className="button button-quiet" onClick={() => setModal('templates')} title="Browse templates">
              <Layers3 size={15} /> <span className="btn-label">Templates</span> <span className="count-pill">{TEMPLATES.length}</span>
            </button>
            <button type="button" className="button button-quiet" onClick={openSave} title="Saved charts">
              <Save size={15} /> <span className="btn-label">Saved</span>
              {savedCharts.length > 0 && <span className="count-pill">{savedCharts.length}</span>}
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="page-content">
        <div className="page-heading">
          <div>
            <p className="eyebrow">CREATE · COMPARE · COMMUNICATE</p>
            <h1>Radar Chart Maker</h1>
          </div>
          <span className="free-chip">
            <Zap size={13} /> Free forever
          </span>
        </div>

        <section className="workspace-card" aria-label="Radar chart workspace">
          <div className="workspace-toolbar">
            <div className="mode-tab-group">
              <div className="mode-tabs" role="group" aria-label="Editor panels">
                {TABS.map((name) => (
                  <button
                    key={name}
                    type="button"
                    aria-pressed={tab === name}
                    className={tab === name ? 'mode-tab active' : 'mode-tab'}
                    onClick={() => setCurrentTab(name)}
                  >
                    {tabIcon(name)}
                    {name}
                  </button>
                ))}
              </div>
              <button type="button" className="mode-tab guided-tab" onClick={() => setModal('guided')}>
                <WandSparkles size={15} /> Guided Setup
              </button>
            </div>

            <div className="toolbar-actions">
              <button
                type="button"
                className="toolbar-icon"
                onClick={undo}
                disabled={!canUndo}
                aria-label="Undo"
                title="Undo (Ctrl/⌘+Z)"
              >
                <Undo2 size={16} />
              </button>
              <button
                type="button"
                className="toolbar-icon"
                onClick={redo}
                disabled={!canRedo}
                aria-label="Redo"
                title="Redo (Ctrl/⌘+Shift+Z)"
              >
                <Redo2 size={16} />
              </button>
              <span className="toolbar-divider" aria-hidden="true" />

              <label className="select-wrap">
                <span className="sr-only">Chart type</span>
                <select
                  className="select-compact"
                  value={displayState.chartType}
                  onChange={(event) => commit((state) => ({ ...state, chartType: event.target.value as ChartType }))}
                >
                  <option value="Radar">Radar</option>
                  <option value="Polar Area">Polar Area</option>
                  <option value="Normalized Radar">Normalized Radar</option>
                </select>
                <ChevronDown size={13} aria-hidden="true" />
              </label>

              <div className="view-toggle" role="group" aria-label="Chart layout">
                <button
                  type="button"
                  className={displayState.view === 'overlay' ? 'selected' : ''}
                  aria-pressed={displayState.view === 'overlay'}
                  aria-label="Single chart"
                  title="Single chart"
                  onClick={() => commit((state) => ({ ...state, view: 'overlay' }))}
                >
                  <Layers3 size={15} />
                </button>
                <button
                  type="button"
                  className={displayState.view === 'grid' ? 'selected' : ''}
                  aria-pressed={displayState.view === 'grid'}
                  aria-label="Small multiples grid"
                  title="Small multiples — one mini chart per item"
                  onClick={() => commit((state) => ({ ...state, view: 'grid' }))}
                >
                  <Grid2X2 size={15} />
                </button>
              </div>

              <span className="toolbar-divider" aria-hidden="true" />

              <button type="button" className="button button-small button-outline" onClick={() => setModal('export')}>
                <Download size={14} /> Export
              </button>
              <button type="button" className="button button-small button-outline" onClick={openSave}>
                <Save size={14} /> Save
              </button>
              <button type="button" className="button button-small button-outline" onClick={shareChart}>
                <Share2 size={14} /> Share
              </button>
              <button
                type="button"
                className="toolbar-icon danger"
                onClick={resetToBlank}
                aria-label="Reset to blank chart"
                title="Reset to blank chart"
              >
                <RotateCcw size={15} />
              </button>
            </div>
          </div>

          <div className="workspace-body">
            {inspectorOpen ? (
              <ErrorBoundary
                resetKey={`inspector:${present.attributes.length}:${present.items.length}`}
                title="The data panel hit a snag"
                description="Try again, or reset the chart to start fresh. Saved charts are untouched."
                onAction={resetToBlank}
              >
                <aside className="inspector" aria-label={`${tab} panel`}>
                  <div className="inspector-heading">
                    <span>
                      <span className="heading-icon">{tabIcon(tab)}</span>
                      {tab}
                    </span>
                    <button
                      type="button"
                      onClick={() => setInspectorOpen(false)}
                      aria-label="Collapse panel"
                      title="Collapse panel"
                    >
                      <X size={16} />
                    </button>
                  </div>
                  {tab === 'Data' && (
                    <DataInspector
                      state={present}
                      addAttribute={addAttribute}
                      addItem={addItem}
                      updateAttribute={updateAttribute}
                      deleteAttribute={deleteAttribute}
                      moveAttribute={moveAttribute}
                      updateItem={updateItem}
                      updateItemValue={updateItemValue}
                      deleteItem={deleteItem}
                      toggleItemVisibility={toggleVisibility}
                    />
                  )}
                  {tab === 'Design' && (
                    <DesignInspector
                      design={present.design}
                      activePalette={activePalette}
                      update={updateDesign}
                      applyPalette={applyPalette}
                    />
                  )}
                  {tab === 'Settings' && (
                    <SettingsInspector settings={present.settings} update={updateSettings} onReset={resetToBlank} />
                  )}
                </aside>
              </ErrorBoundary>
            ) : (
              <div className="inspector-rail">
                <button
                  type="button"
                  className="rail-button"
                  onClick={() => setInspectorOpen(true)}
                  aria-label={`Open ${tab} panel`}
                  title={`Open ${tab} panel`}
                >
                  <ArrowRight size={15} />
                  <span>{tab}</span>
                </button>
              </div>
            )}

            <div className="canvas-area">
              <ErrorBoundary
                resetKey={`chart:${displayState.attributes.length}:${displayState.items.length}:${displayState.attributes
                  .map((attribute) => attribute.id)
                  .join(',')}`}
                title="Chart preview hit a snag"
                description="Try again, or reset to a blank chart. Saved charts are untouched."
                actionLabel="Reset to blank chart"
                onAction={resetToBlank}
              >
                <ChartStage
                  state={displayState}
                  onToggleItem={toggleChartItem}
                  onShowAll={showAllItems}
                  onStartGuided={() => setModal('guided')}
                  onOpenTemplates={() => setModal('templates')}
                  onOpenPaste={() => setModal('paste')}
                />
              </ErrorBoundary>
            </div>
          </div>
        </section>

        <section className="marketing-intro">
          <p className="eyebrow">THE SIMPLE WAY TO SEE THE BIG PICTURE</p>
          <h2>Free Online Radar Chart Maker</h2>
          <p>
            Create clear, interactive radar charts in seconds. Compare multiple items, tune colors and labels, and
            export a crisp PNG or clean SVG. Start from scratch or pick one of {TEMPLATES.length} ready-to-use
            templates. No sign-up required.
          </p>
        </section>

        <section className="feature-section">
          <p className="eyebrow">FEATURES</p>
          <h2>Everything you need to create radar charts</h2>
          <p className="section-subtitle">Focused tools that make comparison charts easy to read and easy to share.</p>
          <div className="feature-grid">
            <Feature
              icon={<WandSparkles size={19} />}
              title="Start with a template"
              text={`Jumpstart your story with ${TEMPLATES.length} ready-made templates across business, design, health, games, and more.`}
            />
            <Feature
              icon={<Palette size={19} />}
              title="Make it your own"
              text="Tune palette, grid shape, labels, fill opacity, and value markers until the chart reads exactly right."
            />
            <Feature
              icon={<Share2 size={19} />}
              title="Share anywhere"
              text="Export PNG at 2× or standalone SVG, save snapshots in your browser, or copy a link that carries the chart."
            />
          </div>
        </section>
      </main>

      {modal === 'paste' && <PasteModal onClose={() => setModal(null)} onApply={importTable} />}
      {modal === 'templates' && <TemplatesModal onClose={() => setModal(null)} onApply={applyTemplate} />}
      {modal === 'save' && (
        <SaveModal
          saved={savedCharts}
          initialName={present.settings.title || 'My radar chart'}
          onClose={() => setModal(null)}
          onSave={saveChart}
          onLoad={loadSaved}
          onDelete={deleteSaved}
        />
      )}
      {modal === 'export' && <ExportModal state={displayState} onClose={() => setModal(null)} onNotify={notify} />}
      {modal === 'guided' && (
        <GuidedSetupModal base={present} onPreview={setPreview} onFinish={finishGuided} onClose={closeGuided} />
      )}

      {toast && (
        <div className="toast" key={toast.id} role="status">
          <Check size={16} /> {toast.message}
        </div>
      )}
    </div>
  );
}
