import { Navigate, useSearchParams } from "react-router"

import { menuCategores } from "@/entities/customers/categories"
import { menuProducts } from "@/entities/customers/products"
import { ProductCard } from "@/components/customers/product-card"

export function MenuPage() {
  const [searchParams] = useSearchParams()

  const categoryId = Number(searchParams.get("category") ?? 1)

  const selectedCategory = menuCategores.find((category) => category.id === categoryId && category.id !== 1)

  const filteredProducts = menuProducts.filter((product) => product.categoryId === categoryId)

  if (!selectedCategory) {
    return <Navigate to="/customer" replace />
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{selectedCategory.label}</h1>

        <p className="text-muted-foreground">Explore our {selectedCategory.label.toLowerCase()} menu.</p>
      </div>

      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <p className="py-12 text-center text-muted-foreground">No products available in this category.</p>
      )}
    </div>
  )
}
