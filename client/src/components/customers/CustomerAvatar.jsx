import { cn } from "@/utils/cn";


const PALETTES = [
  "from-brand-400/60 to-brand-600/60",
  "from-sky-400/60 to-sky-500/60",
  "from-coral-400/60 to-coral-500/60",
  "from-amber-400/60 to-amber-500/60",
  "from-purple-400/60 to-purple-600/60",
  "from-pink-400/60 to-pink-600/60",
];

function paletteFor(name = "") {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) | 0;
  return PALETTES[Math.abs(h) % PALETTES.length];
}

const SIZES = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-14 w-14 text-base",
};

export function CustomerAvatar({ name, size = "md", className }) {
  const initial = (name?.trim()?.[0] || "?").toUpperCase();
  const second = name?.trim()?.split(/\s+/)?.[1]?.[0]?.toUpperCase() || "";
  return (
    <div
      className={cn(
        "shrink-0 rounded-full flex items-center justify-center font-semibold text-white",
        "ring-1 ring-foreground/10 bg-gradient-to-br",
        paletteFor(name),
        SIZES[size],
        className,
      )}
      aria-hidden="true"
    >
      {initial}
      {second}
    </div>
  );
}
