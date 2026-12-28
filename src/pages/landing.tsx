import { useNavigate } from "react-router"
import { ChefHat, LayoutDashboard, UtensilsCrossed } from "lucide-react"
import { Button } from "@/components/ui/button"

export function LandingPage() {
  const navigate = useNavigate()

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-8 p-6">
      <div className="space-y-2 text-center">
        <h1 className="text-3xl font-bold sm:text-4xl">Restaurant</h1>
        <p className="text-muted-foreground">Pilih halaman untuk melanjutkan</p>
      </div>

      <div className="grid w-full max-w-4xl grid-cols-1 gap-4 sm:grid-cols-3">
        <Button className="h-36 flex-col gap-3 text-base sm:h-44" onClick={() => navigate("/customer")}>
          <UtensilsCrossed className="size-10" />
          Customer
        </Button>
        <Button className="h-36 flex-col gap-3 text-base sm:h-44" onClick={() => navigate("/kitchen")}>
          <ChefHat className="size-10" />
          Kitchen
        </Button>
        <Button className="h-36 flex-col gap-3 text-base sm:h-44" onClick={() => navigate("/admin")}>
          <LayoutDashboard className="size-10" />
          Admin
        </Button>
      </div>
    </main>
  )
}
