import { Link } from "@tanstack/react-router";
import { ArrowRight, Sparkles } from "lucide-react";
import { DotGridMandala } from "@/components/dot-grid-mandala";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-paper/10">
      <div className="absolute inset-0 bg-dot-grid opacity-40" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -top-40 right-[-12%] size-[520px] rounded-full bg-marigold/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:py-28">
        <div className="max-w-2xl">
          <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.26em] text-marigold">
            <span className="size-1.5 rounded-full bg-marigold" aria-hidden="true" />
            AI-generated folk art
          </p>

          <h1 className="mt-6 font-display text-5xl leading-[0.95] text-paper sm:text-6xl lg:text-7xl">
            Draw a Kolam
            <br />
            with a sentence.
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-paper/65">
            Pick a tradition, choose a mood, and let Workers AI draw a Kolam,
            Rangoli, or Mandala for the floor. Every pattern is saved to your
            gallery as a square JPEG.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="xl">
              <Link to="/create">
                <Sparkles data-icon="inline-start" />
                Start creating
              </Link>
            </Button>
            <Button asChild size="xl" variant="outline">
              <Link to="/gallery">
                Browse the gallery
                <ArrowRight data-icon="inline-end" />
              </Link>
            </Button>
          </div>

          <p className="mt-8 font-mono text-[10px] uppercase tracking-[0.22em] text-paper/35">
            Kolam · Rangoli · Mandala
          </p>
        </div>

        <div className="relative flex flex-col items-center justify-center">
          <DotGridMandala size="hero" className="text-glow" />
          <p className="mt-6 max-w-xs text-center font-mono text-[10px] uppercase leading-relaxed tracking-[0.18em] text-paper/35">
            Every pattern starts on a dot grid
          </p>
        </div>
      </div>
    </section>
  );
}
