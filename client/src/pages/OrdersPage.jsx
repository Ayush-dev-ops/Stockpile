import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Plus, ShoppingCart, ExternalLink } from "lucide-react";

import { useOrders } from "@/hooks/useOrders";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Pagination } from "@/components/ui/Pagination";
import { SkeletonRow } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { formatMoney, formatDateTime } from "@/utils/format";
import { listItemVariants, listVariants } from "@/utils/motion";

const STATUS_TONE = {
  CONFIRMED: "info",
  DISPATCHED: "warning",
  DELIVERED: "success",
  CANCELLED: "neutral",
};

export function OrdersPage() {
  const [page, setPage] = useState(1);
  const [size] = useState(15);

  const { data, isLoading, isError, error, refetch } = useOrders({ page, size });

  return (
    <div>
      <PageHeader
        title="Orders"
        subtitle="Every order placed, newest first."
        actions={
          <Link to="/orders/new">
            <Button>
              <Plus className="h-4 w-4" />
              New order
            </Button>
          </Link>
        }
      />

      <Card>
        <CardContent className="p-0">
          <div className="hidden md:grid grid-cols-12 gap-3 px-5 py-3 text-xs font-medium text-foreground/45 uppercase tracking-wide border-b border-foreground/[0.06]">
            <span className="col-span-2">Order</span>
            <span className="col-span-3">Customer</span>
            <span className="col-span-2">Items</span>
            <span className="col-span-2 text-right">Total</span>
            <span className="col-span-2">Placed</span>
            <span className="col-span-1 text-right">Status</span>
          </div>

          {isLoading && Array.from({ length: 8 }).map((_, i) => <SkeletonRow key={i} columns={6} />)}

          {isError && <ErrorState message={error?.message} onRetry={refetch} />}

          {!isLoading && !isError && data && data.items.length === 0 && (
            <EmptyState
              icon={ShoppingCart}
              title="No orders yet"
              description="Place your first order to see it here."
              action={
                <Link to="/orders/new">
                  <Button>
                    <Plus className="h-4 w-4" />
                    New order
                  </Button>
                </Link>
              }
            />
          )}

          {!isLoading && !isError && data && data.items.length > 0 && (
            <motion.ul variants={listVariants} initial="hidden" animate="show" className="divide-y divide-foreground/[0.06]">
              {data.items.map((o) => (
                <motion.li key={o.id} variants={listItemVariants}>
                  <Link
                    to={`/orders/${o.id}`}
                    className="grid grid-cols-1 md:grid-cols-12 gap-3 px-5 py-3 hover:bg-foreground/[0.03] transition-colors"
                  >
                    <div className="md:col-span-2 text-sm font-semibold text-foreground flex items-center gap-2">
                      #{o.id}
                      <ExternalLink className="h-3.5 w-3.5 text-foreground/30" />
                    </div>
                    <div className="md:col-span-3 text-sm text-foreground/80 truncate">{o.customer_name}</div>
                    <div className="md:col-span-2 text-sm text-foreground/65">
                      {o.item_count} item{o.item_count === 1 ? "" : "s"}
                    </div>
                    <div className="md:col-span-2 md:text-right text-sm font-medium text-foreground">
                      {formatMoney(o.total_amount)}
                    </div>
                    <div className="md:col-span-2 text-sm text-foreground/45">{formatDateTime(o.created_at)}</div>
                    <div className="md:col-span-1 md:text-right">
                      <Badge tone={STATUS_TONE[o.status] || "neutral"}>{o.status.toLowerCase()}</Badge>
                    </div>
                  </Link>
                </motion.li>
              ))}
            </motion.ul>
          )}

          {!isLoading && !isError && data && data.items.length > 0 && (
            <div className="border-t border-foreground/[0.06]">
              <Pagination page={data.page} pages={data.pages} total={data.total} size={data.size} onChange={setPage} />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
