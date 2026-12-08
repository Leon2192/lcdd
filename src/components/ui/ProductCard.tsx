import { SiteImage } from '@/components/ui/SiteImage'
import { Link } from 'react-router'
import type { CatalogImage } from '@/data/catalog/types'
import { ProductImageFallback } from '@/components/ui/MediaPlaceholder'
type ProductCardProps = {
  name: string
  to: string
  image?: Pick<CatalogImage, 'src' | 'alt'> &
    Partial<Pick<CatalogImage, 'width' | 'height' | 'fit'>>
  note?: string
}
export function ProductCard({ name, to, image, note }: ProductCardProps) {
  return (
    <article className="product-card">
      <Link to={to} className="card-link">
        {image ? (
          <SiteImage
            src={image.src}
            alt={image.alt}
            loading="lazy"
            decoding="async"
            width={image.width ?? 480}
            height={image.height ?? 600}
            data-fit={image.fit}
          />
        ) : (
          <ProductImageFallback />
        )}
        <div className="card-copy">
          <h3>{name}</h3>
          {note && <p className="text-muted">{note}</p>}
        </div>
      </Link>
    </article>
  )
}
