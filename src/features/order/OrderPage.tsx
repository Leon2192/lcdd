import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Button } from '@/components/ui/Button'
import { MediaPlaceholder } from '@/components/ui/MediaPlaceholder'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { QuantitySelector } from '@/components/ui/QuantitySelector'
import { EmptyState } from '@/components/ui/EmptyState'
import { Modal } from '@/components/ui/Modal'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import {
  getProduct,
  getProductPath,
  getProductMedia,
} from '@/data/catalog/catalog'
import { ProductRail } from '@/components/ui/ProductRail'
import { getOrderLineKey, quantitySchema } from './persistence'
import { useOrder } from './use-order'
import { selectOrderProducts, selectSuggestions } from './selectors'
import { getLineLabel, orderQuantityRange } from './rules'
import { OrderSummary } from './components/OrderSummary'
import { OrderQuotation } from '@/features/quotation/OrderQuotation'
import { QuotationSession } from '@/features/quotation/QuotationSession'
export function OrderPage() {
  const lines = useOrder((state) => state.lines)
  const notice = useOrder((state) => state.notice)
  const update = useOrder((state) => state.updateQuantity)
  const updateVariant = useOrder((state) => state.updateVariant)
  const remove = useOrder((state) => state.remove)
  const clear = useOrder((state) => state.clear)
  const [clearOpen, setClearOpen] = useState(false)
  const [status, setStatus] = useState('')
  const [params] = useSearchParams()
  const referenceId = params.get('producto')
  const reference = referenceId ? getProduct(referenceId) : undefined
  const products = selectOrderProducts(lines)
  const suggestions = selectSuggestions(lines)
  return (
    <div className="container-lcdd order-page">
      <Breadcrumbs
        items={[{ label: 'Inicio', to: '/' }, { label: 'Armá tu pedido' }]}
      />
      <header className="order-heading">
        <p className="eyebrow">Prepará tu evento</p>
        <h1>Armá tu pedido</h1>
        <p>Revisá tu selección y solicitá una cotización por WhatsApp.</p>
      </header>
      {notice && (
        <p className="order-notice" role="status">
          {notice}
        </p>
      )}
      {reference && (
        <p>
          <Link to={getProductPath(reference)}>
            Elegir {reference.name} desde su ficha
          </Link>
          .
        </p>
      )}
      {referenceId && !reference && <p>No encontramos ese producto.</p>}
      {!lines.length ? (
        <EmptyState
          title="Tu pedido está vacío"
          description="Explorá el catálogo y elegí los productos o servicios que querés consultar."
          action={
            <Link className="button button--primary" to="/catalogo">
              Explorar catálogo
            </Link>
          }
        />
      ) : (
        <>
          <div className="order-layout">
            <section aria-labelledby="order-selection-title">
              <h2 id="order-selection-title">Tu selección</h2>
              <p>{lines.length} productos seleccionados</p>
              <div className="order-items">
                {products.map(({ line, product }) => {
                  const image = getProductMedia(product, line.variantId)[0]
                  const variants =
                    product.variants.status === 'confirmed'
                      ? product.variants.options
                      : null
                  const variantLabel = variants?.find(
                    ({ id }) => id === line.variantId,
                  )?.label
                  const selectionLabel = variantLabel
                    ? `${product.name} · ${variantLabel}`
                    : product.name
                  const quantityLabel = `Cantidad para ${selectionLabel}`
                  const productPath =
                    getProductPath(product) +
                    (line.variantId ? `?presentacion=${line.variantId}` : '')
                  function updateLineQuantity(value: number) {
                    if (update(product.id, value, line.variantId))
                      setStatus(`Cantidad de ${selectionLabel} actualizada.`)
                  }
                  return (
                    <article className="order-item" key={getOrderLineKey(line)}>
                      <div className="order-item-media">
                        {image ? (
                          <>
                            <img
                              src={image.src}
                              loading="lazy"
                              decoding="async"
                              alt={image.alt}
                              width={image.width}
                              height={image.height}
                            />
                          </>
                        ) : (
                          <MediaPlaceholder />
                        )}
                      </div>
                      <div className="order-item-copy">
                        <h3>
                          <Link to={productPath}>{selectionLabel}</Link>
                        </h3>
                        {variants?.length ? (
                          <Select
                            label={`Presentación de ${selectionLabel}`}
                            value={line.variantId ?? ''}
                            onChange={(event) => {
                              if (
                                updateVariant(
                                  product.id,
                                  line.variantId,
                                  event.target.value,
                                )
                              )
                                setStatus(
                                  `Presentación de ${product.name} actualizada.`,
                                )
                              else
                                setStatus(
                                  'Esa presentación ya está en tu pedido. Podés ajustar su cantidad desde allí.',
                                )
                            }}
                          >
                            {!line.variantId && (
                              <option value="" disabled>
                                Presentación a definir
                              </option>
                            )}
                            {variants.map(({ id, label }) => (
                              <option key={id} value={id}>
                                {label}
                              </option>
                            ))}
                          </Select>
                        ) : null}
                        {line.kind === 'quantity' && line.quantity !== null ? (
                          product.commercialId ? (
                            <QuantitySelector
                              label={quantityLabel}
                              value={line.quantity}
                              {...orderQuantityRange}
                              onChange={updateLineQuantity}
                            />
                          ) : (
                            <Input
                              label={quantityLabel}
                              type="number"
                              min={1}
                              step={1}
                              inputMode="numeric"
                              defaultValue={line.quantity}
                              onChange={(event) => {
                                const quantity = quantitySchema.safeParse(
                                  event.target.valueAsNumber,
                                )
                                if (quantity.success)
                                  updateLineQuantity(quantity.data)
                              }}
                              onBlur={(event) => {
                                if (
                                  !quantitySchema.safeParse(
                                    event.target.valueAsNumber,
                                  ).success
                                )
                                  event.target.value = String(line.quantity)
                              }}
                            />
                          )
                        ) : null}
                        <p className="field-hint">
                          {getLineLabel(
                            product.id,
                            line.quantity,
                            line.variantId,
                          )}
                        </p>
                        <Button
                          variant="ghost"
                          onClick={() => {
                            remove(product.id, line.variantId)
                            setStatus(`${selectionLabel} se quitó del pedido.`)
                          }}
                          aria-label={`Quitar ${selectionLabel}`}
                        >
                          Quitar
                        </Button>
                      </div>
                    </article>
                  )
                })}
              </div>
              <div className="order-actions order-utility-actions">
                <Link to="/catalogo" className="button button--outline">
                  Ver más productos
                </Link>
                <Button variant="outline" onClick={() => setClearOpen(true)}>
                  Vaciar pedido
                </Button>
              </div>
            </section>
            <aside className="order-review">
              <OrderSummary lines={lines} />
              <QuotationSession>
                <OrderQuotation lines={lines} />
              </QuotationSession>
              <p>La solicitud no implica una compra confirmada.</p>
            </aside>
          </div>
          {suggestions.length > 0 && (
            <section className="order-suggestions">
              <h2>También te puede interesar</h2>
              <ProductRail
                products={suggestions}
                label="Sugerencias para tu pedido"
              />
            </section>
          )}
        </>
      )}
      <p role="status">{status}</p>
      <Modal
        open={clearOpen}
        onOpenChange={setClearOpen}
        title="¿Vaciar tu pedido?"
      >
        <p>Se quitarán los productos seleccionados de este navegador.</p>
        <div className="order-actions">
          <Button
            onClick={() => {
              clear()
              setClearOpen(false)
              setStatus('El pedido se vació.')
            }}
          >
            Sí, vaciar pedido
          </Button>
          <Button variant="outline" onClick={() => setClearOpen(false)}>
            Conservar pedido
          </Button>
        </div>
      </Modal>
    </div>
  )
}
