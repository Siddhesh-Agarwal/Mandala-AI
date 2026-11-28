import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { cn } from "@/lib/utils";

export const TURNSTILE_SITEKEY = "0x4AAAAAAGXWiUE9VeS1Otzf";

const SCRIPT_ID = "cf-turnstile-script";
const SCRIPT_SRC =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

type TurnstileTheme = "light" | "dark" | "auto";
type TurnstileSize = "normal" | "compact" | "flexible";
type TurnstileAppearance = "always" | "execute" | "interaction-only";

type TurnstileOptions = {
  sitekey: string;
  action?: string;
  theme?: TurnstileTheme;
  size?: TurnstileSize;
  appearance?: TurnstileAppearance;
  callback?: (token: string) => void;
  "expired-callback"?: () => void;
  "error-callback"?: () => void;
  "timeout-callback"?: () => void;
};

type TurnstileApi = {
  render: (container: HTMLElement, options: TurnstileOptions) => string;
  reset: (widgetId?: string) => void;
  remove: (widgetId?: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let scriptPromise: Promise<void> | null = null;

function loadTurnstile(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise<void>((resolve, reject) => {
    const existing = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
    const script = existing ?? document.createElement("script");

    const fail = () => {
      scriptPromise = null;
      reject(new Error("Turnstile failed to load."));
    };

    const finish = () => {
      if (window.turnstile) {
        resolve();
      } else {
        fail();
      }
    };

    if (!existing) {
      script.id = SCRIPT_ID;
      script.src = SCRIPT_SRC;
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }

    script.addEventListener("load", finish, { once: true });
    script.addEventListener("error", fail, { once: true });
  });

  return scriptPromise;
}

export type TurnstileWidgetHandle = {
  reset: () => void;
};

type TurnstileWidgetProps = {
  action: string;
  theme?: TurnstileTheme;
  size?: TurnstileSize;
  className?: string;
  onToken: (token: string | null) => void;
  onError?: () => void;
};

export const TurnstileWidget = forwardRef<TurnstileWidgetHandle, TurnstileWidgetProps>(
  function TurnstileWidget(
    { action, theme = "light", size = "normal", className, onToken, onError },
    ref,
  ) {
    const containerRef = useRef<HTMLDivElement>(null);
    const widgetIdRef = useRef<string | null>(null);
    const onTokenRef = useRef(onToken);
    const onErrorRef = useRef(onError);

    useEffect(() => {
      onTokenRef.current = onToken;
      onErrorRef.current = onError;
    });

    useImperativeHandle(
      ref,
      () => ({
        reset() {
          if (!widgetIdRef.current || !window.turnstile) return;
          window.turnstile.reset(widgetIdRef.current);
          onTokenRef.current(null);
        },
      }),
      [],
    );

    useEffect(() => {
      let cancelled = false;
      const container = containerRef.current;
      if (!container) return;

      loadTurnstile()
        .then(() => {
          if (cancelled || !window.turnstile) return;

          try {
            widgetIdRef.current = window.turnstile.render(container, {
              sitekey: TURNSTILE_SITEKEY,
              action,
              theme,
              size,
              callback: (token) => onTokenRef.current(token),
              "expired-callback": () => onTokenRef.current(null),
              "error-callback": () => {
                onTokenRef.current(null);
                onErrorRef.current?.();
              },
            });
          } catch {
            onTokenRef.current(null);
            onErrorRef.current?.();
          }
        })
        .catch(() => {
          if (!cancelled) {
            onTokenRef.current(null);
            onErrorRef.current?.();
          }
        });

      return () => {
        cancelled = true;
        if (widgetIdRef.current && window.turnstile) {
          window.turnstile.remove(widgetIdRef.current);
          widgetIdRef.current = null;
        }
      };
    }, [action, theme, size]);

    return <div ref={containerRef} className={cn("min-h-[65px]", className)} />;
  },
);
