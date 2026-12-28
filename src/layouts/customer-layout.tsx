import { CustomerSidebar } from "@/components/customers/customer-sidebar"
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { Outlet, useLocation, useNavigate } from "react-router"
import { Button } from "@/components/ui/button"
import { ShoppingCart } from "lucide-react"
import { useCart } from "@/contexts/cart-context"
import { BackToLandingButton } from "@/components/back-to-landing-button"

export function CustomerLayout() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { itemCount } = useCart()

  return (
    <SidebarProvider>
      <CustomerSidebar />

      <main className="min-w-0 flex-1">
        <header className="flex h-14 items-center justify-between border-b px-4">
          <SidebarTrigger />
        </header>

        <div className="p-6">
          <Outlet />
        </div>
      </main>
      <BackToLandingButton />
      {itemCount > 0 && pathname !== "/customer/checkout" && (
        <Button className="fixed right-4 bottom-20 z-40 h-12 rounded-full px-5 shadow-lg" onClick={() => navigate("/customer/checkout")}>
          <ShoppingCart />
          Checkout ({itemCount})
        </Button>
      )}
    </SidebarProvider>
  )
}
