import { siteConfig } from '@/config/site'
import { categoryIntroductions } from '@/config/category-copy'
import { navigation } from '@/config/navigation'
import {
  catalog,
  getCategory,
  getCategoryPath,
  getProductPath,
  getProductVariant,
  resolveCategory,
  resolveProduct,
} from '@/data/catalog/catalog'
export type PageMetadata = {
  title: string
  description: string
  kind: 'page' | 'placeholder' | 'not-found' | 'error'
}
export const localRobots = 'noindex, nofollow, noarchive'
export const seoOrigin = `https://www.${siteConfig.domain}`
const catalogPath = '/catalogo'
export const indexablePaths = [
  ...navigation
    .filter(({ path }) => path !== '/arma-tu-pedido')
    .map(({ path }) => path),
  ...catalog.categories.map(({ id }) => getCategoryPath(id)),
  ...catalog.products.map(getProductPath),
]
const indexablePathSet = new Set(indexablePaths)

export function getCanonicalUrl(pathname: string) {
  const path = pathname.replace(/\/+$/, '') || '/'
  return indexablePathSet.has(path) ? new URL(path, seoOrigin).href : undefined
}

export function getStructuredData(path: string) {
  if (path === '/')
    return {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: siteConfig.name,
      url: seoOrigin,
      logo: `${seoOrigin}/media/brand/lcdd-vista-previa.png`,
      sameAs: [siteConfig.contact.instagram.url],
    }
  if (!path.startsWith(`${catalogPath}/`)) return
  const slug = path.slice(path.lastIndexOf('/') + 1)
  const product = path.startsWith(`${catalogPath}/producto/`)
    ? resolveProduct(slug)
    : undefined
  const category = product
    ? getCategory(product.categoryId)
    : resolveCategory(slug)
  if (!category) return

  const items = [
    { name: 'Inicio', path: '/' },
    { name: 'Catálogo', path: catalogPath },
    { name: category.name, path: getCategoryPath(category.id) },
  ]
  if (product) items.push({ name: product.name, path })
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(({ name, path }, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name,
      item: new URL(path, seoOrigin).href,
    })),
  }
}
const productDescriptions: Readonly<Record<string, string>> = {
  'album-qr':
    'Reuní las fotos y videos de tus invitados en un Álbum digital QR personalizado para tu evento. El álbum está disponible hasta dos meses después.',
  'P-003':
    'Vasos personalizados con vinilo para eventos. Mirá el ejemplo de personalización y consultá por la cantidad que necesitás.',
  'vasos-personalizados-con-strass':
    'Vasos personalizados con strass para tu evento. Mirá de cerca el diseño con strass y elegí la cantidad para pedir una cotización.',
}
const page = (
  title: string,
  description: string,
  kind: PageMetadata['kind'] = 'page',
): PageMetadata => ({
  title: `${title} | ${siteConfig.name}`,
  description,
  kind,
})
export function getPageMetadata(rawPathname: string): PageMetadata {
  const pathname = rawPathname.replace(/\/+$/, '') || '/'
  if (pathname === '/')
    return page(
      'Experiencias únicas para tu evento',
      'Productos personalizados, souvenirs, invitaciones digitales y detalles para eventos. Explorá el catálogo de LCDD y prepará una consulta personalizada.',
    )
  if (pathname === '/catalogo')
    return page(
      'Catálogo',
      'Explorá souvenirs personalizados, invitaciones, papelería y kits para eventos. Elegí tus favoritos y pedí una cotización por WhatsApp.',
    )
  if (pathname === '/arma-tu-pedido')
    return page(
      'Armá tu pedido',
      'Revisá y modificá tu selección de productos y servicios para solicitar una cotización personalizada.',
    )
  if (pathname === '/cotizacion')
    return page(
      'Tu evento y solicitud de cotización',
      'Revisá los datos de tu evento y prepará el mensaje de tu solicitud de cotización. No se confirma una compra.',
    )
  const editorialPages: Readonly<
    Record<string, { title: string; description: string }>
  > = {
    '/inspiracion': {
      title: 'Inspiración',
      description:
        'Colecciones conceptuales del catálogo LCDD para explorar combinaciones y preparar tu selección.',
    },
    '/nosotros': {
      title: 'Nosotros',
      description:
        'Conocé la propuesta de La Casa del Detalle y las formas de contacto para tu evento.',
    },
    '/profesionales': {
      title: 'Profesionales',
      description:
        'Explorá el catálogo de LCDD y prepará una consulta para tu proyecto o evento.',
    },
  }
  const editorial = editorialPages[pathname]
  if (editorial) return page(editorial.title, editorial.description)
  const categoryPrefix = '/catalogo/categoria/'
  if (pathname.startsWith(categoryPrefix)) {
    const category = resolveCategory(pathname.slice(categoryPrefix.length))
    return category
      ? page(
          category.name,
          categoryIntroductions[category.id] ??
            `Explorá ${category.name.toLowerCase()} para eventos en La Casa del Detalle y consultá por las opciones disponibles.`,
        )
      : page(
          'Categoría no encontrada',
          'La categoría solicitada no pertenece al catálogo oficial de LCDD.',
          'not-found',
        )
  }
  const productPrefix = '/catalogo/producto/'
  if (pathname.startsWith(productPrefix)) {
    const [slug = '', presentation, ...extra] = pathname
      .slice(productPrefix.length)
      .split('/')
    const product = extra.length ? undefined : resolveProduct(slug)
    const variant = product?.variants.required
      ? getProductVariant(product, presentation)
      : undefined
    const name =
      product && (variant ? `${product.name} · ${variant.label}` : product.name)
    const description = product
      ? (productDescriptions[product.id] ??
        (product.description.value?.startsWith('Consultanos por las opciones')
          ? undefined
          : product.description.value?.split(/\n/)[0]?.trim()))
      : undefined
    return name && (!presentation || variant)
      ? page(
          name,
          description ||
            `Consultá por ${name.toLowerCase()} para tu evento. Explorá las opciones de La Casa del Detalle y cotizá por WhatsApp.`,
        )
      : page(
          'Producto no encontrado',
          'El producto solicitado no pertenece al catálogo oficial de LCDD.',
          'not-found',
        )
  }
  if (import.meta.env.DEV && pathname === '/__dev/design-system')
    return page(
      'Biblioteca visual',
      'Herramienta local de revisión del sistema de diseño de LCDD.',
    )
  return page(
    'Página no encontrada',
    'La dirección solicitada no está disponible. Volvé al catálogo de LCDD.',
    'not-found',
  )
}
