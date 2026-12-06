import { ProductCard } from '@/components/ui/ProductCard'
import { getProductMedia, getProductPath } from '@/data/catalog/catalog'
import type { Product } from '@/data/catalog/types'
import { cn } from '@/lib/cn'
export function ProductGrid({
  products,
  className,
}: {
  products: readonly Product[]
  className?: string
}) {
  return (
    <div className={cn('catalog-grid', className)}>
      {products.map((product) => {
        const image = getProductMedia(product)[0]
        return (
          <ProductCard
            key={product.id}
            name={product.name}
            to={getProductPath(product)}
            {...(image ? { image } : {})}
          />
        )
      })}
    </div>
  )
}
