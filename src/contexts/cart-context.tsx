import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react"
import type { MenuProduct } from "@/entities/customers/products"
import type { CartItem, CartLineAddOn } from "@/entities/customers/cart"
import type { MenuAddOn } from "@/entities/customers/add-ons"

interface CartContextValue {
  items: CartItem[]
  itemCount: number
  addItem: (product: MenuProduct, addOns: CartLineAddOn[]) => void
  updateAddOnQuantity: (itemId: string, addOnId: number, quantity: number) => void
  removeItem: (itemId: string) => void
}

const CartContext = createContext<CartContextValue | null>(null)

interface CartProviderProps {
  children: ReactNode
}

export function CartProvider({ children }: CartProviderProps) {
  const [items, setItems] = useState<CartItem[]>([])
  const nextItemId = useRef(1)

  const addItem = useCallback((product: MenuProduct, addOns: CartLineAddOn[]) => {
    setItems((currentItems) => [
      ...currentItems,
      { id: String(nextItemId.current++), product, addOns },
    ])
  }, [])

  const removeItem = useCallback((itemId: string) => {
    setItems((currentItems) => currentItems.filter((item) => item.id !== itemId))
  }, [])

  const updateAddOnQuantity = useCallback((itemId: string, addOnId: number, quantity: number) => {
    setItems((currentItems) =>
      currentItems.map((item) =>
        item.id === itemId
          ? {
              ...item,
              addOns: item.addOns.map((addOn) =>
                addOn.id === addOnId ? { ...addOn, quantity: Math.max(quantity, 0) } : addOn
              ),
            }
          : item
      )
    )
  }, [])

  const itemCount = items.length
  const value = useMemo(() => ({ items, itemCount, addItem, updateAddOnQuantity, removeItem }), [items, itemCount, addItem, updateAddOnQuantity, removeItem])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)

  if (!context) {
    throw new Error("useCart must be used within a CartProvider.")
  }

  return context
}

export function toCartAddOns(addOns: MenuAddOn[], quantities: Record<number, number>) {
  return addOns.map((addOn) => ({ ...addOn, quantity: quantities[addOn.id] ?? 0 }))
}
