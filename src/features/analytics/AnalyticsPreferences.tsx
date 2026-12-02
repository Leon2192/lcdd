import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import { Button } from '@/components/ui/Button'
import { siteConfig } from '@/config/site'
import {
  getAnalyticsPath,
  isAnalyticsOrigin,
  readEntryAttribution,
  reportPageView,
  resumeAnalytics,
  stopAnalytics,
} from './google-analytics'

const preferenceKey = 'lcdd:analytics-consent:v1'
type Preference = 'accepted' | 'rejected'

function parsePreference(value: string | null) {
  return value === 'accepted' || value === 'rejected' ? value : null
}

function readPreference() {
  try {
    return parsePreference(localStorage.getItem(preferenceKey))
  } catch {
    return null
  }
}

function AnalyticsConsent() {
  const { pathname } = useLocation()
  const [preference, setPreference] = useState(readPreference)
  const [entry] = useState(readEntryAttribution)
  const previous = useRef<{ path: string; url: string } | null>(null)
  const summary = useRef<HTMLElement>(null)

  useEffect(() => {
    function syncPreference(event: StorageEvent) {
      if (event.key !== preferenceKey && event.key !== null) return
      const next = parsePreference(event.newValue)
      if (next !== 'accepted') stopAnalytics()
      setPreference(next)
    }
    window.addEventListener('storage', syncPreference)
    return () => window.removeEventListener('storage', syncPreference)
  }, [])

  useEffect(() => {
    if (preference !== 'accepted') {
      stopAnalytics()
      return
    }
    const path = getAnalyticsPath(pathname)
    if (!path) return
    if (path === previous.current?.path) {
      resumeAnalytics()
      return
    }
    const url = reportPageView(
      path,
      previous.current?.url ?? entry.referrer,
      previous.current ? '' : entry.campaign.toString(),
    )
    previous.current = { path, url }
  }, [entry, pathname, preference])

  function choose(next: Preference) {
    if (next === 'rejected') stopAnalytics()
    try {
      localStorage.setItem(preferenceKey, next)
    } catch {
      // La decisión sigue vigente en esta pestaña.
    }
    summary.current?.focus()
    setPreference(next)
  }

  return (
    <details
      className="footer-analytics"
      open={preference === null || undefined}
    >
      <summary ref={summary}>Privacidad y cookies de medición</summary>
      <p>
        Si aceptás, La Casa del Detalle usa Google Analytics y cookies de
        medición para saber cómo llegan las visitas y qué páginas consultan.
        Google recibe información de uso y del navegador. La medición es
        opcional y podés cambiar tu elección acá en cualquier momento.
      </p>
      <p>
        <a
          href="https://policies.google.com/technologies/partner-sites?hl=es"
          target="_blank"
          rel="noopener noreferrer"
        >
          Cómo usa Google esta información
        </a>
        {' · '}
        <a href={`mailto:${siteConfig.contact.email}`}>
          Consultas de privacidad a LCDD
        </a>
      </p>
      <div className="footer-analytics-actions">
        <Button
          variant="secondary"
          aria-pressed={preference === 'accepted'}
          onClick={() => choose('accepted')}
        >
          Aceptar medición
        </Button>
        <Button
          variant="secondary"
          aria-pressed={preference === 'rejected'}
          onClick={() => choose('rejected')}
        >
          Rechazar medición
        </Button>
      </div>
    </details>
  )
}

export function AnalyticsPreferences() {
  if (
    import.meta.env.VITE_GA4_ENABLED !== 'true' ||
    !isAnalyticsOrigin(window.location.origin, import.meta.env.PROD)
  )
    return null
  return <AnalyticsConsent />
}
