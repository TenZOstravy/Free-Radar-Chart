import { useState } from 'react';
import { FolderOpen, Save, Trash2 } from 'lucide-react';
import type { SavedChart } from '@/types';
import { ModalShell } from '@/components/modals/ModalShell';

type Props = {
  saved: SavedChart[];
  initialName: string;
  onClose: () => void;
  onSave: (name: string) => void;
  onLoad: (id: string) => void;
  onDelete: (id: string) => void;
};

function formatSavedAt(timestamp: number): string {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return 'Unknown date';
  return date.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function SaveModal({ saved, initialName, onClose, onSave, onLoad, onDelete }: Props) {
  const [name, setName] = useState(initialName);

  return (
    <ModalShell
      title="Save chart"
      subtitle="Snapshots stay in this browser. Export JSON if you want a portable backup."
      onClose={onClose}
      size="wide"
    >
      <form
        className="save-form"
        onSubmit={(event) => {
          event.preventDefault();
          if (name.trim()) onSave(name.trim());
        }}
      >
        <label className="field-label" htmlFor="save-chart-name">
          <span className="field-label-text">Chart name</span>
        </label>
        <div className="save-form-row">
          <input
            id="save-chart-name"
            className="input"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={60}
            placeholder="My radar chart"
          />
          <button type="submit" className="button button-primary" disabled={!name.trim()}>
            <Save size={15} /> Save snapshot
          </button>
        </div>
        <p className="helper-text">Saving with an existing name replaces that snapshot.</p>
      </form>

      <section className="saved-section" aria-label="Saved charts">
        <div className="saved-heading">
          <h3>Saved charts</h3>
          <span className="count-pill">{saved.length}</span>
        </div>
        {saved.length === 0 ? (
          <p className="saved-empty">Nothing saved yet. Name this chart above and save your first snapshot.</p>
        ) : (
          <ul className="saved-list">
            {saved.map((chart) => (
              <li key={chart.id} className="saved-item">
                <div className="saved-info">
                  <span className="saved-name">{chart.name}</span>
                  <span className="saved-meta">
                    {chart.state.attributes.length} attributes · {chart.state.items.length} items · {formatSavedAt(chart.savedAt)}
                  </span>
                </div>
                <div className="saved-actions">
                  <button type="button" className="button button-outline button-small" onClick={() => onLoad(chart.id)}>
                    <FolderOpen size={14} /> Load
                  </button>
                  <button
                    type="button"
                    className="icon-button danger"
                    onClick={() => onDelete(chart.id)}
                    aria-label={`Delete saved chart ${chart.name}`}
                    title="Delete snapshot"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </ModalShell>
  );
}
