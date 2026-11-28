import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

const nav = [
  { to: "/create", label: "Create" },
  { to: "/gallery", label: "Gallery" },
] as const;

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-paper/10 bg-ink/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link
          to="/"
          aria-label="Mandala AI home"
          className="flex items-baseline gap-2"
        >
          <span className="font-display text-2xl leading-none text-paper">
            Mandala
          </span>
          <span className="font-mono text-[10px] tracking-[0.28em] text-marigold">
            AI
          </span>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2">
          {nav.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="rounded-md px-3 py-2 text-sm text-paper/65 transition-colors hover:bg-paper/5 hover:text-paper"
              activeProps={{ className: "text-paper" }}
            >
              {item.label}
            </Link>
          ))}
          <Button asChild size="sm" className="ml-2 hidden sm:inline-flex">
            <Link to="/create">Start creating</Link>
          </Button>
        </nav>
      </div>
    </header>
  );
}
