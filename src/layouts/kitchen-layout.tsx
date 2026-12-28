import { Outlet } from "react-router"
import { BackToLandingButton } from "@/components/back-to-landing-button"

export function KitchenLayout() {
  return (
    <div className="min-h-screen">
      <header>Kitchen Header</header>
      <main>
        <Outlet />
      </main>
      <BackToLandingButton />
    </div>
  )
}
