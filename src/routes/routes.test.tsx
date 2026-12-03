import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { navigation } from '@/config/navigation'
import { siteConfig } from '@/config/site'
import { routes } from '@/routes/routes'

function renderRoute(path = '/') {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
  return router
}

describe('Rutas y estructura pública', () => {
  it.each(navigation)(
    'resuelve $path con el título $label',
    async ({ path, label }) => {
      renderRoute(path)
      expect(
        await screen.findByRole('heading', {
          name:
            path === '/'
              ? 'La Casa del Detalle'
              : path === '/catalogo'
                ? 'Todos nuestros productos'
                : label,
          level: 1,
        }),
      ).toBeVisible()
      expect(
        screen.getByRole('navigation', { name: 'Navegación principal' }),
      ).toBeVisible()
      if (path !== '/arma-tu-pedido') {
        expect(
          within(
            screen.getByRole('navigation', { name: 'Navegación principal' }),
          ).getByRole('link', { name: label }),
        ).toHaveAttribute('aria-current', 'page')
      } else {
        expect(
          screen.getByRole('link', {
            name: 'Armá tu pedido, 0 productos seleccionados',
          }),
        ).toHaveAttribute('href', '/arma-tu-pedido')
      }
    },
  )

  it.each([
    ['/catalogo/categoria/ejemplo', 'Categoría no encontrada'],
    ['/catalogo/producto/ejemplo', 'Producto no encontrado'],
  ])('resuelve la ruta dinámica %s', (path, title) => {
    renderRoute(path)
    expect(screen.getByRole('heading', { name: title })).toBeVisible()
  })

  it.each([
    [
      'detalles-de-mesa',
      '/catalogo/categoria/papeleria-y-detalles-de-mesa',
      'Papelería y detalles de mesa',
    ],
    [
      'invitaciones-digitales',
      '/catalogo/categoria/invitaciones',
      'Invitaciones',
    ],
    [
      'experiencias-y-detalles-para-eventos',
      '/catalogo',
      'Todos nuestros productos',
    ],
  ])(
    'redirige la categoría anterior %s a su destino compatible',
    async (slug, path, name) => {
      const router = renderRoute(`/catalogo/categoria/${slug}`)
      expect(
        await screen.findByRole('heading', { name, level: 1 }),
      ).toBeVisible()
      expect(router.state.location.pathname).toBe(path)
    },
  )

  it('permite navegar desde inicio al catálogo', async () => {
    const user = userEvent.setup()
    const router = renderRoute()
    await user.click(
      within(
        screen.getByRole('navigation', { name: 'Navegación principal' }),
      ).getByRole('link', { name: 'Catálogo' }),
    )
    expect(router.state.location.pathname).toBe('/catalogo')
    expect(
      screen.getByRole('heading', { name: 'Todos nuestros productos' }),
    ).toBeVisible()
  })

  it('permite recuperar una dirección inexistente', async () => {
    const user = userEvent.setup()
    renderRoute('/no-existe')
    expect(
      screen.getByRole('heading', { name: 'Página no encontrada' }),
    ).toBeVisible()
    await user.click(screen.getByRole('link', { name: 'Volver al inicio' }))
    expect(
      screen.getByRole('heading', {
        name: 'La Casa del Detalle',
        level: 1,
      }),
    ).toBeVisible()
  })

  it('muestra contactos oficiales y habilita el acceso internacional con una acción explícita', async () => {
    renderRoute()
    expect(
      screen.getByRole('link', { name: siteConfig.contact.email }),
    ).toHaveAttribute('href', `mailto:${siteConfig.contact.email}`)
    expect(
      screen.getByRole('button', {
        name: `WhatsApp: ${siteConfig.contact.whatsapp.displayNumber}`,
      }),
    ).toBeVisible()
    const user = userEvent.setup()
    await user.click(
      screen.getByRole('button', {
        name: `WhatsApp: ${siteConfig.contact.whatsapp.displayNumber}`,
      }),
    )
    expect(
      screen.getByRole('link', { name: 'Conversar por WhatsApp' }),
    ).toHaveAttribute(
      'href',
      `https://wa.me/${siteConfig.contact.whatsapp.internationalNumber}`,
    )
  })
  it('mantiene WhatsApp flotante al navegar y permite activarlo con teclado', async () => {
    const user = userEvent.setup()
    const router = renderRoute('/catalogo')
    const name = 'Consultanos por WhatsApp (abre una pestaña nueva)'
    const link = screen.getByRole('link', { name })
    const url = new URL(link.getAttribute('href') ?? '')
    expect(url.origin).toBe('https://wa.me')
    expect(url.pathname).toBe('/5491135939460')
    expect(url.searchParams.get('text')).toBe(
      '¡Hola! Me gustaría recibir más información sobre los productos de La Casa del Detalle.',
    )
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    expect(link.querySelector('[data-icon="whatsapp"]')).not.toBeNull()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    const activated = vi.fn((event: Event) => event.preventDefault())
    link.addEventListener('click', activated)
    link.focus()
    expect(link).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(activated).toHaveBeenCalledOnce()
    expect(router.state.location.pathname).toBe('/catalogo')
    await user.click(
      screen.getByRole('link', {
        name: 'Armá tu pedido, 0 productos seleccionados',
      }),
    )
    await screen.findByRole('heading', { level: 1, name: 'Armá tu pedido' })
    expect(screen.getByRole('link', { name })).toBe(link)
  })

  it('ofrece la demo solo como ruta de desarrollo y fuera de la navegación comercial', async () => {
    renderRoute('/__dev/design-system')
    expect(
      await screen.findByRole('heading', {
        name: 'Biblioteca visual',
        level: 1,
      }),
    ).toBeVisible()
    expect(
      screen.queryByRole('link', { name: 'Sistema de diseño' }),
    ).not.toBeInTheDocument()
    expect(screen.getAllByText('Sin imagen').length).toBeGreaterThan(0)
  })
})
