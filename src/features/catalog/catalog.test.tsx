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
import { afterEach, describe, it, expect, beforeEach, vi } from 'vitest'
import { orderStore } from '@/features/order/store'
import { getOrderRule } from '@/features/order/rules'
beforeEach(() => {
  orderStore.getState().clear()
  localStorage.clear()
})
afterEach(() => vi.unstubAllGlobals())
import original from '../../../docs/handoff/productos/PY01_catalogo_publico_v1.0.json'
import operative from '../../../docs/catalog/PY01_catalogo_operativo_v2.0.json'
import {
  catalog,
  getCategoryProducts,
  getCategoryPath,
  getProduct,
  getProductPath,
  getRelatedProducts,
  getProductMedia,
} from '@/data/catalog/catalog'
import { routes } from '@/routes/routes'
import { ProductGallery } from './components/ProductGallery'

function visit(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
  return router
}
describe('Integridad oficial', () => {
  it('refleja el mapa oficial y conserva los estados de publicación', () => {
    expect(catalog).toEqual(operative)
    expect(original.products).toHaveLength(14)
    expect(catalog.products).toHaveLength(55)
    expect(catalog.categories).toHaveLength(9)
    expect(new Set(catalog.products.map((product) => product.id)).size).toBe(55)
    expect(new Set(catalog.products.map((product) => product.slug)).size).toBe(
      55,
    )
    expect(
      catalog.products
        .flatMap(({ commercialId }) => (commercialId ? [commercialId] : []))
        .sort(),
    ).toEqual(original.products.map(({ id }) => id).sort())
    expect(
      catalog.products.filter(({ type }) => type === 'physical'),
    ).toHaveLength(51)
    expect(catalog.publicationReady).toBe(false)
    expect(catalog.products.every((product) => !product.publicationReady)).toBe(
      true,
    )
  })
  it('separa los kits antiresaca y conserva los datos previos aplicables', () => {
    expect(
      getCategoryProducts('CAT-07').map(({ id, name }) => [id, name]),
    ).toEqual([
      ['P-001', 'Kit antiresaca Bolsa'],
      ['kit-antiresaca-pillow', 'Kit antiresaca Pillow'],
      ['kit-antiresaca-craft', 'Kit antiresaca Kraft'],
      ['P-002', 'Kits de baño'],
    ])
    for (const kit of getCategoryProducts('CAT-07'))
      expect(kit.variants.options).toBeNull()
    expect(
      getProduct('P-004')?.variants.options?.map(({ label }) => label),
    ).toEqual(['Madera', 'Papel'])
    expect(
      getProduct('cajitas-o-bolsitas-con-dulces')?.variants.options?.map(
        ({ label }) => label,
      ),
    ).toEqual(['Bolsitas con gomitas'])
    for (const previous of original.products.filter(
      ({ id }) => id !== 'P-001',
    )) {
      const {
        name,
        categoryId,
        variants,
        description,
        selection,
        ...retained
      } = previous
      expect(getProduct(previous.id), `${name} · ${categoryId}`).toMatchObject(
        retained,
      )
      if (!['P-007', 'P-013', 'P-014'].includes(previous.id))
        expect(getProduct(previous.id)?.description).toEqual(description)
      if (previous.id !== 'P-002')
        expect(getProduct(previous.id)?.selection).toEqual(selection)
      if (previous.id !== 'P-004')
        expect(getProduct(previous.id)?.variants).toEqual(variants)
    }
  })
  it('preserva referencias, colecciones y modalidades', () => {
    const additionalProductsWithImages = new Set([
      'invitaciones-impresas',
      'invitaciones-digitales-en-formato-imagen',
      'conos',
      'bolsitas-de-arroz',
      'carteles-de-bienvenida',
      'encendedores',
      'carteles-colgantes',
      'carteles-de-cortejo',
      'raspaditas',
      'buzones-de-regalos',
      'llaveros-destapadores',
      'difusores-de-auto',
      'pulseras-vip',
      'latitas',
      'bolsitas-con-bombones-de-corazon',
      'tarjetas-con-bombon',
      'cajitas-o-bolsitas-con-dulces',
      'chocolatines',
      'perfuminas',
      'burbujeros',
      'menus',
      'scrunchies',
      'mini-champagne',
      'tic-tac',
      'album-qr',
      'kit-antiresaca-pillow',
      'kit-antiresaca-craft',
      'libro-de-firmas',
      'anotadores',
      'vasos-personalizados-con-strass',
    ])
    const gallerySizes = new Map([
      ['P-004', 2],
      ['P-007', 3],
      ['P-014', 3],
      ['invitaciones-impresas', 2],
      ['coronitas-con-bombones', 2],
    ])
    expect(
      catalog.categories.map((c) => getCategoryProducts(c.id).length),
    ).toEqual([5, 6, 5, 6, 16, 8, 4, 3, 2])
    for (const product of catalog.products) {
      expect(getRelatedProducts(product).map((related) => related.id)).toEqual(
        product.relatedProducts.ids,
      )
      expect(getProductMedia(product)).toHaveLength(
        gallerySizes.get(product.id) ??
          Number(
            Boolean(product.commercialId) ||
              additionalProductsWithImages.has(product.id),
          ),
      )
      expect(getOrderRule(product).kind).toBe(
        product.type === 'digital' ? 'service' : 'quantity',
      )
    }
    for (const collection of catalog.collections)
      for (const id of collection.productIds)
        expect(getProduct(id)).toBeDefined()
    expect(
      catalog.products
        .filter(({ type }) => type === 'digital')
        .map(({ id }) => id),
    ).toEqual([
      'P-014',
      'invitaciones-digitales-en-formato-imagen',
      'P-013',
      'album-qr',
    ])
    expect(
      catalog.products
        .filter(({ selection }) => selection.mode === 'tables_or_units')
        .map(({ id }) => id),
    ).toEqual(['P-012', 'P-008'])
    expect(getProduct('papeleria-completa')).toBeUndefined()
  })
})
describe('Catálogo y categorías', () => {
  it('muestra los dos vasos en su categoría con la foto del vaso con strass', () => {
    visit('/catalogo/categoria/vasos-personalizados')
    expect(
      screen.getByRole('heading', { level: 1, name: 'Vasos personalizados' }),
    ).toBeVisible()
    const cards = screen.getAllByRole('article')
    expect(
      cards.map((card) => within(card).getByRole('heading').textContent),
    ).toEqual([
      'Vasos personalizados con vinilo',
      'Vasos personalizados con strass',
    ])
    const vinylLink = screen.getByRole('link', {
      name: /Vasos personalizados con vinilo/,
    })
    expect(vinylLink).toHaveAttribute(
      'href',
      '/catalogo/producto/p-003-vasos-personalizados',
    )
    const strassLink = screen.getByRole('link', {
      name: /Vasos personalizados con strass/,
    })
    expect(strassLink.querySelector('img')).toHaveAttribute(
      'src',
      '/media/products/vasos-personalizados-con-strass.webp',
    )
  })

  it('comparte el enlace al catálogo completo aunque haya filtros activos', () => {
    const share = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', { share })
    visit('/catalogo?categoria=kits-para-eventos')
    fireEvent.click(screen.getByRole('button', { name: 'Compartir catálogo' }))
    expect(share).toHaveBeenCalledWith({
      title: 'Nuestro catálogo',
      url: 'https://www.lacasadeldetalle.com.ar/catalogo',
    })
  })

  it('abre los filtros, aplica las categorías elegidas y permite limpiarlas', () => {
    const router = visit('/catalogo')
    const main = within(screen.getByRole('main'))
    expect(
      main.getByRole('heading', { name: 'Nuestro catálogo', level: 1 }),
    ).toBeVisible()
    expect(main.getAllByRole('article')).toHaveLength(55)
    expect(
      main.queryByRole('link', { name: 'Ver categoría' }),
    ).not.toBeInTheDocument()
    expect(main.queryByRole('checkbox')).not.toBeInTheDocument()
    const trigger = main.getByRole('button', { name: 'Filtrar' })
    expect(trigger.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog')
    fireEvent.click(trigger)
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    const modal = main.getByRole('dialog', { name: 'Filtrar catálogo' })
    const filter = within(modal)
    expect(filter.getAllByRole('checkbox')).toHaveLength(9)
    fireEvent.click(filter.getByRole('checkbox', { name: 'Kits' }))
    fireEvent.keyDown(modal, { key: 'Escape' })
    expect(main.queryByRole('dialog')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
    expect(router.state.location.search).toBe('')
    fireEvent.click(trigger)
    expect(filter.getByRole('checkbox', { name: 'Kits' })).not.toBeChecked()
    fireEvent.click(filter.getByRole('checkbox', { name: 'Kits' }))
    fireEvent.click(filter.getByRole('checkbox', { name: 'Ceremonia' }))
    expect(main.getAllByRole('article')).toHaveLength(55)
    expect(router.state.location.search).toBe('')
    fireEvent.click(
      within(modal).getByRole('button', { name: 'Aplicar filtros' }),
    )
    expect(main.getAllByRole('article')).toHaveLength(10)
    expect(main.queryByRole('dialog')).not.toBeInTheDocument()
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(trigger).toHaveFocus()
    expect(
      new URLSearchParams(router.state.location.search).getAll('categoria'),
    ).toEqual(['kits-para-eventos', 'ceremonia'])
    fireEvent.click(trigger)
    expect(main.getByRole('checkbox', { name: 'Kits' })).toBeChecked()
    expect(main.getByRole('checkbox', { name: 'Ceremonia' })).toBeChecked()
    fireEvent.click(main.getByRole('button', { name: 'Limpiar filtros' }))
    expect(main.getAllByRole('article')).toHaveLength(55)
    expect(router.state.location.search).toBe('')
  })
  it('presenta un estado vacío para filtros desconocidos', () => {
    visit('/catalogo?categoria=inexistente')
    expect(
      screen.getByText('No hay productos para estos filtros'),
    ).toBeVisible()
    expect(screen.queryByRole('article')).toBeNull()
  })
  it.each(catalog.categories)('resuelve la categoría $name', (category) => {
    visit(getCategoryPath(category.id))
    expect(
      screen.getByRole('heading', { level: 1, name: category.name }),
    ).toBeVisible()
    expect(screen.getAllByRole('article')).toHaveLength(
      getCategoryProducts(category.id).length,
    )
    expect(
      within(screen.getByRole('main')).queryByRole('navigation', {
        name: 'Categorías del catálogo',
      }),
    ).not.toBeInTheDocument()
  })
  it.each(['share', 'clipboard'] as const)(
    'comparte la URL pública de la categoría con %s',
    async (method) => {
      const share = vi.fn().mockResolvedValue(undefined)
      const writeText = vi.fn().mockResolvedValue(undefined)
      vi.stubGlobal(
        'navigator',
        method === 'share' ? { share } : { clipboard: { writeText } },
      )
      visit('/catalogo/categoria/kits-para-eventos?ref=ejemplo')
      fireEvent.click(
        screen.getByRole('button', { name: 'Compartir categoría' }),
      )

      const url =
        'https://www.lacasadeldetalle.com.ar/catalogo/categoria/kits-para-eventos'
      if (method === 'share') {
        expect(share).toHaveBeenCalledWith({ title: 'Kits', url })
      } else {
        expect(await screen.findByText('Enlace copiado.')).toBeVisible()
        expect(writeText).toHaveBeenCalledWith(url)
      }
    },
  )
  it('muestra los productos de la categoría abierta y enlaza las otras ocho al final', () => {
    const router = visit('/')
    const categories = within(
      screen.getByRole('region', {
        name: 'Encontrá el detalle ideal para tu evento',
      }),
    )
    fireEvent.click(categories.getByRole('link', { name: /\bKits\b/ }))
    const main = within(screen.getByRole('main'))
    expect(router.state.location.pathname).toBe(
      '/catalogo/categoria/kits-para-eventos',
    )
    expect(main.getByText('Nuestro catálogo')).toBeVisible()
    expect(main.getByRole('heading', { name: 'Kits', level: 1 })).toBeVisible()
    expect(
      main.queryByText('Productos de esta categoría'),
    ).not.toBeInTheDocument()
    expect(main.queryByRole('searchbox')).not.toBeInTheDocument()
    const products = main.getAllByRole('article')
    expect(products).toHaveLength(4)
    const otherCategories = main.getByRole('navigation', {
      name: 'Explorá otras categorías',
    })
    expect(products.at(-1)?.compareDocumentPosition(otherCategories)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    )
    const otherLinks = within(otherCategories).getAllByRole('link')
    expect(otherLinks.map((link) => link.textContent)).toEqual(
      catalog.categories
        .filter(({ name }) => name !== 'Kits')
        .map(({ name }) => name),
    )
    for (const link of otherLinks) {
      expect(link.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
    }
    fireEvent.click(
      within(otherCategories).getByRole('link', { name: 'Cartelería' }),
    )
    expect(router.state.location.pathname).toBe(
      '/catalogo/categoria/carteleria',
    )
    expect(
      main.getByRole('heading', { name: 'Cartelería', level: 1 }),
    ).toBeVisible()
    expect(main.getAllByRole('article')).toHaveLength(5)
    expect(
      within(otherCategories).queryByRole('link', { name: 'Cartelería' }),
    ).not.toBeInTheDocument()
    expect(
      within(otherCategories).getByRole('link', { name: 'Kits' }),
    ).toBeVisible()
  })
  it('regresa al Inicio al usar Volver después de abrir una categoría', async () => {
    vi.spyOn(window.history, 'state', 'get').mockReturnValue({ idx: 1 })
    const router = visit('/')
    const categories = within(
      screen.getByRole('region', {
        name: 'Encontrá el detalle ideal para tu evento',
      }),
    )
    fireEvent.click(categories.getByRole('link', { name: 'Kits' }))
    const back = screen.getByRole('button', { name: 'Volver' })
    expect(back.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
    await act(() => fireEvent.click(back))
    expect(router.state.location.pathname).toBe('/')
    expect(
      screen.getByRole('region', {
        name: 'Encontrá el detalle ideal para tu evento',
      }),
    ).toBeVisible()
  })
  it('ofrece volver al catálogo al abrir directamente una categoría', () => {
    visit('/catalogo/categoria/carteleria')
    const back = screen.getByRole('link', { name: 'Volver al catálogo' })
    expect(back).toHaveAttribute('href', '/catalogo')
    expect(back.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })
  it('muestra el listado completo de souvenirs aunque llegue un parámetro de búsqueda anterior', () => {
    visit('/catalogo/categoria/souvenirs-personalizados?q=abanicos')
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(16)
  })
  it('ofrece Papelería completa como consulta personalizada sin agregar productos al pedido', () => {
    visit('/catalogo/categoria/papeleria-y-detalles-de-mesa')
    expect(screen.getAllByRole('article')).toHaveLength(6)
    const link = screen.getByRole('link', {
      name: 'Consultar por Papelería completa',
    })
    const url = new URL(link.getAttribute('href') ?? '')
    expect(url.host).toBe('wa.me')
    expect(url.searchParams.get('text')).toContain(
      'combinación personalizada de papelería completa',
    )
    expect(orderStore.getState().lines).toEqual([])
  })
})
describe('Fichas oficiales', () => {
  it.each([
    ['P-014', '¡Que nadie se pierda tu gran día!'],
    ['invitaciones-impresas', '¡La hacemos realidad!'],
    [
      'invitaciones-digitales-en-formato-imagen',
      'redes sociales o correo electrónico',
    ],
    ['P-013', 'Contamos con 5 opciones diferentes'],
    ['conos', 'Cantidad mínima: 15 unidades.'],
    [
      'bolsitas-de-arroz',
      'Incluye: bolsita de organza con arroz y etiqueta personalizada.',
    ],
    ['P-007', '¡Iluminá los momentos más especiales de tu celebración!'],
    ['encendedores', 'Consultanos por encendedores en color blanco o negro.'],
    ['panuelitos', '¡Para las lágrimas de felicidad!'],
  ])('muestra la descripción actualizada de %s en párrafos', (id, text) => {
    const product = getProduct(id)
    if (!product) throw new Error(`No existe ${id}`)
    visit(getProductPath(product))
    const description = screen.getByRole('heading', {
      name: 'Descripción',
    }).parentElement
    expect(description).toHaveTextContent(text)
    expect(description?.querySelectorAll('p').length).toBeGreaterThan(1)
  })

  it('ofrece una consulta por Save the date en tarjetas físicas', () => {
    visit('/catalogo/producto/p-014-save-the-date')
    expect(screen.getByText('Servicio digital')).toBeVisible()
    fireEvent.click(
      screen.getByRole('button', {
        name: 'Consultar por Save the date en tarjetas físicas',
      }),
    )
    const quote = screen.getByRole('link', { name: 'Consultar por WhatsApp' })
    const url = new URL(quote.getAttribute('href') ?? '')
    expect(url.searchParams.get('text')).toContain(
      'Save the date en tarjetas físicas',
    )
  })

  it.each(catalog.products)(
    'muestra $id $name con sus relacionados y sin precios ni cantidades inventadas',
    (product) => {
      visit(getProductPath(product))
      expect(
        screen.getByRole('heading', { level: 1, name: product.name }),
      ).toBeVisible()
      const related = screen.queryByRole('heading', {
        name: 'Productos relacionados',
      })?.parentElement
      if (product.relatedProducts.ids.length) {
        if (!related) throw new Error('Falta la sección relacionada')
        expect(within(related).getAllByRole('article')).toHaveLength(
          product.relatedProducts.ids.length,
        )
      } else expect(related).toBeUndefined()
      expect(screen.getByRole('heading', { name: 'Descripción' })).toBeVisible()
      const gallery = within(
        screen.getByRole('region', { name: `Galería de ${product.name}` }),
      )
      const media = getProductMedia(product)[0]
      if (!media) {
        expect(gallery.queryByText('Sin imagen')).not.toBeInTheDocument()
        const logo = gallery.getByAltText('')
        expect(logo).toHaveAttribute(
          'src',
          '/media/brand/lcdd-logo-transparente.webp',
        )
        expect(gallery.queryByRole('img')).not.toBeInTheDocument()
      } else {
        expect(gallery.getByRole('img', { name: media.alt })).toHaveAttribute(
          'src',
          media.src,
        )
      }

      const rule = getOrderRule(product)
      if (product.variants.required) {
        const presentations = screen.getByRole('navigation', {
          name: 'Presentaciones',
        })
        expect(within(presentations).getAllByRole('link')).toHaveLength(3)
        expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
      } else if (rule.kind === 'quantity') {
        const selector = screen.getByRole('combobox', { name: rule.label })
        expect(selector).toHaveValue('')
        if (!(selector instanceof HTMLSelectElement))
          throw new Error('Falta el selector de cantidades')
        const options = Array.from(selector.options)
        const smallRange =
          product.categoryId === 'CAT-03' || product.id === 'buzones-de-regalos'
        const startsAtOne =
          smallRange ||
          [
            'P-002',
            'libro-de-firmas',
            'fotolibro',
            'vasos-personalizados-con-strass',
          ].includes(product.id)
        expect(options[1]).toHaveTextContent(startsAtOne ? /^1$/ : /^10$/)
        expect(options.at(-1)).toHaveTextContent(smallRange ? /^10$/ : /^200$/)
      } else {
        expect(screen.getByText('Servicio digital')).toBeVisible()
        expect(screen.queryByRole('spinbutton')).toBeNull()
        expect(screen.queryByRole('combobox')).toBeNull()
      }
      expect(document.body.textContent).not.toMatch(
        /\$|ARS|comprar ahora|checkout|preliminar|pendiente de validación|\bP-\d{3}\b/i,
      )
      expect(
        screen.getByRole('navigation', { name: 'Ruta de navegación' }),
      ).toHaveTextContent(product.name)
    },
  )
  it.each([
    '/catalogo/producto/tarjetas-de-agradecimiento',
    '/catalogo/producto/tarjeta-de-agradecimiento-con-bombon',
  ])('redirige %s a la única ficha de Tarjetas con bombón', async (path) => {
    const router = visit(path)
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Tarjetas con bombón',
      }),
    ).toBeVisible()
    expect(router.state.location.pathname).toBe(
      '/catalogo/producto/tarjetas-con-bombon',
    )
    const breadcrumbs = within(
      screen.getByRole('navigation', { name: 'Ruta de navegación' }),
    )
    expect(
      breadcrumbs.getByRole('link', { name: 'Souvenirs dulces' }),
    ).toHaveAttribute('href', '/catalogo/categoria/souvenirs-dulces')
    expect(getProduct('tarjetas-de-agradecimiento')).toBeUndefined()
  })

  it('redirige enlaces antiguos por ID a la URL legible', async () => {
    const product = catalog.products[0]
    if (!product) throw new Error('Sin productos')
    const router = visit(`/catalogo/producto/${product.id}`)
    expect(
      await screen.findByRole('heading', { level: 1, name: product.name }),
    ).toBeVisible()
    expect(router.state.location.pathname).toBe(getProductPath(product))
  })
  it('comparte la URL pública de la presentación con el menú del dispositivo', async () => {
    const share = vi.fn().mockResolvedValue(undefined)
    const writeText = vi.fn()
    vi.stubGlobal('navigator', { share, clipboard: { writeText } })
    visit('/catalogo/producto/kit-antiresaca-pillow')
    fireEvent.click(screen.getByRole('button', { name: 'Compartir producto' }))
    await waitFor(() =>
      expect(share).toHaveBeenCalledWith({
        title: 'Kit antiresaca Pillow',
        url: 'https://www.lacasadeldetalle.com.ar/catalogo/producto/kit-antiresaca-pillow',
      }),
    )
    expect(writeText).not.toHaveBeenCalled()
  })
  it('copia el enlace de la opción elegida si el menú nativo no está disponible', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    visit('/catalogo/producto/p-004-abanicos-personalizados')
    fireEvent.change(screen.getByRole('combobox', { name: /Presentación/ }), {
      target: { value: 'madera' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Compartir producto' }))
    expect(await screen.findByText('Enlace copiado.')).toBeVisible()
    expect(writeText).toHaveBeenCalledWith(
      'https://www.lacasadeldetalle.com.ar/catalogo/producto/p-004-abanicos-personalizados?presentacion=madera',
    )
  })
  it('muestra un enlace seleccionable cuando no puede copiarlo', async () => {
    vi.stubGlobal('navigator', {})
    visit('/catalogo/producto/p-014-save-the-date')
    fireEvent.click(screen.getByRole('button', { name: 'Compartir producto' }))
    const input = await screen.findByRole('textbox', {
      name: 'Enlace del producto',
    })
    expect(input).toHaveValue(
      'https://www.lacasadeldetalle.com.ar/catalogo/producto/p-014-save-the-date',
    )
    expect(input).toHaveFocus()
  })
  it.each([
    ['/catalogo/producto/p-001-kit-antiresaca-bolsa', 'bolsa', 'Bolsa'],
    ['/catalogo/producto/p-015-kit-antiresaca-pillow', 'pillow', 'Pillow'],
    ['/catalogo/producto/p-016-kit-antiresaca-craft', 'craft', 'Kraft'],
    ['/catalogo/producto/p-001-kits-antiresaca/craft', 'craft', 'Kraft'],
    [
      '/catalogo/producto/p-001-kits-antiresaca?presentacion=pillow',
      'pillow',
      'Pillow',
    ],
  ])('lleva %s a su ficha independiente', async (path, variant, label) => {
    const router = visit(path)
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: `Kit antiresaca ${label}`,
      }),
    ).toBeVisible()
    expect(router.state.location.pathname).toBe(
      `/catalogo/producto/kit-antiresaca-${variant}`,
    )
    expect(
      screen.getByRole('combobox', { name: 'Cantidad de kits' }),
    ).toHaveValue('')
    expect(
      screen.queryByRole('combobox', { name: /Presentación/ }),
    ).not.toBeInTheDocument()
  })
  it('abre la categoría Kits para el enlace del kit genérico sin presentación', async () => {
    const router = visit('/catalogo/producto/p-001-kits-antiresaca')
    expect(
      await screen.findByRole('heading', { name: 'Kits', level: 1 }),
    ).toBeVisible()
    expect(router.state.location.pathname).toBe(
      '/catalogo/categoria/kits-para-eventos',
    )
  })
  it.each([
    'P-013',
    'P-014',
    'invitaciones-digitales-en-formato-imagen',
    'album-qr',
  ])('mantiene %s como servicio digital sin selector físico', (id) => {
    const product = catalog.products.find((p) => p.id === id)
    if (!product) throw new Error('Sin producto')
    visit(getProductPath(product))
    expect(screen.getByText('Servicio digital')).toBeVisible()
    expect(screen.queryByRole('combobox')).toBeNull()
  })
  it('reutiliza el mismo archivo de Save the date en catálogo, ficha y carrito', async () => {
    const product = getProduct('P-014')
    if (!product) throw new Error('Falta Save the date')
    const path = getProductPath(product)
    const source = '/media/products/save-the-date-botanico.webp'
    const router = visit('/catalogo?categoria=invitaciones')
    const card = within(screen.getByRole('main')).getByRole('link', {
      name: /Save the date/,
    })
    expect(within(card).getByRole('img')).toHaveAttribute('src', source)
    fireEvent.click(card)
    expect(router.state.location.pathname).toBe(path)
    const gallery = within(
      screen.getByRole('region', { name: 'Galería de Save the date' }),
    )
    const image = gallery.getByRole('img')
    expect(image).toHaveAttribute('src', source)
    expect(image).toHaveAttribute('width', '1135')
    expect(image).toHaveAttribute('height', '1600')
    fireEvent.click(screen.getByRole('button', { name: 'Agregar a mi pedido' }))
    await act(() => router.navigate('/arma-tu-pedido'))
    const selection = within(
      screen.getByRole('region', { name: 'Tu selección' }),
    )
    expect(selection.getByRole('img')).toHaveAttribute('src', source)
  }, 15_000)
  it('cambia la imagen de Abanicos personalizados según el material elegido', () => {
    visit('/catalogo/producto/p-004-abanicos-personalizados')
    const galleryImage = () =>
      within(
        screen.getByRole('region', {
          name: 'Galería de Abanicos personalizados',
        }),
      ).getByRole('img')
    const presentation = screen.getByRole('combobox', { name: /Presentación/ })
    expect(galleryImage()).toHaveAttribute(
      'src',
      '/media/products/abanicos-de-madera.webp',
    )
    fireEvent.change(presentation, { target: { value: 'papel' } })
    expect(galleryImage()).toHaveAttribute(
      'src',
      '/media/products/abanicos-personalizados.webp',
    )
  })
  it('muestra las fotos extra en la ficha y oculta el selector en productos con una sola foto', async () => {
    const user = userEvent.setup()
    const router = visit('/catalogo/producto/p-014-save-the-date')
    const gallery = within(
      screen.getByRole('region', { name: 'Galería de Save the date' }),
    )
    const thumbnails = within(
      gallery.getByRole('group', { name: 'Elegí una foto' }),
    )
    const first = thumbnails.getByRole('button', {
      name: 'Ver fotografía 1 de Save the date',
    })
    const last = thumbnails.getByRole('button', {
      name: 'Ver fotografía 3 de Save the date',
    })
    expect(thumbnails.getAllByRole('button')).toHaveLength(3)
    expect(first).toHaveAttribute('aria-pressed', 'true')
    expect(gallery.getByRole('status')).toHaveTextContent('Foto 1 de 3')

    await user.click(last)
    expect(gallery.getByRole('img')).toHaveAttribute(
      'src',
      '/media/products/save-the-date-tipografia-negra.webp',
    )
    expect(first).toHaveAttribute('aria-pressed', 'false')
    expect(last).toHaveAttribute('aria-pressed', 'true')
    expect(gallery.getByRole('status')).toHaveTextContent('Foto 3 de 3')

    await act(() => router.navigate('/catalogo/producto/encendedores'))
    const single = within(
      screen.getByRole('region', { name: 'Galería de Encendedores' }),
    )
    expect(single.getByRole('img')).toHaveAttribute(
      'src',
      '/media/products/encendedores-personalizados.webp',
    )
    expect(single.queryByRole('group')).not.toBeInTheDocument()
    expect(single.queryByRole('status')).not.toBeInTheDocument()
  })
  it.each([
    {
      slug: 'p-007-estrellitas',
      name: 'Estrellitas',
      cover: 'estrellitas-personalizadas-mariposas.webp',
      second: 'estrellitas-personalizadas.webp',
      count: 3,
    },
    {
      slug: 'invitaciones-impresas',
      name: 'Invitaciones impresas',
      cover: 'invitaciones-impresas-sellos-azules.webp',
      second: 'invitaciones-impresas-sobre-azul.webp',
      count: 2,
    },
  ])(
    'muestra la portada elegida de $name y permite ver la segunda foto',
    ({ slug, name, cover, second, count }) => {
      visit(`/catalogo/producto/${slug}`)
      const gallery = within(
        screen.getByRole('region', { name: `Galería de ${name}` }),
      )
      expect(gallery.getByRole('img')).toHaveAttribute(
        'src',
        `/media/products/${cover}`,
      )
      expect(gallery.getByRole('status')).toHaveTextContent(
        `Foto 1 de ${count}`,
      )
      fireEvent.click(
        gallery.getByRole('button', { name: `Ver fotografía 2 de ${name}` }),
      )
      expect(gallery.getByRole('img')).toHaveAttribute(
        'src',
        `/media/products/${second}`,
      )
    },
  )
  it('ofrece cantidad de tarjetas físicas y conserva el Álbum digital QR como servicio independiente', () => {
    visit('/catalogo/producto/p-011-carpa-qr')
    expect(
      screen.getByRole('combobox', { name: 'Cantidad de tarjetas' }),
    ).toHaveValue('')
    expect(
      screen.getByRole('button', { name: 'Agregar a mi pedido' }),
    ).toBeVisible()
    expect(
      screen.getByRole('heading', { level: 1, name: 'Tarjetas QR / Carpa QR' }),
    ).toBeVisible()
    expect(getProduct('P-011')?.type).toBe('physical')
    expect(getProduct('album-qr')?.type).toBe('digital')
  })
  it('muestra el Álbum digital QR en Invitaciones y conserva el enlace anterior', async () => {
    const router = visit('/catalogo/producto/album-qr')
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Álbum digital QR',
      }),
    ).toBeVisible()
    expect(router.state.location.pathname).toBe(
      '/catalogo/producto/album-digital-qr',
    )
    const breadcrumb = within(
      screen.getByRole('navigation', { name: 'Ruta de navegación' }),
    )
    expect(
      breadcrumb.getByRole('link', { name: 'Invitaciones' }),
    ).toHaveAttribute('href', '/catalogo/categoria/invitaciones')
    const gallery = within(
      screen.getByRole('region', { name: 'Galería de Álbum digital QR' }),
    )
    expect(gallery.getByRole('img')).toHaveAttribute(
      'src',
      '/media/products/album-digital-qr.webp',
    )
    expect(screen.getByText('Servicio digital')).toBeVisible()
    expect(
      screen.getByText('Todos los recuerdos de tu evento, en un solo lugar.', {
        selector: 'strong',
      }),
    ).toBeVisible()
    expect(
      screen.getByText(
        'El álbum estará disponible hasta 2 meses después del evento.',
      ),
    ).toBeVisible()
  })
  it('abre la ficha desde el encabezado sin desplazar la página al enfocar el título', async () => {
    visit('/catalogo?categoria=kits-para-eventos')
    const scrollTo = vi.spyOn(window, 'scrollTo')
    fireEvent.click(screen.getByRole('link', { name: /Kit antiresaca Pillow/ }))
    const title = screen.getByRole('heading', {
      name: 'Kit antiresaca Pillow',
      level: 1,
    })
    const scrollToTitle = vi.fn()
    title.scrollIntoView = scrollToTitle
    await waitFor(() => expect(title).toHaveFocus())
    expect(scrollTo).toHaveBeenCalledWith(0, 0)
    expect(scrollToTitle).not.toHaveBeenCalled()
    const add = screen.getByRole('button', { name: 'Agregar a mi pedido' })
    const consult = screen.getByRole('button', {
      name: 'Consultar por este producto',
    })
    expect(add.closest('.catalog-request')).toBe(consult.parentElement)
    expect(
      add.compareDocumentPosition(consult) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    const gallery = screen.getByRole('region', {
      name: 'Galería de Kit antiresaca Pillow',
    })
    expect(
      title.compareDocumentPosition(gallery) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    expect(
      gallery.compareDocumentPosition(
        screen.getByRole('heading', { name: 'Descripción' }),
      ) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    expect(
      within(gallery).getByRole('img', {
        name: /Cajas blancas de kit antiresaca Pillow/,
      }),
    ).toHaveAttribute(
      'src',
      '/media/products/kit-antiresaca-pillow-blanco.webp',
    )
  })
  it('agrega desde la ficha y permite revisar una selección real', async () => {
    const user = userEvent.setup()
    visit('/catalogo/producto/p-003-vasos-personalizados')
    await user.selectOptions(screen.getByRole('combobox'), '25')
    await user.click(
      screen.getByRole('button', { name: 'Agregar a mi pedido' }),
    )
    expect(
      screen.getByText('Producto agregado al carrito', { selector: 'p' }),
    ).toBeVisible()
    await user.click(screen.getByRole('link', { name: 'Ver mi pedido' }))
    await screen.findByRole('heading', { level: 1, name: 'Armá tu pedido' })
    expect(screen.getByRole('heading', { name: 'Tu selección' })).toBeVisible()
    expect(
      screen.getByRole('combobox', {
        name: 'Cantidad para Vasos personalizados con vinilo',
      }),
    ).toHaveValue('25')
    expect(
      JSON.parse(localStorage.getItem('lcdd:order') ?? '{}').lines,
    ).toHaveLength(1)
  })
  it.each([
    '/catalogo/producto/desconocido',
    '/catalogo/categoria/desconocida',
  ])('recupera %s sin inventar fichas', (path) => {
    visit(path)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      /no encontrad/,
    )
    expect(
      screen.getByRole('link', { name: 'Volver al catálogo' }),
    ).toHaveAttribute('href', '/catalogo')
  })
  it('permite cambiar fotografías locales por teclado', async () => {
    const user = userEvent.setup()
    render(
      <ProductGallery
        name="Prueba"
        images={[
          {
            src: '/prueba-a.png',
            alt: 'Primera toma',
            width: 480,
            height: 600,
          },
          {
            src: '/prueba-b.png',
            alt: 'Segunda toma',
            width: 480,
            height: 600,
          },
        ]}
      />,
    )
    await user.tab()
    await user.tab()
    await user.keyboard('{Enter}')
    expect(screen.getByAltText('Segunda toma')).toBeVisible()
    expect(
      screen.getByRole('button', { name: 'Ver fotografía 2 de Prueba' }),
    ).toHaveAttribute('aria-pressed', 'true')
  })
})

