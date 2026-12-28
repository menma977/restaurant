import type { MenuProduct } from "@/entities/customers/products"
import type { MenuAddOn } from "@/entities/customers/add-ons"

export interface CartLineAddOn extends MenuAddOn {
  quantity: number
}

export interface CartItem {
  id: string
  product: MenuProduct
  addOns: CartLineAddOn[]
}

export const TAX_RATE = 0.11

export function getCartItemSubtotal(item: CartItem) {
  const productSubtotal = item.product.price
  const addOnsSubtotal = item.addOns.reduce((total, addOn) => total + addOn.price * addOn.quantity, 0)
  return productSubtotal + addOnsSubtotal
}

export function getTaxAmount(subtotal: number) {
  return Math.round(subtotal * TAX_RATE)
}

export function formatCurrency(amount: number) {
  return amount.toLocaleString("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  })
}
