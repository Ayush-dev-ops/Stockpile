import { motion } from "framer-motion";
import { CheckCircle2, Truck, PackageCheck, Circle, XCircle } from "lucide-react";

import { cn } from "@/utils/cn";
import { formatDateTime } from "@/utils/format";

const STEPS = [
  { key: "CONFIRMED", label: "Confirmed", icon: CheckCircle2, timeField: "created_at" },
  { key: "DISPATCHED", label: "Dispatched", icon: Truck, timeField: "dispatched_at" },
  { key: "DELIVERED", label: "Delivered", icon: PackageCheck, timeField: "delivered_at" },
];

// Position of each status in the forward flow, so we can colour past steps.
const RANK = { CONFIRMED: 0, DISPATCHED: 1, DELIVERED: 2 };

export function OrderStatusStepper({ order }) {
  if (order.status === "CANCELLED") {
    return (
      <div className="flex items-center gap-3 rounded-lg border border-coral-400/30 bg-coral-500/10 px-4 py-3">
        <XCircle className="h-5 w-5 text-coral-300 shrink-0" />
        <div>
          <p className="text-sm font-medium text-foreground">Cancelled</p>
          <p className="text-xs text-foreground/55">
            {order.cancelled_at ? formatDateTime(order.cancelled_at) : "Stock returned to inventory."}
          </p>
        </div>
      </div>
    );
  }

  const currentRank = RANK[order.status] ?? 0;

  return (
    <ol className="grid grid-cols-3 gap-3">
      {STEPS.map((step, idx) => {
        const reached = idx <= currentRank;
        const isCurrent = idx === currentRank;
        const Icon = reached ? step.icon : Circle;
        const at = order[step.timeField];

        return (
          <li key={step.key} className="relative">
            {/* Connector line to the next step (skip on last item) */}
            {idx < STEPS.length - 1 && (
              <div className="absolute left-1/2 top-5 h-px w-full bg-foreground/8 -z-0">
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: idx < currentRank ? 1 : 0 }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.2 + idx * 0.1 }}
                  style={{ originX: 0 }}
                  className="h-full bg-brand-500/70"
                />
              </div>
            )}

            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: "easeOut", delay: 0.1 + idx * 0.08 }}
              className="relative z-10 flex flex-col items-center text-center"
            >
              <motion.div
                animate={isCurrent ? { scale: [1, 1.08, 1] } : { scale: 1 }}
                transition={isCurrent ? { duration: 2.4, repeat: Infinity, ease: "easeInOut" } : {}}
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-full ring-2 transition-colors",
                  reached
                    ? "bg-brand-500/20 ring-brand-500/60 text-brand-active"
                    : "bg-surface-2 ring-foreground/10 text-foreground/35",
                )}
              >
                <Icon className="h-5 w-5" />
              </motion.div>
              <p
                className={cn(
                  "mt-2 text-xs font-medium",
                  reached ? "text-foreground" : "text-foreground/45",
                )}
              >
                {step.label}
              </p>
              <p className="text-[11px] text-foreground/40 mt-0.5 min-h-[14px]">
                {reached && at ? formatDateTime(at) : "—"}
              </p>
            </motion.div>
          </li>
        );
      })}
    </ol>
  );
}
