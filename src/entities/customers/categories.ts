export const menuCategores = [
  { id: 1, label: "Home", image: "/home-icon.png" },
  { id: 2, label: "Makanan Berkuah", image: "/products/soto-jepara.png" },
  { id: 3, label: "Lauk & Camilan", image: "/products/sate-ayam.png" },
  { id: 4, label: "Nasi & Mi", image: "/products/nasi-goreng-jawa.png" },
  { id: 5, label: "Aneka Ulekan", image: "/products/gado-gado.png" },
  { id: 6, label: "Minuman", image: "/products/es-lemon-tea.png" },
] as const

export type MenuCategoryId = (typeof menuCategores)[number]["id"]
