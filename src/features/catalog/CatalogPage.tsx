import { useId } from 'react'
import { ProductGrid } from '@/components/ui/ProductGrid'
import { Link, useSearchParams } from 'react-router'
import { CategoryIconGrid } from '@/components/ui/CategoryIconGrid'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import {
  catalog,
  getCategoryPath,
  getCategoryProducts,
  resolveCategory,
  retiredCategorySlug,
} from '@/data/catalog/catalog'
export function CatalogPage() {
  const categoryFilterId = useId()
  const [params, setParams] = useSearchParams()
  const selected = [
    ...new Set(
      params.getAll('categoria').flatMap((value) => {
        return value === retiredCategorySlug
          ? []
          : [resolveCategory(value)?.slug ?? value]
      }),
    ),
  ]
  const visible = catalog.categories.filter(
    (category) => !selected.length || selected.includes(category.slug),
  )
  function toggle(id: string) {
    const next = new URLSearchParams(params)
    next.delete('categoria')
    const values = selected.includes(id)
      ? selected.filter((value) => value !== id)
      : [...selected, id]
    values.forEach((value) => next.append('categoria', value))
    setParams(next, { preventScrollReset: true })
  }
  function clearFilters() {
    setParams({}, { preventScrollReset: true })
  }
  return (
    <div className="container-lcdd catalog-page">
      <Breadcrumbs
        items={[{ label: 'Inicio', to: '/' }, { label: 'Catálogo' }]}
      />
      <header className="catalog-heading">
        <p className="eyebrow">Detalles para compartir</p>
        <h1>Todos nuestros productos</h1>
      </header>
      <div className="catalog-layout">
        <div
          className="catalog-filters"
          role="group"
          aria-labelledby={categoryFilterId}
        >
          <h2 id={categoryFilterId}>Categorías</h2>
          <CategoryIconGrid filter={{ selected, onToggle: toggle }} />
          {selected.length > 0 && visible.length > 0 && (
            <Button variant="ghost" onClick={clearFilters}>
              Limpiar filtros
            </Button>
          )}
        </div>
        <div className="catalog-results" aria-live="polite">
          {visible.length ? (
            visible.map((category) => (
              <section
                className="catalog-group"
                key={category.id}
                aria-labelledby={`category-${category.id}`}
              >
                <header className="catalog-group-heading">
                  <h2 id={`category-${category.id}`}>{category.name}</h2>
                  <Link to={getCategoryPath(category.id)}>Ver categoría</Link>
                </header>
                <ProductGrid products={getCategoryProducts(category.id)} />
              </section>
            ))
          ) : (
            <EmptyState
              title="No hay productos para estos filtros"
              description="Probá con otra categoría."
              action={<Button onClick={clearFilters}>Limpiar filtros</Button>}
            />
          )}
        </div>
      </div>
    </div>
  )
}
