import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router'
import { ProductGrid } from '@/components/ui/ProductGrid'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { Button } from '@/components/ui/Button'
import { CategoryIconGrid } from '@/components/ui/CategoryIconGrid'
import { Icon } from '@/components/ui/Icon'
import {
  catalog,
  getCategoryPath,
  getCategoryProducts,
  resolveCategory,
  retiredCategorySlug,
} from '@/data/catalog/catalog'
import { getValidatedWhatsAppUrl } from '@/lib/whatsapp'
import { categoryIntroductions } from '@/config/category-copy'
import { CatalogShare } from './components/CatalogShare'
import { CatalogMissing } from './components/CatalogShared'

export function CategoryPage() {
  const { categorySlug = '' } = useParams()
  const { search } = useLocation()
  const navigate = useNavigate()
  if (categorySlug === retiredCategorySlug)
    return <Navigate to="/catalogo" replace />
  const category = resolveCategory(categorySlug)
  if (!category) return <CatalogMissing kind="Categoría" />
  if (category.slug !== categorySlug)
    return <Navigate to={getCategoryPath(category.id) + search} replace />
  const products = getCategoryProducts(category.id)
  // BrowserRouter inicia su historial en cero al entrar desde fuera del sitio.
  const index =
    typeof window === 'undefined' ? undefined : window.history.state?.idx
  const canGoBack = typeof index === 'number' && index > 0

  return (
    <div className="container-lcdd catalog-page catalog-list-page">
      <Breadcrumbs
        items={[
          { label: 'Inicio', to: '/' },
          { label: 'Catálogo', to: '/catalogo' },
          { label: category.name },
        ]}
      />
      <header className="catalog-heading">
        {canGoBack ? (
          <Button
            className="catalog-category-back"
            variant="outline"
            onClick={() => navigate(-1)}
          >
            <Icon name="previous" /> Volver
          </Button>
        ) : (
          <Link
            className="button button--outline catalog-category-back"
            to="/catalogo"
            replace
          >
            <Icon name="previous" /> Volver al catálogo
          </Link>
        )}
        <div className="catalog-share-heading">
          <div>
            <p className="eyebrow">Nuestro catálogo</p>
            <h1>{category.name}</h1>
          </div>
          <CatalogShare
            key={category.id}
            kind="category"
            path={getCategoryPath(category.id)}
            title={category.name}
          />
        </div>
        {categoryIntroductions[category.id] && (
          <p className="catalog-category-intro">
            {categoryIntroductions[category.id]}
          </p>
        )}
      </header>
      <ProductGrid products={products} />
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
      <nav
        className="catalog-other-categories"
        aria-labelledby="catalog-other-categories-title"
      >
        <h2 id="catalog-other-categories-title">Explorá otras categorías</h2>
        <CategoryIconGrid excludeId={category.id} />
      </nav>
    </div>
  )
}
