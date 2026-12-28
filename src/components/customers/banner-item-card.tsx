import type { MenuProduct } from "@/entities/customers/products"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { useNavigate } from "react-router"

interface BannerItemCardProps {
  product: MenuProduct
}

export function BannerCard({ product }: BannerItemCardProps) {
  const navigate = useNavigate()
  const hasImage = product.image && product.image !== "#"

  return (
    <Card
      className="h-full cursor-pointer gap-0 py-0 text-left shadow-2xs"
      role="button"
      tabIndex={0}
      onClick={() => navigate(`/customer/menu?category=${product.categoryId}&product=${product.id}`)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault()
          navigate(`/customer/menu?category=${product.categoryId}&product=${product.id}`)
        }
      }}
    >
      {hasImage ? (
        <img src={product.image} alt={product.name} className="mx-auto aspect-video w-4/5 object-contain p-2" />
      ) : (
        <div className="aspect-video w-full bg-muted" aria-hidden="true" />
      )}

      <CardHeader>
        <CardTitle>{product.name}</CardTitle>
      </CardHeader>

      <CardContent className="text-muted-foreground">{product.description}</CardContent>

      <CardFooter className="mt-auto pt-3 pb-4">
        <div className="font-semibold text-foreground">
          {product.price.toLocaleString("id-ID", {
            style: "currency",
            currency: "IDR",
            maximumFractionDigits: 0,
          })}
        </div>
      </CardFooter>
    </Card>
  )
}
