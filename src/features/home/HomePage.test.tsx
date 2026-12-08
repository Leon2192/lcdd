import { getProductPath } from '@/data/catalog/catalog'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { routes } from '@/routes/routes'
import { productIdentities } from '@/features/home/catalog-identities'
import {
  featuredProducts,
  featuredSelection,
} from '@/features/home/home-content'
import { Carousel } from '@/components/ui/Carousel'
import officialCatalog from '../../../docs/catalog/PY01_catalogo_operativo_v2.0.json'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

function setViewport(width: number, reduce = false) {
  let currentWidth = width
  const media = new EventTarget()
  vi.stubGlobal('matchMedia', (query: string) => {
    if (query !== '(min-width: 48rem)') return { matches: reduce }
    return Object.assign(media, { matches: currentWidth >= 768 })
  })
  return {
    setWidth(next: number) {
      currentWidth = next
      media.dispatchEvent(new Event('change'))
    },
  }
}

function firstRegions() {
  const labels = {
    'Encontrá el detalle ideal para tu evento': 'categories',
    'Productos destacados': 'featured',
    Destacados: 'mobile-featured',
    'Detalles para tu evento': 'values',
    'Banners comerciales': 'banners',
  }
  return within(screen.getByRole('main'))
    .getAllByRole('region')
    .flatMap((region) =>
      Object.entries(labels)
        .filter(
          ([name]) =>
            region.getAttribute('aria-label') === name ||
            document.getElementById(
              region.getAttribute('aria-labelledby') ?? '',
            )?.textContent === name,
        )
        .map(([, label]) => label),
    )
}

function renderHome() {
  if (!window.matchMedia) setViewport(1440)
  const router = createMemoryRouter(routes, { initialEntries: ['/'] })
  render(<RouterProvider router={router} />)
  return router
}

