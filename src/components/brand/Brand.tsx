import { SiteImage } from '@/components/ui/SiteImage'
import { isDisplayImage } from '@/config/image-attribution'
import { visualAssets } from '@/config/media'
import { Link } from 'react-router'
import { siteConfig } from '@/config/site'
import { cn } from '@/lib/cn'
export function Brand({
  className,
  variant = 'logo',
}: {
  className?: string
  variant?: 'logo' | 'stacked' | 'text'
}) {
  const logo = visualAssets.logo
  const showLogo = variant !== 'text' && isDisplayImage(logo)
  return (
    <Link
      to="/"
      className={cn('brand', className)}
      aria-label={`${siteConfig.name}, inicio`}
    >
      {showLogo && (
        <SiteImage
          className="brand-image"
          src={logo.src}
          alt={variant === 'stacked' ? '' : logo.alt}
          width={logo.width}
          height={logo.height}
          decoding="async"
        />
      )}
      {(!showLogo || variant === 'stacked') && (
        <span className="brand-name">{siteConfig.name}</span>
      )}
    </Link>
  )
}
