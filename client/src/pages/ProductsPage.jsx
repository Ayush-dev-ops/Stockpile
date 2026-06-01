import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Plus,
  Pencil,
  Trash2,
  PackageOpen,
  LayoutGrid,
  Rows3,
  Tag,
  X,
  AlertTriangle,
} from "lucide-react";

import {
  useProducts,
  useCreateProduct,
  useUpdateProduct,
  useDeleteProduct,
  useProductCategories,
} from "@/hooks/useProducts";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { SearchInput } from "@/components/ui/SearchInput";
import { Select } from "@/components/ui/Select";
import { Pagination } from "@/components/ui/Pagination";
import { SkeletonRow, Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ProductThumb } from "@/components/ui/ProductThumb";
import { ProductFormModal } from "@/components/products/ProductFormModal";
import { ProductGridCard } from "@/components/products/ProductGridCard";
import { CategoriesPanel } from "@/components/products/CategoriesPanel";
import { formatMoney, formatDate } from "@/utils/format";
import { listItemVariants, listVariants } from "@/utils/motion";
import { cn } from "@/utils/cn";
import { safeStorage } from "@/utils/safeStorage";

// "sortBy:direction" string encoding so the <Select> only carries one value.
const SORT_OPTIONS = [
  { value: "created:desc", label: "Newest first" },
  { value: "created:asc", label: "Oldest first" },
  { value: "name:asc", label: "Name (A → Z)" },
  { value: "name:desc", label: "Name (Z → A)" },
  { value: "price:asc", label: "Price (low → high)" },
  { value: "price:desc", label: "Price (high → low)" },
  { value: "stock:asc", label: "Stock (low → high)" },
  { value: "stock:desc", label: "Stock (high → low)" },
];

const VIEW_STORAGE_KEY = "stockpile:products-view";

