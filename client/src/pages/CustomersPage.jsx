import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Trash2,
  Users,
  Mail,
  Phone,
  LayoutGrid,
  Rows3,
} from "lucide-react";

import {
  useCustomers,
  useCreateCustomer,
  useDeleteCustomer,
} from "@/hooks/useCustomers";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { SearchInput } from "@/components/ui/SearchInput";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton, SkeletonRow } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { CustomerFormModal } from "@/components/customers/CustomerFormModal";
import { CustomerAvatar } from "@/components/customers/CustomerAvatar";
import { CustomerGridCard } from "@/components/customers/CustomerGridCard";
import { formatDate } from "@/utils/format";
import { listItemVariants, listVariants } from "@/utils/motion";
import { cn } from "@/utils/cn";
import { safeStorage } from "@/utils/safeStorage";

const VIEW_STORAGE_KEY = "stockpile:customers-view";

export function CustomersPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [view, setView] = useState(() => (safeStorage.get(VIEW_STORAGE_KEY) === "grid" ? "grid" : "table"));
  const [formOpen, setFormOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);

  useEffect(() => {
    safeStorage.set(VIEW_STORAGE_KEY, view);
  }, [view]);

  // Grid mode fits more per row, so pull a bigger page to avoid one-row pages.
  const size = view === "grid" ? 18 : 10;

  const { data, isLoading, isError, error, refetch, isFetching } = useCustomers({
    search,
    page,
    size,
  });

  const createMut = useCreateCustomer();
  const deleteMut = useDeleteCustomer();

  return (
    <div>
      <PageHeader
        title="Customers"
        subtitle="People you've sold to."
        actions={
          <Button onClick={() => setFormOpen(true)}>
            <Plus className="h-4 w-4" />
            Add customer
          </Button>
        }
      />

      <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
        <SearchInput
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search by name or email…"
          className="sm:max-w-sm flex-1"
        />
        <div className="flex items-center gap-2 sm:ml-auto">
          {isFetching && !isLoading && <span className="text-xs text-foreground/35">Refreshing…</span>}
          <ViewToggle value={view} onChange={setView} />
        </div>
      </div>

      {isError ? (
        <Card>
          <CardContent>
            <ErrorState message={error?.message} onRetry={refetch} />
          </CardContent>
        </Card>
      ) : isLoading ? (
        view === "grid" ? <GridSkeleton /> : <TableSkeleton />
      ) : data && data.items.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={Users}
              title={search ? "No matching customers" : "No customers yet"}
              description={search ? "Try a different name or email." : "Add your first customer to start placing orders."}
              action={
                !search && (
                  <Button onClick={() => setFormOpen(true)}>
                    <Plus className="h-4 w-4" />
                    Add customer
                  </Button>
                )
              }
            />
          </CardContent>
        </Card>
      ) : view === "grid" ? (
        <GridView customers={data.items} onDelete={setPendingDelete} />
      ) : (
        <TableView customers={data.items} onDelete={setPendingDelete} />
      )}

      {!isLoading && !isError && data && data.items.length > 0 && (
        <div className="mt-3">
          <Card>
            <Pagination
              page={data.page}
              pages={data.pages}
              total={data.total}
              size={data.size}
              onChange={setPage}
            />
          </Card>
        </div>
      )}

      <CustomerFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={(payload) =>
          createMut.mutate(payload, { onSuccess: () => setFormOpen(false) })
        }
        submitting={createMut.isPending}
      />

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        onConfirm={() =>
          deleteMut.mutate(pendingDelete.id, { onSuccess: () => setPendingDelete(null) })
        }
        loading={deleteMut.isPending}
        title="Remove this customer?"
        description={
          pendingDelete &&
          `"${pendingDelete.name}" will be removed. Past orders they placed will still appear in your history.`
        }
        confirmLabel="Remove"
      />
    </div>
  );
}

