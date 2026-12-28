import { useState, type FormEvent } from "react"
import { Pencil, Plus, Search, Trash2, Users, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/ui/drawer"
import { Input } from "@/components/ui/input"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { initialKitchenOrders, kitchenTables, type KitchenOrderStatus } from "@/entities/kitchen/orders"

const activeStatuses: KitchenOrderStatus[] = ["queued", "preparing", "ready"]

const statusLabels: Record<KitchenOrderStatus, string> = {
  queued: "Menunggu",
  preparing: "Diproses",
  ready: "Siap diantar",
  delivered: "Sudah diantar",
}

interface TableFormState {
  name: string
  error: string
}

interface AdminTable {
  id: number
  name: string
}

const initialAdminTables: AdminTable[] = kitchenTables.map((id) => ({ id, name: `Meja ${id}` }))

export function AdminTablesPage() {
  const [tables, setTables] = useState<AdminTable[]>(initialAdminTables)
  const [search, setSearch] = useState("")
  const [editingTableId, setEditingTableId] = useState<number | null>(null)
  const [form, setForm] = useState<TableFormState>({ name: "", error: "" })
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)

  const activeTableCount = tables.filter((table) => hasActiveOrders(table.id)).length
  const filteredTables = tables
    .filter((table) => `${table.name} ${table.id}`.toLocaleLowerCase("id-ID").includes(search.trim().toLocaleLowerCase("id-ID")))
    .sort((a, b) => a.id - b.id)

  function openCreateDrawer() {
    const nextId = Math.max(0, ...tables.map((table) => table.id)) + 1
    setEditingTableId(null)
    setForm({ name: `Meja ${nextId}`, error: "" })
    setIsDrawerOpen(true)
  }

  function openEditDrawer(table: AdminTable) {
    if (hasActiveOrders(table.id)) return
    setEditingTableId(table.id)
    setForm({ name: table.name, error: "" })
    setIsDrawerOpen(true)
  }

  function closeDrawer() {
    setIsDrawerOpen(false)
    setEditingTableId(null)
    setForm({ name: "", error: "" })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = form.name.trim()

    if (!name) {
      setForm((currentForm) => ({ ...currentForm, error: "Nama meja wajib diisi." }))
      return
    }

    if (tables.some((table) => table.name.toLocaleLowerCase("id-ID") === name.toLocaleLowerCase("id-ID") && table.id !== editingTableId)) {
      setForm((currentForm) => ({ ...currentForm, error: "Nama meja sudah digunakan." }))
      return
    }

    setTables((currentTables) => {
      if (editingTableId !== null) {
        return currentTables.map((table) => (table.id === editingTableId ? { ...table, name } : table))
      }

      const id = Math.max(0, ...currentTables.map((table) => table.id)) + 1
      return [...currentTables, { id, name }]
    })
    closeDrawer()
  }

  function deleteTable(table: AdminTable) {
    if (hasActiveOrders(table.id)) return
    if (!window.confirm(`Hapus ${table.name}?`)) return
    setTables((currentTables) => currentTables.filter((item) => item.id !== table.id))
  }

  function hasActiveOrders(tableId: number) {
    return initialKitchenOrders.some((order) => order.tableId === tableId && activeStatuses.includes(order.status))
  }

  function getTableOrders(tableId: number) {
    return initialKitchenOrders.filter((order) => order.tableId === tableId)
  }

  return (
    <div className="mx-auto max-w-[1440px] space-y-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-primary">Pengaturan restoran</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">Meja</h1>
          <p className="mt-1 text-sm text-muted-foreground">Kelola nama meja dan pantau pesanan berjalan dari kitchen.</p>
        </div>
        <Button onClick={openCreateDrawer}>
          <Plus />
          Tambah meja
        </Button>
      </section>

      <section className="grid gap-3 sm:grid-cols-2">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Total meja</p>
            <p className="mt-1 text-2xl font-bold tabular-nums">{tables.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Meja dengan pesanan aktif</p>
            <p className="mt-1 text-2xl font-bold tabular-nums">{activeTableCount}</p>
          </CardContent>
        </Card>
      </section>

      <div className="relative max-w-md">
        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari nama meja..." aria-label="Cari nama meja" className="h-10 pl-9" />
      </div>

      {filteredTables.length > 0 ? (
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredTables.map((table) => {
            const orders = getTableOrders(table.id)
            const activeOrders = orders.filter((order) => activeStatuses.includes(order.status))
            const isActive = activeOrders.length > 0
            const status = activeOrders[0]?.status ?? orders[0]?.status

            return (
              <Card key={table.id}>
                <CardContent className="flex items-start justify-between gap-4 p-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Users className="size-5" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="font-semibold">{table.name}</h2>
                      <p className="text-xs text-muted-foreground">ID #{table.id}</p>
                      <p className="text-sm text-muted-foreground">{activeOrders.length > 0 ? `${activeOrders.length} pesanan berjalan` : "Tidak ada pesanan berjalan"}</p>
                      {status && <span className="mt-1 inline-flex rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">{statusLabels[status]}</span>}
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    {isActive ? (
                      <Tooltip>
                        <TooltipTrigger render={<span className="flex gap-2" tabIndex={0} />}>
                          <Button type="button" variant="outline" size="icon-sm" aria-label={`Edit ${table.name}`} disabled>
                            <Pencil />
                          </Button>
                          <Button type="button" variant="destructive" size="icon-sm" aria-label={`Hapus ${table.name}`} disabled>
                            <Trash2 />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent className="max-w-56 text-center">Meja sedang aktif memesan, tidak bisa diubah atau dihapus.</TooltipContent>
                      </Tooltip>
                    ) : (
                      <>
                        <Button type="button" variant="outline" size="icon-sm" aria-label={`Edit ${table.name}`} onClick={() => openEditDrawer(table)}>
                          <Pencil />
                        </Button>
                        <Button type="button" variant="destructive" size="icon-sm" aria-label={`Hapus ${table.name}`} onClick={() => deleteTable(table)}>
                          <Trash2 />
                        </Button>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </section>
      ) : (
        <div className="rounded-xl border border-dashed py-16 text-center">
          <p className="font-medium">Meja tidak ditemukan</p>
          <p className="mt-1 text-sm text-muted-foreground">Coba nomor lain atau tambahkan meja baru.</p>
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
                <DrawerTitle className="text-lg">{editingTableId === null ? "Tambah meja" : "Edit meja"}</DrawerTitle>
                <DrawerDescription className="mt-1">ID dibuat otomatis; nama meja tampil untuk pengguna. Data sementara untuk prototype.</DrawerDescription>
              </div>
              <Button className="absolute top-3 right-4" variant="ghost" size="icon" aria-label="Tutup drawer" onClick={closeDrawer}>
                <X />
              </Button>
            </DrawerHeader>
            <form className="flex min-h-0 flex-1 flex-col" onSubmit={handleSubmit}>
              <div className="grid flex-1 content-start gap-2 overflow-y-auto p-5">
                <label htmlFor="table-name" className="text-sm font-medium">
                  Nama meja
                </label>
                <Input
                  id="table-name"
                  required
                  autoFocus
                  value={form.name}
                  aria-invalid={Boolean(form.error)}
                  onChange={(event) => setForm({ name: event.target.value, error: "" })}
                  placeholder="Contoh: Teras"
                />
                {form.error && (
                  <p role="alert" className="text-sm text-destructive">
                    {form.error}
                  </p>
                )}
              </div>
              <div className="flex justify-end gap-2 border-t p-5">
                <Button type="button" variant="outline" onClick={closeDrawer}>
                  Batal
                </Button>
                <Button type="submit">{editingTableId === null ? "Simpan meja" : "Simpan perubahan"}</Button>
              </div>
            </form>
          </div>
        </DrawerContent>
      </Drawer>
    </div>
  )
}
