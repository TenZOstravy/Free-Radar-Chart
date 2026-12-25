import { useMemo, useState } from 'react';
import { ChevronRight, Search } from 'lucide-react';
import type { Template } from '@/types';
import { TEMPLATES, TEMPLATE_CATEGORIES } from '@/data/templates';
import { ModalShell } from '@/components/modals/ModalShell';
import { TemplateThumb } from '@/components/TemplateThumb';

type Props = {
  onClose: () => void;
  onApply: (template: Template) => void;
};

export function TemplatesModal({ onClose, onApply }: Props) {
  const [category, setCategory] = useState('All templates');
  const [search, setSearch] = useState('');
  const query = search.trim().toLowerCase();

  const counts = useMemo(() => {
    const map: Record<string, number> = { 'All templates': TEMPLATES.length };
    for (const template of TEMPLATES) map[template.category] = (map[template.category] ?? 0) + 1;
    return map;
  }, []);

  const visible = useMemo(
    () =>
      TEMPLATES.filter((template) => {
        if (category !== 'All templates' && template.category !== category) return false;
        if (!query) return true;
        return [template.name, template.description, template.category, ...template.attributes, ...template.items]
          .join(' ')
          .toLowerCase()
          .includes(query);
      }),
    [category, query],
  );

  return (
    <ModalShell
      title="Templates"
      subtitle="Pick a starting point — attributes, items, scores, title, and palette load straight into the live chart."
      onClose={onClose}
      size="xl"
      bodyClassName="flush-body"
    >
      <div className="template-toolbar">
        <label className="search-box">
          <Search size={15} />
          <span className="sr-only">Search templates</span>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search templates, attributes, or items…"
            autoFocus
          />
        </label>
        <span className="template-count">
          {visible.length} of {TEMPLATES.length} templates
        </span>
      </div>

      <div className="template-layout">
        <nav className="category-list" aria-label="Template categories">
          {TEMPLATE_CATEGORIES.map((name) => (
            <button
              key={name}
              type="button"
              className={category === name ? 'selected' : ''}
              aria-pressed={category === name}
              onClick={() => setCategory(name)}
            >
              <span>{name}</span>
              <span className="category-count">{counts[name] ?? 0}</span>
            </button>
          ))}
        </nav>

        <div className="template-results">
          {visible.length === 0 ? (
            <div className="template-empty">
              <p>No templates match “{search.trim()}”.</p>
              <button
                type="button"
                className="button button-outline button-small"
                onClick={() => {
                  setSearch('');
                  setCategory('All templates');
                }}
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="template-grid">
              {visible.map((template) => (
                <button
                  key={template.name}
                  type="button"
                  className="template-card"
                  onClick={() => onApply(template)}
                  aria-label={`Use template: ${template.name}`}
                >
                  <span className="template-thumb">
                    <TemplateThumb template={template} />
                  </span>
                  <span className="template-info">
                    <span className="template-name">{template.name}</span>
                    <span className="template-desc">{template.description}</span>
                    <span className="template-meta">
                      {template.attributes.length} axes · {template.items.length} items · {template.category}
                    </span>
                  </span>
                  <ChevronRight size={16} className="template-arrow" aria-hidden="true" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </ModalShell>
  );
}
