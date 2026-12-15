import { useEffect } from 'react'
import {
  getCanonicalUrl,
  getStructuredData,
  localRobots,
  seoOrigin,
} from '@/config/seo'
import type { PageMetadata as Metadata } from '@/config/seo'
import { siteConfig } from '@/config/site'
export function PageMetadata({
  metadata,
  pathname,
}: {
  metadata: Metadata
  pathname?: string
}) {
  useEffect(() => {
    document.title = metadata.title
    function meta(
      attribute: 'name' | 'property',
      key: string,
      content: string,
    ) {
      const matches = document.head.querySelectorAll<HTMLMetaElement>(
        `meta[${attribute}="${key}"]`,
      )
      const element = matches[0] ?? document.createElement('meta')
      element.setAttribute(attribute, key)
      element.content = content
      if (!element.isConnected) document.head.append(element)
      matches.forEach((item, index) => {
        if (index > 0) item.remove()
      })
    }
    meta('name', 'description', metadata.description)
    const canonical =
      metadata.kind === 'page' &&
      pathname &&
      document.documentElement.dataset.seo === 'public' &&
      window.location.origin === seoOrigin
        ? getCanonicalUrl(pathname)
        : undefined
    meta('name', 'robots', canonical ? 'index, follow' : localRobots)
    meta('property', 'og:title', metadata.title)
    meta('property', 'og:description', metadata.description)
    meta('property', 'og:type', 'website')
    meta('property', 'og:site_name', siteConfig.name)
    meta('property', 'og:locale', siteConfig.locale.replace('-', '_'))
    meta('name', 'twitter:title', metadata.title)
    meta('name', 'twitter:description', metadata.description)

    const canonicalLink = document.head.querySelector<HTMLLinkElement>(
      'link[rel="canonical"]',
    )
    const ogUrl = document.head.querySelector('meta[property="og:url"]')
    const schema = document.head.querySelector<HTMLScriptElement>(
      '#lcdd-structured-data',
    )
    if (canonical) {
      const link = canonicalLink ?? document.createElement('link')
      link.rel = 'canonical'
      link.href = canonical
      if (!link.isConnected) document.head.append(link)
      meta('property', 'og:url', canonical)
    } else {
      canonicalLink?.remove()
      ogUrl?.remove()
    }

    const data = canonical
      ? getStructuredData(new URL(canonical).pathname)
      : undefined
    if (data) {
      const script = schema ?? document.createElement('script')
      script.id = 'lcdd-structured-data'
      script.type = 'application/ld+json'
      script.textContent = JSON.stringify(data)
      if (!script.isConnected) document.head.append(script)
    } else schema?.remove()
  }, [metadata.title, metadata.description, metadata.kind, pathname])
  return null
}
