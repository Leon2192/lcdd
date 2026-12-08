import { ProductRail } from '@/components/ui/ProductRail'
import { useState } from 'react'
import { Navigate, useParams, useSearchParams } from 'react-router'
import type { Product } from '@/data/catalog/types'
import { kitProductIds } from '@/data/catalog/kit-ids'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import {
  resolveProduct,
  getProduct,
  getCategory,
  getCategoryPath,
  getProductVariant,
  getProductPath,
  getProductPresentationPath,
  getRelatedProducts,
  getProductMedia,
} from '@/data/catalog/catalog'
import { CatalogMissing } from './components/CatalogShared'
import { ProductGallery } from './components/ProductGallery'
import { ProductInformation } from './components/ProductInformation'
import { ProductShare } from './components/ProductShare'
export function ProductDetailPage() {
  const { productSlug = '', presentation } = useParams()
  const [params] = useSearchParams()
  if (productSlug === 'p-001-kits-antiresaca' || productSlug === 'P-001') {
    const format = presentation ?? params.get('presentacion')
    if (!format) return <Navigate to={getCategoryPath('CAT-07')} replace />
    const id = kitProductIds.get(format)
    const kit = id ? getProduct(id) : undefined
    if (!kit) return <CatalogMissing kind="Producto" />
    const search = new URLSearchParams(params)
    search.delete('presentacion')
    return (
      <Navigate
        to={{ pathname: getProductPath(kit), search: search.toString() }}
        replace
      />
    )
  }
  const product = resolveProduct(productSlug)
  if (!product) return <CatalogMissing kind="Producto" />
  const fixedVariant = product.variants.required
    ? getProductVariant(
        product,
        presentation ?? params.get('presentacion') ?? undefined,
      )
    : undefined
  if (presentation && !fixedVariant) return <CatalogMissing kind="Producto" />
  if (
    fixedVariant &&
    (productSlug !== product.slug || presentation !== fixedVariant.id)
  ) {
    const search = new URLSearchParams(params)
    search.delete('presentacion')
    return (
      <Navigate
        to={{
          pathname: getProductPresentationPath(product, fixedVariant.id),
          search: search.toString(),
        }}
        replace
      />
    )
  }
  if (productSlug !== product.slug) {
    const search = new URLSearchParams(params)
    return (
      <Navigate
        to={{ pathname: getProductPath(product), search: search.toString() }}
        replace
      />
    )
  }
  const initialVariant =
    fixedVariant?.id ??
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
  const fixedVariant = product.variants.required
    ? getProductVariant(product, initialVariant)
    : undefined
  const name = fixedVariant
    ? `${product.name} · ${fixedVariant.label}`
    : product.name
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
          { label: name },
        ]}
      />
      <header className="catalog-product-heading catalog-share-heading">
        <div>
          <p className="eyebrow">{category?.name}</p>
          <h1 data-product-focus>{name}</h1>
        </div>
        <ProductShare key={variantId} product={product} variantId={variantId} />
      </header>
      <div className="catalog-detail">
        <ProductGallery
          key={variantId}
          name={name}
          images={getProductMedia(product, variantId || undefined)}
        />
        <div className="catalog-product-copy">
          <ProductInformation
            product={product}
            fixedVariant={fixedVariant}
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
