import { useLocation, useNavigate } from "react-router"
import { menuCategores, type MenuCategoryId } from "@/entities/customers/categories"
import { Sidebar, SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "../ui/sidebar"

export function CustomerSidebar() {
  const navigate = useNavigate()
  const { pathname, search } = useLocation()

  const categoryId = Number(new URLSearchParams(search).get("category"))

  const selectedCategory = pathname === "/customer" ? 1 : (menuCategores.find((item) => item.id === categoryId && item.id !== 1)?.id ?? 1)

  function handleCategoryChange(index: MenuCategoryId) {
    if (index === 1) {
      navigate("/customer")
      return
    }

    navigate(`/customer/menu?category=${index}`)
  }

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="my-5 flex items-center">
        <img className="h-20 w-20 rounded-full object-cover" src="/products/nasi-ayam-semarang.png" alt="Nasi Ayam Semarang" />
      </SidebarHeader>

      <SidebarContent>
        <SidebarMenu>
          {menuCategores.map((item) => (
            <SidebarMenuItem key={item.id}>
              <SidebarMenuButton
                className="mt-2 h-auto min-h-15 gap-3 p-2 group-data-[collapsible=icon]:size-12! group-data-[collapsible=icon]:min-h-12! group-data-[collapsible=icon]:p-1! data-active:bg-transparent data-active:text-foreground data-active:hover:bg-transparent data-active:hover:text-foreground data-active:active:bg-transparent"
                isActive={selectedCategory === item.id}
                onClick={() => handleCategoryChange(item.id)}
              >
                <div className="flex items-center gap-5 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0">
                  {item.image && <img src={item.image} alt={item.label} className="h-10 w-10 shrink-0 object-cover" />}
                  <span
                    className={`${selectedCategory === item.id ? "underline decoration-sidebar-primary decoration-4 underline-offset-4" : ""} group-data-[collapsible=icon]:hidden`}
                  >
                    {item.label}
                  </span>
                </div>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
    </Sidebar>
  )
}
