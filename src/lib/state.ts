import { PALETTE_NAMES, colorForIndex } from '@/data/palettes';
import { TEMPLATES, findTemplate } from '@/data/templates';
import type {
  Attribute,
  ChartState,
  ChartType,
  Design,
  Item,
  LegendPosition,
  PaletteName,
  SavedChart,
  Settings,
  Template,
  ViewMode,
} from '@/types';
import { clamp, toFinite, uid } from '@/lib/utils';

export const MAX_ATTRIBUTES = 16;
export const MAX_ITEMS = 12;
export const MAX_VALUE_LIMIT = 100000;

export const DEFAULT_DESIGN: Design = {
  opacity: 0.22,
  strokeWidth: 2.5,
  showPoints: true,
  circularGrid: false,
  legend: 'bottom',
  palette: 'Harbor',
};

export const DEFAULT_SETTINGS: Settings = {
  title: '',
  maxValue: 100,
  rings: 5,
  startAngle: 0,
  axisLabels: true,
  valueLabels: false,
  tooltips: true,
  watermark: true,
};

export function createBlankState(): ChartState {
  return {
    attributes: [],
    items: [],
    design: { ...DEFAULT_DESIGN },
    settings: { ...DEFAULT_SETTINGS },
    view: 'overlay',
    chartType: 'Radar',
    hiddenItems: [],
  };
}

function hashString(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** Deterministic, readable score matrix for a template (same shape every load). */
export function templateScores(template: Template, itemIndex: number, attributeIndex: number): number {
  const random = seededRandom(hashString(`${template.name}:${itemIndex}:${attributeIndex}`));
  return Math.round(40 + random() * 56);
}

export function templateToState(template: Template, base?: Partial<Design> & { chartType?: ChartType }): ChartState {
  const { chartType: nextChartType, ...designOverrides } = base ?? {};
  const design: Design = { ...DEFAULT_DESIGN, ...designOverrides };
  const attributes: Attribute[] = template.attributes.map((name) => ({ id: uid(), name }));
  const items: Item[] = template.items.map((name, itemIndex) => {
    const values: Record<string, number> = {};
    attributes.forEach((attribute, attributeIndex) => {
      values[attribute.id] = templateScores(template, itemIndex, attributeIndex);
    });
    return { id: uid(), name, color: colorForIndex(design.palette, itemIndex), values };
  });
  return {
    attributes,
    items,
    design,
    settings: { ...DEFAULT_SETTINGS, title: template.name },
    view: 'overlay',
    chartType: nextChartType ?? 'Radar',
    hiddenItems: [],
  };
}

export function starterState(): ChartState {
  const template = findTemplate('Product scorecard') ?? TEMPLATES[0];
  return templateToState(template);
}

/* ------------------------------------------------------------------ */
/* Defensive normalization (drafts, shared links, saved charts, paste) */
/* ------------------------------------------------------------------ */

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function cleanText(value: unknown, fallback: string, maxLength: number): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.replace(/\s+/g, ' ').trim();
  return (trimmed || fallback).slice(0, maxLength);
}

const HEX_COLOR = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

