import { useEffect, useState, type RefObject } from "react";

type GalleryMetrics = {
  columns: number;
  width: number;
};

export function useGalleryMetrics(
  ref: RefObject<HTMLElement | null>,
): GalleryMetrics {
  const [metrics, setMetrics] = useState<GalleryMetrics>({
    columns: 4,
    width: 1200,
  });

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const measure = () => {
      const width = element.clientWidth;
      setMetrics({
        width,
        columns: width >= 1024 ? 4 : width >= 768 ? 3 : width >= 560 ? 2 : 1,
      });
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);

  return metrics;
}
