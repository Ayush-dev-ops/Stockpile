import { useState } from "react";

import { cn } from "@/utils/cn";


function paletteFor(name = "") {
  
  const palettes = [
    "from-brand-500 to-brand-700 text-white",
    "from-sky-400 to-sky-600 text-white",
    "from-coral-400 to-coral-500 text-white",
    "from-purple-500 to-purple-700 text-white",
    "from-amber-500 to-amber-600 text-white",
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) | 0;
  return palettes[Math.abs(hash) % palettes.length];
}

const SIZES = {
  sm: "h-9 w-9 text-xs",
  md: "h-11 w-11 text-sm",
  lg: "h-14 w-14 text-base",
};

export function ProductThumb({ src, name, size = "md", className }) {
  const [errored, setErrored] = useState(false);
  const showImage = src && !errored;
  const initial = (name?.trim()?.[0] || "?").toUpperCase();

  return (
    <div
      className={cn(
        "shrink-0 overflow-hidden rounded-lg ring-1 ring-foreground/10 bg-surface-2",
        SIZES[size],
        className,
      )}
    >
      {showImage ? (
        <img
          src={src}
          alt=""
          loading="lazy"
          onError={() => setErrored(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <div
          className={cn(
            "h-full w-full flex items-center justify-center font-semibold bg-gradient-to-br",
            paletteFor(name),
          )}
        >
          {initial}
        </div>
      )}
    </div>
  );
}
