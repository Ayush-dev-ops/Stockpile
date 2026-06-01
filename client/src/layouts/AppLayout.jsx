import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  LayoutDashboard,
  Package,
  Users,
  ShoppingCart,
  Menu,
  X,
  Boxes,
  PanelLeftClose,
  PanelLeft,
  Sun,
  Moon,
} from "lucide-react";

import { cn } from "@/utils/cn";
import { sidebarVariants } from "@/utils/motion";
import { useTheme } from "@/services/theme.jsx";
import { safeStorage } from "@/utils/safeStorage";

const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/products", label: "Products", icon: Package },
  { to: "/customers", label: "Customers", icon: Users },
  { to: "/orders", label: "Orders", icon: ShoppingCart },
];

const STORAGE_KEY = "stockpile:sidebar-open";

function SidebarItem({ to, label, icon: Icon, end, collapsed, onClick }) {
  
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onClick}
      title={collapsed ? label : undefined}
      className={({ isActive }) =>
        cn(
          "group relative flex items-center rounded-lg text-sm font-medium select-none outline-none",
          "transition-colors duration-150",
          collapsed
            ? "h-10 w-10 mx-auto justify-center"
            : "h-10 px-3 gap-3",
          isActive
            ? "text-brand-active bg-brand-500/15"
            : "text-foreground/65 hover:text-foreground hover:bg-foreground/[0.05]",
        )
      }
    >
      {({ isActive }) => (
        <>
          {isActive && !collapsed && (
            <motion.span
              layoutId="sidebar-active"
              className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-0.5 rounded-r bg-brand-activeStrong"
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
            />
          )}
          <Icon
            className={cn(
              "h-4 w-4 shrink-0 transition-colors",
              isActive ? "text-brand-activeStrong" : "text-foreground/45 group-hover:text-foreground/80",
            )}
          />
          {!collapsed && <span className="whitespace-nowrap">{label}</span>}
        </>
      )}
    </NavLink>
  );
}

function Brand({ collapsed }) {
  return (
    <div className={cn("flex items-center gap-2", collapsed && "justify-center w-full")}>
      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500 text-white shadow-sm shrink-0">
        <Boxes className="h-4 w-4" />
      </div>
      {!collapsed && (
        <div className="leading-tight whitespace-nowrap min-w-0">
          <p className="text-sm font-semibold text-foreground">Stockpile</p>
          <p className="text-[11px] text-foreground/45">Inventory &amp; Orders</p>
        </div>
      )}
    </div>
  );
}


function MobileThemeButton() {
  const { theme, toggle } = useTheme();
  const isLight = theme === "light";
  const Icon = isLight ? Moon : Sun;
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isLight ? "Switch to dark mode" : "Switch to light mode"}
      className="p-2 text-foreground/65 hover:text-foreground hover:bg-foreground/[0.06] rounded-lg transition-colors"
    >
      <Icon className="h-5 w-5" />
    </button>
  );
}

function ThemeToggle({ collapsed }) {
  const { theme, toggle } = useTheme();
  const isLight = theme === "light";
  const Icon = isLight ? Moon : Sun;
  const label = isLight ? "Switch to dark mode" : "Switch to light mode";

  if (collapsed) {
    return (
      <button
        type="button"
        onClick={toggle}
        aria-label={label}
        title={label}
        className="w-full h-10 inline-flex items-center justify-center rounded-lg text-foreground/55 hover:text-foreground hover:bg-foreground/[0.06] transition-colors"
      >
        <Icon className="h-4 w-4" />
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      className="w-full inline-flex items-center gap-2 px-3 h-9 rounded-lg text-sm text-foreground/70 hover:text-foreground hover:bg-foreground/[0.06] transition-colors"
    >
      <Icon className="h-4 w-4 text-foreground/55" />
      <span>{isLight ? "Dark mode" : "Light mode"}</span>
    </button>
  );
}

export function AppLayout() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => safeStorage.get(STORAGE_KEY) === "collapsed");

  useEffect(() => {
    safeStorage.set(STORAGE_KEY, collapsed ? "collapsed" : "open");
  }, [collapsed]);

  
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  return (
    
    <div className="min-h-screen flex overflow-x-clip">
      {/* Desktop sidebar */}
      <motion.aside
        variants={sidebarVariants}
        initial={false}
        animate={collapsed ? "closed" : "open"}
        className="hidden md:flex md:flex-col border-r border-foreground/[0.06] bg-surface-2/80 backdrop-blur-md sticky top-0 h-screen"
      >
        <div className="flex items-center justify-between px-3 py-5">
          <Brand collapsed={collapsed} />
          {!collapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              aria-label="Collapse sidebar"
              className="p-1.5 rounded-md text-foreground/45 hover:text-foreground hover:bg-foreground/[0.06] transition-colors"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
        </div>

        <nav className="flex-1 px-3 space-y-1 overflow-y-auto scrollbar-thin">
          {NAV.map((item) => (
            <SidebarItem key={item.to} collapsed={collapsed} {...item} />
          ))}
        </nav>

        <div className="p-3 border-t border-foreground/[0.06] space-y-1">
          <ThemeToggle collapsed={collapsed} />
          {collapsed ? (
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              aria-label="Expand sidebar"
              className="w-full flex items-center justify-center p-2 rounded-lg text-foreground/55 hover:text-foreground hover:bg-foreground/[0.06] transition-colors"
            >
              <PanelLeft className="h-4 w-4" />
            </button>
          ) : (
            <p className="text-[11px] text-foreground/35 px-2 pt-1">v1.0 · Built for the OMS assessment</p>
          )}
        </div>
      </motion.aside>

      
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.05 } }}
            className="md:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          >
            <motion.aside
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260, transition: { duration: 0.12 } }}
              transition={{ type: "tween", duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="absolute inset-y-0 left-0 w-64 bg-surface-2 border-r border-foreground/[0.06] flex flex-col"
            >
              <div className="px-3 py-5 flex items-center justify-between">
                <Brand collapsed={false} />
                <button
                  className="p-1.5 text-foreground/45 hover:text-foreground"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="flex-1 px-3 space-y-1">
                {NAV.map((item) => (
                  <SidebarItem
                    key={item.to}
                    collapsed={false}
                    {...item}
                    onClick={() => setMobileOpen(false)}
                  />
                ))}
              </nav>
              <div className="p-3 border-t border-foreground/[0.06]">
                <ThemeToggle collapsed={false} />
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main column */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="md:hidden sticky top-0 z-30 bg-surface-2/80 backdrop-blur border-b border-foreground/[0.06]">
          <div className="flex items-center justify-between px-4 h-14">
            <Brand collapsed={false} />
            <div className="flex items-center gap-1">
              <MobileThemeButton />
              <button
                className="p-2 text-foreground/65 hover:bg-foreground/[0.06] rounded-lg"
                onClick={() => setMobileOpen(true)}
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 px-3 py-5 sm:px-6 sm:py-6 lg:px-8 max-w-7xl w-full mx-auto min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
