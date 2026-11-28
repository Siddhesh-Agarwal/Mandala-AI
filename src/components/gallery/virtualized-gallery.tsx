import { useWindowVirtualizer } from "@tanstack/react-virtual";
import { type RefObject, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { PatternCard } from "@/components/pattern-card";
import { useGalleryMetrics } from "@/hooks/use-gallery-metrics";
import type { Image } from "@/types";

const GAP = 20;
const CAPTION_HEIGHT = 56;
const emptySubscribe = () => () => {};

type VirtualizedGalleryProps = {
  images: Image[];
  onPreview: (image: Image) => void;
  onDelete: (image: Image) => void;
};

function chunk<T>(items: T[], size: number): T[][] {
  const rows: T[][] = [];
  for (let index = 0; index < items.length; index += size) {
    rows.push(items.slice(index, index + size));
  }
  return rows;
}

export function VirtualizedGallery({
  images,
  onPreview,
  onDelete,
}: VirtualizedGalleryProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  return (
    <div ref={containerRef} data-testid="gallery-grid">
      {mounted ? (
        <WindowGallery
          images={images}
          scrollRef={containerRef}
          onPreview={onPreview}
          onDelete={onDelete}
        />
      ) : (
        <StaticGrid images={images} onPreview={onPreview} onDelete={onDelete} />
      )}
    </div>
  );
}

function StaticGrid({ images, onPreview, onDelete }: VirtualizedGalleryProps) {
  return (
    <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
      {images.slice(0, 8).map((image) => (
        <PatternCard
          key={image.id}
          image={image}
          onPreview={() => onPreview(image)}
          onDelete={() => onDelete(image)}
        />
      ))}
    </div>
  );
}

function WindowGallery({
  images,
  scrollRef,
  onPreview,
  onDelete,
}: VirtualizedGalleryProps & { scrollRef: RefObject<HTMLElement | null> }) {
  const { columns, width } = useGalleryMetrics(scrollRef);
  const [scrollMargin, setScrollMargin] = useState(0);

  useEffect(() => {
    const update = () => {
      const element = scrollRef.current;
      if (element) {
        setScrollMargin(element.getBoundingClientRect().top + window.scrollY);
      }
    };

    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [scrollRef]);

  const rows = chunk(images, columns);
  const rowHeight =
    columns > 0 ? (width - GAP * (columns - 1)) / columns + CAPTION_HEIGHT + GAP : 0;

  const virtualizer = useWindowVirtualizer({
    count: rows.length,
    estimateSize: () => rowHeight,
    overscan: 3,
    scrollMargin,
  });

  // biome-ignore lint/correctness/useExhaustiveDependencies: remeasure when the layout or row count changes
  useEffect(() => {
    virtualizer.measure();
  }, [virtualizer, rowHeight, columns, images.length]);

  return (
    <div className="relative" style={{ height: virtualizer.getTotalSize() }}>
      {virtualizer.getVirtualItems().map((row) => (
        <div
          key={row.key}
          data-virtual-row
          className="absolute inset-x-0 top-0 grid gap-5"
          style={{
            transform: `translateY(${row.start - scrollMargin}px)`,
            gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
          }}
        >
          {rows[row.index]?.map((image) => (
            <PatternCard
              key={image.id}
              image={image}
              onPreview={() => onPreview(image)}
              onDelete={() => onDelete(image)}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
