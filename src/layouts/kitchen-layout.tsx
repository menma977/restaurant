import { Outlet } from "react-router"

export function KitchenLayout() {
  return (
    <div className="min-h-screen">
      <header>Kitchen Header</header>
      <main>
        <Outlet />
      </main>
    </div>
  )
}
