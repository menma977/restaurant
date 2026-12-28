import { useState, type FormEvent } from "react"
import { Pencil, Plus, Search, Trash2, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/ui/drawer"
import { Input } from "@/components/ui/input"
import { formatCurrency } from "@/entities/customers/cart"
import { menuAddOns, type MenuAddOn } from "@/entities/customers/add-ons"

interface SubProductFormState {
  name: string
  price: string
}

function createEmptyForm(): SubProductFormState {
  return { name: "", price: "" }
}

export function AdminSubProductsPage() {
  const [subProducts, setSubProducts] = useState<MenuAddOn[]>(menuAddOns)
  const [search, setSearch] = useState("")
  const [form, setForm] = useState<SubProductFormState>(createEmptyForm)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)

  const filteredSubProducts = subProducts.filter((subProduct) => subProduct.name.toLocaleLowerCase("id-ID").includes(search.trim().toLocaleLowerCase("id-ID")))

  function openCreateDrawer() {
    setEditingId(null)
    setForm(createEmptyForm())
    setIsDrawerOpen(true)
  }

  function openEditDrawer(subProduct: MenuAddOn) {
    setEditingId(subProduct.id)
    setForm({ name: subProduct.name, price: String(subProduct.price) })
    setIsDrawerOpen(true)
  }

  function closeDrawer() {
    setIsDrawerOpen(false)
    setEditingId(null)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const name = form.name.trim()
    const price = Number(form.price)
    if (!name || !Number.isFinite(price) || price < 0) return

    setSubProducts((currentSubProducts) => {
      if (editingId !== null) {
        return currentSubProducts.map((subProduct) => (subProduct.id === editingId ? { ...subProduct, name, price } : subProduct))
      }

      const id = Math.max(0, ...currentSubProducts.map((subProduct) => subProduct.id)) + 1
      return [...currentSubProducts, { id, name, price }]
    })
    closeDrawer()
  }

  function deleteSubProduct(subProduct: MenuAddOn) {
    if (!window.confirm(`Hapus ${subProduct.name} dari daftar sub product?`)) return
    setSubProducts((currentSubProducts) => currentSubProducts.filter((item) => item.id !== subProduct.id))
  }

  return (
    <div className="mx-auto max-w-[1440px] space-y-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-primary">Katalog add-on</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">Sub product</h1>
          <p className="mt-1 text-sm text-muted-foreground">Kelola pilihan tambahan dan harga yang bisa dipasang ke produk.</p>
        </div>
        <Button onClick={openCreateDrawer}>
          <Plus />
          Tambah sub product
        </Button>
      </section>

      <section className="grid gap-3 sm:grid-cols-2">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Total sub product</p>
            <p className="mt-1 text-2xl font-bold tabular-nums">{subProducts.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Rata-rata harga</p>
            <p className="mt-1 text-2xl font-bold tabular-nums">
              {formatCurrency(subProducts.length > 0 ? Math.round(subProducts.reduce((total, subProduct) => total + subProduct.price, 0) / subProducts.length) : 0)}
            </p>
          </CardContent>
        </Card>
      </section>

      <div className="relative max-w-md">
        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari sub product..." aria-label="Cari sub product" className="h-10 pl-9" />
      </div>

      {filteredSubProducts.length > 0 ? (
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredSubProducts.map((subProduct) => (
            <Card key={subProduct.id}>
              <CardContent className="flex items-center justify-between gap-4 p-4">
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">ID #{subProduct.id}</p>
                  <h2 className="mt-1 truncate text-base font-semibold">{subProduct.name}</h2>
                  <p className="mt-1 font-bold text-primary">{formatCurrency(subProduct.price)}</p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button type="button" variant="outline" size="icon-sm" aria-label={`Edit ${subProduct.name}`} onClick={() => openEditDrawer(subProduct)}>
                    <Pencil />
                  </Button>
                  <Button type="button" variant="destructive" size="icon-sm" aria-label={`Hapus ${subProduct.name}`} onClick={() => deleteSubProduct(subProduct)}>
                    <Trash2 />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </section>
      ) : (
        <div className="rounded-xl border border-dashed py-16 text-center">
          <p className="font-medium">Sub product tidak ditemukan</p>
          <p className="mt-1 text-sm text-muted-foreground">Coba kata kunci lain atau tambahkan sub product baru.</p>
        </div>
      )}

      <Drawer
        open={isDrawerOpen}
        onOpenChange={(open) => {
          if (!open) closeDrawer()
        }}
        swipeDirection="right"
      >
        <DrawerContent className="sm:[--drawer-content-width:30rem]">
          <div className="flex min-h-0 w-full flex-1 flex-col">
            <DrawerHeader className="relative border-b p-5 pb-4 text-center md:text-center">
              <div className="mx-auto max-w-[calc(100%-3rem)]">
                <DrawerTitle className="text-lg">{editingId === null ? "Tambah sub product" : "Edit sub product"}</DrawerTitle>
                <DrawerDescription className="mt-1">ID dibuat otomatis. Perubahan hanya disimpan sementara di prototype.</DrawerDescription>
              </div>
              <Button className="absolute top-3 right-4" variant="ghost" size="icon" aria-label="Tutup drawer" onClick={closeDrawer}>
                <X />
              </Button>
            </DrawerHeader>
            <form className="flex min-h-0 flex-1 flex-col" onSubmit={handleSubmit}>
              <div className="grid flex-1 content-start gap-4 overflow-y-auto p-5 sm:grid-cols-2">
                <label className="grid content-start gap-1.5 text-sm font-medium">
                  Nama sub product
                  <Input required autoFocus value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Contoh: Extra sambal" />
                </label>
                <label className="grid content-start gap-1.5 text-sm font-medium">
                  Harga (Rp)
                  <Input required type="number" min="0" step="1" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} placeholder="3000" />
                </label>
              </div>
              <div className="flex justify-end gap-2 border-t p-5">
                <Button type="button" variant="outline" onClick={closeDrawer}>
                  Batal
                </Button>
                <Button type="submit">{editingId === null ? "Simpan sub product" : "Simpan perubahan"}</Button>
              </div>
            </form>
          </div>
        </DrawerContent>
      </Drawer>
    </div>
  )
}
