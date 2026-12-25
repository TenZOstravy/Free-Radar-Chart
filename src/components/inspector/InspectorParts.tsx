import { useState } from 'react';
import type { ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

export function InspectorSection({
  title,
  count,
  action,
  children,
  defaultOpen = true,
}: {
  title: string;
  count?: number;
  action?: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="inspector-section">
      <div className="section-head">
        <button type="button" className="section-heading" onClick={() => setOpen(!open)} aria-expanded={open}>
          <ChevronDown size={14} className={open ? 'chevron' : 'chevron closed'} />
          <span>{title}</span>
          {typeof count === 'number' && <b>{count}</b>}
        </button>
        {action}
      </div>
      {open && <div className="section-content">{children}</div>}
    </section>
  );
}

export function FieldLabel({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="field-label">
      <span className="field-label-text">
        {label}
        {hint && <em>{hint}</em>}
      </span>
      {children}
    </label>
  );
}

export function Toggle({
  label,
  description,
  value,
  onChange,
}: {
  label: string;
  description?: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <button type="button" role="switch" aria-checked={value} className="toggle-row" onClick={() => onChange(!value)}>
      <span className="toggle-copy">
        <span className="toggle-label">{label}</span>
        {description && <small>{description}</small>}
      </span>
      <i className={value ? 'toggle on' : 'toggle'} aria-hidden="true">
        <b />
      </i>
    </button>
  );
}
