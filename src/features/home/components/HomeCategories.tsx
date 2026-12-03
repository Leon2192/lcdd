import { Link } from 'react-router'
import { Container } from '@/components/ui/Container'
import { Icon } from '@/components/ui/Icon'
import { Section } from '@/components/ui/Section'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { categories } from '@/config/categories'
import { homeContent } from '@/features/home/home-content'

const categoryIcons = {
  'CAT-01': 'envelope',
  'CAT-02': 'sparkles',
  'CAT-03': 'signpost',
  'CAT-04': 'paper',
  'CAT-05': 'gift',
  'CAT-06': 'candy',
  'CAT-07': 'package',
} as const

export function HomeCategories() {
  return (
    <Section
      className="home-categories"
      aria-labelledby="home-categories-title"
    >
      <Container>
        <SectionHeading
          id="home-categories-title"
          eyebrow={homeContent.categories.eyebrow}
        >
          {homeContent.categories.title}
        </SectionHeading>
        <ul className="home-categories-grid">
          {categories.map(({ id, name, slug }) => (
            <li key={id}>
              <Link
                className="home-category-link home-icon-item"
                to={`/catalogo/categoria/${slug}`}
              >
                <span className="home-icon-circle" aria-hidden="true">
                  <Icon name={categoryIcons[id]} />
                </span>
                <span className="home-category-label">{name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  )
}
