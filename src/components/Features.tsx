import { Link } from "@tanstack/react-router";
import type { Pattern } from "@/lib/schemas";
import { cn } from "@/lib/utils";

const traditions: Array<{
  pattern: Pattern;
  title: string;
  description: string;
  image: string;
}> = [
  {
    pattern: "kolam",
    title: "Kolam",
    description: "A dot grid drawn in rice flour. Quiet, geometric, symmetrical.",
    image: "/patterns/kolam.svg",
  },
  {
    pattern: "rangoli",
    title: "Rangoli",
    description: "Color, petals, and lamps for festival floors and doorways.",
    image: "/patterns/rangoli.svg",
  },
  {
    pattern: "mandala",
    title: "Mandala",
    description: "Radial symmetry that keeps unfolding from the center outward.",
    image: "/patterns/mandala.svg",
  },
];

const steps = [
  {
    title: "Pick a tradition",
    description: "Kolam, Rangoli, or Mandala. Each starts from a different geometry.",
  },
  {
    title: "Set the mood",
    description:
      "Festive mode adds lamps and flowers to the prompt. Leave it off for a quieter drawing.",
  },
  {
    title: "Generate",
    description: "Workers AI draws two square patterns and saves both to the gallery.",
  },
];

export function Features() {
  return (
    <>
      <section className="border-b border-paper/10 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <h2 className="max-w-3xl font-display text-4xl text-paper sm:text-5xl">
            One studio. Three ways to draw.
          </h2>
          <p className="mt-4 max-w-md text-paper-muted">
            Choose the tradition. The AI handles the geometry.
          </p>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-12">
            {traditions.map((tradition, index) => {
              const isFeature = index === 0;
              return (
                <Link
                  key={tradition.pattern}
                  to="/create"
                  search={{ pattern: tradition.pattern }}
                  className={cn(
                    "group relative block overflow-hidden rounded-lg border border-paper/10 bg-ink-soft",
                    "aspect-[4/3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-marigold",
                    isFeature
                      ? "sm:col-span-2 lg:col-span-6 lg:aspect-[5/4]"
                      : "lg:col-span-3 lg:aspect-[3/4]",
                    index === 1 && "lg:mt-12",
                    index === 2 && "lg:mt-24",
                  )}
                >
                  <img
                    src={tradition.image}
                    alt=""
                    width={1200}
                    height={1200}
                    loading={isFeature ? "eager" : "lazy"}
                    decoding="async"
                    className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                  <span
                    className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent"
                    aria-hidden="true"
                  />
                  <span
                    className={cn(
                      "absolute inset-x-0 bottom-0 block",
                      isFeature ? "p-6 sm:p-8" : "p-5",
                    )}
                  >
                    <span
                      className={cn(
                        "block font-display text-paper",
                        isFeature ? "text-3xl sm:text-4xl" : "text-2xl sm:text-3xl",
                      )}
                    >
                      {tradition.title}
                    </span>
                    <span
                      className={cn(
                        "mt-1 block leading-relaxed text-paper/75",
                        isFeature ? "max-w-sm text-base" : "max-w-[26ch] text-sm",
                      )}
                    >
                      {tradition.description}
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <h2 className="max-w-sm font-display text-4xl text-paper sm:text-5xl">
              Three steps to the floor.
            </h2>
          </div>

          <ol className="flex flex-col">
            {steps.map((step, index) => (
              <li
                key={step.title}
                className={cn("py-8 first:pt-0", index > 0 && "border-t border-paper/10")}
              >
                <h3 className="text-xl font-medium text-paper">{step.title}</h3>
                <p className="mt-2 max-w-md leading-relaxed text-paper-muted">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
