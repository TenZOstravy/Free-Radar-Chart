export type ChartType = 'Radar' | 'Polar Area' | 'Normalized Radar';
export type LegendPosition = 'bottom' | 'right' | 'none';
export type PaletteName = 'Harbor' | 'Sunrise' | 'Orchard';
export type ViewMode = 'overlay' | 'grid';

export type Attribute = {
  id: string;
  name: string;
};

export type Item = {
  id: string;
  name: string;
  color: string;
  values: Record<string, number>;
};

export type Design = {
  opacity: number;
  strokeWidth: number;
  showPoints: boolean;
  circularGrid: boolean;
  legend: LegendPosition;
  palette: PaletteName;
};

export type Settings = {
  title: string;
  maxValue: number;
  rings: number;
  startAngle: number;
  axisLabels: boolean;
  valueLabels: boolean;
  tooltips: boolean;
  watermark: boolean;
};

export type ChartState = {
  attributes: Attribute[];
  items: Item[];
  design: Design;
  settings: Settings;
  view: ViewMode;
  chartType: ChartType;
  hiddenItems: string[];
};

export type Template = {
  name: string;
  category: string;
  description: string;
  attributes: string[];
  items: string[];
};

export type SavedChart = {
  id: string;
  name: string;
  savedAt: number;
  state: ChartState;
};

export type HoverInfo = {
  attrIndex: number;
  itemId: string;
  x: number;
  y: number;
};
