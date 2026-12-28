import { ArrowUpRight, Construction } from "lucide-react"
import { Outlet, useLocation, useNavigate } from "react-router"
import { AdminSidebar } from "@/components/admin/admin-sidebar"
import { Button } from "@/components/ui/button"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"

const sectionLabels: Record<string, string> = {
  products: "Product",
  "sub-products": "Sub product",
  tables: "Meja",
  cashier: "Kasir",
  finance: "Finance",
}

export function AdminLayout() {
  return (
    <SidebarProvider>
      <AdminSidebar />
      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-14 items-center gap-3 border-b bg-background/90 px-4 backdrop-blur">
          <SidebarTrigger />
          <div className="h-5 border-l" />
          <p className="text-sm font-semibold">Panel admin</p>
        </header>
        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}

export function AdminModulePlaceholderPage() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const section = pathname.split("/").filter(Boolean).at(-1) ?? ""
  const title = sectionLabels[section] ?? "Halaman tidak ditemukan"

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center text-center">
      <div className="mb-5 flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Construction className="size-7" />
      </div>
      <p className="text-sm font-semibold text-primary">Modul berikutnya</p>
      <h1 className="mt-2 text-3xl font-bold">{title}</h1>
      <p className="mt-2 max-w-md text-muted-foreground">Halaman ini disiapkan untuk tahap berikutnya. Dashboard admin sudah bisa digunakan.</p>
      <Button className="mt-6" onClick={() => navigate("/admin")}>
        Buka dashboard
        <ArrowUpRight />
      </Button>
    </div>
  )
}
