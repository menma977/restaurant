import { useEffect, useState, type FormEvent, type FormEventHandler } from "react"
import { Pencil, Plus, Search, Star, Trash2, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/ui/drawer"
import { Input } from "@/components/ui/input"
import { menuAddOns } from "@/entities/customers/add-ons"
import { menuCategores, type MenuCategoryId } from "@/entities/customers/categories"
import { formatCurrency } from "@/entities/customers/cart"
import { menuProducts, type MenuProduct } from "@/entities/customers/products"

type ProductCategoryId = Exclude<MenuCategoryId, 1>

interface ProductFormState {
  name: string
  description: string
  price: string
  categoryId: string
  image: string
  isRecommended: boolean
  addOnIds: number[]
}

const productCategories = menuCategores.filter((category): category is (typeof menuCategores)[number] & { id: ProductCategoryId } => category.id !== 1)

function createEmptyForm(): ProductFormState {
  return {
    name: "",
    description: "",
    price: "",
    categoryId: String(productCategories[0].id),
    image: "",
    isRecommended: false,
    addOnIds: [],
  }
}

interface ProductEditorProps {
  form: ProductFormState
  onFormChange: (form: ProductFormState) => void
  onAddOnToggle: (addOnId: number) => void
  imagePreview: string | null
  onImageSelect: (file: File) => void
  onSubmit: FormEventHandler<HTMLFormElement>
  onCancel: () => void
  submitLabel: string
}

function ProductEditor({ form, onFormChange, onAddOnToggle, imagePreview, onImageSelect, onSubmit, onCancel, submitLabel }: ProductEditorProps) {
  return (
    <form className="flex min-h-0 flex-1 flex-col" onSubmit={onSubmit}>
      <div className="flex-1 space-y-5 overflow-y-auto p-5">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="grid gap-1.5 text-sm font-medium">
            Nama produk
            <Input required value={form.name} onChange={(event) => onFormChange({ ...form, name: event.target.value })} placeholder="Contoh: Soto Ayam" />
          </label>
          <label className="grid gap-1.5 text-sm font-medium">
            Harga (Rp)
            <Input required type="number" min="0" step="1" value={form.price} onChange={(event) => onFormChange({ ...form, price: event.target.value })} placeholder="20000" />
          </label>
          <label className="grid gap-1.5 text-sm font-medium">
            Kategori
            <select
              required
              className="h-9 rounded-md border border-input bg-background px-3 text-sm"
              value={form.categoryId}
              onChange={(event) => onFormChange({ ...form, categoryId: event.target.value })}
            >
              {productCategories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.label}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1.5 text-sm font-medium">
            Path gambar
            <Input required value={form.image} onChange={(event) => onFormChange({ ...form, image: event.target.value })} placeholder="/products/nama-produk.png" />
          </label>
          <div className="grid gap-2 text-sm font-medium md:col-span-2">
            <label htmlFor="product-image-upload">Pilih gambar (preview saja)</label>
            <Input
              id="product-image-upload"
              type="file"
              accept="image/*"
              onChange={(event) => {
                const file = event.target.files?.[0]
                if (file) onImageSelect(file)
              }}
            />
            <p className="text-xs font-normal text-muted-foreground">File hanya ditampilkan sebagai preview, tidak diunggah atau disimpan.</p>
            <div className="flex h-36 items-center justify-center overflow-hidden rounded-lg border bg-muted">
              {imagePreview || form.image ? (
                <img src={imagePreview ?? form.image} alt="Preview gambar produk" className="size-full object-contain p-2" />
              ) : (
                <span className="text-sm text-muted-foreground">Pilih gambar untuk melihat preview.</span>
              )}
            </div>
          </div>
          <label className="grid gap-1.5 text-sm font-medium md:col-span-2">
            Deskripsi
            <textarea
              required
              rows={3}
              className="resize-y rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
              value={form.description}
              onChange={(event) => onFormChange({ ...form, description: event.target.value })}
              placeholder="Deskripsi singkat produk"
            />
          </label>
        </div>
        <fieldset className="space-y-3">
          <legend className="text-sm font-medium">Add-on yang tersedia</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {menuAddOns.map((addOn) => (
              <label key={addOn.id} className="flex items-center gap-2 rounded-md border px-3 py-2 text-sm">
                <input type="checkbox" checked={form.addOnIds.includes(addOn.id)} onChange={() => onAddOnToggle(addOn.id)} className="size-4 accent-primary" />
                <span className="flex-1">{addOn.name}</span>
                <span className="text-muted-foreground">{formatCurrency(addOn.price)}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className="flex w-fit items-center gap-2 text-sm font-medium">
          <input
            type="checkbox"
            checked={form.isRecommended}
            onChange={(event) => onFormChange({ ...form, isRecommended: event.target.checked })}
            className="size-4 accent-primary"
          />
          Tampilkan sebagai rekomendasi
        </label>
      </div>
      <div className="flex justify-end gap-2 border-t p-5">
        <Button type="button" variant="outline" onClick={onCancel}>
          Batal
        </Button>
        <Button type="submit">{submitLabel}</Button>
      </div>
    </form>
  )
}

export function AdminProductsPage() {
  const [products, setProducts] = useState<MenuProduct[]>(menuProducts)
  const [search, setSearch] = useState("")
  const [form, setForm] = useState<ProductFormState>(createEmptyForm)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [imagePreview, setImagePreview] = useState<string | null>(null)

  useEffect(() => {
    if (!imagePreview) return
    return () => URL.revokeObjectURL(imagePreview)
  }, [imagePreview])

  const filteredProducts = products.filter((product) => {
    const query = search.trim().toLocaleLowerCase("id-ID")
    const category = productCategories.find((item) => item.id === product.categoryId)?.label ?? ""
    return `${product.name} ${product.description} ${category}`.toLocaleLowerCase("id-ID").includes(query)
  })

  function openCreateForm() {
    setEditingId(null)
    setForm(createEmptyForm())
    setImagePreview(null)
    setIsFormOpen(true)
  }

  function openEditForm(product: MenuProduct) {
    setIsFormOpen(false)
    setEditingId(product.id)
    setImagePreview(null)
    setForm({
      name: product.name,
      description: product.description,
      price: String(product.price),
      categoryId: String(product.categoryId),
      image: product.image,
      isRecommended: product.isRecommended,
      addOnIds: [...product.addOnIds],
    })
  }

  function closeForm() {
    setIsFormOpen(false)
    setEditingId(null)
    setImagePreview(null)
  }

  function handleImageSelect(file: File) {
    setImagePreview(URL.createObjectURL(file))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const category = productCategories.find((item) => String(item.id) === form.categoryId)
    const price = Number(form.price)
    if (!category || !Number.isFinite(price) || price < 0) return

    const productData = {
      name: form.name.trim(),
      description: form.description.trim(),
      price,
      categoryId: category.id,
      image: form.image.trim(),
      isRecommended: form.isRecommended,
      addOnIds: [...form.addOnIds],
    }

    setProducts((currentProducts) => {
      if (editingId !== null) {
        return currentProducts.map((product) => (product.id === editingId ? { ...product, ...productData } : product))
      }

      const id = Math.max(0, ...currentProducts.map((product) => product.id)) + 1
      return [...currentProducts, { id, ...productData }]
    })
    closeForm()
  }

  function toggleRecommendation(productId: number) {
    setProducts((currentProducts) => currentProducts.map((product) => (product.id === productId ? { ...product, isRecommended: !product.isRecommended } : product)))
  }

  function deleteProduct(product: MenuProduct) {
    if (!window.confirm(`Hapus ${product.name} dari daftar produk?`)) return
    setProducts((currentProducts) => currentProducts.filter((item) => item.id !== product.id))
  }

  function toggleAddOn(addOnId: number) {
    setForm((currentForm) => ({
      ...currentForm,
      addOnIds: currentForm.addOnIds.includes(addOnId) ? currentForm.addOnIds.filter((id) => id !== addOnId) : [...currentForm.addOnIds, addOnId],
    }))
  }

  return (
    <div className="mx-auto max-w-[1440px] space-y-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-primary">Katalog restoran</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">Product</h1>
          <p className="mt-1 text-sm text-muted-foreground">Kelola produk menu, harga, add-on, dan rekomendasi.</p>
        </div>
        <Button onClick={openCreateForm}>
          <Plus />
          Tambah produk
        </Button>
      </section>

      <section className="grid gap-3 sm:grid-cols-2">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Total produk</p>
            <p className="mt-1 text-2xl font-bold tabular-nums">{products.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Produk rekomendasi</p>
            <p className="mt-1 text-2xl font-bold tabular-nums">{products.filter((product) => product.isRecommended).length}</p>
          </CardContent>
        </Card>
      </section>

      <Drawer
        open={isFormOpen || editingId !== null}
        onOpenChange={(open) => {
          if (!open) closeForm()
        }}
        swipeDirection="down"
      >
        <DrawerContent className="w-full">
          <DrawerHeader className="relative border-b p-5 pb-4 text-center md:text-center">
            <div className="mx-auto max-w-[calc(100%-3rem)]">
              <DrawerTitle className="text-lg">{editingId === null ? "Tambah produk" : "Edit produk"}</DrawerTitle>
              <DrawerDescription className="mt-1">{editingId === null ? "ID produk dibuat otomatis." : "Ubah detail produk, add-on, dan status rekomendasi."}</DrawerDescription>
            </div>
            <Button className="absolute top-3 right-4" variant="ghost" size="icon" aria-label="Tutup drawer" onClick={closeForm}>
              <X />
            </Button>
          </DrawerHeader>
          {(isFormOpen || editingId !== null) && (
            <ProductEditor
              form={form}
              onFormChange={setForm}
              onAddOnToggle={toggleAddOn}
              imagePreview={imagePreview}
              onImageSelect={handleImageSelect}
              onSubmit={handleSubmit}
              onCancel={closeForm}
              submitLabel={editingId === null ? "Simpan produk" : "Simpan perubahan"}
            />
          )}
        </DrawerContent>
      </Drawer>

      <section className="space-y-4">
        <div className="relative max-w-md">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari nama, kategori, deskripsi..."
            aria-label="Cari produk"
            className="h-10 pl-9"
          />
        </div>

        {filteredProducts.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filteredProducts.map((product) => {
              const category = productCategories.find((item) => item.id === product.categoryId)?.label ?? "Kategori"
              const productAddOns = menuAddOns.filter((addOn) => product.addOnIds.includes(addOn.id))

              return (
                <Card key={product.id} className="h-full">
                  <div className="relative aspect-[16/9] bg-muted">
                    {product.image && product.image !== "#" ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        className="size-full object-contain p-3"
                        onError={(event) => {
                          event.currentTarget.style.visibility = "hidden"
                        }}
                      />
                    ) : (
                      <div className="flex size-full items-center justify-center text-sm text-muted-foreground">Belum ada gambar</div>
                    )}
                    <Button
                      type="button"
                      variant={product.isRecommended ? "default" : "secondary"}
                      size="icon-sm"
                      className="absolute top-3 right-3"
                      aria-label={product.isRecommended ? "Hapus dari rekomendasi" : "Jadikan rekomendasi"}
                      title={product.isRecommended ? "Rekomendasi aktif" : "Jadikan rekomendasi"}
                      onClick={() => toggleRecommendation(product.id)}
                    >
                      <Star className="size-4" fill={product.isRecommended ? "currentColor" : "none"} />
                    </Button>
                  </div>

                  <CardContent className="flex h-full flex-col gap-3 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-primary">{category}</p>
                        <h2 className="mt-1 text-base font-semibold">{product.name}</h2>
                      </div>
                      <p className="shrink-0 text-sm font-bold">{formatCurrency(product.price)}</p>
                    </div>
                    <p className="line-clamp-2 min-h-10 text-sm text-muted-foreground">{product.description}</p>
                    <p className="line-clamp-1 text-xs text-muted-foreground">
                      Add-on: {productAddOns.length > 0 ? productAddOns.map((addOn) => addOn.name).join(", ") : "Tidak ada"}
                    </p>
                    <div className="mt-auto flex justify-end gap-2 border-t pt-3">
                      <Button type="button" variant="outline" size="sm" onClick={() => openEditForm(product)}>
                        <Pencil />
                        Edit
                      </Button>
                      <Button type="button" variant="destructive" size="sm" onClick={() => deleteProduct(product)}>
                        <Trash2 />
                        Hapus
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed py-16 text-center">
            <p className="font-medium">Produk tidak ditemukan</p>
            <p className="mt-1 text-sm text-muted-foreground">Coba kata kunci lain atau tambahkan produk baru.</p>
          </div>
        )}
      </section>
    </div>
  )
}
