import { formatCurrency, formatShortDate } from "@/lib/format";
import type { DailyVolume } from "@/lib/types";

/**
 * Server-rendered SVG bar chart of daily gross volume.
 * No client-side charting library needed.
 */
export function VolumeChart({
  volume,
  currency,
}: {
  volume: DailyVolume[];
  currency: string;
}) {
  const width = 900;
  const height = 220;
  const gap = 6;
  const barWidth = (width - gap * (volume.length - 1)) / volume.length;
  const max = Math.max(...volume.map((d) => d.amount), 1);

  return (
    <svg
      viewBox={`0 0 ${width} ${height + 24}`}
      className="w-full"
      role="img"
      aria-label="Daily gross volume for the last 30 days"
    >
      {[0.25, 0.5, 0.75, 1].map((fraction) => (
        <line
          key={fraction}
          x1={0}
          x2={width}
          y1={height - height * fraction}
          y2={height - height * fraction}
          stroke="#e2e8f0"
          strokeWidth={1}
          strokeDasharray="3 5"
        />
      ))}
      {volume.map((day, i) => {
        const barHeight = Math.max((day.amount / max) * (height - 12), 2);
        const x = i * (barWidth + gap);
        return (
          <g key={day.date}>
            <title>{`${formatShortDate(day.date)}: ${formatCurrency(day.amount, currency)}`}</title>
            <rect
              x={x}
              y={height - barHeight}
              width={barWidth}
              height={barHeight}
              rx={3}
              className="fill-indigo-500 transition-opacity hover:opacity-70"
            />
          </g>
        );
      })}
      {volume.map((day, i) =>
        i % 7 === 1 ? (
          <text
            key={day.date}
            x={i * (barWidth + gap) + barWidth / 2}
            y={height + 18}
            textAnchor="middle"
            className="fill-slate-400 text-[11px]"
          >
            {formatShortDate(day.date)}
          </text>
        ) : null,
      )}
    </svg>
  );
}
