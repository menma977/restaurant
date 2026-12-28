export type KitchenOrderStatus = "queued" | "preparing" | "ready" | "delivered"

export interface KitchenOrderLine {
  productId: number
  quantity: number
}

export interface KitchenOrder {
  id: string
  tableId: number
  receivedAt: string
  statusUpdatedAt: string
  processingStartedAt?: string
  processingDurationMs?: number
  status: KitchenOrderStatus
  items: KitchenOrderLine[]
}

export const kitchenTables = Array.from({ length: 8 }, (_, index) => index + 1)

function minutesAgo(minutes: number) {
  return new Date(Date.now() - minutes * 60_000).toISOString()
}

export const initialKitchenOrders: KitchenOrder[] = [
  {
    id: "K-001",
    tableId: 1,
    receivedAt: minutesAgo(26),
    statusUpdatedAt: minutesAgo(0),
    processingStartedAt: minutesAgo(0),
    status: "preparing",
    items: [
      { productId: 1, quantity: 1 },
      { productId: 2, quantity: 1 },
      { productId: 7, quantity: 1 },
    ],
  },
  {
    id: "K-002",
    tableId: 2,
    receivedAt: minutesAgo(18),
    statusUpdatedAt: minutesAgo(18),
    status: "queued",
    items: [
      { productId: 8, quantity: 1 },
      { productId: 16, quantity: 1 },
    ],
  },
  {
    id: "K-003",
    tableId: 3,
    receivedAt: minutesAgo(34),
    statusUpdatedAt: minutesAgo(20),
    processingDurationMs: 12 * 60_000,
    status: "ready",
    items: [
      { productId: 25, quantity: 1 },
      { productId: 14, quantity: 2 },
    ],
  },
  {
    id: "K-004",
    tableId: 4,
    receivedAt: minutesAgo(40),
    statusUpdatedAt: minutesAgo(30),
    processingDurationMs: 15 * 60_000,
    status: "delivered",
    items: [
      { productId: 9, quantity: 1 },
      { productId: 10, quantity: 1 },
    ],
  },
]
