import { isDisplayImage } from '@/config/image-attribution'
import { visualAssets } from '@/config/media'
import { officialCatalog } from './catalog.generated'
import type { Catalog, Product, CatalogImage } from './types'
export const catalog: Catalog = officialCatalog
export const categories = officialCatalog.categories
export const productIdentities = officialCatalog.products.map(
  ({ id, name, slug, categoryId }) => ({ id, name, slug, categoryId }),
)
export type ProductId = (typeof officialCatalog.products)[number]['id']
export const getProduct = (id: string) =>
  catalog.products.find((product) => product.id === id)
export const getCategory = (id: string) =>
  catalog.categories.find((category) => category.id === id)
export const getCategoryProducts = (id: string) =>
  catalog.products.filter((product) => product.categoryId === id)
export const getProductPath = (product: Pick<Product, 'slug'>) =>
  `/catalogo/producto/${product.slug}`
export const getProductPresentationPath = (
  product: Pick<Product, 'slug'>,
  variantId: string,
) => `${getProductPath(product)}/${variantId}`
export const getCategoryPath = (id: string) => {
  const category = getCategory(id)
  return category ? `/catalogo/categoria/${category.slug}` : '/catalogo'
}
const legacyCategoryIds = new Map([
  ['detalles-de-mesa', 'CAT-04'],
  ['invitaciones-digitales', 'CAT-01'],
])
export const retiredCategorySlug = 'experiencias-y-detalles-para-eventos'
export function resolveCategory(value: string) {
  return catalog.categories.find(
    (category) =>
      category.slug === value ||
      category.id === value ||
      category.id === legacyCategoryIds.get(value),
  )
}
const retiredProductSlugs = new Map([
  ['tarjetas-de-agradecimiento', 'tarjetas-con-bombon'],
  ['tarjeta-de-agradecimiento-con-bombon', 'tarjetas-con-bombon'],
  ['p-001-kit-antiresaca-bolsa', 'P-001'],
  ['p-015-kit-antiresaca-pillow', 'kit-antiresaca-pillow'],
  ['p-016-kit-antiresaca-craft', 'kit-antiresaca-craft'],
  ['P-015', 'kit-antiresaca-pillow'],
  ['P-016', 'kit-antiresaca-craft'],
])
export function resolveProduct(value: string) {
  const identifier = retiredProductSlugs.get(value) ?? value
  return catalog.products.find(
    (product) => product.id === identifier || product.slug === identifier,
  )
}
export function getProductVariant(product: Product, id: string | undefined) {
  return product.variants.status === 'confirmed'
    ? product.variants.options?.find((variant) => variant.id === id)
    : undefined
}
export const getRelatedProducts = (product: Product) =>
  product.relatedProducts.ids.flatMap((id) => {
    const item = getProduct(id)
    return item ? [item] : []
  })
// Registrar una fotografía no cambia el estado comercial ni publicationReady del original.
export function getProductMedia(
  product: Product,
  variantId?: string,
): readonly CatalogImage[] {
  const identity = productIdentities.find((item) => item.id === product.id)
  if (!identity) return []
  const images = visualAssets.products[identity.id] ?? []
  const variants = visualAssets.variantImages[identity.id]
  if (!variants) return images.filter(isDisplayImage)
  if (variantId) {
    const image = variants[variantId]
    return isDisplayImage(image) ? [image] : []
  }
  return [...images, ...Object.values(variants)].filter(isDisplayImage)
}
