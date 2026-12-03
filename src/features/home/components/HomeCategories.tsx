import { CategoryIconGrid } from '@/components/ui/CategoryIconGrid'
import { Container } from '@/components/ui/Container'
import { Section } from '@/components/ui/Section'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { homeContent } from '@/features/home/home-content'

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
        <CategoryIconGrid />
      </Container>
    </Section>
  )
}