describe('Home LCDD', () => {
  it('presenta un único H1 y todas las secciones en el orden editorial', () => {
    renderHome()
    const main = screen.getByRole('main')
    expect(within(main).getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(within(main).getByRole('heading', { level: 1 })).toHaveTextContent(
      'Hacé de tu evento un momento único',
    )
    expect(
      within(main)
        .getAllByRole('heading', { level: 2 })
        .map((node) => node.textContent),
    ).toEqual([
      'Tu evento, tu estilo.',
      'Encontrá el detalle ideal para tu evento',
      'Productos destacados',
      '¿Organizás eventos? Trabajemos juntos',
      '¿Cómo armar tu pedido?',
      '¿Tenés dudas o una idea especial?',
    ])
    expect(
      screen.queryByText(
        /vista previa|pendientes de validación|selección de demostración/i,
      ),
    ).not.toBeInTheDocument()
  })
  it.each([320, 375, 390, 430, 768, 1440])(
    'presenta las secciones y enlaces en orden accesible a %i px',
    (width) => {
      setViewport(width)
      renderHome()
      expect(firstRegions()).toEqual(
        width < 768
          ? ['banners', 'mobile-featured', 'categories']
          : ['banners', 'values', 'categories', 'featured'],
      )
      expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    },
  )
  it('actualiza el orden al cambiar de breakpoint conservando los mismos componentes', () => {
    const viewport = setViewport(390)
    renderHome()
    const categories = screen.getByRole('region', {
      name: 'Encontrá el detalle ideal para tu evento',
    })
    act(() => viewport.setWidth(768))
    expect(firstRegions()).toEqual([
      'banners',
      'values',
      'categories',
      'featured',
    ])
    expect(
      screen.getByRole('region', {
        name: 'Encontrá el detalle ideal para tu evento',
      }),
    ).toBe(categories)
  })
  it('mantiene el marcador agrupado para que icono y número no desplacen el texto a otra celda', () => {
    renderHome()
    const list = screen.getByRole('list', {
      name: 'Pasos para armar tu pedido',
    })
    for (const item of within(list).getAllByRole('listitem')) {
      expect(item.children).toHaveLength(2)
      const marker = item.children[0]
      const text = item.children[1]
      expect(marker).toHaveAttribute('aria-hidden', 'true')
      expect(marker?.querySelector('svg')).not.toBeNull()
      expect(text?.tagName).toBe('P')
      expect(text?.textContent?.trim().length).toBeGreaterThan(0)
    }
  })
  it('utiliza el glyph legítimo de WhatsApp como decoración de controles con nombre accesible', () => {
    renderHome()
    for (const name of [
      'Consultar WhatsApp',
      'Contactanos por WhatsApp',
      'WhatsApp: 1135939460',
    ]) {
      const button = screen.getByRole('button', { name })
      const svg = button.querySelector('svg')
      expect(svg).toHaveAttribute('data-icon', 'whatsapp')
      expect(svg).toHaveAttribute('aria-hidden', 'true')
      expect(svg).toHaveAttribute('focusable', 'false')
    }
  })
  it('muestra las nueve categorías oficiales con iconos y enlaces accesibles', () => {
    renderHome()
    const section = screen.getByRole('region', {
      name: 'Encontrá el detalle ideal para tu evento',
    })
    const links = within(section).getAllByRole('link')
    expect(links).toHaveLength(9)
    const icons = new Set(
      links.map((link) => {
        const icon = link.querySelector('svg')
        expect(icon).toHaveAttribute('aria-hidden', 'true')
        return icon?.querySelector('path')?.getAttribute('d')
      }),
    )
    expect(icons.size).toBe(9)
    expect(within(section).queryByRole('img')).not.toBeInTheDocument()
    expect(within(section).queryByText('Sin imagen')).not.toBeInTheDocument()
    for (const category of officialCatalog.categories) {
      expect(
        within(section).getByRole('link', { name: category.name }),
      ).toHaveAttribute('href', `/catalogo/categoria/${category.slug}`)
    }
  })
  it('deriva identidades y destacados exclusivamente del catálogo oficial, sin cambiarlo', () => {
    expect(productIdentities).toEqual(
      officialCatalog.products.map(({ id, name, slug, categoryId }) => ({
        id,
        name,
        slug,
        categoryId,
      })),
    )
    expect(officialCatalog.featuredProducts.ids).toBeNull()
    expect(featuredSelection.status).toBe('demonstration')
    expect(featuredProducts.map((product) => product.id)).toEqual([
      'P-003',
      'P-004',
      'album-qr',
      'P-005',
      'P-009',
    ])
    expect(featuredProducts).not.toHaveLength(0)
  })
  it('muestra los destacados y enlaza sus fichas sin agregar al pedido', () => {
    renderHome()
    expect(
      screen.queryByText(/selección de demostración|pendiente de aprobación/i),
    ).not.toBeInTheDocument()
    const carousel = screen.getByRole('region', {
      name: 'Productos destacados',
    })
    expect(within(carousel).getAllByRole('link')).toHaveLength(5)
    for (const product of featuredProducts)
      expect(
        within(carousel).getByRole('link', { name: new RegExp(product.name) }),
      ).toHaveAttribute('href', getProductPath(product))
    expect(
      within(carousel).queryByRole('button', { name: /Agregar/ }),
    ).not.toBeInTheDocument()
  })
  it('mantiene las imágenes de los banners y destacados', () => {
    renderHome()
    const main = within(screen.getByRole('main'))
    const banners = main.getByRole('region', { name: 'Banners comerciales' })
    expect(
      Array.from(banners.querySelectorAll('img'), (image) =>
        image.getAttribute('src'),
      ),
    ).toEqual(['/media/home/banner1.webp', '/media/home/banner2.webp'])
    const featured = screen.getByRole('region', {
      name: 'Productos destacados',
    })
    expect(
      within(featured).getByRole('img', {
        name: /Tarjeta de álbum digital con corazones rojos/,
      }),
    ).toHaveAttribute('src', '/media/products/album-digital-qr.webp')
    expect(
      within(featured).getByRole('img', { name: /Vasos blancos con sorbete/ }),
    ).toHaveAttribute(
      'src',
      '/media/products/vasos-personalizados-con-sorbete.webp',
    )
    expect(
      within(featured).getByRole('img', { name: /Abanicos calados de madera/ }),
    ).toHaveAttribute('src', '/media/products/abanicos-de-madera.webp')
    expect(within(featured).queryByText('Sin imagen')).not.toBeInTheDocument()
  })
  it('lleva desde la acción principal al catálogo con el catálogo de Fase 04', async () => {
    const user = userEvent.setup()
    const router = renderHome()
    await user.click(screen.getByRole('link', { name: 'Explorá el catálogo' }))
    expect(router.state.location.pathname).toBe('/catalogo')
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Nuestro catálogo',
      }),
    ).toBeVisible()
    expect(screen.getByRole('button', { name: 'Filtrar' })).toBeVisible()
  })
  it('conserva el acceso a Inspiración desde el menú y a Profesionales desde Inicio', () => {
    renderHome()
    const navigation = within(
      screen.getByRole('navigation', { name: 'Navegación principal' }),
    )
    expect(
      navigation.getByRole('link', { name: 'Inspiración' }),
    ).toHaveAttribute('href', '/inspiracion')
    expect(
      screen.getByRole('link', { name: 'Más info para profesionales' }),
    ).toHaveAttribute('href', '/profesionales')
  })
  it('abre y cierra el contacto compartido con acceso internacional autorizado', async () => {
    const user = userEvent.setup()
    renderHome()
    const trigger = screen.getByRole('button', {
      name: 'Contactanos por WhatsApp',
    })
    await user.click(trigger)
    const dialog = screen.getByRole('dialog', {
      name: 'Consultas por WhatsApp',
    })
    expect(within(dialog).getByText('WhatsApp: 1135939460')).toBeVisible()
    expect(
      within(dialog).getByRole('link', { name: 'Conversar por WhatsApp' }),
    ).toHaveAttribute('href', 'https://wa.me/5491135939460')
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })
  it('presenta una guía informativa sin estados enviados ni cantidades comerciales', () => {
    renderHome()
    const guide = screen.getByRole('region', { name: '¿Cómo armar tu pedido?' })
    expect(within(guide).getAllByRole('listitem')).toHaveLength(4)
    expect(screen.queryByText(/solicitud enviada/i)).not.toBeInTheDocument()
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
    expect(
      screen.queryByText(/garantía|descuento|checkout/i),
    ).not.toBeInTheDocument()
  })
})

