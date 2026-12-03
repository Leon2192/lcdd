import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { QuantitySelector } from '@/components/ui/QuantitySelector'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Select'
import { getProductVariant } from '@/data/catalog/catalog'
import { getOrderQuantityRange, getOrderRule, isOrderQuantity } from '../rules'
import { useOrder } from '../use-order'
import type { Product } from '@/data/catalog/types'

export function OrderSelection({
  product,
  variantId,
  onVariantChange,
}: {
  product: Product
  variantId: string
  onVariantChange: (value: string) => void
}) {
  const rule = getOrderRule(product)
  const quantityRef = useRef<HTMLSelectElement>(null)
  const variantRef = useRef<HTMLSelectElement>(null)
  const add = useOrder((state) => state.add)
  const [quantity, setQuantity] = useState<number | null>(null)
  const [quantityError, setQuantityError] = useState('')
  const [variantError, setVariantError] = useState('')
  const [status, setStatus] = useState('')
  const range = getOrderQuantityRange(product)
  const variants =
    product.variants.status === 'confirmed' ? product.variants.options : null
  const variant = getProductVariant(product, variantId)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (rule.kind === 'consultation') return
    setStatus('')
    if (product.variants.required && !variant) {
      setVariantError('Elegí una presentación.')
      variantRef.current?.focus()
      return
    }
    const number = rule.kind === 'service' ? null : quantity
    if (rule.kind === 'quantity' && !isOrderQuantity(product, number)) {
      setQuantityError(`Elegí una cantidad del ${range.min} al ${range.max}.`)
      quantityRef.current?.focus()
      return
    }
    const result = add(product.id, number, variant?.id)
    setStatus(
      result === 'added'
        ? ''
        : result === 'exists'
          ? 'Este producto ya está en tu pedido. Podés editar la cantidad desde allí.'
          : 'No se pudo agregar: revisá la modalidad y la cantidad.',
    )
  }
  if (rule.kind === 'consultation')
    return <p>Consultanos por las opciones disponibles.</p>

  const quantityFeedback = quantityError ? { error: quantityError } : {}
  function changeQuantity(value: number) {
    setQuantity(value)
    setQuantityError('')
    setStatus('')
  }

  return (
    <section
      className="order-selection"
      aria-label={`Selección de ${product.name}`}
    >
      <h2>Sumalo a tu pedido</h2>
      <form onSubmit={submit} noValidate>
        {variants?.length ? (
          <Select
            ref={variantRef}
            label={
              product.variants.required
                ? 'Presentación'
                : 'Presentación (opcional)'
            }
            value={variantId}
            onChange={(event) => {
              onVariantChange(event.target.value)
              setVariantError('')
              setStatus('')
            }}
            {...(variantError ? { error: variantError } : {})}
          >
            <option value="">
              {product.variants.required
                ? 'Elegí una presentación'
                : 'Sin preferencia'}
            </option>
            {variants.map(({ id, label }) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </Select>
        ) : null}
        {variant?.description && <p>{variant.description}</p>}
        {rule.kind === 'service' ? (
          <p>Servicio digital</p>
        ) : (
          <QuantitySelector
            ref={quantityRef}
            label={rule.label}
            value={quantity}
            {...range}
            showSteppers={false}
            onChange={changeQuantity}
            {...quantityFeedback}
          />
        )}
        <Button type="submit">Agregar a mi pedido</Button>
      </form>
      {status && <p role="status">{status}</p>}
    </section>
  )
}
