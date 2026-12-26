import { CustomerSidebar } from "@/components/customers/customer-sidebar"
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { Outlet } from "react-router"

export function CustomerLayout() {
  return (
    <SidebarProvider>
      <CustomerSidebar />

      <main className="min-w-0 flex-1">
        <header className="flex h-14 items-center border-b px-4">
          <SidebarTrigger />
        </header>

        <div className="p-6">
          <Outlet />
        </div>
      </main>
    </SidebarProvider>
  )
}
