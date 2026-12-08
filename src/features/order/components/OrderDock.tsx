import { SiteImage } from '@/components/ui/SiteImage'
import { Link } from 'react-router'
import { Icon } from '@/components/ui/Icon'
import { ProductImageFallback } from '@/components/ui/MediaPlaceholder'
import { getProduct, getProductMedia } from '@/data/catalog/catalog'
import { useOrder } from '../use-order'

export function OrderDock() {
  const lines = useOrder((state) => state.lines)
  const lastLine = lines.at(-1)
  if (!lastLine) return null

  const product = getProduct(lastLine.productId)
  const image = product
    ? getProductMedia(product, lastLine.variantId)[0]
    : undefined

  return (
    <aside className="order-dock" aria-label="Resumen rápido del carrito">
      <div className="order-dock-preview">
        {image ? (
          <SiteImage
            src={image.src}
            alt=""
            width={image.width}
            height={image.height}
          />
        ) : (
          <ProductImageFallback />
        )}
      </div>
      <div className="order-dock-summary">
        <span>Tu pedido</span>
        <strong>
          {lines.length} {lines.length === 1 ? 'producto' : 'productos'}
        </strong>
      </div>
      <Link
        to="/arma-tu-pedido"
        className="button button--primary order-dock-link"
      >
        Ver carrito <Icon name="arrow" />
      </Link>
    </aside>
  )
}
