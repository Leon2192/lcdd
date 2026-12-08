import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { routes } from '@/routes/routes'
import { orderStore } from './store'
import { ORDER_STORAGE_KEY } from './persistence'
function visit(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
  return router
}
beforeEach(() => {
  orderStore.getState().clear()
  localStorage.clear()
  vi.restoreAllMocks()
})
describe('Recorrido de pedido y cotización', () => {
  it('mueve Buzón de regalo a Decoración y complementos y cotiza de 1 a 10 unidades', async () => {
    const router = visit('/catalogo/categoria/decoracion-y-complementos')
    const category = within(screen.getByRole('main'))
    expect(
      category.getByRole('heading', { name: 'Decoración y complementos' }),
    ).toBeVisible()
    expect(category.getAllByRole('article')).toHaveLength(3)
    expect(
      category.getByRole('link', { name: /Libro de firmas/ }),
    ).toHaveAttribute('href', '/catalogo/producto/libro-de-firmas')
    expect(category.getByRole('link', { name: /Fotolibro/ })).toHaveAttribute(
      'href',
      '/catalogo/producto/fotolibro',
    )
    fireEvent.click(category.getByRole('link', { name: /Buzón de regalo/ }))
    expect(router.state.location.pathname).toBe(
      '/catalogo/producto/buzon-de-regalo',
    )
    const selector = screen.getByRole('combobox', {
      name: 'Cantidad de unidades',
    })
    expect(
      within(selector)
        .getAllByRole('option')
        .slice(1)
        .map((option) => option.textContent),
    ).toEqual(Array.from({ length: 10 }, (_, index) => String(index + 1)))
    expect(orderStore.getState().add('buzones-de-regalos', 11)).toBe('invalid')
    fireEvent.change(selector, { target: { value: '1' } })
    fireEvent.click(screen.getByRole('button', { name: 'Agregar a mi pedido' }))
    await act(() => router.navigate('/arma-tu-pedido'))
    const quote = screen.getByRole('link', { name: 'Cotizar pedido' })
    const message = () =>
      new URL(quote.getAttribute('href') ?? '').searchParams.get('text')
    expect(message()).toContain('Buzón de regalo — Cantidad de unidades: 1')
    fireEvent.change(
      screen.getByRole('combobox', { name: 'Cantidad para Buzón de regalo' }),
      {
        target: { value: '10' },
      },
    )
    expect(message()).toContain('Buzón de regalo — Cantidad de unidades: 10')
  })

  it('conserva un Buzón de regalo guardado y pide ajustar cantidades mayores a diez', async () => {
    orderStore.setState({
      lines: [
        { productId: 'buzones-de-regalos', kind: 'quantity', quantity: 20 },
      ],
    })
    const router = visit('/catalogo/producto/buzones-de-regalos')
    await screen.findByRole('heading', { name: 'Buzón de regalo', level: 1 })
    expect(router.state.location.pathname).toBe(
      '/catalogo/producto/buzon-de-regalo',
    )
    await act(() => router.navigate('/arma-tu-pedido'))
    const selector = screen.getByRole('combobox', {
      name: 'Cantidad para Buzón de regalo',
    })
    expect(selector).toHaveValue('20')
    expect(selector).toHaveAccessibleDescription(
      'Elegí una cantidad del 1 al 10 para cotizar.',
    )
    expect(screen.queryByRole('link', { name: 'Cotizar pedido' })).toBeNull()
    fireEvent.change(selector, { target: { value: '10' } })
    expect(screen.getByRole('link', { name: 'Cotizar pedido' })).toBeVisible()
  })

  it('orienta al catálogo con pedido vacío y evita cotización vacía', async () => {
    const router = visit('/cotizacion')
    await screen.findByRole(
      'heading',
      { name: 'Armá tu pedido', level: 1 },
      { timeout: 4_000 },
    )
    expect(router.state.location.pathname).toBe('/arma-tu-pedido')
    expect(screen.getByText('Tu pedido está vacío')).toBeVisible()
    expect(screen.queryByRole('link', { name: 'Cotizar pedido' })).toBeNull()
    expect(
      screen.getByRole('link', { name: 'Explorar catálogo' }),
    ).toHaveAttribute('href', '/catalogo')
  })
  it('no inventa una cantidad inicial y muestra errores sin agregar', async () => {
    const user = userEvent.setup()
    visit('/catalogo/producto/p-003-vasos-personalizados')
    const quantity = screen.getByRole('combobox')
    expect(quantity).toHaveValue('')
    await user.click(
      screen.getByRole('button', { name: 'Agregar a mi pedido' }),
    )
    expect(screen.getByText(/Elegí una cantidad del 10 al 200/)).toBeVisible()
    expect(quantity).toHaveAttribute('aria-invalid', 'true')
    expect(orderStore.getState().lines).toEqual([])
    const choices = within(quantity)
      .getAllByRole('option')
      .filter((option) => !option.hasAttribute('disabled'))
    expect(choices.map((option) => option.textContent)).toEqual(
      Array.from({ length: 191 }, (_, index) => String(index + 10)),
    )
    await user.click(
      screen.getByRole('button', { name: 'Agregar a mi pedido' }),
    )
    expect(orderStore.getState().lines).toEqual([])
  })
  it('agrega, informa repetidos y actualiza el indicador del header', async () => {
    const user = userEvent.setup()
    visit('/catalogo/producto/p-003-vasos-personalizados')
    await user.selectOptions(screen.getByRole('combobox'), '20')
    await user.click(
      screen.getByRole('button', { name: 'Agregar a mi pedido' }),
    )
    expect(
      screen.getByRole('link', {
        name: 'Armá tu pedido, 1 producto seleccionado',
      }),
    ).toHaveAttribute('href', '/arma-tu-pedido')
    await user.selectOptions(screen.getByRole('combobox'), '30')
    await user.click(
      screen.getByRole('button', { name: 'Agregar a mi pedido' }),
    )
    expect(screen.getByText(/Este producto ya está en tu pedido/)).toBeVisible()
    expect(orderStore.getState().lines[0]?.quantity).toBe(20)
    expect(orderStore.getState().lines).toHaveLength(1)
  })
  it('acompaña la selección durante la navegación y permite abrir el carrito', async () => {
    const router = visit('/catalogo/producto/p-014-save-the-date')
    const dockName = 'Resumen rápido del carrito'
    expect(screen.queryByRole('link', { name: 'Ver carrito' })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Agregar a mi pedido' }))
    const dock = screen.getByRole('complementary', { name: dockName })
    expect(within(dock).getByText('1 producto')).toBeVisible()

    await act(() => router.navigate('/nosotros'))
    const link = within(
      screen.getByRole('complementary', { name: dockName }),
    ).getByRole('link', { name: 'Ver carrito' })
    fireEvent.click(link)
    expect(
      await screen.findByRole('heading', { name: 'Armá tu pedido', level: 1 }),
    ).toBeVisible()
    expect(screen.queryByRole('complementary', { name: dockName })).toBeNull()
    expect(screen.getByRole('heading', { name: 'Save the date' })).toBeVisible()

    fireEvent.click(
      screen.getByRole('button', { name: 'Quitar Save the date' }),
    )
    await act(() => router.navigate('/nosotros'))
    expect(screen.queryByRole('link', { name: 'Ver carrito' })).toBeNull()
  })
  it('permite seleccionar servicios, editar cantidades y quitar líneas', async () => {
    const user = userEvent.setup()
    orderStore.getState().add('P-003', 20)
    visit('/catalogo/producto/p-013-invitaciones-digitales')
    expect(screen.queryByRole('combobox')).toBeNull()
    await user.click(
      screen.getByRole('button', { name: 'Agregar a mi pedido' }),
    )
    await user.click(screen.getByRole('link', { name: 'Ver mi pedido' }))
    await screen.findByRole(
      'heading',
      { level: 1, name: 'Armá tu pedido' },
      { timeout: 4_000 },
    )
    expect(orderStore.getState().lines).toHaveLength(2)
    const selection = within(
      screen.getByRole('region', { name: 'Tu selección' }),
    )
    expect(selection.getAllByRole('combobox')).toHaveLength(1)
    await user.click(
      screen.getByRole('button', {
        name: 'Aumentar cantidad para vasos personalizados con vinilo',
      }),
    )
    expect(selection.getByRole('combobox')).toHaveValue('21')
    await user.click(
      screen.getByRole('button', { name: 'Quitar Invitaciones digitales web' }),
    )
    expect(orderStore.getState().lines).toHaveLength(1)
    await user.click(
      screen.getByRole('button', {
        name: 'Quitar Vasos personalizados con vinilo',
      }),
    )
    expect(screen.getByText('Tu pedido está vacío')).toBeVisible()
  })
  it('pide confirmación al vaciar y permite conservar la selección', async () => {
    const user = userEvent.setup()
    orderStore.getState().add('P-003', 20)
    visit('/arma-tu-pedido')
    await screen.findByRole('heading', { level: 1, name: 'Armá tu pedido' })
    await user.click(screen.getByRole('button', { name: 'Vaciar pedido' }))
    await user.click(screen.getByRole('button', { name: 'Conservar pedido' }))
    expect(orderStore.getState().lines).toHaveLength(1)
    await user.click(screen.getByRole('button', { name: 'Vaciar pedido' }))
    await user.click(screen.getByRole('button', { name: 'Sí, vaciar pedido' }))
    expect(orderStore.getState().lines).toHaveLength(0)
    expect(localStorage.getItem(ORDER_STORAGE_KEY)).toBeNull()
    expect(screen.getByText('Tu pedido está vacío')).toBeVisible()
  })
  it('cotiza desde el pedido con la cantidad actual y conserva la selección', async () => {
    const user = userEvent.setup()
    orderStore.getState().add('P-003', 20)
    orderStore.getState().add('P-014', null)
    const router = visit('/arma-tu-pedido')
    const quote = await screen.findByRole(
      'link',
      { name: 'Cotizar pedido' },
      { timeout: 4_000 },
    )
    const summary = screen.getByRole('region', { name: 'Resumen de tu pedido' })
    const clear = screen.getByRole('button', { name: 'Vaciar pedido' })
    const products = screen.getByRole('link', { name: 'Ver más productos' })
    expect(
      clear.compareDocumentPosition(summary) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    expect(clear.parentElement).toBe(products.parentElement)
    expect(clear.parentElement).toBe(quote.parentElement)
    expect(quote.previousElementSibling).toBe(clear)
    expect(
      screen.queryByRole('navigation', { name: 'Etapas de la solicitud' }),
    ).not.toBeInTheDocument()
    expect(
      screen
        .getByText('Agregar datos del evento (opcional)')
        .closest('details'),
    ).not.toHaveAttribute('open')
    await user.click(
      screen.getByRole('button', {
        name: 'Aumentar cantidad para vasos personalizados con vinilo',
      }),
    )
    const url = new URL(quote.getAttribute('href') ?? '')
    expect(url.origin).toBe('https://wa.me')
    expect(url.pathname).toBe('/5491135939460')
    const message = url.searchParams.get('text')
    expect(message).toContain(
      'Vasos personalizados con vinilo — Cantidad de unidades: 21',
    )
    expect(message).toContain('Save the date — Servicio digital')
    expect(message).not.toContain('Datos del evento')
    const stored = localStorage.getItem(ORDER_STORAGE_KEY)
    quote.addEventListener('click', (event) => event.preventDefault(), {
      once: true,
    })
    await user.click(quote)
    expect(router.state.location.pathname).toBe('/arma-tu-pedido')
    expect(localStorage.getItem(ORDER_STORAGE_KEY)).toBe(stored)
    expect(orderStore.getState().lines).toHaveLength(2)
  })
  it('ofrece selección manual del texto en la consulta de producto si falla el portapapeles', async () => {
    const user = userEvent.setup()
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(
      new Error('Denied'),
    )
    visit('/catalogo/producto/p-003-vasos-personalizados')
    await user.click(
      screen.getByRole('button', { name: 'Consultar por este producto' }),
    )
    const message = screen.getByRole('textbox', { name: 'Mensaje de consulta' })
    await user.click(screen.getByRole('button', { name: 'Copiar mensaje' }))
    expect(screen.getByText(/No pudimos copiar automáticamente/)).toBeVisible()
    expect(message).toHaveFocus()
    expect(orderStore.getState().lines).toHaveLength(0)
  })
  it('usa el selector de 1 a 10 para Cartelería y cotiza con datos opcionales del evento', async () => {
    const router = visit('/catalogo/producto/carteles-de-bienvenida')
    const field = screen.getByRole('combobox', { name: 'Cantidad de unidades' })
    const add = screen.getByRole('button', { name: 'Agregar a mi pedido' })
    const quantities = Array.from({ length: 10 }, (_, index) =>
      String(index + 1),
    )
    expect(
      within(field)
        .getAllByRole('option')
        .slice(1)
        .map((option) => option.textContent),
    ).toEqual(quantities)
    fireEvent.click(add)
    expect(screen.getByText('Elegí una cantidad del 1 al 10.')).toBeVisible()
    fireEvent.change(field, { target: { value: '1' } })
    fireEvent.click(add)
    expect(orderStore.getState().add('album-qr', null)).toBe('added')
    await act(() => router.navigate('/arma-tu-pedido'))
    const quantity = screen.getByRole('combobox', {
      name: 'Cantidad para Carteles de bienvenida',
    })
    expect(quantity).toHaveValue('1')
    expect(
      within(quantity)
        .getAllByRole('option')
        .map((option) => option.textContent),
    ).toEqual(quantities)
    fireEvent.change(quantity, { target: { value: '10' } })
    fireEvent.click(screen.getByText('Agregar datos del evento (opcional)'))
    fireEvent.change(screen.getByLabelText('Tu nombre (opcional)'), {
      target: { value: 'Alex' },
    })
    fireEvent.change(screen.getByLabelText('Localidad (opcional)'), {
      target: { value: 'Córdoba' },
    })
    const quote = screen.getByRole('link', { name: 'Cotizar pedido' })
    const message = new URL(quote.getAttribute('href') ?? '').searchParams.get(
      'text',
    )
    expect(message).toContain(
      'Carteles de bienvenida — Cantidad de unidades: 10',
    )
    expect(message).toContain('Álbum digital QR — Servicio digital')
    expect(message).toContain('Nombre: Alex')
    expect(message).toContain('Localidad: Córdoba')
    const stored = localStorage.getItem(ORDER_STORAGE_KEY)
    expect(stored).not.toMatch(/Alex|Córdoba/)
    expect(router.state.location.pathname).toBe('/arma-tu-pedido')
  })
  it.each([
    ['p-011-carpa-qr', 'Tarjetas QR / Carpa QR', 'Cantidad de tarjetas'],
    ['p-008-capitan-de-mesa', 'Capitán de mesa', 'Cantidad'],
    ['p-012-numeros-de-mesa', 'Números de mesa', 'Cantidad'],
  ])(
    'permite agregar y cotizar %s sin perder la consulta directa',
    async (slug, name, label) => {
      const user = userEvent.setup()
      visit(`/catalogo/producto/${slug}`)
      expect(
        screen.getByRole('button', { name: 'Consultar por este producto' }),
      ).toBeVisible()
      const selector = screen.getByRole('combobox', { name: label })
      expect(selector).toHaveValue('')
      await user.selectOptions(selector, '30')
      await user.click(
        screen.getByRole('button', { name: 'Agregar a mi pedido' }),
      )
      await user.click(screen.getByRole('link', { name: 'Ver mi pedido' }))
      const quote = await screen.findByRole(
        'link',
        { name: 'Cotizar pedido' },
        { timeout: 4_000 },
      )
      expect(
        screen.getByRole('combobox', { name: `Cantidad para ${name}` }),
      ).toHaveValue('30')
      expect(
        new URL(quote.getAttribute('href') ?? '').searchParams.get('text'),
      ).toContain(`${name} — ${label}: 30`)
      expect(orderStore.getState().lines).toHaveLength(1)
    },
  )
  it('conserva la selección al continuar explorando y no muestra importes', async () => {
    const user = userEvent.setup()
    orderStore.getState().add('P-003', 20)
    const router = visit('/arma-tu-pedido')
    await screen.findByRole('heading', { level: 1, name: 'Armá tu pedido' })
    expect(document.body.textContent).not.toMatch(
      /\$|subtotal|total monetario|checkout/i,
    )
    await user.click(screen.getByRole('link', { name: 'Ver más productos' }))
    expect(router.state.location.pathname).toBe('/catalogo')
    expect(orderStore.getState().lines).toHaveLength(1)
    expect(
      screen.getByRole('link', {
        name: 'Armá tu pedido, 1 producto seleccionado',
      }),
    ).toBeVisible()
  })
})