describe('Carrusel horizontal responsive', () => {
  it('navega sin arrastrar, mide extremos y anuncia desplazamiento', async () => {
    const user = userEvent.setup()
    render(
      <Carousel
        label="Productos de prueba"
        layout="rail"
        items={[
          { id: 'a', content: 'Uno' },
          { id: 'b', content: 'Dos' },
          { id: 'c', content: 'Tres' },
        ]}
      />,
    )
    const region = screen.getByRole('region', { name: 'Productos de prueba' })
    const first = within(region).getByRole('group', { name: '1 de 3' })
    const track = first.parentElement
    if (!(track instanceof HTMLElement))
      throw new Error('No se encontró la pista')
    Object.defineProperty(track, 'clientWidth', {
      configurable: true,
      value: 200,
    })
    Object.defineProperty(track, 'scrollWidth', {
      configurable: true,
      value: 600,
    })
    vi.spyOn(first, 'getBoundingClientRect').mockReturnValue({
      width: 200,
      height: 100,
      x: 0,
      y: 0,
      top: 0,
      right: 200,
      bottom: 100,
      left: 0,
      toJSON: () => ({}),
    })
    track.scrollTo = vi.fn((options?: ScrollToOptions | number) => {
      track.scrollLeft =
        typeof options === 'number' ? options : (options?.left ?? 0)
      fireEvent.scroll(track)
    })
    fireEvent.scroll(track)
    const next = within(region).getByRole('button', {
      name: 'Siguiente en Productos de prueba',
    })
    await user.click(next)
    expect(track.scrollLeft).toBe(200)
    expect(within(region).getByText('2 / 3')).toHaveAttribute(
      'aria-live',
      'polite',
    )
    track.focus()
    await user.keyboard('{ArrowRight}')
    expect(track.scrollLeft).toBe(400)
    expect(next).toBeDisabled()
    expect(
      within(region).getByRole('button', {
        name: 'Anterior en Productos de prueba',
      }),
    ).not.toBeDisabled()
  })
})

