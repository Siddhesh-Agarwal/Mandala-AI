import { Download, Trash2 } from "lucide-react";
import { relativeTime } from "@/lib/format";
import type { Image } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

type PatternPreviewDialogProps = {
  image: Image | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDelete: () => void;
};

export function PatternPreviewDialog({
  image,
  open,
  onOpenChange,
  onDelete,
}: PatternPreviewDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {image && (
        <DialogContent className="max-w-3xl gap-0 overflow-hidden border-paper/15 bg-ink p-0 text-paper">
          <DialogTitle className="sr-only">
            {image.pattern} pattern preview
          </DialogTitle>
          <DialogDescription className="sr-only">
            A larger preview of a generated {image.pattern} pattern.
          </DialogDescription>

          <div className="relative flex max-h-[68vh] items-center justify-center bg-ink">
            <img
              src={image.url}
              alt={`AI-generated ${image.pattern} pattern${image.festiveMode ? " in festive style" : ""}`}
              className="max-h-[68vh] w-full object-contain"
            />
          </div>

          <div className="flex flex-col gap-4 border-t border-paper/10 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="font-mono text-[9px] uppercase tracking-[0.18em]">
                {image.pattern}
              </Badge>
              {image.festiveMode && (
                <Badge
                  variant="secondary"
                  className="font-mono text-[9px] uppercase tracking-[0.18em]"
                >
                  Festive
                </Badge>
              )}
              <span className="font-mono text-[10px] text-paper/40">
                {relativeTime(image.createdAt)}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button variant="outline" asChild>
                <a
                  href={image.url}
                  target="_blank"
                  rel="noreferrer"
                  download={`${image.id}.jpeg`}
                >
                  <Download data-icon="inline-start" />
                  Download
                </a>
              </Button>
              <Button variant="destructive" onClick={onDelete}>
                <Trash2 data-icon="inline-start" />
                Delete
              </Button>
            </div>
          </div>
        </DialogContent>
      )}
    </Dialog>
  );
}
