import { Outlet } from "react-router"
import { BackToLandingButton } from "@/components/back-to-landing-button"

export function AdminLayout() {
  return (
    <div className="min-h-screen">
      <header>Admin Sidebar</header>
      <main className="flex-1">
        <Outlet />
      </main>
      <BackToLandingButton />
    </div>
  )
}
