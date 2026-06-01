import { forwardRef } from "react";
import { Loader2 } from "lucide-react";

import { cn } from "@/utils/cn";

const VARIANTS = {
  // Solid green CTA — white text reads cleanly on both themes.
  primary:
    "bg-brand-500 text-white hover:bg-brand-600 active:bg-brand-700 shadow-sm focus-visible:ring-brand-400/60",
  secondary:
    "bg-foreground/[0.04] text-foreground/85 border border-foreground/10 hover:bg-foreground/[0.08] hover:text-foreground active:bg-foreground/[0.12] focus-visible:ring-foreground/30",
  ghost:
    "bg-transparent text-foreground/65 hover:bg-foreground/5 hover:text-foreground focus-visible:ring-foreground/20",
  // Same logic: red bg always wants high-contrast white text.
  danger:
    "bg-coral-500 text-white hover:bg-coral-400 active:bg-coral-500/90 shadow-sm focus-visible:ring-coral-400/60",
};

const SIZES = {
  sm: "h-8 px-3 text-sm",
  md: "h-10 px-4 text-sm",
  lg: "h-11 px-5 text-base",
  icon: "h-9 w-9",
};

export const Button = forwardRef(function Button(
  {
    type = "button",
    variant = "primary",
    size = "md",
    loading = false,
    disabled,
    className,
    children,
    ...rest
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg font-medium",
        "transition-all duration-200 ease-out",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-surface-0",
        "disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none",
        "active:scale-[0.98]",
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...rest}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
});
