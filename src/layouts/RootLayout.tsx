import { RouteMetadata } from '@/routes/RouteMetadata'
import { getValidatedWhatsAppUrl } from '@/lib/whatsapp'
import { Icon } from '@/components/ui/Icon'
import { FloatingWhatsApp } from '@/components/layout/FloatingWhatsApp'
import { OrderDock, OrderToast, useOrder } from '@/features/order'
import { useRef, useState } from 'react'
import {
  Outlet,
  ScrollRestoration,
  useLocation,
  useMatch,
  useNavigation,
} from 'react-router'
import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { Modal } from '@/components/ui/Modal'
import { PageLoader } from '@/components/ui/PageLoader'
import type { LayoutContext } from '@/layouts/layout-context'
import { siteConfig } from '@/config/site'
import { useSiteMotion } from './useSiteMotion'
export function RootLayout() {
  const [contactOpen, setContactOpen] = useState(false)
  const mainRef = useRef<HTMLElement>(null)
  const { pathname } = useLocation()
  const navigation = useNavigation()
  const loadingPage =
    navigation.state === 'loading' && navigation.location.pathname !== pathname
  const onOrderPage = useMatch('/arma-tu-pedido')
  useSiteMotion(mainRef, pathname)
  const orderCount = useOrder((state) => state.lines.length)
  const whatsappUrl = getValidatedWhatsAppUrl()
  const context: LayoutContext = { openContact: () => setContactOpen(true) }
  return (
    <div className="site-layout">
      <RouteMetadata />
      <ScrollRestoration />
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>
      <Header orderCount={orderCount} onContact={() => setContactOpen(true)} />
      <main
        id="contenido"
        ref={mainRef}
        tabIndex={-1}
        className="site-main"
        data-loading={loadingPage || undefined}
      >
        <Outlet context={context} />
        {loadingPage && <PageLoader />}
      </main>
      {!onOrderPage && <OrderDock />}
      <Footer onContact={() => setContactOpen(true)} />
      <div className="site-floating-actions">
        <OrderToast />
        <FloatingWhatsApp />
      </div>
      <Modal
        open={contactOpen}
        onOpenChange={setContactOpen}
        title="Consultas por WhatsApp"
      >
        <p>WhatsApp: {siteConfig.contact.whatsapp.displayNumber}</p>
        {whatsappUrl && (
          <a
            className="button button--primary"
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Icon name="whatsapp" />
            Conversar por WhatsApp
          </a>
        )}
        <p>
          La conversación se abre al elegir el enlace. Vos decidís enviar el
          mensaje.
        </p>
      </Modal>
    </div>
  )
}
