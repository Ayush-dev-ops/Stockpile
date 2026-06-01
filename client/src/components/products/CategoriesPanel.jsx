import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Package, Tag } from "lucide-react";

import { ProductThumb } from "@/components/ui/ProductThumb";
import { cn } from "@/utils/cn";
import { formatMoney } from "@/utils/format";


export function CategoriesPanel({ products, onSelect }) {
  const groups = useMemo(() => {
    const map = new Map();
    for (const p of products) {
      const key = p.category || "Uncategorised";
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(p);
    }
    return [...map.entries()]
      .sort(([a], [b]) => {
        // Uncategorised always last; the rest alphabetical.
        if (a === "Uncategorised") return 1;
        if (b === "Uncategorised") return -1;
        return a.localeCompare(b);
      })
      .map(([name, items]) => ({ name, items }));
  }, [products]);

  if (groups.length === 0) {
    return (
      <div className="rounded-xl border border-foreground/[0.06] bg-surface-1 px-5 py-10 text-center text-sm text-foreground/55">
        No products to organise yet.
      </div>
    );
  }

  return (
    <motion.ul
      initial="hidden"
      animate="show"
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05 } } }}
      className="space-y-3"
    >
      {groups.map((group) => (
        <CategoryRow key={group.name} group={group} onSelect={onSelect} />
      ))}
    </motion.ul>
  );
}

function CategoryRow({ group, onSelect }) {
  const [open, setOpen] = useState(false);
  const previewThumbs = group.items.slice(0, 4);
  const remaining = Math.max(group.items.length - previewThumbs.length, 0);

  return (
    <motion.li
      variants={{
        hidden: { opacity: 0, y: 8 },
        show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 260, damping: 24 } },
      }}
      onHoverStart={() => setOpen(true)}
      onHoverEnd={() => setOpen(false)}
      className={cn(
        "group rounded-xl border bg-surface-1 overflow-hidden shadow-card transition-colors",
        open ? "border-brand-500/40" : "border-foreground/[0.06]",
      )}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-lg ring-1 ring-inset transition-colors",
              open
                ? "bg-brand-500/20 ring-brand-500/40 text-brand-500"
                : "bg-foreground/[0.04] ring-foreground/10 text-foreground/55",
            )}
          >
            <Tag className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-base font-semibold text-foreground truncate">{group.name}</p>
            <p className="text-xs text-foreground/50">
              {group.items.length} product{group.items.length === 1 ? "" : "s"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          
          <motion.div
            animate={{ opacity: open ? 0 : 1, x: open ? 8 : 0 }}
            transition={{ duration: 0.2 }}
            className="hidden sm:flex items-center -space-x-2"
          >
            {previewThumbs.map((p) => (
              <ProductThumb
                key={p.id}
                src={p.image_url}
                name={p.name}
                size="sm"
                className="ring-2 ring-surface-1"
              />
            ))}
            {remaining > 0 && (
              <span className="ml-2 text-xs font-medium text-foreground/55">
                +{remaining}
              </span>
            )}
          </motion.div>

          <motion.div
            animate={{ rotate: open ? 180 : 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            className="text-foreground/45"
          >
            <ChevronDown className="h-4 w-4" />
          </motion.div>
        </div>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="border-t border-foreground/[0.06] p-4">
              <motion.ul
                initial="hidden"
                animate="show"
                variants={{
                  hidden: {},
                  show: { transition: { staggerChildren: 0.04, delayChildren: 0.05 } },
                }}
                className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3"
              >
                {group.items.map((p) => (
                  <motion.li
                    key={p.id}
                    variants={{
                      hidden: { opacity: 0, y: 8, scale: 0.97 },
                      show: { opacity: 1, y: 0, scale: 1 },
                    }}
                    transition={{ type: "spring", stiffness: 260, damping: 22 }}
                  >
                    <button
                      type="button"
                      onClick={() => onSelect?.(p)}
                      className="group/item w-full text-left rounded-lg p-2 hover:bg-foreground/[0.04] transition-colors"
                    >
                      <ProductThumb
                        src={p.image_url}
                        name={p.name}
                        className="!h-20 !w-full !rounded-md"
                      />
                      <p className="mt-2 text-xs font-medium text-foreground truncate" title={p.name}>
                        {p.name}
                      </p>
                      <p className="text-[11px] text-foreground/55">{formatMoney(p.price)}</p>
                    </button>
                  </motion.li>
                ))}
              </motion.ul>
              {group.items.length === 0 && (
                <div className="flex items-center justify-center gap-2 py-6 text-sm text-foreground/45">
                  <Package className="h-4 w-4" />
                  Nothing here yet.
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.li>
  );
}
