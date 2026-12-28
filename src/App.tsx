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
          <Route path="/kitchen" element={<KitchenLayout />}></Route>
          <Route path="/admin" element={<AdminLayout />}></Route>
        </Routes>
      </BrowserRouter>
    </CartProvider>
  )
}

export default App
