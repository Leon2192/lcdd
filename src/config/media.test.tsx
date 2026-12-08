import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, it, expect } from 'vitest'
import { visualAssets } from './media'
import type { LocalImage } from './media'
import { HomeMedia } from '@/features/home/components/HomeMedia'
import { HomeCategories } from '@/features/home/components/HomeCategories'
import { catalog, getProductMedia } from '@/data/catalog/catalog'
import { Brand } from '@/components/brand/Brand'
import { Header } from '@/components/layout/Header'
const initial = { ...visualAssets }
const fixture: LocalImage = {
  src: '/media/test-only.webp',
  alt: 'Recurso de prueba',
  width: 1200,
  height: 900,
}

beforeEach(() => {
  visualAssets.logo = null
  visualAssets.home = {}
  visualAssets.categories = {}
  visualAssets.products = {}
  visualAssets.variantImages = {}
  visualAssets.collections = {}
})
afterEach(() => {
  visualAssets.logo = initial.logo
  visualAssets.home = initial.home
  visualAssets.products = initial.products
  visualAssets.variantImages = initial.variantImages
  visualAssets.collections = initial.collections
  visualAssets.categories = initial.categories
})
describe('Integración local de recursos aprobados', () => {
  it('mantiene placeholders mientras no existan fotografías', () => {
    render(<HomeMedia slot="hero" />)
    expect(screen.queryByRole('img')).toBeNull()
    expect(screen.getByText('Sin imagen')).toBeVisible()
  })
  it('incorpora Hero por registro sin reconstruir componente ni cargarlo diferido', () => {
    visualAssets.home = { hero: fixture }
    render(<HomeMedia slot="hero" priority />)
    const image = screen.getByRole('img')
    expect(image).toHaveAttribute('src', fixture.src)
    expect(image).toHaveAttribute('width', '1200')
    expect(image).toHaveAttribute('height', '900')
    expect(image).toHaveAttribute('loading', 'eager')
    expect(image).toHaveAttribute('fetchpriority', 'high')
  })
  it('mantiene el texto alternativo accesible mientras la imagen carga y al mostrarla', () => {
    render(<HomeMedia image={fixture} />)
    const image = screen.getByRole('img', { name: fixture.alt })
    expect(image.parentElement).toHaveAttribute('data-image-status', 'loading')
    expect(screen.queryByText('Sin imagen')).toBeNull()
    fireEvent.load(image)
    expect(image.parentElement).toHaveAttribute('data-image-status', 'ready')
    expect(image).toHaveAccessibleName(fixture.alt)
  })
  it('usa un respaldo visual al fallar y vuelve a esperar si cambia la imagen', () => {
    const { rerender } = render(<HomeMedia image={fixture} />)
    const image = screen.getByRole('img', { name: fixture.alt })
    fireEvent.error(image)
    expect(image.parentElement).toHaveAttribute('data-image-status', 'failed')
    expect(image.nextElementSibling).toHaveAttribute('aria-hidden', 'true')
    expect(screen.queryByText('Sin imagen')).toBeNull()
    rerender(
      <HomeMedia image={{ ...fixture, src: '/media/otra-imagen.webp' }} />,
    )
    expect(screen.getByRole('img').parentElement).toHaveAttribute(
      'data-image-status',
      'loading',
    )
  })
  it('usa el recurso local del logo y presenta las categorías de Inicio con iconos', () => {
    visualAssets.logo = fixture
    visualAssets.categories = { 'CAT-07': fixture }
    render(
      <MemoryRouter>
        <Brand />
        <HomeCategories />
      </MemoryRouter>,
    )
    expect(screen.getAllByRole('img')).toHaveLength(1)
    expect(
      screen.getByRole('link', { name: 'La Casa del Detalle, inicio' }),
    ).toBeVisible()
  })

  it('muestra el logo y el nombre como un solo enlace al inicio en el encabezado', () => {
    visualAssets.logo = fixture
    render(
      <MemoryRouter>
        <Header onContact={() => {}} />
      </MemoryRouter>,
    )
    const brand = screen.getByRole('link', {
      name: 'La Casa del Detalle, inicio',
    })
    expect(brand).toHaveAttribute('href', '/')
    expect(brand.querySelector('img')).toHaveAttribute('src', fixture.src)
    expect(brand.querySelector('img')).toHaveAttribute('alt', '')
    expect(screen.getByText('La Casa del Detalle')).toBeVisible()
  })
})

it('integra galerías aprobadas sin alterar el estado comercial de Productos', () => {
  const product = catalog.products.find((item) => item.id === 'P-003')
  if (!product) throw new Error('Falta P-003')
  const original = JSON.stringify(product)
  expect(getProductMedia(product)).toEqual([])
  visualAssets.products = {
    'P-003': [
      fixture,
      { ...fixture, src: '/media/detail-test.webp', alt: 'Detalle de prueba' },
    ],
  }
  expect(getProductMedia(product)).toHaveLength(2)
  expect(getProductMedia(product)[0]).toEqual(fixture)
  expect(JSON.stringify(product)).toBe(original)
  expect(product.publicationReady).toBe(false)
})
