import { cn } from "@/utils/cn";

const TONES = {
  neutral: "bg-foreground/5 text-foreground/70 ring-foreground/10",
  brand: "bg-brand-500/15 text-brand-active ring-brand-500/30",
  success: "bg-brand-500/15 text-brand-active ring-brand-500/30",
  info: "bg-sky-400/15 text-sky-400 ring-sky-400/30",
  warning: "bg-coral-200/15 text-coral-200 ring-coral-200/30",
  danger: "bg-coral-500/15 text-coral-200 ring-coral-500/30",
};

export function Badge({ tone = "neutral", className, children }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset",
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
