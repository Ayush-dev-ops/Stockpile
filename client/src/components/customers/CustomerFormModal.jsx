import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { Modal } from "@/components/ui/Modal";
import { Field, Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

const schema = z.object({
  name: z.string().trim().min(1, "Name is required").max(255),
  email: z.string().trim().email("Enter a valid email").max(320),
  phone: z.string().trim().max(32).optional().or(z.literal("")),
});

const empty = { name: "", email: "", phone: "" };

export function CustomerFormModal({ open, onClose, onSubmit, submitting }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: empty,
  });

  useEffect(() => {
    if (open) reset(empty);
  }, [open, reset]);

  const submit = handleSubmit((values) => {
    onSubmit({
      name: values.name,
      email: values.email,
      phone: values.phone?.trim() ? values.phone.trim() : null,
    });
  });

  return (
    <Modal open={open} onClose={submitting ? undefined : onClose} title="Add customer" description="A new contact for orders.">
      <form onSubmit={submit} className="space-y-4 mt-2">
        <Field label="Full name" htmlFor="name" error={errors.name?.message} required>
          <Input id="name" autoComplete="off" {...register("name")} error={!!errors.name} />
        </Field>
        <Field label="Email" htmlFor="email" error={errors.email?.message} required>
          <Input id="email" type="email" autoComplete="off" {...register("email")} error={!!errors.email} />
        </Field>
        <Field label="Phone" htmlFor="phone" error={errors.phone?.message} hint="Optional">
          <Input id="phone" autoComplete="off" {...register("phone")} error={!!errors.phone} />
        </Field>

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            Add customer
          </Button>
        </div>
      </form>
    </Modal>
  );
}
