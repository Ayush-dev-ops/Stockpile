import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, XCircle, User, Mail, Truck, PackageCheck } from "lucide-react";

import { useOrder, useCancelOrder, useUpdateOrderStatus } from "@/hooks/useOrders";
import { useCustomer } from "@/hooks/useCustomers";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/ErrorState";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ProductThumb } from "@/components/ui/ProductThumb";
import { OrderStatusStepper } from "@/components/orders/OrderStatusStepper";
import { formatMoney, formatDateTime } from "@/utils/format";
import { listItemVariants, listVariants } from "@/utils/motion";

const STATUS_TONE = {
  CONFIRMED: "info",
  DISPATCHED: "warning",
  DELIVERED: "success",
  CANCELLED: "neutral",
};

export function OrderDetailPage() {
  const { id } = useParams();

  const { data: order, isLoading, isError, error, refetch } = useOrder(id);
  const { data: customer } = useCustomer(order?.customer_id);
  const cancelMut = useCancelOrder();
  const updateStatusMut = useUpdateOrderStatus();
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (isLoading) {
    return (
      <div>
        <PageHeader title="Order" />
        <div className="space-y-3">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div>
        <PageHeader title="Order" />
        <ErrorState message={error?.message} onRetry={refetch} />
      </div>
    );
  }

  const canCancel = order.status === "CONFIRMED";
  const canDispatch = order.status === "CONFIRMED";
  const canDeliver = order.status === "DISPATCHED";

  return (
    <div>
      <PageHeader
        title={`Order #${order.id}`}
        subtitle={`Placed ${formatDateTime(order.created_at)}`}
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            <Link to="/orders">
              <Button variant="secondary">
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>
            </Link>
            {canDispatch && (
              <Button
                variant="primary"
                loading={updateStatusMut.isPending}
                onClick={() => updateStatusMut.mutate({ id: order.id, status: "DISPATCHED" })}
              >
                <Truck className="h-4 w-4" />
                Mark as dispatched
              </Button>
            )}
            {canDeliver && (
              <Button
                variant="primary"
                loading={updateStatusMut.isPending}
                onClick={() => updateStatusMut.mutate({ id: order.id, status: "DELIVERED" })}
              >
                <PackageCheck className="h-4 w-4" />
                Mark as delivered
              </Button>
            )}
            {canCancel && (
              <Button variant="danger" onClick={() => setConfirmOpen(true)}>
                <XCircle className="h-4 w-4" />
                Cancel order
              </Button>
            )}
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Delivery progress</CardTitle>
              <Badge tone={STATUS_TONE[order.status] || "neutral"}>{order.status.toLowerCase()}</Badge>
            </CardHeader>
            <CardContent>
              <OrderStatusStepper order={order} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Line items</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="hidden sm:grid grid-cols-12 gap-3 px-5 py-3 text-xs font-medium text-foreground/45 uppercase tracking-wide border-b border-foreground/[0.06]">
                <span className="col-span-6">Product</span>
                <span className="col-span-2 text-right">Unit price</span>
                <span className="col-span-2 text-right">Qty</span>
                <span className="col-span-2 text-right">Line total</span>
              </div>
              <motion.ul variants={listVariants} initial="hidden" animate="show" className="divide-y divide-foreground/[0.06]">
                {order.items.map((item) => (
                  <motion.li
                    key={item.id}
                    variants={listItemVariants}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-3 px-5 py-3 items-center"
                  >
                    <div className="sm:col-span-6 flex items-center gap-3 min-w-0">
                      <ProductThumb src={item.product_image_url} name={item.product_name} size="sm" />
                      <span className="text-sm font-medium text-foreground truncate">{item.product_name}</span>
                    </div>
                    <div className="sm:col-span-2 text-sm text-foreground/65 sm:text-right">{formatMoney(item.unit_price)}</div>
                    <div className="sm:col-span-2 text-sm text-foreground/65 sm:text-right">{item.quantity}</div>
                    <div className="sm:col-span-2 text-sm font-medium text-foreground sm:text-right">{formatMoney(item.line_total)}</div>
                  </motion.li>
                ))}
              </motion.ul>
              <div className="flex items-center justify-between px-5 py-4 border-t border-foreground/[0.06] bg-foreground/[0.02]">
                <span className="text-sm text-foreground/55">Total</span>
                <span className="text-lg font-semibold text-foreground">{formatMoney(order.total_amount)}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        <aside>
          <Card>
            <CardHeader>
              <CardTitle>Customer</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-foreground/85">
                <User className="h-4 w-4 text-foreground/40" />
                <span className="font-medium">{order.customer_name}</span>
              </div>
              {customer?.email && (
                <div className="flex items-center gap-2 text-sm text-foreground/70">
                  <Mail className="h-4 w-4 text-foreground/40" />
                  <a href={`mailto:${customer.email}`} className="hover:text-brand-active">
                    {customer.email}
                  </a>
                </div>
              )}
              {customer?.phone && <div className="text-sm text-foreground/50">{customer.phone}</div>}
            </CardContent>
          </Card>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() =>
          cancelMut.mutate(order.id, {
            onSuccess: () => setConfirmOpen(false),
          })
        }
        loading={cancelMut.isPending}
        title={`Cancel order #${order.id}?`}
        description="Inventory will be returned to stock. This can't be undone."
        confirmLabel="Yes, cancel order"
      />
    </div>
  );
}
