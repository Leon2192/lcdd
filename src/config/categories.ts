import { categories as officialCategories } from '@/data/catalog/catalog'
export const categories = officialCategories.map(({ id, slug, name }) => ({
  id,
  slug,
  name,
}))
