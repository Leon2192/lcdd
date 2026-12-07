import { Link } from 'react-router'
import { OrderSelection } from '@/features/order'
import { DirectConsultation } from '@/features/quotation'
import { getProductPresentationPath } from '@/data/catalog/catalog'
import type { Product, ProductVariant } from '@/data/catalog/types'
export function ProductInformation({
  product,
  fixedVariant,
  variantId,
  onVariantChange,
}: {
  product: Product
  fixedVariant: ProductVariant | undefined
  variantId: string
  onVariantChange: (value: string) => void
}) {
  const sections = [
    {
      title: 'Características',
      status: product.characteristics.status,
      values: product.characteristics.values,
    },
    {
      title: 'Personalización',
      status: product.personalization.status,
      values: product.personalization.options,
    },
  ].filter(
    (section) => section.status === 'confirmed' && section.values?.length,
  )
  const description = fixedVariant?.description ?? product.description.value
  const presentations =
    product.variants.required && !fixedVariant ? product.variants.options : null
  return (
    <>
      {description && (
        <section>
          <h2>Descripción</h2>
          {description.split('\n\n').map((paragraph) => {
            const emphasized = /^\*\*(.+)\*\*$/.exec(paragraph)?.[1]
            return (
              <p key={paragraph}>
                {emphasized ? <strong>{emphasized}</strong> : paragraph}
              </p>
            )
          })}
        </section>
      )}
      {sections.length > 0 && (
        <section>
          <h2>Opciones del producto</h2>
          {sections.map((section) => (
            <div key={section.title}>
              <h3>{section.title}</h3>
              <ul>
                {section.values?.map((value) => (
                  <li key={value}>{value}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}
      <div className="catalog-request">
        {presentations?.length ? (
          <nav aria-labelledby="kit-presentations">
            <h2 id="kit-presentations">Presentaciones</h2>
            <ul className="cluster">
              {presentations.map(({ id, label }) => (
                <li key={id}>
                  <Link
                    className="button button--outline"
                    to={getProductPresentationPath(product, id)}
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ) : (
          <OrderSelection
            product={product}
            variantId={variantId}
            onVariantChange={onVariantChange}
          />
        )}
        <DirectConsultation
          productId={product.id}
          variantId={fixedVariant?.id}
          topic={
            product.id === 'P-014'
              ? 'Save the date en tarjetas físicas'
              : undefined
          }
        />
      </div>
    </>
  )
}
