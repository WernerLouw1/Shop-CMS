export interface ChartSeries {
  key: string;
  label: string;
  color: string;
}

export interface ChartDatum {
  [key: string]: string | number;
}

export interface LineChartProps {
  data: ChartDatum[];
  xKey: string;
  series: readonly ChartSeries[];
  xLabel: string;
  yLabel: string;
  formatX?: (value: string | number) => string;
  formatY?: (value: number) => string;
  height?: number;
  emptyLabel?: string;
}

export interface LineChartViewProps extends LineChartProps {
  height: number;
  emptyLabel: string;
}
