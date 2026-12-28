// import { Button } from "@/components/ui/button"
import { BrowserRouter, Route, Routes, useNavigate } from "react-router"
import { CustomerLayout } from "./layouts/customer-layout"
import { KitchenLayout } from "./layouts/kitchen-layout"
import { AdminLayout } from "./layouts/admin-layout"
import { Button } from "./components/ui/button"
import { HomePage as CustomerHomePage } from "./pages/customers/home"
import { MenuPage } from "./pages/customers/menu"
import { CheckoutPage } from "./pages/customers/checkout"
import { PaymentPage } from "./pages/customers/payment"
import { CartProvider } from "./contexts/cart-context"

export function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <LayoutManager />

        <Routes>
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

function LayoutManager() {
  const navigate = useNavigate()

  return (
    <div className="fixed right-4 bottom-4 z-50 flex gap-2 rounded-lg border bg-background p-2 shadow-lg">
      <Button size="sm" onClick={() => navigate("/customer")}>
        Customer
      </Button>
      <Button size="sm" onClick={() => navigate("/kitchen")}>
        Kitchen
      </Button>
      <Button size="sm" onClick={() => navigate("/admin")}>
        Admin
      </Button>
    </div>
  )
}

// export function App() {
//   return (
//     <div className="flex min-h-svh p-6">
//       <div className="flex max-w-md min-w-0 flex-col gap-4 text-sm leading-loose">
//         <div>
//           <h1 className="font-medium">Project ready!</h1>
//           <p>You may now add components and start building.</p>
//           <p>We&apos;ve already added the button component for you.</p>
//           <Button className="mt-2">Button</Button>
//         </div>
//         <div className="font-mono text-xs text-muted-foreground">
//           (Press <kbd>d</kbd> to toggle dark mode)
//         </div>
//       </div>
//     </div>
//   )
// }

export default App
