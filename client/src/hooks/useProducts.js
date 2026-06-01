import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { productsApi } from "@/api/products";

const KEY = "products";

export function useProducts(params) {
  return useQuery({
    queryKey: [KEY, params],
    queryFn: () => productsApi.list(params),
    placeholderData: (prev) => prev, 
  });
}

export function useProductCategories() {
  return useQuery({
    queryKey: [KEY, "categories"],
    queryFn: productsApi.categories,
    
    staleTime: 120_000,
  });
}

export function useProduct(id) {
  return useQuery({
    queryKey: [KEY, "detail", id],
    queryFn: () => productsApi.get(id),
    enabled: Boolean(id),
  });
}

function invalidate(qc) {
  qc.invalidateQueries({ queryKey: [KEY] });
  qc.invalidateQueries({ queryKey: ["dashboard"] });
}

export function useCreateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: productsApi.create,
    onSuccess: () => {
      invalidate(qc);
      toast.success("Product created");
    },
    onError: (err) => toast.error(err.message || "Could not create product"),
  });
}

export function useUpdateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }) => productsApi.update(id, payload),
    onSuccess: () => {
      invalidate(qc);
      toast.success("Product updated");
    },
    onError: (err) => toast.error(err.message || "Could not update product"),
  });
}

export function useDeleteProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: productsApi.remove,
    onSuccess: () => {
      invalidate(qc);
      toast.success("Product deleted");
    },
    onError: (err) => toast.error(err.message || "Could not delete product"),
  });
}