export function ProductsPage() {
  
  const [searchParams, setSearchParams] = useSearchParams();
  const lowStockOnly = searchParams.get("low_stock") === "1";

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [category, setCategory] = useState(""); // "" means All
  const [sortValue, setSortValue] = useState("created:desc");
  const [view, setView] = useState(() => {
    const stored = safeStorage.get(VIEW_STORAGE_KEY);
    return stored === "grid" || stored === "categories" ? stored : "table";
  });
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);

  useEffect(() => {
    safeStorage.set(VIEW_STORAGE_KEY, view);
  }, [view]);

  
  const size = view === "categories" ? 200 : view === "grid" ? 18 : 10;
  const [sortBy, sortDir] = sortValue.split(":");

  const { data, isLoading, isError, error, refetch, isFetching } = useProducts({
    search,
    page,
    size,
    sortBy,
    sort: sortDir,
    category,
    lowStockOnly,
  });

  const clearLowStock = () => {
    const next = new URLSearchParams(searchParams);
    next.delete("low_stock");
    setSearchParams(next, { replace: true });
    setPage(1);
  };

  const { data: categories = [] } = useProductCategories();

  const createMut = useCreateProduct();
  const updateMut = useUpdateProduct();
  const deleteMut = useDeleteProduct();

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (product) => {
    setEditing(product);
    setFormOpen(true);
  };
  const submitForm = (payload) => {
    const opts = { onSuccess: () => setFormOpen(false) };
    if (editing) updateMut.mutate({ id: editing.id, payload }, opts);
    else createMut.mutate(payload, opts);
  };

 
  const resetThen = (fn) => (value) => {
    setPage(1);
    fn(value);
  };

  return (
    <div>
      <PageHeader
        title="Products"
        subtitle="Your catalogue and stock levels."
        actions={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            New product
          </Button>
        }
      />

      {/* Toolbar — search / sort / view toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-3">
        <SearchInput
          value={search}
          onChange={resetThen(setSearch)}
          placeholder="Search by name or SKU…"
          className="sm:max-w-xs flex-1"
        />
        <div className="flex items-center gap-2 sm:ml-auto">
          <Select
            value={sortValue}
            onChange={(e) => {
              setPage(1);
              setSortValue(e.target.value);
            }}
            className="sm:w-56"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
          <ViewToggle value={view} onChange={setView} />
        </div>
      </div>

      {/* Category chip row */}
      <CategoryChips
        value={category}
        onChange={resetThen(setCategory)}
        categories={categories}
      />

      {lowStockOnly && (
        <div className="mb-4 inline-flex items-center gap-2 rounded-lg border border-coral-400/30 bg-coral-500/10 px-3 py-2 text-xs text-coral-300">
          <AlertTriangle className="h-3.5 w-3.5" />
          Showing low-stock items only
          <button
            type="button"
            onClick={clearLowStock}
            className="ml-1 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 hover:bg-coral-500/20 transition-colors"
            aria-label="Clear low-stock filter"
          >
            <X className="h-3 w-3" />
            Clear
          </button>
        </div>
      )}

      {isFetching && !isLoading && (
        <p className="text-xs text-foreground/35 mb-3">Refreshing…</p>
      )}

      {isError ? (
        <Card>
          <CardContent>
            <ErrorState message={error?.message} onRetry={refetch} />
          </CardContent>
        </Card>
      ) : isLoading ? (
        view === "grid" ? <GridSkeleton /> :
        view === "categories" ? <CategoriesSkeleton /> :
        <TableSkeleton />
      ) : data && data.items.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={PackageOpen}
              title={
                lowStockOnly
                  ? "Nothing's running low"
                  : search || category
                    ? "No products match these filters"
                    : "No products yet"
              }
              description={
                lowStockOnly
                  ? "Every product is comfortably above its low-stock threshold."
                  : search || category
                    ? "Try clearing the search or picking a different category."
                    : "Add your first product to start tracking inventory."
              }
              action={
                lowStockOnly ? (
                  <Button variant="secondary" onClick={clearLowStock}>
                    <X className="h-4 w-4" />
                    Clear filter
                  </Button>
                ) : (
                  !(search || category) && (
                    <Button onClick={openCreate}>
                      <Plus className="h-4 w-4" />
                      New product
                    </Button>
                  )
                )
              }
            />
          </CardContent>
        </Card>
      ) : view === "categories" ? (
        <CategoriesPanel products={data.items} onSelect={openEdit} />
      ) : view === "grid" ? (
        <GridView products={data.items} onEdit={openEdit} onDelete={setPendingDelete} />
      ) : (
        <TableView
          products={data.items}
          onEdit={openEdit}
          onDelete={setPendingDelete}
        />
      )}

      {/* Categories view shows everything in one pass — no pagination needed. */}
      {!isLoading && !isError && data && data.items.length > 0 && view !== "categories" && (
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

      <ProductFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={submitForm}
        initial={editing}
        submitting={createMut.isPending || updateMut.isPending}
      />

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        onConfirm={() =>
          deleteMut.mutate(pendingDelete.id, { onSuccess: () => setPendingDelete(null) })
        }
        loading={deleteMut.isPending}
        title="Delete this product?"
        description={
          pendingDelete &&
          `"${pendingDelete.name}" will be removed from the catalogue. Past orders that include it will still show its details.`
        }
        confirmLabel="Delete"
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
        { id: "categories", icon: Tag, label: "Browse by category" },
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

function CategoryChips({ value, onChange, categories }) {
  const items = [{ key: "", label: "All" }, ...categories.map((c) => ({ key: c, label: c }))];
  return (
    <div className="flex items-center gap-2 mb-4 overflow-x-auto scrollbar-thin pb-1">
      <Tag className="h-3.5 w-3.5 text-foreground/35 shrink-0" />
      {items.map((item) => {
        const active = value === item.key;
        return (
          <button
            key={item.key || "all"}
            type="button"
            onClick={() => onChange(item.key)}
            className={cn(
              "shrink-0 inline-flex items-center px-3 h-7 rounded-full text-xs font-medium transition-colors",
              "ring-1 ring-inset",
              active
                ? "bg-brand-500/20 text-brand-active ring-brand-500/40 font-semibold"
                : "bg-foreground/[0.04] text-foreground/65 ring-foreground/10 hover:bg-foreground/[0.08] hover:text-foreground",
            )}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}


const GRID_COLS =
  "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 2xl:grid-cols-6 gap-3";

function GridView({ products, onEdit, onDelete }) {
  return (
    <motion.div variants={listVariants} initial="hidden" animate="show" className={GRID_COLS}>
      {products.map((p) => (
        <ProductGridCard key={p.id} product={p} onEdit={onEdit} onDelete={onDelete} />
      ))}
    </motion.div>
  );
}

function GridSkeleton() {
  return (
    <div className={GRID_COLS}>
      {Array.from({ length: 12 }).map((_, i) => (
        <div key={i} className="rounded-lg border border-foreground/[0.06] bg-surface-1 overflow-hidden shadow-card">
          <Skeleton className="aspect-square rounded-none" />
          <div className="p-3 space-y-1.5">
            <Skeleton className="h-3.5 w-3/4" />
            <Skeleton className="h-2.5 w-1/3" />
            <div className="flex items-center justify-between pt-1">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-2.5 w-12" />
            </div>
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
          <SkeletonRow key={i} columns={6} />
        ))}
      </CardContent>
    </Card>
  );
}

function CategoriesSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="rounded-xl border border-foreground/[0.06] bg-surface-1 px-5 py-4 shadow-card">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Skeleton className="h-10 w-10 rounded-lg" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-20" />
              </div>
            </div>
            <Skeleton className="h-4 w-12" />
          </div>
        </div>
      ))}
    </div>
  );
}

function TableView({ products, onEdit, onDelete }) {
  return (
    <Card>
      <CardContent className="p-0">
        <div className="hidden md:grid grid-cols-12 gap-3 px-5 py-3 text-xs font-medium text-foreground/45 uppercase tracking-wide border-b border-foreground/[0.06]">
          <span className="col-span-4">Product</span>
          <span className="col-span-2">Category</span>
          <span className="col-span-2 text-right">Price</span>
          <span className="col-span-1 text-right">Stock</span>
          <span className="col-span-2">Added</span>
          <span className="col-span-1 text-right">Actions</span>
        </div>

        <motion.ul
          variants={listVariants}
          initial="hidden"
          animate="show"
          className="divide-y divide-foreground/[0.06]"
        >
          {products.map((p) => (
            <motion.li
              key={p.id}
              variants={listItemVariants}
              className="grid grid-cols-1 md:grid-cols-12 gap-3 px-5 py-3 items-center hover:bg-foreground/[0.03] transition-colors"
            >
              <div className="md:col-span-4 min-w-0 flex items-center gap-3">
                <ProductThumb src={p.image_url} name={p.name} size="md" />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{p.name}</p>
                  <p className="text-xs text-foreground/45 font-mono truncate">{p.sku}</p>
                </div>
              </div>
              <div className="md:col-span-2 text-sm">
                {p.category ? <Badge tone="neutral">{p.category}</Badge> : <span className="text-foreground/35">—</span>}
              </div>
              <div className="md:col-span-2 text-sm text-foreground md:text-right">{formatMoney(p.price)}</div>
              <div className="md:col-span-1 md:text-right text-sm flex md:justify-end items-center gap-2">
                <span className="font-medium text-foreground">{p.quantity}</span>
                {p.is_low_stock && <Badge tone="warning">low</Badge>}
              </div>
              <div className="md:col-span-2 text-sm text-foreground/45">{formatDate(p.created_at)}</div>
              <div className="md:col-span-1 flex md:justify-end items-center gap-1">
                <Button variant="ghost" size="icon" onClick={() => onEdit(p)} aria-label="Edit">
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => onDelete(p)} aria-label="Delete">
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
