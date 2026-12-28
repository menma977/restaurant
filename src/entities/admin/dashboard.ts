import { menuProducts } from "@/entities/customers/products"
import { initialKitchenOrders, kitchenTables, type KitchenOrderStatus } from "@/entities/kitchen/orders"

export type DashboardPeriod = "month" | "year"

export interface DashboardOrderLine {
  productId: number
  quantity: number
  waitMinutes: number
  addOnTotal: number
}

export interface DashboardOrder {
  id: string
  date: Date
  tableId: number
  lines: DashboardOrderLine[]
}

export interface DashboardMetrics {
  orders: DashboardOrder[]
  totalRevenue: number
  averageWaitMinutes: number
  purchaseTrend: { label: string; orders: number }[]
  popularProducts: { name: string; orders: number }[]
  longestWaitProducts: { name: string; minutes: number }[]
  activeTables: {
    tableId: number
    orderCount: number
    status: KitchenOrderStatus
  }[]
  busiestTables: { tableId: number; orders: number }[]
}

const productsById = new Map(menuProducts.map((product) => [product.id, product]))
const dateFormatter = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short" })
const monthFormatter = new Intl.DateTimeFormat("id-ID", { month: "short" })

function createDemoOrders(today: Date): DashboardOrder[] {
  const orders: DashboardOrder[] = []

  for (let daysAgo = 364; daysAgo >= 0; daysAgo -= 1) {
    const date = new Date(today)
    date.setHours(12, 0, 0, 0)
    date.setDate(date.getDate() - daysAgo)

    const dailyOrderCount = 4 + ((daysAgo * 7 + 3) % 8)

    for (let orderIndex = 0; orderIndex < dailyOrderCount; orderIndex += 1) {
      const productIndex = (daysAgo * 3 + orderIndex * 5) % menuProducts.length
      const primaryProduct = menuProducts[productIndex]
      const quantity = 1 + Number((daysAgo + orderIndex) % 4 === 0)
      const primaryLine: DashboardOrderLine = {
        productId: primaryProduct.id,
        quantity,
        waitMinutes: 12 + ((daysAgo * 7 + orderIndex * 11) % 38),
        addOnTotal: ((daysAgo + orderIndex) % 4) * 1000,
      }
      const lines = [primaryLine]

      if ((daysAgo + orderIndex) % 3 === 0) {
        const secondProduct = menuProducts[(productIndex + 7) % menuProducts.length]
        lines.push({
          productId: secondProduct.id,
          quantity: 1,
          waitMinutes: 12 + ((daysAgo * 5 + orderIndex * 13 + 9) % 38),
          addOnTotal: ((daysAgo + orderIndex + 1) % 3) * 1000,
        })
      }

      orders.push({
        id: `DEMO-${daysAgo}-${orderIndex}`,
        date,
        tableId: ((daysAgo + orderIndex) % kitchenTables.length) + 1,
        lines,
      })
    }
  }

  return orders
}

function getActiveTables() {
  const activeOrders = initialKitchenOrders.filter((order) => order.status !== "delivered")

  return kitchenTables.flatMap((tableId) => {
    const tableOrders = activeOrders.filter((order) => order.tableId === tableId)
    if (tableOrders.length === 0) return []

    const status: KitchenOrderStatus = tableOrders.some((order) => order.status === "preparing")
      ? "preparing"
      : tableOrders.some((order) => order.status === "queued")
        ? "queued"
        : "ready"

    return [{ tableId, orderCount: tableOrders.length, status }]
  })
}

export function getDashboardMetrics(period: DashboardPeriod, now = new Date()): DashboardMetrics {
  const today = new Date(now)
  today.setHours(23, 59, 59, 999)

  const rangeStart = period === "month" ? new Date(today.getFullYear(), today.getMonth(), today.getDate() - 29) : new Date(today.getFullYear(), today.getMonth() - 11, 1)

  const orders = createDemoOrders(today).filter((order) => order.date >= rangeStart && order.date <= today)
  const productCounts = new Map<number, number>()
  const productWaits = new Map<number, { total: number; count: number }>()
  const tableCounts = new Map<number, number>()
  let totalRevenue = 0
  let totalWaitMinutes = 0
  let waitCount = 0

  for (const order of orders) {
    tableCounts.set(order.tableId, (tableCounts.get(order.tableId) ?? 0) + 1)

    for (const line of order.lines) {
      const product = productsById.get(line.productId)
      if (!product) continue

      productCounts.set(line.productId, (productCounts.get(line.productId) ?? 0) + line.quantity)
      const productWait = productWaits.get(line.productId) ?? { total: 0, count: 0 }
      productWait.total += line.waitMinutes
      productWait.count += 1
      productWaits.set(line.productId, productWait)
      totalWaitMinutes += line.waitMinutes
      waitCount += 1
      totalRevenue += product.price * line.quantity + line.addOnTotal
    }
  }

  const trendMonths = period === "year" ? Array.from({ length: 12 }, (_, index) => new Date(today.getFullYear(), today.getMonth() - 11 + index, 1)) : []

  const purchaseTrend =
    period === "month"
      ? Array.from({ length: 30 }, (_, index) => {
          const date = new Date(rangeStart)
          date.setDate(rangeStart.getDate() + index)
          const dayOrders = orders.filter(
            (order) => order.date.getFullYear() === date.getFullYear() && order.date.getMonth() === date.getMonth() && order.date.getDate() === date.getDate()
          )

          return { label: dateFormatter.format(date), orders: dayOrders.length }
        })
      : trendMonths.map((month) => ({
          label: monthFormatter.format(month),
          orders: orders.filter((order) => order.date.getFullYear() === month.getFullYear() && order.date.getMonth() === month.getMonth()).length,
        }))

  const popularProducts = [...productCounts.entries()]
    .map(([productId, count]) => ({ name: productsById.get(productId)?.name ?? "Produk", orders: count }))
    .sort((a, b) => b.orders - a.orders)
    .slice(0, 5)

  const longestWaitProducts = [...productWaits.entries()]
    .map(([productId, wait]) => ({
      name: productsById.get(productId)?.name ?? "Produk",
      minutes: Math.round(wait.total / wait.count),
    }))
    .sort((a, b) => b.minutes - a.minutes)
    .slice(0, 5)

  const busiestTables = [...tableCounts.entries()]
    .map(([tableId, count]) => ({ tableId, orders: count }))
    .sort((a, b) => b.orders - a.orders)
    .slice(0, 5)

  return {
    orders,
    totalRevenue,
    averageWaitMinutes: waitCount > 0 ? Math.round(totalWaitMinutes / waitCount) : 0,
    purchaseTrend,
    popularProducts,
    longestWaitProducts,
    activeTables: getActiveTables(),
    busiestTables,
  }
}
