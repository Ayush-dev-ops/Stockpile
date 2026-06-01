import { Search } from "lucide-react";

import { cn } from "@/utils/cn";

export function SearchInput({ value, onChange, placeholder = "Search…", className }) {
  return (
    <div className={cn("relative", className)}>
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-foreground/35 pointer-events-none" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={cn(
          "w-full h-10 rounded-lg border border-foreground/10 bg-foreground/[0.04] pl-9 pr-3 text-sm",
          "placeholder:text-foreground/35 text-foreground",
          "focus:outline-none focus:ring-2 focus:ring-brand-500/40 focus:border-brand-500/60",
          "transition-colors duration-150",
        )}
      />
    </div>
  );
}
