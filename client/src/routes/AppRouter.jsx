import { Route, Routes } from "react-router-dom";
import { motion } from "framer-motion";

import { AppLayout } from "@/layouts/AppLayout";
import { DashboardPage } from "@/pages/DashboardPage";
import { ProductsPage } from "@/pages/ProductsPage";
import { CustomersPage } from "@/pages/CustomersPage";
import { OrdersPage } from "@/pages/OrdersPage";
import { OrderDetailPage } from "@/pages/OrderDetailPage";
import { NewOrderPage } from "@/pages/NewOrderPage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { pageVariants } from "@/utils/motion";

function Animated({ children }) {
  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate">
      {children}
    </motion.div>
  );
}

export function AppRouter() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Animated><DashboardPage /></Animated>} />
        <Route path="products" element={<Animated><ProductsPage /></Animated>} />
        <Route path="customers" element={<Animated><CustomersPage /></Animated>} />
        <Route path="orders" element={<Animated><OrdersPage /></Animated>} />
        <Route path="orders/new" element={<Animated><NewOrderPage /></Animated>} />
        <Route path="orders/:id" element={<Animated><OrderDetailPage /></Animated>} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
