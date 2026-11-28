import { cn } from "@/lib/utils";

type DotGridMandalaProps = {
  size?: "hero" | "compact";
  className?: string;
};

const dots = Array.from({ length: 9 }, (_, row) =>
  Array.from({ length: 9 }, (_, col) => {
    const x = (col - 4) * 20;
    const y = (row - 4) * 20;
    const distance = Math.hypot(x, y);
    return { x, y, distance, row, col };
  }),
)
  .flat()
  .filter((dot) => dot.distance <= 86)
  .map((dot) => ({
    ...dot,
    r: dot.distance === 0 ? 4.4 : dot.distance < 30 ? 2.4 : 1.7,
    fill:
      dot.distance === 0
        ? "var(--marigold)"
        : dot.distance < 38
          ? "var(--vermilion)"
          : dot.distance < 66
            ? "var(--paper)"
            : "var(--mist)",
    opacity: dot.distance > 72 ? 0.35 : dot.distance < 38 ? 0.95 : 0.7,
    delay: (dot.row + dot.col) * 18,
  }));

const petals = Array.from({ length: 8 }, (_, index) => index * 45);

export function DotGridMandala({
  size = "hero",
  className,
}: DotGridMandalaProps) {
  return (
    <svg
      viewBox="-110 -110 220 220"
      role="img"
      aria-label="A dot-grid mandala drawn in concentric rings"
      className={cn(
        size === "hero" ? "w-full max-w-[520px]" : "size-28",
        className,
      )}
    >
      <defs>
        <radialGradient id="mandala-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="var(--marigold)" stopOpacity="0.55" />
          <stop offset="55%" stopColor="var(--vermilion)" stopOpacity="0.16" />
          <stop offset="100%" stopColor="var(--vermilion)" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle
        r="24"
        fill="url(#mandala-glow)"
        className="mandala-glow"
        aria-hidden="true"
      />

      <g fill="none" strokeLinecap="round">
        <circle
          r="34"
          stroke="var(--marigold)"
          strokeWidth="0.9"
          pathLength="1"
          className="mandala-ring"
          style={{ animationDelay: "80ms" }}
        />
        <circle
          r="56"
          stroke="var(--vermilion)"
          strokeWidth="0.75"
          pathLength="1"
          className="mandala-ring"
          style={{ animationDelay: "220ms" }}
        />
        <circle
          r="76"
          stroke="var(--paper)"
          strokeOpacity="0.4"
          strokeWidth="0.6"
          pathLength="1"
          className="mandala-ring"
          style={{ animationDelay: "360ms" }}
        />
        <circle
          r="94"
          stroke="var(--mist)"
          strokeOpacity="0.25"
          strokeWidth="0.5"
          pathLength="1"
          className="mandala-ring"
          style={{ animationDelay: "500ms" }}
        />
      </g>

      <g className="mandala-rotate" aria-hidden="true">
        <g fill="none" stroke="var(--vermilion)" strokeOpacity="0.55">
          {petals.map((angle) => (
            <path
              key={angle}
              d="M0 -18 C 15 -32 15 -58 0 -84 C -15 -58 -15 -32 0 -18 Z"
              transform={`rotate(${angle})`}
              pathLength="1"
              strokeWidth="0.7"
              className="mandala-ring"
              style={{ animationDelay: `${250 + angle}ms` }}
            />
          ))}
        </g>
      </g>

      <g aria-hidden="true">
        {dots.map((dot) => (
          <circle
            key={`${dot.row}-${dot.col}`}
            cx={dot.x}
            cy={dot.y}
            r={dot.r}
            fill={dot.fill}
            fillOpacity={dot.opacity}
            className="mandala-dot"
            style={{ animationDelay: `${dot.delay}ms` }}
          />
        ))}
      </g>
    </svg>
  );
}
