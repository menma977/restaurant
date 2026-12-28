import { useNavigate } from "react-router"
import { MinusIcon, PlusIcon, Trash2Icon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useCart } from "@/contexts/cart-context"
import { formatCurrency, getCartItemSubtotal, getTaxAmount, TAX_RATE } from "@/entities/customers/cart"

export function CheckoutPage() {
  const navigate = useNavigate()
  const { items, updateAddOnQuantity, removeItem } = useCart()

  const subtotal = items.reduce((total, item) => total + getCartItemSubtotal(item), 0)
  const tax = getTaxAmount(subtotal)
  const total = subtotal + tax

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl space-y-4 py-16 text-center">
        <h1 className="text-3xl font-bold">Keranjang masih kosong</h1>
        <p className="text-muted-foreground">Pilih menu dan tambahkan item sebelum checkout.</p>
        <Button onClick={() => navigate("/customer")}>Lihat menu</Button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Checkout</h1>
        <p className="text-muted-foreground">Periksa pesanan dan total pembayaran.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section className="space-y-4" aria-label="Item pesanan">
          {items.map((item) => {
            const itemSubtotal = getCartItemSubtotal(item)
            const selectedAddOns = item.addOns.filter((addOn) => addOn.quantity > 0)
            const availableAddOns = item.addOns.filter((addOn) => addOn.quantity === 0)

            return (
              <Card key={item.id}>
                <CardContent className="flex flex-col gap-4 p-4 sm:flex-row">
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="size-24 shrink-0 rounded-md object-contain"
                  />

                  <div className="min-w-0 flex-1 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h2 className="font-semibold">{item.product.name}</h2>
                        <p className="text-sm text-muted-foreground">{formatCurrency(item.product.price)} / item</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Hapus ${item.product.name}`}
                        onClick={() => removeItem(item.id)}
                      >
                        <Trash2Icon />
                      </Button>
                    </div>

                    {selectedAddOns.length > 0 && (
                      <div className="space-y-2">
                        <h3 className="text-sm font-medium">Tambahan</h3>
                        {selectedAddOns.map((addOn) => (
                          <div key={addOn.id} className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2 rounded-md border px-3 py-2">
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium">{addOn.name}</p>
                              <p className="text-xs text-muted-foreground">{formatCurrency(addOn.price)} / item</p>
                            </div>
                            <div className="flex items-center gap-1">
                              <Button
                                variant="outline"
                                size="icon"
                                className="size-8"
                                aria-label={`Kurangi ${addOn.name}`}
                                disabled={addOn.quantity === 0}
                                onClick={() => updateAddOnQuantity(item.id, addOn.id, addOn.quantity - 1)}
                              >
                                <MinusIcon />
                              </Button>
                              <span className="min-w-6 text-center tabular-nums">{addOn.quantity}</span>
                              <Button
                                variant="outline"
                                size="icon"
                                className="size-8"
                                aria-label={`Tambah ${addOn.name}`}
                                onClick={() => updateAddOnQuantity(item.id, addOn.id, addOn.quantity + 1)}
                              >
                                <PlusIcon />
                              </Button>
                            </div>
                            <p className="min-w-16 text-right text-sm font-semibold text-foreground">{formatCurrency(addOn.price * addOn.quantity)}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {availableAddOns.length > 0 && (
                      <details className="rounded-md border p-3">
                        <summary className="cursor-pointer text-sm font-medium">Tambah tambahan</summary>
                        <div className="mt-3 space-y-2">
                          {availableAddOns.map((addOn) => (
                            <div key={addOn.id} className="flex items-center justify-between gap-3">
                              <div className="min-w-0">
                                <p className="truncate text-sm">{addOn.name}</p>
                                <p className="text-xs text-muted-foreground">{formatCurrency(addOn.price)}</p>
                              </div>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => updateAddOnQuantity(item.id, addOn.id, 1)}
                              >
                                <PlusIcon />
                                Tambah
                              </Button>
                            </div>
                          ))}
                        </div>
                      </details>
                    )}

                    <dl className="space-y-1 border-t pt-3 text-sm">
                      <div className="flex justify-between gap-4">
                        <dt>Subtotal</dt>
                        <dd>{formatCurrency(itemSubtotal)}</dd>
                      </div>
                    </dl>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </section>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Ringkasan pembayaran</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between gap-4">
              <span>Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span>Pajak ({TAX_RATE * 100}%)</span>
              <span>{formatCurrency(tax)}</span>
            </div>
            <div className="flex justify-between gap-4 border-t pt-3 text-lg font-bold">
              <span>Total</span>
              <span>{formatCurrency(total)}</span>
            </div>
            <Button className="w-full" onClick={() => navigate("/customer/payment")}>Pembayaran</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
