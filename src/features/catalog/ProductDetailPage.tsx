import { ProductRail } from '@/components/ui/ProductRail'
import { useState } from 'react'
import { Navigate, useParams, useSearchParams } from 'react-router'
import type { Product } from '@/data/catalog/types'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import {
  resolveProduct,
  getCategory,
  getCategoryPath,
  getProductVariant,
  getProductPath,
  getRelatedProducts,
  getProductMedia,
} from '@/data/catalog/catalog'
import { CatalogMissing } from './components/CatalogShared'
import { ProductGallery } from './components/ProductGallery'
import { ProductInformation } from './components/ProductInformation'
const legacyKitPresentations = new Map([
  ['p-001-kit-antiresaca-bolsa', 'bolsa'],
  ['p-015-kit-antiresaca-pillow', 'pillow'],
  ['p-016-kit-antiresaca-craft', 'craft'],
  ['P-015', 'pillow'],
  ['P-016', 'craft'],
])

export function ProductDetailPage() {
  const { productSlug = '' } = useParams()
  const [params] = useSearchParams()
  const legacyVariant = legacyKitPresentations.get(productSlug)
  const product = resolveProduct(legacyVariant ? 'P-001' : productSlug)
  if (!product) return <CatalogMissing kind="Producto" />
  if (productSlug !== product.slug) {
    const search = new URLSearchParams(params)
    if (legacyVariant) search.set('presentacion', legacyVariant)
    return (
      <Navigate
        to={{ pathname: getProductPath(product), search: search.toString() }}
        replace
      />
    )
  }
  const initialVariant =
    getProductVariant(product, params.get('presentacion') ?? undefined)?.id ??
    ''
  return (
    <ProductDetail
      key={`${product.id}:${initialVariant}`}
      product={product}
      initialVariant={initialVariant}
    />
  )
}

function ProductDetail({
  product,
  initialVariant,
}: {
  product: Product
  initialVariant: string
}) {
  const [variantId, setVariantId] = useState(initialVariant)
  const category = getCategory(product.categoryId)
  const related = getRelatedProducts(product)
  return (
    <div className="container-lcdd catalog-page">
      <Breadcrumbs
        items={[
          { label: 'Inicio', to: '/' },
          { label: 'Catálogo', to: '/catalogo' },
          ...(category
            ? [{ label: category.name, to: getCategoryPath(category.id) }]
            : []),
          { label: product.name },
        ]}
      />
      <header className="catalog-product-heading">
        <p className="eyebrow">{category?.name}</p>
        <h1 data-product-focus>{product.name}</h1>
      </header>
      <div className="catalog-detail">
        <ProductGallery
          key={variantId}
          name={product.name}
          images={getProductMedia(product, variantId || undefined)}
        />
        <div className="catalog-product-copy">
          <ProductInformation
            product={product}
            variantId={variantId}
            onVariantChange={setVariantId}
          />
        </div>
      </div>
      {related.length > 0 && (
        <section className="catalog-related">
          <h2>Productos relacionados</h2>
          <ProductRail
            key={product.id}
            products={related}
            label="Productos relacionados"
          />
        </section>
      )}
    </div>
  )
}
