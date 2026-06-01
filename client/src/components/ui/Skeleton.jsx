import { cn } from "@/utils/cn";


export function Skeleton({ className }) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-md bg-foreground/[0.06]",
        "before:absolute before:inset-0 before:-translate-x-full",
        "before:animate-shimmer",
        "before:bg-gradient-to-r before:from-transparent before:via-foreground/10 before:to-transparent",
        className,
      )}
    />
  );
}

export function SkeletonRow({ columns = 5 }) {
  return (
    <div className="grid grid-cols-12 gap-3 px-5 py-3 border-b border-foreground/[0.06] last:border-b-0">
      {Array.from({ length: columns }).map((_, i) => (
        <Skeleton key={i} className={cn("h-4", i === 0 ? "col-span-3" : "col-span-2")} />
      ))}
    </div>
  );
}