describe('Inicio comercial en mobile', () => {
  it('muestra exclusivamente los bloques aprobados en el orden indicado', () => {
    setViewport(390)
    renderHome()
    const main = within(screen.getByRole('main'))
    expect(
      main.getByText('Tenemos combos perfectos para tu evento ✦', {
        selector: '.sr-only',
      }),
    ).toBeInTheDocument()
    expect(
      main
        .getAllByRole('heading', { level: 2 })
        .map((heading) => heading.textContent),
    ).toEqual([
      'Tu evento, tu estilo.',
      'Destacados',
      'Encontrá el detalle ideal para tu evento',
      'La Casa del Detalle',
      '¿Organizás eventos? Trabajemos juntos',
      'Eventos para cada momento',
      'Hagamos algo especial',
    ])
    expect(
      main.getByRole('button', { name: 'Pausar franja comercial' }),
    ).toBeVisible()
    fireEvent.click(
      main.getByRole('button', { name: 'Pausar franja comercial' }),
    )
    expect(
      main.getByRole('button', { name: 'Reanudar franja comercial' }),
    ).toBeVisible()
  })

  it('muestra los seis destacados mobile con fotos y enlaces a sus fichas', () => {
    setViewport(390)
    renderHome()
    const section = within(screen.getByRole('region', { name: 'Destacados' }))
    const cards = section.getAllByRole('article')
    const expected = [
      ['Capitán de mesa', 'p-008-capitan-de-mesa'],
      ['Diarios personalizados', 'p-006-diarios-personalizados'],
      ['Vasos personalizados con vinilo', 'p-003-vasos-personalizados'],
      ['Difusores de auto', 'difusores-de-auto'],
      ['Álbum digital QR', 'album-digital-qr'],
      ['Save the date', 'p-014-save-the-date'],
    ]
    expect(
      cards.map((card) => within(card).getByRole('heading').textContent),
    ).toEqual(expected.map(([name]) => name))
    expect(
      cards.map((card) => within(card).getByRole('link').getAttribute('href')),
    ).toEqual(expected.map(([, slug]) => `/catalogo/producto/${slug}`))
    expect(section.getAllByRole('img')).toHaveLength(expected.length)
  })

  it('rota cada seis segundos, permite pausar, elegir y deslizar a mano', () => {
    vi.useFakeTimers()
    setViewport(390)
    renderHome()
    const banners = screen.getByRole('region', { name: 'Banners comerciales' })
    expect(
      Array.from(banners.querySelectorAll('img'), (image) =>
        image.getAttribute('src'),
      ),
    ).toEqual(['/media/home/banner1.webp', '/media/home/banner2.webp'])
    const slider = within(
      screen.getByRole('region', { name: 'Banners comerciales' }),
    )
    const details = slider.getByRole('button', {
      name: 'Mostrar Tu evento, tu estilo.',
    })
    const combos = slider.getByRole('button', {
      name: 'Mostrar Todo combina con tu gran día.',
    })
    expect(details).toHaveAttribute('aria-current', 'true')
    expect(slider.getAllByRole('link')).toHaveLength(1)
    expect(slider.getByRole('img')).toHaveAccessibleName(
      /detalles personalizados que hacen única tu celebración/,
    )
    expect(
      slider.getByRole('link', { name: 'Explorá el catálogo' }),
    ).toHaveAttribute('href', '/catalogo')
    act(() => vi.advanceTimersByTime(6_000))
    expect(combos).toHaveAttribute('aria-current', 'true')
    expect(slider.getAllByRole('link')).toHaveLength(1)
    expect(slider.getByRole('img')).toHaveAccessibleName(
      /creá una propuesta personalizada para tu evento/,
    )
    const whatsApp = slider.getByRole('link', {
      name: 'Cotizar por WhatsApp',
    })
    const url = new URL(whatsApp.getAttribute('href') ?? '')
    expect(url.pathname).toBe('/5491135939460')
    expect(url.searchParams.get('text')).toBe(
      '¡Hola! Me gustaría recibir información sobre los combos para eventos.',
    )

    fireEvent.click(slider.getByRole('button', { name: 'Pausar banners' }))
    act(() => vi.advanceTimersByTime(12_000))
    expect(combos).toHaveAttribute('aria-current', 'true')
    fireEvent.click(details)
    const stage = slider.getByRole('group', {
      name: 'Tu evento, tu estilo.',
    }).parentElement
    if (!stage) throw new Error('Falta la pista del slider')
    fireEvent.touchStart(stage, { touches: [{ clientX: 230, clientY: 55 }] })
    fireEvent.touchEnd(stage, {
      changedTouches: [{ clientX: 100, clientY: 52 }],
    })
    expect(combos).toHaveAttribute('aria-current', 'true')
    act(() => vi.advanceTimersByTime(6_000))
    expect(combos).toHaveAttribute('aria-current', 'true')
  })

  it('con movimiento reducido conserva el primer banner hasta que el usuario elige', () => {
    vi.useFakeTimers()
    setViewport(390, true)
    renderHome()
    act(() => vi.advanceTimersByTime(12_000))
    const slider = within(
      screen.getByRole('region', { name: 'Banners comerciales' }),
    )
    expect(
      slider.getByRole('button', { name: /Mostrar Tu evento/ }),
    ).toHaveAttribute('aria-current', 'true')
    expect(
      slider.queryByRole('button', { name: 'Pausar banners' }),
    ).not.toBeInTheDocument()
    fireEvent.click(
      slider.getByRole('button', { name: /Mostrar Todo combina/ }),
    )
    expect(
      slider.getByRole('heading', { name: 'Todo combina con tu gran día.' }),
    ).toBeVisible()
  })
})
