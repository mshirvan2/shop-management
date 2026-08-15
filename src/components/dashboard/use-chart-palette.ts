"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { CHART_THEME, type ChartPalette } from "@/lib/chart-theme";

/**
 * Resolves the validated chart palette for the active theme. Returns the light
 * set until mounted so server and first client render agree; recharts only paints
 * after mount, so there is no visible flash.
 */
export function useChartPalette(): ChartPalette {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);
  return mounted && resolvedTheme === "dark" ? CHART_THEME.dark : CHART_THEME.light;
}
