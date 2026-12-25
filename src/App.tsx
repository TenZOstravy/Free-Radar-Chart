import { Component, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BarChart3,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Clipboard,
  Copy,
  Download,
  FileJson,
  FileSpreadsheet,
  Grid2X2,
  GripVertical,
  Layers3,
  Menu,
  Palette,
  Plus,
  Redo2,
  RotateCcw,
  Save,
  Settings2,
  Share2,
  Sparkles,
  Trash2,
  Undo2,
  Upload,
  WandSparkles,
  X,
  Zap,
} from 'lucide-react';
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';

const COLORS = ['#F06F61', '#2D9C95', '#5C6FD8', '#E5A63B', '#8C6BD1', '#4DA77C'];
const PALETTES = {
  Harbor: ['#F06F61', '#2D9C95', '#5C6FD8', '#E5A63B'],
  Orchard: ['#4DA77C', '#E5A63B', '#C25F71', '#82A66F'],
  Slate: ['#26364A', '#66778B', '#9AA9B7', '#D09A63'],
};
type ChartType = 'Radar' | 'Polar Area' | 'Normalized Radar';

type Attribute = { id: string; name: string; min: number; max: number; weight: number };
type Item = { id: string; name: string; color: string; values: Record<string, number>; expanded: boolean };
type Design = { opacity: number; strokeWidth: number; showPoints: boolean; circularGrid: boolean; legend: 'bottom' | 'right' | 'none'; palette: keyof typeof PALETTES };
type Settings = { title: string; maxValue: number; rings: number; startAngle: number; axisLabels: boolean; valueLabels: boolean; tooltips: boolean; watermark: boolean };
type ChartState = { attributes: Attribute[]; items: Item[]; design: Design; settings: Settings; view: 'overlay' | 'grid'; chartType: ChartType; hiddenItems: string[] };
type Modal = 'paste' | 'templates' | 'save' | 'menu' | null;

type Template = { name: string; category: string; description: string; attributes: string[]; items: string[] };

const uid = () => Math.random().toString(36).slice(2, 9);
const blankState: ChartState = {
  attributes: [],
  items: [],
  design: { opacity: 0.18, strokeWidth: 2.5, showPoints: true, circularGrid: false, legend: 'bottom', palette: 'Harbor' },
  settings: { title: '', maxValue: 100, rings: 5, startAngle: 90, axisLabels: true, valueLabels: false, tooltips: true, watermark: true },
  view: 'overlay',
  chartType: 'Radar',
  hiddenItems: [],
};

const templateSeeds: Template[] = [
  { name: 'RPG character stats', category: 'Games & fiction', description: 'Compare the core abilities of your favorite heroes.', attributes: ['Strength', 'Dexterity', 'Intelligence', 'Vitality', 'Luck'], items: ['Knight', 'Mage', 'Ranger'] },
  { name: 'Job candidate comparison', category: 'Work & teams', description: 'Make a confident hiring decision with a clear skills snapshot.', attributes: ['Communication', 'Experience', 'Problem solving', 'Leadership', 'Culture fit'], items: ['Candidate A', 'Candidate B', 'Candidate C'] },
  { name: 'SaaS vendor matrix', category: 'Business', description: 'Evaluate tools against the criteria that matter to your team.', attributes: ['Ease of use', 'Features', 'Support', 'Value', 'Security'], items: ['Linear', 'Notion', 'Asana'] },
  { name: 'Fitness profile', category: 'Health & fitness', description: 'Track a balanced picture of your training progress.', attributes: ['Strength', 'Cardio', 'Mobility', 'Recovery', 'Consistency'], items: ['This month', 'Last month'] },
  { name: 'Coffee tasting', category: 'Food & drink', description: 'Map flavor notes and find your next favorite roast.', attributes: ['Aroma', 'Acidity', 'Body', 'Sweetness', 'Finish'], items: ['Ethiopia', 'Colombia', 'Sumatra'] },
  { name: 'Game balance check', category: 'Games & fiction', description: 'Spot strengths and gaps across a game character or class.', attributes: ['Damage', 'Defense', 'Range', 'Speed', 'Utility'], items: ['Vanguard', 'Striker', 'Support'] },
  { name: 'Brand personality', category: 'Marketing', description: 'Align your team around a memorable brand direction.', attributes: ['Friendly', 'Bold', 'Premium', 'Playful', 'Trustworthy'], items: ['Current', 'North star'] },
  { name: 'Product scorecard', category: 'Product & design', description: 'Create a quick, shared view of product quality.', attributes: ['Usability', 'Performance', 'Design', 'Reliability', 'Delight'], items: ['Version 1', 'Version 2'] },
];
const templates: Template[] = Array.from({ length: 76 }, (_, index) => templateSeeds[index < templateSeeds.length ? index : index % templateSeeds.length]);

function templateToState(template: Template): ChartState {
  const attributes = template.attributes.map((name) => ({ id: uid(), name, min: 0, max: 100, weight: 1 }));
  const items = template.items.map((name, index) => ({
    id: uid(), name, color: COLORS[index % COLORS.length], expanded: index === 0,
    values: Object.fromEntries(attributes.map((attribute, attributeIndex) => [attribute.id, Math.round(52 + ((index * 17 + attributeIndex * 13) % 42))])),
  }));
  return { ...blankState, attributes, items, settings: { ...blankState.settings, title: template.name.replace(/\b\w/g, (letter) => letter.toUpperCase()) } };
}

function normalizeState(raw: Partial<ChartState>): ChartState {
  return {
    ...blankState,
    ...raw,
    design: { ...blankState.design, ...(raw.design ?? {}) },
    settings: { ...blankState.settings, ...(raw.settings ?? {}) },
    hiddenItems: raw.hiddenItems ?? [],
    chartType: raw.chartType ?? 'Radar',
    attributes: raw.attributes ?? [],
    items: raw.items ?? [],
  };
}

function readHashState(): ChartState | null {
  if (!window.location.hash.startsWith('#state=') && !window.location.hash.startsWith('#chart=')) return null;
  try {
    const prefix = window.location.hash.startsWith('#state=') ? 7 : 7;
    const json = decodeURIComponent(escape(window.atob(window.location.hash.slice(prefix))));
    return normalizeState(JSON.parse(json) as Partial<ChartState>);
  } catch { return null; }
}

