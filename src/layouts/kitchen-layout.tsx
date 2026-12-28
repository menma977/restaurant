import { Outlet } from "react-router"
import { BackToLandingButton } from "@/components/back-to-landing-button"

export function KitchenLayout() {
  return (
    <div className="min-h-screen">
      <header className="flex h-14 items-center border-b px-4 pr-32 sm:px-6 sm:pr-40">
        <h1 className="text-lg font-semibold">Kitchen Display</h1>
      </header>
      <main className="p-4 sm:p-6">
        <Outlet />
      </main>
      <BackToLandingButton />
    </div>
  )
}
