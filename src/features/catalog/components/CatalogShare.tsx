import { useState } from 'react'
import { Icon } from '@/components/ui/Icon'
import { IconButton } from '@/components/ui/IconButton'
import { Input } from '@/components/ui/Input'
import { siteConfig } from '@/config/site'

const shareCopy = {
  catalog: {
    action: 'Compartir catálogo',
    instructions: 'Copiá este enlace para compartir el catálogo.',
    field: 'Enlace del catálogo',
  },
  product: {
    action: 'Compartir producto',
    instructions: 'Copiá este enlace para compartir el producto.',
    field: 'Enlace del producto',
  },
  category: {
    action: 'Compartir categoría',
    instructions: 'Copiá este enlace para compartir la categoría.',
    field: 'Enlace de la categoría',
  },
}

export function CatalogShare({
  kind,
  path,
  title,
}: {
  kind: keyof typeof shareCopy
  path: string
  title: string
}) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'manual'>('idle')
  const url = new URL(path, `https://www.${siteConfig.domain}`)
  const copy = shareCopy[kind]

  async function share() {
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
        label={copy.action}
        title={copy.action}
        variant="outline"
        onClick={() => void share()}
      >
        <Icon name="share" />
      </IconButton>
      <p
        className={status === 'idle' ? 'sr-only' : 'catalog-share-feedback'}
        role="status"
      >
        {status === 'copied' && 'Enlace copiado.'}
        {status === 'manual' && copy.instructions}
      </p>
      {status === 'manual' && (
        <div className="catalog-share-feedback">
          <Input
            label={copy.field}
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