it('cotiza los tres kits como productos independientes y permite editar y quitar una línea', async () => {
  const router = visit('/catalogo/categoria/kits-para-eventos')
  const formats = [
    {
      name: 'Bolsa',
      id: 'P-001',
      image: 'kit-antiresaca-bolsa-personalizado.webp',
    },
    {
      name: 'Pillow',
      id: 'kit-antiresaca-pillow',
      image: 'kit-antiresaca-pillow-blanco.webp',
    },
    {
      name: 'Kraft',
      id: 'kit-antiresaca-craft',
      image: 'kit-antiresaca-craft-recorte.webp',
    },
  ]
  for (const [index, { name }] of formats.entries()) {
    if (index)
      await act(() => router.navigate('/catalogo/categoria/kits-para-eventos'))
    fireEvent.click(
      screen.getByRole('link', { name: new RegExp(`Kit antiresaca ${name}`) }),
    )
    expect(
      screen.getByRole('heading', { name: `Kit antiresaca ${name}`, level: 1 }),
    ).toBeVisible()
    expect(
      screen.queryByRole('combobox', { name: /Presentación/ }),
    ).not.toBeInTheDocument()
    fireEvent.change(
      screen.getByRole('combobox', { name: 'Cantidad de kits' }),
      {
        target: { value: String(index + 12) },
      },
    )
    fireEvent.click(screen.getByRole('button', { name: 'Agregar a mi pedido' }))
  }
  expect(
    screen.getByRole('link', {
      name: 'Armá tu pedido, 3 productos seleccionados',
    }),
  ).toBeVisible()
  expect(JSON.parse(localStorage.getItem('lcdd:order') ?? '{}').lines).toEqual(
    formats.map(({ id }, index) => ({
      productId: id,
      kind: 'quantity',
      quantity: index + 12,
    })),
  )
  await act(() => router.navigate('/arma-tu-pedido'))
  fireEvent.click(
    screen.getByRole('button', {
      name: 'Aumentar cantidad para kit antiresaca pillow',
    }),
  )
  expect(
    screen.getByRole('combobox', {
      name: 'Cantidad para Kit antiresaca Pillow',
    }),
  ).toHaveValue('14')
  for (const { name, image } of formats) {
    const item = screen
      .getByRole('heading', { name: `Kit antiresaca ${name}` })
      .closest('article')
    if (!item) throw new Error('Falta el producto en el pedido')
    expect(within(item).getByRole('img')).toHaveAttribute(
      'src',
      `/media/products/${image}`,
    )
  }
  const quote = screen.getByRole('link', { name: 'Cotizar pedido' })
  const message = new URL(quote.getAttribute('href') ?? '').searchParams.get(
    'text',
  )
  for (const [label, quantity] of [
    ['Bolsa', 12],
    ['Pillow', 14],
    ['Kraft', 14],
  ])
    expect(message).toContain(
      `Kit antiresaca ${label} — Cantidad de kits: ${quantity}`,
    )
  fireEvent.click(
    screen.getByRole('button', { name: 'Quitar Kit antiresaca Kraft' }),
  )
  expect(
    screen.queryByRole('button', { name: 'Quitar Kit antiresaca Kraft' }),
  ).not.toBeInTheDocument()
  expect(
    screen.getByRole('link', {
      name: 'Armá tu pedido, 2 productos seleccionados',
    }),
  ).toBeVisible()
}, 15_000)
