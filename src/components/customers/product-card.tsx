import type { MenuProduct } from "@/entities/customers/products"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

interface MenuProductCardProps {
  product: MenuProduct
}

export function ProductCard({ product }: MenuProductCardProps) {
  const hasImage = product.image && product.image !== "#"

  return (
    <Card className="h-full shadow-2xs">
      {hasImage ? (
        <img src={product.image} alt={product.name} className="relative z-20 aspect-video w-full object-contain" />
      ) : (
        <div className="relative z-20 aspect-video w-full object-cover brightness-60 grayscale dark:brightness-40" aria-hidden="true" />
      )}

      <CardHeader>
        <CardTitle>{product.name}</CardTitle>
      </CardHeader>

      <CardContent className="text-muted-foreground">{product.description}</CardContent>

      <CardFooter className="mt-auto pt-3 font-semibold text-foreground">
        {product.price.toLocaleString("id-ID", {
          style: "currency",
          currency: "IDR",
          maximumFractionDigits: 0,
        })}
      </CardFooter>
    </Card>
  )
}
