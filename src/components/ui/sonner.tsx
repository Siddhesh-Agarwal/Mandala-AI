import { Toaster as Sonner, type ToasterProps } from "sonner";

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="dark"
      className="toaster group"
      style={
        {
          "--normal-bg": "var(--paper)",
          "--normal-text": "var(--ink)",
          "--normal-border": "color-mix(in oklab, var(--ink) 15%, transparent)",
          "--success-bg": "var(--peacock)",
          "--success-text": "var(--paper)",
          "--error-bg": "var(--destructive)",
          "--error-text": "var(--paper)",
        } as React.CSSProperties
      }
      {...props}
    />
  );
};

export { Toaster };