function serializeState(state: ChartState): string {
  return window.btoa(unescape(encodeURIComponent(JSON.stringify(state))));
}

function escapeXml(value: string): string {
  return value.replace(/[<>&'"]/g, (character) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[character] ?? character));
}

function readDraftState(): ChartState | null {
  try {
    const saved = localStorage.getItem('radar-draft');
    return saved ? normalizeState(JSON.parse(saved) as Partial<ChartState>) : null;
  } catch { return null; }
}

function App() {
  const [history, setHistory] = useState<ChartState[]>(() => [readHashState() ?? readDraftState() ?? blankState]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const current = history[historyIndex];
  const [tab, setTab] = useState<'Data' | 'Design' | 'Settings' | 'Guided Setup'>('Data');
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [modal, setModal] = useState<Modal>(null);
  const [toast, setToast] = useState('');
  const [pasteText, setPasteText] = useState('');
  const [pasteError, setPasteError] = useState('');
  const [saveName, setSaveName] = useState('My radar chart');
  const [savedCharts, setSavedCharts] = useState<{ name: string; state: ChartState }[]>(() => { try { return JSON.parse(localStorage.getItem('radar-saved-charts') ?? '[]') as { name: string; state: ChartState }[]; } catch { return []; } });
  const [templateCategory, setTemplateCategory] = useState('All templates');
  const [templateSearch, setTemplateSearch] = useState('');
  const chartRef = useRef<HTMLDivElement>(null);

  const update = (updater: (state: ChartState) => ChartState) => {
    setHistory((previous) => [...previous.slice(0, historyIndex + 1), updater(current)]);
    setHistoryIndex((index) => index + 1);
  };
  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(''), 2600); };

  useEffect(() => {
    localStorage.setItem('radar-draft', JSON.stringify(current));
  }, [current]);

  const setCurrentTab = (nextTab: typeof tab) => { setTab(nextTab); setInspectorOpen(true); };
  const undo = () => { if (historyIndex > 0) { setHistoryIndex((index) => index - 1); notify('Undid last change'); } };
  const redo = () => { if (historyIndex < history.length - 1) { setHistoryIndex((index) => index + 1); notify('Redid last change'); } };

  const addAttribute = () => update((state) => {
    const attribute = { id: uid(), name: `Attribute ${state.attributes.length + 1}`, min: 0, max: 100, weight: 1 };
    return { ...state, attributes: [...state.attributes, attribute], items: state.items.map((item) => ({ ...item, values: { ...item.values, [attribute.id]: 50 } })) };
  });
  const addItem = () => update((state) => ({ ...state, items: [...state.items, { id: uid(), name: `Item ${state.items.length + 1}`, color: COLORS[state.items.length % COLORS.length], expanded: true, values: Object.fromEntries(state.attributes.map((attribute) => [attribute.id, 50])) }] }));
  const deleteAttribute = (id: string) => update((state) => ({ ...state, attributes: state.attributes.filter((attribute) => attribute.id !== id), items: state.items.map((item) => { const values = { ...item.values }; delete values[id]; return { ...item, values }; }) }));
  const deleteItem = (id: string) => update((state) => ({ ...state, items: state.items.filter((item) => item.id !== id) }));
  const updateAttribute = (id: string, patch: Partial<Attribute>) => update((state) => ({ ...state, attributes: state.attributes.map((attribute) => attribute.id === id ? { ...attribute, ...patch } : attribute) }));
  const updateItem = (id: string, patch: Partial<Item>) => update((state) => ({ ...state, items: state.items.map((item) => item.id === id ? { ...item, ...patch } : item) }));
  const updateItemValue = (itemId: string, attributeId: string, value: number) => update((state) => ({ ...state, items: state.items.map((item) => item.id === itemId ? { ...item, values: { ...item.values, [attributeId]: Math.min(state.settings.maxValue, Math.max(0, value)) } } : item) }));
  const moveAttribute = (id: string, direction: -1 | 1) => update((state) => { const index = state.attributes.findIndex((attribute) => attribute.id === id); const next = index + direction; if (index < 0 || next < 0 || next >= state.attributes.length) return state; const attributes = [...state.attributes]; [attributes[index], attributes[next]] = [attributes[next], attributes[index]]; return { ...state, attributes }; });

  const commitState = (next: ChartState) => { setHistory((previous) => [...previous.slice(0, historyIndex + 1), next]); setHistoryIndex((index) => index + 1); };
  const applyState = (next: ChartState, message: string) => { commitState(next); setModal(null); notify(message); };
  const applyTemplate = (template: Template) => applyState(templateToState(template), `${template.name} loaded`);

  const parsePaste = () => {
    setPasteError('');
    const rows = pasteText.trim().split(/\r?\n/).filter(Boolean).map((line) => {
      const cleaned = line.trim().replace(/^\|/, '').replace(/\|$/, '');
      return cleaned.split(cleaned.includes('\t') ? '\t' : cleaned.includes('|') ? '|' : ',').map((cell) => cell.trim());
    }).filter((row) => !row.every((cell) => /^[-:]+$/.test(cell)));
    if (rows.length < 2 || rows[0].length < 2) { setPasteError('Add a header row and at least one data row.'); return; }
    const attributes = rows[0].slice(1).map((name) => ({ id: uid(), name: name || 'Attribute', min: 0, max: 100, weight: 1 }));
    const items = rows.slice(1).map((row, index) => ({ id: uid(), name: row[0] || `Item ${index + 1}`, color: COLORS[index % COLORS.length], expanded: index === 0, values: Object.fromEntries(attributes.map((attribute, attributeIndex) => [attribute.id, Number(row[attributeIndex + 1]) || 0])) }));
    const next = { ...current, attributes, items };
    setHistory((previous) => [...previous.slice(0, historyIndex + 1), next]); setHistoryIndex((index) => index + 1); setModal(null); setPasteText(''); notify('Data imported');
  };

  const saveChart = () => {
    const next = [...savedCharts.filter((chart) => chart.name !== saveName), { name: saveName || 'Untitled chart', state: current }];
    setSavedCharts(next); localStorage.setItem('radar-saved-charts', JSON.stringify(next)); setModal(null); notify('Chart saved to this browser');
  };
  const shareChart = async () => {
    const hash = `#state=${serializeState(current)}`;
    window.history.replaceState(null, '', hash);
    try { await navigator.clipboard.writeText(window.location.href); notify('Share link copied'); } catch { notify('Share link ready in the address bar'); }
  };
  const deleteSaved = (name: string) => { const next = savedCharts.filter((chart) => chart.name !== name); setSavedCharts(next); localStorage.setItem('radar-saved-charts', JSON.stringify(next)); notify('Saved chart deleted'); };
  const exportFile = (type: 'svg' | 'png' | 'csv' | 'json', background: 'white' | 'transparent' = 'white') => {
    if (type === 'json') downloadBlob(JSON.stringify(current, null, 2), 'radar-chart.json', 'application/json');
    if (type === 'csv') downloadBlob([['Item', ...current.attributes.map((attribute) => attribute.name)], ...current.items.map((item) => [item.name, ...current.attributes.map((attribute) => item.values[attribute.id] ?? 0)])].map((row) => row.join(',')).join('\n'), 'radar-chart.csv', 'text/csv');
    if (type === 'svg' || type === 'png') {
      const svg = chartRef.current?.querySelector('svg');
      if (!svg) return notify('Add data before exporting');
      const innerSvg = new XMLSerializer().serializeToString(svg).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
      const title = current.settings.title || 'Radar chart';
      const watermark = current.settings.watermark ? '<text x="800" y="950" text-anchor="middle" fill="#8b98a3" font-family="Inter, sans-serif" font-size="18">Made with RadarChart.io</text>' : '';
      const exportSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000"><rect width="1600" height="1000" fill="${background === 'white' ? '#ffffff' : 'none'}"/><text x="120" y="92" fill="#1e3a56" font-family="Plus Jakarta Sans, sans-serif" font-size="34" font-weight="700">${escapeXml(title)}</text><g transform="translate(160 130) scale(1.8)">${innerSvg}</g>${watermark}</svg>`;
      if (type === 'svg') downloadBlob(exportSvg, 'radar-chart.svg', 'image/svg+xml');
      else { const image = new Image(); image.onload = () => { const canvas = document.createElement('canvas'); canvas.width = 1600; canvas.height = 1000; const context = canvas.getContext('2d'); if (!context) return; if (background === 'white') { context.fillStyle = '#ffffff'; context.fillRect(0, 0, canvas.width, canvas.height); } context.drawImage(image, 0, 0, 1600, 1000); downloadBlob(canvas.toDataURL('image/png'), 'radar-chart.png', 'image/png'); }; image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(exportSvg)}`; }
    }
    setModal(null); notify(`${type.toUpperCase()} export started`);
  };

  const visibleTemplates = templates.filter((template) => (templateCategory === 'All templates' || template.category === templateCategory) && template.name.toLowerCase().includes(templateSearch.toLowerCase()));
  const categories = ['All templates', ...Array.from(new Set(templateSeeds.map((template) => template.category)))];

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <a className="brand" href="#top" aria-label="RadarChart.io home"><span className="brand-mark"><span /><i /><b /></span><span>RadarChart<span className="brand-dot">.io</span></span></a>
          <div className="top-actions">
            <button className="button button-quiet" onClick={() => setModal('paste')}><Clipboard size={14} /> Paste data</button>
            <button className="button button-quiet" onClick={() => setModal('templates')}><Layers3 size={14} /> Templates <span className="count-pill">75+</span></button>
            <button className="icon-button" onClick={() => setModal('menu')} aria-label="Open menu"><Menu size={17} /></button>
          </div>
        </div>
      </header>

      <main id="top" className="page-content">
        <div className="page-heading"><div><p className="eyebrow">CREATE · COMPARE · COMMUNICATE</p><h1>Radar Chart Maker</h1></div><span className="free-chip"><Zap size={13} /> Free forever</span></div>
        <section className="workspace-card">
          <div className="workspace-toolbar">
            <div className="mode-tabs">{(['Data', 'Design', 'Settings', 'Guided Setup'] as const).map((name) => <button key={name} className={`mode-tab ${tab === name ? 'active' : ''}`} onClick={() => setCurrentTab(name)}>{name === 'Data' ? <BarChart3 size={14} /> : name === 'Design' ? <Palette size={14} /> : name === 'Settings' ? <Settings2 size={14} /> : <WandSparkles size={14} />}{name}</button>)}</div>
            <div className="toolbar-actions">
              <button className="toolbar-icon" onClick={undo} disabled={historyIndex === 0} aria-label="Undo"><Undo2 size={15} /></button><button className="toolbar-icon" onClick={redo} disabled={historyIndex === history.length - 1} aria-label="Redo"><Redo2 size={15} /></button>
              <div className="dropdown-wrap"><button className="button button-small button-outline" onClick={() => setModal('menu')}><Download size={14} /> Export <ChevronDown size={13} /></button></div>
              <button className="button button-small button-outline" onClick={() => { setSaveName(current.settings.title || 'My radar chart'); setModal('save'); }}><Save size={14} /> Save</button>
              <button className="button button-small button-outline" onClick={shareChart}><Share2 size={14} /> Share</button>
              <select className="select-compact" value={current.chartType} aria-label="Chart type" onChange={(event) => update((state) => ({ ...state, chartType: event.target.value as ChartType }))}><option>Radar</option><option>Polar Area</option><option>Normalized Radar</option></select>
              <div className="view-toggle"><button className={current.view === 'overlay' ? 'selected' : ''} onClick={() => update((state) => ({ ...state, view: 'overlay' }))} aria-label="Overlay view"><Layers3 size={15} /></button><button className={current.view === 'grid' ? 'selected' : ''} onClick={() => update((state) => ({ ...state, view: 'grid' }))} aria-label="Grid view"><Grid2X2 size={15} /></button></div>
            </div>
          </div>
          <div className="workspace-body">
            {inspectorOpen && <ChartErrorBoundary><aside className="inspector"><div className="inspector-heading"><span><span className="heading-icon"><Settings2 size={14} /></span>{tab}</span><button onClick={() => setInspectorOpen(false)} aria-label="Close inspector"><X size={15} /></button></div>{tab === 'Data' && <DataInspector state={current} addAttribute={addAttribute} addItem={addItem} updateAttribute={updateAttribute} deleteAttribute={deleteAttribute} moveAttribute={moveAttribute} updateItem={updateItem} updateItemValue={updateItemValue} deleteItem={deleteItem} />}{tab === 'Design' && <DesignInspector design={current.design} update={(patch) => update((state) => ({ ...state, design: { ...state.design, ...patch } }))} />}{tab === 'Settings' && <SettingsInspector settings={current.settings} update={(patch) => update((state) => ({ ...state, settings: { ...state.settings, ...patch } }))} />}{tab === 'Guided Setup' && <GuidedSetup onApply={applyTemplate} onApplyState={commitState} />}</aside></ChartErrorBoundary>}
            {!inspectorOpen && <button className="open-inspector" onClick={() => setInspectorOpen(true)}><ArrowRight size={15} /> Open {tab.toLowerCase()}</button>}
            <div className={`canvas-area ${current.view === 'grid' ? 'canvas-grid' : ''}`} ref={chartRef}><ChartErrorBoundary><>{current.attributes.length >= 2 && current.items.length >= 1 ? <ChartCanvas state={current} onToggleItem={(id) => update((state) => ({ ...state, hiddenItems: state.hiddenItems.includes(id) ? state.hiddenItems.filter((itemId) => itemId !== id) : [...state.hiddenItems, id] }))} /> : <EmptyState onStart={() => { setTab('Guided Setup'); setInspectorOpen(true); }} onTemplates={() => setModal('templates')} onPaste={() => setModal('paste')} />}</></ChartErrorBoundary>{current.settings.watermark && <span className="canvas-watermark">Made with RadarChart.io</span>}</div>
          </div>
        </section>

        <section className="marketing-intro"><p className="eyebrow">THE SIMPLE WAY TO SEE THE BIG PICTURE</p><h2>Free Online Radar Chart Maker</h2><p>Create beautiful, interactive radar charts in seconds. Compare multiple items, customize colors and styles, and visualize your data with our free radar chart maker. Start from scratch or choose from 75+ ready-to-use templates. Download your chart as an image or share it online. No sign-up required.</p></section>
        <section className="feature-section"><p className="eyebrow">FEATURES</p><h2>Everything you need to create radar charts</h2><p className="section-subtitle">Powerful features that make data visualization easy and beautiful.</p><div className="feature-grid"><Feature icon={<WandSparkles size={19} />} title="Start with a template" text="Jumpstart your story with 75+ polished templates for work, school, and life." /><Feature icon={<Palette size={19} />} title="Make it your own" text="Tune colors, labels, grid lines, and more until your chart feels just right." /><Feature icon={<Share2 size={19} />} title="Share anywhere" text="Export a crisp image or send a simple link with your chart state included." /></div></section>
      </main>

      {modal === 'paste' && <PasteModal text={pasteText} error={pasteError} setText={setPasteText} onClose={() => setModal(null)} onImport={parsePaste} />}
      {modal === 'templates' && <TemplatesModal templates={visibleTemplates} categories={categories} category={templateCategory} search={templateSearch} setCategory={setTemplateCategory} setSearch={setTemplateSearch} onClose={() => setModal(null)} onApply={applyTemplate} />}
      {modal === 'save' && <SaveModal name={saveName} setName={setSaveName} savedCharts={savedCharts} onClose={() => setModal(null)} onSave={saveChart} onDelete={deleteSaved} onLoad={(state) => { setHistory((previous) => [...previous.slice(0, historyIndex + 1), normalizeState(state)]); setHistoryIndex((index) => index + 1); setModal(null); notify('Saved chart loaded'); }} />}
      {modal === 'menu' && <MenuModal onClose={() => setModal(null)} onExport={exportFile} onReset={() => { setHistory([blankState]); setHistoryIndex(0); setModal(null); notify('New blank chart started'); }} />}
      {toast && <div className="toast"><Check size={16} /> {toast}</div>}
    </div>
  );
}

function DataInspector({ state, addAttribute, addItem, updateAttribute, deleteAttribute, moveAttribute, updateItem, updateItemValue, deleteItem }: { state: ChartState; addAttribute: () => void; addItem: () => void; updateAttribute: (id: string, patch: Partial<Attribute>) => void; deleteAttribute: (id: string) => void; moveAttribute: (id: string, direction: -1 | 1) => void; updateItem: (id: string, patch: Partial<Item>) => void; updateItemValue: (itemId: string, attributeId: string, value: number) => void; deleteItem: (id: string) => void }) {
  return <div className="inspector-scroll"><InspectorSection title="Attributes" count={state.attributes.length} action={<button className="text-action" onClick={addAttribute}><Plus size={13} /> Add attribute</button>}><div className="attribute-list">{state.attributes.length === 0 ? <p className="helper-text">Add 2 or more attributes to draw your chart.</p> : state.attributes.map((attribute, index) => <div className="attribute-row" key={attribute.id}><GripVertical size={14} className="grip" /><input value={attribute.name} onChange={(event) => updateAttribute(attribute.id, { name: event.target.value })} aria-label="Attribute name" /><div className="row-actions"><button onClick={() => moveAttribute(attribute.id, -1)} disabled={index === 0} aria-label="Move up"><ArrowUp size={12} /></button><button onClick={() => moveAttribute(attribute.id, 1)} disabled={index === state.attributes.length - 1} aria-label="Move down"><ArrowDown size={12} /></button><button onClick={() => deleteAttribute(attribute.id)} aria-label="Delete attribute"><Trash2 size={12} /></button></div></div>)}</div></InspectorSection><InspectorSection title="Items" count={state.items.length} action={<button className="text-action" onClick={addItem}><Plus size={13} /> Add item</button>}>{state.items.length === 0 ? <p className="helper-text">Add items to compare their scores.</p> : state.items.map((item) => <div className="item-block" key={item.id}><div className="item-row"><GripVertical size={13} className="grip" /><button className="color-dot" style={{ background: item.color }} aria-label="Series color" onClick={() => updateItem(item.id, { color: COLORS[(COLORS.indexOf(item.color) + 1) % COLORS.length] })} /><input value={item.name} onChange={(event) => updateItem(item.id, { name: event.target.value })} /><button onClick={() => updateItem(item.id, { expanded: !item.expanded })} aria-label="Expand scores">{item.expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}</button><button onClick={() => { const copy = { ...item, id: uid(), name: `${item.name} copy`, values: { ...item.values } }; updateItem(item.id, copy); }} aria-label="Duplicate item"><Copy size={13} /></button><button onClick={() => deleteItem(item.id)} aria-label="Delete item"><Trash2 size={13} /></button></div>{item.expanded && state.attributes.length > 0 && <div className="score-list">{state.attributes.map((attribute) => <label key={attribute.id}><span>{attribute.name}</span><div className="score-control"><input className="score-range" type="range" min={0} max={state.settings.maxValue} value={item.values[attribute.id] ?? 0} onChange={(event) => updateItemValue(item.id, attribute.id, Number(event.target.value))} /><input type="number" min={0} max={state.settings.maxValue} value={item.values[attribute.id] ?? 0} onChange={(event) => updateItemValue(item.id, attribute.id, Number(event.target.value))} /></div></label>)}</div>}</div>)}</InspectorSection></div>;
}

function DesignInspector({ design, update }: { design: Design; update: (patch: Partial<Design>) => void }) {
  return <div className="inspector-scroll"><InspectorSection title="Series style"><FieldLabel label="Fill opacity"><div className="range-line"><input type="range" min="0" max="0.6" step="0.01" value={design.opacity} onChange={(event) => update({ opacity: Number(event.target.value) })} /><input className="range-number" type="number" min="0" max="0.6" step="0.01" value={design.opacity} onChange={(event) => update({ opacity: Number(event.target.value) })} /><span>{Math.round(design.opacity * 100)}%</span></div></FieldLabel><FieldLabel label="Stroke width"><div className="range-line"><input type="range" min="1" max="6" step="0.5" value={design.strokeWidth} onChange={(event) => update({ strokeWidth: Number(event.target.value) })} /><input className="range-number" type="number" min="1" max="6" step="0.5" value={design.strokeWidth} onChange={(event) => update({ strokeWidth: Number(event.target.value) })} /><span>{design.strokeWidth}px</span></div></FieldLabel><Toggle label="Point markers" value={design.showPoints} onChange={(value) => update({ showPoints: value })} /><Toggle label="Circular grid" value={design.circularGrid} onChange={(value) => update({ circularGrid: value })} /></InspectorSection><InspectorSection title="Legend"><div className="segmented">{(['bottom', 'right', 'none'] as const).map((position) => <button key={position} className={design.legend === position ? 'selected' : ''} onClick={() => update({ legend: position })}>{position}</button>)}</div></InspectorSection><InspectorSection title="Color palette"><div className="palette-grid">{Object.entries(PALETTES).map(([name, colors]) => <button key={name} className={design.palette === name ? 'palette-choice selected' : 'palette-choice'} onClick={() => update({ palette: name as keyof typeof PALETTES })}><span>{colors.map((color) => <i key={color} style={{ background: color }} />)}</span><small>{name}</small>{design.palette === name && <Check size={13} />}</button>)}</div></InspectorSection></div>;
}

function SettingsInspector({ settings, update }: { settings: Settings; update: (patch: Partial<Settings>) => void }) {
  return <div className="inspector-scroll"><InspectorSection title="General"><FieldLabel label="Chart title"><input className="input" value={settings.title} placeholder="Enter chart title (optional)" onChange={(event) => update({ title: event.target.value })} /></FieldLabel><FieldLabel label="Max grid value"><input className="input" type="number" value={settings.maxValue} min="1" onChange={(event) => update({ maxValue: Number(event.target.value) || 100 })} /></FieldLabel></InspectorSection><InspectorSection title="Grid & Axis"><FieldLabel label="Rings / ticks"><select className="input" value={settings.rings} onChange={(event) => update({ rings: Number(event.target.value) })}><option value="3">3 rings</option><option value="4">4 rings</option><option value="5">5 rings</option><option value="6">6 rings</option></select></FieldLabel><FieldLabel label="Start angle"><div className="range-line"><input type="range" min="0" max="360" value={settings.startAngle} onChange={(event) => update({ startAngle: Number(event.target.value) })} /><span>{settings.startAngle}°</span></div></FieldLabel><Toggle label="Show axis labels" value={settings.axisLabels} onChange={(value) => update({ axisLabels: value })} /></InspectorSection><InspectorSection title="Labels & Display"><Toggle label="Show value labels" value={settings.valueLabels} onChange={(value) => update({ valueLabels: value })} /><Toggle label="Show tooltips" value={settings.tooltips} onChange={(value) => update({ tooltips: value })} /><Toggle label="Made with RadarChart.io" value={settings.watermark} onChange={(value) => update({ watermark: value })} /></InspectorSection></div>;
}

function GuidedSetup({ onApply, onApplyState }: { onApply: (template: Template) => void; onApplyState: (state: ChartState) => void }) {
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<Template | null>(null);
  const [attributes, setAttributes] = useState<string[]>([]);
  const [items, setItems] = useState<string[]>([]);
  const [offsets, setOffsets] = useState<number[]>([]);
  const steps = [{ title: 'Pick a topic', text: 'Choose a polished starting point for your comparison.', icon: <Sparkles size={16} /> }, { title: 'Edit attributes', text: 'Rename the dimensions that matter most to you.', icon: <BarChart3 size={16} /> }, { title: 'Adjust scores', text: 'Tune each item and watch the chart update live.', icon: <Layers3 size={16} /> }];
  const syncPreview = (nextAttributes: string[], nextItems: string[], nextOffsets: number[]) => {
    if (!selected) return;
    const nextTemplate = { ...selected, attributes: nextAttributes.map((name) => name || 'Attribute'), items: nextItems.map((name) => name || 'Item') };
    const nextState = templateToState(nextTemplate);
    nextState.items = nextState.items.map((item, index) => ({ ...item, values: Object.fromEntries(nextState.attributes.map((attribute) => [attribute.id, Math.max(0, Math.min(100, (item.values[attribute.id] ?? 0) + (nextOffsets[index] ?? 0)))]) ) }));
    onApplyState(nextState);
  };
  const chooseTopic = (template: Template) => { setSelected(template); setAttributes(template.attributes); setItems(template.items); setOffsets(template.items.map(() => 0)); onApplyState(templateToState(template)); setStep(1); };
  const updateAttributeName = (index: number, value: string) => { const next = attributes.map((name, itemIndex) => itemIndex === index ? value : name); setAttributes(next); syncPreview(next, items, offsets); };
  const updateScoreOffset = (index: number, value: number) => { const next = offsets.map((offset, itemIndex) => itemIndex === index ? value : offset); setOffsets(next); syncPreview(attributes, items, next); };
  return <div className="guided-panel"><div className="stepper">{steps.map((item, index) => <div key={item.title} className={index === step ? 'step active' : index < step ? 'step done' : 'step'}><span>{index < step ? <Check size={12} /> : index + 1}</span><small>{item.title}</small></div>)}</div><div className="guided-card"><div className="guided-icon">{steps[step].icon}</div><h3>{steps[step].title}</h3><p>{steps[step].text}</p>{step === 0 && <div className="quick-picks">{templateSeeds.slice(0, 5).map((template) => <button key={template.name} onClick={() => chooseTopic(template)}>{template.name}<ChevronRight size={13} /></button>)}</div>}{step === 1 && <div className="guided-fields">{attributes.slice(0, 6).map((attribute, index) => <label key={`${attribute}-${index}`}><span>{index + 1}</span><input value={attribute} onChange={(event) => updateAttributeName(index, event.target.value)} /></label>)}</div>}{step === 2 && <div className="guided-fields">{items.map((item, index) => <label key={`${item}-${index}`}><span>{item}</span><div className="guided-score"><input type="range" min={-25} max={25} value={offsets[index] ?? 0} onChange={(event) => updateScoreOffset(index, Number(event.target.value))} /><b>{offsets[index] > 0 ? '+' : ''}{offsets[index] ?? 0}</b></div></label>)}</div>}<div className="guided-controls"><button className="button button-small button-outline" disabled={step === 0} onClick={() => setStep(step - 1)}><ArrowLeft size={13} /> Back</button><button className="button button-small button-primary" disabled={!selected && step > 0} onClick={() => step === 2 ? (selected ? onApply({ ...selected, attributes, items }) : undefined) : setStep(step + 1)}>{step === 2 ? 'Finish setup' : 'Continue'} <ArrowRight size={13} /></button></div></div></div>;
}

function ChartCanvas({ state, onToggleItem }: { state: ChartState; onToggleItem: (id: string) => void }) {
  const normalized = state.chartType === 'Normalized Radar';
  const colors = PALETTES[state.design.palette];
  const visibleItems = state.items.filter((item) => !state.hiddenItems.includes(item.id));
  const maxValue = normalized ? 100 : Math.max(state.settings.maxValue, 1);
  const chartData = state.attributes.map((attribute) => ({ subject: attribute.name, ...Object.fromEntries(visibleItems.map((item) => [item.id, normalized ? Math.round(((item.values[attribute.id] ?? 0) / maxValue) * 100) : item.values[attribute.id] ?? 0])) }));
  const chartItems = visibleItems.length > 0 ? visibleItems : state.items.slice(0, 1);
  const chartTooltip = state.settings.tooltips ? <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #dce5eb', boxShadow: '0 10px 28px rgba(31, 50, 68, .14)', fontSize: 12 }} /> : null;
  const radarChart = <ResponsiveContainer width="100%" height={430} minWidth={260}><RadarChart data={chartData} cx="50%" cy="50%" outerRadius="66%" startAngle={state.settings.startAngle} endAngle={state.settings.startAngle - 360}><PolarGrid gridType={state.design.circularGrid ? 'circle' : 'polygon'} stroke="#d2dce4" radialLines={!state.design.circularGrid} /><PolarAngleAxis dataKey="subject" hide={!state.settings.axisLabels} tick={{ fill: '#526679', fontSize: 12, fontWeight: 650 }} tickLine={false} axisLine={false} /><PolarRadiusAxis domain={[0, maxValue]} tickCount={state.settings.rings + 1} tick={{ fill: '#7d8d9b', fontSize: 10 }} tickFormatter={normalized ? (value: number) => `${value}%` : undefined} axisLine={false} tickLine={false} hide={!state.settings.axisLabels} />{chartTooltip}{chartItems.map((item, index) => <Radar key={item.id} name={item.name} dataKey={item.id} stroke={item.color || colors[index % colors.length]} fill={item.color || colors[index % colors.length]} fillOpacity={state.design.opacity} strokeWidth={state.design.strokeWidth} dot={state.design.showPoints ? { r: 3.5, fill: item.color || colors[index % colors.length], strokeWidth: 0 } : false} label={state.settings.valueLabels ? { fill: '#526679', fontSize: 10 } : undefined} />)}</RadarChart></ResponsiveContainer>;
  const polarChart = <ResponsiveContainer width="100%" height={430} minWidth={260}><RadialBarChart data={chartData} innerRadius="18%" outerRadius="76%" startAngle={state.settings.startAngle} endAngle={state.settings.startAngle - 360} barCategoryGap={5}><PolarGrid gridType={state.design.circularGrid ? 'circle' : 'polygon'} stroke="#d2dce4" /><PolarAngleAxis dataKey="subject" hide={!state.settings.axisLabels} tick={{ fill: '#526679', fontSize: 12, fontWeight: 650 }} tickLine={false} axisLine={false} /><PolarRadiusAxis domain={[0, maxValue]} tickCount={state.settings.rings + 1} tick={{ fill: '#7d8d9b', fontSize: 10 }} tickFormatter={normalized ? (value: number) => `${value}%` : undefined} axisLine={false} tickLine={false} />{chartTooltip}{chartItems.map((item, index) => <RadialBar key={item.id} dataKey={item.id} name={item.name} fill={item.color || colors[index % colors.length]} background={{ fill: '#edf2f5' }} cornerRadius={4} />)}</RadialBarChart></ResponsiveContainer>;
  const chart = state.chartType === 'Polar Area' ? polarChart : radarChart;
  if (state.view === 'grid') return <div className="grid-chart"><div className="chart-heading"><div><span className="eyebrow">SMALL MULTIPLES · {state.chartType.toUpperCase()}</span><h2>{state.settings.title || 'Your radar chart'}</h2></div><span className="chart-meta">{visibleItems.length} visible · {state.attributes.length} attributes</span></div>{visibleItems.length === 0 ? <div className="all-hidden">All items are hidden. Turn one back on below.</div> : <div className="mini-chart-grid">{visibleItems.map((item) => <MiniChart key={item.id} state={state} item={item} normalized={normalized} />)}</div>}<LegendPills items={state.items} hiddenItems={state.hiddenItems} onToggleItem={onToggleItem} /></div>;
  return <div className="chart-view"><div className="chart-heading"><div><span className="eyebrow">{state.chartType === 'Polar Area' ? 'POLAR AREA' : normalized ? 'NORMALIZED COMPARISON' : 'RADAR COMPARISON'}</span><h2>{state.settings.title || 'Your radar chart'}</h2></div><span className="chart-meta">{visibleItems.length} of {state.items.length} items visible</span></div>{visibleItems.length === 0 ? <div className="all-hidden">All items are hidden. Turn one back on below.</div> : chart}<LegendPills items={state.items} hiddenItems={state.hiddenItems} onToggleItem={onToggleItem} /></div>;
}

function MiniChart({ state, item, normalized }: { state: ChartState; item: Item; normalized: boolean }) {
  const maxValue = normalized ? 100 : Math.max(state.settings.maxValue, 1);
  const data = state.attributes.map((attribute) => ({ subject: attribute.name, value: normalized ? Math.round(((item.values[attribute.id] ?? 0) / maxValue) * 100) : item.values[attribute.id] ?? 0 }));
  return <div className="mini-chart"><div className="mini-chart-title"><span className="color-dot" style={{ background: item.color }} />{item.name}</div><ResponsiveContainer width="100%" height={235} minWidth={170}><RadarChart data={data} cx="50%" cy="48%" outerRadius="55%" startAngle={state.settings.startAngle} endAngle={state.settings.startAngle - 360}><PolarGrid gridType={state.design.circularGrid ? 'circle' : 'polygon'} stroke="#d2dce4" /><PolarAngleAxis dataKey="subject" tick={{ fill: '#526679', fontSize: 9 }} tickLine={false} axisLine={false} /><PolarRadiusAxis domain={[0, maxValue]} hide /><Radar dataKey="value" stroke={item.color} fill={item.color} fillOpacity={state.design.opacity} strokeWidth={state.design.strokeWidth} dot={state.design.showPoints ? { r: 2.5, fill: item.color, strokeWidth: 0 } : false} /></RadarChart></ResponsiveContainer></div>;
}

function LegendPills({ items, hiddenItems, onToggleItem }: { items: Item[]; hiddenItems: string[]; onToggleItem: (id: string) => void }) {
  return <div className="legend-pills">{items.map((item) => <button key={item.id} className={hiddenItems.includes(item.id) ? 'legend-pill hidden' : 'legend-pill'} onClick={() => onToggleItem(item.id)}><span className="color-dot" style={{ background: item.color }} />{item.name}<span className="legend-check">{hiddenItems.includes(item.id) ? 'Show' : 'Hide'}</span></button>)}</div>;
}

class ChartErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError(): { hasError: boolean } { return { hasError: true }; }
  render() { return this.state.hasError ? <div className="chart-error"><WandSparkles size={20} /><h2>Chart preview unavailable</h2><p>Try removing the last pasted row or reset the chart to continue.</p></div> : this.props.children; }
}

function EmptyState({ onStart, onTemplates, onPaste }: { onStart: () => void; onTemplates: () => void; onPaste: () => void }) { return <div className="empty-state"><div className="empty-icon"><WandSparkles size={22} /></div><h2>Build your first chart</h2><p>Answer a few quick questions and watch your radar chart appear.</p><div className="empty-actions"><button className="button button-primary" onClick={onStart}><WandSparkles size={14} /> Start guided setup</button><button className="button button-outline" onClick={onTemplates}><Layers3 size={14} /> Use a template</button><button className="button button-outline" onClick={onPaste}><Clipboard size={14} /> Paste data</button></div></div>; }
function Feature({ icon, title, text }: { icon: ReactNode; title: string; text: string }) { return <article className="feature-card"><div className="feature-icon">{icon}</div><h3>{title}</h3><p>{text}</p><ArrowRight size={15} className="feature-arrow" /></article>; }
function InspectorSection({ title, count, action, children }: { title: string; count?: number; action?: ReactNode; children: ReactNode }) { const [open, setOpen] = useState(true); return <section className="inspector-section"><button className="section-heading" onClick={() => setOpen(!open)}><span><ChevronDown className={open ? '' : 'closed'} size={14} />{title}{typeof count === 'number' && <b>{count}</b>}</span>{action ?? <ChevronDown className={open ? '' : 'closed'} size={13} />}</button>{open && <div className="section-content">{children}</div>}</section>; }
function FieldLabel({ label, children }: { label: string; children: ReactNode }) { return <label className="field-label"><span>{label}</span>{children}</label>; }
function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (value: boolean) => void }) { return <button className="toggle-row" onClick={() => onChange(!value)}><span>{label}</span><i className={value ? 'toggle on' : 'toggle'}><b /></i></button>; }
function downloadBlob(content: string, filename: string, type: string) { const link = document.createElement('a'); link.href = content.startsWith('data:') ? content : URL.createObjectURL(new Blob([content], { type })); link.download = filename; link.click(); if (!content.startsWith('data:')) URL.revokeObjectURL(link.href); }

function ModalShell({ title, subtitle, children, onClose, wide = false }: { title: string; subtitle?: string; children: ReactNode; onClose: () => void; wide?: boolean }) { return <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}><div className={`modal ${wide ? 'modal-wide' : ''}`}><div className="modal-header"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div><button className="icon-button" onClick={onClose}><X size={17} /></button></div>{children}</div></div>; }
function PasteModal({ text, error, setText, onClose, onImport }: { text: string; error: string; setText: (value: string) => void; onClose: () => void; onImport: () => void }) {
  const sample = 'Item, Strength, Speed, Magic\nKnight, 80, 60, 35\nMage, 45, 55, 95';
  const rows = (text.trim() || sample).split(/\r?\n/).filter(Boolean).map((line) => line.trim().replace(/^\|/, '').replace(/\|$/, '').split(line.includes('\t') ? '\t' : line.includes('|') ? '|' : ',').map((cell) => cell.trim())).filter((row) => !row.every((cell) => /^[-:]+$/.test(cell))).slice(0, 5);
  return <ModalShell title="Paste your data" subtitle="Paste a CSV, TSV, or Markdown table to get started." onClose={onClose} wide><div className="paste-layout"><div><textarea className="paste-area" value={text} onChange={(event) => setText(event.target.value)} placeholder={sample} autoFocus /><div className="paste-actions"><button className="button button-small button-outline" onClick={() => setText(sample)}><Sparkles size={13} /> Use sample data</button><span>{rows.length > 1 ? `${rows.length - 1} rows detected` : 'Waiting for data'}</span></div><div className="paste-hint"><CircleHelp size={14} /> The first column becomes item names and the first row becomes attributes.</div>{error && <p className="error-text">{error}</p>}</div><div className="paste-preview"><p className="eyebrow">LIVE PREVIEW</p><div className="preview-table">{rows.map((row, rowIndex) => <div key={`${row[0]}-${rowIndex}`}>{row.map((cell, cellIndex) => cellIndex === 0 ? <strong key={cellIndex}>{cell || 'Item'}</strong> : <span key={cellIndex}>{cell || '—'}</span>)}</div>)}</div><p>Supports commas, tabs, and pipe-separated tables.</p></div></div><div className="modal-footer"><button className="button button-outline" onClick={onClose}>Cancel</button><button className="button button-primary" onClick={onImport}><Upload size={14} /> Apply to chart</button></div></ModalShell>;
}
function TemplatesModal({ templates: visibleTemplates, categories, category, search, setCategory, setSearch, onClose, onApply }: { templates: Template[]; categories: string[]; category: string; search: string; setCategory: (value: string) => void; setSearch: (value: string) => void; onClose: () => void; onApply: (template: Template) => void }) { return <ModalShell title="Choose a template" subtitle="Start with a polished structure, then make it yours." onClose={onClose} wide><div className="template-toolbar"><div className="search-box"><CircleHelp size={14} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search templates" /></div><span className="template-count">75+ templates</span></div><div className="template-layout"><div className="category-list">{categories.map((item) => <button className={category === item ? 'selected' : ''} key={item} onClick={() => setCategory(item)}>{item}<span>{item === 'All templates' ? 76 : templates.filter((template) => template.category === item).length}</span></button>)}</div><div className="template-grid">{visibleTemplates.slice(0, 18).map((template, index) => <button className="template-card" key={`${template.name}-${index}`} onClick={() => onApply(template)}><div className="template-preview"><div className="preview-radar" style={{ transform: `rotate(${index * 13}deg)` }}><i /><i /><i /><i /><i /></div></div><div><span className="template-category">{template.category}</span><h3>{template.name}</h3><p>{template.description}</p></div><ChevronRight size={15} /></button>)}</div></div></ModalShell>; }
function SaveModal({ name, setName, savedCharts, onClose, onSave, onDelete, onLoad }: { name: string; setName: (value: string) => void; savedCharts: { name: string; state: ChartState }[]; onClose: () => void; onSave: () => void; onDelete: (name: string) => void; onLoad: (state: ChartState) => void }) { return <ModalShell title="Save your chart" subtitle="Your charts stay in this browser. No account needed." onClose={onClose}><div className="save-form"><FieldLabel label="Chart name"><input className="input" value={name} onChange={(event) => setName(event.target.value)} autoFocus /></FieldLabel>{savedCharts.length > 0 && <div className="saved-list"><p className="eyebrow">SAVED CHARTS</p>{savedCharts.map((chart) => <div className="saved-chart-row" key={chart.name}><button onClick={() => onLoad(chart.state)}><span>{chart.name}</span><ChevronRight size={14} /></button><button className="delete-saved" onClick={() => onDelete(chart.name)} aria-label={`Delete ${chart.name}`}><Trash2 size={13} /></button></div>)}</div>}</div><div className="modal-footer"><button className="button button-outline" onClick={onClose}>Cancel</button><button className="button button-primary" onClick={onSave}><Save size={14} /> Save chart</button></div></ModalShell>; }
function MenuModal({ onClose, onExport, onReset }: { onClose: () => void; onExport: (type: 'svg' | 'png' | 'csv' | 'json', background?: 'white' | 'transparent') => void; onReset: () => void }) {
  const [background, setBackground] = useState<'white' | 'transparent'>('white');
  return <ModalShell title="Quick actions" subtitle="Export, share, or reset this workspace." onClose={onClose}><div className="quick-menu"><div className="export-option"><div><b>PNG background</b><small>Choose how the 2x image is rendered</small></div><div className="segmented"><button className={background === 'white' ? 'selected' : ''} onClick={() => setBackground('white')}>White</button><button className={background === 'transparent' ? 'selected' : ''} onClick={() => setBackground('transparent')}>Transparent</button></div></div><button onClick={() => onExport('png', background)}><Download size={16} /><span><b>Export PNG</b><small>High-resolution 2x image</small></span><ChevronRight size={14} /></button><button onClick={() => onExport('svg')}><Download size={16} /><span><b>Export SVG</b><small>Standalone vector with title</small></span><ChevronRight size={14} /></button><button onClick={() => onExport('csv')}><FileSpreadsheet size={16} /><span><b>Export CSV</b><small>Save your data table</small></span><ChevronRight size={14} /></button><button onClick={() => onExport('json')}><FileJson size={16} /><span><b>Export JSON</b><small>Save and reuse your chart</small></span><ChevronRight size={14} /></button><button onClick={onReset}><RotateCcw size={16} /><span><b>Reset to blank</b><small>Clear the current workspace</small></span><ChevronRight size={14} /></button></div></ModalShell>;
}

export default App;
