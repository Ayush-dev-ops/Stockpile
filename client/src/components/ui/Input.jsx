import { forwardRef } from "react";

import { cn } from "@/utils/cn";

const fieldBase =
  "w-full rounded-lg border bg-foreground/[0.04] text-foreground placeholder:text-foreground/35 " +
  "focus:outline-none focus:ring-2 focus:ring-brand-500/40 focus:border-brand-500/60 " +
  "transition-colors duration-150 disabled:bg-foreground/[0.02] disabled:cursor-not-allowed";

export const Input = forwardRef(function Input(
  { className, type = "text", error, ...rest },
  ref,
) {
  return (
    <input
      ref={ref}
      type={type}
      className={cn(
        fieldBase,
        "h-10 px-3 text-sm",
        error ? "border-coral-400/70" : "border-foreground/10",
        className,
      )}
      {...rest}
    />
  );
});

export const Textarea = forwardRef(function Textarea(
  { className, error, rows = 3, ...rest },
  ref,
) {
  return (
    <textarea
      ref={ref}
      rows={rows}
      className={cn(
        fieldBase,
        "px-3 py-2 text-sm",
        error ? "border-coral-400/70" : "border-foreground/10",
        className,
      )}
      {...rest}
    />
  );
});

export function Field({ label, htmlFor, error, hint, required, children }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={htmlFor} className="text-sm font-medium text-foreground/80">
          {label}
          {required && <span className="text-coral-400 ml-0.5">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="text-xs text-coral-300">{error}</p>
      ) : hint ? (
        <p className="text-xs text-foreground/45">{hint}</p>
      ) : null}
    </div>
  );
}
