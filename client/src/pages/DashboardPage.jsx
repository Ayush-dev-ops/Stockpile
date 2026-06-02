import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Package,
  Users,
  ShoppingCart,
  AlertTriangle,
  Coins,
  ArrowRight,
  PackageOpen,
  IndianRupee,
  Sparkles,
} from "lucide-react";

import { useDashboard } from "@/hooks/useDashboard";
import { useColdStartHint } from "@/hooks/useColdStartHint";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { ProductThumb } from "@/components/ui/ProductThumb";
import { formatMoney, formatNumber, formatRelative } from "@/utils/format";
import { listItemVariants, listVariants } from "@/utils/motion";

const STATUS_TONE = {
  CONFIRMED: "info",
  DISPATCHED: "warning",
  DELIVERED: "success",
  CANCELLED: "neutral",
};

function greetingFor(date = new Date()) {
  const hour = date.getHours();
  if (hour < 5) return "Still up";
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function Hero({ data }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="relative overflow-hidden rounded-2xl bg-surface-1 border border-foreground/[0.06] p-5 sm:p-7 lg:p-8 shadow-card"
    >
      {/* Soft brand-tinted glow in the corner so the hero doesn't read as a plain card. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-20 h-48 w-48 sm:h-64 sm:w-64 rounded-full bg-brand-500/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -left-16 h-40 w-40 sm:h-56 sm:w-56 rounded-full bg-sky-400/10 blur-3xl"
      />

      <div className="relative flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 lg:gap-6">
        <div className="max-w-xl min-w-0">
          <p className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-medium uppercase tracking-wide text-brand-500">
            <Sparkles className="h-3.5 w-3.5" />
            {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-foreground mt-3 leading-[1.05]">
            {greetingFor()}
          </h1>
          <p className="mt-3 text-sm text-foreground/60 leading-relaxed">
            Here&apos;s the state of your inventory and stock at Stockpile.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:gap-3 lg:gap-4 lg:max-w-md w-full">
          <HeroStat label="Inventory" value={formatMoney(data.inventory_value)} />
          <HeroStat label="Revenue" value={formatMoney(data.total_revenue)} accent />
          <HeroStat
            label="Low stock"
            value={formatNumber(data.low_stock_count)}
            tone={data.low_stock_count > 0 ? "warn" : "ok"}
          />
        </div>
      </div>
    </motion.section>
  );
}

function HeroStat({ label, value, accent, tone }) {
  
  return (
    <div className="min-w-0 rounded-xl bg-foreground/[0.04] border border-foreground/10 px-2.5 sm:px-3 lg:px-4 py-3 overflow-hidden">
      <p className="text-[10px] sm:text-[11px] font-medium uppercase tracking-wide text-foreground/50 truncate">
        {label}
      </p>
      <p
        className={
          "mt-1 tabular-nums font-semibold whitespace-nowrap leading-tight " +
          "text-xs sm:text-sm md:text-base lg:text-lg " +
          (accent
            ? "text-brand-500"
            : tone === "warn"
              ? "text-coral-400"
              : "text-foreground")
        }
      >
        {value}
      </p>
    </div>
  );
}

function StatGridSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="rounded-xl border border-foreground/[0.06] bg-surface-1 p-5 shadow-card">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-7 w-32 mt-3" />
        </div>
      ))}
    </div>
  );
}

export function DashboardPage() {
  const { data, isLoading, isError, error, refetch } = useDashboard();
  const isWarmingUp = useColdStartHint(isLoading);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Dashboard" subtitle="A quick read on inventory and sales." />
        {isWarmingUp && (
          <div className="rounded-xl border border-brand-500/20 bg-brand-500/5 px-4 py-3 text-sm text-foreground/70">
            <span className="font-medium text-brand-active">Waking up the server…</span>{" "}
            The backend is hosted on a free tier that sleeps after a few minutes of inactivity.
            First load can take 30–60 seconds.
          </div>
        )}
        <Skeleton className="h-48 w-full rounded-2xl" />
        <StatGridSkeleton />
      </div>
    );
  }

  if (isError) {
    return (
      <div>
        <PageHeader title="Dashboard" />
        <ErrorState message={error?.message} onRetry={refetch} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Hero data={data} />

      <section className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard icon={Package} tone="brand" label="Products" value={formatNumber(data.total_products)} delay={0.06} />
        <StatCard icon={Users} tone="sky" label="Customers" value={formatNumber(data.total_customers)} delay={0.12} />
        <StatCard icon={ShoppingCart} tone="brand" label="Orders" value={formatNumber(data.total_orders)} delay={0.18} />
        <StatCard
          icon={AlertTriangle}
          tone="coral"
          label="Low stock"
          value={formatNumber(data.low_stock_count)}
          hint="At or below threshold"
          delay={0.24}
        />
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Low stock</CardTitle>
            <Link
              to="/products?low_stock=1"
              className="text-xs font-medium text-brand-500 hover:text-brand-400 inline-flex items-center gap-1"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {data.low_stock_products.length === 0 ? (
              <EmptyState icon={PackageOpen} title="All stocked up" description="Nothing is below its threshold right now." />
            ) : (
              <motion.ul variants={listVariants} initial="hidden" animate="show" className="divide-y divide-foreground/[0.06]">
                {data.low_stock_products.map((p) => (
                  <motion.li key={p.id} variants={listItemVariants} className="flex items-center justify-between gap-3 px-5 py-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <ProductThumb src={p.image_url} name={p.name} size="sm" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{p.name}</p>
                        <p className="text-xs text-foreground/45 truncate font-mono">{p.sku}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-sm text-foreground/70">
                        <span className="font-semibold text-foreground">{p.quantity}</span>
                        <span className="text-foreground/35"> / {p.low_stock_threshold}</span>
                      </span>
                      <Badge tone="warning">low</Badge>
                    </div>
                  </motion.li>
                ))}
              </motion.ul>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Recent orders</CardTitle>
            <Link
              to="/orders"
              className="text-xs font-medium text-brand-500 hover:text-brand-400 inline-flex items-center gap-1"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {data.recent_orders.length === 0 ? (
              <EmptyState icon={ShoppingCart} title="No orders yet" description="When orders are placed they'll appear here." />
            ) : (
              <motion.ul variants={listVariants} initial="hidden" animate="show" className="divide-y divide-foreground/[0.06]">
                {data.recent_orders.map((o) => (
                  <motion.li key={o.id} variants={listItemVariants}>
                    <Link
                      to={`/orders/${o.id}`}
                      className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-foreground/[0.03] transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-foreground">
                          Order #{o.id} <span className="text-foreground/40 font-normal">· {o.customer_name}</span>
                        </p>
                        <p className="text-xs text-foreground/45">
                          {o.item_count} item{o.item_count === 1 ? "" : "s"} · {formatRelative(o.created_at)}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-sm font-semibold text-foreground">{formatMoney(o.total_amount)}</span>
                        <Badge tone={STATUS_TONE[o.status] || "neutral"}>{o.status.toLowerCase()}</Badge>
                      </div>
                    </Link>
                  </motion.li>
                ))}
              </motion.ul>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
