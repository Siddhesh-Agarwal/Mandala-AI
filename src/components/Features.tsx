import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { PatternGlyph } from "@/components/pattern-glyph";
import { Card } from "@/components/ui/card";
import type { Pattern } from "@/lib/schemas";

const modes: Array<{
  pattern: Pattern;
  title: string;
  description: string;
}> = [
  {
    pattern: "kolam",
    title: "Kolam",
    description:
      "A dot grid drawn in rice flour. Quiet, geometric, and symmetrical.",
  },
  {
    pattern: "rangoli",
    title: "Rangoli",
    description:
      "Color, petals, and lamps. Made for festival floors and doorways.",
  },
  {
    pattern: "mandala",
    title: "Mandala",
    description:
      "Radial symmetry that keeps unfolding, from the center to the edge.",
  },
];

const steps = [
  {
    title: "Pick a tradition",
    description:
      "Kolam, Rangoli, or Mandala. Each starts from a different geometry.",
  },
  {
    title: "Set the mood",
    description:
      "Festive mode adds lamps and flowers to the prompt. Leave it off for a quieter drawing.",
  },
  {
    title: "Generate",
    description:
      "Workers AI draws two square patterns and saves both to the gallery.",
  },
];

const notes = [
  {
    title: "Square JPEGs",
    description: "1024 × 1024, ready to download and print.",
  },
  {
    title: "Saved automatically",
    description: "Every generation lands in the gallery.",
  },
  {
    title: "No sign-up",
    description: "Open the studio and draw.",
  },
];

export function Features() {
  return (
    <>
      <section className="border-b border-paper/10 py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-marigold">
                Three traditions
              </p>
              <h2 className="mt-4 font-display text-4xl text-paper sm:text-5xl">
                One studio. Three ways to draw.
              </h2>
            </div>
            <p className="max-w-sm text-paper/55">
              Choose the tradition. The AI handles the geometry.
            </p>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {modes.map((mode) => (
              <Card
                key={mode.pattern}
                className="group gap-0 bg-paper p-6 transition-transform duration-200 hover:-translate-y-1"
              >
                <div className="flex items-start justify-between gap-4">
                  <PatternGlyph
                    pattern={mode.pattern}
                    className="size-16 text-vermilion"
                  />
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink/35">
                    {mode.pattern}
                  </span>
                </div>
                <h3 className="mt-8 font-display text-3xl text-ink">
                  {mode.title}
                </h3>
                <p className="mt-2 text-ink/60">{mode.description}</p>
                <Link
                  to="/create"
                  search={{ pattern: mode.pattern }}
                  className="mt-6 inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.18em] text-vermilion transition-colors hover:text-vermilion-dark"
                >
                  Draw one
                  <ArrowUpRight data-icon="inline-end" className="size-3" />
                </Link>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-marigold">
            How it works
          </p>
          <h2 className="mt-4 font-display text-4xl text-paper sm:text-5xl">
            Three steps to the floor.
          </h2>

          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {steps.map((step, index) => (
              <div
                key={step.title}
                className="border-t border-paper/15 pt-5"
              >
                <span className="font-mono text-xs text-marigold">
                  0{index + 1}
                </span>
                <h3 className="mt-4 text-xl font-medium text-paper">
                  {step.title}
                </h3>
                <p className="mt-2 text-paper/55">{step.description}</p>
              </div>
            ))}
          </div>

          <div className="mt-16 grid gap-6 border-t border-paper/10 pt-6 sm:grid-cols-3">
            {notes.map((note) => (
              <div key={note.title}>
                <h4 className="font-mono text-[10px] uppercase tracking-[0.2em] text-paper/35">
                  {note.title}
                </h4>
                <p className="mt-1 text-sm text-paper/65">{note.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
