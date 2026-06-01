import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { customersApi } from "@/api/customers";

const KEY = "customers";

export function useCustomers(params) {
  return useQuery({
    queryKey: [KEY, params],
    queryFn: () => customersApi.list(params),
    placeholderData: (prev) => prev,
  });
}

export function useCustomer(id) {
  return useQuery({
    queryKey: [KEY, "detail", id],
    queryFn: () => customersApi.get(id),
    enabled: Boolean(id),
  });
}

function invalidate(qc) {
  qc.invalidateQueries({ queryKey: [KEY] });
  qc.invalidateQueries({ queryKey: ["dashboard"] });
}

export function useCreateCustomer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: customersApi.create,
    onSuccess: () => {
      invalidate(qc);
      toast.success("Customer added");
    },
    onError: (err) => toast.error(err.message || "Could not add customer"),
  });
}

export function useDeleteCustomer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: customersApi.remove,
    onSuccess: () => {
      invalidate(qc);
      toast.success("Customer removed");
    },
    onError: (err) => toast.error(err.message || "Could not remove customer"),
  });
}
