import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Sparkles } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { DotGridMandala } from "@/components/dot-grid-mandala";
import { DeletePatternDialog } from "@/components/gallery/delete-pattern-dialog";
import { PatternPreviewDialog } from "@/components/gallery/pattern-preview-dialog";
import { PatternCard } from "@/components/pattern-card";
import { PatternGlyph } from "@/components/pattern-glyph";
import {
  TurnstileWidget,
  type TurnstileWidgetHandle,
} from "@/components/turnstile-widget";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { GenerateInput, Pattern } from "@/lib/schemas";
import { deleteImage, generateImages } from "@/server/images.functions";
import type { Image } from "@/types";

const traditions: Array<{ value: Pattern; label: string }> = [
  { value: "kolam", label: "Kolam" },
  { value: "rangoli", label: "Rangoli" },
  { value: "mandala", label: "Mandala" },
];

function isPattern(value: unknown): value is Pattern {
  return value === "kolam" || value === "rangoli" || value === "mandala";
}

export const Route = createFileRoute("/create")({
  validateSearch: (search: Record<string, unknown>): { pattern?: Pattern } => ({
    pattern: isPattern(search.pattern) ? search.pattern : undefined,
  }),
  component: CreatePage,
});

function CreatePage() {
  const { pattern: searchPattern } = Route.useSearch();
  const pattern = searchPattern ?? "kolam";
  const navigate = useNavigate();
  const [festiveMode, setFestiveMode] = useState<GenerateInput["festiveMode"]>("no");
  const [images, setImages] = useState<Image[]>([]);
  const [preview, setPreview] = useState<Image | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Image | null>(null);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const turnstileRef = useRef<TurnstileWidgetHandle>(null);
  const queryClient = useQueryClient();

  const generate = useMutation({
    mutationFn: (token: string) =>
      generateImages({ data: { pattern, festiveMode, turnstileToken: token } }),
    onMutate: () => setImages([]),
    onSuccess: (rows) => setImages(rows),
    onSettled: () => turnstileRef.current?.reset(),
  });

  const deleteMutation = useMutation({
    mutationFn: (input: { id: string; turnstileToken: string }) =>
      deleteImage({ data: input }),
    onSuccess: (_row, { id }) => {
      setImages((current) => current.filter((image) => image.id !== id));
      queryClient.invalidateQueries({ queryKey: ["images"] });
      toast.success("Pattern deleted.");
      setDeleteTarget(null);
    },
    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : "Could not delete the pattern.",
      );
    },
  });

  return (
    <main className="min-h-screen bg-ink">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-paper/45 transition-colors hover:text-paper"
        >
          <ArrowLeft data-icon="inline-start" />
          Back to the studio
        </Link>

        <div className="mt-8">
          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-marigold">
            The studio
          </p>
          <h1 className="mt-3 font-display text-4xl text-paper sm:text-5xl">
            Draw a pattern.
          </h1>
          <p className="mt-3 max-w-xl text-paper/55">
            Two decisions. Workers AI draws two square patterns and saves both to the
            gallery.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-[380px_1fr]">
          <Card className="h-fit gap-0 bg-paper p-6">
            <CardHeader className="px-0">
              <h2 className="font-display text-3xl text-ink">Recipe</h2>
              <p className="mt-1 text-sm text-ink/55">
                Pick a tradition and set the mood.
              </p>
            </CardHeader>

            <CardContent className="px-0 pt-6">
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  if (!turnstileToken) return;
                  generate.mutate(turnstileToken);
                }}
              >
                <FieldGroup>
                  <FieldSet>
                    <FieldLegend className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink/50">
                      Tradition
                    </FieldLegend>
                    <ToggleGroup
                      type="single"
                      value={pattern}
                      onValueChange={(value) => {
                        if (isPattern(value)) {
                          generate.reset();
                          navigate({
                            to: "/create",
                            search: { pattern: value },
                            replace: true,
                          });
                        }
                      }}
                      disabled={generate.isPending}
                      variant="outline"
                      spacing={2}
                      className="grid w-full grid-cols-3 gap-2"
                      aria-label="Choose a tradition"
                    >
                      {traditions.map((tradition) => (
                        <ToggleGroupItem
                          key={tradition.value}
                          value={tradition.value}
                          className="h-auto flex-col gap-2 px-2 py-3"
                        >
                          <PatternGlyph pattern={tradition.value} className="size-9" />
                          <span className="text-xs">{tradition.label}</span>
                        </ToggleGroupItem>
                      ))}
                    </ToggleGroup>
                  </FieldSet>

                  <Field>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex flex-col gap-1.5">
                        <FieldLabel htmlFor="festive-mode" className="text-ink">
                          Festive mode
                        </FieldLabel>
                        <FieldDescription className="text-ink/55">
                          Adds lamps and flowers to the prompt.
                        </FieldDescription>
                      </div>
                      <Switch
                        id="festive-mode"
                        checked={festiveMode === "yes"}
                        onCheckedChange={(checked) =>
                          setFestiveMode(checked ? "yes" : "no")
                        }
                        disabled={generate.isPending}
                      />
                    </div>
                  </Field>

                  <Field>
                    <p className="text-sm font-medium text-ink">Verification</p>
                    <TurnstileWidget
                      ref={turnstileRef}
                      action="generate"
                      theme="light"
                      onToken={setTurnstileToken}
                    />
                    <FieldDescription className="text-ink/55">
                      Protected by Cloudflare Turnstile.
                    </FieldDescription>
                  </Field>

                  <Button
                    type="submit"
                    size="xl"
                    className="w-full"
                    disabled={generate.isPending || !turnstileToken}
                  >
                    {generate.isPending ? (
                      <Spinner data-icon="inline-start" />
                    ) : (
                      <Sparkles data-icon="inline-start" />
                    )}
                    {generate.isPending ? "Generating…" : "Generate pattern"}
                  </Button>
                </FieldGroup>
              </form>
            </CardContent>
          </Card>

          <section
            className="relative min-h-[440px] overflow-hidden rounded-lg border border-paper/15 bg-ink-soft p-5 sm:p-6"
            aria-live="polite"
            aria-busy={generate.isPending}
          >
            <div
              className="pointer-events-none absolute inset-0 bg-dot-grid opacity-30"
              aria-hidden="true"
            />

            <div className="relative flex items-center justify-between gap-4">
              <h2 className="font-mono text-[10px] uppercase tracking-[0.2em] text-paper/45">
                Canvas
              </h2>
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-paper/35">
                {generate.isPending
                  ? "Drawing"
                  : images.length > 0
                    ? `${images.length} patterns`
                    : "Empty"}
              </span>
            </div>

            <div className="relative mt-5">
              {generate.isPending ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {["primary", "secondary"].map((key) => (
                    <div
                      key={key}
                      className="overflow-hidden rounded-lg border border-paper/10"
                    >
                      <Skeleton className="aspect-square rounded-none" />
                      <div className="flex items-center justify-between p-3">
                        <Skeleton className="h-3 w-16" />
                        <Skeleton className="h-3 w-12" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : generate.isError ? (
                <Alert
                  variant="destructive"
                  className="border-destructive/40 bg-ink text-paper"
                >
                  <AlertTitle>The AI couldn't finish that pattern.</AlertTitle>
                  <AlertDescription className="text-paper/60">
                    {generate.error instanceof Error
                      ? generate.error.message
                      : "Please try again."}
                  </AlertDescription>
                </Alert>
              ) : images.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {images.map((image) => (
                    <PatternCard
                      key={image.id}
                      image={image}
                      onPreview={() => setPreview(image)}
                      onDelete={() => setDeleteTarget(image)}
                    />
                  ))}
                </div>
              ) : (
                <Empty className="border border-paper/15">
                  <EmptyMedia>
                    <DotGridMandala size="compact" />
                  </EmptyMedia>
                  <EmptyHeader>
                    <EmptyTitle className="font-display text-3xl text-paper">
                      The canvas is empty.
                    </EmptyTitle>
                    <EmptyDescription className="text-paper/55">
                      Pick a tradition and generate your first pattern.
                    </EmptyDescription>
                  </EmptyHeader>
                </Empty>
              )}
            </div>
          </section>
        </div>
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
