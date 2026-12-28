import { useNavigate } from "react-router"
import { ChefHat, LayoutDashboard, Moon, Sun, UtensilsCrossed } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useTheme } from "@/components/theme-provider"

export function LandingPage() {
  const navigate = useNavigate()
  const { resolvedTheme, setTheme } = useTheme()
  const isDark = resolvedTheme === "dark"

  return (
    <main className="relative flex min-h-svh flex-col items-center justify-center gap-8 p-6">
      <Button
        aria-label={isDark ? "Aktifkan mode terang" : "Aktifkan mode gelap"}
        className="absolute top-4 right-4"
        size="icon"
        variant="ghost"
        onClick={() => setTheme(isDark ? "light" : "dark")}
      >
        {isDark ? <Moon aria-hidden="true" /> : <Sun aria-hidden="true" />}
      </Button>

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
