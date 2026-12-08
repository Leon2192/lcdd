import { SiteImage } from '@/components/ui/SiteImage'
import { IllustrativeNotice } from '@/components/ui/IllustrativeNotice'
import { useState } from 'react'
import { ProductImageFallback } from '@/components/ui/MediaPlaceholder'
import type { CatalogImage } from '@/data/catalog/types'
export function ProductGallery({
  images,
  name,
}: {
  images: readonly CatalogImage[]
  name: string
}) {
  const [index, setIndex] = useState(0)
  const image = images[index]
  return (
    <section className="catalog-gallery" aria-label={`Galería de ${name}`}>
      {image ? (
        <div className="catalog-gallery-image">
          <SiteImage
            className="catalog-main-image"
            decoding="async"
            src={image.src}
            alt={image.alt}
            width={image.width}
            height={image.height}
          />
          <IllustrativeNotice src={image.src} />
        </div>
      ) : (
        <ProductImageFallback />
      )}
      {images.length > 1 && (
        <div className="catalog-gallery-picker">
          <div className="catalog-gallery-caption">
            <span>Elegí una foto</span>
            <span role="status">
              Foto {index + 1} de {images.length}
            </span>
          </div>
          <div
            className="catalog-thumbnails"
            role="group"
            aria-label="Elegí una foto"
          >
            {images.map((item, i) => (
              <button
                key={item.src}
                type="button"
                aria-label={`Ver fotografía ${i + 1} de ${name}`}
                aria-pressed={i === index}
                onClick={() => setIndex(i)}
              >
                <SiteImage
                  src={item.src}
                  alt=""
                  width="56"
                  height="56"
                  loading="lazy"
                  decoding="async"
                />
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
