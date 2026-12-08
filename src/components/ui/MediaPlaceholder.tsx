import { SiteImage } from '@/components/ui/SiteImage'
import { Icon } from '@/components/ui/Icon'
import { isDisplayImage } from '@/config/image-attribution'
import { visualAssets } from '@/config/media'

export function MediaPlaceholder() {
  return (
    <div className="media-placeholder">
      <Icon name="image" />
      <span>Sin imagen</span>
    </div>
  )
}

export function ProductImageFallback() {
  const logo = visualAssets.logo
  if (!isDisplayImage(logo)) return <MediaPlaceholder />

  return (
    <div className="media-placeholder product-image-fallback">
      <SiteImage
        src={logo.src}
        alt=""
        width={logo.width}
        height={logo.height}
        loading="lazy"
        decoding="async"
      />
    </div>
  )
}
