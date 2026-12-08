import { useCallback, useState, type ComponentPropsWithoutRef } from 'react'
import { Icon } from '@/components/ui/Icon'

type SiteImageProps = Omit<
  ComponentPropsWithoutRef<'img'>,
  'onLoad' | 'onError'
> & {
  src: string
  alt: string
  width: number | string
  height: number | string
}

export function SiteImage(props: SiteImageProps) {
  return <ImageWithStatus key={props.src} {...props} />
}

function ImageWithStatus({ decoding = 'async', ...props }: SiteImageProps) {
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>(
    'loading',
  )
  const checkCachedImage = useCallback((image: HTMLImageElement | null) => {
    if (image?.complete && image.naturalWidth > 0) setStatus('ready')
  }, [])

  return (
    <span className="site-image" data-image-status={status}>
      <img
        {...props}
        decoding={decoding}
        ref={checkCachedImage}
        onLoad={() => setStatus('ready')}
        onError={() => setStatus('failed')}
      />
      {status === 'failed' && (
        <span className="site-image-failure" aria-hidden="true">
          <Icon name="image" />
        </span>
      )}
    </span>
  )
}
