import { motion } from "framer-motion";
import { Mail, Phone, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { CustomerAvatar } from "./CustomerAvatar";
import { formatDate } from "@/utils/format";
import { listItemVariants } from "@/utils/motion";

export function CustomerGridCard({ customer, onDelete }) {
  return (
    <motion.div
      variants={listItemVariants}
      whileHover={{ y: -2, transition: { type: "spring", stiffness: 300, damping: 22 } }}
      className="group relative rounded-xl border border-foreground/[0.06] bg-surface-1 p-4 shadow-card hover:border-foreground/[0.12] hover:shadow-soft transition-colors"
    >
      <div className="flex items-start gap-3">
        <CustomerAvatar name={customer.name} size="md" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-foreground truncate" title={customer.name}>
            {customer.name}
          </p>
          <p className="text-[11px] text-foreground/45">
            Added {formatDate(customer.created_at)}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onDelete(customer)}
          aria-label="Remove"
          className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-md text-foreground/45 hover:text-coral-300 hover:bg-foreground/[0.05]"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-3 space-y-1.5 text-xs">
        <a
          href={`mailto:${customer.email}`}
          className="flex items-center gap-2 text-foreground/70 hover:text-brand-500 transition-colors min-w-0"
        >
          <Mail className="h-3.5 w-3.5 text-foreground/40 shrink-0" />
          <span className="truncate">{customer.email}</span>
        </a>
        {customer.phone ? (
          <div className="flex items-center gap-2 text-foreground/60">
            <Phone className="h-3.5 w-3.5 text-foreground/40 shrink-0" />
            <span className="truncate">{customer.phone}</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-foreground/35">
            <Phone className="h-3.5 w-3.5 shrink-0" />
            <span>—</span>
          </div>
        )}
      </div>
    </motion.div>
  );
}
