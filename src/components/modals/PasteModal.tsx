import { useMemo, useState } from 'react';
import { Sparkles, Trash2 } from 'lucide-react';
import { ModalShell } from '@/components/modals/ModalShell';
import type { ParsedTable } from '@/lib/state';
import { SAMPLE_PASTE, parseTable } from '@/lib/state';
import { formatNumber } from '@/lib/utils';

type Props = {
  onClose: () => void;
  onApply: (table: ParsedTable) => void;
};

const MAX_PREVIEW_COLUMNS = 6;
const MAX_PREVIEW_ROWS = 6;

export function PasteModal({ onClose, onApply }: Props) {
  const [text, setText] = useState('');
  const hasText = text.trim().length > 0;
  const result = useMemo(() => parseTable(text), [text]);
  const valid = hasText && result.ok;

  const previewColumns = result.ok ? result.table.attributes.slice(0, MAX_PREVIEW_COLUMNS) : [];
  const previewRows = result.ok ? result.table.items.slice(0, MAX_PREVIEW_ROWS) : [];

  const handleApply = () => {
    if (result.ok) onApply(result.table);
  };

  return (
    <ModalShell
      title="Paste data"
      subtitle="Drop in CSV, TSV, semicolon-separated values, or a Markdown table. First row = attribute names, first column = item names."
      onClose={onClose}
      size="wide"
      footer={
        <>
          <button type="button" className="button button-outline" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="button button-primary" onClick={handleApply} disabled={!valid}>
            Apply to chart
          </button>
        </>
      }
    >
      <div className="paste-layout">
        <div className="paste-input">
          <div className="paste-toolbar">
            <button type="button" className="button button-outline button-small" onClick={() => setText(SAMPLE_PASTE)}>
              <Sparkles size={14} /> Load sample data
            </button>
            {hasText && (
              <button type="button" className="button button-ghost button-small" onClick={() => setText('')}>
                <Trash2 size={14} /> Clear
              </button>
            )}
          </div>
          <textarea
            className="paste-area"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder={SAMPLE_PASTE}
            spellCheck={false}
            aria-label="Pasted table data"
            aria-invalid={hasText && !result.ok}
          />
          <p className="paste-hint">
            Example:
            <code>Item, Speed, Strength</code> on the first row, then one row per item.
          </p>
        </div>

        <div className="paste-preview" aria-live="polite">
          <h3 className="preview-title">Live preview</h3>
          {!hasText && <p className="preview-empty">Paste your table on the left to see the parsed rows here before applying.</p>}

          {hasText && !result.ok && (
            <p className="error-text" role="alert">
              {result.error}
            </p>
          )}

          {result.ok && (
            <>
              <div className="preview-table-wrap">
                <table className="preview-table">
                  <thead>
                    <tr>
                      <th scope="col">Item</th>
                      {previewColumns.map((name, index) => (
                        <th scope="col" key={`${name}-${index}`}>
                          {name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {previewRows.map((row, rowIndex) => (
                      <tr key={`${row.name}-${rowIndex}`}>
                        <th scope="row">{row.name}</th>
                        {row.values.slice(0, previewColumns.length).map((value, columnIndex) => (
                          <td key={columnIndex}>{formatNumber(value, 2)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="preview-meta">
                {result.table.items.length} item{result.table.items.length === 1 ? '' : 's'} × {result.table.attributes.length} attribute
                {result.table.attributes.length === 1 ? '' : 's'}
                {result.table.items.length > MAX_PREVIEW_ROWS || result.table.attributes.length > MAX_PREVIEW_COLUMNS
                  ? ' · preview shows the first rows and columns'
                  : ''}
              </p>

              {result.table.warnings.length > 0 && (
                <ul className="paste-warnings">
                  {result.table.warnings.map((warning) => (
                    <li key={warning}>{warning}</li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>
      </div>
    </ModalShell>
  );
}
