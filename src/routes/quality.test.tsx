import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest'
import { routes } from './routes'
import { catalog, getProductPath } from '@/data/catalog/catalog'
import {
  getCanonicalUrl,
  getPageMetadata,
  getStructuredData,
  indexablePaths,
  localRobots,
} from '@/config/seo'
import { siteConfig } from '@/config/site'
import { orderStore } from '@/features/order/store'
import { RouteErrorPage } from '@/pages/RouteErrorPage'
const cases = [
  { path: '/', label: 'Experiencias únicas para tu evento' },
  { path: '/catalogo', label: 'Catálogo' },
  { path: '/arma-tu-pedido', label: 'Armá tu pedido' },
  { path: '/cotizacion', label: 'Armá tu pedido' },
  ...catalog.categories.map((category) => ({
    path: `/catalogo/categoria/${category.slug}`,
    label: category.name,
  })),
  ...catalog.products.map((product) => ({
    path: getProductPath(product),
    label: product.name,
  })),
]
function visit(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
  return router
}
beforeEach(() => {
  orderStore.getState().clear()
  localStorage.clear()
})
afterEach(() => vi.restoreAllMocks())
describe('Rutas, metadatos y enlaces', () => {
  it('limita las URLs canónicas al contenido comercial de referencia', () => {
    const category = '/catalogo/categoria/kits-para-eventos'
    expect(indexablePaths).toContain(category)
    expect(getCanonicalUrl(category + '/')).toBe(
      `https://www.lacasadeldetalle.com.ar${category}`,
    )
    for (const path of [
      '/arma-tu-pedido',
      '/cotizacion',
      '/no-existe',
      '/catalogo/producto/p-016-kit-antiresaca-craft',
    ])
      expect(getCanonicalUrl(path)).toBeUndefined()
    expect(
      getStructuredData('/catalogo/producto/kit-antiresaca-craft'),
    ).toMatchObject({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { position: 1, name: 'Inicio' },
        { position: 2, name: 'Catálogo' },
        { position: 3, name: 'Kits' },
        { position: 4, name: 'Kit antiresaca Kraft' },
      ],
    })
  })
  it.each(['/nosotros', '/'])(
    'mantiene header y footer mientras carga una sección desde %s',
    async (initialPath) => {
      const root = routes[0]
      const editorial = root?.children?.find(
        (route) => route.path === '/nosotros',
      )
      if (!root?.children || typeof editorial?.lazy !== 'function')
        throw new Error('Falta la ruta de Nosotros')
      const load = editorial.lazy
      let release = () => {}
      const pending = new Promise<void>((resolve) => {
        release = resolve
      })
      const router = createMemoryRouter(
        [
          {
            ...root,
            children: root.children.map((route) =>
              route.path === '/nosotros'
                ? {
                    ...route,
                    lazy: async () => {
                      await pending
                      return load()
                    },
                  }
                : route,
            ),
          },
        ],
        { initialEntries: [initialPath] },
      )
      render(<RouterProvider router={router} />)
      let navigation: Promise<void> | undefined
      if (initialPath === '/') {
        act(() => {
          navigation = router.navigate('/nosotros')
        })
      }
      const header = screen.getByRole('banner')
      const footer = screen.getByRole('contentinfo')
      const main = within(screen.getByRole('main'))
      expect(header).toBeVisible()
      expect(footer).toBeVisible()
      const label = main.getByText('Cargando la página…')
      expect(label).toHaveClass('sr-only')
      expect(
        label.closest('[role="status"]')?.querySelector('.page-loader-ring'),
      ).toBeVisible()

      await act(async () => {
        release()
        await navigation
      })
      expect(
        await main.findByRole(
          'heading',
          { level: 1, name: 'Nosotros' },
          { timeout: 4_000 },
        ),
      ).toBeVisible()
      expect(main.queryByText('Cargando la página…')).not.toBeInTheDocument()
      expect(screen.getByRole('banner')).toBe(header)
      expect(screen.getByRole('contentinfo')).toBe(footer)
    },
  )

  it('normaliza la barra final sin alterar las rutas legibles', () => {
    expect(getPageMetadata('/catalogo/')).toEqual(getPageMetadata('/catalogo'))
    expect(getPageMetadata('/inspiracion/').kind).toBe('page')
    const product = catalog.products[0]
    if (!product) throw new Error('Sin producto')
    expect(getPageMetadata(getProductPath(product) + '/')).toEqual(
      getPageMetadata(getProductPath(product)),
    )
  })

  it.each(cases)(
    'mantiene H1 único y metadata local en $path',
    async ({ path, label }) => {
      visit(path)
      await screen.findByRole('heading', { level: 1 })
      await waitFor(() =>
        expect(document.title).toBe(`${label} | ${siteConfig.name}`),
      )
      expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
      expect(
        document.head.querySelectorAll('meta[name="description"]'),
      ).toHaveLength(1)
      expect(
        document.head.querySelector('meta[name="robots"]'),
      ).toHaveAttribute('content', localRobots)
      expect(
        document.head.querySelector('meta[property="og:locale"]'),
      ).toHaveAttribute('content', 'es_AR')
      expect(
        document.head.querySelector('meta[property="og:title"]'),
      ).toHaveAttribute('content', document.title)
      expect(
        document.head.querySelector('meta[name="twitter:title"]'),
      ).toHaveAttribute('content', document.title)
      expect(document.head.querySelector('link[rel="canonical"]')).toBeNull()
      for (const link of screen.getAllByRole('link')) {
        const href = link.getAttribute('href')
        if (!href?.startsWith('/') || href.startsWith('//')) continue
        expect(
          getPageMetadata(new URL(href, 'http://localhost').pathname).kind,
        ).not.toBe('not-found')
      }
    },
  )
  it.each([
    ['/inspiracion', 'Inspiración'],
    ['/nosotros', 'Nosotros'],
    ['/profesionales', 'Profesionales'],
  ])(
    'identifica %s como página editorial sin mostrar estados internos',
    async (path, label) => {
      visit(path)
      expect(
        await screen.findByRole('heading', { level: 1, name: label }),
      ).toBeVisible()
      expect(
        screen.queryByText(
          /contenido editorial propuesto|pendiente de validación/i,
        ),
      ).not.toBeInTheDocument()
      expect(getPageMetadata(path).kind).toBe('page')
    },
  )
  it.each([
    '/no-existe',
    '/catalogo/producto/no-existe',
    '/catalogo/categoria/no-existe',
  ])('no presenta %s como página válida', async (path) => {
    visit(path)
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent(
      /no encontrad/,
    )
    expect(getPageMetadata(path).kind).toBe('not-found')
    expect(document.head.querySelector('meta[name="robots"]')).toHaveAttribute(
      'content',
      localRobots,
    )
  })
  it('actualiza el título y el foco al entrar a una categoría', async () => {
    const user = userEvent.setup()
    visit('/')
    await user.click(screen.getByRole('link', { name: 'Explorá el catálogo' }))
    const heading = await screen.findByRole('heading', {
      name: 'Nuestro catálogo',
      level: 1,
    })
    await waitFor(() => expect(heading).toHaveFocus())
    const navigation = within(
      screen.getByRole('navigation', { name: 'Navegación principal' }),
    )
    await user.click(navigation.getByLabelText('Ver categorías'))
    await user.click(
      navigation.getByRole('link', { name: 'Souvenirs personalizados' }),
    )
    const category = await screen.findByRole('heading', {
      name: 'Souvenirs personalizados',
      level: 1,
    })
    await waitFor(() => expect(category).toHaveFocus())
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument()
    expect(document.title).toContain('Souvenirs personalizados')
  })
  it('enfoca Nuestro catálogo al entrar desde Inicio sin desplazar el encabezado', async () => {
    const scrollTo = vi.spyOn(window, 'scrollTo')
    visit('/')
    scrollTo.mockClear()
    fireEvent.click(screen.getByRole('link', { name: 'Explorá el catálogo' }))
    const heading = screen.getByRole('heading', {
      name: 'Nuestro catálogo',
      level: 1,
    })
    const scrollToHeading = vi.fn()
    heading.scrollIntoView = scrollToHeading
    await waitFor(() => expect(heading).toHaveFocus())
    expect(scrollTo).toHaveBeenCalledWith(0, 0)
    expect(scrollToHeading).not.toHaveBeenCalled()
  })
  it('mantiene el encabezado visible al navegar a Nosotros desde el menú mobile', async () => {
    const frames: FrameRequestCallback[] = []
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
      frames.push(callback)
      return frames.length
    })
    const router = visit('/')
    const scrollTo = vi.spyOn(window, 'scrollTo')
    fireEvent.click(screen.getByRole('button', { name: 'Abrir menú' }))
    fireEvent.click(
      within(
        screen.getByRole('navigation', { name: 'Navegación mobile' }),
      ).getByRole('link', { name: 'Nosotros' }),
    )
    const heading = await screen.findByRole(
      'heading',
      { name: 'Nosotros', level: 1 },
      { timeout: 4_000 },
    )
    const scrollToHeading = vi.fn()
    heading.scrollIntoView = scrollToHeading
    act(() => {
      for (const callback of frames) callback(0)
    })
    expect(router.state.location.pathname).toBe('/nosotros')
    expect(heading).toHaveFocus()
    expect(scrollTo).toHaveBeenCalledWith(0, 0)
    expect(scrollToHeading).not.toHaveBeenCalled()
  })
  it('no roba foco al usuario que ya está editando una cantidad en el pedido', async () => {
    const frames: FrameRequestCallback[] = []
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
      frames.push(callback)
      return frames.length
    })
    orderStore.getState().add('P-003', 20)
    const router = visit('/nosotros')
    await act(() => router.navigate('/arma-tu-pedido'))
    const quantity = await screen.findByRole('combobox', {
      name: 'Cantidad para Vasos personalizados con vinilo',
    })
    quantity.focus()
    act(() => {
      for (const callback of frames) callback(0)
    })
    expect(quantity).toHaveFocus()
  })
  it('muestra recuperación genérica sin revelar detalles internos', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    function Broken(): never {
      throw new Error('Dato interno privado que no debe mostrarse')
    }
    render(
      <RouterProvider
        router={createMemoryRouter([
          { path: '/', element: <Broken />, errorElement: <RouteErrorPage /> },
        ])}
      />,
    )
    expect(
      await screen.findByRole('heading', {
        name: 'No pudimos mostrar esta página',
      }),
    ).toBeVisible()
    expect(screen.queryByText(/Dato interno privado/)).toBeNull()
    expect(
      screen.getByRole('link', { name: 'Volver al catálogo' }),
    ).toHaveAttribute('href', '/catalogo')
    expect(document.head.querySelector('meta[name="robots"]')).toHaveAttribute(
      'content',
      localRobots,
    )
  })
  it('utiliza H2 para un pedido vacío y para las otras categorías', async () => {
    const router = visit('/arma-tu-pedido')
    expect(
      await screen.findByRole('heading', {
        name: 'Tu pedido está vacío',
        level: 2,
      }),
    ).toBeVisible()
    await act(() =>
      router.navigate('/catalogo/categoria/kits-para-eventos?q=inexistente'),
    )
    expect(
      screen.getByRole('heading', {
        name: 'Explorá otras categorías',
        level: 2,
      }),
    ).toBeVisible()
    expect(
      within(screen.getByRole('main')).getAllByRole('heading', { level: 1 }),
    ).toHaveLength(1)
  })
})
