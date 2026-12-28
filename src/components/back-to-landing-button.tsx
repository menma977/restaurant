import { ArrowLeft } from "lucide-react"
import { useNavigate } from "react-router"
import { Button } from "@/components/ui/button"

export function BackToLandingButton() {
  const navigate = useNavigate()

  return (
    <Button variant="default" size="lg" className="fixed top-4 right-4 z-40 h-11 bg-accent px-4 text-accent-foreground shadow-lg hover:bg-accent/80" onClick={() => navigate("/")}>
      <ArrowLeft />
      Kembali
    </Button>
  )
}
