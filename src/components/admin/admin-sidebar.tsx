import { ArrowLeft, Boxes, ChartNoAxesCombined, LayoutDashboard, Package, ShoppingBasket, Table2 } from "lucide-react"
import { useLocation, useNavigate } from "react-router"
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar"

const adminSections = [
  { label: "Dashboard", path: "/admin", icon: LayoutDashboard },
  { label: "Product", path: "/admin/products", icon: Package },
  { label: "Sub product", path: "/admin/sub-products", icon: Boxes },
  { label: "Meja", path: "/admin/tables", icon: Table2 },
  { label: "Kasir", path: "/admin/cashier", icon: ShoppingBasket },
  { label: "Finance", path: "/admin/finance", icon: ChartNoAxesCombined },
]

export function AdminSidebar() {
  const navigate = useNavigate()
  const { pathname } = useLocation()

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b px-4 py-5 group-data-[collapsible=icon]:px-2">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <ShoppingBasket className="size-5" />
          </div>
          <div className="min-w-0 group-data-[collapsible=icon]:hidden">
            <p className="truncate font-bold">Restaurant</p>
            <p className="text-xs text-muted-foreground">Panel admin</p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="pt-4">
        <SidebarGroup>
          <SidebarGroupLabel>Menu utama</SidebarGroupLabel>
          <SidebarMenu>
            {adminSections.map(({ label, path, icon: Icon }) => {
              const isActive = path === "/admin" ? pathname === path : pathname.startsWith(path)

              return (
                <SidebarMenuItem key={path}>
                  <SidebarMenuButton isActive={isActive} tooltip={label} onClick={() => navigate(path)}>
                    <Icon />
                    <span>{label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )
            })}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t p-3">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="Kembali ke beranda" onClick={() => navigate("/")}>
              <ArrowLeft />
              <span>Kembali ke beranda</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
