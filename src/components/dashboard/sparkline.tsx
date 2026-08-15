import { cn } from "@/lib/utils";

/**
 * A 30-point trend line for a stat tile. Single hue (inherits `currentColor`),
 * 2px stroke, no axes or labels — it carries shape, never values. The value
 * itself is always readable as the tile's number, so nothing is gated on this.
 */
export function Sparkline({
  data,
  className,
  fill = true,
}: {
  data: number[];
  className?: string;
  fill?: boolean;
}) {
  const points = data.filter((n) => Number.isFinite(n));
  if (points.length < 2) return null;

  const W = 100;
  const H = 32;
  const min = Math.min(...points, 0);
  const max = Math.max(...points);
  const span = max - min || 1;
  const step = W / (points.length - 1);

  const coords = points.map((v, i) => {
    const x = i * step;
    const y = H - ((v - min) / span) * (H - 3) - 1.5;
    return `${x.toFixed(2)},${y.toFixed(2)}`;
  });

  const line = `M${coords.join("L")}`;
  const area = `${line}L${W},${H}L0,${H}Z`;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      className={cn("h-8 w-full overflow-visible", className)}
    >
      {fill && <path d={area} fill="currentColor" fillOpacity={0.1} />}
      <path
        d={line}
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
