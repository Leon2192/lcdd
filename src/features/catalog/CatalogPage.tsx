import { useId, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { ProductGrid } from '@/components/ui/ProductGrid'
import { Checkbox } from '@/components/ui/Checkbox'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { EmptyState } from '@/components/ui/EmptyState'
import { Modal } from '@/components/ui/Modal'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import {
  catalog,
  getCategoryProducts,
  resolveCategory,
  retiredCategorySlug,
} from '@/data/catalog/catalog'
import { CatalogShare } from './components/CatalogShare'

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

  function applyFilters(values: readonly string[]) {
    const next = new URLSearchParams(params)
    next.delete('categoria')
    values.forEach((slug) => next.append('categoria', slug))
    if (next.toString() !== params.toString())
      setParams(next, { preventScrollReset: true })
    if (draft === null) filterButton.current?.focus({ preventScroll: true })
    else setDraft(null)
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
          aria-haspopup="dialog"
          aria-expanded={draft !== null}
          aria-controls={filterPanelId}
          onClick={(event) => {
            event.currentTarget.focus({ preventScroll: true })
            setDraft(selectedCategories.map(({ slug }) => slug))
          }}
        >
          <Icon name="filter" />
          Filtrar
          {selectedCategories.length > 0 && (
            <span>({selectedCategories.length})</span>
          )}
        </Button>
        <CatalogShare
          kind="catalog"
          path="/catalogo"
          title="Nuestro catálogo"
        />
      </header>
      <Modal
        id={filterPanelId}
        title="Filtrar catálogo"
        open={draft !== null}
        onOpenChange={(open) => {
          if (!open) setDraft(null)
        }}
      >
        {draft !== null && (
          <form
            className="catalog-filter-panel"
            onSubmit={(event) => {
              event.preventDefault()
              applyFilters(draft)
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
            <div className="cluster catalog-filter-actions">
              <Button type="submit">Aplicar filtros</Button>
              {selected.length > 0 && (
                <Button variant="ghost" onClick={() => applyFilters([])}>
                  Limpiar filtros
                </Button>
              )}
            </div>
          </form>
        )}
      </Modal>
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
