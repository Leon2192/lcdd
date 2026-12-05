import { useRef } from 'react'
import { useFormContext, useWatch } from 'react-hook-form'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import type { OrderLine } from '@/features/order'
import { QuotationFields } from './QuotationFields'
import { getOrderQuotationUrl } from './message'
import { quotationSchema } from './schema'
import type { QuotationData } from './schema'

type OrderQuotationProps = { lines: readonly OrderLine[]; formId: string }

export function OrderQuotation({ lines, formId }: OrderQuotationProps) {
  const { handleSubmit } = useFormContext<QuotationData>()
  const details = useRef<HTMLDetailsElement>(null)
  return (
    <form
      id={formId}
      className="quotation-form order-quotation"
      noValidate
      onSubmit={handleSubmit(
        (data) => {
          const url = getOrderQuotationUrl(lines, data)
          if (url) window.location.assign(url)
        },
        () => {
          if (details.current) details.current.open = true
        },
      )}
    >
      <details ref={details}>
        <summary>Agregar datos del evento (opcional)</summary>
        <div className="order-quotation-fields">
          <QuotationFields />
        </div>
      </details>
    </form>
  )
}

export function OrderQuotationAction({ lines, formId }: OrderQuotationProps) {
  const { control } = useFormContext<QuotationData>()
  const event = quotationSchema.safeParse(useWatch({ control }))
  if (!event.success)
    return (
      <Button type="submit" form={formId}>
        <Icon name="whatsapp" /> Cotizar pedido
      </Button>
    )

  const url = getOrderQuotationUrl(lines, event.data)
  return url ? (
    <a className="button button--primary" href={url}>
      <Icon name="whatsapp" /> Cotizar pedido
    </a>
  ) : (
    <p role="alert">No pudimos preparar la cotización. Revisá tu selección.</p>
  )
}