function ViewToggle({ value, onChange }) {
  return (
    <div
      role="tablist"
      aria-label="View"
      className="inline-flex rounded-lg border border-foreground/10 bg-foreground/[0.04] p-0.5"
    >
      {[
        { id: "table", icon: Rows3, label: "Table view" },
        { id: "grid", icon: LayoutGrid, label: "Grid view" },
      ].map(({ id, icon: Icon, label }) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={value === id}
          title={label}
          onClick={() => onChange(id)}
          className={cn(
            "h-9 w-9 inline-flex items-center justify-center rounded-md transition-colors",
            value === id ? "bg-foreground/[0.08] text-foreground" : "text-foreground/45 hover:text-foreground",
          )}
        >
          <Icon className="h-4 w-4" />
        </button>
      ))}
    </div>
  );
}

const GRID_COLS =
  "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3";

function GridView({ customers, onDelete }) {
  return (
    <motion.div variants={listVariants} initial="hidden" animate="show" className={GRID_COLS}>
      {customers.map((c) => (
        <CustomerGridCard key={c.id} customer={c} onDelete={onDelete} />
      ))}
    </motion.div>
  );
}

function GridSkeleton() {
  return (
    <div className={GRID_COLS}>
      {Array.from({ length: 10 }).map((_, i) => (
        <div key={i} className="rounded-xl border border-foreground/[0.06] bg-surface-1 p-4 shadow-card">
          <div className="flex items-start gap-3">
            <Skeleton className="h-10 w-10 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-3.5 w-3/4" />
              <Skeleton className="h-2.5 w-1/3" />
            </div>
          </div>
          <div className="mt-3 space-y-2">
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  );
}

function TableSkeleton() {
  return (
    <Card>
      <CardContent className="p-0">
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonRow key={i} columns={5} />
        ))}
      </CardContent>
    </Card>
  );
}

function TableView({ customers, onDelete }) {
  return (
    <Card>
      <CardContent className="p-0">
        <div className="hidden md:grid grid-cols-12 gap-3 px-5 py-3 text-xs font-medium text-foreground/45 uppercase tracking-wide border-b border-foreground/[0.06]">
          <span className="col-span-4">Name</span>
          <span className="col-span-4">Email</span>
          <span className="col-span-2">Phone</span>
          <span className="col-span-1">Added</span>
          <span className="col-span-1 text-right">Actions</span>
        </div>

        <motion.ul variants={listVariants} initial="hidden" animate="show" className="divide-y divide-foreground/[0.06]">
          {customers.map((c) => (
            <motion.li
              key={c.id}
              variants={listItemVariants}
              className="grid grid-cols-1 md:grid-cols-12 gap-3 px-5 py-3 items-center hover:bg-foreground/[0.03] transition-colors"
            >
              <div className="md:col-span-4 min-w-0 flex items-center gap-3">
                <CustomerAvatar name={c.name} size="sm" />
                <p className="text-sm font-medium text-foreground truncate">{c.name}</p>
              </div>
              <div className="md:col-span-4 text-sm text-foreground/70 truncate flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-foreground/35 shrink-0" />
                <a href={`mailto:${c.email}`} className="hover:text-brand-500 truncate">{c.email}</a>
              </div>
              <div className="md:col-span-2 text-sm text-foreground/65 truncate flex items-center gap-2">
                {c.phone ? (
                  <>
                    <Phone className="h-3.5 w-3.5 text-foreground/35 shrink-0" />
                    <span className="truncate">{c.phone}</span>
                  </>
                ) : (
                  <span className="text-foreground/35">—</span>
                )}
              </div>
              <div className="md:col-span-1 text-sm text-foreground/45">{formatDate(c.created_at)}</div>
              <div className="md:col-span-1 flex md:justify-end">
                <Button variant="ghost" size="icon" onClick={() => onDelete(c)} aria-label="Delete">
                  <Trash2 className="h-4 w-4 text-coral-300" />
                </Button>
              </div>
            </motion.li>
          ))}
        </motion.ul>
      </CardContent>
    </Card>
  );
}
