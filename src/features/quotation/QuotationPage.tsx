import { Icon } from '@/components/ui/Icon'
import { openWhatsApp } from '@/lib/whatsapp'
import { useState } from 'react'
import { Link } from 'react-router'
import { useFormContext } from 'react-hook-form'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { useOrder, OrderSummary, OrderSteps } from '@/features/order'
import { generateQuotationMessage } from './message'
import type { QuotationData } from './schema'
import { QuotationFields } from './QuotationFields'
export function QuotationPage() {
  const lines = useOrder((state) => state.lines)
  const notice = useOrder((state) => state.notice)
  const { handleSubmit } = useFormContext<QuotationData>()
  const [error, setError] = useState('')
  function submit(values: QuotationData) {
    setError('')
    try {
      if (openWhatsApp(generateQuotationMessage(lines, values))) return
      setError('WhatsApp no está disponible en este momento.')
    } catch {
      setError(
        'No pudimos preparar la cotización. Revisá tu pedido e intentá de nuevo.',
      )
    }
  }
  if (!lines.length)
    return (
      <div className="container-lcdd order-page">
        <h1 tabIndex={-1}>Contanos sobre tu evento</h1>
        {notice && (
          <p className="order-notice" role="status">
            {notice}
          </p>
        )}
        <EmptyState
          title="Primero elegí qué querés consultar"
          description="Agregá un producto o servicio a tu pedido para solicitar una cotización. También podés consultarnos por WhatsApp."
          action={
            <Link to="/catalogo" className="button button--primary">
              Explorar catálogo
            </Link>
          }
        />
      </div>
    )
  return (
    <div className="container-lcdd order-page">
      <Breadcrumbs
        items={[
          { label: 'Inicio', to: '/' },
          { label: 'Armá tu pedido', to: '/arma-tu-pedido' },
          { label: 'Tu evento' },
        ]}
      />
      <header className="order-heading">
        <p className="eyebrow">Tu solicitud de cotización</p>
        <h1 tabIndex={-1}>Contanos sobre tu evento</h1>
        <p>
          Completá los datos que quieras compartir para solicitar la cotización
          por WhatsApp.
        </p>
      </header>
      <OrderSteps current="event" />
      {notice && (
        <p className="order-notice" role="status">
          {notice}
        </p>
      )}
      <div className="order-layout">
        <form
          className="quotation-form"
          noValidate
          onSubmit={handleSubmit(submit)}
        >
          <QuotationFields />
          <Button type="submit">
            <Icon name="whatsapp" /> Cotizar por WhatsApp
          </Button>
          {error && <p role="alert">{error}</p>}
        </form>
        <aside className="order-review">
          <OrderSummary lines={lines} />
        </aside>
      </div>
    </div>
  )
}
