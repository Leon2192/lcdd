import {
  getProductPath,
  getProductPresentationPath,
  getProductVariant,
} from '@/data/catalog/catalog'
import type { Product } from '@/data/catalog/types'
import { CatalogShare } from './CatalogShare'

export function ProductShare({
  product,
  variantId,
}: {
  product: Product
  variantId: string
}) {
  const variant = getProductVariant(product, variantId)
  const path =
    variant && product.variants.required
      ? getProductPresentationPath(product, variant.id)
      : getProductPath(product)
  const sharePath =
    variant && !product.variants.required
      ? `${path}?${new URLSearchParams({ presentacion: variant.id })}`
      : path
  const title = variant ? `${product.name} · ${variant.label}` : product.name

  return <CatalogShare kind="product" path={sharePath} title={title} />
}
