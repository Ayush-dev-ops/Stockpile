import { cn } from "@/utils/cn";

export function Card({ className, children, ...rest }) {
  return (
    <div
      className={cn(
        "rounded-xl border border-foreground/[0.06] bg-surface-1 shadow-card",
        "backdrop-blur-sm",
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

export function CardHeader({ className, children }) {
  return (
    <div
      className={cn(
        "px-5 py-4 border-b border-foreground/[0.06] flex items-center justify-between",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function CardTitle({ className, children }) {
  return <h3 className={cn("text-base font-semibold text-foreground", className)}>{children}</h3>;
}

export function CardContent({ className, children }) {
  return <div className={cn("px-5 py-4", className)}>{children}</div>;
}
