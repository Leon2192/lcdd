import { navigation } from '@/config/navigation'
import { getPageMetadata } from '@/config/seo'
import { siteConfig } from '@/config/site'
import {
  categories,
  getCategoryPath,
  getProductPath,
  productIdentities,
} from '@/data/catalog/catalog'

const measurementId = 'G-BYSWGEHJZ5'
const disableKey = `ga-disable-${measurementId}` as const
const scriptId = 'lcdd-google-analytics'

type ConsentSetting = {
  analytics_storage: 'denied' | 'granted'
  ad_storage: 'denied'
  ad_user_data: 'denied'
  ad_personalization: 'denied'
}
type PageView = {
  page_location: string
  page_referrer: string
  page_title: string
}
type TagCommand =
  | ['consent', 'default' | 'update', ConsentSetting]
  | ['js', Date]
  | ['config', string, Record<string, boolean>]
  | ['set', PageView]
  | ['event', 'page_view', PageView & { send_to: string }]

declare global {
  interface Window {
    [disableKey]?: boolean
    dataLayer?: unknown[]
    gtag?: (...command: TagCommand) => void
  }
}

const deniedConsent: ConsentSetting = {
  analytics_storage: 'denied',
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
}
const analyticsOnly: ConsentSetting = {
  ...deniedConsent,
  analytics_storage: 'granted',
}

export function isAnalyticsOrigin(origin: string, production: boolean) {
  return (
    production &&
    (origin === `https://www.${siteConfig.domain}` ||
      origin === `https://${siteConfig.domain}`)
  )
}

const publicPaths = new Set([
  ...navigation.map(({ path }) => path),
  ...categories.map(({ id }) => getCategoryPath(id)),
  ...productIdentities.map(getProductPath),
])

export function getAnalyticsPath(pathname: string) {
  const path = pathname.replace(/\/+$/, '') || '/'
  return publicPaths.has(path) ? path : null
}

// Los parámetros pueden contener texto ingresado por una persona. Solo se
// conserva la taxonomía de adquisición definida aquí.
const campaignChannels = {
  utm_source: new Set([
    'instagram',
    'facebook',
    'google',
    'bing',
    'tiktok',
    'pinterest',
    'whatsapp',
    'newsletter',
  ]),
  utm_medium: new Set([
    'social',
    'organic',
    'paid_social',
    'cpc',
    'email',
    'referral',
    'messaging',
  ]),
}

export function readEntryAttribution() {
  const landing = new URLSearchParams(window.location.search)
  const campaign = new URLSearchParams()
  for (const [key, allowed] of Object.entries(campaignChannels)) {
    const value = landing.get(key)?.toLowerCase()
    if (value && allowed.has(value)) campaign.set(key, value)
  }

  let referrer = ''
  if (document.referrer) {
    try {
      const url = new URL(document.referrer)
      if (url.protocol === 'https:' || url.protocol === 'http:')
        referrer = url.origin
    } catch {
      // Una referencia inválida no se envía.
    }
  }
  return { campaign, referrer }
}

export function stopAnalytics() {
  if (window[disableKey]) return
  window[disableKey] = true
  if (document.getElementById(scriptId))
    window.gtag?.('consent', 'update', deniedConsent)
  for (const cookie of ['_ga', `_ga_${measurementId.slice(2)}`]) {
    const expired = `${cookie}=; Max-Age=0; Path=/; Secure`
    document.cookie = expired
    document.cookie = `${expired}; Domain=${siteConfig.domain}`
  }
}

export function resumeAnalytics() {
  if (window[disableKey] !== false) {
    window[disableKey] = false
    window.gtag?.('consent', 'update', analyticsOnly)
  }
}

export function reportPageView(path: string, referrer: string, campaign = '') {
  const pageUrl = new URL(path, window.location.origin)
  pageUrl.search = campaign
  const page = {
    page_location: pageUrl.href,
    page_referrer: referrer,
    page_title: getPageMetadata(path).title,
  }
  const initialized = document.getElementById(scriptId)
  if (!initialized) {
    const queue = (window.dataLayer ??= [])
    window.gtag = function () {
      // El snippet oficial de gtag.js encola objetos Arguments.
      // eslint-disable-next-line prefer-rest-params
      queue.push(arguments)
    }
    window.gtag('consent', 'default', deniedConsent)
  }
  resumeAnalytics()
  // Los eventos automáticos básicos de GA4 comparten el contexto depurado.
  window.gtag?.('set', page)
  if (!initialized) {
    window.gtag?.('js', new Date())
    window.gtag?.('config', measurementId, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    })
    const script = document.createElement('script')
    script.id = scriptId
    script.async = true
    script.referrerPolicy = 'no-referrer'
    script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`
    document.head.append(script)
  }
  window.gtag?.('event', 'page_view', { ...page, send_to: measurementId })
  return new URL(path, pageUrl).href
}
