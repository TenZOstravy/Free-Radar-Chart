# Project memory

## Product intent & audience

- Client-side web app recreating RadarChart.io ("Radar Chart Maker"): create, design, and export customizable radar charts with templates and data import. Built with React + TypeScript on Vite, Tailwind CSS, lucide-react icons, and a charting library with SVG/Canvas export support.
- No backend, paid APIs, or sign-up. All parsing, rendering, persistence, and export happen in the browser.
- Audience: general users making radar/spider charts for comparisons (RPG stats, job candidates, SaaS vendor matrices, fitness, tasting notes, game balance) — hence template breadth and guided setup for non-experts.

## Brand personality & voice

- Clean, polished SaaS tool feel; friendly and empowering ("Build your first chart", "watch your radar chart appear").
- Voice: concise, helpful, action-oriented. Positions itself as free and friction-free ("no sign-up required", "75+ ready-to-use templates").

## Visual design & UX direction

- Light theme: white/off-white background, subtle borders, rounded cards, soft shadows; deep navy/slate primary accent; warm amber/orange and slate-blue default series colors.
- Layout structure (implemented and should stay consistent):
  - Header: circular radar-target brand mark + "RadarChart.io" left; "Paste Data", "Templates", compact menu right.
  - Hero heading "Radar Chart Maker" above a centered, elevated workspace card.
  - Workspace toolbar: mode tabs (Data, Design, Settings, Guided Setup) left; Undo, Redo, Export dropdown (PNG/SVG/CSV/JSON), Save, Share, Chart Type selector, overlay/grid view toggle right.
  - Left inspector drawer ~300px, collapsible; right responsive chart canvas.
- Empty-state canvas pattern: sparkle icon, "Build your first chart", guided-setup CTA (navy), "Use a template", "Paste data", footer caption "Made with RadarChart.io".
- Interactions: hover tooltips, legend, modals (paste data, templates, save), toasts for save/export confirmations, collapsible sections in Settings.
- Marketing section below the editor: centered hero copy + "FEATURES" grid cards.

## Decisions, constraints & rationale

- State model: attributes (name, min/max/weight) and items (name, color, per-attribute scores) drive the chart; settings include chart title, max grid value (default 100), rings/ticks, start angle, axis label visibility, value labels, tooltips, watermark toggle.
- Undo/redo history stack covers data, items, design, and settings edits.
- Paste Data modal parses CSV, TSV, and Markdown/spreadsheet tables with preview and error handling; auto-infers attributes and items.
- 75+ templates generated/curated, grouped by category, loaded instantly into the editor.
- Persistence: auto-save draft to `localStorage`, named saved charts via drawer/modal, URL-hash shareable snapshots (full state encoded), JSON import/export.
- Export: high-res PNG and vector SVG of chart canvas including title and optional watermark; CSV/JSON for data portability.
- Grid view renders small-multiples (one mini radar per item) vs. overlay mode.
- Implementation verified: type-check, lint, and production build all pass; only non-blocking note is bundle-size warning from the chart library. Minor cleanup of unused imports done post-build.

## Open questions & assumptions

- Charting library choice between Recharts and Chart.js is settled in code; SVG export path depends on which was used — worth confirming if export fidelity issues arise.
- URL-hash share links assume snapshot size stays within practical URL length limits; very large datasets may need truncation or a different encoding.
- Watermark toggle exists; default state and whether it can be removed freely is assumed per spec ("Made with RadarChart.io" toggle).
- Accessibility beyond responsive layout (keyboard nav, ARIA on drawer/modals) is not yet explicitly addressed.
- No constraints recorded for mobile beyond general responsiveness; drawer behavior on small screens is unverified.