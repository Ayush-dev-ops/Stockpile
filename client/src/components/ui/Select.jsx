import { forwardRef } from "react";
import { ChevronDown } from "lucide-react";

import { cn } from "@/utils/cn";

export const Select = forwardRef(function Select(
  { className, error, children, ...rest },
  ref,
) {
  return (
    <div className="relative">
      <select
        ref={ref}
        className={cn(
          "w-full h-10 appearance-none rounded-lg border bg-foreground/[0.04] pl-3 pr-9 text-sm",
          "text-foreground",
          "focus:outline-none focus:ring-2 focus:ring-brand-500/40 focus:border-brand-500/60",
          "transition-colors duration-150",
          "disabled:bg-foreground/[0.02] disabled:cursor-not-allowed",
          
          "[&>option]:bg-surface-1 [&>option]:text-foreground",
          error ? "border-coral-400/70" : "border-foreground/10",
          className,
        )}
        {...rest}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-foreground/40" />
    </div>
  );
});
