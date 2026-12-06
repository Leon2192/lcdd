import { getProduct, getProductVariant } from '@/data/catalog/catalog'
import type { Product } from '@/data/catalog/types'
export function getOrderQuantityRange(
  product: Pick<Product, 'categoryId' | 'selection'>,
) {
  const fallback =
    product.categoryId === 'CAT-03'
      ? { min: 1, max: 10 }
      : { min: 10, max: 200 }
  const { minimumQuantity, minimumQuantityStatus, maximumQuantity } =
    product.selection
  return {
    min:
      minimumQuantityStatus === 'confirmed'
        ? (minimumQuantity ?? fallback.min)
        : fallback.min,
    max: maximumQuantity ?? fallback.max,
  }
}

export function isOrderQuantity(
  product: Pick<Product, 'categoryId' | 'selection'>,
  quantity: number | null,
): quantity is number {
  const { min, max } = getOrderQuantityRange(product)
  return (
    quantity !== null &&
    Number.isInteger(quantity) &&
    quantity >= min &&
    quantity <= max
  )
}

export type OrderRule =
  { kind: 'quantity' | 'service'; label: string } | { kind: 'consultation' }
export function getOrderRule(product: Product): OrderRule {
  if (
    product.identityStatus !== 'confirmed' ||
    (product.type === 'digital') !== (product.selection.mode === 'service')
  )
    return { kind: 'consultation' }
  if (product.type === 'digital')
    return { kind: 'service', label: 'Servicio digital' }
  return {
    kind: 'quantity',
    label:
      product.selection.mode === 'tables_or_units'
        ? 'Cantidad'
        : product.selection.label,
  }
}
export function getLineLabel(
  productId: string,
  quantity: number | null,
  variantId?: string,
): string {
  const product = getProduct(productId)
  if (!product) return 'Producto no disponible'
  const rule = getOrderRule(product)
  if (rule.kind === 'service') return 'Servicio digital'
  if (rule.kind !== 'quantity' || quantity === null)
    return 'Consultá por este producto'
  const presentation = getProductVariant(product, variantId)?.label
  const label = `${rule.label}: ${quantity}`
  if (presentation) return `${label} · Presentación: ${presentation}`
  return product.variants.required ? `${label} · Presentación a definir` : label
}
