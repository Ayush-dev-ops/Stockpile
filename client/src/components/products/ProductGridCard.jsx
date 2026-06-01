import { motion } from "framer-motion";
import { Pencil, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ProductThumb } from "@/components/ui/ProductThumb";
import { formatMoney } from "@/utils/format";
import { listItemVariants } from "@/utils/motion";

export function ProductGridCard({ product, onEdit, onDelete }) {
  return (
    <motion.div
      variants={listItemVariants}
      whileHover={{ y: -2, transition: { type: "spring", stiffness: 300, damping: 22 } }}
      className="group relative rounded-lg border border-foreground/[0.06] bg-surface-1 overflow-hidden shadow-card hover:border-foreground/[0.12] hover:shadow-soft transition-colors"
    >
      <div className="relative aspect-square bg-surface-2">
        <ProductThumb
          src={product.image_url}
          name={product.name}
          className="!h-full !w-full !rounded-none !text-2xl"
        />
        
        <div className="absolute top-2 left-2">
          {product.category && (
            
            <span className="inline-flex items-center px-1.5 h-5 rounded-full text-[10px] font-medium bg-black/60 text-white ring-1 ring-inset ring-white/15 backdrop-blur-sm">
              {product.category}
            </span>
          )}
        </div>
        <div className="absolute top-2 right-2">
          {product.is_low_stock && <Badge tone="warning">low</Badge>}
        </div>

        {/* Hover-revealed action bar */}
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-end gap-1 p-1.5 bg-gradient-to-t from-surface-0/85 via-surface-0/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
          <Button variant="secondary" size="icon" className="!h-7 !w-7" onClick={() => onEdit(product)} aria-label="Edit">
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button variant="secondary" size="icon" className="!h-7 !w-7" onClick={() => onDelete(product)} aria-label="Delete">
            <Trash2 className="h-3.5 w-3.5 text-coral-300" />
          </Button>
        </div>
      </div>

      <div className="p-3 space-y-1.5">
        <div className="min-w-0">
          <p className="text-sm font-medium text-foreground truncate leading-tight" title={product.name}>{product.name}</p>
          <p className="text-[11px] text-foreground/45 font-mono truncate">{product.sku}</p>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-foreground">{formatMoney(product.price)}</span>
          <span className="text-[11px] text-foreground/55 whitespace-nowrap">
            <span className="text-foreground">{product.quantity}</span> in stock
          </span>
        </div>
      </div>
    </motion.div>
  );
}
