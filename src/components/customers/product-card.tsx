import type { MenuProduct } from "@/entities/customers/products"
import { AddOnSelector } from "@/components/customers/add-on-selector"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { PlusIcon, XIcon } from "lucide-react"
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer"

interface MenuProductCardProps {
  product: MenuProduct
}

export function ProductCard({ product }: MenuProductCardProps) {
  const hasImage = product.image && product.image !== "#"

  return (
    <Drawer swipeDirection="down">
      <DrawerTrigger className="w-full text-left">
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

          <CardFooter className="mt-auto pt-3">
            <div className="flex w-full justify-between">
              <div className="font-semibold text-foreground">
                {product.price.toLocaleString("id-ID", {
                  style: "currency",
                  currency: "IDR",
                  maximumFractionDigits: 0,
                })}
              </div>
              <div>
                <Button className="cursor-pointer" variant="outline" size="icon" aria-label="add">
                  <PlusIcon />
                </Button>
              </div>
            </div>
          </CardFooter>
        </Card>
      </DrawerTrigger>

      <DrawerContent>
        <DrawerHeader className="relative gap-0 p-0">
          <DrawerClose render={<Button type="button" variant="ghost" size="icon-lg" className="absolute top-4 right-4 z-10" aria-label="Tutup" />}>
            <XIcon />
          </DrawerClose>
          {hasImage ? (
            <img src={product.image} alt={product.name} className="mx-auto aspect-video w-full max-w-sm object-contain" />
          ) : (
            <div className="mx-auto aspect-video w-full max-w-sm bg-muted" aria-hidden="true" />
          )}
          <div className="flex flex-col gap-1">
            <DrawerTitle>{product.name}</DrawerTitle>
            <DrawerDescription>{product.description}</DrawerDescription>
            <p className="pt-1 font-semibold text-foreground">
              {product.price.toLocaleString("id-ID", {
                style: "currency",
                currency: "IDR",
                maximumFractionDigits: 0,
              })}
            </p>
          </div>
        </DrawerHeader>
        <div className="grid grid-cols-2 gap-4 pb-4">
          <AddOnSelector />
        </div>
        <DrawerFooter>
          <Button>Submit</Button>
          <DrawerClose>
            <Button variant="outline">Cancel</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
