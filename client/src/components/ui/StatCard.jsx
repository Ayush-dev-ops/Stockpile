import { motion } from "framer-motion";

import { cn } from "@/utils/cn";

const TONES = {
  brand: "bg-brand-500/15 text-brand-active ring-brand-500/30",
  sky: "bg-sky-400/15 text-sky-400 ring-sky-400/30",
  coral: "bg-coral-200/15 text-coral-200 ring-coral-200/30",
  rose: "bg-coral-500/15 text-coral-300 ring-coral-500/30",
};

export function StatCard({ icon: Icon, label, value, hint, tone = "brand", delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1], delay }}
      whileHover={{ y: -2, transition: { type: "spring", stiffness: 300, damping: 22 } }}
      className={cn(
        "relative overflow-hidden rounded-xl border border-foreground/[0.06] bg-surface-1 p-5",
        "shadow-card hover:border-foreground/[0.12] hover:shadow-soft transition-colors",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-foreground/55 truncate">{label}</p>
          <p className="mt-2 tabular-nums text-xl sm:text-2xl font-semibold tracking-tight text-foreground leading-tight">
            {value}
          </p>
          {hint && <p className="mt-1 text-xs text-foreground/40 truncate">{hint}</p>}
        </div>
        {Icon && (
          <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset", TONES[tone])}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
      
      <div className="pointer-events-none absolute -bottom-px left-5 right-5 h-px bg-gradient-to-r from-transparent via-foreground/15 to-transparent" />
    </motion.div>
  );
}
