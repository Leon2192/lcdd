import { Link, Navigate, useLocation, useParams } from 'react-router'
import { ProductGrid } from '@/components/ui/ProductGrid'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import {
  catalog,
  getCategoryPath,
  getCategoryProducts,
  resolveCategory,
  retiredCategorySlug,
} from '@/data/catalog/catalog'
import { getValidatedWhatsAppUrl } from '@/lib/whatsapp'
import { CatalogMissing } from './components/CatalogShared'

export function CategoryPage() {
  const { categorySlug = '' } = useParams()
  const { search } = useLocation()
  if (categorySlug === retiredCategorySlug)
    return <Navigate to="/catalogo" replace />
  const category = resolveCategory(categorySlug)
  if (!category) return <CatalogMissing kind="Categoría" />
  if (category.slug !== categorySlug)
    return <Navigate to={getCategoryPath(category.id) + search} replace />
  const products = getCategoryProducts(category.id)

  return (
    <div className="container-lcdd catalog-page">
      <Breadcrumbs
        items={[
          { label: 'Inicio', to: '/' },
          { label: 'Catálogo', to: '/catalogo' },
          { label: category.name },
        ]}
      />
      <header className="catalog-heading">
        <p className="eyebrow">Nuestro catálogo</p>
        <h1>{category.name}</h1>
      </header>
      <section className="catalog-results" aria-labelledby="category-products">
        <h2 id="category-products">Productos de esta categoría</h2>
        <div
          className={
            products.length <= 2 ? 'catalog-small-selection' : undefined
          }
        >
          <ProductGrid products={products} />
        </div>
      </section>
      {catalog.commercialGroupings
        .filter((group) => group.categoryId === category.id)
        .map((group) => {
          const url = getValidatedWhatsAppUrl(
            `Hola, quisiera consultar por una combinación personalizada de ${group.name.toLowerCase()} para mi evento.`,
          )
          return (
            <section
              key={group.id}
              className="catalog-commercial-group"
              aria-labelledby={group.id}
            >
              <h2 id={group.id}>{group.name}</h2>
              <p>
                Elegí los detalles de papelería que te gusten y consultanos por
                una combinación para tu evento.
              </p>
              {url ? (
                <a
                  className="button button--primary"
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Consultar por Papelería completa
                </a>
              ) : (
                <Link to="/arma-tu-pedido">Armá tu pedido</Link>
              )}
            </section>
          )
        })}
    </div>
  )
}
