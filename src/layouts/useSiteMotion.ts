import { useEffect } from 'react'
import type { RefObject } from 'react'

const entryTargets =
  '.home-banner-slider, .catalog-heading, .catalog-product-heading, .editorial-hero-grid, .order-heading'

const scrollTargets = [
  '.home > section:not(.home-banner-slider)',
  '.editorial-page > section:not(.editorial-hero)',
  '.catalog-grid > .product-card',
  '.catalog-related',
  '.catalog-other-categories',
  '.order-suggestions',
].join(', ')

export function useSiteMotion(
  mainRef: RefObject<HTMLElement | null>,
  pathname: string,
) {
  useEffect(() => {
    const main = mainRef.current
    const preference = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (!main || preference?.matches || typeof main.animate !== 'function')
      return

    const active = new Set<Animation>()

    function enter(element: Element, onScroll: boolean) {
      if (element.contains(document.activeElement)) return
      const animation = element.animate(
        {
          opacity: [onScroll ? 0.8 : 0.88, 1],
          translate: [onScroll ? '0 8px' : '0 5px', '0 0'],
        },
        {
          duration: onScroll ? 420 : 340,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        },
      )
      active.add(animation)
      animation.addEventListener('finish', () => active.delete(animation), {
        once: true,
      })
    }

    const entry = main.querySelector(entryTargets)
    if (entry && window.scrollY < 16 && !window.location.hash)
      enter(entry, false)

    // El contenido está visible por defecto, incluso si se navega por teclado.
    const observer =
      typeof IntersectionObserver === 'function'
        ? new IntersectionObserver(
            (entries, instance) => {
              if (preference?.matches) return
              for (const { target, isIntersecting } of entries) {
                if (!isIntersecting) continue
                instance.unobserve(target)
                enter(target, true)
              }
            },
            { rootMargin: '0px 0px -24px 0px' },
          )
        : null

    if (observer) {
      for (const section of main.querySelectorAll(scrollTargets)) {
        const bounds = section.getBoundingClientRect()
        if (bounds.height > 0 && bounds.top >= window.innerHeight)
          observer.observe(section)
      }
    }

    function stop() {
      observer?.disconnect()
      for (const animation of active) animation.cancel()
      active.clear()
    }

    function respectMotionPreference() {
      if (preference?.matches) stop()
    }

    preference?.addEventListener('change', respectMotionPreference)
    return () => {
      preference?.removeEventListener('change', respectMotionPreference)
      stop()
    }
  }, [mainRef, pathname])
}
