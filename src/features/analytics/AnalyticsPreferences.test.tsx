// @vitest-environment jsdom
// @vitest-environment-options {"url":"https://www.lacasadeldetalle.com.ar/"}
import { StrictMode } from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AnalyticsPreferences } from './AnalyticsPreferences'
import { isAnalyticsOrigin } from './google-analytics'

const preferenceKey = 'lcdd:analytics-consent:v1'
const measurementId = 'G-BYSWGEHJZ5'
const disabled = `ga-disable-${measurementId}` as const
const script = () => document.querySelector('#lcdd-google-analytics')
const commands = () =>
  (window.dataLayer ?? []).map((entry) => Object.values(entry as object))
const pageViews = () =>
  commands()
    .filter(([command, event]) => command === 'event' && event === 'page_view')
    .map(([, , payload]) => payload)

function mount(path = '/') {
  const router = createMemoryRouter(
    [{ path: '*', element: <AnalyticsPreferences /> }],
    { initialEntries: [path] },
  )
  render(
    <StrictMode>
      <RouterProvider router={router} />
    </StrictMode>,
  )
  return router
}

function choose(name: 'Aceptar medición' | 'Rechazar medición') {
  const summary = screen.getByText('Privacidad y cookies de medición')
  if (!summary.closest('details')?.open) fireEvent.click(summary)
  fireEvent.click(screen.getByRole('button', { name }))
}

beforeEach(() => {
  vi.stubEnv('PROD', true)
  vi.stubEnv('VITE_GA4_ENABLED', 'true')
  window.history.replaceState(null, '', '/')
  window.localStorage.clear()
  script()?.remove()
  delete window.gtag
  delete window.dataLayer
  delete window[disabled]
})

afterEach(() => vi.unstubAllEnvs())

describe('Google Analytics 4', () => {
  it('mantiene desactivada la etiqueta hasta habilitar el flujo en producción', () => {
    vi.stubEnv('VITE_GA4_ENABLED', '')
    localStorage.setItem(preferenceKey, 'accepted')
    mount()
    expect(script()).toBeNull()
    expect(screen.queryByText('Privacidad y cookies de medición')).toBeNull()
  })

  it('excluye desarrollo, localhost y los dominios de vista previa', () => {
    expect(isAnalyticsOrigin(window.location.origin, true)).toBe(true)
    expect(isAnalyticsOrigin(window.location.origin, false)).toBe(false)
    expect(isAnalyticsOrigin('http://localhost:4173', true)).toBe(false)
    expect(isAnalyticsOrigin('https://lcdd-preview.vercel.app', true)).toBe(
      false,
    )
    vi.stubEnv('PROD', false)
    localStorage.setItem(preferenceKey, 'accepted')
    mount()
    expect(screen.queryByText('Privacidad y cookies de medición')).toBeNull()
    expect(script()).toBeNull()
    expect(pageViews()).toEqual([])
  })

  it('no carga la etiqueta antes de consentir ni después de rechazar', async () => {
    const router = mount()
    expect(script()).toBeNull()
    expect(window.dataLayer).toBeUndefined()
    choose('Rechazar medición')
    await act(() => router.navigate('/catalogo'))
    expect(localStorage.getItem(preferenceKey)).toBe('rejected')
    expect(script()).toBeNull()
    expect(window.dataLayer).toBeUndefined()
  })

  it('mide una vez por pantalla y conserva solo información de adquisición permitida', async () => {
    window.history.replaceState(
      null,
      '',
      '/?utm_source=Instagram&utm_medium=social&utm_campaign=nombre@ejemplo.test&email=cliente@ejemplo.test',
    )
    vi.spyOn(document, 'referrer', 'get').mockReturnValue(
      'https://www.instagram.com/cliente/?telefono=123456#privado',
    )
    const router = mount()
    choose('Aceptar medición')
    expect(script()).toHaveAttribute(
      'src',
      'https://www.googletagmanager.com/gtag/js?id=G-BYSWGEHJZ5',
    )
    expect(commands()).toEqual(
      expect.arrayContaining([
        [
          'consent',
          'default',
          expect.objectContaining({ analytics_storage: 'denied' }),
        ],
        [
          'consent',
          'update',
          {
            analytics_storage: 'granted',
            ad_storage: 'denied',
            ad_user_data: 'denied',
            ad_personalization: 'denied',
          },
        ],
        [
          'config',
          measurementId,
          {
            send_page_view: false,
            allow_google_signals: false,
            allow_ad_personalization_signals: false,
          },
        ],
      ]),
    )
    expect(pageViews()).toEqual([
      expect.objectContaining({
        page_location: `${window.location.origin}/?utm_source=instagram&utm_medium=social`,
        page_referrer: 'https://www.instagram.com',
      }),
    ])
    await act(() => router.navigate('/catalogo?q=cliente@ejemplo.test#privado'))
    await act(() => router.navigate('/catalogo?q=pedidos&telefono=123456'))
    await act(() =>
      router.navigate('/catalogo?evento=casamiento', { replace: true }),
    )
    expect(pageViews()).toHaveLength(2)
    expect(pageViews()[1]).toMatchObject({
      page_location: `${window.location.origin}/catalogo`,
      page_referrer: `${window.location.origin}/`,
      page_title: 'Catálogo | La Casa del Detalle',
    })
    await act(() => router.navigate('/catalogo/producto/p-002-kits-de-bano'))
    await act(() => router.navigate(-1))
    await act(() => router.navigate(1))
    expect(pageViews()).toHaveLength(5)
    expect(pageViews()[4]).toMatchObject({
      page_location: `${window.location.origin}/catalogo/producto/p-002-kits-de-bano`,
      page_referrer: `${window.location.origin}/catalogo`,
    })
    await act(() => router.navigate('/ruta/cliente@ejemplo.test'))
    expect(pageViews()).toHaveLength(5)
    expect(JSON.stringify(commands())).not.toMatch(/@ejemplo|123456|privado/)
  })

  it('restaura el consentimiento, lo revoca y permite reactivarlo sin duplicar la vista', async () => {
    localStorage.setItem(preferenceKey, 'accepted')
    const router = mount('/arma-tu-pedido')
    expect(pageViews()).toHaveLength(1)
    expect(window[disabled]).toBe(false)
    document.cookie = '_ga=example; Path=/; Secure'
    document.cookie = '_ga_BYSWGEHJZ5=example; Path=/; Secure'
    document.cookie = 'unrelated=example; Path=/; Secure'
    choose('Rechazar medición')
    expect(window[disabled]).toBe(true)
    expect(document.cookie).not.toContain('_ga')
    expect(document.cookie).toContain('unrelated=example')
    choose('Aceptar medición')
    expect(window[disabled]).toBe(false)
    expect(pageViews()).toHaveLength(1)
    await act(() => router.navigate('/catalogo/categoria/kits-para-eventos'))
    expect(pageViews()).toHaveLength(2)
    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {
          key: preferenceKey,
          newValue: 'rejected',
        }),
      )
    })
    await act(() => router.navigate('/catalogo'))
    expect(window[disabled]).toBe(true)
    expect(pageViews()).toHaveLength(2)
    expect(commands().filter(([command]) => command === 'config')).toHaveLength(
      1,
    )
  })
})
