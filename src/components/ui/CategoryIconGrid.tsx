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
  'CAT-08': 'heart',
  'CAT-09': 'glass',
} as const

export function CategoryIconGrid({ excludeId }: { excludeId?: string }) {
  return (
    <ul className="category-icon-grid">
      {categories
        .filter(({ id }) => id !== excludeId)
        .map(({ id, name, slug }) => (
          <li key={id}>
            <Link
              className="category-icon-link icon-label-item"
              to={`/catalogo/categoria/${slug}`}
            >
              <span className="icon-label-circle" aria-hidden="true">
                <Icon name={categoryIcons[id]} />
              </span>
              <span className="category-icon-label">{name}</span>
            </Link>
          </li>
        ))}
    </ul>
  )
}
