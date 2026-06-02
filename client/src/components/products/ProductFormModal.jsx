import { useEffect, useId } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { Modal } from "@/components/ui/Modal";
import { Field, Input, Textarea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { ProductThumb } from "@/components/ui/ProductThumb";
import { useProductCategories } from "@/hooks/useProducts";


const optionalUrl = z
  .string()
  .max(500)
  .optional()
  .or(z.literal(""))
  .refine(
    (v) => !v || /^(https?:\/\/|\/)/.test(v),
    "Use a full URL (https://…) or a path starting with /",
  );

const schema = z.object({
  sku: z.string().trim().min(1, "SKU is required").max(64),
  name: z.string().trim().min(1, "Name is required").max(255),
  description: z.string().max(1000).optional().or(z.literal("")),
  image_url: optionalUrl,
  category: z.string().trim().max(64).optional().or(z.literal("")),
  price: z.coerce.number({ invalid_type_error: "Enter a price" }).min(0, "Must be ≥ 0"),
  quantity: z.coerce.number({ invalid_type_error: "Enter a quantity" }).int("Whole numbers only").min(0, "Must be ≥ 0"),
  low_stock_threshold: z.coerce.number().int().min(0, "Must be ≥ 0"),
});

const empty = {
  sku: "",
  name: "",
  description: "",
  image_url: "",
  category: "",
  price: "",
  quantity: "",
  low_stock_threshold: 10,
};

export function ProductFormModal({ open, onClose, onSubmit, initial, submitting }) {
  const isEdit = Boolean(initial);
  const datalistId = useId();

  const { data: existingCategories = [] } = useProductCategories();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: empty,
  });

  useEffect(() => {
    if (open) {
      reset(
        initial
          ? {
              sku: initial.sku,
              name: initial.name,
              description: initial.description ?? "",
              image_url: initial.image_url ?? "",
              category: initial.category ?? "",
              price: String(initial.price),
              quantity: initial.quantity,
              low_stock_threshold: initial.low_stock_threshold,
            }
          : empty,
      );
    }
  }, [open, initial, reset]);

  // Live preview for the image URL the user is typing.
  const watchedImage = watch("image_url");
  const watchedName = watch("name");

  const submit = handleSubmit((values) => {
    const payload = {
      ...values,
      description: values.description?.trim() ? values.description.trim() : null,
      image_url: values.image_url?.trim() ? values.image_url.trim() : null,
      category: values.category?.trim() ? values.category.trim() : null,
      price: Number(values.price).toFixed(2),
    };
    onSubmit(payload);
  });

  return (
    <Modal
      open={open}
      onClose={submitting ? undefined : onClose}
      title={isEdit ? "Edit product" : "New product"}
      description={isEdit ? "Update the catalogue entry." : "Add an item to your catalogue."}
      size="xl"
    >
      <form onSubmit={submit} className="space-y-3 sm:space-y-4 mt-2">
        <div className="flex items-start gap-3 sm:gap-4">
          {/* md thumb on phones, lg from sm+ — gives the URL input breathing room. */}
          <div className="hidden sm:block">
            <ProductThumb src={watchedImage || null} name={watchedName} size="lg" />
          </div>
          <div className="sm:hidden">
            <ProductThumb src={watchedImage || null} name={watchedName} size="md" />
          </div>
          <div className="flex-1 min-w-0">
            <Field label="Image URL" htmlFor="image_url" error={errors.image_url?.message} hint="Optional. A square 400×400 image works best.">
              <Input id="image_url" autoComplete="off" placeholder="https://…" {...register("image_url")} error={!!errors.image_url} />
            </Field>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="SKU" htmlFor="sku" error={errors.sku?.message} required>
            <Input id="sku" autoComplete="off" {...register("sku")} error={!!errors.sku} />
          </Field>
          <Field label="Name" htmlFor="name" error={errors.name?.message} required>
            <Input id="name" {...register("name")} error={!!errors.name} />
          </Field>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Category" htmlFor="category" error={errors.category?.message} hint="Optional. Pick an existing one or type a new one.">
            <Input id="category" list={datalistId} autoComplete="off" placeholder="e.g. Electronics" {...register("category")} error={!!errors.category} />
            <datalist id={datalistId}>
              {existingCategories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </Field>
          <Field
            label="Low-stock at"
            htmlFor="low_stock_threshold"
            error={errors.low_stock_threshold?.message}
            hint="Flag when at/below"
          >
            <Input
              id="low_stock_threshold"
              type="number"
              min="0"
              step="1"
              {...register("low_stock_threshold")}
              error={!!errors.low_stock_threshold}
            />
          </Field>
        </div>

        <Field label="Description" htmlFor="description" error={errors.description?.message}>
          <Textarea id="description" rows={2} {...register("description")} />
        </Field>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Price (₹)" htmlFor="price" error={errors.price?.message} required>
            <Input id="price" type="number" step="0.01" min="0" {...register("price")} error={!!errors.price} />
          </Field>
          <Field label="Quantity" htmlFor="quantity" error={errors.quantity?.message} required>
            <Input id="quantity" type="number" min="0" step="1" {...register("quantity")} error={!!errors.quantity} />
          </Field>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            {isEdit ? "Save changes" : "Create product"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
