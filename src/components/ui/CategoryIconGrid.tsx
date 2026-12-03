import { Link } from 'react-router'
import { Icon } from '@/components/ui/Icon'
import { categories } from '@/config/categories'

const categoryIcons = {
  'CAT-01': 'envelope',
  'CAT-02': 'sparkles',
  'CAT-03': 'signpost',
  'CAT-04': 'paper',
  'CAT-05': 'gift',
  'CAT-06': 'candy',
  'CAT-07': 'package',
} as const

type CategoryIconGridProps = {
  excludeId?: string
  filter?: {
    selected: readonly string[]
    onToggle: (slug: string) => void
  }
}

export function CategoryIconGrid({ excludeId, filter }: CategoryIconGridProps) {
  const className = 'category-icon-link icon-label-item'
  return (
    <ul
      className={
        filter
          ? 'category-icon-grid category-icon-grid--wide'
          : 'category-icon-grid'
      }
    >
      {categories
        .filter(({ id }) => id !== excludeId)
        .map(({ id, name, slug }) => {
          const content = (
            <>
              <span className="icon-label-circle" aria-hidden="true">
                <Icon name={categoryIcons[id]} />
              </span>
              <span className="category-icon-label">{name}</span>
            </>
          )
          return (
            <li key={id}>
              {filter ? (
                <button
                  type="button"
                  className={className}
                  aria-pressed={filter.selected.includes(slug)}
                  onClick={() => filter.onToggle(slug)}
                >
                  {content}
                </button>
              ) : (
                <Link className={className} to={`/catalogo/categoria/${slug}`}>
                  {content}
                </Link>
              )}
            </li>
          )
        })}
    </ul>
  )
}
