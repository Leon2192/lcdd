import { useState } from 'react'
import { Icon } from '@/components/ui/Icon'
import { IconButton } from '@/components/ui/IconButton'
import { Input } from '@/components/ui/Input'
import { siteConfig } from '@/config/site'
import {
  getProductPath,
  getProductPresentationPath,
  getProductVariant,
} from '@/data/catalog/catalog'
import type { Product } from '@/data/catalog/types'

export function ProductShare({
  product,
  variantId,
}: {
  product: Product
  variantId: string
}) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'manual'>('idle')
  const variant = getProductVariant(product, variantId)
  const path =
    variant && product.variants.required
      ? getProductPresentationPath(product, variant.id)
      : getProductPath(product)
  const url = new URL(path, `https://www.${siteConfig.domain}`)
  if (variant && !product.variants.required)
    url.searchParams.set('presentacion', variant.id)
  const title = variant ? `${product.name} · ${variant.label}` : product.name

  async function shareProduct() {
    setStatus('idle')
    if (navigator.share) {
      try {
        await navigator.share({ title, url: url.href })
        return
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return
      }
    }
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url.href)
        setStatus('copied')
        return
      }
    } catch {
      // El enlace sigue disponible para copiarlo manualmente.
    }
    setStatus('manual')
  }

  return (
    <>
      <IconButton
        label="Compartir producto"
        title="Compartir producto"
        variant="outline"
        onClick={() => void shareProduct()}
      >
        <Icon name="share" />
      </IconButton>
      <p
        className={status === 'idle' ? 'sr-only' : 'catalog-share-feedback'}
        role="status"
      >
        {status === 'copied' && 'Enlace copiado.'}
        {status === 'manual' && 'Copiá este enlace para compartir el producto.'}
      </p>
      {status === 'manual' && (
        <div className="catalog-share-feedback">
          <Input
            label="Enlace del producto"
            value={url.href}
            readOnly
            autoFocus
            onFocus={(event) => event.currentTarget.select()}
          />
        </div>
      )}
    </>
  )
}
