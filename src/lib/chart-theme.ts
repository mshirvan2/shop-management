/**
 * Chart palette — validated with the data-viz six checks against this app's own
 * card surfaces (light #ffffff, dark #11141c). Both modes pass lightness band,
 * chroma floor, CVD separation (protan/deutan @ severity 1.0), the normal-vision
 * floor and 3:1 contrast. Do not hand-edit a value without re-validating: the
 * slot ORDER is the colorblind-safety mechanism, not a cosmetic choice.
 *
 * Series identity only. Good/bad state (deltas, stock warnings) uses the
 * semantic --success / --warning / --destructive tokens with an icon + label,
 * so a status color never impersonates a series.
 */
export interface ChartPalette {
  revenue: string;
  profit: string;
  expenses: string;
  grid: string;
  axis: string;
  surface: string;
  track: string;
}

export const CHART_THEME: Record<"light" | "dark", ChartPalette> = {
  light: {
    revenue: "#5048e5",
    profit: "#199e70",
    expenses: "#eb6834",
    grid: "#e5e7eb",
    axis: "#6b7280",
    surface: "#ffffff",
    track: "#e8e7fc",
  },
  dark: {
    revenue: "#6e67e9",
    profit: "#199e70",
    expenses: "#d95926",
    grid: "#262a36",
    axis: "#98a3b3",
    surface: "#11141c",
    track: "#22263a",
  },
};

export const SERIES_LABELS: Record<string, string> = {
  revenue: "Revenue",
  profit: "Gross profit",
  expenses: "Expenses",
};
