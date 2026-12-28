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

const KitchenOrdersPage = lazy(() =>
  import("./pages/kitchen/orders").then((module) => ({ default: module.KitchenOrdersPage }))
)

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
          <Route path="/admin" element={<AdminLayout />}></Route>
        </Routes>
      </BrowserRouter>
    </CartProvider>
  )
}

export default App
