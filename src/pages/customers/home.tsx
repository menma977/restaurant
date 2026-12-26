import { useEffect, useState } from "react"
import { useNavigate } from "react-router"
import useEmblaCarousel from "embla-carousel-react"

import { menuProducts } from "@/entities/customers/products"
import { ProductCard } from "@/components/customers/product-card"

import { BannerCard } from "@/components/customers/banner-item-card"
import { Card, CardContent } from "@/components/ui/card"

export function HomePage() {
  const navigate = useNavigate()
  const [carouselProducts] = useState(() =>
    getRandomProducts(
      menuProducts.filter((item) => item.isRecommended),
      7
    )
  )
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "start",
    loop: carouselProducts.length > 3,
  })

  const recommendedProducts = menuProducts.filter((product) => product.isRecommended)

  useEffect(() => {
    if (!emblaApi || carouselProducts.length <= 3) return

    const intervalId = window.setInterval(() => {
      emblaApi.scrollNext()
    }, 5000)

    return () => window.clearInterval(intervalId)
  }, [emblaApi, carouselProducts.length])

  return (
    <div className="space-y-3">
      <section className="space-y-5">
        <h1 className="text-4xl font-bold">Let's do lunch</h1>

        <div className="overflow-hidden" ref={emblaRef}>
          <div className="my-3 -ml-4 flex touch-pan-y">
            {carouselProducts.map((item) => (
              <div key={item.id} className="min-w-0 shrink-0 grow-0 basis-full pl-4 sm:basis-1/2 lg:basis-1/3">
                <BannerCard product={item} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="space-y-5">
        <h1 className="text-3xl font-bold">Discover our menu</h1>
        <div className="grid grid-cols-2 gap-4 px-4">
          <Card className="relative cursor-pointer shadow-2xl" onClick={() => navigate("/customer/menu?category=3")}>
            <div className="absolute inset-x-0 top-0 h-1.5 bg-primary" aria-hidden="true" />
            <CardContent className="relative flex min-h-28 items-center sm:min-h-32">
              <h2 className="relative z-10 max-w-[60%] text-base font-bold sm:text-lg lg:text-xl">Camilan</h2>
              <img
                src="/products/gorengan-campur.png"
                alt="Camilan"
                className="absolute top-1/2 -right-8 size-32 -translate-y-1/2 object-contain sm:-right-10 sm:size-40 lg:-right-12 lg:size-48"
              />
            </CardContent>
          </Card>
          <Card className="relative cursor-pointer shadow-2xl" onClick={() => navigate("/customer/menu?category=4")}>
            <div className="absolute inset-x-0 top-0 h-1.5 bg-primary" aria-hidden="true" />
            <CardContent className="relative flex min-h-28 items-center sm:min-h-32">
              <h2 className="relative z-10 max-w-[60%] text-base font-bold sm:text-lg lg:text-xl">Nasi & Mi</h2>
              <img
                src="/products/nasi-goreng-jawa.png"
                alt="Nasi dan mi"
                className="absolute top-1/2 -right-8 size-32 -translate-y-1/2 object-contain sm:-right-10 sm:size-40 lg:-right-12 lg:size-48"
              />
            </CardContent>
          </Card>
          <Card className="relative cursor-pointer shadow-2xl" onClick={() => navigate("/customer/menu?category=2")}>
            <div className="absolute inset-x-0 top-0 h-1.5 bg-primary" aria-hidden="true" />
            <CardContent className="relative flex min-h-28 items-center sm:min-h-32">
              <h2 className="relative z-10 max-w-[60%] text-base font-bold sm:text-lg lg:text-xl">Makanan Berkuah</h2>
              <img
                src="/products/soto-jepara.png"
                alt="Makanan berkuah"
                className="absolute top-1/2 -right-8 size-32 -translate-y-1/2 object-contain sm:-right-10 sm:size-40 lg:-right-12 lg:size-48"
              />
            </CardContent>
          </Card>
          <Card className="relative cursor-pointer shadow-2xl" onClick={() => navigate("/customer/menu?category=6")}>
            <div className="absolute inset-x-0 top-0 h-1.5 bg-primary" aria-hidden="true" />
            <CardContent className="relative flex min-h-28 items-center sm:min-h-32">
              <h2 className="relative z-10 max-w-[60%] text-base font-bold sm:text-lg lg:text-xl">Minuman</h2>
              <img
                src="/products/es-lemon-tea.png"
                alt="Minuman"
                className="absolute top-1/2 -right-8 size-32 -translate-y-1/2 object-contain sm:-right-10 sm:size-40 lg:-right-12 lg:size-48"
              />
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="mt-5 space-y-5">
        <div>
          <h2 className="text-2xl font-bold">Recommended for You</h2>
          <p className="text-muted-foreground">Our popular food selections.</p>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 md:grid-cols-2 xl:grid-cols-4">
          {recommendedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  )
}

function getRandomProducts(products: typeof menuProducts, maxItems: number) {
  const shuffled = [...products]

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1))
    const currentProduct = shuffled[index]
    shuffled[index] = shuffled[randomIndex]
    shuffled[randomIndex] = currentProduct
  }

  return shuffled.slice(0, maxItems)
}
