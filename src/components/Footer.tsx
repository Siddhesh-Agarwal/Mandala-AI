import { Link } from "@tanstack/react-router";

export function Footer() {
  return (
    <footer className="border-t border-paper/10 bg-ink">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-12 sm:px-8 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-3xl text-paper">Mandala</span>
            <span className="font-mono text-[10px] tracking-[0.28em] text-marigold">
              AI
            </span>
          </div>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-paper/55">
            Kolam, Rangoli, and Mandala patterns, drawn with Workers AI and kept
            in your gallery.
          </p>
        </div>

        <nav className="flex flex-wrap gap-x-8 gap-y-3 font-mono text-[10px] uppercase tracking-[0.16em] text-paper/45">
          <Link to="/create" className="transition-colors hover:text-paper">
            Create
          </Link>
          <Link to="/gallery" className="transition-colors hover:text-paper">
            Gallery
          </Link>
          <a
            href="https://github.com/Siddhesh-Agarwal/Mandala-AI"
            target="_blank"
            rel="noreferrer"
            className="transition-colors hover:text-paper"
          >
            Source
          </a>
        </nav>
      </div>

      <div className="border-t border-paper/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-5 font-mono text-[10px] uppercase tracking-[0.16em] text-paper/30 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <span>Kolam · Rangoli · Mandala / Workers AI on Cloudflare</span>
          <span>© 2026 Centille</span>
        </div>
      </div>
    </footer>
  );
}
