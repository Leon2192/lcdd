import { useId, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { ProductGrid } from '@/components/ui/ProductGrid'
import { Checkbox } from '@/components/ui/Checkbox'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { EmptyState } from '@/components/ui/EmptyState'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import {
  catalog,
  getCategoryProducts,
  resolveCategory,
  retiredCategorySlug,
} from '@/data/catalog/catalog'

export function CatalogPage() {
  const filterPanelId = useId()
  const filterButton = useRef<HTMLButtonElement>(null)
  const [params, setParams] = useSearchParams()
  const [draft, setDraft] = useState<string[] | null>(null)
  const selected = [
    ...new Set(
      params
        .getAll('categoria')
        .flatMap((value) =>
          value === retiredCategorySlug
            ? []
            : [resolveCategory(value)?.slug ?? value],
        ),
    ),
  ]
  const selectedCategories = catalog.categories.filter(({ slug }) =>
    selected.includes(slug),
  )
  const products = selected.length
    ? selectedCategories.flatMap(({ id }) => getCategoryProducts(id))
    : catalog.products

  function closeFilters() {
    setDraft(null)
    filterButton.current?.focus()
  }

  function applyFilters(values: readonly string[]) {
    const next = new URLSearchParams(params)
    next.delete('categoria')
    values.forEach((slug) => next.append('categoria', slug))
    if (next.toString() !== params.toString())
      setParams(next, { preventScrollReset: true })
    closeFilters()
  }

  return (
    <div className="container-lcdd catalog-page catalog-list-page">
      <Breadcrumbs
        items={[{ label: 'Inicio', to: '/' }, { label: 'Catálogo' }]}
      />
      <header className="catalog-heading catalog-overview-heading">
        <div>
          <p className="eyebrow">Detalles para compartir</p>
          <h1>Nuestro catálogo</h1>
        </div>
        <Button
          className="catalog-filter-trigger"
          ref={filterButton}
          variant="outline"
          aria-expanded={draft !== null}
          aria-controls={filterPanelId}
          onClick={() => {
            if (draft === null)
              setDraft(selectedCategories.map(({ slug }) => slug))
            else closeFilters()
          }}
        >
          <Icon name="filter" />
          Filtrar
          {selectedCategories.length > 0 && (
            <span>({selectedCategories.length})</span>
          )}
        </Button>
      </header>
      <div id={filterPanelId} hidden={draft === null}>
        {draft !== null && (
          <form
            className="catalog-filter-panel"
            onSubmit={(event) => {
              event.preventDefault()
              applyFilters(draft)
            }}
            onKeyDown={(event) => {
              if (event.key === 'Escape') closeFilters()
            }}
          >
            <fieldset>
              <legend>Categorías</legend>
              <div className="catalog-filter-options">
                {catalog.categories.map(({ id, name, slug }) => (
                  <Checkbox
                    key={id}
                    label={name}
                    checked={draft.includes(slug)}
                    onChange={(event) =>
                      setDraft(
                        event.target.checked
                          ? [...draft, slug]
                          : draft.filter((value) => value !== slug),
                      )
                    }
                  />
                ))}
              </div>
            </fieldset>
            <div className="cluster">
              <Button type="submit">Aplicar filtros</Button>
              {selected.length > 0 && (
                <Button variant="ghost" onClick={() => applyFilters([])}>
                  Limpiar filtros
                </Button>
              )}
            </div>
          </form>
        )}
      </div>
      <div className="catalog-results" aria-live="polite">
        {products.length ? (
          <ProductGrid products={products} />
        ) : (
          <EmptyState
            title="No hay productos para estos filtros"
            description="Probá con otra categoría."
            action={
              <Button onClick={() => applyFilters([])}>Limpiar filtros</Button>
            }
          />
        )}
      </div>
    </div>
  )
}
