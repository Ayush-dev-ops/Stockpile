import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { ordersApi } from "@/api/orders";

const KEY = "orders";

export function useOrders(params) {
  return useQuery({
    queryKey: [KEY, params],
    queryFn: () => ordersApi.list(params),
    placeholderData: (prev) => prev,
  });
}

export function useOrder(id) {
  return useQuery({
    queryKey: [KEY, "detail", id],
    queryFn: () => ordersApi.get(id),
    enabled: Boolean(id),
  });
}

function invalidate(qc) {
  qc.invalidateQueries({ queryKey: [KEY] });
  // Orders mutate inventory, so the dashboard + products list must refresh too.
  qc.invalidateQueries({ queryKey: ["dashboard"] });
  qc.invalidateQueries({ queryKey: ["products"] });
}

export function useCreateOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ordersApi.create,
    onSuccess: (order) => {
      invalidate(qc);
      toast.success(`Order #${order.id} placed`);
    },
    onError: (err) => toast.error(err.message || "Could not place order"),
  });
}

export function useCancelOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ordersApi.cancel,
    onSuccess: () => {
      invalidate(qc);
      toast.success("Order cancelled — stock returned");
    },
    onError: (err) => toast.error(err.message || "Could not cancel order"),
  });
}

export function useUpdateOrderStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }) => ordersApi.updateStatus(id, status),
    onSuccess: (order) => {
      invalidate(qc);
      const tone = order.status === "DISPATCHED" ? "Marked as dispatched" : "Marked as delivered";
      toast.success(tone);
    },
    onError: (err) => toast.error(err.message || "Could not update order status"),
  });
}
