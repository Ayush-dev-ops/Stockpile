import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

import { cn } from "@/utils/cn";
import { modalBackdropVariants, modalContentVariants } from "@/utils/motion";

export function Modal({ open, onClose, title, description, children, size = "md" }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && onClose?.();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return undefined;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = original;
    };
  }, [open]);

  const widths = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-lg",
    xl: "max-w-2xl",
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          // p-3 on mobile (tight, gives the modal more room), p-4 from sm+.
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4"
          variants={modalBackdropVariants}
          initial="initial"
          animate="animate"
          exit="exit"
        >
          <div className="absolute inset-0 bg-black/65 backdrop-blur-md" onClick={onClose} />
          <motion.div
            role="dialog"
            aria-modal="true"
            // flex column + capped height = the panel never overflows the
            // viewport. The header stays pinned, the body scrolls. 100dvh
            // (dynamic viewport) handles iOS's URL bar collapsing correctly.
            className={cn(
              "relative w-full rounded-2xl bg-surface-1 shadow-soft border border-foreground/10",
              "flex flex-col max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-2rem)]",
              widths[size],
            )}
            variants={modalContentVariants}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            <div className="flex items-start justify-between px-5 pt-5 shrink-0">
              <div className="min-w-0">
                {title && <h2 className="text-lg font-semibold text-foreground">{title}</h2>}
                {description && <p className="mt-1 text-sm text-foreground/55">{description}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close dialog"
                className="shrink-0 text-foreground/40 hover:text-foreground/80 transition-colors p-1 -mr-1"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="px-5 pb-5 pt-3 overflow-y-auto scrollbar-thin">
              {children}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