export function normalizeState(raw: unknown): ChartState {
  const blank = createBlankState();
  if (!isRecord(raw)) return blank;

  const designRaw = isRecord(raw.design) ? raw.design : {};
  const palette: PaletteName = PALETTE_NAMES.includes(designRaw.palette as PaletteName)
    ? (designRaw.palette as PaletteName)
    : blank.design.palette;
  const legendRaw = designRaw.legend;
  const legend: LegendPosition = legendRaw === 'right' || legendRaw === 'none' ? legendRaw : 'bottom';
  const design: Design = {
    opacity: clamp(toFinite(designRaw.opacity, blank.design.opacity), 0, 0.85),
    strokeWidth: clamp(toFinite(designRaw.strokeWidth, blank.design.strokeWidth), 0.5, 8),
    showPoints: designRaw.showPoints !== false,
    circularGrid: designRaw.circularGrid === true,
    legend,
    palette,
  };

  const settingsRaw = isRecord(raw.settings) ? raw.settings : {};
  const settings: Settings = {
    title: typeof settingsRaw.title === 'string' ? settingsRaw.title.slice(0, 120) : '',
    maxValue: clamp(toFinite(settingsRaw.maxValue, blank.settings.maxValue), 1, MAX_VALUE_LIMIT),
    rings: Math.round(clamp(toFinite(settingsRaw.rings, blank.settings.rings), 2, 10)),
    startAngle: ((Math.round(toFinite(settingsRaw.startAngle, 0)) % 360) + 360) % 360,
    axisLabels: settingsRaw.axisLabels !== false,
    valueLabels: settingsRaw.valueLabels === true,
    tooltips: settingsRaw.tooltips !== false,
    watermark: settingsRaw.watermark !== false,
  };

  const attributes: Attribute[] = [];
  const seenAttributeIds = new Set<string>();
  if (Array.isArray(raw.attributes)) {
    for (const entry of raw.attributes.slice(0, MAX_ATTRIBUTES)) {
      if (!isRecord(entry)) continue;
      let id = typeof entry.id === 'string' && entry.id.trim() ? entry.id.trim().slice(0, 40) : uid();
      if (seenAttributeIds.has(id)) id = uid();
      seenAttributeIds.add(id);
      attributes.push({ id, name: cleanText(entry.name, `Attribute ${attributes.length + 1}`, 80) });
    }
  }

  const items: Item[] = [];
  const seenItemIds = new Set<string>();
  if (Array.isArray(raw.items) && attributes.length > 0) {
    for (const entry of raw.items.slice(0, MAX_ITEMS)) {
      if (!isRecord(entry)) continue;
      let id = typeof entry.id === 'string' && entry.id.trim() ? entry.id.trim().slice(0, 40) : uid();
      if (seenItemIds.has(id)) id = uid();
      seenItemIds.add(id);
      const valuesRaw = isRecord(entry.values) ? entry.values : {};
      const values: Record<string, number> = {};
      for (const attribute of attributes) {
        const rawValue = toFinite(valuesRaw[attribute.id], 0);
        values[attribute.id] = clamp(rawValue, 0, settings.maxValue);
      }
      const color = typeof entry.color === 'string' && HEX_COLOR.test(entry.color) ? entry.color : colorForIndex(palette, items.length);
      items.push({
        id,
        name: cleanText(entry.name, `Item ${items.length + 1}`, 60),
        color,
        values,
      });
    }
  }

  const itemIds = new Set(items.map((item) => item.id));
  const hiddenItems = Array.isArray(raw.hiddenItems)
    ? raw.hiddenItems.filter((id): id is string => typeof id === 'string' && itemIds.has(id))
    : [];

  const chartType: ChartType = raw.chartType === 'Polar Area' || raw.chartType === 'Normalized Radar' ? raw.chartType : 'Radar';
  const view: ViewMode = raw.view === 'grid' ? 'grid' : 'overlay';

  return { attributes, items, design, settings, view, chartType, hiddenItems: Array.from(new Set(hiddenItems)) };
}

/* ------------------------------------------------------------------ */
/* Paste parsing: CSV, TSV, semicolon, and Markdown tables            */
/* ------------------------------------------------------------------ */

export type ParsedTable = {
  attributes: string[];
  items: { name: string; values: number[] }[];
  warnings: string[];
};

export type ParseResult = { ok: true; table: ParsedTable } | { ok: false; error: string };

export const SAMPLE_PASTE = `Item,Speed,Strength,Magic,Stealth
Knight,62,88,24,35
Mage,48,38,92,50
Rogue,86,52,30,88
Paladin,40,80,60,22`;

function splitCsvLine(line: string, delimiter: string): string[] {
  const cells: string[] = [];
  let cell = '';
  let quoted = false;
  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];
    if (quoted) {
      if (character === '"') {
        if (line[index + 1] === '"') {
          cell += '"';
          index += 1;
        } else {
          quoted = false;
        }
      } else {
        cell += character;
      }
    } else if (character === '"' && cell.trim() === '') {
      quoted = true;
      cell = '';
    } else if (character === delimiter) {
      cells.push(cell.trim());
      cell = '';
    } else {
      cell += character;
    }
  }
  cells.push(cell.trim());
  return cells;
}

function splitRow(line: string, delimiter: string): string[] {
  if (delimiter === '|') {
    const trimmed = line.replace(/^\|/, '').replace(/\|$/, '');
    return trimmed.split('|').map((cell) => cell.trim());
  }
  if (delimiter === '\t') return line.split('\t').map((cell) => cell.trim());
  return splitCsvLine(line, delimiter);
}

function isSeparatorRow(cells: string[]): boolean {
  const meaningful = cells.filter((cell) => cell.length > 0);
  return meaningful.length > 0 && meaningful.every((cell) => /^:?-{2,}:?$/.test(cell));
}

function detectDelimiter(header: string): string {
  if (header.includes('\t')) return '\t';
  if ((header.match(/\|/g) ?? []).length >= 2) return '|';
  if (header.includes(';')) return ';';
  return ',';
}

function parseCellNumber(cell: string): number | null {
  const cleaned = cell.replace(/%$/, '').trim();
  if (cleaned === '') return 0;
  const number = Number(cleaned);
  return Number.isFinite(number) ? number : null;
}

