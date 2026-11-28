import { Download, Eye, Trash2 } from "lucide-react";
import { relativeTime } from "@/lib/format";
import type { Image } from "@/types";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card, CardFooter } from "./ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "./ui/tooltip";

type PatternCardProps = {
  image: Image;
  onPreview: () => void;
  onDelete: () => void;
};

export function PatternCard({ image, onPreview, onDelete }: PatternCardProps) {
  return (
    <Card className="group gap-0 overflow-hidden p-0 transition-transform duration-200 hover:-translate-y-1">
      <div className="relative aspect-square overflow-hidden bg-ink">
        <img
          src={image.url}
          alt={`AI-generated ${image.pattern} pattern${image.festiveMode ? " in festive style" : ""}`}
          loading="lazy"
          decoding="async"
          className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />

        <button
          type="button"
          onClick={onPreview}
          className="absolute inset-0 z-10 cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-marigold focus-visible:ring-inset"
          aria-label={`Preview ${image.pattern} pattern`}
        >
          <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
        </button>

        <div className="absolute right-3 bottom-3 z-20 flex gap-2 opacity-100 transition-opacity duration-200 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                size="icon-sm"
                variant="paper"
                onClick={onPreview}
                aria-label="Preview pattern"
              >
                <Eye data-icon="inline-start" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Preview</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button size="icon-sm" variant="paper" asChild>
                <a
                  href={image.url}
                  target="_blank"
                  rel="noreferrer"
                  download={`${image.id}.jpeg`}
                  aria-label="Download pattern"
                >
                  <Download data-icon="inline-start" />
                </a>
              </Button>
            </TooltipTrigger>
            <TooltipContent>Download</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                size="icon-sm"
                variant="destructive"
                onClick={onDelete}
                aria-label="Delete pattern"
              >
                <Trash2 data-icon="inline-start" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Delete</TooltipContent>
          </Tooltip>
        </div>
      </div>

      <CardFooter className="flex items-center justify-between gap-2 px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant="paper"
            className="font-mono text-[10px] uppercase tracking-[0.18em]"
          >
            {image.pattern}
          </Badge>
          {image.festiveMode && (
            <Badge
              variant="festive"
              className="font-mono text-[10px] uppercase tracking-[0.18em]"
            >
              Festive
            </Badge>
          )}
        </div>
        <time
          dateTime={image.createdAt}
          className="shrink-0 font-mono text-[10px] text-ink/45"
        >
          {relativeTime(image.createdAt)}
        </time>
      </CardFooter>
    </Card>
  );
}
