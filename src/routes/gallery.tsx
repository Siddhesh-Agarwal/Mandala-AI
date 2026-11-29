import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { DotGridMandala } from "@/components/dot-grid-mandala";
import { DeletePatternDialog } from "@/components/gallery/delete-pattern-dialog";
import { PatternPreviewDialog } from "@/components/gallery/pattern-preview-dialog";
import { VirtualizedGallery } from "@/components/gallery/virtualized-gallery";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Field, FieldLabel } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { deleteImage, listImages } from "@/server/images.functions";
import type { GalleryFormValues, Image } from "@/types";

const DEFAULT_FILTER: GalleryFormValues = {
  pattern: "all",
  festiveModeOnly: "no",
};

const patternOptions = [
  { value: "all", label: "All" },
  { value: "kolam", label: "Kolam" },
  { value: "rangoli", label: "Rangoli" },
  { value: "mandala", label: "Mandala" },
] as const;

export const Route = createFileRoute("/gallery")({
  loader: ({ context }) =>
    context.queryClient.ensureQueryData({
      queryKey: ["images", DEFAULT_FILTER.pattern, DEFAULT_FILTER.festiveModeOnly],
      queryFn: () => listImages({ data: DEFAULT_FILTER }),
    }),
  errorComponent: ({ error, reset }) => (
    <main className="mx-auto max-w-3xl px-5 py-20 sm:px-8">
      <Alert
        variant="destructive"
        className="border-destructive/40 bg-ink-soft text-paper"
      >
        <AlertTitle>Couldn't load the gallery</AlertTitle>
        <AlertDescription className="text-paper/60">
          {error instanceof Error ? error.message : "Please try again."}
          <Button
            variant="outline"
            size="sm"
            className="mt-3 flex"
            onClick={() => reset()}
          >
            Try again
          </Button>
        </AlertDescription>
      </Alert>
    </main>
  ),
  component: GalleryPage,
});

function GalleryPage() {
  const [pattern, setPattern] = useState<GalleryFormValues["pattern"]>(
    DEFAULT_FILTER.pattern,
  );
  const [festiveModeOnly, setFestiveModeOnly] = useState<
    GalleryFormValues["festiveModeOnly"]
  >(DEFAULT_FILTER.festiveModeOnly);
  const [preview, setPreview] = useState<Image | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Image | null>(null);
  const queryClient = useQueryClient();

  const { data, error, status, isFetching, refetch } = useQuery({
    queryKey: ["images", pattern, festiveModeOnly],
    queryFn: () => listImages({ data: { pattern, festiveModeOnly } }),
    placeholderData: keepPreviousData,
  });

  const deleteMutation = useMutation({
    mutationFn: (input: { id: string; turnstileToken: string }) =>
      deleteImage({ data: input }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["images"] });
      toast.success("Pattern deleted.");
      setDeleteTarget(null);
    },
    onError: (mutationError) => {
      toast.error(
        mutationError instanceof Error
          ? mutationError.message
          : "Could not delete the pattern.",
      );
    },
  });

  const images = data ?? [];
  const total = images.length;

  function scrollToTop() {
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth";
    window.scrollTo({ top: 0, behavior });
  }

  function clearFilters() {
    setPattern(DEFAULT_FILTER.pattern);
    setFestiveModeOnly(DEFAULT_FILTER.festiveModeOnly);
    scrollToTop();
  }

  return (
    <main className="min-h-screen bg-ink">
      <div className="sticky top-16 z-30 border-y border-paper/10 bg-ink-soft">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-4 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
          <ToggleGroup
            type="single"
            value={pattern}
            onValueChange={(value) => {
              if (value) {
                setPattern(value as GalleryFormValues["pattern"]);
                scrollToTop();
              }
            }}
            variant="outline"
            spacing={2}
            className="flex-wrap justify-start"
            aria-label="Filter by tradition"
          >
            {patternOptions.map((option) => (
              <ToggleGroupItem
                key={option.value}
                value={option.value}
                className="border-paper/20 text-paper-muted hover:bg-paper/5 hover:text-paper"
              >
                {option.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>

          <div className="flex items-center justify-between gap-5 sm:justify-end">
            <p className="flex items-center gap-2 font-mono text-[11px] text-paper-muted">
              {total} {total === 1 ? "pattern" : "patterns"}
              {isFetching && <Spinner className="size-3 text-vermilion" />}
            </p>

            <Field orientation="horizontal" className="w-auto">
              <Switch
                id="festive-only"
                checked={festiveModeOnly === "yes"}
                onCheckedChange={(checked) => {
                  setFestiveModeOnly(checked ? "yes" : "no");
                  scrollToTop();
                }}
                className="data-[state=unchecked]:bg-paper/25"
              />
              <FieldLabel htmlFor="festive-only" className="text-sm text-paper-muted">
                Festive only
              </FieldLabel>
            </Field>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <h1 className="font-display text-4xl text-paper sm:text-5xl">
            Pattern gallery
          </h1>
          <Button asChild variant="outline" size="sm">
            <Link to="/create">Start creating</Link>
          </Button>
        </div>

        {status === "pending" ? (
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }, (_, index) => `skeleton-${index}`).map((key) => (
              <div
                key={key}
                className="overflow-hidden rounded-lg border border-paper/10 bg-ink-soft"
              >
                <Skeleton className="aspect-square rounded-none" />
                <div className="flex items-center justify-between p-3">
                  <Skeleton className="h-3 w-16" />
                  <Skeleton className="h-3 w-12" />
                </div>
              </div>
            ))}
          </div>
        ) : status === "error" ? (
          <Alert
            variant="destructive"
            className="border-destructive/40 bg-ink-soft text-paper"
          >
            <AlertTitle>Couldn't load the gallery</AlertTitle>
            <AlertDescription className="text-paper/60">
              {error instanceof Error ? error.message : "Please try again."}
              <Button
                variant="outline"
                size="sm"
                className="mt-3 flex"
                onClick={() => refetch()}
              >
                Try again
              </Button>
            </AlertDescription>
          </Alert>
        ) : total === 0 ? (
          <Empty className="border border-paper/15 bg-ink-soft">
            <EmptyMedia>
              <DotGridMandala size="compact" />
            </EmptyMedia>
            <EmptyHeader>
              <EmptyTitle className="font-display text-3xl text-paper">
                No patterns match these filters.
              </EmptyTitle>
              <EmptyDescription className="text-paper/55">
                Try another tradition or turn off festive mode.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button variant="outline" onClick={clearFilters}>
                Clear filters
              </Button>
            </EmptyContent>
          </Empty>
        ) : (
          <VirtualizedGallery
            images={images}
            onPreview={setPreview}
            onDelete={setDeleteTarget}
          />
        )}
      </div>

      <PatternPreviewDialog
        image={preview}
        open={Boolean(preview)}
        onOpenChange={(open) => {
          if (!open) setPreview(null);
        }}
        onDelete={() => {
          setDeleteTarget(preview);
          setPreview(null);
        }}
      />

      <DeletePatternDialog
        image={deleteTarget}
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        onConfirm={(turnstileToken) => {
          if (deleteTarget) {
            deleteMutation.mutate({ id: deleteTarget.id, turnstileToken });
          }
        }}
        isPending={deleteMutation.isPending}
      />
    </main>
  );
}
