import type { MenuProduct } from "@/entities/customers/products"
import { AddOnSelector } from "@/components/customers/add-on-selector"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button, buttonVariants } from "@/components/ui/button"
import { PlusIcon, XIcon } from "lucide-react"
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer"
import { useSearchParams } from "react-router"
import { useState } from "react"
import { getProductAddOns } from "@/entities/customers/add-ons"
import { toCartAddOns, useCart } from "@/contexts/cart-context"

interface MenuProductCardProps {
  product: MenuProduct
}

export function ProductCard({ product }: MenuProductCardProps) {
  const [searchParams, setSearchParams] = useSearchParams()
  const [selectedAddOns, setSelectedAddOns] = useState<Record<number, number>>({})
  const { addItem } = useCart()
  const isOpen = searchParams.get("product") === String(product.id)
  const hasImage = product.image && product.image !== "#"
  const addOns = getProductAddOns(product)

  function handleOpenChange(open: boolean) {
    const nextSearchParams = new URLSearchParams(searchParams)

    if (open) {
      nextSearchParams.set("product", String(product.id))
    } else if (isOpen) {
      nextSearchParams.delete("product")
    }

    setSearchParams(nextSearchParams, { replace: !open })
  }

  function handleAddToCart() {
    addItem(product, toCartAddOns(addOns, selectedAddOns))
    setSelectedAddOns({})
    handleOpenChange(false)
  }

  return (
    <Drawer open={isOpen} onOpenChange={handleOpenChange} swipeDirection="down">
      <DrawerTrigger render={<div role="button" tabIndex={0} />} nativeButton={false} className="w-full cursor-pointer text-left">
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
                <span className={buttonVariants({ variant: "outline", size: "icon" })} aria-hidden="true">
                  <PlusIcon />
                </span>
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
        <div className="grid grid-cols-1 gap-4 px-2 pb-4 sm:grid-cols-2">
          {addOns.length > 0 && (
            <AddOnSelector
              options={addOns}
              quantities={selectedAddOns}
              onQuantityChange={(addOnId, quantity) => setSelectedAddOns((current) => ({ ...current, [addOnId]: quantity }))}
            />
          )}
        </div>
        <DrawerFooter className="flex-row justify-end">
          <Button type="button" className="h-11 px-6 text-sm" onClick={handleAddToCart}>
            Tambah ke keranjang
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
