import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

afterEach(cleanup)

// jsdom no realiza el desplazamiento nativo de ScrollRestoration.
if (typeof window !== 'undefined') window.scrollTo = () => {}

// jsdom no implementa los comportamientos nativos de HTMLDialogElement.
// Se simula solo la API de apertura; las pruebas de foco ejercitan el componente real.
if (typeof HTMLDialogElement !== 'undefined') {
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
    configurable: true,
    value(this: HTMLDialogElement) {
      this.setAttribute('open', '')
    },
  })
  Object.defineProperty(HTMLDialogElement.prototype, 'close', {
    configurable: true,
    value(this: HTMLDialogElement) {
      this.removeAttribute('open')
    },
  })
}
