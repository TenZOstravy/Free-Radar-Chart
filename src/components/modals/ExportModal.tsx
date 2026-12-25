import { useState } from 'react';
import { Download, FileCode, FileJson, FileSpreadsheet, Image as ImageIcon, Loader2 } from 'lucide-react';
import type { ChartState } from '@/types';
import { ModalShell } from '@/components/modals/ModalShell';
import {
  EXPORT_HEIGHT,
  EXPORT_WIDTH,
  PNG_SCALE,
  buildCsv,
  buildExportSvg,
  downloadBlob,
  renderSvgToPng,
  slugifyFilename,
} from '@/lib/exportChart';
import type { ExportBackground } from '@/lib/exportChart';

type Props = {
  state: ChartState;
  onClose: () => void;
  onNotify: (message: string) => void;
};

export function ExportModal({ state, onClose, onNotify }: Props) {
  const [background, setBackground] = useState<ExportBackground>('white');
  const [busy, setBusy] = useState<'png' | null>(null);
  const hasChart = state.attributes.length >= 2 && state.items.some((item) => !state.hiddenItems.includes(item.id));
  const slug = slugifyFilename(state.settings.title || 'radar-chart');

  const exportSvg = () => {
    const svg = buildExportSvg(state, background);
    if (!svg) {
      onNotify('Add at least two attributes and one visible item before exporting');
      return;
    }
    downloadBlob(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), `${slug}.svg`);
    onClose();
    onNotify('SVG downloaded');
  };

  const exportPng = async () => {
    const svg = buildExportSvg(state, background);
    if (!svg) {
      onNotify('Add at least two attributes and one visible item before exporting');
      return;
    }
    setBusy('png');
    try {
      const blob = await renderSvgToPng(svg, EXPORT_WIDTH, EXPORT_HEIGHT, PNG_SCALE);
      downloadBlob(blob, `${slug}.png`);
      onClose();
      onNotify(`PNG downloaded at ${EXPORT_WIDTH * PNG_SCALE}×${EXPORT_HEIGHT * PNG_SCALE}`);
    } catch {
      onNotify('PNG export failed — try the SVG download instead');
    } finally {
      setBusy(null);
    }
  };

  const exportJson = () => {
    downloadBlob(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json;charset=utf-8' }), `${slug}.json`);
    onClose();
    onNotify('JSON downloaded');
  };

  const exportCsv = () => {
    downloadBlob(new Blob([buildCsv(state)], { type: 'text/csv;charset=utf-8' }), `${slug}.csv`);
    onClose();
    onNotify('CSV downloaded');
  };

  return (
    <ModalShell
      title="Export chart"
      subtitle="Downloads include the title and respect hidden items, watermark, and palette choices."
      onClose={onClose}
      size="wide"
    >
      <div className="export-bg">
        <span className="field-label-text">Background for PNG &amp; SVG</span>
        <div className="segmented" role="group" aria-label="Export background">
          <button type="button" className={background === 'white' ? 'selected' : ''} aria-pressed={background === 'white'} onClick={() => setBackground('white')}>
            White
          </button>
          <button
            type="button"
            className={background === 'transparent' ? 'selected' : ''}
            aria-pressed={background === 'transparent'}
            onClick={() => setBackground('transparent')}
          >
            Transparent
          </button>
        </div>
      </div>

      <ul className="export-list">
        <li className="export-row">
          <span className="export-icon">
            <ImageIcon size={19} />
          </span>
          <div className="export-info">
            <strong>PNG image</strong>
            <span>
              {EXPORT_WIDTH * PNG_SCALE}×{EXPORT_HEIGHT * PNG_SCALE} pixels, crisp on retina screens and slides.
            </span>
          </div>
          <button type="button" className="button button-primary button-small" onClick={exportPng} disabled={!hasChart || busy === 'png'}>
            {busy === 'png' ? <Loader2 size={14} className="spin" /> : <Download size={14} />} PNG
          </button>
        </li>
        <li className="export-row">
          <span className="export-icon">
            <FileCode size={19} />
          </span>
          <div className="export-info">
            <strong>SVG vector</strong>
            <span>Clean standalone file with title, legend, and optional watermark.</span>
          </div>
          <button type="button" className="button button-outline button-small" onClick={exportSvg} disabled={!hasChart}>
            <Download size={14} /> SVG
          </button>
        </li>
        <li className="export-row">
          <span className="export-icon">
            <FileJson size={19} />
          </span>
          <div className="export-info">
            <strong>JSON data</strong>
            <span>Full chart state — attributes, items, scores, and styling.</span>
          </div>
          <button type="button" className="button button-outline button-small" onClick={exportJson}>
            <Download size={14} /> JSON
          </button>
        </li>
        <li className="export-row">
          <span className="export-icon">
            <FileSpreadsheet size={19} />
          </span>
          <div className="export-info">
            <strong>CSV spreadsheet</strong>
            <span>Item × attribute score table for Excel, Sheets, or a quick review.</span>
          </div>
          <button type="button" className="button button-outline button-small" onClick={exportCsv} disabled={state.items.length === 0}>
            <Download size={14} /> CSV
          </button>
        </li>
      </ul>

      {!hasChart && <p className="export-note">PNG and SVG need at least two attributes and one visible item.</p>}
    </ModalShell>
  );
}
