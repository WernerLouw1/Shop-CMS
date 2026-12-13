export interface ChartSeries {
  key: string;
  label: string;
  color: string;
}

export interface ChartDatum {
  [key: string]: string | number;
}

export interface BarChartProps {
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

export interface BarChartViewProps extends BarChartProps {
  height: number;
  emptyLabel: string;
}
