import { useRef, useState } from "react"
import { Calculator, CheckCircle2, Minus, Plus, Receipt, Search, ShoppingCart, Trash2, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/ui/drawer"
import { Input } from "@/components/ui/input"
import { getProductAddOns, type MenuAddOn } from "@/entities/customers/add-ons"
import { menuCategores, type MenuCategoryId } from "@/entities/customers/categories"
import { formatCurrency, getTaxAmount, TAX_RATE } from "@/entities/customers/cart"
import { menuProducts, type MenuProduct } from "@/entities/customers/products"
import { kitchenTables } from "@/entities/kitchen/orders"

interface CashierLine {
  id: number
  product: MenuProduct
  quantity: number
  addOns: (MenuAddOn & { quantity: number })[]
}

interface CashierReceipt {
  id: string
  date: Date
  tableId: number
  items: CashierLine[]
  subtotal: number
  tax: number
  total: number
  received: number
  change: number
}

const categories = menuCategores.filter((category) => category.id !== 1)

function getCashierLineSubtotal(line: CashierLine) {
  const productSubtotal = line.product.price * line.quantity
  const addonSubtotal = line.addOns.reduce((total, addOn) => total + addOn.price * addOn.quantity * line.quantity, 0)
  return productSubtotal + addonSubtotal
}

function getReceiptItemDescription(items: CashierLine[]) {
  return items
    .map((item) => {
      const addOns = item.addOns.map((addOn) => `${addOn.quantity * item.quantity}× ${addOn.name}`)
      return `${item.quantity}× ${item.product.name}${addOns.length > 0 ? ` (+ ${addOns.join(", ")})` : ""}`
    })
    .join(" · ")
}

interface CashierOrderPanelProps {
  cart: CashierLine[]
  subtotal: number
  tax: number
  total: number
  tableId: number | null
  cashReceived: string
  onSelectTable: (tableId: number) => void
  onCashReceivedChange: (amount: string) => void
  onLineQuantityChange: (lineId: number, quantity: number) => void
  onAddOnQuantityChange: (lineId: number, addOnId: number, quantity: number) => void
  onRemoveLine: (lineId: number) => void
  onCheckout: () => void
}

function CashierOrderPanel({
  cart,
  subtotal,
  tax,
  total,
  tableId,
  cashReceived,
  onSelectTable,
  onCashReceivedChange,
  onLineQuantityChange,
  onAddOnQuantityChange,
  onRemoveLine,
  onCheckout,
}: CashierOrderPanelProps) {
  const [isCashPadOpen, setIsCashPadOpen] = useState(false)
  const receivedAmount = Number(cashReceived) || 0
  const cashChange = Math.max(receivedAmount - total, 0)
  const cashPresets = [...new Set([total, Math.ceil(total / 10000) * 10000, Math.ceil(total / 50000) * 50000])]
  const isCheckoutReady = cart.length > 0 && tableId !== null && receivedAmount >= total
  const itemCount = cart.reduce((count, item) => count + item.quantity, 0)

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
        <section>
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-semibold">Pilih meja</h3>
            <span className="text-xs text-muted-foreground">{tableId === null ? "Belum dipilih" : `Meja ${tableId}`}</span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {kitchenTables.map((id) => (
              <Button key={id} type="button" variant={tableId === id ? "default" : "outline"} className="h-11" aria-pressed={tableId === id} onClick={() => onSelectTable(id)}>
                {id}
              </Button>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Pesanan</h3>
            <span className="text-xs text-muted-foreground">{itemCount} item</span>
          </div>
          {cart.length === 0 ? (
            <div className="flex min-h-28 flex-col items-center justify-center gap-2 rounded-xl border border-dashed text-center text-sm text-muted-foreground">
              <ShoppingCart className="size-5" />
              Pilih produk untuk mulai pesanan.
            </div>
          ) : (
            cart.map((line) => (
              <div key={line.id} className="space-y-2 rounded-xl border p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold">{line.product.name}</p>
                    <p className="text-xs text-muted-foreground">{formatCurrency(line.product.price)} / item</p>
                  </div>
                  <Button type="button" variant="ghost" size="icon-sm" aria-label={`Hapus ${line.product.name}`} onClick={() => onRemoveLine(line.id)}>
                    <Trash2 />
                  </Button>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      className="size-9"
                      aria-label={`Kurangi ${line.product.name}`}
                      onClick={() => onLineQuantityChange(line.id, line.quantity - 1)}
                    >
                      <Minus />
                    </Button>
                    <span className="min-w-6 text-center font-semibold tabular-nums">{line.quantity}</span>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      className="size-9"
                      aria-label={`Tambah ${line.product.name}`}
                      onClick={() => onLineQuantityChange(line.id, line.quantity + 1)}
                    >
                      <Plus />
                    </Button>
                  </div>
                  <span className="text-sm font-bold tabular-nums">{formatCurrency(getCashierLineSubtotal(line))}</span>
                </div>

                {line.addOns.length > 0 && (
                  <div className="space-y-2 border-t pt-2">
                    {line.addOns.map((addOn) => (
                      <div key={addOn.id} className="flex items-center justify-between gap-2 text-sm">
                        <div className="min-w-0">
                          <p className="truncate">{addOn.name}</p>
                          <p className="text-xs text-muted-foreground">{formatCurrency(addOn.price)} / item</p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="icon-xs"
                            aria-label={`Kurangi ${addOn.name}`}
                            onClick={() => onAddOnQuantityChange(line.id, addOn.id, addOn.quantity - 1)}
                          >
                            <Minus />
                          </Button>
                          <span className="min-w-4 text-center tabular-nums">{addOn.quantity}</span>
                          <Button
                            type="button"
                            variant="outline"
                            size="icon-xs"
                            aria-label={`Tambah ${addOn.name}`}
                            onClick={() => onAddOnQuantityChange(line.id, addOn.id, addOn.quantity + 1)}
                          >
                            <Plus />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Uang diterima</h3>
            <span className="text-xs text-muted-foreground">Total termasuk pajak</span>
          </div>
          <div className="flex gap-2">
            <Input
              type="text"
              inputMode="numeric"
              readOnly
              aria-label="Jumlah uang diterima"
              className="h-12 text-right text-lg font-semibold tabular-nums"
              value={cashReceived ? formatCurrency(receivedAmount) : ""}
              placeholder="Pilih tombol angka"
            />
            {!isCashPadOpen && (
              <Button type="button" variant="outline" size="icon" className="h-12 w-12 shrink-0" aria-label="Buka tombol angka" onClick={() => setIsCashPadOpen(true)}>
                <Calculator />
              </Button>
            )}
          </div>
          {isCashPadOpen && (
            <>
              <div className="grid grid-cols-3 gap-2">
                {["1", "2", "3", "4", "5", "6", "7", "8", "9", "Hapus", "0", "Selesai"].map((key) => (
                  <Button
                    key={key}
                    type="button"
                    variant="outline"
                    className="h-11 text-base"
                    aria-label={key === "Hapus" ? "Hapus angka terakhir" : key === "Selesai" ? "Tutup tombol angka" : `Masukkan angka ${key}`}
                    onClick={() => {
                      if (key === "Hapus") {
                        onCashReceivedChange(cashReceived.slice(0, -1))
                      } else if (key === "Selesai") {
                        setIsCashPadOpen(false)
                      } else {
                        onCashReceivedChange(`${cashReceived}${key}`.replace(/^0+(?=\d)/, ""))
                      }
                    }}
                  >
                    {key}
                  </Button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {cashPresets.map((amount, index) => (
                  <Button key={`${amount}-${index}`} type="button" variant="secondary" size="sm" onClick={() => onCashReceivedChange(String(amount))}>
                    {index === 0 ? "Uang pas" : formatCurrency(amount)}
                  </Button>
                ))}
              </div>
            </>
          )}
        </section>
      </div>

      <div className="shrink-0 space-y-2 border-t bg-card p-4">
        {receivedAmount >= total && total > 0 && (
          <div className="flex justify-between rounded-md bg-muted px-3 py-2 text-sm">
            <span>Kembalian</span>
            <strong className="tabular-nums">{formatCurrency(cashChange)}</strong>
          </div>
        )}
        <div className="flex justify-between text-sm">
          <span>Subtotal</span>
          <span className="tabular-nums">{formatCurrency(subtotal)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span>Pajak ({TAX_RATE * 100}%)</span>
          <span className="tabular-nums">{formatCurrency(tax)}</span>
        </div>
        <div className="flex justify-between border-t pt-2 text-lg font-bold">
          <span>Total</span>
          <span className="tabular-nums">{formatCurrency(total)}</span>
        </div>
        <Button type="button" className="h-12 w-full text-base" disabled={!isCheckoutReady} onClick={onCheckout}>
          <Receipt />
          Selesaikan pesanan
        </Button>
      </div>
    </div>
  )
}

export function AdminCashierPage() {
  const [search, setSearch] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<MenuCategoryId | "all">("all")
  const [selectedProduct, setSelectedProduct] = useState<MenuProduct | null>(null)
  const [selectedQuantity, setSelectedQuantity] = useState(1)
  const [selectedAddOns, setSelectedAddOns] = useState<Record<number, number>>({})
  const [cart, setCart] = useState<CashierLine[]>([])
  const [selectedTableId, setSelectedTableId] = useState<number | null>(null)
  const [cashReceived, setCashReceived] = useState("")
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false)
  const [receipt, setReceipt] = useState<CashierReceipt | null>(null)
  const nextLineId = useRef(1)
  const [nextReceiptNumber, setNextReceiptNumber] = useState(1)

  const filteredProducts = menuProducts.filter((product) => {
    const matchesCategory = selectedCategory === "all" || product.categoryId === selectedCategory
    const query = search.trim().toLocaleLowerCase("id-ID")
    const matchesSearch = `${product.name} ${product.description}`.toLocaleLowerCase("id-ID").includes(query)
    return matchesCategory && matchesSearch
  })

  const subtotal = cart.reduce((total, line) => total + getCashierLineSubtotal(line), 0)
  const tax = getTaxAmount(subtotal)
  const total = subtotal + tax
  const cartItemCount = cart.reduce((count, line) => count + line.quantity, 0)
  const selectedProductAddOns = selectedProduct ? getProductAddOns(selectedProduct) : []

  function openProduct(product: MenuProduct) {
    setSelectedProduct(product)
    setSelectedQuantity(1)
    setSelectedAddOns({})
  }

  function closeProductDrawer() {
    setSelectedProduct(null)
    setSelectedQuantity(1)
    setSelectedAddOns({})
  }

  function addSelectedProduct() {
    if (!selectedProduct) return

    const addOns = selectedProductAddOns.filter((addOn) => (selectedAddOns[addOn.id] ?? 0) > 0).map((addOn) => ({ ...addOn, quantity: selectedAddOns[addOn.id] }))

    setCart((currentCart) => [
      ...currentCart,
      {
        id: nextLineId.current++,
        product: selectedProduct,
        quantity: selectedQuantity,
        addOns,
      },
    ])
    closeProductDrawer()
  }

  function updateLineQuantity(lineId: number, quantity: number) {
    if (quantity < 1) {
      setCart((currentCart) => currentCart.filter((line) => line.id !== lineId))
      return
    }

    setCart((currentCart) => currentCart.map((line) => (line.id === lineId ? { ...line, quantity } : line)))
  }

  function updateLineAddOnQuantity(lineId: number, addOnId: number, quantity: number) {
    setCart((currentCart) =>
      currentCart.map((line) => {
        if (line.id !== lineId) return line

        const selectedAddOn = getProductAddOns(line.product).find((addOn) => addOn.id === addOnId)
        if (!selectedAddOn) return line

        const addOns = line.addOns.filter((addOn) => addOn.id !== addOnId)
        if (quantity > 0) addOns.push({ ...selectedAddOn, quantity })
        return { ...line, addOns }
      })
    )
  }

  function completeCheckout() {
    const received = Number(cashReceived) || 0
    if (cart.length === 0 || selectedTableId === null || received < total) return

    setReceipt({
      id: `KSR-${String(nextReceiptNumber).padStart(4, "0")}`,
      date: new Date(),
      tableId: selectedTableId,
      items: cart.map((line) => ({ ...line, addOns: line.addOns.map((addOn) => ({ ...addOn })) })),
      subtotal,
      tax,
      total,
      received,
      change: Math.max(received - total, 0),
    })
    setNextReceiptNumber((current) => current + 1)
    setCart([])
    setSelectedTableId(null)
    setCashReceived("")
    setIsCartDrawerOpen(false)
  }

  function getPanelProps() {
    return {
      cart,
      subtotal,
      tax,
      total,
      tableId: selectedTableId,
      cashReceived,
      onSelectTable: setSelectedTableId,
      onCashReceivedChange: setCashReceived,
      onLineQuantityChange: updateLineQuantity,
      onAddOnQuantityChange: updateLineAddOnQuantity,
      onRemoveLine: (lineId: number) => setCart((currentCart) => currentCart.filter((line) => line.id !== lineId)),
      onCheckout: completeCheckout,
    }
  }

  return (
    <div className="mx-auto max-w-[1600px] space-y-5 pb-20 lg:pb-0">
      <section className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-primary">Transaksi langsung</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">Kasir</h1>
          <p className="mt-1 text-sm text-muted-foreground">Pilih produk, add-on, dan meja. Pembayaran dicatat manual oleh admin.</p>
        </div>
      </section>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(19rem,0.78fr)]">
        <section className="min-w-0 space-y-4">
          <div className="relative">
            <Search className="absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari nama produk..."
              aria-label="Cari produk kasir"
              className="h-12 pl-12 text-base"
            />
          </div>

          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            <Button
              type="button"
              variant={selectedCategory === "all" ? "default" : "outline"}
              className="h-11 shrink-0 px-4"
              aria-pressed={selectedCategory === "all"}
              onClick={() => setSelectedCategory("all")}
            >
              Semua
            </Button>
            {categories.map((category) => (
              <Button
                key={category.id}
                type="button"
                variant={selectedCategory === category.id ? "default" : "outline"}
                className="h-11 shrink-0 px-4"
                aria-pressed={selectedCategory === category.id}
                onClick={() => setSelectedCategory(category.id)}
              >
                {category.label}
              </Button>
            ))}
          </div>

          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 2xl:grid-cols-4">
              {filteredProducts.map((product) => (
                <button key={product.id} type="button" className="w-full text-left" onClick={() => openProduct(product)}>
                  <Card className="h-full min-h-52 transition-colors hover:border-primary active:scale-[0.99]">
                    <div className="relative flex aspect-[4/3] items-center justify-center bg-muted">
                      {product.image && product.image !== "#" ? (
                        <img src={product.image} alt="" className="size-full object-contain p-3" />
                      ) : (
                        <span className="text-sm text-muted-foreground">Tanpa gambar</span>
                      )}
                      <span className="absolute right-2 bottom-2 flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm">
                        <Plus className="size-5" />
                      </span>
                    </div>
                    <CardContent className="space-y-1.5 p-3">
                      <h2 className="line-clamp-2 min-h-10 text-sm leading-5 font-semibold sm:text-base">{product.name}</h2>
                      <p className="text-sm font-bold text-primary">{formatCurrency(product.price)}</p>
                      {product.addOnIds.length > 0 && <p className="text-xs text-muted-foreground">Ada add-on</p>}
                    </CardContent>
                  </Card>
                </button>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed py-16 text-center">
              <p className="font-medium">Produk tidak ditemukan</p>
              <p className="mt-1 text-sm text-muted-foreground">Pilih kategori lain atau ubah pencarian.</p>
            </div>
          )}
        </section>

        <aside className="sticky top-16 hidden lg:block">
          <Card className="flex h-[calc(100dvh-6rem)] max-h-[900px] flex-col overflow-hidden">
            <CardHeader className="shrink-0 border-b">
              <CardTitle className="flex items-center gap-2 text-base">
                <ShoppingCart className="size-4" />
                Keranjang kasir
              </CardTitle>
              <CardDescription>Atur meja, pesanan, dan pembayaran.</CardDescription>
            </CardHeader>
            <CashierOrderPanel {...getPanelProps()} />
          </Card>
        </aside>
      </div>

      {cartItemCount > 0 && (
        <Button type="button" className="fixed right-4 bottom-4 left-4 z-40 flex h-14 justify-between px-5 text-base shadow-lg lg:hidden" onClick={() => setIsCartDrawerOpen(true)}>
          <span className="flex items-center gap-2">
            <ShoppingCart />
            Keranjang · {cartItemCount}
          </span>
          <span className="font-bold tabular-nums">{formatCurrency(total)}</span>
        </Button>
      )}

      <Drawer
        open={selectedProduct !== null}
        onOpenChange={(open) => {
          if (!open) closeProductDrawer()
        }}
        swipeDirection="down"
      >
        <DrawerContent className="w-full">
          <DrawerHeader className="relative border-b p-5 pb-4 text-center md:text-center">
            <div className="mx-auto max-w-[calc(100%-3rem)]">
              <DrawerTitle className="text-lg">{selectedProduct?.name}</DrawerTitle>
              <DrawerDescription className="mt-1">Atur jumlah produk dan pilih add-on sebelum dimasukkan ke keranjang.</DrawerDescription>
            </div>
            <Button className="absolute top-3 right-4" variant="ghost" size="icon" aria-label="Tutup" onClick={closeProductDrawer}>
              <X />
            </Button>
          </DrawerHeader>
          {selectedProduct && (
            <div className="flex min-h-0 flex-1 flex-col">
              <div className="flex-1 space-y-4 overflow-y-auto p-5">
                <div className="flex items-center justify-between gap-3 rounded-xl border p-3">
                  <div>
                    <p className="font-semibold">{selectedProduct.name}</p>
                    <p className="text-sm text-muted-foreground">{formatCurrency(selectedProduct.price)} / item</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="size-11"
                      aria-label="Kurangi jumlah produk"
                      disabled={selectedQuantity <= 1}
                      onClick={() => setSelectedQuantity((quantity) => Math.max(1, quantity - 1))}
                    >
                      <Minus />
                    </Button>
                    <span className="min-w-7 text-center text-lg font-semibold tabular-nums">{selectedQuantity}</span>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="size-11"
                      aria-label="Tambah jumlah produk"
                      onClick={() => setSelectedQuantity((quantity) => quantity + 1)}
                    >
                      <Plus />
                    </Button>
                  </div>
                </div>

                {selectedProductAddOns.length > 0 ? (
                  <section className="space-y-3">
                    <h3 className="font-semibold">Pilih add-on</h3>
                    {selectedProductAddOns.map((addOn) => {
                      const quantity = selectedAddOns[addOn.id] ?? 0

                      return (
                        <div key={addOn.id} className="flex items-center justify-between gap-3 rounded-xl border p-3">
                          <button
                            type="button"
                            className="min-w-0 flex-1 text-left"
                            aria-pressed={quantity > 0}
                            onClick={() => setSelectedAddOns((current) => ({ ...current, [addOn.id]: quantity > 0 ? 0 : 1 }))}
                          >
                            <span className="block font-medium">{addOn.name}</span>
                            <span className="text-sm text-muted-foreground">{formatCurrency(addOn.price)}</span>
                          </button>
                          <div className="flex items-center gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              className="size-11"
                              aria-label={`Kurangi ${addOn.name}`}
                              disabled={quantity === 0}
                              onClick={() => setSelectedAddOns((current) => ({ ...current, [addOn.id]: Math.max(0, quantity - 1) }))}
                            >
                              <Minus />
                            </Button>
                            <span className="min-w-6 text-center font-semibold tabular-nums">{quantity}</span>
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              className="size-11"
                              aria-label={`Tambah ${addOn.name}`}
                              onClick={() => setSelectedAddOns((current) => ({ ...current, [addOn.id]: quantity + 1 }))}
                            >
                              <Plus />
                            </Button>
                          </div>
                        </div>
                      )
                    })}
                  </section>
                ) : (
                  <p className="rounded-lg bg-muted p-3 text-sm text-muted-foreground">Produk ini tidak memiliki add-on.</p>
                )}
              </div>
              <div className="flex items-center justify-between gap-4 border-t p-5">
                <div>
                  <p className="text-xs text-muted-foreground">Subtotal item</p>
                  <p className="text-lg font-bold tabular-nums">
                    {formatCurrency(
                      (selectedProduct.price + selectedProductAddOns.reduce((sum, addOn) => sum + addOn.price * (selectedAddOns[addOn.id] ?? 0), 0)) * selectedQuantity
                    )}
                  </p>
                </div>
                <Button type="button" className="h-12 px-5" onClick={addSelectedProduct}>
                  <Plus />
                  Tambah pesanan
                </Button>
              </div>
            </div>
          )}
        </DrawerContent>
      </Drawer>

      <Drawer open={isCartDrawerOpen} onOpenChange={setIsCartDrawerOpen} swipeDirection="down">
        <DrawerContent className="w-full">
          <DrawerHeader className="relative border-b p-5 pb-4 text-center md:text-center">
            <div className="mx-auto max-w-[calc(100%-3rem)]">
              <DrawerTitle className="text-lg">Keranjang kasir</DrawerTitle>
              <DrawerDescription className="mt-1">Atur pesanan dan selesaikan pembayaran.</DrawerDescription>
            </div>
            <Button className="absolute top-3 right-4" variant="ghost" size="icon" aria-label="Tutup keranjang" onClick={() => setIsCartDrawerOpen(false)}>
              <X />
            </Button>
          </DrawerHeader>
          <CashierOrderPanel {...getPanelProps()} />
        </DrawerContent>
      </Drawer>

      <Drawer
        open={receipt !== null}
        onOpenChange={(open) => {
          if (!open) setReceipt(null)
        }}
        swipeDirection="down"
      >
        <DrawerContent className="w-full">
          <DrawerHeader className="border-b p-5 pb-4 text-center md:text-center">
            <div>
              <div className="mx-auto mb-2 flex size-11 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600">
                <CheckCircle2 className="size-6" />
              </div>
              <DrawerTitle className="text-lg">Pesanan dibuat</DrawerTitle>
              <DrawerDescription className="mt-1">Struk demo · {receipt?.id}</DrawerDescription>
            </div>
          </DrawerHeader>
          {receipt && (
            <div className="space-y-4 overflow-y-auto p-5">
              <div className="flex justify-between gap-4 text-sm">
                <span className="text-muted-foreground">Waktu</span>
                <span>{receipt.date.toLocaleString("id-ID")}</span>
              </div>
              <div className="flex justify-between gap-4 text-sm">
                <span className="text-muted-foreground">Meja</span>
                <span>Meja {receipt.tableId}</span>
              </div>
              <div className="space-y-2 border-y py-3">
                {receipt.items.map((item) => (
                  <div key={item.id} className="flex justify-between gap-4 text-sm">
                    <span className="min-w-0">{getReceiptItemDescription([item])}</span>
                    <span className="shrink-0 font-medium tabular-nums">{formatCurrency(getCashierLineSubtotal(item))}</span>
                  </div>
                ))}
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatCurrency(receipt.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Pajak ({TAX_RATE * 100}%)</span>
                  <span>{formatCurrency(receipt.tax)}</span>
                </div>
                <div className="flex justify-between border-t pt-2 text-base font-bold">
                  <span>Total</span>
                  <span>{formatCurrency(receipt.total)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Uang diterima</span>
                  <span>{formatCurrency(receipt.received)}</span>
                </div>
                <div className="flex justify-between font-semibold">
                  <span>Kembalian</span>
                  <span>{formatCurrency(receipt.change)}</span>
                </div>
              </div>
              <Button type="button" className="h-12 w-full" onClick={() => setReceipt(null)}>
                Transaksi baru
              </Button>
              <p className="text-center text-xs text-muted-foreground">Data struk hanya tersimpan sementara di layar prototype.</p>
            </div>
          )}
        </DrawerContent>
      </Drawer>

      <p className="text-center text-xs text-muted-foreground lg:text-right">Demo kasir · pembayaran dicatat manual oleh admin.</p>
    </div>
  )
}
