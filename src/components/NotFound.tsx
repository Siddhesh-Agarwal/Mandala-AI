import { Link } from "@tanstack/react-router";
import { DotGridMandala } from "@/components/dot-grid-mandala";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

export function NotFound() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center px-5 py-20">
      <Empty className="border border-paper/15 bg-ink-soft">
        <EmptyMedia>
          <DotGridMandala size="compact" />
        </EmptyMedia>
        <EmptyHeader>
          <EmptyTitle className="font-display text-3xl text-paper">
            This page slipped off the grid.
          </EmptyTitle>
          <EmptyDescription className="text-paper/55">
            The pattern you're looking for isn't here. Head back to the studio.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button asChild>
            <Link to="/">Back to the studio</Link>
          </Button>
        </EmptyContent>
      </Empty>
    </main>
  );
}
