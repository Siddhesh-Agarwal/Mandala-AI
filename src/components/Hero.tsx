import { Link } from "@tanstack/react-router";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-paper/10">
      <div className="absolute inset-0 bg-dot-grid opacity-20" aria-hidden="true" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pt-16 pb-16 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:pt-24 lg:pb-24">
        <div className="max-w-xl">
          <h1 className="font-display text-[2.75rem] leading-[0.95] text-paper sm:text-6xl lg:text-7xl">
            Draw a Kolam
            <br />
            with a sentence.
          </h1>

          <p className="mt-6 max-w-lg text-lg leading-relaxed text-paper/70">
            Pick a tradition and a mood. Workers AI draws a Kolam, Rangoli, or Mandala and
            saves it to your gallery.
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
                Browse gallery
                <ArrowRight data-icon="inline-end" />
              </Link>
            </Button>
          </div>
        </div>

        <figure className="relative mx-auto w-full max-w-[520px]">
          <div className="rounded-xl border border-paper/10 bg-paper/5 p-2">
            <img
              src="/patterns/hero.svg"
              alt="A rangoli flower ringed by mandala petals and kolam dots on a dark ground"
              width={1200}
              height={1200}
              fetchPriority="high"
              decoding="async"
              className="aspect-square w-full rounded-lg object-cover"
            />
          </div>
        </figure>
      </div>
    </section>
  );
}
