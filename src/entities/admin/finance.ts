import { getTaxAmount } from "@/entities/customers/cart"
import { menuAddOns } from "@/entities/customers/add-ons"
import { menuProducts } from "@/entities/customers/products"
import type { DashboardPeriod } from "@/entities/admin/dashboard"

export interface FinanceOrderLine {
  productId: number
  quantity: number
  addOns: { addOnId: number; quantity: number }[]
}

export interface FinanceTransaction {
  id: string
  date: Date
  items: FinanceOrderLine[]
}

export interface DetailedFinanceTransaction extends FinanceTransaction {
  menuRevenue: number
  addOnRevenue: number
  subtotal: number
  tax: number
  total: number
}

export interface FinanceReport {
  transactions: DetailedFinanceTransaction[]
  recentTransactions: DetailedFinanceTransaction[]
  menuRevenue: number
  addOnRevenue: number
  grossRevenue: number
  taxCollected: number
  totalBilled: number
  averageTransaction: number
  trend: { label: string; menuRevenue: number; addOnRevenue: number }[]
  topAddOns: { name: string; quantity: number; revenue: number }[]
}

const productsById = new Map(menuProducts.map((product) => [product.id, product]))
const addOnsById = new Map(menuAddOns.map((addOn) => [addOn.id, addOn]))
const dayFormatter = new Intl.DateTimeFormat("id-ID", { day: "numeric" })
const monthFormatter = new Intl.DateTimeFormat("id-ID", { month: "short" })

function createDemoTransactions(referenceDate: Date): FinanceTransaction[] {
  const transactions: FinanceTransaction[] = []

  for (let daysAgo = 399; daysAgo >= 0; daysAgo -= 1) {
    const day = new Date(referenceDate)
    day.setHours(12, 0, 0, 0)
    day.setDate(day.getDate() - daysAgo)
    const transactionCount = 3 + ((daysAgo * 7 + 2) % 8)

    for (let orderIndex = 0; orderIndex < transactionCount; orderIndex += 1) {
      const lineCount = 1 + Number((daysAgo + orderIndex) % 3 === 0)
      const items: FinanceOrderLine[] = []

      for (let lineIndex = 0; lineIndex < lineCount; lineIndex += 1) {
        const productIndex = (daysAgo * 3 + orderIndex * 5 + lineIndex * 7) % menuProducts.length
        const product = menuProducts[productIndex]
        const quantity = 1 + Number((daysAgo + orderIndex + lineIndex) % 5 === 0)
        const addOnIds = product.addOnIds
        const selectedAddOn = addOnIds.length > 0 && (daysAgo + orderIndex + lineIndex) % 3 !== 0 ? addOnIds[(daysAgo + orderIndex + lineIndex) % addOnIds.length] : null

        items.push({
          productId: product.id,
          quantity,
          addOns: selectedAddOn === null ? [] : [{ addOnId: selectedAddOn, quantity: 1 + Number(orderIndex % 4 === 0) }],
        })
      }

      const date = new Date(day)
      date.setHours(10 + (orderIndex % 12), (orderIndex * 7) % 60, 0, 0)
      transactions.push({
        id: `FIN-${daysAgo}-${orderIndex + 1}`,
        date,
        items,
      })
    }
  }

  return transactions
}

function getDateKey(date: Date, period: DashboardPeriod) {
  if (period === "month") {
    return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
  }

  return `${date.getFullYear()}-${date.getMonth()}`
}

export function getFinanceReport(period: DashboardPeriod, now = new Date()): FinanceReport {
  const periodEnd = new Date(now)
  periodEnd.setHours(23, 59, 59, 999)
  const periodStart = period === "month" ? new Date(now.getFullYear(), now.getMonth(), 1) : new Date(now.getFullYear(), 0, 1)
  const transactions = createDemoTransactions(now)
    .filter((transaction) => transaction.date >= periodStart && transaction.date <= periodEnd)
    .map((transaction): DetailedFinanceTransaction => {
      let menuRevenue = 0
      let addOnRevenue = 0

      for (const item of transaction.items) {
        const product = productsById.get(item.productId)
        if (product) menuRevenue += product.price * item.quantity

        for (const addOnLine of item.addOns) {
          const addOn = addOnsById.get(addOnLine.addOnId)
          if (addOn) addOnRevenue += addOn.price * addOnLine.quantity
        }
      }

      const subtotal = menuRevenue + addOnRevenue
      const tax = getTaxAmount(subtotal)

      return { ...transaction, menuRevenue, addOnRevenue, subtotal, tax, total: subtotal + tax }
    })

  const addOnSales = new Map<number, { quantity: number; revenue: number }>()
  const trendByDate = new Map<string, { menuRevenue: number; addOnRevenue: number }>()
  let menuRevenue = 0
  let addOnRevenue = 0
  let taxCollected = 0
  let totalBilled = 0

  for (const transaction of transactions) {
    menuRevenue += transaction.menuRevenue
    addOnRevenue += transaction.addOnRevenue
    taxCollected += transaction.tax
    totalBilled += transaction.total

    const dateKey = getDateKey(transaction.date, period)
    const dailyRevenue = trendByDate.get(dateKey) ?? { menuRevenue: 0, addOnRevenue: 0 }
    dailyRevenue.menuRevenue += transaction.menuRevenue
    dailyRevenue.addOnRevenue += transaction.addOnRevenue
    trendByDate.set(dateKey, dailyRevenue)

    for (const item of transaction.items) {
      for (const addOnLine of item.addOns) {
        const addOn = addOnSales.get(addOnLine.addOnId) ?? { quantity: 0, revenue: 0 }
        addOn.quantity += addOnLine.quantity
        addOn.revenue += (addOnsById.get(addOnLine.addOnId)?.price ?? 0) * addOnLine.quantity
        addOnSales.set(addOnLine.addOnId, addOn)
      }
    }
  }

  const trend =
    period === "month"
      ? Array.from({ length: now.getDate() }, (_, index) => {
          const date = new Date(now.getFullYear(), now.getMonth(), index + 1)
          const dailyRevenue = trendByDate.get(getDateKey(date, period))
          return {
            label: dayFormatter.format(date),
            menuRevenue: dailyRevenue?.menuRevenue ?? 0,
            addOnRevenue: dailyRevenue?.addOnRevenue ?? 0,
          }
        })
      : Array.from({ length: now.getMonth() + 1 }, (_, index) => {
          const date = new Date(now.getFullYear(), index, 1)
          const monthlyRevenue = trendByDate.get(getDateKey(date, period))
          return {
            label: monthFormatter.format(date),
            menuRevenue: monthlyRevenue?.menuRevenue ?? 0,
            addOnRevenue: monthlyRevenue?.addOnRevenue ?? 0,
          }
        })

  const topAddOns = [...addOnSales.entries()]
    .map(([id, sales]) => ({ name: addOnsById.get(id)?.name ?? "Add-on", ...sales }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5)

  return {
    transactions,
    recentTransactions: [...transactions].sort((a, b) => b.date.getTime() - a.date.getTime()).slice(0, 8),
    menuRevenue,
    addOnRevenue,
    grossRevenue: menuRevenue + addOnRevenue,
    taxCollected,
    totalBilled,
    averageTransaction: transactions.length > 0 ? Math.round(totalBilled / transactions.length) : 0,
    trend,
    topAddOns,
  }
}
