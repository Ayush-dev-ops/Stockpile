import { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { ArrowLeft, Plus, Trash2, ShoppingCart, AlertTriangle } from "lucide-react";

import { useProducts } from "@/hooks/useProducts";
import { useCustomers } from "@/hooks/useCustomers";
import { useCreateOrder } from "@/hooks/useOrders";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Field, Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { ProductThumb } from "@/components/ui/ProductThumb";
import { formatMoney } from "@/utils/format";
import { listItemVariants, listVariants } from "@/utils/motion";

const schema = z.object({
  customer_id: z.coerce.number({ invalid_type_error: "Pick a customer" }).int().positive("Pick a customer"),
  items: z
    .array(
      z.object({
        product_id: z.coerce.number().int().positive("Pick a product"),
        quantity: z.coerce.number().int().min(1, "Min 1"),
      }),
    )
    .min(1, "Add at least one item"),
});

export function NewOrderPage() {
  const navigate = useNavigate();

  
  const { data: productsPage, isLoading: productsLoading } = useProducts({ size: 100 });
  const { data: customersPage, isLoading: customersLoading } = useCustomers({ size: 100 });
  const createOrder = useCreateOrder();

  const products = productsPage?.items ?? [];
  const customers = customersPage?.items ?? [];

  const productsById = useMemo(
    () => Object.fromEntries(products.map((p) => [p.id, p])),
    [products],
  );

  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      customer_id: "",
      items: [{ product_id: "", quantity: 1 }],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "items" });
  const watched = watch("items") ?? [];

  const liveTotal = watched.reduce((sum, row) => {
    const product = productsById[Number(row?.product_id)];
    const qty = Number(row?.quantity) || 0;
    if (!product || qty <= 0) return sum;
    return sum + Number(product.price) * qty;
  }, 0);

  const submit = handleSubmit((values) => {
    createOrder.mutate(
      {
        customer_id: Number(values.customer_id),
        items: values.items.map((i) => ({
          product_id: Number(i.product_id),
          quantity: Number(i.quantity),
        })),
      },
      { onSuccess: (order) => navigate(`/orders/${order.id}`) },
    );
  });

  return (
    <div>
      <PageHeader
        title="New order"
        subtitle="Pick a customer, add line items, place the order."
        actions={
          <Link to="/orders">
            <Button variant="secondary">
              <ArrowLeft className="h-4 w-4" />
              Back to orders
            </Button>
          </Link>
        }
      />

      <form onSubmit={submit} className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Customer</CardTitle>
            </CardHeader>
            <CardContent>
              <Field error={errors.customer_id?.message} required>
                <Select {...register("customer_id")} error={!!errors.customer_id} disabled={customersLoading}>
                  <option value="">{customersLoading ? "Loading customers…" : "Select a customer"}</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} — {c.email}
                    </option>
                  ))}
                </Select>
              </Field>
              {!customersLoading && customers.length === 0 && (
                <p className="text-xs text-coral-300 mt-2">
                  No customers yet. <Link to="/customers" className="underline">Add one first</Link>.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Line items</CardTitle>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => append({ product_id: "", quantity: 1 })}
                disabled={productsLoading}
              >
                <Plus className="h-4 w-4" />
                Add item
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              {/* One header row of labels so each item row stays a clean grid. */}
              <div className="hidden sm:grid grid-cols-12 gap-4 px-5 py-3 text-xs font-medium text-foreground/45 uppercase tracking-wide border-b border-foreground/[0.06]">
                <span className="col-span-7">Product</span>
                <span className="col-span-2">Quantity</span>
                <span className="col-span-2 text-right">Line total</span>
                <span className="col-span-1" aria-hidden="true" />
              </div>

              <motion.ul variants={listVariants} initial="hidden" animate="show" className="divide-y divide-foreground/[0.06]">
                {fields.map((field, idx) => {
                  const row = watched[idx];
                  const product = row ? productsById[Number(row.product_id)] : null;
                  const qty = Number(row?.quantity) || 0;
                  const lineTotal = product ? Number(product.price) * qty : 0;
                  const overStock = product && qty > product.quantity;
                  const errProduct = errors.items?.[idx]?.product_id?.message;
                  const errQty = errors.items?.[idx]?.quantity?.message;

                  return (
                    <motion.li key={field.id} variants={listItemVariants} className="px-5 py-4">
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                        {/* Thumb + select live in the same cell with their own
                            gap, so the spacing is guaranteed regardless of grid
                            column widths or the sidebar's collapsed state. */}
                        <div className="sm:col-span-7 flex items-center gap-3 min-w-0">
                          <ProductThumb
                            src={product?.image_url}
                            name={product?.name || "?"}
                            size="md"
                          />
                          <div className="flex-1 min-w-0">
                            <Select
                              {...register(`items.${idx}.product_id`)}
                              error={!!errProduct}
                              disabled={productsLoading}
                            >
                              <option value="">{productsLoading ? "Loading products…" : "Select a product"}</option>
                              {products.map((p) => (
                                <option key={p.id} value={p.id} disabled={p.quantity === 0}>
                                  {p.name} · {p.sku} · {formatMoney(p.price)}
                                  {p.quantity === 0 ? " (out of stock)" : ` · ${p.quantity} in stock`}
                                </option>
                              ))}
                            </Select>
                          </div>
                        </div>

                        <div className="sm:col-span-2">
                          <Input
                            type="number"
                            min="1"
                            step="1"
                            {...register(`items.${idx}.quantity`)}
                            error={!!errQty}
                          />
                        </div>

                        <div className="sm:col-span-2 text-sm font-medium text-foreground sm:text-right">
                          {formatMoney(lineTotal)}
                        </div>

                        <div className="sm:col-span-1 flex sm:justify-end">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => remove(idx)}
                            disabled={fields.length === 1}
                            aria-label="Remove line"
                          >
                            <Trash2 className="h-4 w-4 text-coral-300" />
                          </Button>
                        </div>
                      </div>

                      
                      {(errProduct || errQty || overStock) && (
                        <div className="mt-2 ml-[3.5rem] text-xs space-y-1">
                          {errProduct && <p className="text-coral-300">{errProduct}</p>}
                          {errQty && <p className="text-coral-300">{errQty}</p>}
                          {overStock && (
                            <p className="inline-flex items-center gap-1 text-coral-200">
                              <AlertTriangle className="h-3.5 w-3.5" />
                              Only {product.quantity} in stock — backend will reject this.
                            </p>
                          )}
                        </div>
                      )}
                    </motion.li>
                  );
                })}
              </motion.ul>

              {errors.items?.message && (
                <p className="px-5 py-3 text-xs text-coral-300">{errors.items.message}</p>
              )}
            </CardContent>
          </Card>
        </div>

        <aside className="lg:col-span-1">
          <Card className="sticky top-6">
            <CardHeader>
              <CardTitle>Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-foreground/55">Items</span>
                <span className="text-sm text-foreground">{watched.length}</span>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-foreground/[0.06]">
                <span className="text-sm text-foreground/55">Total (preview)</span>
                <span className="text-lg font-semibold text-foreground">{formatMoney(liveTotal)}</span>
              </div>
              <p className="text-xs text-foreground/40">
                The backend recomputes the final total using locked product prices.
              </p>
              <Button type="submit" loading={createOrder.isPending} className="w-full mt-2">
                <ShoppingCart className="h-4 w-4" />
                Place order
              </Button>
            </CardContent>
          </Card>
        </aside>
      </form>
    </div>
  );
}
