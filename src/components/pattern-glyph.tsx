import { cn } from "@/lib/utils";
import type { Pattern } from "@/lib/schemas";

type PatternGlyphProps = {
  pattern: Pattern;
  className?: string;
};

function KolamGlyph() {
  const dots = Array.from({ length: 5 }, (_, row) =>
    Array.from({ length: 5 }, (_, col) => ({ row, col })),
  ).flat();

  return (
    <>
      {dots.map(({ row, col }) => (
        <circle
          key={`${row}-${col}`}
          cx={10 + col * 7}
          cy={10 + row * 7}
          r="1"
          fill="currentColor"
          stroke="none"
        />
      ))}
      <path d="M10 24 C10 14 14 10 24 10 C34 10 38 14 38 24 C38 34 34 38 24 38 C14 38 10 34 10 24" />
      <path d="M17 24 C17 20 20 17 24 17 C28 17 31 20 31 24 C31 28 28 31 24 31 C20 31 17 28 17 24" />
    </>
  );
}

function RangoliGlyph() {
  const petals = Array.from({ length: 8 }, (_, index) => index * 45);

  return (
    <>
      <circle cx="24" cy="24" r="4" />
      <circle cx="24" cy="24" r="17" strokeOpacity="0.35" />
      {petals.map((angle) => (
        <path
          key={angle}
          d="M24 20 C28 14 28 8 24 5 C20 8 20 14 24 20 Z"
          transform={`rotate(${angle} 24 24)`}
        />
      ))}
      {petals.map((angle) => (
        <circle
          key={`dot-${angle}`}
          cx="24"
          cy="5"
          r="1"
          fill="currentColor"
          stroke="none"
          transform={`rotate(${angle} 24 24)`}
        />
      ))}
    </>
  );
}

function MandalaGlyph() {
  return (
    <>
      <circle cx="24" cy="24" r="4" />
      <circle cx="24" cy="24" r="10" strokeOpacity="0.7" />
      <circle cx="24" cy="24" r="17" strokeOpacity="0.45" />
      {Array.from({ length: 12 }, (_, index) => index).map((index) => (
        <line
          key={index}
          x1="24"
          y1="24"
          x2="24"
          y2="5"
          transform={`rotate(${index * 30} 24 24)`}
          strokeOpacity="0.45"
        />
      ))}
      {Array.from({ length: 8 }, (_, index) => index).map((index) => (
        <circle
          key={`dot-${index}`}
          cx="24"
          cy="5"
          r="1.2"
          fill="currentColor"
          stroke="none"
          transform={`rotate(${index * 45 + 22.5} 24 24)`}
        />
      ))}
    </>
  );
}

export function PatternGlyph({ pattern, className }: PatternGlyphProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="0.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("size-12", className)}
    >
      {pattern === "kolam" ? (
        <KolamGlyph />
      ) : pattern === "rangoli" ? (
        <RangoliGlyph />
      ) : (
        <MandalaGlyph />
      )}
    </svg>
  );
}
