import { Outlet } from "react-router"

export function AdminLayout() {
  return (
    <div className="min-h-screen">
      <header>Admin Sidebar</header>
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  )
}
