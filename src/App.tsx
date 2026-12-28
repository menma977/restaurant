import { lazy, Suspense } from "react"
import { BrowserRouter, Route, Routes } from "react-router"
import { CustomerLayout } from "./layouts/customer-layout"
import { KitchenLayout } from "./layouts/kitchen-layout"
import { AdminLayout } from "./layouts/admin-layout"
import { LandingPage } from "./pages/landing"
import { HomePage as CustomerHomePage } from "./pages/customers/home"
import { MenuPage } from "./pages/customers/menu"
import { CheckoutPage } from "./pages/customers/checkout"
import { PaymentPage } from "./pages/customers/payment"
import { CartProvider } from "./contexts/cart-context"

const KitchenOrdersPage = lazy(() => import("./pages/kitchen/orders").then((module) => ({ default: module.KitchenOrdersPage })))
const AdminDashboardPage = lazy(() => import("./pages/admin/dashboard").then((module) => ({ default: module.AdminDashboardPage })))
const AdminProductsPage = lazy(() => import("./pages/admin/products").then((module) => ({ default: module.AdminProductsPage })))
const AdminSubProductsPage = lazy(() => import("./pages/admin/sub-products").then((module) => ({ default: module.AdminSubProductsPage })))
const AdminTablesPage = lazy(() => import("./pages/admin/tables").then((module) => ({ default: module.AdminTablesPage })))
const AdminFinancePage = lazy(() => import("./pages/admin/finance").then((module) => ({ default: module.AdminFinancePage })))
const AdminCashierPage = lazy(() => import("./pages/admin/cashier").then((module) => ({ default: module.AdminCashierPage })))

export function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/customer" element={<CustomerLayout />}>
            <Route index element={<CustomerHomePage />} />
            <Route path="menu" element={<MenuPage />} />
            <Route path="checkout" element={<CheckoutPage />} />
            <Route path="payment" element={<PaymentPage />} />
          </Route>
          <Route path="/kitchen" element={<KitchenLayout />}>
            <Route
              index
              element={
                <Suspense fallback={<div className="p-6">Memuat pesanan dapur...</div>}>
                  <KitchenOrdersPage />
                </Suspense>
              }
            />
          </Route>
          <Route path="/admin" element={<AdminLayout />}>
            <Route
              index
              element={
                <Suspense fallback={<div className="p-6">Memuat dashboard...</div>}>
                  <AdminDashboardPage />
                </Suspense>
              }
            />
            <Route
              path="products"
              element={
                <Suspense fallback={<div className="p-6">Memuat produk...</div>}>
                  <AdminProductsPage />
                </Suspense>
              }
            />
            <Route
              path="sub-products"
              element={
                <Suspense fallback={<div className="p-6">Memuat sub product...</div>}>
                  <AdminSubProductsPage />
                </Suspense>
              }
            />
            <Route
              path="tables"
              element={
                <Suspense fallback={<div className="p-6">Memuat meja...</div>}>
                  <AdminTablesPage />
                </Suspense>
              }
            />
            <Route
              path="cashier"
              element={
                <Suspense fallback={<div className="p-6">Memuat kasir...</div>}>
                  <AdminCashierPage />
                </Suspense>
              }
            />
            <Route
              path="finance"
              element={
                <Suspense fallback={<div className="p-6">Memuat laporan keuangan...</div>}>
                  <AdminFinancePage />
                </Suspense>
              }
            />
          </Route>
        </Routes>
      </BrowserRouter>
    </CartProvider>
  )
}

export default App
