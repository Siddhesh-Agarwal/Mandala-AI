import { Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  TurnstileWidget,
  type TurnstileWidgetHandle,
} from "@/components/turnstile-widget";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Spinner } from "@/components/ui/spinner";
import type { Image } from "@/types";

type DeletePatternDialogProps = {
  image: Image | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (turnstileToken: string) => void;
  isPending: boolean;
};

export function DeletePatternDialog({
  image,
  open,
  onOpenChange,
  onConfirm,
  isPending,
}: DeletePatternDialogProps) {
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const turnstileRef = useRef<TurnstileWidgetHandle>(null);

  useEffect(() => {
    if (!open) {
      setTurnstileToken(null);
      turnstileRef.current?.reset();
    }
  }, [open]);

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="border-paper/15 bg-ink text-paper">
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this pattern?</AlertDialogTitle>
          <AlertDialogDescription className="text-paper/55">
            {image
              ? `This removes the ${image.pattern} image and its gallery entry.`
              : "This removes the image and its gallery entry."}{" "}
            It can't be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <TurnstileWidget
          ref={turnstileRef}
          action="delete"
          theme="dark"
          size="flexible"
          onToken={setTurnstileToken}
        />
        <AlertDialogFooter>
          <AlertDialogCancel className="border-paper/20 bg-transparent text-paper hover:bg-paper/10 hover:text-paper">
            Keep it
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={() => {
              if (!turnstileToken) return;
              onConfirm(turnstileToken);
            }}
            disabled={isPending || !turnstileToken}
          >
            {isPending ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <Trash2 data-icon="inline-start" />
            )}
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
