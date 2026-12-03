import { useFormContext, useWatch } from 'react-hook-form'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import type { OrderLine } from '@/features/order'
import { openWhatsApp } from '@/lib/whatsapp'
import { QuotationFields } from './QuotationFields'
import { generateQuotationMessage, getOrderQuotationUrl } from './message'
import { quotationSchema } from './schema'
import type { QuotationData } from './schema'

export function OrderQuotation({ lines }: { lines: readonly OrderLine[] }) {
  const { control, handleSubmit } = useFormContext<QuotationData>()
  const event = quotationSchema.safeParse(useWatch({ control }))
  const url = event.success ? getOrderQuotationUrl(lines, event.data) : null

  return (
    <form
      className="quotation-form order-quotation"
      noValidate
      onSubmit={handleSubmit((data) => {
        if (url) openWhatsApp(generateQuotationMessage(lines, data))
      })}
    >
      <details>
        <summary>Agregar datos del evento (opcional)</summary>
        <div className="order-quotation-fields">
          <QuotationFields />
        </div>
      </details>
      {url ? (
        <a className="button button--primary" href={url}>
          <Icon name="whatsapp" /> Cotizar mi pedido
        </a>
      ) : event.success ? (
        <p role="alert">
          No pudimos preparar la cotización. Revisá tu selección.
        </p>
      ) : (
        <Button type="submit">
          <Icon name="whatsapp" /> Cotizar mi pedido
        </Button>
      )}
    </form>
  )
}
