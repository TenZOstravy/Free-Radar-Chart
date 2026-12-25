import type { ChartState } from '@/types';
import { buildChartModel, computeGeometry, round2 } from '@/lib/geometry';
import { buildShapes } from '@/lib/shapes';
import { escapeXml } from '@/lib/utils';

export type ExportBackground = 'white' | 'transparent';

export const EXPORT_WIDTH = 1000;
export const EXPORT_HEIGHT = 720;
export const PNG_SCALE = 2;

const FONT_HEADING = "'Plus Jakarta Sans', 'Segoe UI', 'Helvetica Neue', Arial, sans-serif";
const FONT_BODY = "'Inter', 'Segoe UI', 'Helvetica Neue', Arial, sans-serif";
const FONT_MONO = "'JetBrains Mono', 'SFMono-Regular', Menlo, Consolas, monospace";

const INK = '#0f2437';
const MUTED = '#64748b';

function truncate(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

/** Builds a clean, standalone SVG (no external CSS) for export. Returns null when there is no chart. */
export function buildExportSvg(state: ChartState, background: ExportBackground = 'white'): string | null {
  const model = buildChartModel(state);
  if (state.attributes.length < 2 || model.series.length === 0) return null;

  const W = EXPORT_WIDTH;
  const H = EXPORT_HEIGHT;
  const paddingX = 64;
  const headerHeight = 108;
  const hasLegend = state.design.legend !== 'none';
  const hasWatermark = state.settings.watermark;
  const legendSpace = hasLegend ? 66 : 12;
  const watermarkSpace = hasWatermark ? 40 : 16;
  const chartWidth = W - paddingX * 2;
  const chartHeight = H - headerHeight - legendSpace - watermarkSpace;

  const geometry = computeGeometry(state, chartWidth, chartHeight);
  if (!geometry) return null;
  const shapes = buildShapes(state, model, geometry);

  const title = truncate(state.settings.title.trim() || 'Radar chart', 46);
  const meta = `${state.chartType.toUpperCase()} · ${model.visibleItems.length} ITEM${model.visibleItems.length === 1 ? '' : 'S'} · ${state.attributes.length} ATTRIBUTES`;

  const parts: string[] = [];
  parts.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`);
  if (background === 'white') parts.push(`<rect width="${W}" height="${H}" fill="#ffffff"/>`);

  parts.push(
    `<text x="${paddingX}" y="32" font-family="${FONT_BODY}" font-size="11" font-weight="700" letter-spacing="1.7" fill="${MUTED}">${escapeXml(meta)}</text>`,
    `<text x="${paddingX}" y="72" font-family="${FONT_HEADING}" font-size="32" font-weight="700" fill="${INK}">${escapeXml(title)}</text>`,
  );

  parts.push(`<g transform="translate(${paddingX}, ${headerHeight})">`);

  // Grid rings
  for (const d of shapes.ringPaths) parts.push(`<path d="${d}" fill="none" stroke="#d6e1ea" stroke-width="1"/>`);
  for (const r of shapes.ringCircles) parts.push(`<circle cx="${round2(geometry.cx)}" cy="${round2(geometry.cy)}" r="${r}" fill="none" stroke="#d6e1ea" stroke-width="1"/>`);
  if (state.design.circularGrid) {
    parts.push(`<circle cx="${round2(geometry.cx)}" cy="${round2(geometry.cy)}" r="${round2(geometry.radius)}" fill="none" stroke="#a9bccd" stroke-width="1.25"/>`);
  } else {
    const outer = state.attributes.map((_, index) => geometry.point(index, 1));
    const d = outer.map((p, index) => `${index === 0 ? 'M' : 'L'} ${round2(p.x)} ${round2(p.y)}`).join(' ') + ' Z';
    parts.push(`<path d="${d}" fill="none" stroke="#a9bccd" stroke-width="1.25"/>`);
  }
  // Spokes
  for (const spoke of shapes.spokes) {
    parts.push(`<line x1="${spoke.x1}" y1="${spoke.y1}" x2="${spoke.x2}" y2="${spoke.y2}" stroke="#d6e1ea" stroke-width="1"/>`);
  }
  // Axis labels
  for (const label of shapes.labels) {
    parts.push(
      `<text x="${round2(label.x)}" y="${round2(label.y)}" text-anchor="${label.anchor}" font-family="${FONT_HEADING}" font-size="${geometry.labelFontSize}" font-weight="600" fill="#2b4258">${escapeXml(label.text)}</text>`,
    );
  }
  // Data
  for (const area of shapes.areas) {
    parts.push(
      `<path d="${area.d}" fill="${area.color}" fill-opacity="${round2(area.fillOpacity)}" stroke="${area.color}" stroke-width="${round2(area.strokeWidth)}" stroke-linejoin="round" stroke-linecap="round"/>`,
    );
  }
  for (const wedge of shapes.wedges) {
    parts.push(
      `<path d="${wedge.d}" fill="${wedge.color}" fill-opacity="${round2(wedge.fillOpacity)}" stroke="${wedge.color}" stroke-width="${round2(wedge.strokeWidth)}" stroke-linejoin="round"/>`,
    );
  }
  if (!model.polar && state.design.showPoints) {
    for (const marker of shapes.markers) {
      parts.push(`<circle cx="${marker.x}" cy="${marker.y}" r="4" fill="${marker.color}" stroke="#ffffff" stroke-width="1.75"/>`);
    }
  }
  for (const marker of shapes.markers) {
    if (!marker.valueLabel) continue;
    parts.push(
      `<text x="${marker.valueLabel.x}" y="${marker.valueLabel.y}" text-anchor="${marker.valueLabel.anchor}" font-family="${FONT_MONO}" font-size="10.5" font-weight="600" fill="#334155" stroke="#ffffff" stroke-width="3" paint-order="stroke" stroke-linejoin="round">${escapeXml(marker.valueLabel.text)}</text>`,
    );
  }
  // Ticks on top with a halo so they stay legible over fills
  if (state.settings.axisLabels) {
    for (const tick of shapes.ticks) {
      parts.push(
        `<text x="${tick.x}" y="${tick.y}" text-anchor="${tick.anchor}" font-family="${FONT_MONO}" font-size="10.5" font-weight="500" fill="${MUTED}" stroke="#ffffff" stroke-width="3" paint-order="stroke" stroke-linejoin="round">${escapeXml(tick.text)}</text>`,
      );
    }
  }
  parts.push('</g>');

  if (hasLegend) {
    const entryWidths = model.visibleItems.map((item) => 22 + item.name.length * 7.4 + 16);
    const totalWidth = entryWidths.reduce((sum, width) => sum + width, 0);
    let cursor = Math.max(paddingX, (W - totalWidth) / 2);
    const baseline = H - (hasWatermark ? 58 : 34);
    model.visibleItems.forEach((item, index) => {
      parts.push(`<circle cx="${round2(cursor + 7)}" cy="${round2(baseline - 4.5)}" r="6" fill="${item.color}"/>`);
      parts.push(
        `<text x="${round2(cursor + 20)}" y="${baseline}" font-family="${FONT_BODY}" font-size="13.5" font-weight="500" fill="#334155">${escapeXml(truncate(item.name, 26))}</text>`,
      );
      cursor += entryWidths[index];
    });
  }

  if (hasWatermark) {
    parts.push(
      `<text x="${W / 2}" y="${H - 18}" text-anchor="middle" font-family="${FONT_BODY}" font-size="12.5" fill="#94a3b8">Made with RadarChart.io</text>`,
    );
  }

  parts.push('</svg>');
  return parts.join('');
}

export function buildCsv(state: ChartState): string {
  const escapeCell = (value: string): string => (/[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value);
  const header = ['Item', ...state.attributes.map((attribute) => attribute.name)].map(escapeCell).join(',');
  const rows = state.items.map((item) =>
    [item.name, ...state.attributes.map((attribute) => String(item.values[attribute.id] ?? 0))].map(escapeCell).join(','),
  );
  return [header, ...rows].join('\n');
}

export function slugifyFilename(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return slug || 'radar-chart';
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function renderSvgToPng(svgMarkup: string, width: number, height: number, scale = PNG_SCALE): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      const context = canvas.getContext('2d');
      if (!context) {
        reject(new Error('Canvas 2D context is unavailable'));
        return;
      }
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('PNG encoding failed'))), 'image/png');
    };
    image.onerror = () => reject(new Error('Could not rasterize the SVG'));
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`;
  });
}
