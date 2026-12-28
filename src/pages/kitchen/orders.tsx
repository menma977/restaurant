import { useEffect, useState } from "react"
import { Check, ChefHat, Clock3, CookingPot, PackageCheck, Truck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { menuProducts } from "@/entities/customers/products"
import { initialKitchenOrders, kitchenTables, type KitchenOrder, type KitchenOrderStatus } from "@/entities/kitchen/orders"

const actionLabels: Partial<Record<KitchenOrderStatus, string>> = {
  queued: "Mulai proses",
  preparing: "Tandai siap diantar",
  ready: "Tandai sudah diantar",
}

const statusLabels: Record<KitchenOrderStatus, string> = {
  queued: "Menunggu",
  preparing: "Sedang diproses",
  ready: "Siap diantar",
  delivered: "Sudah diantar",
}

const statusClasses: Record<KitchenOrderStatus, string> = {
  queued: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
  preparing: "bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-200",
  ready: "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200",
  delivered: "bg-muted text-muted-foreground",
}

const productById = new Map(menuProducts.map((product) => [product.id, product]))

export function KitchenOrdersPage() {
  const [orders, setOrders] = useState(initialKitchenOrders)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const intervalId = window.setInterval(() => setNow(Date.now()), 60_000)
    return () => window.clearInterval(intervalId)
  }, [])

  const cookingOrders = orders
    .filter((order) => order.status === "queued" || order.status === "preparing")
    .sort((a, b) => Date.parse(a.receivedAt) - Date.parse(b.receivedAt))
  const queuedOrders = cookingOrders.filter((order) => order.status === "queued")
  const activeCookOrder = getActiveCookOrder(orders)
  const orderedCookQueue = activeCookOrder
    ? [activeCookOrder, ...cookingOrders.filter((order) => order.id !== activeCookOrder.id)]
    : []
  const fifoPosition = new Map(orderedCookQueue.map((order, index) => [order.id, index + 1]))
  const newOrderCount = orders.filter((order) => order.status === "queued").length
  const preparingCount = orders.filter((order) => order.status === "preparing").length
  const readyCount = orders.filter((order) => order.status === "ready").length
  const deliveredCount = orders.filter((order) => order.status === "delivered").length

  const tableCards = kitchenTables
    .map((tableId) => {
      const tableOrders = orders.filter((order) => order.tableId === tableId)
      const tableCookingOrders = tableOrders.filter((order) => order.status === "queued" || order.status === "preparing")
      const tableReadyOrders = tableOrders.filter((order) => order.status === "ready")
      const deliveredAt = tableOrders
        .filter((order) => order.status === "delivered")
        .map((order) => Date.parse(order.statusUpdatedAt))
      const sortGroup = tableOrders.some((order) => order.id === activeCookOrder?.id)
        ? 0
        : tableCookingOrders.length > 0
          ? 1
          : tableReadyOrders.length > 0
            ? 2
            : deliveredAt.length > 0
              ? 3
              : 4
      const tableOrderTimes = tableCookingOrders.length > 0
        ? tableCookingOrders.map((order) => Date.parse(order.receivedAt))
        : tableReadyOrders.length > 0
          ? tableReadyOrders.map((order) => Date.parse(order.receivedAt))
          : deliveredAt

      return {
        tableId,
        orders: tableOrders,
        sortGroup,
        sortTime: tableOrderTimes.length > 0 ? Math.min(...tableOrderTimes) : Infinity,
      }
    })
    .sort((a, b) => a.sortGroup - b.sortGroup || a.sortTime - b.sortTime || a.tableId - b.tableId)

  function advanceOrder(orderId: string) {
    setOrders((currentOrders) => {
      const activeOrder = getActiveCookOrder(currentOrders)
      const nowIso = new Date().toISOString()

      return currentOrders.map((order) => {
        if (order.id !== orderId) return order

        if (order.status === "ready") {
          return { ...order, status: "delivered", statusUpdatedAt: nowIso }
        }

        if (order.id !== activeOrder?.id) return order

        if (order.status === "queued") {
          return { ...order, status: "preparing", statusUpdatedAt: nowIso, processingStartedAt: nowIso }
        }

        if (order.status === "preparing") {
          const processingStartedAt = order.processingStartedAt ?? order.statusUpdatedAt
          const processingDurationMs = Math.max(0, Date.parse(nowIso) - Date.parse(processingStartedAt))
          return { ...order, status: "ready", statusUpdatedAt: nowIso, processingStartedAt, processingDurationMs }
        }

        return order
      })
    })
  }

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <KitchenStat label="Pesanan baru" value={newOrderCount} icon={<Clock3 />} className="border-amber-300" />
        <KitchenStat label="Sedang diproses" value={preparingCount} icon={<CookingPot />} className="border-blue-300" />
        <KitchenStat label="Siap diantar" value={readyCount} icon={<PackageCheck />} className="border-emerald-300" />
        <KitchenStat label="Sudah diantar" value={deliveredCount} icon={<Truck />} className="border-border" />
      </section>

      {queuedOrders.length > 0 && (
        <div className="flex items-center gap-3 rounded-lg border border-amber-300 bg-amber-50 p-4 text-amber-950 dark:bg-amber-950/40 dark:text-amber-100">
          <Clock3 className="size-6 shrink-0" />
          <p className="font-medium">
            Paling lama dalam antrean: Meja {queuedOrders[0].tableId}, {formatElapsed(now, queuedOrders[0].receivedAt)}
          </p>
        </div>
      )}

      {activeCookOrder ? (
        <Card className="border-2 border-primary shadow-md">
          <CardContent className="space-y-5 p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-sm font-bold uppercase tracking-wide text-primary">Tugas aktif · FIFO #1</p>
                <h2 className="mt-1 text-2xl font-bold">Meja {activeCookOrder.tableId}</h2>
                <p className="text-muted-foreground">Pesanan {activeCookOrder.id}</p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 rounded-lg bg-muted px-4 py-2">
                  <Clock3 className="size-5 text-primary" />
                  <div>
                    <p className="text-xs text-muted-foreground">
                      {activeCookOrder.status === "preparing" ? "Waktu diproses" : "Waktu menunggu"}
                    </p>
                    <p className="text-lg font-bold tabular-nums">
                      {formatElapsed(
                        now,
                        activeCookOrder.status === "preparing"
                          ? activeCookOrder.processingStartedAt ?? activeCookOrder.statusUpdatedAt
                          : activeCookOrder.receivedAt
                      )}
                    </p>
                  </div>
                </div>
                <span className={`rounded-full px-3 py-1 text-sm font-semibold ${statusClasses[activeCookOrder.status]}`}>
                  {statusLabels[activeCookOrder.status]}
                </span>
              </div>
            </div>

            <OrderItems order={activeCookOrder} />

            <Button className="h-14 w-full text-lg" onClick={() => advanceOrder(activeCookOrder.id)}>
              {activeCookOrder.status === "queued" ? <CookingPot /> : <PackageCheck />}
              {actionLabels[activeCookOrder.status]}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="flex min-h-32 items-center justify-center gap-3 p-5 text-muted-foreground">
            <Check className="size-6" />
            Tidak ada pesanan yang perlu diproses
          </CardContent>
        </Card>
      )}

      <section className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold">Meja & pesanan</h2>
          <p className="text-muted-foreground">Overview semua meja. Pesanan antrean lain menunggu giliran FIFO.</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
          {tableCards.map(({ tableId, orders: tableOrders }) => {
            const sortedTableOrders = [...tableOrders].sort((a, b) => {
              const priority = (order: KitchenOrder) => {
                if (order.id === activeCookOrder?.id) return 0
                if (order.status === "queued" || order.status === "preparing") return 1
                if (order.status === "ready") return 2
                return 3
              }
              return priority(a) - priority(b) || Date.parse(a.receivedAt) - Date.parse(b.receivedAt)
            })

            return (
              <Card key={tableId} className={`h-full ${tableOrders.some((order) => order.id === activeCookOrder?.id) ? "border-2 border-primary" : ""}`}>
                <CardContent className="space-y-4 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h3 className="text-xl font-bold">Meja {tableId}</h3>
                      <p className="text-sm text-muted-foreground">
                        {tableOrders.length === 0 ? "Belum ada pesanan" : `${tableOrders.length} pesanan`}
                      </p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-sm font-semibold ${getTableStatusClass(tableOrders)}`}>
                      {getTableStatusLabel(tableOrders)}
                    </span>
                  </div>

                  {tableOrders.length === 0 ? (
                    <div className="flex min-h-32 flex-col items-center justify-center gap-2 rounded-lg border border-dashed text-muted-foreground">
                      <ChefHat className="size-8" />
                      <p>Meja kosong</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {sortedTableOrders.map((order) => {
                        const position = fifoPosition.get(order.id)
                        const isActiveTask = order.id === activeCookOrder?.id

                        return (
                          <div key={order.id} className="space-y-3 rounded-lg border p-3">
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <p className="font-semibold">Pesanan {order.id}</p>
                                <p className="text-sm text-muted-foreground">
                                  {getOrderElapsedLabel(order, now)}
                                </p>
                              </div>
                              <div className="flex flex-col items-end gap-1">
                                {position && <span className="text-xs font-semibold text-muted-foreground">FIFO #{position}</span>}
                                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusClasses[order.status]}`}>
                                  {statusLabels[order.status]}
                                </span>
                              </div>
                            </div>

                            <OrderItems order={order} compact />

                            {order.status === "queued" || order.status === "preparing" ? (
                              <p className="rounded-md bg-muted p-3 text-center text-sm font-semibold text-muted-foreground">
                                {isActiveTask ? "Tugas aktif di kartu utama" : `Menunggu giliran FIFO #${position}`}
                              </p>
                            ) : order.status === "ready" ? (
                              <Button className="h-12 w-full" onClick={() => advanceOrder(order.id)}>
                                <Truck />
                                Tandai sudah diantar
                              </Button>
                            ) : (
                              <div className="flex h-12 items-center justify-center gap-2 rounded-md bg-muted text-sm font-semibold text-muted-foreground">
                                <Check />
                                Pesanan selesai
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      </section>
    </div>
  )
}

function getActiveCookOrder(orders: KitchenOrder[]) {
  const cookingOrders = orders
    .filter((order) => order.status === "queued" || order.status === "preparing")
    .sort((a, b) => Date.parse(a.receivedAt) - Date.parse(b.receivedAt))

  return cookingOrders.find((order) => order.status === "preparing") ?? cookingOrders[0]
}

interface OrderItemsProps {
  order: KitchenOrder
  compact?: boolean
}

function OrderItems({ order, compact = false }: OrderItemsProps) {
  return (
    <ul className={compact ? "space-y-2" : "grid gap-2 sm:grid-cols-2"}>
      {order.items.map((item, index) => (
        <li
          key={`${order.id}-${item.productId}-${index}`}
          className={`flex items-center justify-between gap-3 rounded-md bg-muted/60 px-3 ${compact ? "py-2 text-sm" : "py-3"}`}
        >
          <span className="font-medium">{productById.get(item.productId)?.name ?? "Produk tidak ditemukan"}</span>
          <span className="shrink-0 rounded-md bg-background px-2 py-1 text-sm font-bold">×{item.quantity}</span>
        </li>
      ))}
    </ul>
  )
}

interface KitchenStatProps {
  label: string
  value: number
  icon: React.ReactNode
  className: string
}

function KitchenStat({ label, value, icon, className }: KitchenStatProps) {
  return (
    <Card className={`border-l-4 ${className}`}>
      <CardContent className="flex items-center justify-between gap-3 p-4">
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="text-3xl font-bold tabular-nums">{value}</p>
        </div>
        <span className="text-muted-foreground [&_svg]:size-7">{icon}</span>
      </CardContent>
    </Card>
  )
}

function formatElapsed(now: number, timestamp: string) {
  const minutes = Math.max(0, Math.floor((now - Date.parse(timestamp)) / 60_000))

  if (minutes < 1) return "0 menit"

  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60
  return hours > 0 ? `${hours}j ${remainingMinutes}m` : `${minutes} menit`
}

function getOrderElapsedLabel(order: KitchenOrder, now: number) {
  if (order.status === "queued") return `Menunggu ${formatElapsed(now, order.receivedAt)}`
  if (order.status === "preparing") {
    return `Diproses selama ${formatElapsed(now, order.processingStartedAt ?? order.statusUpdatedAt)}`
  }
  if (order.status === "ready") {
    return `Proses ${formatDuration(order.processingDurationMs ?? 0)} · siap ${formatElapsed(now, order.statusUpdatedAt)} lalu`
  }
  return `Proses ${formatDuration(order.processingDurationMs ?? 0)} · diantar ${formatElapsed(now, order.statusUpdatedAt)} lalu`
}

function formatDuration(durationMs: number) {
  const minutes = Math.max(0, Math.floor(durationMs / 60_000))
  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60
  return hours > 0 ? `${hours}j ${remainingMinutes}m` : `${minutes} menit`
}

function getTableStatusLabel(orders: KitchenOrder[]) {
  if (orders.length === 0) return "Kosong"
  if (orders.some((order) => order.status === "queued")) return "Menunggu"
  if (orders.some((order) => order.status === "preparing")) return "Diproses"
  if (orders.some((order) => order.status === "ready")) return "Siap"
  return "Diantar"
}

function getTableStatusClass(orders: KitchenOrder[]) {
  if (orders.length === 0) return "bg-muted text-muted-foreground"
  if (orders.some((order) => order.status === "queued")) return "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200"
  if (orders.some((order) => order.status === "preparing")) return "bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-200"
  if (orders.some((order) => order.status === "ready")) return "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200"
  return "bg-muted text-muted-foreground"
}
