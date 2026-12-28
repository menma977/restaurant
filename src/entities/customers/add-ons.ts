export interface MenuAddOn {
  id: number
  name: string
  price: number
}

export const menuAddOns: MenuAddOn[] = [
  { id: 1, name: "Nasi", price: 5000 },
  { id: 2, name: "Lontong", price: 4000 },
  { id: 3, name: "Kerupuk", price: 2000 },
  { id: 4, name: "Sambal", price: 1000 },
  { id: 5, name: "Tempe", price: 3000 },
  { id: 6, name: "Tahu", price: 3000 },
  { id: 7, name: "Telur", price: 5000 },
  { id: 8, name: "Extra espresso", price: 5000 },
  { id: 9, name: "Extra sirup", price: 2000 },
]

export const addOnGroups = {
  soup: [1, 2, 3, 4],
  snack: [3, 4, 5, 6],
  riceMeal: [3, 4, 7],
  ulekan: [1, 2, 3, 4],
  drink: [9],
  coffee: [8, 9],
} as const

export function getProductAddOns(product: { addOnIds: readonly number[] }) {
  return menuAddOns.filter((addOn) => product.addOnIds.includes(addOn.id))
}