export function parseTable(input: string): ParseResult {
  const lines = input
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  if (lines.length === 0) {
    return { ok: false, error: 'Paste a table with a header row and at least one data row.' };
  }
  const delimiter = detectDelimiter(lines[0]);
  const rows = lines
    .map((line) => splitRow(line, delimiter))
    .filter((row) => !isSeparatorRow(row) && row.some((cell) => cell.length > 0));
  if (rows.length < 2) {
    return { ok: false, error: 'Add a header row plus at least one row of scores.' };
  }
  const header = rows[0];
  if (header.length < 3) {
    return { ok: false, error: 'The first row needs an item label plus at least two attribute columns.' };
  }
  const warnings: string[] = [];
  const attributeNames = header.slice(1, MAX_ATTRIBUTES + 1).map((name, index) => cleanText(name, `Attribute ${index + 1}`, 80));
  if (header.length - 1 > MAX_ATTRIBUTES) warnings.push(`Only the first ${MAX_ATTRIBUTES} attributes were imported.`);

  const dataRows = rows.slice(1);
  if (dataRows.length > MAX_ITEMS) warnings.push(`Only the first ${MAX_ITEMS} rows were imported.`);

  let invalidCells = 0;
  let negativeValues = 0;
  const items = dataRows.slice(0, MAX_ITEMS).map((row, rowIndex) => {
    const name = cleanText(row[0] ?? '', `Item ${rowIndex + 1}`, 60);
    const values = attributeNames.map((_, columnIndex) => {
      const cell = row[columnIndex + 1] ?? '';
      const parsed = parseCellNumber(cell);
      if (parsed === null) {
        invalidCells += 1;
        return 0;
      }
      if (parsed < 0) {
        negativeValues += 1;
        return 0;
      }
      return Math.round(parsed * 100) / 100;
    });
    return { name, values };
  });

  if (invalidCells > 0) warnings.push(`${invalidCells} non-numeric cell${invalidCells === 1 ? '' : 's'} imported as 0.`);
  if (negativeValues > 0) warnings.push(`${negativeValues} negative value${negativeValues === 1 ? '' : 's'} were set to 0.`);

  return { ok: true, table: { attributes: attributeNames, items, warnings } };
}

export function nextNiceMax(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 100;
  if (value <= 10) return 10;
  if (value <= 20) return 20;
  if (value <= 50) return 50;
  if (value <= 100) return 100;
  return Math.ceil(value / 50) * 50;
}

export function tableToState(table: ParsedTable, base: ChartState): ChartState {
  const pastedMax = table.items.reduce((max, item) => Math.max(max, ...item.values), 0);
  const currentMax = base.settings.maxValue;
  const maxValue = pastedMax > 0 && (pastedMax > currentMax || pastedMax <= currentMax * 0.25) ? nextNiceMax(pastedMax) : currentMax;
  const attributes: Attribute[] = table.attributes.map((name) => ({ id: uid(), name }));
  const items: Item[] = table.items.map((item, index) => ({
    id: uid(),
    name: item.name,
    color: colorForIndex(base.design.palette, index),
    values: Object.fromEntries(attributes.map((attribute, columnIndex) => [attribute.id, clamp(item.values[columnIndex] ?? 0, 0, maxValue)])),
  }));
  return {
    ...base,
    attributes,
    items,
    settings: { ...base.settings, maxValue },
    view: 'overlay',
    hiddenItems: [],
  };
}

/* ------------------------------------------------------------------ */
/* Sharing (URL hash) and local persistence                           */
/* ------------------------------------------------------------------ */

export function encodeShare(state: ChartState): string {
  const bytes = new TextEncoder().encode(JSON.stringify(state));
  let binary = '';
  for (let index = 0; index < bytes.length; index += 1) binary += String.fromCharCode(bytes[index]);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeShare(hash: string): ChartState | null {
  const match = /^#?(?:state|chart)=(.+)$/.exec(hash.trim());
  if (!match) return null;
  const raw = match[1].trim();
  if (!raw) return null;
  try {
    const base64 = raw.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
    return normalizeState(JSON.parse(new TextDecoder().decode(bytes)));
  } catch {
    try {
      // Legacy shares used plain (URI-encoded) base64 with UTF-8 bytes.
      const json = decodeURIComponent(escape(atob(decodeURIComponent(raw))));
      return normalizeState(JSON.parse(json));
    } catch {
      return null;
    }
  }
}

const DRAFT_KEY = 'radar-draft-v2';
const SAVED_KEY = 'radar-saved-v2';

export function loadDraft(): ChartState | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    return raw ? normalizeState(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function persistDraft(state: ChartState): void {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(state));
  } catch {
    /* storage unavailable — drafts simply won't persist */
  }
}

export function loadSavedCharts(): SavedChart[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(SAVED_KEY) ?? '[]');
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(isRecord)
      .map((entry) => ({
        id: typeof entry.id === 'string' ? entry.id : uid(),
        name: cleanText(entry.name, 'Untitled chart', 60),
        savedAt: toFinite(entry.savedAt, Date.now()),
        state: normalizeState(entry.state),
      }))
      .slice(0, 40);
  } catch {
    return [];
  }
}

export function persistSavedCharts(charts: SavedChart[]): void {
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(charts));
  } catch {
    /* storage unavailable */
  }
}

export function resolveInitialState(): { state: ChartState; fromShare: boolean } {
  const shared = decodeShare(window.location.hash);
  if (shared) return { state: shared, fromShare: true };
  const draft = loadDraft();
  if (draft) return { state: draft, fromShare: false };
  return { state: starterState(), fromShare: false };
}

export function recolorWithPalette(state: ChartState, palette: PaletteName): ChartState {
  return {
    ...state,
    design: { ...state.design, palette },
    items: state.items.map((item, index) => ({ ...item, color: colorForIndex(palette, index) })),
  };
}
