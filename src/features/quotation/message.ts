import { getProduct, getProductVariant } from '@/data/catalog/catalog'
import { formatEventDate } from '@/lib/event-date'
import { getValidatedWhatsAppUrl } from '@/lib/whatsapp'
export { encodeWhatsAppUrl, getValidatedWhatsAppUrl } from '@/lib/whatsapp'
import {
  reconcileOrder,
  orderEnvelope,
  getLineLabel,
  isOrderQuantity,
} from '@/features/order'
import type { OrderLine } from '@/features/order'
import { emptyQuotation, quotationSchema } from './schema'
import type { QuotationData } from './schema'
export function generateQuotationMessage(
  lines: readonly OrderLine[],
  data: QuotationData,
): string {
  const recovered = reconcileOrder(orderEnvelope(lines))
  if (
    !lines.length ||
    recovered.notice ||
    recovered.lines.length !== lines.length
  )
    throw new Error(
      'Revisá la selección: hace falta al menos un producto con su modalidad y cantidad válidas.',
    )
  const event = quotationSchema.parse(data)
  const productLines = lines
    .map((line) => {
      const product = getProduct(line.productId)
      if (!product) throw new Error('Producto inexistente')
      if (
        product.selection.maximumQuantity !== undefined &&
        !isOrderQuantity(product, line.quantity)
      )
        throw new Error(`Revisá la cantidad de ${product.name}.`)
      return `- ${product.name} — ${getLineLabel(product.id, line.quantity, line.variantId)}`
    })
    .join('\n')
  const fields = [
    event.name && `Nombre: ${event.name}`,
    event.eventType && `Tipo de evento: ${event.eventType}`,
    event.eventDate && `Fecha del evento: ${formatEventDate(event.eventDate)}`,
    event.dateUnknown && 'Fecha del evento: por definir',
    event.location && `Localidad: ${event.location}`,
  ].filter(Boolean)
  return [
    'Hola, quisiera solicitar una cotización desde la web de LCDD.',
    `Productos:\n${productLines}`,
    ...(fields.length ? [`Datos del evento:\n${fields.join('\n')}`] : []),
    ...(event.comments ? [`Comentarios: ${event.comments}`] : []),
    'Gracias.',
  ].join('\n\n')
}
export function getOrderQuotationUrl(
  lines: readonly OrderLine[],
  data: QuotationData = emptyQuotation,
): string | null {
  if (!lines.length) return null
  try {
    return getValidatedWhatsAppUrl(generateQuotationMessage(lines, data))
  } catch {
    return null
  }
}
export function generateDirectConsultation(
  productId: string,
  variantId?: string,
  topic?: string,
): string {
  const product = getProduct(productId)
  if (!product) throw new Error('Producto inexistente')
  const variant = getProductVariant(product, variantId)
  const name =
    topic ?? (variant ? `${product.name} · ${variant.label}` : product.name)
  return `Hola, quisiera consultar desde la web de LCDD por ${name}. Necesito asesoramiento sobre su modalidad, cantidades y opciones disponibles. Gracias.`
}
