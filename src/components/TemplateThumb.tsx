import type { Template } from '@/types';
import { PALETTES } from '@/data/palettes';
import { templateScores } from '@/lib/state';

const CENTER = 32;
const RADIUS = 23;

export function TemplateThumb({ template }: { template: Template }) {
  const attributes = template.attributes.slice(0, 8);
  const count = Math.max(3, attributes.length);
  const point = (index: number, ratio: number) => {
    const angle = -Math.PI / 2 + (Math.PI * 2 * index) / count;
    return { x: CENTER + Math.cos(angle) * RADIUS * ratio, y: CENTER + Math.sin(angle) * RADIUS * ratio };
  };
  const path = (points: { x: number; y: number }[]) =>
    `${points.map((p, index) => `${index ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')} Z`;
  const colors = PALETTES.Harbor;

  const gridPath = path(Array.from({ length: count }, (_, index) => point(index, 1)));
  const innerPath = path(Array.from({ length: count }, (_, index) => point(index, 0.5)));
  const series = template.items.slice(0, 3).map((_, itemIndex) =>
    path(attributes.map((_, attrIndex) => point(attrIndex, Math.max(0.16, templateScores(template, itemIndex, attrIndex) / 100)))),
  );

  return (
    <svg viewBox="0 0 64 64" width="56" height="56" aria-hidden="true" className="template-thumb-svg">
      <path d={gridPath} fill="#ffffff" stroke="#cfdbe6" strokeWidth="1" />
      <path d={innerPath} fill="none" stroke="#e4ecf3" strokeWidth="0.8" />
      {series.map((d, index) => (
        <path
          key={index}
          d={d}
          fill={colors[index % colors.length]}
          fillOpacity="0.2"
          stroke={colors[index % colors.length]}
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}
