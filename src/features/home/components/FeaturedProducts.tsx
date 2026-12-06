import {
  getProductPath,
  getProduct,
  getProductMedia,
} from '@/data/catalog/catalog'
import type { ProductId } from '@/data/catalog/catalog'
import { Container } from '@/components/ui/Container'
import { Carousel } from '@/components/ui/Carousel'
import { ProductCard } from '@/components/ui/ProductCard'
import { ProductGrid } from '@/components/ui/ProductGrid'
import { Section } from '@/components/ui/Section'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { featuredProducts } from '@/features/home/home-content'

const mobileFeaturedIds = [
  'P-008',
  'P-006',
  'P-003',
  'difusores-de-auto',
  'album-qr',
  'P-014',
] as const satisfies readonly ProductId[]

const mobileFeaturedProducts = mobileFeaturedIds.flatMap((id) => {
  const product = getProduct(id)
  return product ? [product] : []
})

export function MobileFeaturedProducts() {
  return (
    <Section aria-labelledby="home-mobile-featured-title">
      <Container>
        <SectionHeading id="home-mobile-featured-title">
          Destacados
        </SectionHeading>
        <ProductGrid
          className="home-featured-grid"
          products={mobileFeaturedProducts}
        />
      </Container>
    </Section>
  )
}

export function FeaturedProducts() {
  return (
    <Section className="home-featured" aria-labelledby="home-featured-title">
      <Container>
        <SectionHeading id="home-featured-title">
          Productos destacados
        </SectionHeading>
        <Carousel
          label="Carrusel de productos destacados"
          layout="rail"
          items={featuredProducts.map((product) => {
            const fullProduct = getProduct(product.id)
            const image = fullProduct
              ? getProductMedia(fullProduct)[0]
              : undefined
            return {
              id: product.id,
              content: (
                <ProductCard
                  {...(image ? { image } : {})}
                  name={product.name}
                  to={getProductPath(product)}
                />
              ),
            }
          })}
        />
      </Container>
    </Section>
  )
}
